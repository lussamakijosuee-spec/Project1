// ════════════════════════════════════════════════════════════════════════════
//  LE SALON — le multijoueur du jeu, côté serveur (2026-12-14)
//  JOKO, sur les cinq modes proposés : « oui je veux », puis « Oui, commence »
//  (la base, puis ③ « à distance » : le classement, les tombes, les colis).
//
//  Le jeu ouvert par le Studio (/jouer, /jeu/…) se connecte ici avec le compte
//  de celui qui joue (le portier, studio/acces.js). Le plugin du jeu est
//  js/plugins/LeSalon.js ; sans Studio (RPG Maker, GitHub Pages), il se tait.
//
//  Comment les nouvelles arrivent dans le jeu : un canal ouvert en continu
//  (Server-Sent Events, /api/salon/flux) ; le jeu envoie par des POST.
//
//  Ce qu'il garde, dans studio/salon/ (jamais dans git : des parties, pas le jeu) :
//    records.json  — par troupe de boss, le meilleur combat de chaque joueur
//    tombes.json   — où chaque équipe est tombée (les autres voient une tombe)
//    colis.json    — les objets envoyés à un ami, en attente qu'il les prenne
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var acces = require('./acces.js');

var C = { racine: path.resolve(__dirname, '..') };
function configurer(o) { if (o && o.racine) C.racine = o.racine; }
function D() { return path.join(C.racine, 'studio', 'salon'); }
function F(n) { return path.join(D(), n); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }

// ── lire et écrire sans abîmer (un fichier à côté, puis renommé) ────────────
function lire(nom, defaut) {
    try { return JSON.parse(fs.readFileSync(F(nom), 'utf8')); } catch (e) { return defaut; }
}
function ecrire(nom, v) {
    fs.mkdirSync(D(), { recursive: true });
    var t = F(nom) + '.' + process.pid + '.tmp';
    fs.writeFileSync(t, JSON.stringify(v, null, 1) + '\n');
    fs.renameSync(t, F(nom));
}
function base(nom) {
    try { return JSON.parse(fs.readFileSync(path.join(C.racine, 'data', nom), 'utf8').replace(/^﻿/, '')); } catch (e) { return []; }
}

// ── qui joue ────────────────────────────────────────────────────────────────
// ce PC (ou un appareil de la maison) : c'est le chef — son nom de compte chef s'il en a un, sinon « JOKO »
function nomDuChef() {
    var chef = acces.lireComptes().comptes.filter(function (x) { return x.role === 'chef' && x.actif !== false; })[0];
    return chef ? chef.nom : 'JOKO';
}
function joueur() {
    var q = acces.courant();
    if (!q) return null;
    var nom = (q.nom === 'Ce PC' || q.nom === 'Appareil de la maison') ? nomDuChef() : q.nom;
    return { nom: nom, role: q.role, joue: q.role !== 'visiteur' && q.role !== 'assistant' };
}
function exiger() {
    var j = joueur();
    if (!j) throw erreur('Connecte-toi d\'abord.', 401);
    if (!j.joue) throw erreur('Ce compte regarde, il ne joue pas.', 403);
    return j;
}
function cle(n) { return String(n || '').trim().toLowerCase(); }
// ceux qui peuvent recevoir un colis : les comptes ouverts qui jouent (et le chef)
function joueurs() {
    var noms = acces.lireComptes().comptes.filter(function (x) { return x.actif !== false && x.role !== 'visiteur' && x.role !== 'assistant'; })
        .map(function (x) { return x.nom; });
    var chef = nomDuChef();
    if (noms.map(cle).indexOf(cle(chef)) < 0) noms.unshift(chef);
    return noms;
}

// ── le canal : qui est là, et les nouvelles ─────────────────────────────────
var flux = [];   // { nom, res }
function envoyerA(filtre, evenement, donnees) {
    var bloc = 'event: ' + evenement + '\ndata: ' + JSON.stringify(donnees) + '\n\n';
    flux.forEach(function (f) { if (filtre(f)) { try { f.res.write(bloc); } catch (e) {} } });
}
function enLigne() {
    var vus = {};
    flux.forEach(function (f) { vus[f.nom] = true; });
    return Object.keys(vus).sort(function (a, b) { return a.localeCompare(b, 'fr'); });
}
function ouvrirFlux(req, res) {
    var j = joueur();
    if (!j) throw erreur('Connecte-toi d\'abord.', 401);
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 4000\n\n');
    var f = { nom: j.nom, res: res };
    flux.push(f);
    res.write('event: bonjour\ndata: ' + JSON.stringify({ nom: j.nom, enLigne: enLigne(), colis: colisPour(j.nom).length }) + '\n\n');
    envoyerA(function (x) { return x !== f; }, 'enLigne', { enLigne: enLigne(), arrive: j.nom });
    // un battement toutes les 20 s : les relais (Tailscale Funnel) ferment un canal muet
    var battement = setInterval(function () { try { res.write(': battement\n\n'); } catch (e) {} }, 20000);
    if (battement.unref) battement.unref();
    req.on('close', function () {
        clearInterval(battement);
        flux = flux.filter(function (x) { return x !== f; });
        envoyerA(function () { return true; }, 'enLigne', { enLigne: enLigne(), part: j.nom });
    });
}

