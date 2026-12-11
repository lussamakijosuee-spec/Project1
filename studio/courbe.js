// ═══════════════════════════════════════════════════════════════════════════
//  LA COURBE DE DIFFICULTÉ (Studio → 📈)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : la courbe de difficulté. En
//  lecture seule. Les combats du jeu (ceux que lancent les événements et les
//  rencontres des cartes, comme le butin les trouve), rangés dans l'ordre où le
//  joueur les croise :
//
//    · la place : combien de passages (« Transférer le joueur ») séparent sa
//      carte du départ — la page laisse choisir le départ (la carte 1 du jeu est
//      la Plaine de Départ, son arène ; l'histoire commence à la Caverne de
//      Pierre) ; un combat lancé par un événement commun prend la place des
//      cartes qui l'appellent, un combat lancé par une troupe celle de la troupe ;
//    · sa force en jeu : les PV de toute la troupe et la plus forte ATQ / MAG,
//      après le rang (EquilibreDesCombats) et les plafonds (YEP_CoreEngine),
//      comme l'arène les calcule ; son rang (le plus haut de ses ennemis) et le
//      niveau que le simulateur lui donne (D 6, C 20, B 36, A 52, S 70) ;
//    · ce qu'il rapporte, et le niveau où l'équipe serait si elle partait d'un
//      niveau choisi et faisait chaque combat une fois, dans l'ordre (la courbe
//      d'expérience des classes de MV) ;
//    · ce que le simulateur en a dit (les mesures du panneau), et « Simuler la
//      courbe » : tous les combats d'une étape, chacun à son niveau ;
//    · les signes : un mur (un combat ordinaire qui a plus de `mur` fois les PV
//      du plus fort combat des étapes d'avant), un combat sans place (lancé par
//      rien qu'on atteigne), un combat que le simulateur perd au niveau de son rang ;
//    · le plan : une troupe qu'aucun événement ne lance encore (les troupes du
//      Chapitre 1…), « prévue » sur une carte — gardé dans studio/courbe.json,
//      jamais dans data/ : la courbe la compte, et JOKO la pose ensuite dans
//      RPG Maker (les cartes sont à lui). Le départ choisi y est gardé aussi.
//
//    GET  /api/courbe?depart=28&niveau=1   → { etapes, combats, signes, … }
//    GET  /api/courbe/troupes?q=          → les troupes qu'on peut prévoir
//    POST /api/courbe/prevoir              → { troupe, carte } (carte vide : retirer du plan)
//    POST /api/courbe/depart               → { depart } (vide : la carte de départ du jeu)
//    POST /api/courbe/simuler              → { depart, etape, niveau, combats } : une tâche du panneau
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function mod(n) { var m = require('./' + n + '.js'); if (!m.C || m.C.racine !== C.racine) m.configurer({ racine: C.racine }); return m; }   // sans vider son cache s'il est déjà réglé
function panneau() { var p = require('./panneau.js'); if (!p.C.racine) p.configurer({ racine: C.racine }); return p; }

var RANGS = ['D', 'C', 'B', 'A', 'S', 'BOSS'];
var NIVEAU_DU_RANG = { D: 6, C: 20, B: 36, A: 52, S: 70, BOSS: 70 };   // le simulateur (lequipe_a_chaque_niveau, mode LISTE)
var MUR = 3;
var HEROS = [1, 2, 3, 4];

function rangDe(note) {
    if (/<\s*(Meca\w*|Phases)\s*:/i.test(note || '')) return 'BOSS';
    var m = /<\s*Rang\s*:\s*([^>]*)>/i.exec(note || '');
    var r = m ? String(m[1]).trim().toUpperCase() : null;
    return RANGS.indexOf(r) >= 0 ? r : null;
}
function mediane(l) { if (!l.length) return 0; var s = l.slice().sort(function (a, b) { return a - b; }); return s[Math.floor(s.length / 2)]; }

