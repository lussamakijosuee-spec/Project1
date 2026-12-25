/*
 * LA CONNEXION GOOGLE — « Continuer avec Google » (studio/google.js), pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-25 : « Met une connexion rapide par mails Google au studio »,
 * « Comme ça je peux y aller sur mon téléphone ». Sur une copie, les comptes, les
 * sessions et le réglage Google dans un dossier à part, et un FAUX Google (sa page
 * qui choisit le compte, son échange du code) sur ce PC : le vrai chemin OAuth
 * (état, cookie du navigateur, PKCE, nonce), sans compte Google.
 *
 *   ① pas réglée : le bouton n'est pas proposé, « debut » ramène à la connexion
 *   ② le réglage : par le chef (pas un admin), trois refus, le secret jamais
 *     rendu, google.json ni servi ni dans git
 *   ③ relier une adresse à un compte : deux refus (pas une adresse, déjà prise)
 *   ④ le chemin entier, de l'extérieur (Funnel) : vers Google avec ce qu'il faut,
 *     le retour → la session de Léa, 30 jours, Secure, « via google », la page
 *     d'où elle venait
 *   ⑤ les contre-épreuves : l'état rejoué, un autre navigateur (sans le cookie),
 *     un état inventé, annulé chez Google, un jeton pour une autre application,
 *     d'un autre émetteur, périmé, au mauvais nonce, une adresse pas vérifiée,
 *     un mauvais PKCE (Google refuse), un compte fermé
 *   ⑥ une adresse inconnue : pas de session, notée, reliée par le chef → elle entre
 *   ⑦ l'adresse : une adresse de la maison (http://192.168…) ne peut pas ; la porte
 *     privée (…ts.net:8443) a sa propre adresse de retour ; délier ferme ses
 *     connexions Google, pas celles par mot de passe
 *   ⑧ la page, dans un vrai navigateur : le bouton, le faux Google, Léa arrive sur
 *     la carte 29, son badge ; une adresse inconnue → le message ; la page des
 *     comptes (les adresses de retour à copier, le bouton G)
 *   ⑨ la connexion directe (« même connexion directe aussi ») : entré par Google, le
 *     navigateur garde « déjà venu » ; en silence (prompt=none) il rentre sans un clic ;
 *     Google qui veut un clic → le bouton (« cliquer »), « déjà venu » gardé ; annulé à
 *     la main ou déconnecté → « déjà venu » retiré ; la page : un navigateur déjà venu
 *     arrive sur la carte 29 sans un clic, pas de boucle quand Google veut un clic, et
 *     sans « déjà venu », la page ne part pas
 *   le vrai projet : intact (ni comptes.json, ni google.json)
 *
 *   node bancs/navigateur/la_connexion_google.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_google', ouvrir: ['js', 'studio', 'docs'], copier: ['js/plugins.js', 'docs/DEMANDES.md'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json', 'studio/google.json'] });
var SECRETS = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_google_'));
process.env.STUDIO_COMPTES = path.join(SECRETS, 'comptes.json');
process.env.STUDIO_SESSIONS = path.join(SECRETS, 'sessions.json');
process.env.STUDIO_GOOGLE = path.join(SECRETS, 'google.json');
process.env.STUDIO_TAILSCALE = path.join(SECRETS, 'pas_de_tailscale.exe');
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }

var ID = '123456789012-bancdustudio0abc.apps.googleusercontent.com', SECRET = 'GOCSPX-banc_du_studio_123';
var HOTE = 'studio-joko.tail1234.ts.net';
var DEHORS = { Host: HOTE, 'X-Forwarded-For': '100.64.0.7', 'X-Forwarded-Proto': 'https', 'X-Forwarded-Host': HOTE };

// ── le faux Google : /auth (la page qui choisit le compte) et /token (l'échange) ──
var G = { email: 'lea@gmail.com', verifie: true, aud: null, iss: null, exp: null, nonce: null, nom: 'Léa Martin', codes: {}, demandes: [], refuser: null };
function b64url(o) { return Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
var faux = http.createServer(function (req, res) {
    var u = new URL(req.url, 'http://x');
    if (u.pathname === '/auth') {
        var p = Object.fromEntries(u.searchParams);
        G.derniere = p;
        var code = 'code-' + crypto.randomBytes(8).toString('hex');
        G.codes[code] = { nonce: p.nonce, challenge: p.code_challenge, redirect: p.redirect_uri, client: p.client_id, email: G.email };
        var dest = p.redirect_uri + '?' + new URLSearchParams(p.prompt === 'none' && G.exigeClic ? { error: 'login_required', state: p.state } : G.annuler ? { error: 'access_denied', state: p.state } : { code: code, state: p.state }).toString();
        res.writeHead(302, { Location: dest }); return res.end();
    }
    if (u.pathname === '/token' && req.method === 'POST') {
        var b = []; req.on('data', function (c) { b.push(c); }); req.on('end', function () {
            var d = Object.fromEntries(new URLSearchParams(Buffer.concat(b).toString()));
            G.demandes.push(d);
            var c = G.codes[d.code]; delete G.codes[d.code];
            function non(e) { res.writeHead(400, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: e })); }
            if (!c) return non('invalid_grant');
            if (d.client_id !== ID || d.client_secret !== SECRET) return non('invalid_client');
            if (d.redirect_uri !== c.redirect) return non('redirect_uri_mismatch');
            var ch = crypto.createHash('sha256').update(d.code_verifier || '').digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            if (G.mauvaisPkce || ch !== c.challenge) return non('invalid_grant');
            var t = Math.floor(Date.now() / 1000);
            var id = { iss: G.iss || 'https://accounts.google.com', aud: G.aud || ID, azp: G.aud || ID, sub: '1093' + c.email.length, email: c.email,
                       email_verified: G.verifie, name: G.nom, iat: t, exp: G.exp !== null ? G.exp : t + 3600, nonce: G.nonce !== null ? G.nonce : c.nonce };
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ access_token: 'ya29.x', id_token: b64url({ alg: 'RS256' }) + '.' + b64url(id) + '.signature', token_type: 'Bearer' }));
        });
        return;
    }
    res.writeHead(404); res.end();
});

var port, portG;
function req(methode, chemin, o) {
    o = o || {};
    return new Promise(function (ok, ko) {
        var d = o.corps === undefined ? null : Buffer.from(JSON.stringify(o.corps));
        var h = Object.assign({}, o.dehors === false ? {} : DEHORS, o.entetes || {});
        if (o.cookie) h.Cookie = o.cookie;
        if (d) { h['Content-Type'] = 'application/json'; h['Content-Length'] = d.length; }
        var r = http.request({ host: '127.0.0.1', port: o.port || port, path: chemin, method: methode, agent: false, headers: h }, function (res) {
            var b = []; res.on('data', function (c) { b.push(c); }); res.on('end', function () {
                var t = Buffer.concat(b).toString('utf8'), j = null; try { j = JSON.parse(t); } catch (e) {}
                ok({ code: res.statusCode, json: j, texte: t, entetes: res.headers });
            });
        });
        r.on('error', ko); if (d) r.write(d); r.end();
    });
}
function cePC(m, c, corps) { return req(m, c, { dehors: false, corps: corps }); }
function cookies(r) { return (r.entetes['set-cookie'] || []); }
function leCookie(r, nom) { var m = null; cookies(r).forEach(function (c) { var x = new RegExp('^' + nom + '=([^;]+)').exec(c); if (x) m = nom + '=' + x[1]; }); return m; }
function versGoogle(loc) { var u = new URL(loc); return Object.fromEntries(u.searchParams); }
// un chemin entier : debut → le faux Google → retour ; rend le dernier 302
async function chemin(o) {
    o = o || {};
    var d = await req('GET', '/api/acces/google/debut' + (o.requete || ''), { entetes: o.entetes });
    if (d.code !== 302 || !/\/auth\?/.test(d.entetes.location || '')) return { debut: d };
    var cg = leCookie(d, 'studio_google');
    var a = await req('GET', new URL(d.entetes.location).pathname + new URL(d.entetes.location).search, { port: portG, dehors: false });
    var dest = new URL(a.entetes.location);
    if (o.avant) o.avant(dest);
    var r = await req('GET', dest.pathname + dest.search, { entetes: o.entetes, cookie: o.sansCookie ? null : (o.cookie || cg) });
    return { debut: d, google: versGoogle(d.entetes.location), retour: r, url: dest, cookieG: cg };
}
async function moi(cookie) { return (await req('GET', '/api/acces/moi', { cookie: cookie })).json; }

(async function () {
    var srv = null, navigateur = null;
    var vraiComptes = hache(copie.vrai('studio', 'comptes.json')), vraiGoogle = hache(copie.vrai('studio', 'google.json'));
    try {
        await new Promise(function (ok) { faux.listen(0, '127.0.0.1', ok); });
        portG = faux.address().port;
        process.env.STUDIO_GOOGLE_AUTH = 'http://127.0.0.1:' + portG + '/auth';
        process.env.STUDIO_GOOGLE_TOKEN = 'http://127.0.0.1:' + portG + '/token';
        srv = await copie.serveur(); port = srv.port;
        await cePC('POST', '/api/acces/compte', { nom: 'JOKO', role: 'chef', mdp: 'motdepasse-JOKO' });
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', role: 'admin', mdp: 'motdepasse-Léa' });

        titre('① pas encore réglée');
        var m0 = await moi();
        var d0 = await req('GET', '/api/acces/google/debut?retour=/cartes');
        verifier(m0.google === false && m0.googleIci === true && d0.code === 302 && /^\/connexion\?google=pas-configure&retour=%2Fcartes$/.test(d0.entetes.location) && !leCookie(d0, 'studio_google'),
            'pas réglée : /moi dit « google: false » (le bouton reste caché), « debut » ramène à la connexion (« pas-configure »), sans cookie');

        titre('② le réglage, par le chef');
        var lea = (await req('POST', '/api/acces/connexion', { corps: { nom: 'Léa', mdp: 'motdepasse-Léa' } }));
        var cLea = leCookie(lea, 'studio_session');
        var refusAdmin = await req('POST', '/api/acces/google', { cookie: cLea, corps: { clientId: ID, secret: SECRET } });
        var refusAdminLire = await req('GET', '/api/acces/google', { cookie: cLea });
        var r1 = await cePC('POST', '/api/acces/google', { clientId: 'pas-un-id', secret: SECRET });
        var r2 = await cePC('POST', '/api/acces/google', { clientId: ID });
        var r3 = await cePC('POST', '/api/acces/google', { clientId: ID, secret: 'a b<script>' });
        verifier(refusAdmin.code === 403 && refusAdminLire.code === 403 && r1.code === 400 && r2.code === 400 && r3.code === 400 && !fs.existsSync(process.env.STUDIO_GOOGLE),
            'un admin ne règle ni ne lit (403, 403) ; refusés : un ID qui n\'en est pas un, sans secret, un secret aux caractères étranges — rien n\'est écrit');
        var ok = await cePC('POST', '/api/acces/google', { clientId: ID, secret: SECRET });
        var lu = await cePC('GET', '/api/acces/google');
        var garde = await cePC('POST', '/api/acces/google', { clientId: ID, secret: '' });
        verifier(ok.code === 200 && lu.json.configure && lu.json.clientId === ID && lu.json.secret === true && lu.texte.indexOf(SECRET) < 0 && garde.code === 200 &&
                 JSON.parse(fs.readFileSync(process.env.STUDIO_GOOGLE, 'utf8')).secret === SECRET,
            'le chef le règle ; relu, l\'ID est là, le secret seulement « gardé » (jamais rendu) ; renvoyé vide, l\'ancien secret reste');
        var servi = [await cePC('GET', '/bibliotheque/studio/google.json'), await cePC('GET', '/jeu/studio/google.json'), await cePC('GET', '/studio/google.json')];
        var ignore = require('child_process').spawnSync('git', ['check-ignore', '-q', 'studio/google.json'], { cwd: copie.vrai() }).status === 0;
        verifier(servi.every(function (r) { return r.code === 403 || r.code === 404; }) && servi.every(function (r) { return r.texte.indexOf(SECRET) < 0; }) && ignore,
            'google.json ne sort jamais (' + servi.map(function (r) { return r.code; }).join(', ') + '), même pour ce PC, et git l\'ignore');
        verifier((await moi()).google === true, '/moi dit maintenant « google: true » : la page de connexion montre le bouton');

        titre('③ relier une adresse à un compte');
        var mauvais = await cePC('POST', '/api/acces/compte', { nom: 'Léa', google: 'pas une adresse' });
        var lie = await cePC('POST', '/api/acces/compte', { nom: 'Léa', google: 'Lea@Gmail.com' });
        var double = await cePC('POST', '/api/acces/compte', { nom: 'JOKO', google: 'lea@gmail.com' });
        var neuf = await cePC('POST', '/api/acces/compte', { nom: 'Zoé', role: 'visiteur', google: 'zoe@gmail.com' });
        var liste = (await cePC('GET', '/api/acces/comptes')).json.comptes;
        verifier(mauvais.code === 400 && lie.json.google === 'lea@gmail.com' && double.code === 400 && neuf.code === 200 &&
                 liste.some(function (x) { return x.nom === 'Zoé' && x.google === 'zoe@gmail.com' && !x.mdp; }),
            'refusés : pas une adresse, une adresse déjà reliée ; « Lea@Gmail.com » gardée en minuscules ; un compte neuf peut n\'avoir que Google (Zoé)');

        titre('④ le chemin entier, de l\'extérieur');
        var c = await chemin({ requete: '?retour=' + encodeURIComponent('/cartes?carte=29') + '&souvenir=1' });
        var g = c.google;
        verifier(g.client_id === ID && g.redirect_uri === 'https://' + HOTE + '/api/acces/google/retour' && g.response_type === 'code' && /openid/.test(g.scope) && /email/.test(g.scope) &&
                 g.state.length >= 30 && g.nonce.length >= 20 && g.code_challenge_method === 'S256' && g.code_challenge.length === 43 && !g.client_secret &&
                 /HttpOnly/.test(cookies(c.debut).join()) && /Secure/.test(cookies(c.debut).join()) && /Path=\/api\/acces\/google\/retour/.test(cookies(c.debut).join()),
            'vers Google : l\'ID, l\'adresse de retour en HTTPS (' + g.redirect_uri + '), « openid email », un état, un nonce, PKCE (S256), jamais le secret ; un cookie HttpOnly, Secure, seulement pour le retour');
        var td = G.demandes[G.demandes.length - 1];
        var cs = leCookie(c.retour, 'studio_session'), ml = await moi(cs);
        var setc = cookies(c.retour).join(' | ');
        verifier(c.retour.code === 302 && c.retour.entetes.location === '/cartes?carte=29' && cs && /Max-Age=2592000/.test(setc) && /Secure/.test(setc) && /studio_google=;/.test(setc) &&
                 td.client_secret === SECRET && td.code_verifier && ml.connecte && ml.nom === 'Léa' && ml.role === 'admin' && ml.via === 'google' && ml.porte === 'publique',
            'le retour : le Studio échange le code (avec le secret et le PKCE), Léa a sa session — 30 jours (« se souvenir »), Secure —, le cookie de Google est effacé, et elle revient sur la carte 29 ; /moi : « ' + ml.nom + ' · ' + ml.via + ' · ' + ml.porte + ' »');
        verifier((await req('GET', '/api/projet', { cookie: cs })).code === 200 && (await req('POST', '/api/acces/compte', { cookie: cs, corps: { nom: 'X', role: 'chef', mdp: '12345678' } })).code === 403,
            'entrée par Google, elle a les droits de son rôle (admin) : elle lit le projet, pas les comptes');
        var c12 = await chemin();
        verifier(c12.retour.entetes.location === '/' && !/Max-Age/.test(cookies(c12.retour).filter(function (x) { return /studio_session/.test(x); })[0] || 'Max-Age'),
            'sans « se souvenir » : une session de navigateur (sans Max-Age), et l\'accueil');

        titre('⑤ les contre-épreuves');
        var rejoue = await req('GET', c.url.pathname + c.url.search, { cookie: c.cookieG });
        function refuse(r, raison) { return r.code === 302 && new RegExp('^/connexion\\?google=' + raison).test(r.entetes.location || '') && !leCookie(r, 'studio_session'); }
        verifier(refuse(rejoue, 'perime'), 'le même retour rejoué (un état sert une fois) : refusé, pas de session');
        var autre = await chemin({ sansCookie: true });
        var vole = await chemin({ cookie: 'studio_google=' + 'A'.repeat(32) });
        verifier(refuse(autre.retour, 'navigateur') && refuse(vole.retour, 'navigateur'),
            'un autre navigateur (sans le cookie du début, ou un faux) : refusé — on ne peut pas faire entrer quelqu\'un avec son propre code');
        var invente = await req('GET', '/api/acces/google/retour?code=x&state=' + 'B'.repeat(32), { cookie: 'studio_google=' + 'B'.repeat(32) });
        G.annuler = true; var annule = await chemin(); G.annuler = false;
        verifier(refuse(invente, 'perime') && refuse(annule.retour, 'annule'), 'un état inventé : refusé ; annulé chez Google : « annule »');
        async function avec(changer, raison, texte) {
            changer(true); var r = await chemin(); changer(false);
            verifier(refuse(r.retour, raison), texte + ' : refusé (« ' + decodeURIComponent((/message=([^&]*)/.exec(r.retour.entetes.location || '') || [])[1] || '') + ' »)');
        }
        await avec(function (v) { G.aud = v ? '999-autre.apps.googleusercontent.com' : null; }, 'jeton', 'un jeton pour une autre application');
        await avec(function (v) { G.iss = v ? 'https://faux-google.example' : null; }, 'jeton', 'un jeton d\'un autre émetteur');
        await avec(function (v) { G.exp = v ? Math.floor(Date.now() / 1000) - 600 : null; }, 'jeton', 'un jeton périmé');
        await avec(function (v) { G.nonce = v ? 'un-autre-nonce' : null; }, 'jeton', 'un jeton au mauvais nonce');
        await avec(function (v) { G.verifie = !v; }, 'jeton', 'une adresse que Google ne garantit pas');
        await avec(function (v) { G.mauvaisPkce = v; }, 'google', 'un mauvais PKCE (Google refuse le code)');
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', actif: false });
        var ferme = await chemin();
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', actif: true });
        verifier(refuse(ferme.retour, 'ferme') && (await moi(cs)).connecte === false, 'un compte fermé : refusé, et ses sessions Google d\'avant aussi');

        titre('⑥ une adresse inconnue');
        G.email = 'tom@gmail.com'; G.nom = 'Tom';
        var inc = await chemin();
        var vus = (await cePC('GET', '/api/acces/google')).json.inconnus;
        verifier(refuse(inc.retour, 'inconnu') && /email=tom%40gmail.com/.test(inc.retour.entetes.location) && vus.some(function (u) { return u.email === 'tom@gmail.com' && u.nom === 'Tom'; }),
            'tom@gmail.com, relié à rien : pas de session, la connexion le lui dit, et le chef le voit dans « vus à la connexion Google »');
        await cePC('POST', '/api/acces/compte', { nom: 'Tom', role: 'joueur', google: 'tom@gmail.com' });
        var tom = await chemin({ requete: '?retour=/cartes' });
        verifier(tom.retour.entetes.location === '/jouer' && (await moi(leCookie(tom.retour, 'studio_session'))).role === 'joueur' &&
                 !(await cePC('GET', '/api/acces/google')).json.inconnus.some(function (u) { return u.email === 'tom@gmail.com'; }),
            'relié (un compte joueur à son nom) : il entre, et va au jeu (/jouer) ; il n\'est plus « inconnu »');
        G.email = 'lea@gmail.com'; G.nom = 'Léa Martin';

        titre('⑦ l\'adresse');
        var maison = await req('GET', '/api/acces/google/debut', { dehors: false, entetes: { Host: '192.168.1.20:' + port, 'X-Forwarded-For': '192.168.1.30' } });
        var piege = await req('GET', '/api/acces/google/debut', { entetes: { Host: 'studio.example.com' } });
        verifier(maison.code === 302 && /google=adresse/.test(maison.entetes.location) && !/\/auth/.test(maison.entetes.location) && piege.code === 403,
            'une adresse de la maison (http://192.168…) : Google ne l\'accepterait pas, « adresse » ; un nom piégé : refusé avant (403)');
        var prive = await chemin({ entetes: { Host: HOTE + ':8443' } });
        verifier(prive.google.redirect_uri === 'https://' + HOTE + ':8443/api/acces/google/retour' && leCookie(prive.retour, 'studio_session'),
            'la porte privée a sa propre adresse de retour (' + prive.google.redirect_uri + '), et elle marche');
        var local = await req('GET', '/api/acces/google/debut', { dehors: false, entetes: { Host: 'localhost:' + port } });
        verifier(versGoogle(local.entetes.location).redirect_uri === 'http://localhost:' + port + '/api/acces/google/retour' && !/Secure/.test(cookies(local).join()),
            'sur ce PC : http://localhost:' + port + '/… (Google l\'accepte en HTTP), sans « Secure »');
        var parMdp = leCookie(await req('POST', '/api/acces/connexion', { corps: { nom: 'Léa', mdp: 'motdepasse-Léa' } }), 'studio_session');
        var parG = leCookie((await chemin()).retour, 'studio_session');
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', google: '' });
        verifier((await moi(parG)).connecte === false && (await moi(parMdp)).connecte === true && refuse((await chemin()).retour, 'inconnu'),
            'délier son adresse ferme ses connexions par Google, pas celle par mot de passe ; ensuite, Google ne la fait plus entrer');
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', google: 'lea@gmail.com' });

        titre('⑧ la page, dans un vrai navigateur');
        var { chromium } = require('playwright');
        // le navigateur va au Studio par « son » adresse Tailscale (le nom est dirigé vers ce PC), en HTTP pour le banc
        navigateur = await chromium.launch({ args: ['--host-resolver-rules=MAP ' + HOTE + ' 127.0.0.1'] });
        var ctx = await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.9', 'X-Forwarded-Proto': 'http' } });
        var page = await ctx.newPage();
        await page.goto('http://' + HOTE + ':' + port + '/cartes?carte=29');
        await page.waitForSelector('#btnGoogle', { state: 'visible', timeout: 20000 });
        verifier(/\/connexion\?retour=/.test(page.url()), 'par l\'adresse Tailscale, /cartes mène à la connexion, et « Continuer avec Google » est là');
        await page.check('#souvenir');
        await page.click('#btnGoogle');
        await page.waitForURL(/\/cartes\?carte=29$/, { timeout: 20000 });
        await page.waitForFunction(function () { var b = document.querySelector('#badgeAcces .pilule'); return b && /Léa/.test(b.textContent); }, null, { timeout: 20000 });
        var ck = (await ctx.cookies()).filter(function (x) { return x.name === 'studio_session'; })[0];
        verifier(ck && ck.httpOnly && ck.expires > Date.now() / 1000 + 29 * 86400, 'un clic : le faux Google, puis Léa sur la carte 29, son badge (« ' + (await page.textContent('#badgeAcces .pilule')).trim() + ' »), gardée 30 jours');
        G.email = 'inconnu@gmail.com';
        var p2 = await (await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.9', 'X-Forwarded-Proto': 'http' } })).newPage();
        await p2.goto('http://' + HOTE + ':' + port + '/connexion');
        await p2.waitForSelector('#btnGoogle', { state: 'visible', timeout: 20000 });
        await p2.click('#btnGoogle');
        await p2.waitForFunction(function () { var m = document.getElementById('messageGoogle'); return m && m.offsetParent && /inconnu@gmail\.com/.test(m.textContent); }, null, { timeout: 20000 });
        verifier(true, 'une adresse inconnue : de retour à la connexion, qui dit « ' + (await p2.textContent('#messageGoogle')).trim().slice(0, 90) + '… »');
        G.email = 'lea@gmail.com';
        var p3 = await (await navigateur.newContext()).newPage();   // ce PC
        await p3.goto('http://localhost:' + port + '/comptes');
        await p3.waitForFunction(function () { return /Réglée/.test(document.getElementById('googleEtat').textContent) && document.querySelectorAll('#googleUris .uri').length >= 1 && /inconnu@gmail\.com/.test(document.getElementById('inconnus').textContent); }, null, { timeout: 20000 });
        var uris = await p3.$$eval('#googleUris .uri span', function (l) { return l.map(function (x) { return x.textContent; }); });
        var boutonsG = await p3.$$eval('#comptes button', function (l) { return l.filter(function (b) { return b.textContent === 'G'; }).length; });
        verifier(uris.indexOf('http://localhost:' + port + '/api/acces/google/retour') >= 0 && boutonsG >= 4 && /lea@gmail\.com/.test(await p3.textContent('#comptes')),
            'ce PC, la page des comptes : « Réglée », les adresses de retour à copier (' + uris.join(', ') + '), un bouton G par compte, l\'adresse de Léa, et l\'inconnu à relier');
        var pasDeBouton = await (await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '192.168.1.30' } })).newPage();
        await pasDeBouton.goto('http://127.0.0.1:' + port + '/connexion');
        await pasDeBouton.waitForFunction(function () { return document.readyState === 'complete'; });
        await pasDeBouton.waitForTimeout(800);
        verifier(!(await pasDeBouton.isVisible('#btnGoogle')), 'par une adresse de la maison (une IP), le bouton Google n\'est pas proposé (Google ne l\'accepterait pas)');

        titre('⑨ la connexion directe');
        G.email = 'lea@gmail.com'; G.exigeClic = false; G.annuler = false;
        var d1 = await chemin();
        var vu1 = cookies(d1.retour).filter(function (x) { return /^studio_google_vu=1/.test(x); })[0] || '';
        verifier(/Max-Age=31536000/.test(vu1) && !/HttpOnly/.test(vu1) && /Path=\//.test(vu1), 'entrée par Google : le navigateur garde « déjà venu » (un an, lisible par la page, rien de secret)', vu1);
        var d2 = await chemin({ requete: '?silencieux=1' });
        verifier(d2.google.prompt === 'none' && !!leCookie(d2.retour, 'studio_session') && d1.google.prompt === 'select_account', 'en silence : prompt=none, et elle rentre sans un clic (le bouton, lui, demande le compte)');
        G.exigeClic = true;
        var d3 = await chemin({ requete: '?silencieux=1' });
        verifier(/^\/connexion\?google=cliquer/.test(d3.retour.entetes.location) && !leCookie(d3.retour, 'studio_session') && !cookies(d3.retour).some(function (x) { return /^studio_google_vu=;/.test(x); }),
            'Google veut un clic : de retour à la connexion (« cliquer »), pas de session, « déjà venu » gardé', d3.retour.entetes.location);
        G.exigeClic = false; G.annuler = true;
        var d4 = await chemin();
        G.annuler = false;
        var dec = await req('POST', '/api/acces/deconnexion', { cookie: leCookie(d2.retour, 'studio_session') });
        verifier(cookies(d4.retour).some(function (x) { return /^studio_google_vu=;.*Max-Age=0/.test(x); }) && cookies(dec).some(function (x) { return /^studio_google_vu=;.*Max-Age=0/.test(x); }),
            'annulé à la main, ou se déconnecter : « déjà venu » est retiré (la page n\'y repart plus toute seule)');
        function contexte() { return navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.9', 'X-Forwarded-Proto': 'http' } }); }
        var cx4 = await contexte(); await cx4.addCookies([{ name: 'studio_google_vu', value: '1', url: 'http://' + HOTE + ':' + port }]);
        var q4 = await cx4.newPage(); G.derniere = null;
        await q4.goto('http://' + HOTE + ':' + port + '/cartes?carte=29');
        await q4.waitForURL(/\/cartes\?carte=29$/, { timeout: 30000 });
        await q4.waitForFunction(function () { var b = document.querySelector('#badgeAcces .pilule'); return b && /Léa/.test(b.textContent); }, null, { timeout: 20000 });
        verifier(G.derniere && G.derniere.prompt === 'none', 'la page : un navigateur déjà venu arrive sur la carte 29, entré, sans un clic (prompt=none)');
        await cx4.close(); await ctx.close(); await p2.context().close(); await p3.context().close(); await pasDeBouton.context().close();   // le PC sans carte graphique : une fenêtre à la fois
        G.exigeClic = true;
        var cx5 = await contexte(); await cx5.addCookies([{ name: 'studio_google_vu', value: '1', url: 'http://' + HOTE + ':' + port }]);
        var q5 = await cx5.newPage(), vues = 0; q5.on('framenavigated', function (fr) { if (fr === q5.mainFrame()) vues++; });
        await q5.goto('http://' + HOTE + ':' + port + '/connexion');
        await q5.waitForURL(/google=cliquer/, { timeout: 30000 });
        await q5.waitForTimeout(2500);
        verifier(/google=cliquer/.test(q5.url()) && await q5.isVisible('#btnGoogle') && !(await q5.isVisible('#messageGoogle')) && vues <= 4, 'Google veut un clic : la page reste, le bouton est là, sans message d\'erreur, pas de boucle (' + vues + ' pages)');
        G.exigeClic = false; await cx5.close();
        var q6 = await (await contexte()).newPage(); G.derniere = null;
        await q6.goto('http://' + HOTE + ':' + port + '/connexion');
        await q6.waitForSelector('#btnGoogle', { state: 'visible', timeout: 20000 }); await q6.waitForTimeout(1500);
        verifier(!G.derniere && /\/connexion$/.test(q6.url()), 'contre-épreuve : sans « déjà venu », la page ne part pas chez Google');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        try { srv.S.serveurPrive.close(); } catch (e) {}
        faux.close();
        verifier(hache(copie.vrai('studio', 'comptes.json')) === vraiComptes && hache(copie.vrai('studio', 'google.json')) === vraiGoogle,
            'le vrai projet : intact (ni comptes.json ni google.json touchés)');
        copie.nettoyer(); try { fs.rmSync(SECRETS, { recursive: true, force: true }); } catch (e) {}
        T.fin();
    }
})();
