// ═══════════════════════════════════════════════════════════════════════════
//  CHERCHER PARTOUT (Studio → Ctrl+K)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : Ctrl+K. Sur n'importe quelle page
//  du Studio, Ctrl+K (ou « / ») ouvre une recherche, et le résultat mène au bon
//  outil, déjà ouvert sur la chose :
//
//    · les outils du Studio (lus sur la page d'accueil : un outil ajouté y est) ;
//    · les recettes ;
//    · le jeu : troupes (→ l'arène), ennemis, compétences, objets, armes, armures
//      (→ le butin), cartes (→ les cartes), interrupteurs, variables, états,
//      événements communs, héros, classes, animations (→ « Où c'est utilisé ? ») ;
//    · les habitants (→ leur fiche), les quêtes, les notes du carnet, les articles
//      du guide (CLAUDE.md) ;
//    · une phrase que dit le jeu (→ le script de l'événement, au relecteur).
//
//  Sans accents ni majuscules (« keveratus » trouve Kevératus) ; un nombre trouve
//  le numéro (« 92 » : la troupe 92, l'objet 92…).
//
//    GET /api/chercher?q=…  → { q, resultats: [{ genre, ic, titre, sous, href }] }
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function mod(n) { var m = require('./' + n + '.js'); if (!m.C || m.C.racine !== C.racine) m.configurer({ racine: C.racine }); return m; }   // sans vider son cache s'il est déjà réglé
function sansAccents(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
var ATELIER = /^[■★✎]|^MAP\d+$|\(DÉMO\)/;

// où mène une chose du jeu
var VERS = {
    troupe: function (id) { return '/arene?troupe=' + id; },
    objet: function (id) { return '/butin?genre=objet&id=' + id; },
    arme: function (id) { return '/butin?genre=arme&id=' + id; },
    armure: function (id) { return '/butin?genre=armure&id=' + id; },
    carte: function (id) { return '/cartes?carte=' + id; }
};
var ORDRE = ['outil', 'recette', 'troupe', 'ennemi', 'heros', 'competence', 'objet', 'arme', 'armure', 'etat', 'carte', 'habitant', 'quete', 'interrupteur', 'variable', 'evenement', 'classe', 'animation', 'note', 'article', 'texte'];
var MAX = { outil: 6, recette: 3, texte: 6, note: 6, article: 5 };

// ── les outils, lus sur l'accueil ────────────────────────────────────────────
function outils() {
    var t = ''; try { t = fs.readFileSync(path.join(__dirname, 'pages', 'accueil.html'), 'utf8'); } catch (e) {}
    var r = [], re = /<a class="outil"[^>]*href="([^"]+)"[^>]*>\s*<div class="ic">([^<]*)<\/div>\s*<h2>([^<]*)<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/g, m;
    while ((m = re.exec(t))) r.push({ href: m[1], ic: m[2].trim(), titre: m[3].trim(), sous: m[4].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() });
    return r;
}

// ── ce qui ne change qu'avec le projet ───────────────────────────────────────
function signature() { var s = []; try { fs.readdirSync(F('data')).forEach(function (n) { if (/\.json$/.test(n)) s.push(n + fs.statSync(F('data', n)).mtimeMs); }); } catch (e) {} return s.join('|'); }
var CACHE = null;
function index() {
    var sig = signature();
    if (CACHE && CACHE.sig === sig && CACHE.racine === C.racine) return CACHE.v;
    var mi = lireJ(F('data', 'MapInfos.json')), parId = {}, habitants = [];
    mi.forEach(function (m) { if (m) parId[m.id] = m; });
    function racine(id) { var m = parId[id], n = 0; while (m && m.parentId && parId[m.parentId] && n++ < 99) m = parId[m.parentId]; return m ? m.id : id; }
    var rd = racine(lireJ(F('data', 'System.json')).startMapId);
    mi.forEach(function (m) {
        if (!m || racine(m.id) !== rd || ATELIER.test(m.name)) return;
        var f = F('data', 'Map' + String(m.id).padStart(3, '0') + '.json'); if (!fs.existsSync(f)) return;
        lireJ(f).events.forEach(function (e) {
            if (!e || ATELIER.test(e.name)) return;
            var nom = '', role = '', fiche = '';
            e.pages.forEach(function (pg) {
                pg.list.forEach(function (c) {
                    if (c.code !== 108) return;
                    var t = String(c.parameters[0]), x = /^◆ HABITANT · ([^—\n]+?)(?:\s+—\s+(.*))?$/.exec(t), y = /^◆ FICHE · ([^—(\n]+)/.exec(t);
                    if (x && !nom) { nom = x[1].trim(); role = (x[2] || '').trim(); }
                    if (y && !fiche) fiche = y[1].trim();
                });
            });
            nom = fiche || nom;
            if (nom) habitants.push({ cle: m.id + ':' + e.id, nom: nom, role: role, carte: m.name, ev: e.name });
        });
    });
    var textes = [];
    try { mod('relire').textes().forEach(function (x) { if (!x.atelier && x.genre !== 'base') textes.push({ source: x.source, ou: x.ou, t: x.lignes.join(' ').replace(/\\[A-Za-z]+\[[^\]]*\]|\\[A-Za-z{}|.!<>^$]/g, '').replace(/\s+/g, ' ').trim() }); }); } catch (e) {}
    textes.forEach(function (x) { x.n = sansAccents(x.t); });
    CACHE = { sig: sig, racine: C.racine, v: { habitants: habitants, textes: textes } };
    return CACHE.v;
}