// ── le plan (studio/courbe.json) ─────────────────────────────────────────────
function fichierPlan() { return F('studio', 'courbe.json'); }
function lirePlan() {
    try { var p = lireJ(fichierPlan()); return { depart: Number(p.depart) || null, prevus: Array.isArray(p.prevus) ? p.prevus.filter(function (x) { return x && x.troupe && x.carte; }) : [] }; }
    catch (e) { return { depart: null, prevus: [] }; }
}
function ecrirePlan(p) { fs.writeFileSync(fichierPlan(), JSON.stringify(p, null, 1) + '\n'); CACHE = null; }

// ── la courbe d'expérience de MV (Game_Actor.expForLevel) ────────────────────
function expPour(p, lv) {
    var basis = p[0], extra = p[1], a = p[2], b = p[3];
    return Math.round(basis * Math.pow(lv - 1, 0.9 + a / 250) * lv * (lv + 1) / (6 + Math.pow(lv, 2) / 50 / b) + (lv - 1) * extra);
}
function niveauPour(p, exp, max) { var lv = 1; while (lv < (max || 99) && expPour(p, lv + 1) <= exp) lv++; return lv; }

// ── où l'on combat : les cartes qui lancent, les événements communs qui y sont appelés ──
function appels() {
    var mi = data('MapInfos'), ce = {}, ceCe = {}, tr = {};
    function lire(list, quoi) {
        (list || []).forEach(function (c) {
            if (c.code === 117) {
                if (quoi.carte) (ce[c.parameters[0]] = ce[c.parameters[0]] || {})[quoi.carte] = 1;
                if (quoi.ce) (ceCe[c.parameters[0]] = ceCe[c.parameters[0]] || {})[quoi.ce] = 1;
                if (quoi.troupe) (tr['ce' + c.parameters[0]] = tr['ce' + c.parameters[0]] || {})[quoi.troupe] = 1;
            }
        });
    }
    mi.forEach(function (m) {
        if (!m) return;
        var f = F('data', 'Map' + String(m.id).padStart(3, '0') + '.json');
        if (!fs.existsSync(f)) return;
        lireJ(f).events.forEach(function (e) { if (e) e.pages.forEach(function (p) { lire(p.list, { carte: m.id }); }); });
    });
    data('CommonEvents').forEach(function (e) { if (e) lire(e.list, { ce: e.id }); });
    data('Troops').forEach(function (t) { if (t) t.pages.forEach(function (p) { lire(p.list, { troupe: t.id }); }); });
    // un événement commun appelé par un autre prend ses cartes (jusqu'à ce que rien ne bouge)
    var change = true, n = 0;
    while (change && n++ < 20) {
        change = false;
        Object.keys(ceCe).forEach(function (fille) {
            Object.keys(ceCe[fille]).forEach(function (mere) {
                Object.keys(ce[mere] || {}).forEach(function (k) { ce[fille] = ce[fille] || {}; if (!ce[fille][k]) { ce[fille][k] = 1; change = true; } });
            });
        });
    }
    return { ce: ce };
}

// ── les distances depuis le départ, par les passages ─────────────────────────
function distances(depart, at) {
    var d = {}; d[depart] = 0; var f = [depart];
    while (f.length) { var x = f.shift(); at.liens.forEach(function (l) { if (l.de === x && !l.introuvable && d[l.vers] === undefined) { d[l.vers] = d[x] + 1; f.push(l.vers); } }); }
    return d;
}

