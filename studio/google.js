// ════════════════════════════════════════════════════════════════════════════
//  SE CONNECTER AVEC GOOGLE — la connexion rapide du Studio
//  (2026-12-25 ; JOKO : « Met une connexion rapide par mails Google au studio »,
//   « Comme ça je peux y aller sur mon téléphone »)
//
//  Un compte du Studio peut être relié à une adresse Google (le champ « google »,
//  comme « tailscale ») : sur la page de connexion, « Continuer avec Google » ;
//  Google demande quel compte, et la personne entre sans taper de mot de passe.
//  Une adresse Google reliée à AUCUN compte n'entre pas : elle est notée (« vue à
//  la connexion Google ») et le chef la relie d'un clic. Rien ne crée de compte
//  tout seul.
//
//  Le chemin (OAuth 2.0 « code d'autorisation », OpenID Connect, avec PKCE) :
//    1. /api/acces/google/debut   → un « état » au hasard (gardé ici, 10 minutes,
//       une seule fois) + un cookie qui le lie à CE navigateur ; puis Google
//    2. Google → /api/acces/google/retour?code=…&state=…
//    3. le Studio échange le code contre l'identité (l'« id_token ») directement
//       auprès de Google, en HTTPS, avec le secret du client : on vérifie qu'il
//       est pour NOTRE client (aud), de Google (iss), pas périmé (exp), le même
//       nonce, et une adresse vérifiée (email_verified)
//    4. l'adresse → le compte relié → une session (le même cookie que le mot de passe)
//
//  Ce qu'il faut à JOKO, une fois (Google Cloud Console) : un « ID client OAuth »
//  de type « Application Web », ses adresses de retour (la page des comptes les
//  donne), puis l'ID et le secret collés dans 👥 Les comptes. Ils sont gardés dans
//  studio/google.json — ignoré par git, jamais servi.
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');

var FICHIER = process.env.STUDIO_GOOGLE || path.join(__dirname, 'google.json');
var AUTH = process.env.STUDIO_GOOGLE_AUTH || 'https://accounts.google.com/o/oauth2/v2/auth';
var JETON = process.env.STUDIO_GOOGLE_TOKEN || 'https://oauth2.googleapis.com/token';
var COOKIE = 'studio_google';
// la connexion directe (JOKO, 2026-12-25 : « même connexion directe aussi ») : un navigateur déjà entré par
// Google garde ce cookie (rien de secret : « déjà venu ») ; la page de connexion repart alors seule chez Google
// en silence (prompt=none) et revient entrée, sans un clic. Si Google veut un clic, la page montre le bouton.
var COOKIE_VU = 'studio_google_vu', DUREE_VU = 365 * 24 * 3600;
var CHEMIN_RETOUR = '/api/acces/google/retour';
var DUREE_ETAT = 10 * 60 * 1000;
var ETATS_MAX = 300;
var EMETTEURS = ['accounts.google.com', 'https://accounts.google.com'];

function erreur(message, code) { var e = new Error(message); e.code = code || 400; return e; }

// ── le client OAuth de JOKO ─────────────────────────────────────────────────
function lire() {
    try { var c = JSON.parse(fs.readFileSync(FICHIER, 'utf8')); return { clientId: String(c.clientId || ''), secret: String(c.secret || '') }; }
    catch (e) { return { clientId: '', secret: '' }; }
}
function configure() { var c = lire(); return !!(c.clientId && c.secret); }
function etat() {
    var c = lire();
    return { configure: !!(c.clientId && c.secret), clientId: c.clientId || null, secret: !!c.secret,
             secretDebut: c.secret ? c.secret.slice(0, 6) : null, chemin: CHEMIN_RETOUR, inconnus: lesInconnus() };
}
// poser l'ID et le secret ; un secret vide garde l'ancien ; { effacer: true } retire tout
function poser(d) {
    if (d && d.effacer) { try { fs.unlinkSync(FICHIER); } catch (e) {} return etat(); }
    var avant = lire();
    var id = String((d && d.clientId) || '').trim(), secret = String((d && d.secret) || '').trim();
    if (!/^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(id))
        throw erreur('L\'ID client ressemble à « 123456789012-abc…xyz.apps.googleusercontent.com » (Google Cloud → Identifiants).');
    if (!secret) secret = avant.clientId === id ? avant.secret : '';
    if (!secret) throw erreur('Colle aussi le code secret du client (il commence souvent par « GOCSPX- »).');
    if (!/^[A-Za-z0-9_-]{10,100}$/.test(secret)) throw erreur('Ce code secret ne ressemble pas à celui de Google (lettres, chiffres, - et _).');
    fs.writeFileSync(FICHIER, JSON.stringify({ clientId: id, secret: secret, pose: new Date().toISOString() }, null, 1) + '\n');
    return etat();
}

