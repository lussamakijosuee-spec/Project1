// ═══════════════════════════════════════════════════════════════════════════
//  LE MAGNÉTOSCOPE (Studio → 📼), en version limitée : cartes et dialogues
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils (en dernier, « en version
//  limitée ») : « Tu joues dans le Studio et il enregistre tes touches. Après
//  un changement, il rejoue la partie et signale où elle diverge ou plante. »
//
//  La page joue le vrai jeu (un départ d'Essayer, ou la nouvelle partie) et
//  enregistre, pas de logique par pas de logique, les touches tenues ; le hasard
//  est fixé (une graine) et la logique attend qu'une image soit chargée, pour
//  que deux passages soient les mêmes. Tous les 15 pas, un repère : la scène,
//  la carte, la case et la direction, le message à l'écran, les interrupteurs,
//  les variables, l'or. Au rejeu, le premier repère qui diffère est dit, ou le
//  plantage (son message), et ce qui a changé dans le projet depuis
//  l'enregistrement. Pas les combats : l'enregistrement s'arrête quand un
//  combat commence. Au clavier seulement (la souris n'est pas enregistrée).
//
//  Les enregistrements : studio/enregistrements/<nom>.json. Rien d'autre.
//
//    GET  /api/magnetoscope                 → la liste
//    GET  /api/magnetoscope/un?nom=x        → un enregistrement (et ce qui a changé depuis)
//    POST /api/magnetoscope/garder          → { nom, depart, entrees, reperes, fin, ... }
//    POST /api/magnetoscope/rejeu           → { nom, resultat } : le dernier rejeu, gardé avec lui
//    POST /api/magnetoscope/retirer         → { nom } (il part dans studio/enregistrements/_archive)
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function DOSSIER() { return F('studio', 'enregistrements'); }
function fichier(nom) { return path.join(DOSSIER(), nom + '.json'); }
function propreNom(n) {
    n = String(n || '').trim();
    if (!n) throw erreur('Donne un nom à l\'enregistrement.');
    if (n.length > 60 || /[\\\/:*?"<>|]/.test(n) || /^\./.test(n)) throw erreur('Un nom simple : 60 lettres au plus, sans \\ / : * ? " < > |.');
    return n;
}

// ── l'empreinte du projet : ce qui peut changer le jeu ──────────────────────
function empreintes() {
    var r = {};
    function h(rel) { try { r[rel] = crypto.createHash('sha1').update(fs.readFileSync(F(rel))).digest('hex').slice(0, 12); } catch (e) {} }
    try { fs.readdirSync(F('data')).forEach(function (n) { if (/\.json$/.test(n)) h('data/' + n); }); } catch (e) {}
    h('js/plugins.js');
    try { fs.readdirSync(F('js', 'plugins')).forEach(function (n) { if (/\.js$/.test(n)) h('js/plugins/' + n); }); } catch (e) {}
    return r;
}
function lisible(rel) {
    var m = /^data\/Map(\d+)\.json$/.exec(rel);
    if (m) { try { var mi = lireJ(F('data', 'MapInfos.json'))[+m[1]]; return 'Carte ' + (+m[1]) + (mi ? ' « ' + mi.name + ' »' : ''); } catch (e) { return 'Carte ' + (+m[1]); } }
    var b = { 'data/CommonEvents.json': 'Événements communs', 'data/System.json': 'Système', 'data/Troops.json': 'Troupes', 'data/Actors.json': 'Héros', 'data/Items.json': 'Objets', 'data/Skills.json': 'Compétences', 'data/Enemies.json': 'Ennemis', 'data/MapInfos.json': 'L\'arbre des cartes', 'js/plugins.js': 'La liste des plugins' }[rel];
    if (b) return b;
    m = /^js\/plugins\/(.+)\.js$/.exec(rel); if (m) return 'Plugin ' + m[1];
    return rel;
}
function changements(avant) {
    var maint = empreintes(), l = [];
    Object.keys(maint).forEach(function (k) { if (!avant[k]) l.push({ fichier: k, quoi: lisible(k), comment: 'ajouté' }); else if (avant[k] !== maint[k]) l.push({ fichier: k, quoi: lisible(k), comment: 'changé' }); });
    Object.keys(avant).forEach(function (k) { if (!maint[k]) l.push({ fichier: k, quoi: lisible(k), comment: 'retiré' }); });
    return l;
}

// ── les enregistrements ─────────────────────────────────────────────────────
function liste() {
    var d = DOSSIER(); if (!fs.existsSync(d)) return [];
    return fs.readdirSync(d).filter(function (n) { return /\.json$/.test(n); }).map(function (n) {
        try { var e = lireJ(path.join(d, n)); return { nom: e.nom, date: e.date, depart: e.depart ? e.depart.nom || 'départ' : 'nouvelle partie', pas: e.fin.pas, secondes: Math.round(e.fin.pas / 60), fin: e.fin.raison, reperes: e.reperes.length, rejeu: e.rejeu || null }; }
        catch (x) { return { nom: n.replace(/\.json$/, ''), erreur: 'illisible' }; }
    }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
}
function un(nom) {
    nom = propreNom(nom);
    if (!fs.existsSync(fichier(nom))) throw erreur('Pas d\'enregistrement « ' + nom + ' ».', 404);
    var e = lireJ(fichier(nom));
    e.depuis = changements(e.empreintes || {});
    return e;
}
function garder(o) {
    var nom = propreNom(o.nom);
    if (!Array.isArray(o.entrees) || !Array.isArray(o.reperes) || !o.fin || typeof o.fin.pas !== 'number') throw erreur('Enregistrement illisible.');
    if (o.fin.pas < 1) throw erreur('Rien n\'a été joué.');
    if (!o.ecraser && fs.existsSync(fichier(nom))) throw erreur('« ' + nom + ' » existe déjà : un autre nom, ou coche « remplacer ».', 409);
    var propres = o.entrees.filter(function (x) { return Array.isArray(x) && typeof x[0] === 'number' && typeof x[1] === 'string'; }).map(function (x) { return [Math.max(0, Math.round(x[0])), x[1].slice(0, 120)]; });
    var e = { nom: nom, date: new Date().toISOString().slice(0, 19).replace('T', ' '), depart: o.depart || null, graine: Number(o.graine) || 1,
        entrees: propres, reperes: o.reperes.slice(0, 20000), fin: { pas: Math.round(o.fin.pas), raison: String(o.fin.raison || 'arrêté').slice(0, 40), repere: o.fin.repere || null }, empreintes: empreintes() };
    fs.mkdirSync(DOSSIER(), { recursive: true });
    fs.writeFileSync(fichier(nom), JSON.stringify(e) + '\n');
    return { nom: nom, pas: e.fin.pas, reperes: e.reperes.length, entrees: e.entrees.length };
}
function noterRejeu(nom, r) {
    nom = propreNom(nom);
    if (!fs.existsSync(fichier(nom))) throw erreur('Pas d\'enregistrement « ' + nom + ' ».', 404);
    var e = lireJ(fichier(nom));
    e.rejeu = { date: new Date().toISOString().slice(0, 19).replace('T', ' '), verdict: String((r || {}).verdict || '?').slice(0, 20), texte: String((r || {}).texte || '').slice(0, 600), pas: Number((r || {}).pas) || 0 };
    fs.writeFileSync(fichier(nom), JSON.stringify(e) + '\n');
    return e.rejeu;
}
function retirer(nom) {
    nom = propreNom(nom);
    if (!fs.existsSync(fichier(nom))) throw erreur('Pas d\'enregistrement « ' + nom + ' ».', 404);
    var a = path.join(DOSSIER(), '_archive'); fs.mkdirSync(a, { recursive: true });
    var cible = path.join(a, nom + '_' + Date.now() + '.json');
    fs.renameSync(fichier(nom), cible);
    return { archive: path.relative(C.racine, cible) };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); return C; }, C: C,
    liste: liste, un: un, garder: garder, noterRejeu: noterRejeu, retirer: retirer, empreintes: empreintes, changements: changements
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(liste);
    if (!post && sous === '/un') return sur(function () { return un(q.get('nom')); });
    if (post && sous === '/garder') return A.corps(function (d) { sur(function () { return garder(d); }); });
    if (post && sous === '/rejeu') return A.corps(function (d) { sur(function () { return noterRejeu(d.nom, d.resultat); }); });
    if (post && sous === '/retirer') return A.corps(function (d) { sur(function () { return retirer(d.nom); }); });
    A.json(404, { erreur: 'Inconnu.' });
};