// ── ③ le classement ─────────────────────────────────────────────────────────
function entier(v, min, max) { v = Math.floor(Number(v)); return isFinite(v) && v >= min && v <= max ? v : null; }
function record(d) {
    var j = exiger();
    var troupe = entier(d.troupe, 1, 100000);
    if (!troupe) throw erreur('Quelle troupe ?');
    var tours = entier(d.tours, 1, 100000), secondes = entier(d.secondes, 0, 10000000), coup = entier(d.coup, 0, 1e12) || 0;
    if (!tours) throw erreur('Combien de tours ?');
    var r = lire('records.json', { troupes: {} });
    var t = r.troupes[troupe] = r.troupes[troupe] || { nom: '', entrees: {} };
    if (d.nomTroupe) t.nom = String(d.nomTroupe).slice(0, 80);
    var avant = t.entrees[j.nom], neuf = { tours: tours, secondes: secondes, coup: coup, parQui: String(d.parQui || '').slice(0, 40),
        heros: (Array.isArray(d.heros) ? d.heros : []).slice(0, 6).map(function (h) { return String(h).slice(0, 30); }),
        niveau: entier(d.niveau, 1, 99), date: new Date().toISOString() };
    var mieux = !avant || tours < avant.tours || (tours === avant.tours && secondes < avant.secondes);
    if (!avant) t.entrees[j.nom] = neuf;
    else {
        if (mieux) { neuf.coup = Math.max(coup, avant.coup || 0); t.entrees[j.nom] = neuf; }
        else if (coup > (avant.coup || 0)) { avant.coup = coup; avant.parQui = neuf.parQui; }
    }
    ecrire('records.json', r);
    var classe = classementDe(troupe, r);
    var rang = classe.entrees.map(function (e) { return e.joueur; }).indexOf(j.nom) + 1;
    if (mieux) envoyerA(function (f) { return f.nom !== j.nom; }, 'record', { joueur: j.nom, troupe: troupe, nom: t.nom, tours: tours, rang: rang });
    return { garde: mieux, rang: rang, sur: classe.entrees.length };
}
function classementDe(id, r) {
    var t = (r || lire('records.json', { troupes: {} })).troupes[id];
    if (!t) return null;
    var entrees = Object.keys(t.entrees).map(function (n) { var e = t.entrees[n]; return Object.assign({ joueur: n }, e); })
        .sort(function (a, b) { return a.tours - b.tours || a.secondes - b.secondes; });
    return { troupe: Number(id), nom: t.nom, entrees: entrees };
}
function classement() {
    var r = lire('records.json', { troupes: {} });
    var liste = Object.keys(r.troupes).map(function (id) { return classementDe(id, r); })
        .sort(function (a, b) { return b.entrees.length - a.entrees.length || a.nom.localeCompare(b.nom, 'fr'); });
    var coups = [];
    liste.forEach(function (t) { t.entrees.forEach(function (e) { if (e.coup > 0) coups.push({ joueur: e.joueur, coup: e.coup, parQui: e.parQui, troupe: t.nom }); }); });
    coups.sort(function (a, b) { return b.coup - a.coup; });
    return { troupes: liste, coups: coups.slice(0, 20) };
}

// ── ③ les tombes ────────────────────────────────────────────────────────────
var derniereTombe = {};
function tomber(d) {
    var j = exiger();
    var carte = entier(d.carte, 1, 9999), x = entier(d.x, 0, 999), y = entier(d.y, 0, 999);
    if (!carte || x === null || y === null) throw erreur('Où ?');
    if (!fs.existsSync(path.join(C.racine, 'data', 'Map' + String(carte).padStart(3, '0') + '.json'))) throw erreur('Cette carte n\'existe pas.', 404);
    if (derniereTombe[j.nom] && Date.now() - derniereTombe[j.nom] < 5000) return { garde: false };
    derniereTombe[j.nom] = Date.now();
    var t = lire('tombes.json', []);
    var tombe = { id: crypto.randomBytes(6).toString('hex'), joueur: j.nom, carte: carte, x: x, y: y,
        contre: String(d.contre || '').slice(0, 80), troupe: entier(d.troupe, 1, 100000), date: new Date().toISOString() };
    t.push(tombe);
    if (t.length > 500) t = t.slice(t.length - 500);
    ecrire('tombes.json', t);
    envoyerA(function (f) { return f.nom !== j.nom; }, 'tombe', tombe);
    return { garde: true, id: tombe.id };
}
function tombes(carte, jours, moi) {
    var limite = Date.now() - Math.max(0, Number(jours) || 7) * 864e5;
    return lire('tombes.json', []).filter(function (t) {
        return t.carte === carte && Date.parse(t.date) >= limite && cle(t.joueur) !== cle(moi);
    });
}

