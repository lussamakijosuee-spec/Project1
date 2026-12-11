// ═══════════════════════════════════════════════════════════════════════════
//  LE RELECTEUR (Studio → ✍)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : le relecteur, avec le script.
//  Chaque texte que le joueur lira — les messages, les choix, le texte qui
//  défile (cartes, événements communs, troupes) et la base (descriptions,
//  messages des compétences et des états, profils) — relu, en lecture seule :
//
//    · l'orthographe ? un mot écrit une seule fois dans tout le jeu, à une
//      lettre près d'un mot écrit souvent (« toujous » → « toujours », 37 fois) :
//      le jeu sert de dictionnaire (avec les notes du carnet), rien à installer ;
//    · un mot répété (« le le »), deux espaces, une espace avant la virgule ;
//      un guillemet « ou une parenthèse jamais fermés ;
//    · un nom écrit autrement que dans le jeu (« Ludwing », « Cora », « Ael ») ;
//    · les codes : \C[n] sans couleur, \N[n] sans héros, \V[n] sans variable,
//      un code jamais fermé, une macro \m[…] que DialoguesPlus ne connaît pas,
//      une \bulle[n] au-dessus d'un événement absent de la carte ;
//    · plus de 4 lignes dans un message (YEP_MessageCore jette le reste) ;
//      un message vide ;
//    · « lac » au Village de Pêche (la mer, depuis le 2026-11-09) ;
//    · la même longue réplique dite par deux habitants (« ◆ HABITANT », « ◆ FICHE » :
//      la refonte veut que chacun ait ses mots ; information).
//
//  « ✓ C'est voulu » range un constat à part (studio/relire.json). Le script :
//  les textes d'un événement, page par page, en page de scénario, avec ses
//  constats. `verifierTexte` sert aussi au script du carnet (histoire.js).
//
//    GET  /api/relire                     → { constats, compte, … }
//    GET  /api/relire/script?source=carte:29:12 | ce:5 | troupe:91
//    POST /api/relire/voulu { id, voulu }
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
var ATELIER = /^[■★✎]|^MAP\d+$|\(DÉMO\)/;

// les noms écrits autrement que dans le jeu (réglables dans studio/relire.json, « variantes »)
var VARIANTES = { 'Ludwing': 'ludwing', 'ludwig': 'ludwing', 'Cora': 'Korrah', 'Kora': 'Korrah', 'Korah': 'Korrah', 'Ael': 'Aël', 'Seiryû': 'seiryu' };
// les petits mots qu'on n'écrit jamais deux fois de suite
var DOUBLES = 'le la les de des du un une et à en que qui il elle je tu on ce se sa son ses mon ma mes ton ta tes pour par dans sur avec pas ne au aux'.split(' ');
var CATS = { orthographe: 'Orthographe ?', ponctuation: 'Ponctuation', noms: 'Noms', codes: 'Codes', fenetre: 'La fenêtre', lac: 'La mer', repetition: 'Répétitions' };

// ── ce que JOKO a dit voulu ─────────────────────────────────────────────────
function fichierNotes() { return F('studio', 'relire.json'); }
function notes() { try { return lireJ(fichierNotes()); } catch (e) { return { voulus: {} }; } }
function marquer(id, voulu, texte) {
    if (!/^[0-9a-f]{12}$/.test(String(id))) throw erreur('Un constat inconnu.');
    var n = notes(); n.voulus = n.voulus || {};
    if (voulu) n.voulus[id] = { date: new Date().toISOString().slice(0, 10), texte: String(texte || '').slice(0, 300) }; else delete n.voulus[id];
    fs.writeFileSync(fichierNotes(), JSON.stringify(n, null, 2) + '\n');
    return { id: id, voulu: !!voulu };
}
function variantes() { return Object.assign({}, VARIANTES, notes().variantes || {}); }

// ── les macros de DialoguesPlus (\m[clé]) ───────────────────────────────────
function plugins() {
    try { var t = fs.readFileSync(F('js', 'plugins.js'), 'utf8'); return vm.runInNewContext(t.replace(/var\s+\$plugins\s*=/, '$plugins ='), { $plugins: null }) || []; } catch (e) { return []; }
}
function macros(P) {
    var p = P.filter(function (x) { return x.name === 'DialoguesPlus' && x.status; })[0];
    if (!p) return null;
    var t = p.parameters.macros || ''; try { t = JSON.parse(t); } catch (e) {}
    var m = {}; String(t).split(/\r?\n/).forEach(function (l) { var k = /^\s*([^=\s]+)\s*=/.exec(l); if (k) m[k[1].toLowerCase()] = 1; });
    return m;
}

