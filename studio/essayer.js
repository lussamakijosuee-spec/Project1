// ============================================================================
//  ESSAYER — studio/essayer.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-11, sur les idées : « 🧪 départ d'essai, 💾 sauvegardes ».
//  Le vrai jeu s'ouvre dans la page, où l'on veut : une carte et une case,
//  l'équipe, son niveau, l'or, des objets, les interrupteurs et les variables
//  d'un moment de l'histoire, l'heure. Rien n'est écrit dans le jeu.
//  Un départ se garde sous un nom (studio/departs.json) pour le rejouer.
//  Les sauvegardes du test (save/fileN.rpgsave) se lisent : où, qui, quel
//  niveau, l'or, les interrupteurs allumés — et s'ouvrent dans l'essai, ou
//  deviennent un départ.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }

// ── ce que la page propose ─────────────────────────────────────────────────
function noms(l) { return l.map(function (x, i) { return x && x.name ? { id: i, nom: x.name } : null; }).filter(Boolean); }
function infos() {
    var sys = data('System'), acteurs = data('Actors'), mi = data('MapInfos');
    return {
        heros: acteurs.map(function (a) { return a && a.name ? { id: a.id, nom: a.name, visage: a.faceName, iVisage: a.faceIndex, niveau: a.initialLevel, classe: a.classId } : null; }).filter(Boolean),
        equipeDeDepart: sys.partyMembers, depart: { carte: sys.startMapId, x: sys.startX, y: sys.startY },
        objets: noms(data('Items')), armes: noms(data('Weapons')), armures: noms(data('Armors')),
        interrupteurs: sys.switches.map(function (n, i) { return i && n ? { id: i, nom: n } : null; }).filter(Boolean),
        variables: sys.variables.map(function (n, i) { return i && n ? { id: i, nom: n } : null; }).filter(Boolean),
        cartes: mi.filter(Boolean).sort(function (a, b) { return a.order - b.order; }).map(function (m) { return { id: m.id, nom: m.name, parent: m.parentId }; }),
        departs: departs(), monnaie: sys.currencyUnit
    };
}
// les interrupteurs et les variables qu'une carte lit ou écrit (pour les cocher vite)
function carte(id) {
    var f = F('data', 'Map' + String(id).padStart(3, '0') + '.json');
    if (!fs.existsSync(f)) throw erreur('Pas de carte n° ' + id + '.', 404);
    var m = lireJ(f), sys = data('System'), sw = {}, va = {};
    function note(o, n, quoi, ev) { var k = o[n] = o[n] || { id: n, lit: 0, ecrit: 0, evenements: {} }; k[quoi]++; k.evenements[ev] = 1; }
    m.events.forEach(function (e) {
        if (!e) return;
        e.pages.forEach(function (p) {
            var c = p.conditions;
            if (c.switch1Valid) note(sw, c.switch1Id, 'lit', e.name); if (c.switch2Valid) note(sw, c.switch2Id, 'lit', e.name);
            if (c.variableValid) note(va, c.variableId, 'lit', e.name);
            p.list.forEach(function (cm) {
                var q = cm.parameters;
                if (cm.code === 111 && q[0] === 0) note(sw, q[1], 'lit', e.name);
                if (cm.code === 111 && q[0] === 1) note(va, q[1], 'lit', e.name);
                if (cm.code === 121) for (var i = q[0]; i <= q[1] && i - q[0] < 50; i++) note(sw, i, 'ecrit', e.name);
                if (cm.code === 122) for (var j = q[0]; j <= q[1] && j - q[0] < 50; j++) note(va, j, 'ecrit', e.name);
            });
        });
    });
    function liste(o, nomsSys) { return Object.keys(o).map(function (k) { var x = o[k]; return { id: x.id, nom: nomsSys[x.id] || '', lit: x.lit, ecrit: x.ecrit, evenements: Object.keys(x.evenements).slice(0, 6) }; }).sort(function (a, b) { return a.id - b.id; }); }
    return { id: id, largeur: m.width, hauteur: m.height, interrupteurs: liste(sw, sys.switches), variables: liste(va, sys.variables) };
}

