// ════════════════════════════════════════════════════════════════════════════
//  LE STUDIO SUR LE RÉSEAU (2026-12-11 ; JOKO : « Oui fais le lanceur réseau avec le code »)
//
//  Lancé par STUDIO_RESEAU.bat (STUDIO_RESEAU=1), le Studio répond aussi aux
//  autres appareils de la maison (téléphone, autre PC sur le même Wi-Fi).
//  Ton PC (127.0.0.1) entre toujours sans rien demander ; un autre appareil doit
//  d'abord taper le CODE affiché dans la fenêtre du Studio. Le code reste le même
//  d'un lancement à l'autre (STUDIO_RESEAU.bat nouveau en tire un autre, et les
//  appareils déjà entrés doivent le retaper).
//
//  La page du code est /code (depuis le 2026-12-14, /connexion est celle des comptes
//  du portier, studio/acces.js) : avec des comptes, le code reste pour tes appareils
//  de la maison (ils entrent en chef), les autres se connectent avec leur compte.
//
//  Gardé dans studio/reseau.json (ignoré par git : il ne part jamais sur GitHub).
//  Un appareil entré reçoit un jeton (cookie HttpOnly, SameSite=Strict, 30 jours).
//  Cinq codes faux d'un même appareil en dix minutes : il attend dix minutes.
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');
var os = require('os');
var crypto = require('crypto');

var FICHIER = process.env.STUDIO_RESEAU_FICHIER || path.join(__dirname, 'reseau.json');
var LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // sans 0/O ni 1/I/L
var JOURS = 30;
var ESSAIS = 5, ATTENTE = 10 * 60 * 1000;

var etat = null;
var fautes = {};   // ip -> { n, depuis }

function tirerCode() {
    var o = crypto.randomBytes(8), c = '';
    for (var i = 0; i < 8; i++) c += LETTRES[o[i] % LETTRES.length];
    return c.slice(0, 4) + '-' + c.slice(4);
}
function lire() {
    if (etat) return etat;
    try { etat = JSON.parse(fs.readFileSync(FICHIER, 'utf8')); } catch (e) { etat = null; }
    if (!etat || !etat.code) { etat = { code: tirerCode(), jetons: {} }; ecrire(); }
    etat.jetons = etat.jetons || {};
    return etat;
}
function ecrire() { fs.writeFileSync(FICHIER, JSON.stringify(etat, null, 1)); }
function nouveauCode() { etat = { code: tirerCode(), jetons: {} }; ecrire(); return etat.code; }
// « vers » : une page du Studio, jamais un autre site (« //site » ou « /\site » mènent ailleurs)
function sur(v) { v = String(v || '/'); return /^\/(?![\/\\])[\w\/?=&%.:,-]*$/.test(v) ? v : '/'; }
function normaliser(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function egal(a, b) {
    var x = Buffer.from(a), y = Buffer.from(b);
    return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function adresses() {
    var r = [], n = os.networkInterfaces();
    Object.keys(n).forEach(function (k) {
        (n[k] || []).forEach(function (a) { if ((a.family === 'IPv4' || a.family === 4) && !a.internal) r.push(a.address); });
    });
    return r;
}
function ipDe(req) { return String(req.socket.remoteAddress || '').replace(/^::ffff:/, ''); }
function estCePC(req) { var ip = ipDe(req); return ip === '127.0.0.1' || ip === '::1'; }

// un nom d'hôte que le Studio accepte : localhost, une adresse IP, un nom Tailscale.
// (Un site piégé qui ferait pointer son nom sur ton PC — « DNS rebinding » — est refusé.)
function hoteAccepte(req) {
    var h = String(req.headers.host || '').toLowerCase().replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
    if (!h) return true;
    if (h === 'localhost' || /^[0-9.]+$/.test(h) || h.indexOf(':') >= 0) return true;
    if (/\.ts\.net$/.test(h)) return true;
    return false;
}

function jetonDe(req) {
    var m = /(?:^|;\s*)studio=([a-f0-9]{64})/.exec(req.headers.cookie || '');
    return m ? m[1] : null;
}
function jetonValide(t) {
    if (!t) return false;
    var e = lire(), j = e.jetons[t];
    return !!(j && j.fin > Date.now());
}

var PAGE = function (erreur, vers) {
    return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>Studio — entrer</title><style>' +
        'body{margin:0;min-height:100vh;display:grid;place-items:center;background:#16181d;color:#eee;font:17px/1.5 system-ui,sans-serif;padding:16px;box-sizing:border-box}' +
        'form{background:#22252d;border:1px solid #333845;border-radius:12px;padding:28px;max-width:360px;width:100%}' +
        'h1{margin:0 0 8px;font-size:26px}p{color:#aab;margin:0 0 18px;font-size:15px}' +
        'input{width:100%;box-sizing:border-box;font:600 26px/1 ui-monospace,monospace;letter-spacing:.12em;text-align:center;padding:12px;border-radius:8px;border:1px solid #444b5a;background:#111318;color:#fff;text-transform:uppercase}' +
        'button{margin-top:14px;width:100%;font:inherit;font-weight:600;padding:12px;border:0;border-radius:8px;background:#f0a64a;color:#111;cursor:pointer}' +
        '.err{color:#ff8a7a;margin-top:12px;font-size:15px}</style></head><body>' +
        '<form method="post" action="/code"><h1>🎬 Le Studio</h1>' +
        '<p>Tape le code affiché dans la fenêtre du Studio, sur ton PC.</p>' +
        '<input name="code" autocomplete="one-time-code" autocapitalize="characters" autofocus placeholder="XXXX-XXXX" maxlength="12">' +
        '<input type="hidden" name="vers" value="' + sur(vers) + '">' +
        '<button>Entrer</button>' + (erreur ? '<div class="err">' + erreur + '</div>' : '') + '</form></body></html>';
};

function envoyerPage(res, code, html) {
    var b = Buffer.from(html);
    res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': b.length, 'Cache-Control': 'no-store' });
    res.end(b);
}

// Renvoie true si la demande peut passer ; sinon il a déjà répondu.
function garde(req, res, chemin) {
    if (!hoteAccepte(req)) { res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Adresse refusée.'); return false; }
    if (!module.exports.actif || estCePC(req)) return true;
    if (chemin === '/code') { connexion(req, res); return false; }   // /connexion est celle des comptes (le portier, 2026-12-14)
    if (jetonValide(jetonDe(req))) return true;
    if (chemin.indexOf('/api/') === 0) {
        res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ erreur: 'Entre d\'abord le code du Studio.' }));
        return false;
    }
    res.writeHead(302, { Location: '/code?vers=' + encodeURIComponent(req.url || '/') });
    res.end();
    return false;
}

