// ═══════════════════════════════════════════════════════════════════════════
//  LE FIL DE L'HISTOIRE (Studio → 🧵)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : le fil de l'histoire. L'histoire
//  d'un jeu RPG Maker tient dans ses interrupteurs et ses variables : une page
//  d'événement en allume un, d'autres pages l'attendent pour paraître, et
//  celles-là en allument d'autres. Cet outil suit ces chaînes, en lecture
//  seule : ce qui allume un interrupteur (et ce qu'il fallait pour y arriver),
//  ce qui s'ouvre une fois qu'il l'est, le fil entier en étapes, et les trous
//  (attendu mais jamais allumé, allumé mais jamais attendu, une boucle).
//
//    GET /api/fil              → { noeuds, aretes, etapes, trous, depart }
//    GET /api/fil/noeud?id=s27 → un interrupteur (s27) ou une condition de
//                                variable (v889>=2) : qui le pose, qui l'attend,
//                                ce qu'il faut d'abord (le moment à essayer)
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function sansCodes(t) { return String(t || '').replace(/\\[A-Za-z]+\[[^\]]*\]|\\[{}|.!<>^$]|\\n<[^>]*>/g, '').replace(/<[^<>]{0,40}>/g, '').trim(); }

var DECL = ['action', 'contact du héros', 'contact de l\'événement', 'démarrage auto', 'processus parallèle'];

// ── lire les pages : leurs conditions, ce qu'elles posent ──────────────────
function lirePage(list, p) {
    var appels = [], texte = '', pile = [];
    p.sous = {};   // un interrupteur allumé dans un « Si l'interrupteur n est allumé » : il dépend aussi de n
    list.forEach(function (c) {
        var q = c.parameters;
        if (c.code !== 411 && c.code !== 412) while (pile.length && pile[pile.length - 1].indent >= c.indent) pile.pop();
        if (c.code === 411 && pile.length && pile[pile.length - 1].indent === c.indent) pile[pile.length - 1].sinon = true;
        if (c.code === 412 && pile.length && pile[pile.length - 1].indent === c.indent) pile.pop();
        var dans = pile.filter(function (x) { return x.sw && !x.sinon; }).map(function (x) { return x.sw; });
        if (c.code === 111) pile.push({ indent: c.indent, sw: q[0] === 0 && q[2] === 0 ? q[1] : 0 });
        if (c.code === 121) for (var i = q[0]; i <= q[1] && i - q[0] < 100; i++) {
            (q[2] === 0 ? p.allume : p.eteint).push(i);
            if (q[2] === 0 && dans.length) p.sous[i] = (p.sous[i] || []).concat(dans);
        }
        if (c.code === 117 && dans.length) (p.sousAppel = p.sousAppel || {})[q[0]] = dans;
        if (c.code === 122) {
            for (var j = q[0]; j <= q[1] && j - q[0] < 100; j++) {
                var val = q[3] === 0 ? q[4] : null;   // une constante ; sinon une autre variable, un hasard, une donnée du jeu…
                p.vars.push({ id: j, op: ['=', '+', '−', '×', '÷', '%'][q[2]] || '=', val: val });
            }
        }
        if (c.code === 111 && q[0] === 0) p.si.push(q[1]);
        if (c.code === 111 && q[0] === 1) p.siVar.push(q[1]);
        if (c.code === 117) appels.push(q[0]);
        if ((c.code === 401 || c.code === 405) && texte.length < 140) texte += (texte ? ' ' : '') + sansCodes(q[0]);
        if (c.code === 201 && q[0] === 0 && !p.va) p.va = { carte: q[1], x: q[2], y: q[3] };
        if (c.code === 301 && !p.combat && q[0] === 0) p.combat = q[1];
    });
    p.texte = texte.slice(0, 140);
    p.appels = appels;
    return p;
}
function index() {
    var mi = data('MapInfos'), sys = data('System'), CE = data('CommonEvents'), pages = [];
    var nomsCartes = {}; mi.forEach(function (m) { if (m) nomsCartes[m.id] = m.name; });
    mi.forEach(function (m) {
        if (!m) return;
        var f = F('data', 'Map' + String(m.id).padStart(3, '0') + '.json');
        if (!fs.existsSync(f)) return;
        var carte = lireJ(f);
        carte.events.forEach(function (e) {
            if (!e) return;
            e.pages.forEach(function (pg, k) {
                var c = pg.conditions, p = { cle: m.id + ':' + e.id + ':' + (k + 1), carte: m.id, nomCarte: m.name, ev: e.id, nom: e.name, page: k + 1, x: e.x, y: e.y,
                    decl: DECL[pg.trigger] || '', sw: [], var: [], soi: c.selfSwitchValid ? c.selfSwitchCh : '', objet: c.itemValid ? c.itemId : 0, acteur: c.actorValid ? c.actorId : 0,
                    allume: [], eteint: [], vars: [], si: [], siVar: [] };
                if (c.switch1Valid) p.sw.push(c.switch1Id); if (c.switch2Valid && c.switch2Id !== c.switch1Id) p.sw.push(c.switch2Id);
                if (c.variableValid) p.var.push({ id: c.variableId, min: c.variableValue });
                p.ou = 'Carte ' + m.id + ' « ' + m.name + ' » → événement ' + e.id + ' « ' + e.name + ' » → page ' + (k + 1);
                pages.push(lirePage(pg.list, p));
            });
        });
    });
    CE.forEach(function (e) {
        if (!e) return;
        var p = { cle: 'ce:' + e.id, ce: e.id, nom: e.name, decl: e.trigger === 1 ? 'démarrage auto' : e.trigger === 2 ? 'processus parallèle' : 'appelé', sw: e.trigger ? [e.switchId] : [], var: [], allume: [], eteint: [], vars: [], si: [], siVar: [] };
        p.ou = 'Base de données (F9) → Événements communs → n° ' + e.id + ' « ' + e.name + ' »';
        pages.push(lirePage(e.list, p));
    });
    // un événement commun appelé agit pour la page qui l'appelle (ses interrupteurs, ses variables)
    var parCE = {}; pages.forEach(function (p) { if (p.ce) parCE[p.ce] = p; });
    pages.forEach(function (p) {
        p.allumeTout = p.allume.slice(); p.varsTout = p.vars.slice(); p.par = [];
        var vu = {}, pile = p.appels.slice();
        while (pile.length) {
            var id = pile.shift(); if (vu[id]) continue; vu[id] = 1;
            var c = parCE[id]; if (!c || c === p) continue;
            var site = (p.sousAppel && p.sousAppel[id]) || [];
            c.allume.forEach(function (s) {
                if (p.allumeTout.indexOf(s) < 0) { p.allumeTout.push(s); p.par.push({ s: s, ce: id }); }
                var d = site.concat(c.sous[s] || []); if (d.length) p.sous[s] = (p.sous[s] || []).concat(d);
            });
            p.varsTout = p.varsTout.concat(c.vars);
            pile = pile.concat(c.appels);
        }
    });
    return { pages: pages, sys: sys, nomsCartes: nomsCartes };
}