// ── les départs gardés ─────────────────────────────────────────────────────
function fichierDeparts() { return F('studio', 'departs.json'); }
function departs() { try { return lireJ(fichierDeparts()).departs || []; } catch (e) { return []; } }
function nettoyer(d) {
    var nom = String(d.nom || '').trim().slice(0, 80);
    if (!nom) throw erreur('Un départ sans nom ?');
    var c = Number(d.carte);
    var f = F('data', 'Map' + String(c).padStart(3, '0') + '.json');
    if (!c || !fs.existsSync(f)) throw erreur('Pas de carte n° ' + d.carte + '.', 404);
    var m = lireJ(f), x = Number(d.x), y = Number(d.y);
    if (!(x >= 0 && y >= 0 && x < m.width && y < m.height)) throw erreur('La case (' + d.x + ', ' + d.y + ') est hors de la carte (' + m.width + ' × ' + m.height + ').');
    var acteurs = data('Actors');
    var equipe = (d.equipe || []).map(Number).filter(function (i) { return acteurs[i] && acteurs[i].name; });
    if (!equipe.length) throw erreur('Une équipe vide ?');
    function paires(o, max) { var r = {}; Object.keys(o || {}).forEach(function (k) { var n = Number(k); if (n > 0 && n < max) r[n] = o[k]; }); return r; }
    function quantites(o, l) { var r = {}; Object.keys(o || {}).forEach(function (k) { var n = Number(k), q = Math.max(0, Math.min(9999, Math.round(Number(o[k]) || 0))); if (l[n] && q) r[n] = q; }); return r; }
    var sys = data('System');
    var sw = paires(d.interrupteurs, sys.switches.length), va = paires(d.variables, sys.variables.length);
    Object.keys(sw).forEach(function (k) { sw[k] = !!sw[k]; });
    Object.keys(va).forEach(function (k) { va[k] = Math.round(Number(va[k]) || 0); });
    return {
        nom: nom, carte: c, x: x, y: y, direction: [2, 4, 6, 8].indexOf(Number(d.direction)) >= 0 ? Number(d.direction) : 2,
        equipe: equipe, niveau: Math.max(1, Math.min(99, Math.round(Number(d.niveau) || 1))), niveauDeChacun: !!d.niveauDeChacun,
        or: Math.max(0, Math.min(99999999, Math.round(Number(d.or) || 0))),
        objets: quantites(d.objets, data('Items')), armes: quantites(d.armes, data('Weapons')), armures: quantites(d.armures, data('Armors')),
        interrupteurs: sw, variables: va,
        // les commandes de plugin rejouées au départ (les quêtes : « QUEST … »), rien d'autre
        commandes: (Array.isArray(d.commandes) ? d.commandes : []).map(function (c) { return String(c).slice(0, 400); }).filter(function (c) { return /^QUEST\s/.test(c); }).slice(0, 80),
        // les interrupteurs locaux allumés au départ (« carte,év,A »)
        soi: (Array.isArray(d.soi) ? d.soi : []).map(String).filter(function (k) { return /^\d+,\d+,[ABCD]$/.test(k); }).slice(0, 40),
        heure: d.heure === null || d.heure === undefined || d.heure === '' ? null : Math.max(0, Math.min(23, Math.round(Number(d.heure)))),
        note: String(d.note || '').slice(0, 1000)
    };
}
function garder(d) {
    var l = departs(), n = nettoyer(d);
    var i = l.findIndex(function (x) { return x.nom.toLowerCase() === n.nom.toLowerCase(); });
    n.date = new Date().toISOString().slice(0, 16).replace('T', ' ');
    if (i >= 0) l[i] = n; else l.push(n);
    fs.writeFileSync(fichierDeparts(), JSON.stringify({ departs: l }, null, 1) + '\n');
    return n;
}
function retirer(nom) {
    var l = departs(), n = l.length;
    l = l.filter(function (x) { return x.nom !== nom; });
    if (l.length === n) throw erreur('Pas de départ « ' + nom + ' ».', 404);
    fs.writeFileSync(fichierDeparts(), JSON.stringify({ departs: l }, null, 1) + '\n');
    return { retire: nom };
}