function connexion(req, res) {
    var ip = ipDe(req), f = fautes[ip];
    if (f && Date.now() - f.depuis > ATTENTE) { delete fautes[ip]; f = null; }
    var vers = '/';
    try { vers = new URL(req.url, 'http://x').searchParams.get('vers') || '/'; } catch (e) {}
    if (req.method !== 'POST') return envoyerPage(res, 200, PAGE('', vers));
    var corps = '';
    req.on('data', function (d) { corps += d; if (corps.length > 2000) req.destroy(); });
    req.on('end', function () {
        var p = new URLSearchParams(corps);
        vers = sur(p.get('vers'));
        if (f && f.n >= ESSAIS) return envoyerPage(res, 429, PAGE('Trop d\'essais : attends dix minutes.', vers));
        if (!egal(normaliser(p.get('code')), normaliser(lire().code))) {
            f = fautes[ip] = f || { n: 0, depuis: Date.now() };
            f.n++;
            return envoyerPage(res, 403, PAGE('Ce n\'est pas le bon code' + (f.n >= ESSAIS ? ' : attends dix minutes.' : '.'), vers));
        }
        delete fautes[ip];
        var t = crypto.randomBytes(32).toString('hex'), e = lire(), now = Date.now();
        Object.keys(e.jetons).forEach(function (k) { if (e.jetons[k].fin < now) delete e.jetons[k]; });
        e.jetons[t] = { fin: now + JOURS * 864e5, appareil: String(req.headers['user-agent'] || '').slice(0, 120), ip: ip };
        ecrire();
        res.writeHead(303, {
            'Set-Cookie': 'studio=' + t + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + (JOURS * 86400),
            Location: sur(vers)
        });
        res.end();
    });
}

// le portier (studio/acces.js) demande : cet appareil a-t-il tapé le code ? Alors il entre en chef.
function appareil(req) {
    var t = jetonDe(req);
    if (!jetonValide(t)) return null;
    return { nom: 'Appareil de la maison', role: 'chef', local: false, cle: 'code-' + t.slice(0, 16) };
}

module.exports = {
    actif: false, appareil: appareil, garde: garde, lire: lire, nouveauCode: nouveauCode, adresses: adresses,
    hoteAccepte: hoteAccepte, _fautes: fautes,
    _recharger: function () { etat = null; }
};
