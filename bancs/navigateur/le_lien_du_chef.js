/*
 * LE LIEN DU CHEF (studio/acces.js, studio/pages/entrer.html, 2026-12-25)
 * ---------------------------------------------------------------------------
 * JOKO : « un lien exclusif pour me connecter sans mot de passe, juste moi ».
 * Sur une copie, les comptes et les sessions dans un dossier à part ;
 * « l'extérieur » = l'adresse ts.net et X-Forwarded-For.
 *   ① pas de compte chef : pas de lien ;
 *   ② qui peut le créer : le chef ; un admin, l'extérieur sans connexion : non ;
 *   ③ créé : un secret de 43 caractères, gardé en empreinte seulement ;
 *   ④ entrer de l'extérieur : en chef, 30 jours, « via lien », compté ;
 *   ⑤ les refus : un faux secret, vide ; cinq essais faux → l'attente, même
 *     avec le bon ;
 *   ⑥ il resert ;
 *   ⑦ un nouveau lien : l'ancien ne marche plus, ses connexions fermées, celle
 *     par mot de passe gardée ;
 *   ⑧ plus chef, ou fermé : il n'entre plus ; redevenu chef : il remarche ;
 *   ⑨ coupé : il n'entre plus, ses connexions fermées ;
 *   ⑩ la page /entrer, dans un vrai navigateur : entré, le secret jamais dans
 *     une adresse demandée au serveur ni dans la barre ; un lien faux : le message ;
 *   ⑪ la page des comptes : « Créer mon lien » montre les liens, et celui de
 *     la porte publique fait entrer ;
 *   le vrai projet intact (comptes.json).
 *
 *   node bancs/navigateur/le_lien_du_chef.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_lien', ouvrir: ['js', 'studio'], copier: ['js/plugins.js'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json', 'studio/google.json'] });
var SECRETS = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_lien_'));
process.env.STUDIO_COMPTES = path.join(SECRETS, 'comptes.json');
process.env.STUDIO_SESSIONS = path.join(SECRETS, 'sessions.json');
process.env.STUDIO_GOOGLE = path.join(SECRETS, 'google.json');
process.env.STUDIO_TAILSCALE = path.join(SECRETS, 'pas_de_tailscale.exe');
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }

var HOTE = 'studio-joko.tail1234.ts.net';
var DEHORS = { Host: HOTE, 'X-Forwarded-For': '100.64.0.7', 'X-Forwarded-Proto': 'https', 'X-Forwarded-Host': HOTE };
var port;
function req(methode, chemin, o) {
    o = o || {};
    return new Promise(function (ok, ko) {
        var d = o.corps === undefined ? null : Buffer.from(JSON.stringify(o.corps));
        var h = Object.assign({}, o.dehors === false ? {} : DEHORS, o.entetes || {});
        if (o.cookie) h.Cookie = o.cookie;
        if (d) { h['Content-Type'] = 'application/json'; h['Content-Length'] = d.length; }
        var r = http.request({ host: '127.0.0.1', port: port, path: chemin, method: methode, agent: false, headers: h }, function (res) {
            var b = []; res.on('data', function (c) { b.push(c); }); res.on('end', function () {
                var t = Buffer.concat(b).toString('utf8'), j = null; try { j = JSON.parse(t); } catch (e) {}
                ok({ code: res.statusCode, json: j, texte: t, entetes: res.headers });
            });
        });
        r.on('error', ko); if (d) r.write(d); r.end();
    });
}
function cePC(m, c, corps) { return req(m, c, { dehors: false, corps: corps }); }
function session(r) { var c = (r.entetes['set-cookie'] || []).join(' | '); var m = /studio_session=([a-f0-9]{64})/.exec(c); return m ? 'studio_session=' + m[1] : null; }
async function entrer(secret, entetes) { var r = await req('POST', '/api/acces/lien', { corps: { secret: secret }, entetes: entetes }); return { r: r, cookie: session(r) }; }
async function moi(cookie) { return (await req('GET', '/api/acces/moi', { cookie: cookie })).json; }

(async function () {
    var srv = null, navigateur = null;
    var vraiComptes = hache(copie.vrai('studio', 'comptes.json'));
    try {
        srv = await copie.serveur(); port = srv.port;
        var acces = require(path.join(copie.vrai('studio'), 'acces.js'));

        titre('① pas de compte chef');
        var n0 = await cePC('POST', '/api/acces/lien/nouveau', {});
        verifier(n0.code === 409 && /compte chef/.test(n0.json.erreur) && !(await cePC('GET', '/api/acces/lien/etat')).json.actif, 'pas de lien sans compte chef (le lien entre dans un compte)', n0.json);

        titre('② qui peut le créer');
        await cePC('POST', '/api/acces/compte', { nom: 'JOKO', role: 'chef', mdp: 'motdepasse-JOKO' });
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', role: 'admin', mdp: 'motdepasse-Lea' });
        var lea = session(await req('POST', '/api/acces/connexion', { corps: { nom: 'Léa', mdp: 'motdepasse-Lea' } }));
        var a1 = await req('POST', '/api/acces/lien/nouveau', { cookie: lea, corps: {} }), a2 = await req('GET', '/api/acces/lien/etat', { cookie: lea });
        var a3 = await req('POST', '/api/acces/lien/nouveau', { corps: {} });
        verifier(a1.code === 403 && a2.code === 403 && a3.code === 401, 'un admin ne crée ni ne voit le lien ; l\'extérieur sans connexion non plus', [a1.code, a2.code, a3.code]);
        var a4 = await cePC('POST', '/api/acces/lien/nouveau', { nom: 'Léa' });
        verifier(a4.code === 409, 'contre-épreuve : un lien pour un compte qui n\'est pas chef est refusé', a4.json);

        titre('③ créé');
        var l1 = await cePC('POST', '/api/acces/lien/nouveau', {});
        var s1 = l1.json.secret, fichier = fs.readFileSync(process.env.STUDIO_COMPTES, 'utf8');
        verifier(l1.code === 200 && l1.json.nom === 'JOKO' && /^[A-Za-z0-9_-]{43}$/.test(s1) && fichier.indexOf(s1) < 0 && /lienEmpreinte/.test(fichier),
            'le lien de JOKO : un secret de 43 caractères, jamais écrit dans comptes.json (son empreinte seulement)');
        verifier((await cePC('GET', '/api/acces/lien/etat')).texte.indexOf(s1) < 0, 'l\'état du lien ne redonne jamais le secret');

        titre('④ entrer de l\'extérieur');
        var e1 = await entrer(s1), m1 = await moi(e1.cookie);
        var ck = (e1.r.entetes['set-cookie'] || []).join(' ');
        verifier(e1.r.code === 200 && m1.connecte && m1.nom === 'JOKO' && m1.role === 'chef' && m1.via === 'lien' && /Max-Age=2592000/.test(ck) && /HttpOnly/.test(ck) && /Secure/.test(ck),
            'entré : JOKO, chef, « via lien », 30 jours, HttpOnly, Secure', m1);
        var et1 = (await cePC('GET', '/api/acces/lien/etat')).json;
        verifier(et1.actif && et1.fois === 1 && et1.vu, 'compté : servi 1 fois, la date', et1);

        titre('⑤ les refus');
        var f1 = await entrer(s1.slice(0, -1) + (s1.slice(-1) === 'A' ? 'B' : 'A')), f2 = await entrer(''), f3 = await entrer('../../x');
        verifier(f1.r.code === 401 && f2.r.code === 401 && f3.r.code === 401 && !f1.cookie && !f2.cookie, 'un secret à une lettre près, vide, qui n\'en est pas un : refusés, aucune session');
        var autre = { Host: HOTE, 'X-Forwarded-For': '100.64.0.66', 'X-Forwarded-Proto': 'https', 'X-Forwarded-Host': HOTE };
        for (var i = 0; i < 5; i++) await entrer('x'.repeat(43), autre);
        var f4 = await entrer(s1, autre);
        verifier(f4.r.code === 429 && !f4.cookie, 'cinq essais faux d\'une adresse : elle attend une minute, même avec le bon lien', f4.r.json);
        var f5 = await entrer(s1);
        verifier(f5.r.code === 200, 'contre-épreuve : une autre adresse n\'attend pas');
        delete acces._echecsLien['100.64.0.66'];

        titre('⑥ il resert');
        var e2 = await entrer(s1);
        verifier(e2.r.code === 200 && (await moi(e2.cookie)).nom === 'JOKO' && (await cePC('GET', '/api/acces/lien/etat')).json.fois === 3, 'le même lien resert (un favori sur le téléphone)');

        titre('⑦ un nouveau lien');
        var mdpJ = session(await req('POST', '/api/acces/connexion', { corps: { nom: 'JOKO', mdp: 'motdepasse-JOKO' } }));
        var l2 = await cePC('POST', '/api/acces/lien/nouveau', {}), s2 = l2.json.secret;
        var v1 = await entrer(s1), v2 = await entrer(s2);
        verifier(s2 !== s1 && v1.r.code === 401 && v2.r.code === 200 && !(await moi(e1.cookie)).connecte && !(await moi(e2.cookie)).connecte && (await moi(mdpJ)).connecte,
            'l\'ancien ne marche plus et ses connexions sont fermées ; le nouveau entre ; la connexion par mot de passe reste');

        titre('⑧ plus chef, ou fermé');
        await cePC('POST', '/api/acces/compte', { nom: 'Bis', role: 'chef', mdp: 'motdepasse-Bis' });
        await cePC('POST', '/api/acces/compte', { nom: 'JOKO', role: 'admin' });
        var p1 = await entrer(s2), mp1 = await moi(v2.cookie), etp = (await cePC('GET', '/api/acces/lien/etat')).json;
        verifier(p1.r.code === 401 && mp1.role === 'admin' && !etp.actif && etp.nom === 'JOKO', 'JOKO passé admin : le lien n\'entre plus (sa session suit son rôle : admin), l\'état le dit', [p1.r.json, mp1.role, etp]);
        await cePC('POST', '/api/acces/compte', { nom: 'JOKO', role: 'chef' });
        verifier((await entrer(s2)).r.code === 200, 'redevenu chef : le lien remarche');
        await cePC('POST', '/api/acces/compte', { nom: 'JOKO', actif: false });
        verifier((await entrer(s2)).r.code === 401, 'compte fermé : le lien n\'entre plus');
        await cePC('POST', '/api/acces/compte', { nom: 'JOKO', actif: true });

        titre('⑨ coupé');
        var e3 = await entrer(s2), c1 = await cePC('POST', '/api/acces/lien/couper', {});
        verifier(c1.json.coupe && (await entrer(s2)).r.code === 401 && !(await moi(e3.cookie)).connecte && !(await cePC('GET', '/api/acces/lien/etat')).json.nom,
            'coupé : il n\'entre plus, sa connexion est fermée, plus de lien');

        titre('⑩ la page /entrer');
        var deux = await cePC('POST', '/api/acces/lien/nouveau', {}), mdpJ2 = session(await req('POST', '/api/acces/connexion', { corps: { nom: 'JOKO', mdp: 'motdepasse-JOKO' } })), parJ = await req('POST', '/api/acces/lien/nouveau', { cookie: mdpJ2, corps: {} });
        verifier(deux.code === 409 && /plusieurs/.test(deux.json.erreur) && parJ.code === 200 && parJ.json.nom === 'JOKO', 'deux comptes chef : depuis « Ce PC », il demande lequel ; connecté avec le compte de JOKO, le lien est pour JOKO', [deux.json, parJ.json && parJ.json.nom]);
        var s3 = parJ.json.secret;
        var { chromium } = require('playwright');
        navigateur = await chromium.launch({ args: ['--host-resolver-rules=MAP ' + HOTE + ' 127.0.0.1'] });
        var ctx = await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.9', 'X-Forwarded-Proto': 'http' } });
        var page = await ctx.newPage(), demandees = [], erreurs = [];
        page.on('request', function (r) { demandees.push(r.url()); }); page.on('pageerror', function (e) { erreurs.push(e.message); });
        await page.goto('http://' + HOTE + ':' + port + '/entrer#' + s3);
        try { await page.waitForURL(function (u) { return new URL(u).pathname === '/'; }, { timeout: 30000, waitUntil: 'commit' }); } catch (e) { throw new Error('la page dit : ' + (await page.textContent('#message').catch(function () { return '?'; })) + ' · ' + page.url() + ' · ' + erreurs.join(' / ')); }
        var mp = await page.evaluate(function () { return fetch('/api/acces/moi').then(function (r) { return r.json(); }); });
        var hist = await page.evaluate(function () { return history.length; });
        verifier(mp.nom === 'JOKO' && mp.role === 'chef' && mp.via === 'lien', 'le lien ouvert : JOKO entre, en chef, sur l\'accueil', mp);
        verifier(!demandees.some(function (u) { return u.indexOf(s3) >= 0; }) && page.url().indexOf(s3) < 0, 'le secret n\'est dans aucune adresse demandée au serveur (' + demandees.length + ' demandes), ni dans la barre');
        await ctx.close();
        var ctx2 = await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.10', 'X-Forwarded-Proto': 'http' } }), p2 = await ctx2.newPage();
        await p2.goto('http://' + HOTE + ':' + port + '/entrer#' + 'z'.repeat(43));
        await p2.waitForFunction(function () { return /ne marche pas/.test(document.getElementById('message').textContent); }, null, { timeout: 20000 });
        verifier(await p2.isVisible('#autre') && !(await p2.evaluate(function () { return fetch('/api/acces/moi').then(function (r) { return r.json(); }); })).connecte, 'un lien faux : le message, « Se connecter autrement », pas entré');
        await ctx2.close();

        titre('⑪ la page des comptes');
        var ctx3 = await navigateur.newContext(), p3 = await ctx3.newPage();   // ce PC
        p3.on('dialog', function (d) { d.accept(); }); p3.on('pageerror', function (e) { erreurs.push(e.message); });
        await p3.goto('http://localhost:' + port + '/comptes');
        await p3.waitForFunction(function () { return /un lien pour JOKO/.test(document.getElementById('lienEtat').textContent); }, null, { timeout: 20000 });
        await p3.evaluate(function () { ETAT = { publique: { adresse: 'https://studio-joko.tail1234.ts.net/', ouverte: true } }; });
        await p3.evaluate(function () { window.prompt = function () { return 'JOKO'; }; });   // deux chefs : la page demande lequel
        await p3.click('#btnLien');
        await p3.waitForFunction(function () { return document.querySelectorAll('#lienListe .cle').length >= 2; }, null, { timeout: 20000 });
        var liens = await p3.$$eval('#lienListe .cle', function (l) { return l.map(function (x) { return x.textContent; }); });
        var pub = liens.filter(function (u) { return u.indexOf('https://' + HOTE + '/entrer#') === 0; })[0];
        verifier(pub && liens.some(function (u) { return u.indexOf('http://localhost:' + port + '/entrer#') === 0; }), '« Créer mon lien » : le lien de la porte publique et celui de ce PC', liens);
        var s4 = pub.split('#')[1];
        verifier((await entrer(s3)).r.code === 401 && (await entrer(s4)).r.code === 200, 'le lien montré par la page fait entrer ; celui d\'avant ne marche plus');
        await ctx3.close();
        verifier(!erreurs.length, 'aucune erreur dans les pages', erreurs);
    } catch (e) { verifier(false, 'le banc a planté', e && e.stack || String(e)); }
    finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        try { srv.S.serveurPrive.close(); } catch (e) {}
        titre('le vrai projet');
        verifier(hache(copie.vrai('studio', 'comptes.json')) === vraiComptes, 'intact : comptes.json pas touché');
        copie.nettoyer(); try { fs.rmSync(SECRETS, { recursive: true, force: true }); } catch (e) {}
        console.log('\n' + '='.repeat(70) + '\n  ' + T.ok + ' contrôles passés · ' + T.ko + ' échec(s)\n' + '='.repeat(70));
        T.echecs.forEach(function (x) { console.log('  ' + x); });
        process.exit(T.ko ? 1 : 0);
    }
})();
