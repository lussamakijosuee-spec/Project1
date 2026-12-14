/*
 * LE STUDIO SUR LE RÉSEAU, AVEC LE CODE (STUDIO_RESEAU.bat), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11 : « Je peux pas l'ouvrir en dehors de mon pc principale »,
 * puis « Oui fais le lanceur réseau avec le code ». Le vrai serveur, lancé
 * comme le fait STUDIO_RESEAU.bat (un port à lui, le code dans un fichier à part) :
 *
 *   ① ton PC entre sans code ; un autre appareil (l'adresse réseau de la machine)
 *     est envoyé vers /code, l'API lui répond 401 et ne dit rien du projet
 *   ② un code faux : refusé ; le bon (tapé en minuscules, sans tiret) : un cookie
 *     HttpOnly SameSite=Strict, puis l'accueil et l'API répondent
 *   ③ un cookie inventé ne passe pas ; « nouveau » : un autre code, l'ancien
 *     cookie ne passe plus
 *   ④ cinq codes faux : il attend, même avec le bon code
 *   ⑤ un nom d'hôte piégé (« DNS rebinding ») refusé, même depuis ton PC
 *   ⑥ contre-épreuve : STUDIO.bat (sans le réseau) ne répond pas à un autre
 *     appareil ; et ton PC y entre comme avant
 *   ⑦ studio/reseau.json est ignoré par git
 *
 *   node bancs/navigateur/le_studio_en_reseau.js
 */
'use strict';
var http = require('http'), path = require('path'), fs = require('fs'), os = require('os');
var spawn = require('child_process').spawn, execFileSync = require('child_process').execFileSync;

var RACINE = path.resolve(__dirname, '..', '..');
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'reseau-'));
var FICHIER = path.join(TMP, 'reseau.json');
var ok = 0, ko = 0;
function verifier(nom, cond, info) { if (cond) { ok++; console.log('  ✔ ' + nom); } else { ko++; console.log('  ✘ ' + nom + (info ? '  — ' + info : '')); } }

var IP = require(path.join(RACINE, 'studio', 'reseau.js')).adresses()[0];

function lancer(port, reseau, args) {
    var env = Object.assign({}, process.env, { STUDIO_PORT: String(port), STUDIO_RESEAU_FICHIER: FICHIER, STUDIO_SAUVEGARDES: path.join(TMP, 'sv'),
        // les comptes du portier (studio/acces.js) : aucun ici, comme avant — jamais ceux du vrai projet
        STUDIO_COMPTES: path.join(TMP, 'comptes.json'), STUDIO_SESSIONS: path.join(TMP, 'sessions.json') });
    if (reseau) env.STUDIO_RESEAU = '1'; else delete env.STUDIO_RESEAU;
    var p = spawn(process.execPath, [path.join(RACINE, 'studio', 'serveur.js')].concat(args || []), { env: env, stdio: ['ignore', 'pipe', 'pipe'] });
    p.sortie = '';
    p.stdout.on('data', function (d) { p.sortie += d; });
    p.stderr.on('data', function (d) { p.sortie += d; });
    return new Promise(function (r, j) {
        var t = setInterval(function () { if (/Laisse cette fenêtre/.test(p.sortie)) { clearInterval(t); r(p); } }, 50);
        setTimeout(function () { clearInterval(t); j(new Error('le serveur ne démarre pas : ' + p.sortie)); }, 20000);
    });
}
function arreter(p) { return new Promise(function (r) { p.on('exit', r); p.kill(); }); }