// ── l'adresse de retour : celle par laquelle la personne est arrivée ────────
// Google n'accepte que de l'HTTPS, ou http://localhost : le Studio par Tailscale
// (…ts.net, les deux portes) et ce PC. Une adresse de la maison (http://192.168…)
// ne peut pas : Google la refuse.
function adresseRetour(req) {
    var hote = String(req.headers.host || '').toLowerCase().trim();
    var nom = hote.replace(/:\d+$/, '');
    if (!/^[a-z0-9.-]+(:\d+)?$/.test(hote)) return null;
    var proto;
    if (nom === 'localhost') proto = 'http';
    else if (/\.ts\.net$/.test(nom)) proto = /^http$/i.test(String(req.headers['x-forwarded-proto'] || '')) ? 'http' : 'https';
    else return null;
    return proto + '://' + hote + CHEMIN_RETOUR;
}

// ── les états en cours (un par clic sur « Continuer avec Google ») ──────────
var etats = {};
function nettoyer() {
    var t = Date.now(), cles = Object.keys(etats);
    cles.forEach(function (k) { if (etats[k].fin < t) delete etats[k]; });
    cles = Object.keys(etats);
    if (cles.length > ETATS_MAX) cles.sort(function (a, b) { return etats[a].fin - etats[b].fin; }).slice(0, cles.length - ETATS_MAX).forEach(function (k) { delete etats[k]; });
}
function b64url(buf) { return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function sur(a, b) { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); }
function retourSur(r) { r = String(r || ''); return /^\/(?!\/)/.test(r) && r.indexOf('/connexion') !== 0 && r.indexOf('/api/') !== 0 ? r.slice(0, 500) : '/'; }