// ── lire : chaque texte que le joueur lira ──────────────────────────────────
function textes() {
    var mi = data('MapInfos'), L = [], parId = {};
    mi.forEach(function (m) { if (m) parId[m.id] = m; });
    // un atelier : hors de l'arbre de la carte de départ (les démos de MOG…), ou « ■ ★ ✎ », « MAPnnn », « (DÉMO) » (comme Les cartes)
    function racine(id) { var m = parId[id], n = 0; while (m && m.parentId && parId[m.parentId] && n++ < 99) m = parId[m.parentId]; return m ? m.id : id; }
    var rd = racine(data('System').startMapId);
    function atelierCarte(id) { if (racine(id) !== rd) return true; var m = parId[id], n = 0; while (m && n++ < 99) { if (ATELIER.test(m.name)) return true; m = parId[m.parentId]; } return false; }
    function liste(list, lieu) {
        var msg = null;
        function fin() { if (msg) { L.push(msg); msg = null; } }
        (list || []).forEach(function (c, i) {
            var q = c.parameters || [];
            if (c.code === 101 || c.code === 105) { fin(); msg = Object.assign({ genre: c.code === 101 ? 'message' : 'defile', visage: c.code === 101 ? String(q[0] || '') : '', qui: c.code === 101 ? String(q[4] || '') : '', ligne: i + 1, lignes: [] }, lieu); return; }
            if ((c.code === 401 || c.code === 405) && msg) { msg.lignes.push(String(q[0] || '')); return; }
            fin();
            if (c.code === 102) (q[0] || []).forEach(function (ch) { L.push(Object.assign({ genre: 'choix', ligne: i + 1, lignes: [String(ch).replace(/<(si|grisé)\s*:[^>]*>/gi, '').trim()] }, lieu)); });
        });
        fin();
    }
    mi.forEach(function (m) {
        if (!m) return;
        var f = F('data', 'Map' + String(m.id).padStart(3, '0') + '.json');
        if (!fs.existsSync(f)) return;
        var at = atelierCarte(m.id), carte = lireJ(f), evs = {};
        carte.events.forEach(function (e) { if (e) evs[e.id] = 1; });
        carte.events.forEach(function (e) {
            if (!e) return;
            // un habitant (« ◆ HABITANT », « ◆ FICHE », « <Est: 29:28> ») ; une page « <Est: 29:28> » est la même personne que 29:28 (Hilde à l'épicerie)
            function est(pg) { var r = ''; pg.list.forEach(function (c) { var m = (c.code === 108 || c.code === 408) && /<Est:\s*(\d+):(\d+)/.exec(String(c.parameters[0])); if (m && !r) r = 'carte:' + m[1] + ':' + m[2]; }); return r; }
            var hab = e.pages.some(function (pg) { return est(pg) || pg.list.some(function (c) { return c.code === 108 && /^◆ (HABITANT|FICHE)/.test(String(c.parameters[0])); }); });
            e.pages.forEach(function (pg, k) {
                liste(pg.list, { source: 'carte:' + m.id + ':' + e.id, carte: m.id, ev: e.id, page: k + 1, evs: evs, habitant: hab ? (est(pg) || 'carte:' + m.id + ':' + e.id) : '', atelier: at || ATELIER.test(e.name),
                    ou: 'Carte ' + m.id + ' « ' + m.name + ' » → événement ' + e.id + ' « ' + e.name + ' » → page ' + (k + 1) });
            });
        });
    });
    data('CommonEvents').forEach(function (e) {
        if (e) liste(e.list, { source: 'ce:' + e.id, ce: e.id, atelier: ATELIER.test(e.name), ou: 'Base de données (F9) → Événements communs → n° ' + e.id + ' « ' + e.name + ' »' });
    });
    data('Troops').forEach(function (t) {
        if (t) t.pages.forEach(function (pg, k) { liste(pg.list, { source: 'troupe:' + t.id, troupe: t.id, page: k + 1, atelier: ATELIER.test(t.name), ou: 'Base de données (F9) → Troupes → n° ' + t.id + ' « ' + t.name + ' » → page ' + (k + 1) }); });
    });
    // la base : ce que les fenêtres d'aide et le combat écrivent
    [['Skills', 'Compétences', ['description', 'message1', 'message2']], ['Items', 'Objets', ['description']], ['Weapons', 'Armes', ['description']], ['Armors', 'Armures', ['description']],
     ['States', 'États', ['message1', 'message2', 'message3', 'message4']], ['Actors', 'Héros', ['profile', 'nickname']]].forEach(function (g) {
        data(g[0]).forEach(function (x) {
            if (!x || !x.name) return;
            g[2].forEach(function (champ) {
                var t = String(x[champ] || ''); if (!t.trim()) return;
                L.push({ genre: 'base', champ: champ, source: 'base:' + g[0] + ':' + x.id, base: g[0], id: x.id, lignes: t.split('\n'), atelier: false,
                    ou: 'Base de données (F9) → ' + g[1] + ' → n° ' + x.id + ' « ' + x.name + ' » → ' + champ });
            });
        });
    });
    return L;
}