// ── les sauvegardes du test (save/) ────────────────────────────────────────
var LZ = null;
function lz() {
    if (LZ) return LZ;
    var ctx = {}; vm.runInNewContext(fs.readFileSync(F('js', 'libs', 'lz-string.js'), 'utf8') + ';this.LZString = LZString;', ctx);
    return (LZ = ctx.LZString);
}
// JsonEx du jeu : « @a » (un tableau), « @c » / « @ » (le genre), « @r » (une référence circulaire)
function simple(v) {
    if (Array.isArray(v)) return v.map(simple);
    if (!v || typeof v !== 'object') return v;
    if (v['@a']) return simple(v['@a']);
    if (v['@r'] !== undefined) return null;
    var o = {}; Object.keys(v).forEach(function (k) { if (k[0] !== '@') o[k] = simple(v[k]); }); return o;
}
function lireSauvegarde(n) {
    n = Number(n);
    if (!(n >= 1 && n <= 99)) throw erreur('Sauvegarde ' + n + ' ?');
    var f = F('save', 'file' + n + '.rpgsave');
    if (!fs.existsSync(f)) throw erreur('Pas de sauvegarde n° ' + n + ' (save/file' + n + '.rpgsave).', 404);
    var texte = lz().decompressFromBase64(fs.readFileSync(f, 'utf8'));
    if (!texte) throw erreur('save/file' + n + '.rpgsave ne se lit pas (abîmée ?).', 422);
    return { brut: texte, contenu: simple(JSON.parse(texte)), date: fs.statSync(f).mtime };
}
function resumer(n) {
    var s = lireSauvegarde(n), c = s.contenu, sys = data('System'), mi = data('MapInfos'), acteurs = data('Actors');
    var donnees = (c.actors && c.actors._data) || [];
    var equipe = ((c.party && c.party._actors) || []).map(function (id) {
        var a = donnees[id] || {};
        return { id: id, nom: a._name || (acteurs[id] || {}).name || '?', niveau: a._level || 1, pv: a._hp, classe: a._classId };
    });
    var sw = {}, swl = (c.switches && c.switches._data) || [];
    swl.forEach(function (v, i) { if (v) sw[i] = true; });
    var va = {}, val = (c.variables && c.variables._data) || [];
    val.forEach(function (v, i) { if (v && typeof v === 'number') va[i] = v; });
    function inventaire(o) { var r = {}; Object.keys(o || {}).forEach(function (k) { if (o[k]) r[k] = o[k]; }); return r; }
    var p = c.party || {}, carteId = c.map && c.map._mapId, nomCarte = (mi[carteId] || {}).name || '?';
    var images = (c.system && c.system._framesOnSave) || 0;
    var resume = {
        n: Number(n), date: s.date, carte: carteId, nomCarte: nomCarte, x: c.player && c.player._x, y: c.player && c.player._y, direction: c.player && c.player._direction,
        equipe: equipe, or: p._gold || 0, objets: inventaire(p._items), armes: inventaire(p._weapons), armures: inventaire(p._armors),
        temps: Math.floor(images / 216000) + ':' + String(Math.floor(images / 3600) % 60).padStart(2, '0') + ':' + String(Math.floor(images / 60) % 60).padStart(2, '0'),
        interrupteurs: Object.keys(sw).map(function (k) { return { id: Number(k), nom: sys.switches[k] || '' }; }),
        variables: Object.keys(va).map(function (k) { return { id: Number(k), nom: sys.variables[k] || '', valeur: va[k] }; }),
        heure: c.system && c.system._hour_variableId && typeof val[c.system._hour_variableId] === 'number' ? val[c.system._hour_variableId] : null
    };
    // le départ qu'elle donnerait
    resume.depart = { nom: 'Sauvegarde ' + n + ' · ' + nomCarte, carte: carteId, x: resume.x, y: resume.y, direction: resume.direction, equipe: equipe.map(function (a) { return a.id; }),
        niveau: equipe.length ? Math.max.apply(null, equipe.map(function (a) { return a.niveau; })) : 1, or: resume.or, objets: resume.objets, armes: resume.armes, armures: resume.armures,
        interrupteurs: sw, variables: va, heure: resume.heure };
    return resume;
}
function sauvegardes() {
    var d = F('save');
    if (!fs.existsSync(d)) return [];
    return fs.readdirSync(d).map(function (f) { var m = /^file(\d+)\.rpgsave$/.exec(f); return m ? Number(m[1]) : null; }).filter(Boolean).sort(function (a, b) { return a - b; })
        .map(function (n) { try { var r = resumer(n); delete r.depart; r.interrupteurs = r.interrupteurs.length; r.variables = r.variables.length; return r; } catch (e) { return { n: n, erreur: e.message }; } });
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); LZ = null; return C; }, C: C,
    infos: infos, carte: carte, departs: departs, garder: garder, retirer: retirer, nettoyer: nettoyer, sauvegardes: sauvegardes, resumer: resumer, lireSauvegarde: lireSauvegarde, simple: simple
};
module.exports.route = function (req, res, sous, url, A) {
    var q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method === 'POST') {
        if (sous === '/departs') return A.corps(function (d) { sur(function () { return d.action === 'retirer' ? retirer(String(d.nom || '')) : garder(d.depart || {}); }); });
        if (sous === '/verifier') return A.corps(function (d) { sur(function () { return nettoyer(d); }); });
        return A.json(404, { erreur: 'Inconnu.' });
    }
    if (sous === '') return sur(infos);
    if (sous === '/carte') return sur(function () { return carte(Number(q.get('id'))); });
    if (sous === '/sauvegardes') return sur(sauvegardes);
    if (sous === '/sauvegarde') return sur(function () { return resumer(q.get('n')); });
    if (sous === '/brut') return sur(function () { return { texte: lireSauvegarde(q.get('n')).brut }; });
    A.json(404, { erreur: 'Inconnu.' });
};