// le guide : les articles de CLAUDE.md (relus quand il change)
var GUIDE = null;
function guide() {
    var m = 0; try { m = fs.statSync(F('CLAUDE.md')).mtimeMs; } catch (e) {}
    if (GUIDE && GUIDE.m === m && GUIDE.racine === C.racine) return GUIDE.l;
    var l = []; try { l = mod('manuel').manuel().guide.map(function (a) { return { n: a.n, titre: a.titre, chapitre: a.chapitre }; }); } catch (e) {}
    GUIDE = { m: m, racine: C.racine, l: l };
    return l;
}

// ── chercher ─────────────────────────────────────────────────────────────────
function score(q, titre, sous, id) {
    var t = sansAccents(titre), s = sansAccents(sous);
    if (id !== undefined && String(id) === q) return 100;
    if (t === q) return 90;
    if (t.indexOf(q) === 0) return 70;
    if (new RegExp('(^|[^a-z0-9])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t)) return 60;
    if (t.indexOf(q) >= 0) return 45;
    if (s && s.indexOf(q) >= 0) return 20;
    return 0;
}
function chercher(brut) {
    var q = sansAccents(String(brut || '').trim());
    if (!q) return { q: '', resultats: [] };
    var r = [];
    function ajoute(genre, ic, titre, sous, href, id, sc) { var s = sc === undefined ? score(q, titre, sous, id) : sc; if (s > 0) r.push({ genre: genre, ic: ic, titre: titre, sous: sous || '', href: href, score: s }); }
    outils().forEach(function (o) { ajoute('outil', o.ic, o.titre, o.sous, o.href); });
    try { mod('recettes').liste().forEach(function (x) { ajoute('recette', '📖', 'Recette : ' + x.titre, x.pour, '/recettes?id=' + x.id); }); } catch (e) {}
    // le jeu, par l'index de « Où c'est utilisé ? »
    try {
        var Rf = mod('references');
        if (q.length >= 1) Rf.chercher(brut).concat(/^\d+$/.test(q) ? [] : Rf.chercher(q)).forEach(function (x) {
            var href = VERS[x.genre] ? VERS[x.genre](x.id) : '/references?genre=' + x.genre + '&id=' + x.id;
            ajoute(x.genre, x.ic, x.nom, x.un + ' n° ' + x.id + (x.n ? ' · servi à ' + x.n + ' endroit(s)' : ''), href, x.id);
        });
    } catch (e) {}
    var ix = index();
    ix.habitants.forEach(function (h) { ajoute('habitant', '🏘', h.nom, (h.role ? h.role + ' · ' : '') + h.carte + ' (' + h.cle + ')', '/habitants?cle=' + h.cle, h.cle); });
    try { mod('quetes').toutes().liste.forEach(function (x) { if (!x.atelier) ajoute('quete', '📜', x.titre, 'quête « ' + x.id + ' »' + (x.de ? ' · de ' + x.de : ''), '/quetes?id=' + encodeURIComponent(x.id), x.id); }); } catch (e) {}
    try { mod('carnet').chercher(brut).slice(0, 12).forEach(function (n) { ajoute('note', '📓', n.titre, (n.type ? n.type + ' · ' : '') + (n.extrait || ''), '/carnet?note=' + encodeURIComponent(n.titre), undefined, n.score === 2 ? 50 : 15); }); } catch (e) {}
    guide().forEach(function (a) { ajoute('article', '📚', a.titre, a.chapitre, '/manuel?article=' + a.n); });
    if (q.length >= 4) {
        var n = 0;
        ix.textes.forEach(function (x) {
            if (n >= 30) return;
            var i = x.n.indexOf(q); if (i < 0) return; n++;
            var debut = Math.max(0, i - 40), extrait = (debut ? '…' : '') + x.t.slice(debut, i + q.length + 60) + (i + q.length + 60 < x.t.length ? '…' : '');
            ajoute('texte', '💬', '« ' + extrait + ' »', x.ou, '/relire?source=' + encodeURIComponent(x.source), undefined, 10);
        });
    }
    // les meilleurs d'abord ; quelques-uns par genre
    r.sort(function (a, b) { return b.score - a.score || ORDRE.indexOf(a.genre) - ORDRE.indexOf(b.genre) || a.titre.localeCompare(b.titre, 'fr'); });
    var par = {}, vus = {}, out = [];
    r.forEach(function (x) {
        var k = x.genre + '|' + x.href; if (vus[k]) return; vus[k] = 1;
        par[x.genre] = (par[x.genre] || 0) + 1;
        if (par[x.genre] > (MAX[x.genre] || 8)) return;
        out.push(x);
    });
    return { q: brut, resultats: out.slice(0, 60) };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); CACHE = null; return C; }, C: C,
    chercher: chercher, outils: outils, sansAccents: sansAccents
};
module.exports.route = function (req, res, sous, url, A) {
    if (req.method !== 'GET') return A.json(404, { erreur: 'Inconnu.' });
    try {
        if (sous === '') return A.json(200, chercher(url.searchParams.get('q')));
        if (sous === '/outils') return A.json(200, outils());
    } catch (e) { return A.ko(e); }
    A.json(404, { erreur: 'Inconnu.' });
};