// ── tout ─────────────────────────────────────────────────────────────────────
function signature() {
    var s = [];
    try { fs.readdirSync(F('data')).forEach(function (n) { if (/\.json$/.test(n)) s.push(n + fs.statSync(F('data', n)).mtimeMs); }); } catch (e) {}
    try { fs.readdirSync(F('studio', 'mesures')).forEach(function (n) { s.push(n + fs.statSync(F('studio', 'mesures', n)).mtimeMs); }); } catch (e) {}
    try { s.push(fs.statSync(F('js', 'plugins.js')).mtimeMs); } catch (e) {}
    return s.join('|');
}
var CACHE = null;
function base() {
    var sig = signature();
    if (CACHE && CACHE.sig === sig && CACHE.racine === C.racine) return CACHE.v;
    var Bu = mod('butin'), Ca = mod('cartes'), Ar = mod('arene');
    var v = Bu.tout(), at = Ca.atlas(), ap = appels(), E = data('Enemies'), T = data('Troops'), R = Ar.reglagesDuJeu();
    // les mesures du panneau (le simulateur, mode troupe)
    var sims = {};
    try {
        panneau().lesMesures().forEach(function (m) {
            if (!m.options || m.options.mode !== 'troupe' || !m.resume || m.resume.genre !== 'troupes') return;
            m.resume.lignes.forEach(function (l) {
                (sims[l.id] = sims[l.id] || []).push({ n: m.num, date: m.date, niveau: l.niveau, combats: l.combats, victoires: l.victoires, tours: l.tours, brouillon: (m.brouillon || []).length });
            });
        });
    } catch (e) {}
    var plan = lirePlan(), dejaLa = {};
    var liste = v.combats.filter(function (c) { return !c.atelier; });
    liste.forEach(function (c) { dejaLa[c.id] = 1; });
    plan.prevus.forEach(function (p) {
        if (!T[p.troupe]) return;
        var c = liste.filter(function (x) { return x.id === p.troupe; })[0];
        var lieu = { carte: Number(p.carte), sorte: 'prévu', ou: '📝 Prévu au plan : carte ' + p.carte };
        if (c) { c = Object.assign({}, c, { lieux: c.lieux.concat([lieu]) }); liste = liste.map(function (x) { return x.id === c.id ? c : x; }); }
        else {
            var or = 0, xp = 0;
            T[p.troupe].members.forEach(function (m) { var e = E[m.enemyId]; if (e) { or += e.gold; xp += e.exp; } });
            liste.push({ id: p.troupe, nom: T[p.troupe].name, or: or, xp: xp, lieux: [lieu], boss: T[p.troupe].members.some(function (m) { var e = E[m.enemyId]; return e && /<\s*Boss\s*>|<Rang:\s*S\s*>/i.test(e.note); }) });
        }
    });
    var combats = liste.map(function (c) {
        var t = T[c.id], pv = 0, atq = 0, mag = 0, rang = null, ennemis = [];
        t.members.forEach(function (m) {
            var e = E[m.enemyId]; if (!e) return;
            var r = rangDe(e.note), p = Ar.enJeu(e.params, r, R);
            pv += p[0]; atq = Math.max(atq, p[2]); mag = Math.max(mag, p[4]);
            if (r && (!rang || RANGS.indexOf(r) > RANGS.indexOf(rang))) rang = r;
            ennemis.push(e.name);
        });
        // ses cartes : celles qui le lancent, celles qui appellent l'événement commun qui le lance
        var cartes = {}, via = {};
        c.lieux.forEach(function (l) {
            if (l.atelier) return;
            if (l.carte) { cartes[l.carte] = 1; if (!via[l.carte] || via[l.carte] === 'prévu') via[l.carte] = l.sorte === 'rencontre' ? 'rencontre' : l.sorte === 'prévu' ? 'prévu' : 'événement'; }
            else if (l.ce) Object.keys(ap.ce[l.ce] || {}).forEach(function (k) { cartes[k] = 1; via[k] = via[k] || 'événement commun ' + l.ce; });
        });
        var s = (sims[c.id] || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) || b.n - a.n; });
        var prevu = c.lieux.every(function (l) { return l.sorte === 'prévu'; });
        return { id: c.id, nom: c.nom, ennemis: ennemis, prevu: prevu, auPlan: c.lieux.some(function (l) { return l.sorte === 'prévu'; }), rang: rang, boss: c.boss || rang === 'BOSS', pv: pv, atq: atq, mag: mag, xp: c.xp, or: c.or,
            niveauRang: rang ? NIVEAU_DU_RANG[rang] : null, cartesLancent: Object.keys(cartes).map(Number), via: via,
            lieux: c.lieux.slice(0, 6).map(function (l) { return { ou: l.ou, carte: l.carte, ev: l.ev, ce: l.ce, troupe: l.troupe, sorte: l.sorte }; }), n: c.lieux.length, sims: s };
    });
    combats.forEach(function (c) { c.ce = c.lieux.some(function (l) { return l.ce; }); });
    var cartes = {}; at.noeuds.forEach(function (n) { cartes[n.id] = { id: n.id, nom: n.nom, demo: n.demo }; });
    var x = { combats: combats, atlas: at, cartes: cartes, troupes: T, plan: plan, dejaLa: dejaLa };
    CACHE = { sig: sig, racine: C.racine, v: x };
    return x;
}

