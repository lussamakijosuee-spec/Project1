// ════════════════════════════════════════════════════════════════════════════
//  LE PORTIER DU STUDIO — qui entre, et ce qu'il a le droit de faire
//  (2026-12-14 ; JOKO : travailler à plusieurs, sur d'autres ordinateurs,
//   « 2 PC principales, puis les PC administrateurs avec les autres du groupe,
//   et les PC joueurs avec les joueurs » ; et un accès pour le jury du bac)
//
//  Les quatre rôles :
//    chef      — JOKO (sur ses deux PC) : tout, publier, les comptes
//    admin     — les autres du groupe : modifier le jeu, pas publier ni envoyer
//                sur GitHub, pas les comptes
//    visiteur  — le jury, un prof : tout voir, rien enregistrer
//    joueur    — les joueurs : le jeu seulement (/jouer), pas le Studio
//
//  CE PC (le navigateur du PC où tourne le Studio, http://localhost:8765) entre
//  sans mot de passe, en chef : c'est le cas d'avant. Tout ce qui arrive par un
//  autre chemin (Tailscale Funnel, un autre ordinateur, un serveur) doit se
//  connecter. Sans aucun compte, rien n'entre de l'extérieur.
//
//  Ce qu'il écrit, à côté de lui (jamais dans git : .gitignore) :
//    studio/comptes.json   — les comptes : nom, rôle, empreinte du mot de passe
//    studio/sessions.json  — les connexions en cours (pour ne pas tout perdre
//                            quand le Studio redémarre)
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var execFile = require('child_process').execFile;
var AsyncLocalStorage = require('async_hooks').AsyncLocalStorage;

var COMPTES = process.env.STUDIO_COMPTES || path.join(__dirname, 'comptes.json');
var SESSIONS = process.env.STUDIO_SESSIONS || path.join(__dirname, 'sessions.json');
var COOKIE = 'studio_session';
var ROLES = ['chef', 'admin', 'visiteur', 'joueur'];
var NOMS_ROLES = { chef: 'Chef', admin: 'Admin', visiteur: 'Visiteur', joueur: 'Joueur' };
var DUREE_COURTE = 12 * 3600 * 1000;          // sans « se souvenir de moi »
var DUREE_LONGUE = 30 * 24 * 3600 * 1000;     // avec
var PRESENT = 60 * 1000;                      // « connecté » = vu dans la dernière minute
var ESSAIS = 5, BLOCAGE = 60 * 1000;          // 5 mauvais mots de passe → une minute d'attente

// ── qui fait la requête en cours (pour l'historique) ────────────────────────
// Node traite plusieurs requêtes en même temps : une variable globale « l'utilisateur
// actuel » se tromperait. AsyncLocalStorage garde la personne avec SA requête,
// jusque dans les rappels (RPG Maker ouvert ?, l'écriture…).
var contexte = new AsyncLocalStorage();
function avec(qui, f) { return contexte.run(qui, f); }
// un rappel appelé plus tard par un événement (le corps d'une requête qui arrive) perd la personne :
// lier(f) la lui rend
function lier(f) { return AsyncLocalStorage.bind(f); }
function courant() { return contexte.getStore() || null; }
function nomCourant() { var q = courant(); return q ? q.nom : null; }

