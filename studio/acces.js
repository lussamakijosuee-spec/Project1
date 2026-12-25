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
//    assistant — Claude, par une clé : tout voir, et lancer le médecin et les
//                bancs (qui travaillent sur des copies) ; rien d'autre
//
//  LES DEUX PORTES (JOKO, 2026-12-14 : « avoir les deux […] ou un truc vraiment
//  fusionné mais bien trouvé ») — un seul Studio, les mêmes comptes :
//    🔐 la porte privée  — Tailscale Serve (https://<pc>.ts.net:8443), seulement
//                          les appareils de son réseau Tailscale ; le Studio y
//                          écoute sur PORT+1 (8766). Tailscale dit QUI arrive
//                          (Tailscale-User-Login) : relié à un compte, il entre
//                          sans mot de passe.
//    🌐 la porte publique — Tailscale Funnel (https://<pc>.ts.net), internet ;
//                          le Studio y écoute sur PORT (8765) : mot de passe ou
//                          clé. L'identité Tailscale n'y est JAMAIS lue : personne
//                          d'internet ne peut se faire passer pour un membre.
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
//    studio/google.json    — l'ID et le secret du client Google (studio/google.js :
//                            « Continuer avec Google », 2026-12-25)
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
var ROLES = ['chef', 'admin', 'visiteur', 'joueur', 'assistant'];
var NOMS_ROLES = { chef: 'Chef', admin: 'Admin', visiteur: 'Visiteur', joueur: 'Joueur', assistant: 'Assistant' };
var PORTE_PRIVEE = 8443;   // https://<pc>.ts.net:8443 (Tailscale Serve) ; la publique est 443 (Funnel)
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
        return { nom: x.nom, role: x.role, actif: x.actif !== false, cree: x.cree, derniere: x.derniere || null, par: x.par || null,
                 mdp: !!x.sel, tailscale: x.tailscale || null, google: x.google || null, cle: !!x.cleEmpreinte, cleDebut: x.cleDebut || null };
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
    var ts = d.tailscale === undefined ? undefined : String(d.tailscale || '').trim().toLowerCase();
    if (ts && !/^[^\s<>"']{3,120}$/.test(ts)) throw erreur('Un compte Tailscale : son adresse de connexion (par exemple lea@gmail.com).');
    if (ts && c.comptes.some(function (y) { return y !== x && (y.tailscale || '') === ts; })) throw erreur('Ce compte Tailscale est déjà relié à un autre compte.');
    var gg = d.google === undefined ? undefined : String(d.google || '').trim().toLowerCase();
    if (gg && !/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(gg)) throw erreur('Un compte Google : son adresse (par exemple lea@gmail.com).');
    if (gg && c.comptes.some(function (y) { return y !== x && (y.google || '') === gg; })) throw erreur('Cette adresse Google est déjà reliée à un autre compte.');
    if (!x && !d.mdp && !ts && !gg && !d.machine) throw erreur('Un compte neuf a besoin d\'un mot de passe, d\'un compte Tailscale ou d\'une adresse Google.');
    if (d.mdp !== undefined && d.mdp !== '' && String(d.mdp).length < 8) throw erreur('Le mot de passe : 8 caractères au moins.');
    if (x && x.role === 'chef' && role && role !== 'chef' && c.comptes.filter(function (y) { return y.role === 'chef' && y.actif !== false; }).length <= 1)
        throw erreur('C\'est le dernier compte chef : il le reste.');
    if (!x) { x = { nom: nom, role: role, cree: new Date().toISOString(), par: par || null }; c.comptes.push(x); }
    if (ts !== undefined) { if (ts) { x.tailscale = ts; delete inconnus[ts]; } else delete x.tailscale; }
    if (gg !== undefined) {
        if (gg) { x.google = gg; google().oublierInconnu(gg); }
        else { delete x.google; oublierSessionsDe(x.nom, false, 'google'); }   // délié : ses connexions par Google se ferment
    }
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
    return { nom: x.nom, role: x.role, actif: x.actif !== false, tailscale: x.tailscale || null, google: x.google || null };
}
// le module Google (chargé quand il sert : il se sert lui-même de ce portier)
function google() { return require('./google.js'); }
function noterVenue(nom) { var c = lireComptes(), x = trouver(c, nom); if (x) { x.derniere = new Date().toISOString(); ecrireComptes(c); } }
// une clé d'accès (pour Claude, ou un script) : montrée UNE fois, gardée en empreinte
function hacheCle(k) { return crypto.createHash('sha256').update(String(k)).digest('hex'); }
function nouvelleCle(d, par) {
    var nom = String(d.nom || 'Claude').trim(), c = lireComptes(), x = trouver(c, nom);
    if (!x) { poserCompte({ nom: nom, role: d.role || 'assistant', machine: true }, par); c = lireComptes(); x = trouver(c, nom); }
    var cle = 'studio_' + crypto.randomBytes(24).toString('hex');
    x.cleEmpreinte = hacheCle(cle); x.cleDebut = cle.slice(0, 11); x.cleCree = new Date().toISOString();
    ecrireComptes(c);
    return { nom: x.nom, role: x.role, cle: cle };
}
function retirerCle(nom) {
    var c = lireComptes(), x = trouver(c, nom);
    if (!x) throw erreur('Compte introuvable.', 404);
    delete x.cleEmpreinte; delete x.cleDebut; delete x.cleCree;
    ecrireComptes(c);
    return { nom: x.nom };
}

// ── 🔗 le lien du chef (2026-12-25 ; JOKO : « un lien exclusif pour me connecter sans mot de passe, juste moi ») ──
// Un seul lien, pour un compte CHEF : https://<le Studio>/entrer#<secret>. Le secret est APRÈS le « # » : le
// navigateur ne l'envoie jamais au serveur ni à un relais (Tailscale) — la page /entrer le lit, l'envoie une fois
// (POST /api/acces/lien), l'efface de la barre d'adresse, et on est entré 30 jours. Il se garde en favori et resert.
// Gardé en empreinte (sha256), montré UNE fois ; un nouveau lien remplace l'ancien ; « Couper » le tue tout de suite
// (et ferme les connexions ouvertes par lui) ; un compte qui n'est plus chef, ou fermé, n'entre plus par lui.
var LIEN = /^[A-Za-z0-9_-]{43}$/;
function chefsActifs(c) { return c.comptes.filter(function (y) { return y.role === 'chef' && y.actif !== false; }); }
function nouveauLien(d, par) {
    var c = lireComptes(), moi = par ? trouver(c, par) : null;   // connecté avec son compte chef : le lien est pour lui
    var x = d && d.nom ? trouver(c, d.nom) : moi && moi.role === 'chef' ? moi : (chefsActifs(c).length === 1 ? chefsActifs(c)[0] : null);
    if (!x && !(d && d.nom) && !chefsActifs(c).length) throw erreur('Crée d\'abord ton compte chef (＋ Un compte, rôle Chef) : le lien entre dans ce compte.', 409);
    if (!x) throw erreur(d && d.nom ? 'Compte introuvable.' : 'Il y a plusieurs comptes chef : dis lequel.', d && d.nom ? 404 : 409);
    if (x.role !== 'chef' || x.actif === false) throw erreur('Le lien est pour un compte chef ouvert seulement.', 409);
    c.comptes.forEach(function (y) { if (y.lienEmpreinte) { delete y.lienEmpreinte; delete y.lienCree; delete y.lienVu; delete y.lienFois; } });   // un seul lien
    var secret = crypto.randomBytes(32).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    x.lienEmpreinte = hacheCle('lien:' + secret); x.lienCree = new Date().toISOString(); x.lienFois = 0;
    ecrireComptes(c); oublierSessionsVia('lien');
    return { nom: x.nom, secret: secret };
}
function couperLien() {
    var c = lireComptes(), n = 0;
    c.comptes.forEach(function (y) { if (y.lienEmpreinte) { n++; delete y.lienEmpreinte; delete y.lienCree; delete y.lienVu; delete y.lienFois; } });
    ecrireComptes(c); oublierSessionsVia('lien');
    return { coupe: n > 0 };
}
function etatLien() {
    var x = lireComptes().comptes.filter(function (y) { return y.lienEmpreinte; })[0];
    return x ? { actif: x.role === 'chef' && x.actif !== false, nom: x.nom, cree: x.lienCree, vu: x.lienVu || null, fois: x.lienFois || 0 } : { actif: false };
}
var echecsLien = {};   // adresse → { n, jusqua }
function entrerParLien(req, secret) {
    var a = adresse(req), e = echecsLien[a];
    if (e && e.jusqua > Date.now()) throw erreur('Trop d\'essais : attends ' + Math.ceil((e.jusqua - Date.now()) / 1000) + ' s.', 429);
    var h = LIEN.test(String(secret || '')) ? hacheCle('lien:' + secret) : null, c = lireComptes();
    var x = h ? c.comptes.filter(function (y) { return y.lienEmpreinte && sur(y.lienEmpreinte, h); })[0] : null;
    if (!x || x.role !== 'chef' || x.actif === false) {
        e = echecsLien[a] = { n: (e && e.jusqua && e.jusqua <= Date.now() ? 0 : (e ? e.n : 0)) + 1, jusqua: 0 };
        if (e.n >= ESSAIS) { e.jusqua = Date.now() + BLOCAGE; e.n = 0; }
        throw erreur('Ce lien ne marche pas (ou plus) : demande-en un nouveau sur le PC du Studio (👥 Les comptes).', 401);
    }
    delete echecsLien[a];
    x.lienVu = x.derniere = new Date().toISOString(); x.lienFois = (x.lienFois || 0) + 1; ecrireComptes(c);
    var s = ouvrirSession(x, true, 'lien');
    return { nom: x.nom, role: x.role, jeton: s.jeton, duree: s.duree };
}
function sur(a, b) { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); }
function oublierSessionsVia(via) {
    chargerSessions();
    Object.keys(sessions).forEach(function (k) { if (sessions[k].via === via) delete sessions[k]; });
    sauverSessions(true);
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
function ouvrirSession(compte, souvenir, via) {
    chargerSessions();
    var jeton = crypto.randomBytes(32).toString('hex'), maintenant = Date.now();
    sessions[hacheJeton(jeton)] = { nom: compte.nom, role: compte.role, cree: maintenant, vu: maintenant,
                                    fin: maintenant + (souvenir ? DUREE_LONGUE : DUREE_COURTE), souvenir: !!souvenir, via: via || 'mdp' };
    sauverSessions(true);
    return { jeton: jeton, duree: souvenir ? DUREE_LONGUE : null };
}
function oublierSessionsDe(nom, garderRole, seulementVia) {
    chargerSessions();
    Object.keys(sessions).forEach(function (k) {
        if (cle(sessions[k].nom) !== cle(nom)) return;
        if (seulementVia && (sessions[k].via || 'mdp') !== seulementVia) return;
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

// les membres du réseau Tailscale vus à la porte privée sans compte relié (le chef peut les relier)
var inconnus = {};
function decoder(v) {
    // Tailscale encode un nom à accents en « =?utf-8?q?L=C3=A9a?= » (RFC 2047)
    var m = /^=\?utf-8\?([qb])\?(.*)\?=$/i.exec(String(v || ''));
    if (!m) return String(v || '');
    try {
        if (m[1].toLowerCase() === 'b') return Buffer.from(m[2], 'base64').toString('utf8');
        return decodeURIComponent(m[2].replace(/_/g, ' ').replace(/=([0-9a-f]{2})/gi, '%$1'));
    } catch (e) { return String(v); }
}
// l'identité que Tailscale donne : seulement à la porte privée, et seulement si la connexion vient de cette machine
// (c'est tailscaled qui relaie) ; à la porte publique, ces en-têtes ne sont jamais lus
function identiteTailscale(req) {
    if (req.porte !== 'privee') return null;
    var a = (req.socket && req.socket.remoteAddress) || '';
    if (!/^(127\.|::1$|::ffff:127\.)/.test(a)) return null;
    var login = String(req.headers['tailscale-user-login'] || '').trim().toLowerCase();
    return login ? { login: login, nom: decoder(req.headers['tailscale-user-name']) || login } : null;
}
function parCle(req) {
    var m = /^Bearer\s+(studio_[a-f0-9]{48})$/.exec(String(req.headers.authorization || '').trim());
    if (!m) return null;
    var h = hacheCle(m[1]);
    var x = lireComptes().comptes.filter(function (y) { return y.cleEmpreinte && y.actif !== false && y.cleEmpreinte === h; })[0];
    return x ? { nom: x.nom, role: x.role, local: false, cle: 'cle-' + h.slice(0, 16), via: 'cle' } : null;
}
// qui est-ce ? { nom, role, local, cle, via, porte } ou null
function qui(req) {
    var porte = req.porte || 'publique', q = quiSans(req);
    if (q) q.porte = q.local ? 'ce-pc' : porte;
    return q;
}
function quiSans(req) {
    if (estCePC(req) && cePCSansMotDePasse()) {
        var sl = sessionDe(req);   // connecté avec un compte sur ce PC : c'est lui
        if (sl) return { nom: sl.s.nom, role: sl.s.role, local: true, cle: sl.cle, via: sl.s.via || 'mdp' };
        return { nom: 'Ce PC', role: 'chef', local: true, cle: 'ce-pc', via: 'ce-pc' };
    }
    var k = parCle(req); if (k) return k;
    var id = identiteTailscale(req);
    if (id) {
        var x = lireComptes().comptes.filter(function (y) { return y.tailscale === id.login; })[0];
        if (x && x.actif !== false) return { nom: x.nom, role: x.role, local: false, cle: 'ts-' + hacheJeton(id.login).slice(0, 16), via: 'tailscale', tailscale: id.login };
        if (!x) inconnus[id.login] = { login: id.login, nom: id.nom, vu: Date.now() };
    }
    var s = sessionDe(req);
    return s ? { nom: s.s.nom, role: s.s.role, local: estCePC(req), cle: s.cle, via: s.s.via || 'mdp' } : null;
}
function lesInconnus() {
    return Object.keys(inconnus).map(function (k) { return inconnus[k]; }).sort(function (a, b) { return b.vu - a.vu; });
}

// ── le portier : ce chemin, cette méthode, pour cette personne ──────────────
var PUBLICS = ['/connexion', '/entrer', '/api/acces/lien', '/api/acces/connexion', '/api/acces/moi', '/api/acces/google/debut', '/api/acces/google/retour', '/pages/studio.css', '/favicon.ico'];
// le jeu seulement : ce que index.html charge
var DOSSIERS_DU_JEU = /^\/jeu\/(index\.html$|js\/|data\/|img\/|audio\/|fonts\/|icon\/|movies\/|css\/)/;
function interdit(chemin) {
    // les secrets et l'historique de git ne sortent jamais par /jeu/, /essai/, /bibliotheque/
    if (/(^|\/)\.[^\/]/.test(chemin)) return true;
    if (/(^|\/)studio\/(comptes|sessions|google|reseau)\.json$/i.test(chemin)) return true;
    return false;
}
var REFUS_ADMIN = [
    /^\/api\/publier\//, /^\/api\/versions\/(envoyer|recuperer|revenir|defaire)$/,
    /^\/api\/acces\/(compte|cle|partage|google|lien\/)/
];
// Claude (assistant) : lancer ce qui VÉRIFIE sans écrire dans le projet (le médecin, les bancs — sur des copies)
var PERMIS_ASSISTANT = [/^\/api\/medecin\/(bancs|chasse)$/, /^\/api\/panneau\/(verifier|arreter)$/];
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
        if (/^\/api\/salon\//.test(chemin)) return null;   // le salon : le multijoueur du jeu (studio/salon.js)
        if (/^\/pages\/(direct|debogueur)\.js$/.test(chemin)) return null;   // le jeu servi les demande ; pour un joueur, ils se taisent
        return { code: 403, message: 'Un compte joueur ouvre le jeu seulement.', page: 'jouer' };
    }
    if (/^\/api\/acces\/(connectes|presence|deconnexion|moi)$/.test(chemin)) return null;
    // 🛠 l'atelier de plugins : le code du jeu, pour le chef seul (JOKO, 2026-12-25 : « uniquement pour moi »)
    if (/^\/(api\/)?atelier(\/|$)/.test(chemin)) return { code: 403, message: '🛠 L\'atelier de plugins est réservé au chef.' };
    if (q.role === 'visiteur' || q.role === 'assistant') {
        if (methode === 'GET' || methode === 'HEAD') return null;
        if (q.role === 'assistant' && PERMIS_ASSISTANT.some(function (r) { return r.test(chemin); })) return null;
        return { code: 403, message: '👁 Lecture seule : un compte visiteur ne peut rien enregistrer.' };
    }
    if (q.role === 'admin') {
        if (methode !== 'GET' && methode !== 'HEAD' && REFUS_ADMIN.some(function (r) { return r.test(chemin); }))
            return { code: 403, message: 'Réservé au chef : publier, envoyer sur GitHub, revenir en arrière, les comptes et le partage.' };
        if (/^\/api\/acces\/(comptes|cle|partage|google|lien\/)/.test(chemin)) return { code: 403, message: 'Réservé au chef.' };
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
    presences[q.cle] = { nom: q.nom, role: q.role, local: !!q.local, porte: q.porte || null, via: q.via || null,
                         page: String(d.page || '').slice(0, 200), titre: String(d.titre || '').slice(0, 80), vu: Date.now(),
                         depuis: (presences[q.cle] && presences[q.cle].depuis) || Date.now() };
    if (sessions && sessions[q.cle]) { sessions[q.cle].vu = Date.now(); sauverSessions(); }
}
function connectes() {
    var t = Date.now();
    return Object.keys(presences).filter(function (k) { return t - presences[k].vu < PRESENT; }).map(function (k) {
        var p = presences[k]; return { cle: k.slice(0, 8), nom: p.nom, role: p.role, local: p.local, porte: p.porte, via: p.via, page: p.page, titre: p.titre, depuis: p.depuis };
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
    var ts = tailscale();
    if (/\.js$/i.test(ts)) { args = [ts].concat(args); ts = process.execPath; }   // un faux Tailscale (les bancs)
    execFile(ts, args, { windowsHide: true, timeout: 30000 }, function (err, sortie, erreurs) {
        rappel(err, String(sortie || ''), String(erreurs || ''));
    });
}
function lienDe(texte) { var m = /https:\/\/login\.tailscale\.com\/\S+/.exec(texte || ''); return m ? m[0] : null; }
function json(texte) { try { return JSON.parse(texte); } catch (e) { return null; } }
// l'état des deux portes, lu dans « tailscale serve status --json » (et le nom du PC dans « tailscale status --json »)
function partageEtat(ports, rappel) {
    ports = typeof ports === 'number' ? { publique: ports, privee: ports + 1 } : ports;
    lancerTS(['status', '--json'], function (err, s) {
        if (err && err.code === 'ENOENT') return rappel(null, { installe: false, texte: 'Tailscale n\'est pas installé sur ce PC.', privee: { ouverte: false }, publique: { ouverte: false } });
        var st = json(s) || {}, dns = String((st.Self && st.Self.DNSName) || '').replace(/\.$/, '');
        var connecte = st.BackendState === 'Running';
        lancerTS(['serve', 'status', '--json'], function (err2, s2, e2) {
            var cfg = json(s2) || {}, web = cfg.Web || {}, funnel = cfg.AllowFunnel || {};
            function porte(port, cible) {
                var cles = Object.keys(web).filter(function (k) { return new RegExp(':' + port + '$').test(k); });
                var ok = cles.some(function (k) {
                    var h = (web[k] && web[k].Handlers) || {};
                    return Object.keys(h).some(function (p) { return new RegExp('127\\.0\\.0\\.1:' + cible + '\\/?$|localhost:' + cible + '\\/?$').test(String(h[p].Proxy || '')); });
                });
                return { ouverte: ok, funnel: cles.some(function (k) { return !!funnel[k]; }) };
            }
            var pu = porte(443, ports.publique), pr = porte(PORTE_PRIVEE, ports.privee);
            rappel(null, {
                installe: true, connecte: connecte, dns: dns || null, compte: (st.CurrentTailnet && st.CurrentTailnet.Name) || null,
                publique: { ouverte: pu.ouverte && pu.funnel, adresse: dns ? 'https://' + dns + '/' : null },
                privee: { ouverte: pr.ouverte, adresse: dns ? 'https://' + dns + ':' + PORTE_PRIVEE + '/' : null },
                texte: ((s2 || '') + (e2 || '')).trim().slice(0, 2000)
            });
        });
    });
}
function ouvrirPorte(ports, laquelle, rappel) {
    ports = typeof ports === 'number' ? { publique: ports, privee: ports + 1 } : ports;
    if (laquelle === 'publique' && !comptesActifs().some(function (x) { return x.sel || x.cleEmpreinte || (x.google && google().configure()); }))
        return rappel(erreur('La porte publique demande au moins un compte avec un mot de passe (ou relié à Google) : crée-le d\'abord.'));
    var args = laquelle === 'privee'
        ? ['serve', '--bg', '--https=' + PORTE_PRIVEE, 'http://127.0.0.1:' + ports.privee]
        : ['funnel', '--bg', '--https=443', 'http://127.0.0.1:' + ports.publique];
    lancerTS(args, function (err, s, e) {
        var t = (s + '\n' + e).trim();
        if (err && err.code === 'ENOENT') return rappel(erreur('Tailscale n\'est pas installé : https://tailscale.com/download', 409));
        var lien = lienDe(t);
        if (err || lien) {
            var x = erreur((lien ? (laquelle === 'privee' ? 'Tailscale Serve' : 'Tailscale Funnel') + ' n\'est pas encore activé sur ton réseau Tailscale : ouvre ce lien, accepte, puis réessaie.'
                : 'Tailscale a refusé : ' + (t || (err && err.message))), 409);
            x.lien = lien; x.texte = t;
            return rappel(x);
        }
        partageEtat(ports, rappel);
    });
}
function fermerPorte(ports, laquelle, rappel) {
    ports = typeof ports === 'number' ? { publique: ports, privee: ports + 1 } : ports;
    var args = laquelle === 'privee' ? ['serve', '--https=' + PORTE_PRIVEE, 'off'] : ['funnel', '--https=443', 'off'];
    lancerTS(args, function (err) {
        if (err && err.code === 'ENOENT') return rappel(erreur('Tailscale n\'est pas installé.', 409));
        partageEtat(ports, rappel);
    });
}
// (anciens noms, gardés pour partager.js et les bancs)
function partageOuvrir(ports, rappel) { ouvrirPorte(ports, 'publique', rappel); }
function partageFermer(ports, rappel) { fermerPorte(ports, 'publique', rappel); }

module.exports = {
    ROLES: ROLES, NOMS_ROLES: NOMS_ROLES, COOKIE: COOKIE,
    avec: avec, lier: lier, courant: courant, nomCourant: nomCourant,
    qui: qui, estCePC: estCePC, autoriser: autoriser, interdit: interdit,
    connexion: connexion, cookie: cookie, sessionDe: sessionDe, ouvrirSession: ouvrirSession, noterVenue: noterVenue, nouveauLien: nouveauLien, couperLien: couperLien, etatLien: etatLien, entrerParLien: entrerParLien, _echecsLien: echecsLien,
    lireComptes: lireComptes, listeComptes: listeComptes, poserCompte: poserCompte, comptesActifs: comptesActifs,
    presence: presence, connectes: connectes,
    partageEtat: partageEtat, partageOuvrir: partageOuvrir, partageFermer: partageFermer, ouvrirPorte: ouvrirPorte, fermerPorte: fermerPorte,
    nouvelleCle: nouvelleCle, retirerCle: retirerCle, lesInconnus: lesInconnus, identiteTailscale: identiteTailscale, decoder: decoder,
    PORTE_PRIVEE: PORTE_PRIVEE, _inconnus: inconnus,
    _sessions: function () { return chargerSessions(); }, _presences: presences, _echecs: echecs,
    _fichiers: { comptes: COMPTES, sessions: SESSIONS }
};