// ── les nœuds : un interrupteur (« s27 »), une condition de variable (« v889>=2 ») ──
function cleVar(id, min) { return 'v' + id + '>=' + min; }
function nomNoeud(cle, sys) {
    var m = /^s(\d+)$/.exec(cle); if (m) return '🔘 ' + m[1] + ' · ' + (sys.switches[m[1]] || '(sans nom)');
    m = /^v(\d+)>=(-?\d+)$/.exec(cle); if (m) return '🔢 ' + m[1] + ' · ' + (sys.variables[m[1]] || '(sans nom)') + ' ≥ ' + m[2];
    return cle;
}
function besoins(p) { return p.sw.map(function (s) { return 's' + s; }).concat(p.var.map(function (v) { return cleVar(v.id, v.min); })); }
function plugins() {
    try { var R = require('./references.js'); R.configurer({ racine: C.racine }); var sw = {}, va = {};
        R.resume('interrupteur').liste.forEach(function (x) { if (x.signes.some(function (s) { return s.cle === 'plugin'; })) sw[x.id] = 1; });
        R.resume('variable').liste.forEach(function (x) { if (x.signes.some(function (s) { return s.cle === 'plugin'; })) va[x.id] = 1; });
        return { sw: sw, va: va };
    } catch (e) { return { sw: {}, va: {} }; }
}
// qui pose un nœud : une page qui allume l'interrupteur ; pour une variable, une page qui la met à une constante ≥ min (sûr) ou la change autrement (peut-être)
function poseurs(cle, I) {
    var m = /^s(\d+)$/.exec(cle), l = [];
    if (m) { var s = +m[1]; I.pages.forEach(function (p) { if (p.allumeTout.indexOf(s) >= 0) l.push({ p: p, sur: true, par: (p.par.filter(function (x) { return x.s === s; })[0] || {}).ce }); }); return l; }
    m = /^v(\d+)>=(-?\d+)$/.exec(cle);
    if (m) {
        var id = +m[1], min = +m[2];
        I.pages.forEach(function (p) {
            var vs = p.varsTout.filter(function (v) { return v.id === id; });
            if (!vs.length) return;
            var sur = vs.some(function (v) { return v.op === '=' && v.val !== null && v.val >= min; });
            var peut = vs.some(function (v) { return v.op !== '=' || v.val === null; });
            if (sur || peut) l.push({ p: p, sur: sur });
        });
    }
    return l;
}
function graphe() {
    var I = index(), noeuds = {}, aretes = {}, P = plugins();
    function noeud(cle) { return noeuds[cle] = noeuds[cle] || { id: cle, nom: nomNoeud(cle, I.sys), attendu: 0, pose: 0, si: 0 }; }
    I.pages.forEach(function (p) {
        var bs = besoins(p);
        bs.forEach(function (b) { noeud(b).attendu++; });
        p.si.forEach(function (s) { noeud('s' + s).si++; });
    });
    // les variables : seulement celles qu'une page attend (par seuil)
    Object.keys(noeuds).forEach(function (cle) { noeuds[cle].pose = poseurs(cle, I).length; });
    I.pages.forEach(function (p) { p.allumeTout.forEach(function (s) { var n = noeud('s' + s); if (!n._compte) n.pose = poseurs('s' + s, I).length; n._compte = 1; }); });
    // les arêtes : une page qui attend A pose B
    I.pages.forEach(function (p) {
        var bs = besoins(p), poses = p.allumeTout.map(function (s) { return 's' + s; });
        p.varsTout.forEach(function (v) { Object.keys(noeuds).forEach(function (k) { var m = /^v(\d+)>=(-?\d+)$/.exec(k); if (m && +m[1] === v.id && ((v.op === '=' && v.val !== null && v.val >= +m[2]) || v.op !== '=' || v.val === null)) poses.push(k); }); });
        poses.forEach(function (b) {
            var sb = /^s(\d+)$/.exec(b), dedans = sb && p.sous[+sb[1]] ? p.sous[+sb[1]].map(function (x) { return 's' + x; }) : [];
            bs.concat(dedans).forEach(function (a) { if (a !== b) { noeud(a); var k = a + '→' + b; aretes[k] = aretes[k] || { de: a, vers: b, n: 0 }; aretes[k].n++; } });
        });
    });
    var A = Object.keys(aretes).map(function (k) { return aretes[k]; });
    // les étapes : la plus longue chaîne depuis un départ (sans compter une boucle)
    var suiv = {}, prec = {};
    A.forEach(function (a) { (suiv[a.de] = suiv[a.de] || []).push(a.vers); (prec[a.vers] = prec[a.vers] || []).push(a.de); });
    var etape = {}, boucles = [], enCours = {};
    function prof(k) {
        if (etape[k] !== undefined) return etape[k];
        if (enCours[k]) { boucles.push(k); return 0; }
        enCours[k] = 1;
        var d = 0; (prec[k] || []).forEach(function (p) { d = Math.max(d, prof(p) + 1); });
        delete enCours[k];
        return etape[k] = d;
    }
    var liste = Object.keys(noeuds).map(function (k) { var n = noeuds[k]; delete n._compte; n.etape = prof(k); n.plugin = /^s/.test(k) ? !!P.sw[+k.slice(1)] : !!P.va[+/^v(\d+)/.exec(k)[1]]; n.suivants = (suiv[k] || []).length; return n; });
    // seulement le fil : ce qui est posé ET attendu par des événements, ou relié à un autre nœud
    var fil = liste.filter(function (n) { return n.attendu && n.pose || suiv[n.id] || prec[n.id]; });
    var trous = {
        jamaisPose: liste.filter(function (n) { return n.attendu && !n.pose && !n.plugin; }).sort(function (a, b) { return b.attendu - a.attendu; }),
        jamaisAttendu: liste.filter(function (n) { return n.pose && !n.attendu && !n.si && !n.plugin && /^s/.test(n.id); }).sort(function (a, b) { return b.pose - a.pose; }),
        boucles: boucles.filter(function (v, i, t) { return t.indexOf(v) === i; }).map(function (k) { return noeuds[k]; })
    };
    var etapes = [];
    fil.forEach(function (n) { (etapes[n.etape] = etapes[n.etape] || []).push(n.id); });
    return { noeuds: fil, aretes: A.filter(function (a) { return noeuds[a.de] && noeuds[a.vers]; }), etapes: etapes.map(function (e) { return e || []; }), trous: trous, total: { pages: I.pages.length, interrupteurs: liste.filter(function (n) { return /^s/.test(n.id); }).length } };
}