// ── ③ les colis ─────────────────────────────────────────────────────────────
var GENRES = { objet: 'Items.json', arme: 'Weapons.json', armure: 'Armors.json' };
function colisPour(nom) { return lire('colis.json', []).filter(function (c) { return !c.pris && cle(c.a) === cle(nom); }); }
function envoyerColis(d) {
    var j = exiger();
    var a = joueurs().filter(function (n) { return cle(n) === cle(d.a); })[0];
    if (!a) throw erreur('Personne ne s\'appelle « ' + String(d.a || '').slice(0, 30) + ' » parmi les joueurs.', 404);
    if (cle(a) === cle(j.nom)) throw erreur('Un colis pour soi-même ? Garde-le.');
    var objets = (Array.isArray(d.objets) ? d.objets : []).slice(0, 10).map(function (o) {
        var fichier = GENRES[o && o.genre];
        var id = entier(o && o.id, 1, 100000), n = entier(o && o.n, 1, 99);
        if (!fichier || !id || !n) throw erreur('Un objet mal écrit.');
        var fiche = base(fichier)[id];
        if (!fiche || !fiche.name) throw erreur('Cet objet n\'existe pas.', 404);
        if (o.genre === 'objet' && fiche.itypeId === 2) throw erreur('« ' + fiche.name + ' » est un objet clé : il ne s\'envoie pas.', 403);
        if (fiche.meta === undefined && /<\s*(Quete|Quête|Quest)\b/i.test(fiche.note || '')) throw erreur('« ' + fiche.name + ' » est un objet de quête : il ne s\'envoie pas.', 403);
        return { genre: o.genre, id: id, n: n, nom: fiche.name, icone: fiche.iconIndex || 0 };
    });
    if (!objets.length) throw erreur('Rien à envoyer.');
    var c = lire('colis.json', []);
    if (c.filter(function (x) { return !x.pris && cle(x.a) === cle(a); }).length >= 50) throw erreur(a + ' a déjà 50 colis qui l\'attendent.', 429);
    var colis = { id: crypto.randomBytes(6).toString('hex'), de: j.nom, a: a, objets: objets, mot: String(d.mot || '').slice(0, 120), date: new Date().toISOString(), pris: false };
    c.push(colis);
    ecrire('colis.json', c.slice(-1000));
    envoyerA(function (f) { return cle(f.nom) === cle(a); }, 'colis', { de: j.nom, n: colisPour(a).length });
    return { envoye: true, a: a, id: colis.id };
}
// prendre ses colis : ils sont marqués pris ICI, puis le jeu les met dans le sac (jamais deux fois)
function prendreColis() {
    var j = exiger();
    var c = lire('colis.json', []), pris = [];
    c.forEach(function (x) { if (!x.pris && cle(x.a) === cle(j.nom)) { x.pris = true; x.prisLe = new Date().toISOString(); pris.push(x); } });
    if (pris.length) ecrire('colis.json', c);
    return { colis: pris };
}

// ── les routes : /api/salon/… ───────────────────────────────────────────────
function route(req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '/moi') return sur(function () {
        var j = joueur();
        return { actif: true, nom: j ? j.nom : null, joue: !!(j && j.joue), joueurs: joueurs(), enLigne: enLigne(), colis: j ? colisPour(j.nom).length : 0 };
    });
    if (!post && sous === '/flux') { try { return ouvrirFlux(req, res); } catch (e) { return A.ko(e); } }
    if (!post && sous === '/classement') return sur(classement);
    if (!post && sous === '/tombes') return sur(function () { var j = joueur(); return { tombes: tombes(Number(q.get('carte')), q.get('jours'), j && j.nom) }; });
    if (!post && sous === '/joueurs') return sur(function () { return { joueurs: joueurs(), enLigne: enLigne() }; });
    if (post && sous === '/record') return A.corps(function (d) { A.json(200, record(d)); });
    if (post && sous === '/tombe') return A.corps(function (d) { A.json(200, tomber(d)); });
    if (post && sous === '/colis') return A.corps(function (d) { A.json(200, envoyerColis(d)); });
    if (post && sous === '/colis/prendre') return sur(prendreColis);
    A.json(404, { erreur: 'Inconnu.' });
}

module.exports = { configurer: configurer, route: route, classement: classement, tombes: tombes, joueurs: joueurs, enLigne: enLigne,
                   _flux: function () { return flux; }, _dossier: D };