function courbe(o) {
    o = o || {};
    var b = base(), depart = Number(o.depart) || b.plan.depart || b.atlas.depart, niveau = Math.max(1, Math.min(99, Math.round(Number(o.niveau) || 1)));
    var mur = Number(o.mur) > 1 ? Number(o.mur) : MUR;
    if (!b.cartes[depart]) throw erreur('Pas de carte n° ' + o.depart + '.', 404);
    var d = distances(depart, b.atlas);
    // la place de chaque combat : la carte la plus proche du départ qui le lance
    var combats = b.combats.map(function (c) {
        var meilleure = null;
        c.cartesLancent.forEach(function (k) { if (d[k] !== undefined && (!meilleure || d[k] < d[meilleure])) meilleure = k; });
        return Object.assign({}, c, { etape: meilleure ? d[meilleure] : null, carte: meilleure, nomCarte: meilleure ? (b.cartes[meilleure] || {}).nom : null, via: meilleure ? c.via[meilleure] : null });
    });
    combats.sort(function (a, b2) {
        if ((a.etape === null) !== (b2.etape === null)) return a.etape === null ? 1 : -1;
        return (a.etape - b2.etape) || (a.boss - b2.boss) || (a.pv - b2.pv) || (a.id - b2.id);
    });
    // l'expérience : chaque combat placé, une fois, dans l'ordre ; un niveau par héros (leur classe)
    var A = data('Actors'), Cl = data('Classes');
    var heros = HEROS.filter(function (id) { return A[id] && A[id].name && Cl[A[id].classId]; }).map(function (id) {
        var a = A[id], p = Cl[a.classId].expParams, max = a.maxLevel || 99;
        return { id: id, nom: a.name, p: p, max: max, exp: expPour(p, Math.min(niveau, max)) };
    });
    combats.forEach(function (c) {
        if (c.etape === null) return;
        c.niveauAvant = heros.map(function (h) { return niveauPour(h.p, h.exp, h.max); });
        heros.forEach(function (h) { h.exp += c.xp; });
        c.niveauApres = heros.map(function (h) { return niveauPour(h.p, h.exp, h.max); });
    });
    // les étapes
    var parEtape = {};
    combats.forEach(function (c) { if (c.etape !== null) (parEtape[c.etape] = parEtape[c.etape] || []).push(c); });
    var etapes = Object.keys(parEtape).map(Number).sort(function (a, b2) { return a - b2; }).map(function (e) {
        var l = parEtape[e], cartes = {};
        l.forEach(function (c) { cartes[c.carte] = 1; });
        var ord = l.filter(function (c) { return !c.boss; });
        return { etape: e, cartes: Object.keys(cartes).map(function (k) { return { id: +k, nom: (b.cartes[k] || {}).nom }; }), combats: l.length, boss: l.length - ord.length,
            pvMediane: ord.length ? mediane(ord.map(function (c) { return c.pv; })) : null, pvMax: l.reduce(function (m, c) { return Math.max(m, c.pv); }, 0),
            rangs: RANGS.filter(function (r) { return l.some(function (c) { return c.rang === r; }); }), xp: l.reduce(function (s, c) { return s + c.xp; }, 0),
            niveau: l[l.length - 1].niveauApres };
    });
    // les signes
    var signes = [];
    function signe(cle, c, quoi, alerte) { signes.push({ cle: cle, troupe: c.id, nom: c.nom, etape: c.etape, quoi: quoi, alerte: !!alerte }); }
    var avant = 0, etapeCourante = null, maxEtape = 0;
    combats.forEach(function (c) {
        if (c.etape === null) return;
        if (c.etape !== etapeCourante) { avant = Math.max(avant, maxEtape); maxEtape = 0; etapeCourante = c.etape; }
        maxEtape = Math.max(maxEtape, c.pv);
        if (avant > 0 && c.pv > mur * avant) {
            c.mur = Math.round(c.pv / avant * 10) / 10;
            signe('mur', c, (c.boss ? 'boss : ' : '') + c.pv.toLocaleString('fr-FR') + ' PV, ×' + String(c.mur).replace('.', ',') + ' le plus fort combat des étapes d\'avant (' + avant.toLocaleString('fr-FR') + ' PV)', !c.boss);
        }
    });
    combats.forEach(function (c) {
        if (c.etape === null) signe('sansPlace', c, 'lancé par ' + (c.lieux.map(function (l) { return l.ou; }).join(' · ') || 'rien') + ' — aucune carte qu\'on atteigne depuis le départ ne le lance' + (c.ce ? ' (un plugin peut appeler cet événement commun)' : ''), false);
        var s = c.sims.filter(function (x) { return c.niveauRang && x.niveau === c.niveauRang && !x.brouillon; })[0];
        if (s && s.combats && s.victoires / s.combats < 0.5) signe('perdu', c, 'simulé au niveau ' + s.niveau + ' (son rang) : ' + s.victoires + ' victoire' + (s.victoires > 1 ? 's' : '') + ' sur ' + s.combats, !c.boss);
    });
    var placés = combats.filter(function (c) { return c.etape !== null; });
    return {
        depart: depart, nomDepart: b.cartes[depart].nom, departDuJeu: b.atlas.depart, departGarde: b.plan.depart, prevus: b.plan.prevus, niveau: niveau, mur: mur, niveauDuRang: NIVEAU_DU_RANG,
        heros: heros.map(function (h) { return { id: h.id, nom: h.nom }; }), etapes: etapes, combats: combats, signes: signes,
        cartes: Object.keys(b.cartes).map(function (k) { return b.cartes[k]; }).filter(function (m) { return !m.demo; }).map(function (m) { return { id: m.id, nom: m.nom, distance: d[m.id] === undefined ? null : d[m.id] }; }),
        compte: { prevus: combats.filter(function (c) { return c.auPlan; }).length, combats: combats.length, places: placés.length, sansPlace: combats.length - placés.length, murs: signes.filter(function (s) { return s.cle === 'mur'; }).length, alertes: signes.filter(function (s) { return s.alerte; }).length }
    };
}

