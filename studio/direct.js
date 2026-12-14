// ════════════════════════════════════════════════════════════════════════════
//  LE CHANGEMENT EN DIRECT (2026-12-14 ; JOKO, sur les idées pour le Studio :
//  « cet ordre » — la n° 3 : tu changes une compétence, un ennemi, un réglage de
//  plugin, ou tu enregistres dans RPG Maker, et le jeu d'essai déjà ouvert se met
//  à jour sans tout refaire).
//
//  Ici, le serveur : il surveille data/ et js/ (plugins.js, js/plugins/), et dit
//  aux jeux ouverts par le Studio ce qui a changé, par un canal ouvert
//  (/api/direct/flux, Server-Sent Events). Le jeu (studio/pages/direct.js, ajouté
//  à /jeu/index.html et /essai/index.html) se relance en gardant la partie.
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
var veilleurs = [], clients = [], attente = null, enAttente = {};
var NOMS = {
    'Actors.json': 'les héros', 'Classes.json': 'les classes', 'Skills.json': 'les compétences', 'Items.json': 'les objets',
    'Weapons.json': 'les armes', 'Armors.json': 'les armures', 'Enemies.json': 'les ennemis', 'Troops.json': 'les troupes',
    'States.json': 'les états', 'Animations.json': 'les animations', 'Tilesets.json': 'les tilesets', 'CommonEvents.json': 'les événements communs',
    'System.json': 'le système', 'MapInfos.json': 'la liste des cartes'
};
function nomDe(rel) {
    var b = path.basename(rel);
    if (/^data\//.test(rel)) {
        var m = /^Map(\d{3})\.json$/.exec(b);
        if (m) return 'la carte ' + Number(m[1]);
        return NOMS[b] || b;
    }
    if (rel === 'js/plugins.js') return 'la liste des plugins';
    return 'le plugin ' + b.replace(/\.js$/, '');
}
function surveiller() {
    veilleurs.forEach(function (w) { try { w.close(); } catch (e) {} });
    veilleurs = [];
    [['data', /\.json$/i], ['js', /(^|[\\\/])(plugins\.js|plugins[\\\/][^\\\/]+\.js)$/i]].forEach(function (d) {
        var dossier = path.join(C.racine, d[0]);
        if (!fs.existsSync(dossier)) return;
        try {
            var w = fs.watch(dossier, { recursive: true }, function (ev, f) {
                if (!f) return;
                var rel = (d[0] + '/' + String(f).split(path.sep).join('/'));
                if (!d[1].test(String(f)) || /\.(tmp|bak)$/i.test(rel) || /\/rythmes\//.test(rel)) return;
                noter(rel);
            });
            w.on('error', function () {});
            if (w.unref) w.unref();   // la surveillance ne garde pas Node en vie : c'est le serveur qui le fait
            veilleurs.push(w);
        } catch (e) {}
    });
}
// RPG Maker réécrit tout le projet en une fois : on attend que ça se calme (0,6 s) pour n'envoyer qu'un message
function noter(rel) {
    enAttente[rel] = true;
    clearTimeout(attente);
    attente = setTimeout(envoyer, 600);
}
function envoyer() {
    var fichiers = Object.keys(enAttente); enAttente = {};
    if (!fichiers.length) return;
    var noms = [];
    fichiers.forEach(function (f) { var n = nomDe(f); if (noms.indexOf(n) < 0) noms.push(n); });
    var d = { fichiers: fichiers, noms: noms, quand: Date.now() };
    var bloc = 'event: change\ndata: ' + JSON.stringify(d) + '\n\n';
    clients.forEach(function (res) { try { res.write(bloc); } catch (e) {} });
    module.exports.dernier = d;
}
function configurer(o) {
    var avant = C.racine;
    if (o && o.racine) C.racine = o.racine;
    if (!veilleurs.length || avant !== C.racine) surveiller();
}
function route(req, res, sous, url, A) {
    if (req.method === 'GET' && sous === '/flux') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
        res.write('retry: 3000\nevent: bonjour\ndata: {}\n\n');
        clients.push(res);
        var b = setInterval(function () { try { res.write(': battement\n\n'); } catch (e) {} }, 20000);
        if (b.unref) b.unref();
        req.on('close', function () { clearInterval(b); clients = clients.filter(function (x) { return x !== res; }); });
        return;
    }
    if (req.method === 'GET' && sous === '') return A.json(200, { actif: true, surveille: veilleurs.length, jeux: clients.length, dernier: module.exports.dernier || null });
    // les bancs (et un essai) : faire comme si ces fichiers avaient changé
    if (req.method === 'POST' && sous === '/signaler') return A.corps(function (d) {
        (Array.isArray(d.fichiers) ? d.fichiers : []).slice(0, 50).forEach(function (f) { if (/^(data|js)\//.test(String(f))) noter(String(f)); });
        A.json(200, { ok: true });
    });
    A.json(404, { erreur: 'Inconnu.' });
}
module.exports = { configurer: configurer, route: route, nomDe: nomDe, dernier: null, _clients: function () { return clients; } };