// ── les mots : le jeu (et le carnet) comme dictionnaire ─────────────────────
var RE_MOT = /[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+/g;
function sansCodes(t) { return String(t).replace(/\\[A-Za-z]+\[[^\]]*\]|\\[A-Za-z]+<[^>]*>|\\[{}.|!><^$\\]/g, ' '); }
function compter(L) {
    var n = {};
    function mots(t) { var m; RE_MOT.lastIndex = 0; while ((m = RE_MOT.exec(sansCodes(t)))) { var w = m[0].toLowerCase(); n[w] = (n[w] || 0) + 1; } }
    L.forEach(function (x) { x.lignes.forEach(mots); });
    try { fs.readdirSync(F('carnet')).forEach(function (f) { if (/\.md$/.test(f)) mots(fs.readFileSync(F('carnet', f), 'utf8')); }); } catch (e) {}
    return n;
}
function distance1(a, b) {   // à une lettre près : une remplacée, ajoutée, ôtée, ou deux voisines échangées
    if (a === b) return false;
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    var i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
function sansAccent(w) { return w.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
// une faute vraisemblable : un accent oublié (« leger » / « léger », pas à la fin du mot : « casses » / « cassés »
// est une conjugaison), une lettre doublée ou pas (« prommis » / « promis »). Pas une lettre remplacée, oubliée
// ou échangée : « moisson » / « poisson », « porche » / « proche », « devinent » / « devient » sont deux mots
// (mesuré le 2026-12-11 : presque que des faux ; « tojours » n'est donc pas trouvé).
function fauteDeFrappe(w, v) {
    if (sansAccent(w) === sansAccent(v)) {
        var i = 0; while (i < w.length && w[i] === v[i]) i++;
        // « casses » / « cassés », « tolère » / « toléré » : un é à la fin est une conjugaison, pas une faute (« lumiere » en est une)
        return i >= w.length - 3 && (w[i] === 'é' || v[i] === 'é') ? null : 'accent';
    }
    if (w.length === v.length) return null;
    var l = w.length > v.length ? w : v, c = w.length > v.length ? v : w, k = 0;
    while (k < c.length && l[k] === c[k]) k++;
    return (l[k] === l[k - 1] || l[k] === l[k + 1]) ? 'double' : null;
}
function flexion(a, b) {   // un pluriel, un féminin, une conjugaison : pas une faute
    var c = a.length < b.length ? a : b, l = a.length < b.length ? b : a;
    if (l.indexOf(c) === 0 && /^(s|e|x|es|t|r|z|nt)$/.test(l.slice(c.length))) return true;
    if (a.length === b.length && a.slice(0, -1) === b.slice(0, -1) && /[stxzeér]/.test(a.slice(-1)) && /[stxzeér]/.test(b.slice(-1))) return true;
    return false;
}
function dictionnaire(n) {
    var idx = {};
    Object.keys(n).forEach(function (w) {
        if (n[w] < 4 || w.length < 4) return;
        (idx[w] = idx[w] || []).push(w);
        var sa = '#' + sansAccent(w); (idx[sa] = idx[sa] || []).push(w);
        for (var i = 0; i < w.length; i++) { var d = w.slice(0, i) + w.slice(i + 1); (idx[d] = idx[d] || []).push(w); }
    });
    return function proche(w) {
        if (w.length < 5 || n[w] > 1) return null;
        var cands = {}, l = [w, '#' + sansAccent(w)];
        for (var i = 0; i < w.length; i++) l.push(w.slice(0, i) + w.slice(i + 1));
        l.forEach(function (k) { (idx[k] || []).forEach(function (v) { cands[v] = 1; }); });
        var best = null;
        Object.keys(cands).forEach(function (v) {
            var k = v !== w && (distance1(w, v) || sansAccent(w) === sansAccent(v)) && !flexion(w, v) && fauteDeFrappe(w, v);
            if (k === 'double' && n[v] < 10) k = null;      // une lettre doublée : seulement contre un mot bien plus écrit
            if (k && (!best || n[v] > n[best])) best = v;
        });
        return best ? { mot: best, fois: n[best] } : null;
    };
}

// un guillemet ou une parenthèse sans son autre moitié (sur un message entier : il s'ouvre souvent une ligne plus haut)
function equilibre(nu) {
    var R = [], o = (nu.match(/«/g) || []).length, f = (nu.match(/»/g) || []).length;
    if (o !== f) R.push(o > f ? 'un « jamais fermé' : 'un » jamais ouvert');
    if ((nu.match(/\(/g) || []).length !== (nu.match(/\)/g) || []).length) R.push('une parenthèse jamais fermée');
    return R;
}
// ── vérifier un texte ───────────────────────────────────────────────────────
//  ctx : { proche, variantes, macros, acteurs, variables, nomsVariables, evs, carte }
function verifierTexte(t, ctx) {
    ctx = ctx || {}; t = String(t);
    var R = [];
    function c(cat, quoi, alerte, mot) { R.push({ cat: cat, quoi: quoi, alerte: !!alerte, mot: mot || '' }); }
    var nu = sansCodes(t);
    // l'orthographe
    if (ctx.proche) { var m, vus = {}; RE_MOT.lastIndex = 0; while ((m = RE_MOT.exec(nu))) { var w = m[0].toLowerCase(), p = !vus[w] && ctx.proche(w); vus[w] = 1; if (p) c('orthographe', '« ' + m[0] + ' » : écrit une seule fois dans le jeu — « ' + p.mot + ' » ? (écrit ' + p.fois + ' fois)', false, m[0]); } }
    // la ponctuation
    var d = new RegExp('(^|[^A-Za-zÀ-ÿ])(' + DOUBLES.join('|') + ')\\s+\\2(?=[^A-Za-zÀ-ÿ]|$)', 'i').exec(nu);
    if (d) c('ponctuation', 'un mot répété : « ' + d[2] + ' ' + d[2] + ' »', true, d[2] + ' ' + d[2]);
    if (/\S {2,}\S/.test(t)) c('ponctuation', 'deux espaces de suite', false);
    if (/\S +,/.test(nu)) c('ponctuation', 'une espace avant la virgule', false);
    if (ctx.equilibre !== false) equilibre(nu).forEach(function (q) { c('ponctuation', q, false); });
    // les noms
    var V = ctx.variantes || VARIANTES;
    Object.keys(V).forEach(function (k) { if (new RegExp('(^|[^A-Za-zÀ-ÿ])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[^A-Za-zÀ-ÿ]|$)').test(nu)) c('noms', '« ' + k + ' » : le jeu écrit « ' + V[k] + ' »', true, k); });
    // les codes
    var re = /\\([A-Za-z]+)\[([^\]\n]*)\]/g, x;
    while ((x = re.exec(t))) {
        var code = x[1].toLowerCase(), n = Number(x[2]);
        if (code === 'c' && !(n >= 0 && n <= 31)) c('codes', '\\C[' + x[2] + '] : une couleur entre 0 et 31', true, x[0]);
        if (code === 'n' && ctx.acteurs && !(ctx.acteurs[n] && ctx.acteurs[n].name)) c('codes', '\\N[' + x[2] + '] : aucun héros n° ' + x[2], true, x[0]);
        if (code === 'v' && ctx.variables && !(n >= 1 && n < ctx.variables.length)) c('codes', '\\V[' + x[2] + '] : aucune variable n° ' + x[2], true, x[0]);
        if (code === 'm' && ctx.macros && !ctx.macros[x[2].toLowerCase()]) c('codes', '\\m[' + x[2] + '] : DialoguesPlus ne connaît pas cette macro', true, x[0]);
        if (code === 'bulle' && ctx.evs && n > 0 && !ctx.evs[n]) c('codes', '\\bulle[' + n + '] : aucun événement ' + n + ' sur cette carte', true, x[0]);
    }
    if (/\\[A-Za-z]+\[[^\]]*$/.test(t)) c('codes', 'un code jamais fermé (« [ » sans « ] »)', true);
    if (ctx.lac && /(^|[^A-Za-zÀ-ÿ])lacs?(?=[^A-Za-zÀ-ÿ]|$)/i.test(nu)) c('lac', '« lac » au Village de Pêche : c\'est la mer depuis le 2026-11-09 (sauf le rêve d\'Élise et deux phrases laissées à JOKO)', false, 'lac');
    return R;
}

// ── tout relire ─────────────────────────────────────────────────────────────
var CACHE = null;
function signature() {
    var s = [];
    try { fs.readdirSync(F('data')).forEach(function (n) { if (/\.json$/.test(n)) s.push(n + fs.statSync(F('data', n)).mtimeMs); }); } catch (e) {}
    ['js/plugins.js', 'studio/relire.json'].forEach(function (f) { try { s.push(fs.statSync(F(f)).mtimeMs); } catch (e) {} });
    try { s.push(fs.readdirSync(F('carnet')).length); } catch (e) {}
    return s.join('|');
}
function contexte(L) {
    var P = plugins();
    return { proche: dictionnaire(compter(L)), variantes: variantes(), macros: macros(P), acteurs: data('Actors'), variables: data('System').variables };
}
function idDe(source, ligne, quoi) { return crypto.createHash('sha1').update(source + '\n' + ligne + '\n' + quoi).digest('hex').slice(0, 12); }
function relire() {
    var sig = signature();
    if (CACHE && CACHE.sig === sig && CACHE.racine === C.racine) return CACHE.v;
    var L = textes(), ctx = contexte(L), voulus = notes().voulus || {}, constats = [];
    function ajoute(x, i, k) {
        k.id = idDe(x.source, x.ligne || 0, k.quoi + (i >= 0 ? '\n' + x.lignes[i] : ''));
        k.source = x.source; k.ou = x.ou + (x.ligne ? ', ligne ' + x.ligne : ''); k.genre = x.genre; k.atelier = !!x.atelier;
        k.texte = i >= 0 ? x.lignes[i] : x.lignes.join('\n');
        ['carte', 'ev', 'page', 'ce', 'troupe', 'base', 'id'].forEach(function (p) { if (x[p] !== undefined) k[p === 'id' ? 'fiche' : p] = x[p]; });
        if (voulus[k.id]) k.voulu = voulus[k.id].date;
        constats.push(k);
    }
    var dits = {}, pages = {}, ordre = [];
    L.forEach(function (x) {
        var c2 = Object.assign({}, ctx, { evs: x.evs || null, lac: x.carte === 33, equilibre: false });
        x.lignes.forEach(function (t, i) { verifierTexte(t, c2).forEach(function (k) { ajoute(x, i, k); }); });
        var cle = x.source + '/' + (x.page || 0);       // un guillemet s'ouvre souvent dans un message et se ferme au suivant : la page entière
        if (!pages[cle]) { pages[cle] = { x: x, t: [] }; ordre.push(cle); }
        if (x.genre !== 'choix') pages[cle].t.push(x.lignes.join('\n'));
        if (x.genre === 'message') {
            if (x.lignes.length > 4) ajoute(x, -1, { cat: 'fenetre', quoi: x.lignes.length + ' lignes dans un message : YEP_MessageCore n\'en montre que 4, le reste est jeté', alerte: true });
            if (!x.lignes.some(function (l) { return l.trim(); }) && !x.visage) ajoute(x, -1, { cat: 'fenetre', quoi: 'un message vide (ni texte, ni visage)', alerte: false });
            if (!x.atelier && x.habitant) x.lignes.forEach(function (l) { var k = sansCodes(l).replace(/\\n<[^>]*>/g, '').trim().toLowerCase(); if (k.length >= 30) (dits[k] = dits[k] || []).push(x); });
        }
    });
    ordre.forEach(function (k) { var p = pages[k]; equilibre(sansCodes(p.t.join('\n'))).forEach(function (q) { ajoute(p.x, -1, { cat: 'ponctuation', quoi: q + (p.x.page ? ' (sur toute la page)' : ''), alerte: false }); }); });
    // une réplique dite par deux habitants (ou plus) : un constat par groupe de personnes, pas un par ligne
    var groupes = {};
    Object.keys(dits).forEach(function (k) {
        var qui = {}; dits[k].forEach(function (x) { if (!qui[x.habitant]) qui[x.habitant] = x; });
        var ids = Object.keys(qui).sort(); if (ids.length < 2) return;
        var g = groupes[ids.join('|')] = groupes[ids.join('|')] || { qui: qui, ids: ids, lignes: [] };
        g.lignes.push(k);
    });
    Object.keys(groupes).forEach(function (cle) {
        var g = groupes[cle], x = g.qui[g.ids[0]];
        var i = x.lignes.map(function (y) { return sansCodes(y).trim().toLowerCase(); }).indexOf(g.lignes[0]);
        var k = { cat: 'repetition', quoi: g.lignes.length + ' réplique(s) dite(s) mot pour mot par ' + g.ids.length + ' habitants : ' + g.ids.map(function (y) { return g.qui[y].ou.replace(/ → page \d+$/, ''); }).slice(0, 6).join(' ; ') + (g.ids.length > 6 ? '…' : ''), alerte: false, nombre: g.lignes.length };
        ajoute(x, i, k);
        k.id = idDe(cle, 0, 'repetition');                 // le même groupe garde son « voulu » si le nombre de lignes change
        var v = voulus[k.id]; if (v) k.voulu = v.date; else delete k.voulu;
    });
    var compte = { alertes: 0, infos: 0, ateliers: 0, voulus: 0, textes: L.length, lignes: 0, parCat: {} };
    L.forEach(function (x) { compte.lignes += x.lignes.length; });
    constats.forEach(function (k) {
        if (k.voulu) compte.voulus++; else if (k.atelier) compte.ateliers++; else if (k.alerte) compte.alertes++; else compte.infos++;
        if (!k.voulu && !k.atelier) compte.parCat[k.cat] = (compte.parCat[k.cat] || 0) + 1;
    });
    var v = { constats: constats, compte: compte, categories: CATS, variantes: ctx.variantes, L: L, ctx: ctx };
    CACHE = { sig: sig, racine: C.racine, v: v };
    return v;
}
function resume() { var v = relire(); return { constats: v.constats, compte: v.compte, categories: v.categories, variantes: v.variantes }; }

// ── le script d'une source : ses textes, page par page ──────────────────────
function script(source) {
    source = String(source || '');
    if (!/^(carte:\d+:\d+|ce:\d+|troupe:\d+)$/.test(source)) throw erreur('Une source : « carte:29:12 », « ce:5 » ou « troupe:91 ».');
    var v = relire(), l = v.L.filter(function (x) { return x.source === source; });
    if (!l.length) throw erreur('Aucun texte dans « ' + source + ' ».', 404);
    var parLigne = {};
    v.constats.forEach(function (k) { if (k.source === source) (parLigne[k.ou] = parLigne[k.ou] || []).push(k); });
    var pages = [], cur = null;
    l.forEach(function (x) {
        var titre = x.page ? 'Page ' + x.page : '';
        if (!cur || cur.titre !== titre) { cur = { titre: titre, repliques: [] }; pages.push(cur); }
        var ou = x.ou + (x.ligne ? ', ligne ' + x.ligne : '');
        cur.repliques.push({ genre: x.genre, qui: x.qui || (x.visage ? x.visage : ''), lignes: x.lignes, ligne: x.ligne, constats: parLigne[ou] || [] });
    });
    var x0 = l[0];
    return { source: source, titre: x0.ou.replace(/ → page \d+$/, ''), carte: x0.carte, ev: x0.ev, ce: x0.ce, troupe: x0.troupe, pages: pages };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); CACHE = null; return C; }, C: C,
    relire: relire, resume: resume, script: script, verifierTexte: verifierTexte, marquer: marquer, textes: textes, distance1: distance1, flexion: flexion,
    contexte: function () { return relire().ctx; }, VARIANTES: VARIANTES
};
module.exports.route = function (req, res, sous, url, A) {
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method === 'POST' && sous === '/voulu') return A.corps(function (d) { sur(function () { var r = marquer(d.id, !!d.voulu, d.texte); CACHE = null; return r; }); });
    if (req.method !== 'GET') return A.json(404, { erreur: 'Inconnu.' });
    if (sous === '') return sur(resume);
    if (sous === '/script') return sur(function () { return script(url.searchParams.get('source')); });
    A.json(404, { erreur: 'Inconnu.' });
};