// ── les troupes qu'on peut prévoir, prévoir, le départ ──────────────────────
function troupes(q) {
    var b = base(), E = data('Enemies'), t = String(q || '').trim().toLowerCase(), plan = {};
    b.plan.prevus.forEach(function (p) { plan[p.troupe] = p.carte; });
    return b.troupes.filter(function (x) { return x && x.name && x.members.length; }).filter(function (x) {
        if (!t) return true;
        return x.name.toLowerCase().indexOf(t) >= 0 || String(x.id) === t || x.members.some(function (m) { return E[m.enemyId] && E[m.enemyId].name.toLowerCase().indexOf(t) >= 0; });
    }).slice(0, 80).map(function (x) {
        var rang = null; x.members.forEach(function (m) { var r = E[m.enemyId] && rangDe(E[m.enemyId].note); if (r && (!rang || RANGS.indexOf(r) > RANGS.indexOf(rang))) rang = r; });
        return { id: x.id, nom: x.name, rang: rang, combattue: !!b.dejaLa[x.id], prevue: plan[x.id] || null };
    });
}
function prevoir(o) {
    o = o || {};
    var b = base(), id = Number(o.troupe);
    if (!b.troupes[id] || !b.troupes[id].name) throw erreur('Pas de troupe n° ' + o.troupe + '.', 404);
    var plan = lirePlan();
    plan.prevus = plan.prevus.filter(function (p) { return p.troupe !== id; });
    if (o.carte !== undefined && o.carte !== null && o.carte !== '') {
        var k = Number(o.carte);
        if (!b.cartes[k]) throw erreur('Pas de carte n° ' + o.carte + '.', 404);
        if (b.cartes[k].demo) throw erreur('La carte ' + k + ' « ' + b.cartes[k].nom + ' » est un atelier : pas dans la courbe.');
        plan.prevus.push({ troupe: id, carte: k, note: String(o.note || '').slice(0, 200) });
    }
    ecrirePlan(plan);
    return { prevus: plan.prevus };
}
function choisirDepart(o) {
    var b = base(), plan = lirePlan(), k = o && o.depart !== '' && o.depart !== null && o.depart !== undefined ? Number(o.depart) : null;
    if (k !== null && (!b.cartes[k] || b.cartes[k].demo)) throw erreur('Pas de carte du jeu n° ' + o.depart + '.', 404);
    plan.depart = k;
    ecrirePlan(plan);
    return { depart: k };
}