function demander(hote, port, chemin, o) {
    o = o || {};
    return new Promise(function (r) {
        var q = http.request({ host: hote, port: port, path: chemin, method: o.methode || 'GET', headers: o.entetes || {}, timeout: 5000 }, function (res) {
            var d = ''; res.on('data', function (c) { d += c; }); res.on('end', function () { r({ code: res.statusCode, entetes: res.headers, corps: d }); });
        });
        q.on('error', function (e) { r({ code: 0, erreur: e.code }); });
        q.on('timeout', function () { q.destroy(); });
        if (o.corps) q.write(o.corps);
        q.end();
    });
}
function poster(port, code, cookie) {
    var corps = 'code=' + encodeURIComponent(code) + '&vers=%2Fboss';
    return demander(IP, port, '/code', { methode: 'POST', corps: corps, entetes: Object.assign({ 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(corps) }, cookie ? { Cookie: cookie } : {}) });
}

(async function () {
    console.log('Le Studio sur le réseau');
    if (!IP) { console.log('  ✘ aucune adresse réseau sur cette machine : le banc ne peut pas jouer un autre appareil'); process.exit(1); }
    var port = 20000 + Math.floor(Math.random() * 20000);
    var s = await lancer(port, true);
    var code = JSON.parse(fs.readFileSync(FICHIER, 'utf8')).code;

    console.log('① qui entre');
    verifier('la fenêtre montre l\'adresse réseau et le code', s.sortie.indexOf('http://' + IP + ':' + port + '/') >= 0 && s.sortie.indexOf(code) >= 0);
    var a = await demander('127.0.0.1', port, '/');
    verifier('ton PC : l\'accueil, sans code', a.code === 200 && /Studio/.test(a.corps), a.code);
    a = await demander('127.0.0.1', port, '/api/projet');
    verifier('ton PC : l\'API répond', a.code === 200, a.code);
    a = await demander(IP, port, '/boss');
    verifier('un autre appareil : renvoyé vers /code', a.code === 302 && a.entetes.location === '/code?vers=%2Fboss', a.code + ' ' + a.entetes.location);
    a = await demander(IP, port, '/api/projet');
    verifier('un autre appareil : l\'API répond 401, rien du projet', a.code === 401 && !/acteurs|cartes/.test(a.corps), a.code);
    a = await demander(IP, port, '/jeu/data/System.json');
    verifier('un autre appareil : les fichiers du jeu non plus', a.code === 302, a.code);
    a = await demander(IP, port, '/code');
    verifier('la page du code', a.code === 200 && /Tape le code/.test(a.corps));

    console.log('② le code');
    a = await poster(port, 'AAAA-AAAA');
    verifier('un code faux : refusé, pas de cookie', a.code === 403 && !a.entetes['set-cookie'] && /pas le bon code/.test(a.corps), a.code);
    a = await poster(port, code.toLowerCase().replace('-', ''));
    var cookie = (a.entetes['set-cookie'] || [''])[0];
    verifier('le bon code (minuscules, sans tiret) : un cookie, puis la page demandée', a.code === 303 && a.entetes.location === '/boss' && /^studio=[a-f0-9]{64};/.test(cookie), a.code);
    verifier('le cookie : HttpOnly, SameSite=Strict, 30 jours', /HttpOnly/.test(cookie) && /SameSite=Strict/.test(cookie) && /Max-Age=2592000/.test(cookie));
    cookie = cookie.split(';')[0];
    a = await demander(IP, port, '/', { entetes: { Cookie: cookie } });
    verifier('avec le cookie : l\'accueil', a.code === 200 && /Studio/.test(a.corps), a.code);
    a = await demander(IP, port, '/api/projet', { entetes: { Cookie: cookie } });
    verifier('avec le cookie : l\'API', a.code === 200, a.code);

    console.log('③ un faux cookie, un nouveau code');
    a = await demander(IP, port, '/api/projet', { entetes: { Cookie: 'studio=' + 'a'.repeat(64) } });
    verifier('un cookie inventé : 401', a.code === 401, a.code);
    await arreter(s);
    s = await lancer(port, true, ['nouveau']);
    var code2 = JSON.parse(fs.readFileSync(FICHIER, 'utf8')).code;
    verifier('« nouveau » : un autre code', code2 !== code && s.sortie.indexOf(code2) >= 0);
    a = await demander(IP, port, '/api/projet', { entetes: { Cookie: cookie } });
    verifier('l\'ancien cookie ne passe plus', a.code === 401, a.code);
    await arreter(s);
    s = await lancer(port, true);
    verifier('relancé sans « nouveau » : le même code', JSON.parse(fs.readFileSync(FICHIER, 'utf8')).code === code2 && s.sortie.indexOf(code2) >= 0);

    console.log('④ trop d\'essais');
    for (var i = 0; i < 5; i++) a = await poster(port, 'BBBB-BBB' + i);
    verifier('le 5e code faux : attendre dix minutes', a.code === 403 && /dix minutes/.test(a.corps), a.code);
    a = await poster(port, code2);
    verifier('puis même le bon code attend', a.code === 429 && !a.entetes['set-cookie'], a.code);

    console.log('⑤ le nom d\'hôte');
    a = await demander('127.0.0.1', port, '/api/projet', { entetes: { Host: 'site-piege.example:' + port } });
    verifier('un nom piégé, depuis ton PC : 403', a.code === 403, a.code);
    a = await demander('127.0.0.1', port, '/', { entetes: { Host: 'localhost:' + port } });
    verifier('localhost : accepté', a.code === 200, a.code);
    a = await demander('127.0.0.1', port, '/', { entetes: { Host: 'mon-pc.tail1234.ts.net:' + port } });
    // le nom passe ; mais par ton PC, une adresse …ts.net, c'est Tailscale Funnel qui relaie : depuis le portier
    // (studio/acces.js, 2026-12-14), ce n'est plus « ton PC » — sans compte, rien n'entre
    verifier('un nom Tailscale : le nom est accepté, et le portier demande un compte (Funnel n\'est pas ton PC)',
        a.code === 403 && a.corps.indexOf('Adresse refusée') < 0 && /pas encore partagé/.test(a.corps), a.code + ' ' + a.corps.slice(0, 80));
    a = await demander(IP, port, '/code?vers=' + encodeURIComponent('//site-piege.example/'));
    verifier('« vers » ne mène jamais hors du Studio', a.code === 200 && a.corps.indexOf('//site-piege') < 0);

    await arreter(s);
    s = await lancer(port, true);   // relancé : les essais faux sont oubliés

    console.log('⑥ dans un vrai navigateur de téléphone');
    var pw = require('playwright'), nav = await pw.chromium.launch();
    var ctx = await nav.newContext(pw.devices['iPhone 13']), pg = await ctx.newPage();
    await pg.goto('http://' + IP + ':' + port + '/boss');
    verifier('il arrive sur la page du code', /\/code/.test(pg.url()) && await pg.isVisible('input[name=code]'));
    await pg.fill('input[name=code]', code2.toLowerCase());
    await Promise.all([pg.waitForNavigation(), pg.click('button')]);
    verifier('le code tapé : il est sur l\'atelier de boss', /\/boss$/.test(pg.url()), pg.url());
    var liste = await pg.waitForFunction(function () { return document.body.innerText.indexOf('Ardélia') >= 0 || document.body.innerText.indexOf('ordo') >= 0; }, null, { timeout: 30000 }).then(function () { return true; }, function () { return false; });
    verifier('la page charge ses données (l\'API passe avec le cookie)', liste);
    await pg.goto('http://' + IP + ':' + port + '/');
    verifier('l\'accueil, sans retaper le code', /\/$/.test(pg.url()) && /Studio/.test(await pg.title() + await pg.textContent('body')));
    await nav.close();
    await arreter(s);

    console.log('⑦ contre-épreuve : STUDIO.bat, sans le réseau');
    s = await lancer(port, false);
    a = await demander(IP, port, '/');
    verifier('un autre appareil : pas de réponse du tout', a.code === 0, a.code + ' ' + a.erreur);
    a = await demander('127.0.0.1', port, '/api/projet');
    verifier('ton PC : comme avant, sans code', a.code === 200, a.code);
    a = await demander('127.0.0.1', port, '/api/reseau');
    verifier('il dit qu\'il n\'est pas en réseau (STUDIO_RESEAU.bat le lit)', a.code === 200 && JSON.parse(a.corps).reseau === false);
    verifier('la fenêtre ne montre aucun code', s.sortie.indexOf(code2) < 0 && !/CODE/.test(s.sortie));
    await arreter(s);

    console.log('⑨ avec les comptes du portier (studio/acces.js, 2026-12-14)');
    s = await lancer(port, true);
    var jsonCe = { 'Content-Type': 'application/json' };
    a = await demander('localhost', port, '/api/acces/compte', { methode: 'POST', entetes: jsonCe, corps: JSON.stringify({ nom: 'Léa', role: 'admin', mdp: 'motdepasse-Léa' }) });
    verifier('ton PC crée un compte (Léa, admin)', a.code === 200, a.code + ' ' + a.corps);
    a = await demander(IP, port, '/boss', { entetes: { Accept: 'text/html' } });
    verifier('un appareil sans rien : vers la connexion des comptes (il y a des comptes)', a.code === 302 && /^\/connexion\?retour=/.test(a.entetes.location), a.code + ' ' + a.entetes.location);
    a = await demander(IP, port, '/code');
    verifier('la page du code reste là (/code)', a.code === 200 && /name="code"/.test(a.corps), a.code);
    var codeActuel = JSON.parse(fs.readFileSync(FICHIER, 'utf8')).code, corpsCode = 'code=' + encodeURIComponent(codeActuel) + '&vers=%2F';
    a = await demander(IP, port, '/code', { methode: 'POST', corps: corpsCode, entetes: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(corpsCode) } });
    var cCode = ((a.entetes['set-cookie'] || [])[0] || '').split(';')[0];
    a = await demander(IP, port, '/api/acces/moi', { entetes: { Cookie: cCode } });
    var moiCode = JSON.parse(a.corps || '{}');
    verifier('le code tapé : l\'appareil de la maison entre en chef, comme avant', moiCode.connecte && moiCode.role === 'chef' && moiCode.nom === 'Appareil de la maison' && (await demander(IP, port, '/api/projet', { entetes: { Cookie: cCode } })).code === 200, a.corps);
    var corpsLea = JSON.stringify({ nom: 'Léa', mdp: 'motdepasse-Léa' });
    a = await demander(IP, port, '/api/acces/connexion', { methode: 'POST', corps: corpsLea, entetes: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(corpsLea) } });
    var cLea = ((a.entetes['set-cookie'] || [])[0] || '').split(';')[0];
    var moiLea = JSON.parse((await demander(IP, port, '/api/acces/moi', { entetes: { Cookie: cLea } })).corps || '{}');
    verifier('Léa entre avec son compte, en admin ; la connexion propose aussi le code', a.code === 200 && moiLea.nom === 'Léa' && moiLea.role === 'admin' && moiLea.reseau === true, a.code + ' ' + JSON.stringify(moiLea));
    a = await demander(IP, port, '/api/publier/enligne', { methode: 'POST', corps: '{}', entetes: { Cookie: cLea, 'Content-Type': 'application/json' } });
    verifier('Léa (admin) ne publie pas', a.code === 403, a.code);
    await arreter(s);

    console.log('⑧ git');
    var ignore = '';
    try { ignore = execFileSync('git', ['check-ignore', 'studio/reseau.json'], { cwd: RACINE }).toString().trim(); } catch (e) {}
    verifier('studio/reseau.json est ignoré par git', ignore === 'studio/reseau.json');

    fs.rmSync(TMP, { recursive: true, force: true });
    console.log('\n' + ok + ' / ' + (ok + ko) + (ko ? ' — ' + ko + ' échec(s)' : ' — tout passe'));
    process.exit(ko ? 1 : 0);
})().catch(function (e) { console.log('  ✘ ' + e.stack); process.exit(1); });