// ── les comptes ─────────────────────────────────────────────────────────────
function lireComptes() {
    try { var c = JSON.parse(fs.readFileSync(COMPTES, 'utf8')); c.comptes = c.comptes || []; return c; }
    catch (e) { return { comptes: [] }; }
}
function ecrireComptes(c) {
    fs.writeFileSync(COMPTES, JSON.stringify(c, null, 1) + '\n');
}
function empreinte(mdp, sel) {
    // scrypt : lent exprès (un essai par seconde au lieu d'un milliard) ; le sel rend
    // deux mêmes mots de passe différents dans le fichier
    return crypto.scryptSync(String(mdp), sel, 64).toString('hex');
}
function memeMdp(mdp, compte) {
    var a = Buffer.from(empreinte(mdp, compte.sel), 'hex'), b = Buffer.from(compte.empreinte, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function cle(nom) { return String(nom || '').trim().toLowerCase(); }
function trouver(c, nom) { return c.comptes.filter(function (x) { return cle(x.nom) === cle(nom); })[0] || null; }
function erreur(message, code) { var e = new Error(message); e.code = code || 400; return e; }

function comptesActifs() { return lireComptes().comptes.filter(function (x) { return x.actif !== false; }); }
function listeComptes() {
    return lireComptes().comptes.map(function (x) {
        return { nom: x.nom, role: x.role, actif: x.actif !== false, cree: x.cree, derniere: x.derniere || null, par: x.par || null };
    });
}
// créer un compte, ou changer son rôle / son mot de passe
function poserCompte(d, par) {
    var nom = String(d.nom || '').trim();
    if (!/^[\p{L}\p{N} _.-]{2,30}$/u.test(nom)) throw erreur('Un nom : 2 à 30 lettres, chiffres, espaces, - _ ou point.');
    var role = d.role === undefined ? null : String(d.role);
    if (role !== null && ROLES.indexOf(role) < 0) throw erreur('Rôle inconnu : ' + role + '.');
    var c = lireComptes(), x = trouver(c, nom);
    if (!x && !role) throw erreur('Choisis un rôle.');
    if (!x && !d.mdp) throw erreur('Un compte neuf a besoin d\'un mot de passe.');
    if (d.mdp !== undefined && d.mdp !== '' && String(d.mdp).length < 8) throw erreur('Le mot de passe : 8 caractères au moins.');
    if (x && x.role === 'chef' && role && role !== 'chef' && c.comptes.filter(function (y) { return y.role === 'chef' && y.actif !== false; }).length <= 1)
        throw erreur('C\'est le dernier compte chef : il le reste.');
    if (!x) { x = { nom: nom, role: role, cree: new Date().toISOString(), par: par || null }; c.comptes.push(x); }
    if (role) x.role = role;
    if (d.mdp) { x.sel = crypto.randomBytes(16).toString('hex'); x.empreinte = empreinte(d.mdp, x.sel); oublierSessionsDe(x.nom); }
    if (d.actif !== undefined) {
        if (!d.actif && x.role === 'chef' && c.comptes.filter(function (y) { return y.role === 'chef' && y.actif !== false; }).length <= 1)
            throw erreur('C\'est le dernier compte chef : il reste ouvert.');
        x.actif = !!d.actif;
        if (!x.actif) oublierSessionsDe(x.nom);
    }
    if (role) oublierSessionsDe(x.nom, true);
    ecrireComptes(c);
    return { nom: x.nom, role: x.role, actif: x.actif !== false };
}

// ── les sessions ────────────────────────────────────────────────────────────
var sessions = null;
function chargerSessions() {
    if (sessions) return sessions;
    try { sessions = JSON.parse(fs.readFileSync(SESSIONS, 'utf8')); } catch (e) { sessions = {}; }
    return sessions;
}
var aSauver = null;
function sauverSessions(vite) {
    // pas à chaque page vue : au plus une écriture toutes les 5 s
    if (aSauver && !vite) return;
    clearTimeout(aSauver);
    aSauver = setTimeout(function () {
        aSauver = null;
        try { fs.writeFileSync(SESSIONS, JSON.stringify(sessions, null, 1) + '\n'); } catch (e) {}
    }, vite ? 0 : 5000);
    if (aSauver.unref) aSauver.unref();
}
function hacheJeton(j) { return crypto.createHash('sha256').update(String(j)).digest('hex'); }   // le fichier ne garde pas le jeton lui-même
function ouvrirSession(compte, souvenir) {
    chargerSessions();
    var jeton = crypto.randomBytes(32).toString('hex'), maintenant = Date.now();
    sessions[hacheJeton(jeton)] = { nom: compte.nom, role: compte.role, cree: maintenant, vu: maintenant,
                                    fin: maintenant + (souvenir ? DUREE_LONGUE : DUREE_COURTE), souvenir: !!souvenir };
    sauverSessions(true);
    return { jeton: jeton, duree: souvenir ? DUREE_LONGUE : null };
}
function oublierSessionsDe(nom, garderRole) {
    chargerSessions();
    Object.keys(sessions).forEach(function (k) {
        if (cle(sessions[k].nom) !== cle(nom)) return;
        if (garderRole) { var x = trouver(lireComptes(), nom); if (x) sessions[k].role = x.role; }
        else delete sessions[k];
    });
    sauverSessions(true);
}
function lireCookie(req) {
    var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([a-f0-9]{64})').exec(req.headers.cookie || '');
    return m ? m[1] : null;
}
function sessionDe(req) {
    var j = lireCookie(req); if (!j) return null;
    chargerSessions();
    var k = hacheJeton(j), s = sessions[k];
    if (!s) return null;
    if (s.fin < Date.now()) { delete sessions[k]; sauverSessions(true); return null; }
    var x = trouver(lireComptes(), s.nom);
    if (!x || x.actif === false) { delete sessions[k]; sauverSessions(true); return null; }
    s.role = x.role;
    return { cle: k, s: s };
}

// ── d'où vient la requête ───────────────────────────────────────────────────
// CE PC = la connexion vient de cette machine (127.0.0.1), l'adresse tapée est
// localhost, et aucun relais ne s'est intercalé. Tailscale Funnel / Serve relaie
// depuis cette machine aussi, mais garde l'adresse publique (…ts.net) et ajoute
// X-Forwarded-For : ces requêtes-là ne sont pas « ce PC ».
function estCePC(req) {
    var a = (req.socket && req.socket.remoteAddress) || '';
    if (!/^(127\.|::1$|::ffff:127\.)/.test(a)) return false;
    var hote = String(req.headers.host || '').toLowerCase().replace(/:\d+$/, '');
    if (['localhost', '127.0.0.1', '[::1]'].indexOf(hote) < 0) return false;
    var relais = ['x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'forwarded', 'x-real-ip'];
    if (relais.some(function (h) { return req.headers[h] !== undefined; })) return false;
    if (Object.keys(req.headers).some(function (h) { return h.indexOf('tailscale-') === 0; })) return false;
    return true;
}
function cePCSansMotDePasse() { var c = lireComptes(); return c.cePCSansMotDePasse !== false; }

// qui est-ce ? { nom, role, local, cle } ou null
function qui(req) {
    if (estCePC(req) && cePCSansMotDePasse()) {
        var sl = sessionDe(req);   // connecté avec un compte sur ce PC : c'est lui
        if (sl) return { nom: sl.s.nom, role: sl.s.role, local: true, cle: sl.cle };
        return { nom: 'Ce PC', role: 'chef', local: true, cle: 'ce-pc' };
    }
    var s = sessionDe(req);
    return s ? { nom: s.s.nom, role: s.s.role, local: estCePC(req), cle: s.cle } : null;
}

// ── le portier : ce chemin, cette méthode, pour cette personne ──────────────
var PUBLICS = ['/connexion', '/api/acces/connexion', '/api/acces/moi', '/pages/studio.css', '/favicon.ico'];
// le jeu seulement : ce que index.html charge
var DOSSIERS_DU_JEU = /^\/jeu\/(index\.html$|js\/|data\/|img\/|audio\/|fonts\/|icon\/|movies\/|css\/)/;
function interdit(chemin) {
    // les secrets et l'historique de git ne sortent jamais par /jeu/, /essai/, /bibliotheque/
    if (/(^|\/)\.[^\/]/.test(chemin)) return true;
    if (/(^|\/)studio\/(comptes|sessions)\.json$/i.test(chemin)) return true;
    return false;
}
var REFUS_ADMIN = [
    /^\/api\/publier\//, /^\/api\/versions\/(envoyer|recuperer|revenir|defaire)$/,
    /^\/api\/acces\/(compte|partage)/
];
// rend null (on laisse passer) ou { code, message, page }
function autoriser(req, chemin, q) {
    var methode = req.method;
    if (interdit(chemin)) return { code: 403, message: 'Ce fichier ne sort pas du PC.' };
    if (PUBLICS.indexOf(chemin) >= 0) return null;
    if (!q) {
        if (!comptesActifs().length) return { code: 403, message: 'Le Studio n\'est pas encore partagé : aucun compte n\'existe. Crée-les d\'abord sur le PC du Studio (👥 Les comptes).', page: 'ferme' };
        return { code: 401, message: 'Connecte-toi d\'abord.', page: 'connexion' };
    }
    if (q.role === 'chef') return null;
    if (q.role === 'joueur') {
        if (chemin === '/jouer' || DOSSIERS_DU_JEU.test(chemin) || /^\/api\/acces\/(moi|deconnexion|presence)$/.test(chemin)) return null;
        return { code: 403, message: 'Un compte joueur ouvre le jeu seulement.', page: 'jouer' };
    }
    if (/^\/api\/acces\/(connectes|presence|deconnexion|moi)$/.test(chemin)) return null;
    if (q.role === 'visiteur') {
        if (methode === 'GET' || methode === 'HEAD') return null;
        return { code: 403, message: '👁 Lecture seule : un compte visiteur ne peut rien enregistrer.' };
    }
    if (q.role === 'admin') {
        if (methode !== 'GET' && methode !== 'HEAD' && REFUS_ADMIN.some(function (r) { return r.test(chemin); }))
            return { code: 403, message: 'Réservé au chef : publier, envoyer sur GitHub, revenir en arrière, les comptes et le partage.' };
        if (/^\/api\/acces\/(comptes|partage)/.test(chemin)) return { code: 403, message: 'Réservé au chef.' };
        return null;
    }
    return { code: 403, message: 'Rôle inconnu.' };
}

// ── se connecter ────────────────────────────────────────────────────────────
var echecs = {};   // « nom|adresse » → { n, jusqua }
function adresse(req) { return String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim(); }
function connexion(req, d) {
    var nom = String(d.nom || '').trim(), k = cle(nom) + '|' + adresse(req), e = echecs[k];
    if (e && e.jusqua > Date.now()) throw erreur('Trop d\'essais : attends ' + Math.ceil((e.jusqua - Date.now()) / 1000) + ' s.', 429);
    var c = lireComptes(), x = trouver(c, nom);
    if (!x || x.actif === false || !x.sel || !memeMdp(String(d.mdp || ''), x)) {
        e = echecs[k] = { n: (e && e.jusqua && e.jusqua <= Date.now() ? 0 : (e ? e.n : 0)) + 1, jusqua: 0 };   // une attente finie : on recompte
        if (e.n >= ESSAIS) { e.jusqua = Date.now() + BLOCAGE; e.n = 0; }
        throw erreur('Nom ou mot de passe faux.', 401);
    }
    delete echecs[k];
    x.derniere = new Date().toISOString(); ecrireComptes(c);
    var s = ouvrirSession(x, !!d.souvenir);
    return { nom: x.nom, role: x.role, jeton: s.jeton, duree: s.duree };
}
function cookie(req, jeton, duree) {
    var sur = String(req.headers['x-forwarded-proto'] || '').indexOf('https') === 0 ? '; Secure' : '';
    var age = jeton ? (duree ? '; Max-Age=' + Math.floor(duree / 1000) : '') : '; Max-Age=0';
    return COOKIE + '=' + (jeton || '') + '; Path=/; HttpOnly; SameSite=Lax' + age + sur;
}

// ── qui est connecté, et sur quelle page ────────────────────────────────────
var presences = {};   // cle → { nom, role, page, titre, vu, local }
function presence(q, d) {
    presences[q.cle] = { nom: q.nom, role: q.role, local: !!q.local,
                         page: String(d.page || '').slice(0, 200), titre: String(d.titre || '').slice(0, 80), vu: Date.now(),
                         depuis: (presences[q.cle] && presences[q.cle].depuis) || Date.now() };
    if (sessions && sessions[q.cle]) { sessions[q.cle].vu = Date.now(); sauverSessions(); }
}
function connectes() {
    var t = Date.now();
    return Object.keys(presences).filter(function (k) { return t - presences[k].vu < PRESENT; }).map(function (k) {
        var p = presences[k]; return { cle: k.slice(0, 8), nom: p.nom, role: p.role, local: p.local, page: p.page, titre: p.titre, depuis: p.depuis };
    }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); });
}

// ── le partage par Tailscale Funnel ─────────────────────────────────────────
function tailscale() {
    if (process.env.STUDIO_TAILSCALE) return process.env.STUDIO_TAILSCALE;   // les bancs : un autre programme (ou aucun)
    var essais = ['C:\\Program Files\\Tailscale\\tailscale.exe', 'tailscale'];
    for (var i = 0; i < essais.length; i++) if (essais[i] === 'tailscale' || fs.existsSync(essais[i])) return essais[i];
    return 'tailscale';
}
function lancerTS(args, rappel) {
    execFile(tailscale(), args, { windowsHide: true, timeout: 30000 }, function (err, sortie, erreurs) {
        rappel(err, String(sortie || ''), String(erreurs || ''));
    });
}
function adresseDe(texte) { var m = /https:\/\/[a-z0-9.-]+\.ts\.net\S*/i.exec(texte || ''); return m ? m[0].replace(/[)\],.]+$/, '') : null; }
function partageEtat(port, rappel) {
    lancerTS(['funnel', 'status'], function (err, s, e) {
        if (err && err.code === 'ENOENT') return rappel(null, { installe: false, ouvert: false, texte: 'Tailscale n\'est pas installé sur ce PC.' });
        var t = (s + '\n' + e).trim();
        var ouvert = /Funnel on/i.test(t) && new RegExp('127\\.0\\.0\\.1:' + port + '|localhost:' + port).test(t);
        rappel(null, { installe: true, ouvert: ouvert, adresse: ouvert ? adresseDe(t) : null, texte: t || (err ? err.message : '') });
    });
}
function partageOuvrir(port, rappel) {
    if (!comptesActifs().length) return rappel(erreur('Crée au moins un compte avant d\'ouvrir le Studio à internet.'));
    lancerTS(['funnel', '--bg', String(port)], function (err, s, e) {
        var t = (s + '\n' + e).trim();
        if (err && err.code === 'ENOENT') return rappel(erreur('Tailscale n\'est pas installé : https://tailscale.com/download', 409));
        if (err) return rappel(erreur('Tailscale a refusé : ' + (t || err.message) + (/funnel.*not.*enabled|nodeAttr|admin/i.test(t) ? '\n→ Autorise Funnel pour ce PC dans la console de Tailscale (le lien est dans le message).' : ''), 409));
        partageEtat(port, rappel);
    });
}
function partageFermer(port, rappel) {
    lancerTS(['funnel', '--bg', String(port), 'off'], function (err, s, e) {
        if (err && err.code === 'ENOENT') return rappel(erreur('Tailscale n\'est pas installé.', 409));
        if (err) return lancerTS(['funnel', 'reset'], function () { partageEtat(port, rappel); });
        partageEtat(port, rappel);
    });
}

module.exports = {
    ROLES: ROLES, NOMS_ROLES: NOMS_ROLES, COOKIE: COOKIE,
    avec: avec, lier: lier, courant: courant, nomCourant: nomCourant,
    qui: qui, estCePC: estCePC, autoriser: autoriser, interdit: interdit,
    connexion: connexion, cookie: cookie, sessionDe: sessionDe, ouvrirSession: ouvrirSession,
    lireComptes: lireComptes, listeComptes: listeComptes, poserCompte: poserCompte, comptesActifs: comptesActifs,
    presence: presence, connectes: connectes,
    partageEtat: partageEtat, partageOuvrir: partageOuvrir, partageFermer: partageFermer, adresseDe: adresseDe,
    _sessions: function () { return chargerSessions(); }, _presences: presences, _echecs: echecs,
    _fichiers: { comptes: COMPTES, sessions: SESSIONS }
};