// ── simuler : les combats d'une étape (ou tous), chacun au niveau de son rang ──
function simuler(o) {
    o = o || {};
    var c = courbe({ depart: o.depart }), l = c.combats.filter(function (x) { return x.etape !== null && (o.etape === undefined || o.etape === null || o.etape === '' || x.etape === Number(o.etape)); });
    if (o.troupes) { var voulues = String(o.troupes).split(',').map(Number); l = c.combats.filter(function (x) { return voulues.indexOf(x.id) >= 0; }); }
    if (!l.length) throw erreur('Aucun combat à simuler.');
    l = l.slice(0, 40);
    return panneau().mesurer({ mode: 'troupe', troupes: l.map(function (x) { return x.id; }).join(','), niveau: o.niveau ? Number(o.niveau) : '', combats: Math.max(1, Math.min(10, Number(o.combats) || 2)),
        etiquette: '📈 Courbe' + (o.etape !== undefined && o.etape !== '' && o.etape !== null ? ' · étape ' + o.etape : '') + ' · depuis ' + c.nomDepart, brouillon: !!o.brouillon });
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); CACHE = null; return C; }, C: C,
    courbe: courbe, simuler: simuler, troupes: troupes, prevoir: prevoir, choisirDepart: choisirDepart, lirePlan: lirePlan, expPour: expPour, niveauPour: niveauPour, NIVEAU_DU_RANG: NIVEAU_DU_RANG
};
module.exports.route = function (req, res, sous, url, A) {
    var q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method === 'POST') {
        if (sous === '/simuler') return A.corps(function (d) { sur(function () { return simuler(d); }); });
        if (sous === '/prevoir') return A.corps(function (d) { sur(function () { return prevoir(d); }); });
        if (sous === '/depart') return A.corps(function (d) { sur(function () { return choisirDepart(d); }); });
        return A.json(404, { erreur: 'Inconnu.' });
    }
    if (sous === '') return sur(function () { return courbe({ depart: q.get('depart'), niveau: q.get('niveau'), mur: q.get('mur') }); });
    if (sous === '/troupes') return sur(function () { return troupes(q.get('q')); });
    A.json(404, { erreur: 'Inconnu.' });
};