// 1. vers Google : { url, cookie }
function debut(req, q) {
    var c = lire();
    if (!c.clientId || !c.secret) throw erreur('La connexion Google n\'est pas encore réglée : le chef colle l\'ID et le secret du client dans 👥 Les comptes.', 409);
    var retourUri = adresseRetour(req);
    if (!retourUri) throw erreur('Google ne marche que par l\'adresse Tailscale du Studio (…ts.net) ou sur ce PC (localhost), pas par une adresse de la maison.', 409);
    nettoyer();
    var cle = b64url(crypto.randomBytes(24)), navigateur = b64url(crypto.randomBytes(24));
    var nonce = b64url(crypto.randomBytes(16)), verif = b64url(crypto.randomBytes(32));
    etats[cle] = { navigateur: navigateur, nonce: nonce, verif: verif, retourUri: retourUri, fin: Date.now() + DUREE_ETAT,
                   retour: retourSur(q.retour), souvenir: q.souvenir === '1' || q.souvenir === 'true', silencieux: q.silencieux === '1' };
    var p = new URLSearchParams({
        client_id: c.clientId, redirect_uri: retourUri, response_type: 'code', scope: 'openid email profile',
        state: cle, nonce: nonce, prompt: etats[cle].silencieux ? 'none' : 'select_account',
        code_challenge: b64url(crypto.createHash('sha256').update(verif).digest()), code_challenge_method: 'S256'
    });
    if (q.indice && /^[^\s<>"']{3,120}$/.test(q.indice)) p.set('login_hint', q.indice);
    var https = /^https:/.test(retourUri);
    return { url: AUTH + '?' + p.toString(),
             cookie: COOKIE + '=' + navigateur + '; Path=' + CHEMIN_RETOUR + '; HttpOnly; SameSite=Lax; Max-Age=' + (DUREE_ETAT / 1000) + (https ? '; Secure' : '') };
}
function cookieVu(req, oui) {
    return COOKIE_VU + '=' + (oui ? '1' : '') + '; Path=/; SameSite=Lax; Max-Age=' + (oui ? DUREE_VU : 0) + (/^https:/.test(adresseRetour(req) || '') ? '; Secure' : '');
}
function effacerCookie(req) {
    return COOKIE + '=; Path=' + CHEMIN_RETOUR + '; HttpOnly; SameSite=Lax; Max-Age=0' + (/^https:/.test(adresseRetour(req) || '') ? '; Secure' : '');
}

// ce que dit l'id_token (la partie du milieu, en base64url)
function lireJeton(idToken) {
    var morceaux = String(idToken || '').split('.');
    if (morceaux.length !== 3) return null;
    try { return JSON.parse(Buffer.from(morceaux[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')); }
    catch (e) { return null; }
}
// ce que Google a dit est-il pour nous ? rend l'adresse, ou lève l'erreur
function verifierIdentite(p, c, attente) {
    if (!p) throw erreur('Google a répondu quelque chose d\'illisible.', 502);
    if (EMETTEURS.indexOf(p.iss) < 0) throw erreur('Ce jeton ne vient pas de Google.', 401);
    var aud = Array.isArray(p.aud) ? p.aud : [p.aud];
    if (aud.indexOf(c.clientId) < 0) throw erreur('Ce jeton est pour une autre application que le Studio.', 401);
    if (Array.isArray(p.aud) && p.aud.length > 1 && p.azp !== c.clientId) throw erreur('Ce jeton est pour une autre application que le Studio.', 401);
    var t = Date.now() / 1000;
    if (!(p.exp > t - 60)) throw erreur('Ce jeton de Google est périmé : recommence.', 401);
    if (p.iat && p.iat > t + 300) throw erreur('Ce jeton de Google vient du futur : l\'heure du PC est-elle juste ?', 401);
    if (!attente.nonce || !sur(p.nonce || '', attente.nonce)) throw erreur('Ce jeton ne répond pas à cette demande : recommence.', 401);
    if (!(p.email_verified === true || p.email_verified === 'true')) throw erreur('Google ne garantit pas cette adresse (pas vérifiée).', 401);
    var email = String(p.email || '').trim().toLowerCase();
    if (!/^[^\s@<>"']+@[^\s@<>"']+$/.test(email)) throw erreur('Google n\'a pas donné d\'adresse.', 401);
    return { email: email, nom: String(p.name || p.given_name || '').slice(0, 60) };
}

// les adresses Google sans compte relié (le chef les relie depuis 👥 Les comptes)
var inconnus = {};
function lesInconnus() { return Object.keys(inconnus).map(function (k) { return inconnus[k]; }).sort(function (a, b) { return b.vu - a.vu; }); }
function oublierInconnu(email) { delete inconnus[String(email || '').toLowerCase()]; }

// 2-4. le retour de Google : rappel(err, { location, cookies, compte })
//   err.page : où renvoyer la personne (/connexion?google=…)
function retour(req, query, acces, rappel) {
    function ko(message, raison, code) { var e = erreur(message, code || 401); e.raison = raison; rappel(e); }
    var cle = String(query.state || ''), attente = cle && Object.prototype.hasOwnProperty.call(etats, cle) ? etats[cle] : null;
    if (attente) delete etats[cle];   // une seule fois, quoi qu'il arrive
    // en silence, Google répond « il faut cliquer » (login_required, consent_required…) : la page montre le bouton
    if (query.error && attente && attente.silencieux) return ko('', 'cliquer');
    if (query.error) return ko(query.error === 'access_denied' ? 'Connexion Google annulée.' : 'Google a refusé : ' + String(query.error).slice(0, 80), 'annule');
    if (!attente || attente.fin < Date.now()) return ko('Cette demande de connexion est périmée ou inconnue : recommence.', 'perime');
    var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([A-Za-z0-9_-]+)').exec(req.headers.cookie || '');
    if (!m || !sur(m[1], attente.navigateur)) return ko('Cette connexion n\'a pas été commencée dans ce navigateur : recommence.', 'navigateur');
    if (adresseRetour(req) !== attente.retourUri) return ko('L\'adresse a changé pendant la connexion : recommence.', 'adresse');
    var code = String(query.code || '');
    if (!code || code.length > 2000) return ko('Google n\'a pas donné de code.', 'code');
    var c = lire();
    if (!c.clientId || !c.secret) return ko('La connexion Google n\'est plus réglée.', 'pas-configure', 409);
    var corps = new URLSearchParams({ code: code, client_id: c.clientId, client_secret: c.secret, redirect_uri: attente.retourUri,
                                      grant_type: 'authorization_code', code_verifier: attente.verif }).toString();
    var fini = false;
    function une(err, r) { if (fini) return; fini = true; rappel(err, r); }
    var minuteur = setTimeout(function () { var e = erreur('Google ne répond pas.', 504); e.raison = 'google'; une(e); }, 15000);
    if (minuteur.unref) minuteur.unref();
    fetch(JETON, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: corps })
        .then(function (r) { return r.text().then(function (t) { return { ok: r.ok, code: r.status, t: t }; }); })
        .then(function (r) {
            clearTimeout(minuteur);
            var j = null; try { j = JSON.parse(r.t); } catch (e) {}
            if (!r.ok || !j || !j.id_token) {
                var e = erreur('Google a refusé le code' + (j && j.error ? ' (' + j.error + ')' : '') + '.', 401); e.raison = 'google';
                if (j && j.error === 'redirect_uri_mismatch') e.message = 'Google ne connaît pas cette adresse de retour : ajoute-la dans Google Cloud (👥 Les comptes les donne).';
                return une(e);
            }
            var id;
            try { id = verifierIdentite(lireJeton(j.id_token), c, attente); } catch (e2) { e2.raison = 'jeton'; return une(e2); }
            var x = acces.lireComptes().comptes.filter(function (y) { return (y.google || '') === id.email; })[0];
            if (!x) {
                inconnus[id.email] = { email: id.email, nom: id.nom, vu: Date.now() };
                var e3 = erreur('Ce compte Google (' + id.email + ') n\'est relié à aucun compte du Studio.', 403); e3.raison = 'inconnu'; e3.email = id.email;
                return une(e3);
            }
            if (x.actif === false) { var e4 = erreur('Ce compte est fermé.', 403); e4.raison = 'ferme'; return une(e4); }
            var s = acces.ouvrirSession(x, attente.souvenir, 'google');
            acces.noterVenue(x.nom);
            une(null, { location: x.role === 'joueur' ? '/jouer' : attente.retour, compte: x, cookies: [acces.cookie(req, s.jeton, s.duree), effacerCookie(req), cookieVu(req, true)] });
        })
        .catch(function (e) { clearTimeout(minuteur); var x = erreur('Google ne répond pas : ' + (e && e.message ? e.message : e), 504); x.raison = 'google'; une(x); });
}

module.exports = {
    configure: configure, etat: etat, poser: poser, debut: debut, retour: retour, effacerCookie: effacerCookie, cookieVu: cookieVu, COOKIE_VU: COOKIE_VU,
    adresseRetour: adresseRetour, verifierIdentite: verifierIdentite, lireJeton: lireJeton,
    lesInconnus: lesInconnus, oublierInconnu: oublierInconnu, CHEMIN_RETOUR: CHEMIN_RETOUR,
    _etats: etats, _fichier: FICHIER
};