function resumePage(p) {
    return { cle: p.cle, ou: p.ou, nom: p.nom, carte: p.carte, ev: p.ev, page: p.page, ce: p.ce, x: p.x, y: p.y, decl: p.decl, texte: p.texte,
        besoins: besoins(p), soi: p.soi, objet: p.objet, acteur: p.acteur, allume: p.allumeTout, eteint: p.eteint, vars: p.varsTout.slice(0, 8), combat: p.combat || 0, va: p.va || null };
}
function noeudDetail(cle) {
    if (!/^(s\d+|v\d+>=-?\d+)$/.test(String(cle))) throw erreur('Un interrupteur (« s27 ») ou une condition de variable (« v889>=2 »).');
    var I = index(), sys = I.sys, m = /^s(\d+)$/.exec(cle);
    if (m && !(+m[1] < sys.switches.length)) throw erreur('Pas d\'interrupteur n° ' + m[1] + '.', 404);
    var mv = /^v(\d+)>=/.exec(cle);
    if (mv && !(+mv[1] < sys.variables.length)) throw erreur('Pas de variable n° ' + mv[1] + '.', 404);
    var pos = poseurs(cle, I);
    var attend = I.pages.filter(function (p) { return besoins(p).indexOf(cle) >= 0; });
    var si = m ? I.pages.filter(function (p) { return p.si.indexOf(+m[1]) >= 0 && besoins(p).indexOf(cle) < 0; }) : [];
    var eteint = m ? I.pages.filter(function (p) { return p.eteint.indexOf(+m[1]) >= 0; }) : [];
    // ce qu'il faut d'abord : les besoins de la première page qui le pose, en remontant (sans boucle)
    var avant = [], vu = {}; vu[cle] = 1;
    (function remonter(k, prof) {
        if (prof > 12) return;
        var ps = poseurs(k, I); if (!ps.length) return;
        // la page la plus simple : la moins exigeante
        ps.sort(function (a, b) { return besoins(a.p).length - besoins(b.p).length || (b.sur ? 1 : 0) - (a.sur ? 1 : 0); });
        var sk = /^s(\d+)$/.exec(k), dedans = sk && ps[0].p.sous[+sk[1]] ? ps[0].p.sous[+sk[1]].map(function (x) { return 's' + x; }) : [];
        besoins(ps[0].p).concat(dedans).forEach(function (b) { if (vu[b]) return; vu[b] = 1; remonter(b, prof + 1); avant.push(b); });
    })(cle, 0);
    // deux moments à essayer : juste avant (ses besoins posés, devant la page qui le pose) et juste après (lui aussi, devant une page qui l'attend)
    function moment(cles, p) {
        var sw = {}, va = {};
        cles.forEach(function (k) { var a = /^s(\d+)$/.exec(k), b = /^v(\d+)>=(-?\d+)$/.exec(k); if (a) sw[a[1]] = true; if (b) va[b[1]] = Math.max(va[b[1]] === undefined ? -Infinity : va[b[1]], +b[2]); });
        return { interrupteurs: sw, variables: va, carte: p ? p.carte : null, x: p ? p.x : null, y: p ? p.y : null, ou: p ? p.ou : '' };
    }
    var surCarte = function (p) { return p.carte; };
    var lePoseur = pos.map(function (x) { return x.p; }).filter(surCarte)[0] || null;
    var lAttente = attend.filter(surCarte)[0] || lePoseur;
    return {
        id: cle, nom: nomNoeud(cle, sys),
        poseurs: pos.map(function (x) { var r = resumePage(x.p); r.sur = x.sur; r.parCE = x.par || 0; return r; }),
        attend: attend.map(resumePage), si: si.map(resumePage), eteint: eteint.map(resumePage),
        avant: avant.map(function (k) { return { id: k, nom: nomNoeud(k, sys) }; }),
        avantMoment: moment(avant, lePoseur), moment: moment(avant.concat([cle]), lAttente)
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); return C; }, C: C,
    index: index, graphe: graphe, noeud: noeudDetail, poseurs: poseurs
};
module.exports.route = function (req, res, sous, url, A) {
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method !== 'GET') return A.json(404, { erreur: 'Inconnu.' });
    if (sous === '') return sur(graphe);
    if (sous === '/noeud') return sur(function () { return noeudDetail(url.searchParams.get('id')); });
    A.json(404, { erreur: 'Inconnu.' });
};
