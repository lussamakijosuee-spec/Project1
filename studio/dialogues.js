// ═══════════════════════════════════════════════════════════════════════════
//  LES DIALOGUES EN BULLES (Studio → 💬)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils (en dernier) : « Une conversation
//  d'événement s'affiche en schéma : chaque message est une bulle, chaque choix
//  une fourche. Tu écris, tu glisses, tu vois la boîte telle que le jeu la
//  montrera, puis tu la poses dans l'événement. »
//
//  Une page (d'un événement de carte, d'un événement commun, d'une troupe) est
//  lue en arbre : une commande, ses lignes de suite (401, 405, 408, 655…), ses
//  branches (402 / 403 d'un choix, 411 d'un « Si », 601-603 d'un combat) et sa
//  fin (404, 412, 413, 604). L'arbre se réécrit à l'identique (contrôlé sur
//  toutes les pages du jeu par le banc).
//
//  Ce que la page change : le texte et le visage des messages ; ajouter, ôter,
//  déplacer un message (n'importe où dans la page) ; le texte d'un choix, un
//  choix de plus (6 au plus, sa branche vide). Rien d'autre : le serveur
//  compare la page sans ses messages avant et après, elle doit être la même.
//
//  Poser : refusé tant que RPG Maker est ouvert, ou si la page a changé depuis
//  qu'on l'a ouverte ; une copie avant (Sauvegardes du Studio\dialogues) ; seule
//  la ligne de l'événement change dans le fichier ; un lot que « ↶ Annuler »
//  défait (ici ou dans le panneau).
//
//    GET  /api/dialogues                 → les pages qui parlent (?q=)
//    GET  /api/dialogues/page?source=s   → l'arbre d'une page
//    POST /api/dialogues/poser           → { source, version, arbre, motif }
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); }
function lireJ(f) { return JSON.parse(lireTexte(f)); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function mod(n) { var m = require('./' + n + '.js'); if (!m.C || m.C.racine !== C.racine) m.configurer({ racine: C.racine }); return m; }
function P() { return mod('panneau'); }
function nomCarte(id) { return 'Map' + String(id).padStart(3, '0'); }

// ── l'arbre d'une page ──────────────────────────────────────────────────────
var SUITES = { 101: 401, 105: 405, 108: 408, 355: 655, 302: 605, 205: 505 };
var BRANCHES = { 402: 1, 403: 1, 411: 1, 601: 1, 602: 1, 603: 1 };
var FINS = { 404: 1, 412: 1, 413: 1, 604: 1 };
var PARENTS = { 102: 1, 111: 1, 112: 1, 301: 1 };   // les seules commandes qui ont des branches
function sans(c) { var o = {}; for (var k in c) if (k !== 'indent') o[k] = c[k]; return o; }
function arbre(list) {
    var i = 0;
    function corps(k) {
        var l = [];
        while (i < list.length && list[i].indent >= k) {
            if (list[i].indent > k) { l.push({ code: -1, cmd: sans(list[i]), brut: true, indent: list[i].indent }); i++; continue; }   // une indentation que MV n'aurait pas écrite : gardée telle quelle
            if (BRANCHES[list[i].code] || FINS[list[i].code]) break;
            l.push(noeud(k));
        }
        return l;
    }
    function noeud(k) {
        var c = list[i++], n = { code: c.code, cmd: sans(c), suite: [], branches: [], fin: null };
        if (c.indent !== k) n.indent = c.indent;
        var s = SUITES[c.code];
        while (s && i < list.length && list[i].code === s && list[i].indent === k) n.suite.push(sans(list[i++]));
        while (PARENTS[c.code] && i < list.length) {
            var x = list[i];
            if (x.indent > k) { var b = { marque: null, corps: [] }, i0 = i; n.branches.push(b); b.corps = corps(k + 1); if (i === i0) { b.corps.push({ code: -1, cmd: sans(list[i]), brut: true, indent: list[i].indent }); i++; } continue; }
            if (x.indent === k && BRANCHES[x.code]) { i++; var br = { marque: sans(x), corps: [] }; n.branches.push(br); if (i < list.length && list[i].indent > k) { var j0 = i; br.corps = corps(k + 1); if (i === j0) { br.corps.push({ code: -1, cmd: sans(list[i]), brut: true, indent: list[i].indent }); i++; } } continue; }
            if (x.indent === k && FINS[x.code]) { n.fin = sans(list[i++]); break; }
            break;
        }
        return n;
    }
    var l = [];
    while (i < list.length) { var a = corps(0); l = l.concat(a); if (i < list.length) { l.push({ code: -1, cmd: sans(list[i]), brut: true, indent: list[i].indent }); i++; } }
    return l;
}
function liste(noeuds) {
    var out = [];
    function ecrit(n, k) {
        if (n.brut) { out.push(Object.assign({ indent: n.indent !== undefined ? n.indent : k }, n.cmd)); return; }
        out.push(Object.assign({}, n.cmd, { indent: n.indent !== undefined ? n.indent : k }));
        n.suite.forEach(function (s) { out.push(Object.assign({}, s, { indent: k })); });
        n.branches.forEach(function (b) {
            if (b.marque) out.push(Object.assign({}, b.marque, { indent: k }));
            b.corps.forEach(function (x) { ecrit(x, k + 1); });
        });
        if (n.fin) out.push(Object.assign({}, n.fin, { indent: k }));
    }
    noeuds.forEach(function (n) { ecrit(n, 0); });
    // l'ordre des clés comme RPG Maker : code, indent, parameters
    return out.map(function (c) { var o = { code: c.code, indent: c.indent, parameters: c.parameters }; for (var k in c) if (!(k in o)) o[k] = c[k]; return o; });
}
function version(list) { return crypto.createHash('sha1').update(JSON.stringify(list)).digest('hex').slice(0, 16); }

// ── les pages qui parlent ───────────────────────────────────────────────────
var CACHE = null;
function signature() { var s = []; try { fs.readdirSync(F('data')).forEach(function (n) { if (/\.json$/.test(n)) s.push(n + fs.statSync(F('data', n)).mtimeMs); }); } catch (e) {} return s.join('|'); }
function nomPersonne(e) {
    var t = JSON.stringify(e.pages.map(function (p) { return p.list.filter(function (c) { return c.code === 108 || c.code === 408; }).map(function (c) { return c.parameters[0]; }); }));
    var m = /◆ FICHE · ([^"\\—]+)/.exec(t) || /◆ HABITANT · ([^"\\—]+)/.exec(t);
    return m ? m[1].trim() : '';
}
function compte(list) { var m = 0, c = 0; list.forEach(function (x) { if (x.code === 101) m++; if (x.code === 102) c++; }); return { messages: m, choix: c }; }
function toutes() {
    var sig = signature();
    if (CACHE && CACHE.sig === sig) return CACHE.l;
    var infos = data('MapInfos'), sys = data('System'), l = [];
    // les ateliers : hors de l'arbre de la carte de départ, ou un nom d'atelier
    var racine = sys.startMapId, parents = {}; infos.forEach(function (m) { if (m) parents[m.id] = m.parentId; });
    function haut(id) { var v = {}; while (parents[id] && !v[id]) { v[id] = 1; id = parents[id]; } return id; }
    var hautDepart = haut(racine);
    function estAtelier(m) { return haut(m.id) !== hautDepart || /^[■★✎]|^MAP\d+$|\(DÉMO\)/.test(m.name || ''); }
    infos.forEach(function (mi) {
        if (!mi) return; var f = F('data', nomCarte(mi.id) + '.json'); if (!fs.existsSync(f)) return;
        var m = lireJ(f), at = estAtelier(mi);
        m.events.forEach(function (e) {
            if (!e) return; var qui = nomPersonne(e);
            e.pages.forEach(function (p, i) {
                var n = compte(p.list); if (!n.messages && !n.choix) return;
                l.push({ source: 'carte:' + mi.id + ':' + e.id + ':' + (i + 1), genre: 'carte', carte: mi.id, ev: e.id, page: i + 1, x: e.x, y: e.y, titre: (qui || e.name) + ' · page ' + (i + 1), ou: 'Carte ' + mi.id + ' « ' + mi.name + ' » · év. ' + e.id + ' « ' + e.name + ' »', messages: n.messages, choix: n.choix, atelier: at });
            });
        });
    });
    data('CommonEvents').forEach(function (ce) {
        if (!ce) return; var n = compte(ce.list); if (!n.messages && !n.choix) return;
        l.push({ source: 'ce:' + ce.id, genre: 'ce', ce: ce.id, titre: ce.name || ('événement commun ' + ce.id), ou: 'Événement commun ' + ce.id, messages: n.messages, choix: n.choix, atelier: /^[■★✎]/.test(ce.name || '') });
    });
    data('Troops').forEach(function (t) {
        if (!t) return;
        t.pages.forEach(function (p, i) { var n = compte(p.list); if (!n.messages && !n.choix) return; l.push({ source: 'troupe:' + t.id + ':' + (i + 1), genre: 'troupe', troupe: t.id, page: i + 1, titre: (t.name || ('troupe ' + t.id)).trim() + ' · page ' + (i + 1), ou: 'Troupe ' + t.id, messages: n.messages, choix: n.choix, atelier: false }); });
    });
    CACHE = { sig: sig, l: l };
    return l;
}
function plat(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function chercher(q) {
    var l = toutes(); q = plat(q || '').trim();
    if (!q) return l;
    var mots = q.split(/\s+/);
    return l.filter(function (x) { var t = plat(x.titre + ' ' + x.ou + ' ' + x.source); return mots.every(function (m) { return t.indexOf(m) >= 0; }); });
}

// ── une source : où vit sa liste ────────────────────────────────────────────
function lieu(source) {
    var m = /^carte:(\d+):(\d+):(\d+)$/.exec(source || ''), f, o;
    if (m) {
        f = nomCarte(+m[1]); o = data(f); var e = o.events[+m[2]]; if (!e) throw erreur('Pas d\'événement ' + m[2] + ' sur la carte ' + m[1] + '.', 404);
        var p = e.pages[+m[3] - 1]; if (!p) throw erreur('L\'événement ' + m[2] + ' n\'a pas de page ' + m[3] + '.', 404);
        return { fichier: f, objet: o, entree: e, id: e.id, carte: +m[1], ev: +m[2], page: +m[3], liste: function () { return p.list; }, poser: function (l) { p.list = l; }, evs: o.events };
    }
    m = /^ce:(\d+)$/.exec(source || '');
    if (m) { o = data('CommonEvents'); var ce = o[+m[1]]; if (!ce) throw erreur('Pas d\'événement commun ' + m[1] + '.', 404); return { fichier: 'CommonEvents', objet: o, entree: ce, id: ce.id, ce: ce.id, liste: function () { return ce.list; }, poser: function (l) { ce.list = l; } }; }
    m = /^troupe:(\d+):(\d+)$/.exec(source || '');
    if (m) {
        o = data('Troops'); var t = o[+m[1]]; if (!t) throw erreur('Pas de troupe ' + m[1] + '.', 404);
        var pt = t.pages[+m[2] - 1]; if (!pt) throw erreur('La troupe ' + m[1] + ' n\'a pas de page ' + m[2] + '.', 404);
        return { fichier: 'Troops', objet: o, entree: t, id: t.id, troupe: t.id, liste: function () { return pt.list; }, poser: function (l) { pt.list = l; } };
    }
    throw erreur('Source illisible : « ' + source + ' » (carte:29:53:1, ce:58, troupe:92:1).');
}

function page(source) {
    var L = lieu(source), list = L.liste(), a = arbre(list);
    var info = toutes().find(function (x) { return x.source === source; }) || { titre: source, ou: source };
    var ctx = null; try { ctx = mod('relire').contexte(); } catch (e) {}
    var acteurs = data('Actors').map(function (x) { return x ? x.name : ''; });
    var evs = L.evs ? L.evs.map(function (e) { return !!e; }) : null;
    // les constats du relecteur, message par message
    var nm = 0;
    (function marquer(l) {
        l.forEach(function (n) {
            if (n.code === 101) {
                n.num = ++nm; n.constats = [];
                if (ctx) n.suite.forEach(function (s, i) { mod('relire').verifierTexte(s.parameters[0], Object.assign({}, ctx, { evs: evs, lac: L.carte === 33, equilibre: false })).forEach(function (k) { k.ligne = i; n.constats.push(k); }); });
            }
            n.branches && n.branches.forEach(function (b) { marquer(b.corps); });
        });
    })(a);
    // une page écrite par un outil des bancs : il la réécrira la prochaine fois qu'il tourne
    var genere = null, notes = list.filter(function (c) { return c.code === 108 || c.code === 408; }).map(function (c) { return String(c.parameters[0]); }).join('\n');
    var g = /Généré par (bancs\/outils\/[\w\/-]+\.js)/.exec(notes);
    if (g) genere = { outil: g[1], habitant: /poser_les_habitants/.test(g[1]) && L.carte ? L.carte + ':' + L.ev : null };
    else if (/◆ SCÈNES/.test(notes)) genere = { outil: 'bancs/outils/poser_les_scenes.js', habitant: null };
    var essai = L.carte ? '/essayer?carte=' + L.carte + '&x=' + L.entree.x + '&y=' + (L.entree.y + 1) : null;
    return { source: source, titre: info.titre, ou: info.ou, version: version(list), arbre: a, genere: genere, acteurs: acteurs, evs: evs, essai: essai, relire: '/relire?source=' + (L.carte ? 'carte:' + L.carte + ':' + L.ev : L.ce ? 'ce:' + L.ce : 'troupe:' + L.troupe) };
}

// ── relire des lignes (la page, pendant qu'on écrit) ; les visages du jeu ──
function verifier(lignes, source) {
    var ctx = mod('relire').contexte(), L = null; try { L = lieu(source); } catch (e) {}
    var evs = L && L.evs ? L.evs.map(function (e) { return !!e; }) : null, out = [];
    (lignes || []).slice(0, 40).forEach(function (t, i) { mod('relire').verifierTexte(String(t), Object.assign({}, ctx, { evs: evs, lac: L && L.carte === 33, equilibre: false })).forEach(function (k) { k.ligne = i; out.push(k); }); });
    return out;
}
function visages() { try { return fs.readdirSync(F('img', 'faces')).filter(function (n) { return /\.png$/i.test(n); }).map(function (n) { return n.replace(/\.png$/i, ''); }).sort(); } catch (e) { return []; } }

// ── contrôler l'arbre reçu ──────────────────────────────────────────────────
function propre(a, chemin) {
    if (!Array.isArray(a)) throw erreur('Arbre illisible' + chemin + '.');
    return a.map(function (n, i) {
        var ici = chemin + ' › ' + (i + 1);
        if (!n || typeof n !== 'object') throw erreur('Nœud illisible' + ici + '.');
        if (n.code === 101) {
            var p = (n.cmd && n.cmd.parameters) || [];
            var face = String(p[0] || ''), idx = Number(p[1]) || 0, fond = Number(p[2]) || 0, pos = p[3] === undefined ? 2 : Number(p[3]);
            if (!/^[^\/\\]*$/.test(face)) throw erreur('Un visage ne peut pas avoir de dossier' + ici + '.');
            if (idx !== Math.round(idx) || idx < 0 || idx > 7) throw erreur('Le numéro du visage va de 0 à 7' + ici + '.');
            if ([0, 1, 2].indexOf(fond) < 0 || [0, 1, 2].indexOf(pos) < 0) throw erreur('Fond ou position du message inconnus' + ici + '.');
            var lignes = (n.suite || []).map(function (s) { if (!s || s.code !== 401 || typeof (s.parameters || [])[0] !== 'string') throw erreur('Une ligne de message illisible' + ici + '.'); return { code: 401, parameters: [s.parameters[0]] }; });
            if (!lignes.length) throw erreur('Un message sans ligne' + ici + ' : écris quelque chose, ou ôte-le.');
            return { code: 101, cmd: { code: 101, parameters: [face, idx, fond, pos] }, suite: lignes, branches: [], fin: null };
        }
        var c = { code: n.code, cmd: n.cmd, suite: n.suite || [], branches: (n.branches || []).map(function (b, j) { return { marque: b.marque || null, corps: propre(b.corps || [], ici + '.' + (j + 1)), nouveau: !!b.nouveau }; }), fin: n.fin || null };
        if (n.brut) c.brut = true;
        if (n.indent !== undefined) c.indent = n.indent;
        if (n.code === 102) {
            var opts = c.branches.filter(function (b) { return b.marque && b.marque.code === 402; });
            if (opts.length > 6) throw erreur('Six choix au plus' + ici + '.');
            opts.forEach(function (b, k) { var t = String((b.marque.parameters || [])[1] || ''); if (!t.trim()) throw erreur('Un choix sans texte' + ici + '.'); b.marque = { code: 402, parameters: [k, t] }; });
            c.cmd = Object.assign({}, c.cmd, { parameters: [opts.map(function (b) { return b.marque.parameters[1]; })].concat((c.cmd.parameters || []).slice(1)) });
        }
        return c;
    });
}
// la page sans ses messages (et sans les textes des choix, sans les choix neufs restés vides) : elle doit rester la même
function squelette(a) {
    return a.filter(function (n) { return n.code !== 101; }).map(function (n) {
        var cmd = n.code === 102 ? { code: 102, parameters: [null].concat((n.cmd.parameters || []).slice(1)) } : n.cmd;
        var br = (n.branches || []).filter(function (b) { return !(b.nouveau && JSON.stringify(squelette(b.corps)) === JSON.stringify([{ cmd: { code: 0, parameters: [] }, suite: [], branches: [], fin: null }])); });
        return { cmd: cmd, suite: n.suite || [], branches: br.map(function (b) { return { marque: b.marque && b.marque.code === 402 ? { code: 402 } : b.marque, corps: squelette(b.corps) }; }), fin: n.fin || null, brut: n.brut || undefined, indent: n.indent };
    });
}

// ── poser ───────────────────────────────────────────────────────────────────
function ecrireFichier(L, motifEntree) {
    var f = F('data', L.fichier + '.json'), t = lireTexte(f), eol = t.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
    var lignes = t.split('\n'), tete = '{"id":' + L.id + ',', fait = false;
    for (var i = 0; i < lignes.length; i++) {
        var cr = /\r$/.test(lignes[i]), x = cr ? lignes[i].slice(0, -1) : lignes[i];
        if (x.indexOf(tete) === 0) { var virgule = /,$/.test(x); lignes[i] = JSON.stringify(L.entree) + (virgule ? ',' : '') + (cr ? '\r' : ''); fait = true; break; }
    }
    var nouveau = lignes.join('\n');
    try { if (!fait || JSON.stringify(JSON.parse(nouveau)) !== JSON.stringify(L.objet)) fait = false; } catch (e) { fait = false; }
    if (!fait) {   // pas la forme de RPG Maker : on réécrit tout le fichier dans sa forme
        if (L.carte) { var m = L.objet, props = Object.keys(m).filter(function (k) { return k !== 'data' && k !== 'events'; }).map(function (k) { return JSON.stringify(k) + ':' + JSON.stringify(m[k]); }).join(','); nouveau = '{' + eol + props + ',' + eol + '"data":' + JSON.stringify(m.data) + ',' + eol + '"events":[' + eol + m.events.map(function (e) { return JSON.stringify(e); }).join(',' + eol) + eol + ']' + eol + '}'; }
        else nouveau = '[' + eol + L.objet.map(function (e) { return JSON.stringify(e); }).join(',' + eol) + eol + ']';
    }
    var copie = P().copieDeSecours(f, 'dialogues', L.fichier);
    fs.writeFileSync(f, nouveau);
    return copie;
}
function poser(o, rappel) {
    P().quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant le projet, il réécrirait la carte et ton dialogue serait perdu).', 409));
        try {
            var L = lieu(o.source), avant = L.liste();
            if (o.version !== version(avant)) throw erreur('Cette page a changé depuis que tu l\'as ouverte (RPG Maker, ou une autre page). Recharge : ce que tu as écrit reste dans le brouillon.', 409);
            var neuf = propre(o.arbre, '');
            if (JSON.stringify(squelette(neuf)) !== JSON.stringify(squelette(arbre(avant))))
                throw erreur('Seuls les messages et les choix se changent ici : le reste de la page (ses commandes, ses « Si », ses combats) doit rester tel quel.');
            var apres = liste(neuf);
            if (!apres.length || apres[apres.length - 1].code !== 0 || apres[apres.length - 1].indent !== 0) apres.push({ code: 0, indent: 0, parameters: [] });
            if (JSON.stringify(apres) === JSON.stringify(avant)) return rappel(null, { ecrit: false });
            L.poser(apres);
            var copie = ecrireFichier(L);
            var journal = [{ type: 'dialogue', source: o.source, titre: (toutes().find(function (x) { return x.source === o.source; }) || {}).titre || o.source, avant: avant, apres: apres }];
            CACHE = null;
            var lot = P().noterHistorique(journal, o.motif || ('💬 ' + journal[0].titre));
            rappel(null, { ecrit: true, lot: lot, copie: copie, version: version(apres) });
        } catch (e) { rappel(e); }
    });
}
function inscrireAnnulation() {
    P().annulateurs.dialogue = {
        inverse: function (c) { return { type: 'dialogue', source: c.source, titre: c.titre, avant: c.apres, apres: c.avant }; },
        ecrire: function (liste, motif, rappel) {
            P().quandFerme(function (ouvert) {
                if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord.', 409));
                try {
                    var journal = [];
                    liste.forEach(function (c) {
                        var L = lieu(c.source);
                        if (JSON.stringify(L.liste()) !== JSON.stringify(c.avant)) throw erreur('La page « ' + c.titre + ' » a changé depuis : annuler écraserait ce changement.', 409);
                        L.poser(c.apres); ecrireFichier(L); journal.push(c);
                    });
                    CACHE = null;
                    rappel(null, { ecrit: true, lot: P().noterHistorique(journal, motif) });
                } catch (e) { rappel(e); }
            });
        }
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); CACHE = null; inscrireAnnulation(); return C; }, C: C,
    arbre: arbre, liste: liste, toutes: toutes, chercher: chercher, page: page, poser: poser, squelette: squelette, version: version, propre: propre
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(function () { var l = chercher(q.get('q')); return { total: l.length, liste: l.slice(0, 600) }; });
    if (!post && sous === '/page') return sur(function () { return page(q.get('source')); });
    if (!post && sous === '/visages') return sur(visages);
    if (post && sous === '/verifier') return A.corps(function (d) { sur(function () { return verifier(d.lignes, d.source); }); });
    if (post && sous === '/poser') return A.corps(function (d) { poser(d, A.rappel); });
    A.json(404, { erreur: 'Inconnu.' });
};
