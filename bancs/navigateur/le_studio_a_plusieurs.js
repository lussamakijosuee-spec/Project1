/*
 * LE STUDIO À PLUSIEURS — le portier (studio/acces.js), pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14 : travailler avec d'autres, sur d'autres ordinateurs ;
 * « 2 PC principales, puis les PC administrateurs avec les autres du groupe, et
 * les PC joueurs avec les joueurs » ; un accès pour le jury du bac ; Tailscale
 * Funnel. Sur une copie (studio/ ouvert, js/plugins.js copié), avec des comptes
 * et des sessions dans un dossier à part. « De l'extérieur » = la requête que
 * Tailscale Funnel relaie : l'adresse …ts.net et X-Forwarded-For.
 *
 *   ① ce PC entre sans mot de passe, en chef ; de l'extérieur, sans compte, rien
 *   ② les comptes : créés par ce PC, quatre refus, aucun mot de passe en clair,
 *     .gitignore
 *   ③ pas connecté : la page mène à la connexion, l'API dit 401, la connexion et
 *     le style restent ouverts ; ce PC « imité » (localhost + un relais) n'est
 *     pas ce PC
 *   ④ se connecter : faux, puis 5 faux → attendre (un autre nom n'est pas
 *     bloqué), juste → le cookie (HttpOnly, Secure derrière HTTPS)
 *   ⑤ admin : modifie (un plugin éteint, l'historique dit « Léa »), pas publier,
 *     pas envoyer sur GitHub, pas les comptes ; le chef annule
 *   ⑥ visiteur : tout voir, rien enregistrer
 *   ⑦ joueur : le jeu seulement
 *   ⑧ les secrets : comptes.json, sessions.json, .git ne sortent pas, même pour
 *     le chef, même par ce PC
 *   ⑨ qui est connecté, et où ; le badge ajouté aux pages, pas à la connexion
 *   ⑩ fermer un compte, changer un rôle, se déconnecter ; le fichier des
 *     sessions ne garde pas les jetons
 *   ⑪ le partage sans Tailscale : dit, refusé sans planter
 *   ⑫ la page, dans un vrai navigateur : la connexion de Léa par Funnel, son
 *     badge, le visiteur en lecture seule, la page des comptes
 *   le vrai projet : intact (aucun comptes.json créé)
 *
 *   node bancs/navigateur/le_studio_a_plusieurs.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_a_plusieurs', ouvrir: ['js', 'studio', 'docs'], copier: ['js/plugins.js', 'docs/DEMANDES.md'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });
var F = copie.F;
var SECRETS = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_comptes_'));
process.env.STUDIO_COMPTES = path.join(SECRETS, 'comptes.json');
process.env.STUDIO_SESSIONS = path.join(SECRETS, 'sessions.json');
process.env.STUDIO_TAILSCALE = path.join(SECRETS, 'pas_de_tailscale.exe');   // n'existe pas
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }

var DEHORS = { Host: 'studio-joko.tail1234.ts.net', 'X-Forwarded-For': '100.64.0.7', 'X-Forwarded-Proto': 'https', 'X-Forwarded-Host': 'studio-joko.tail1234.ts.net' };
var port;
function req(methode, chemin, o) {
    o = o || {};
    return new Promise(function (ok, ko) {
        var d = o.corps === undefined ? null : Buffer.from(JSON.stringify(o.corps));
        var h = Object.assign({}, o.dehors === false ? {} : DEHORS, o.entetes || {});
        if (o.cookie) h.Cookie = o.cookie;
        if (o.html) h.Accept = 'text/html,application/xhtml+xml';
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
function jeton(r) { var c = (r.entetes['set-cookie'] || [])[0] || ''; var m = /studio_session=([a-f0-9]+)/.exec(c); return m ? 'studio_session=' + m[1] : null; }
async function entrer(nom, mdp) { var r = await req('POST', '/api/acces/connexion', { corps: { nom: nom, mdp: mdp } }); return { r: r, cookie: jeton(r) }; }

(async function () {
    var srv = null, navigateur = null;
    var vraiComptes = hache(copie.vrai('studio', 'comptes.json')), vraiPlugins = hache(copie.vrai('js', 'plugins.js')), vraiDemandes = hache(copie.vrai('docs', 'DEMANDES.md'));
    try {
        srv = await copie.serveur(); port = srv.port;

        titre('① ce PC, et l\'extérieur sans compte');
        var m = (await cePC('GET', '/api/acces/moi')).json;
        verifier(m.connecte && m.nom === 'Ce PC' && m.role === 'chef' && m.local && (await cePC('GET', '/api/projet')).code === 200,
            'ce PC (localhost, sans relais) entre sans mot de passe, en chef — comme avant');
        var p0 = await req('GET', '/', { html: true }), a0 = await req('GET', '/api/projet');
        verifier(p0.code === 403 && /pas encore partagé/.test(p0.texte) && a0.code === 403,
            'de l\'extérieur, sans aucun compte : la page dit « pas encore partagé », l\'API refuse (403)');

        titre('② les comptes');
        var cree = [['JOKO', 'chef'], ['Léa', 'admin'], ['Jury', 'visiteur'], ['Max', 'joueur']].map(function (x) { return cePC('POST', '/api/acces/compte', { nom: x[0], role: x[1], mdp: 'motdepasse-' + x[0] }); });
        cree = await Promise.all(cree);
        verifier(cree.every(function (r) { return r.code === 200; }) && (await cePC('GET', '/api/acces/comptes')).json.comptes.length === 4, 'ce PC crée quatre comptes : JOKO (chef), Léa (admin), Jury (visiteur), Max (joueur)');
        var refus = [
            await cePC('POST', '/api/acces/compte', { nom: 'Zoé', role: 'admin', mdp: 'court' }),
            await cePC('POST', '/api/acces/compte', { nom: 'Zoé', role: 'roi', mdp: 'assez-long' }),
            await cePC('POST', '/api/acces/compte', { nom: '<script>', role: 'admin', mdp: 'assez-long' }),
            await cePC('POST', '/api/acces/compte', { nom: 'JOKO', role: 'admin' })
        ];
        verifier(refus.every(function (r) { return r.code === 400; }) && /dernier compte chef/.test(refus[3].json.erreur),
            'refusés : un mot de passe court, un rôle inconnu, un nom avec < >, le dernier chef rétrogradé');
        var brut = fs.readFileSync(process.env.STUDIO_COMPTES, 'utf8');
        verifier(brut.indexOf('motdepasse') < 0 && /"empreinte": "[a-f0-9]{128}"/.test(brut) && /"sel"/.test(brut), 'comptes.json : des empreintes et des sels, aucun mot de passe en clair');
        var gi = fs.readFileSync(copie.vrai('.gitignore'), 'utf8');
        verifier(/^studio\/comptes\.json$/m.test(gi) && /^studio\/sessions\.json$/m.test(gi), '.gitignore : comptes.json et sessions.json ne partent jamais dans git');

        titre('③ pas connecté');
        var p1 = await req('GET', '/cartes?carte=29', { html: true });
        verifier(p1.code === 302 && p1.entetes.location === '/connexion?retour=' + encodeURIComponent('/cartes?carte=29'), 'une page → la connexion, avec où revenir (' + p1.entetes.location + ')');
        var a1 = await req('GET', '/api/projet');
        verifier(a1.code === 401 && a1.json.acces === 'connexion', 'l\'API : 401 « connecte-toi »');
        verifier((await req('GET', '/connexion', { html: true })).code === 200 && (await req('GET', '/pages/studio.css')).code === 200 && (await req('GET', '/api/acces/moi')).json.connecte === false,
            'la page de connexion, le style et « qui suis-je » restent ouverts');
        var imite = await req('GET', '/api/projet', { dehors: false, entetes: { Host: 'localhost:' + port, 'X-Forwarded-For': '8.8.8.8' } });
        var imite2 = await req('GET', '/api/projet', { dehors: false, entetes: { Host: 'studio-joko.tail1234.ts.net' } });
        var imite3 = await req('GET', '/api/projet', { dehors: false, entetes: { 'Tailscale-User-Login': 'x@y' } });
        verifier(imite.code === 401 && imite2.code === 401 && imite3.code === 401, 'ce PC « imité » n\'est pas ce PC : localhost avec un relais, l\'adresse …ts.net, un en-tête Tailscale → 401');

        titre('④ se connecter');
        var f1 = await entrer('Léa', 'pas-le-bon');
        verifier(f1.r.code === 401 && !f1.cookie && /faux/.test(f1.r.json.erreur), 'un faux mot de passe : 401, pas de cookie');
        var essais = []; for (var i = 0; i < 5; i++) essais.push((await entrer('Max', 'faux-' + i)).r.code);
        var bloque = await entrer('Max', 'motdepasse-Max');
        verifier(essais.join() === '401,401,401,401,401' && bloque.r.code === 429 && !bloque.cookie && /attends \d+ s/.test(bloque.r.json.erreur),
            '5 faux pour Max → même le bon est refusé une minute (429, « ' + (bloque.r.json && bloque.r.json.erreur) + ' »)');
        var lea = await entrer('léa', 'motdepasse-Léa');
        var c = (lea.r.entetes['set-cookie'] || [])[0] || '';
        verifier(lea.r.code === 200 && lea.cookie && /HttpOnly/.test(c) && /SameSite=Lax/.test(c) && /Secure/.test(c) && lea.r.json.role === 'admin',
            'Léa (tapé « léa ») entre : un cookie HttpOnly, SameSite=Lax, Secure derrière HTTPS ; Max reste bloqué, Léa non');
        var L = lea.cookie;
        var moiL = (await req('GET', '/api/acces/moi', { cookie: L })).json;
        verifier(moiL.nom === 'Léa' && moiL.role === 'admin' && !moiL.local && (await req('GET', '/cartes?carte=29', { html: true, cookie: L })).code === 200, 'avec son cookie : « Léa, admin », et la page s\'ouvre');

        titre('⑤ admin');
        var e1 = await req('POST', '/api/panneau/enregistrer', { cookie: L, corps: { changements: [{ type: 'statut', plugin: 'LaSagesse', valeur: false }], motif: 'essai du banc' } });
        var hist = JSON.parse(fs.readFileSync(F('studio', 'historique.json'), 'utf8'));
        var lot = hist.lots[hist.lots.length - 1];
        verifier(e1.code === 200 && e1.json.ecrit && lot.qui === 'Léa' && lot.motif === 'essai du banc', 'Léa éteint LaSagesse : écrit, et l\'historique dit « 👤 Léa » (lot ' + lot.id + ')');
        var pub = await req('POST', '/api/publier/enligne', { cookie: L, corps: {} });
        var env = await req('POST', '/api/versions/envoyer', { cookie: L, corps: {} });
        var rev = await req('POST', '/api/versions/revenir', { cookie: L, corps: { sha: 'abc' } });
        var cpt = await req('GET', '/api/acces/comptes', { cookie: L });
        var nouv = await req('POST', '/api/acces/compte', { cookie: L, corps: { nom: 'Pirate', role: 'chef', mdp: 'assez-long-1' } });
        verifier([pub, env, rev, cpt, nouv].every(function (r) { return r.code === 403; }) && /chef/.test(pub.json.erreur) && (await req('GET', '/api/publier', { cookie: L })).code === 200,
            'pas pour un admin (403) : publier, envoyer sur GitHub, revenir en arrière, voir et créer des comptes — mais il voit la page Publier');
        var J = (await entrer('JOKO', 'motdepasse-JOKO')).cookie;
        var an = await req('POST', '/api/panneau/annuler', { cookie: J, corps: { lot: lot.id } });
        verifier(an.code === 200 && hache(F('js', 'plugins.js')) === vraiPlugins, 'JOKO (chef, par Funnel) annule le lot de Léa : plugins.js revient à l\'octet près');

        titre('⑥ visiteur');
        var V = (await entrer('Jury', 'motdepasse-Jury')).cookie;
        var v1 = await req('GET', '/api/projet', { cookie: V }), v2 = await req('GET', '/api/references?genre=interrupteur&id=27', { cookie: V });
        var v3 = await req('POST', '/api/panneau/enregistrer', { cookie: V, corps: { changements: [{ type: 'statut', plugin: 'LaSagesse', valeur: false }] } });
        var v4 = await req('POST', '/api/panneau/demander', { cookie: V, corps: { texte: 'x' } });
        verifier(v1.code === 200 && v2.code === 200 && v3.code === 403 && /Lecture seule/.test(v3.json.erreur) && v4.code === 403 && hache(F('js', 'plugins.js')) === vraiPlugins,
            'le jury voit (le projet, « Où c\'est utilisé ? ») ; enregistrer, demander à Claude : 403 « 👁 Lecture seule », rien d\'écrit');

        titre('⑦ joueur');
        await new Promise(function (ok) { setTimeout(ok, 10); });
        require(path.join(copie.vrai('studio'), 'acces.js'))._echecs['max|100.64.0.7'] = undefined;   // le banc lève le blocage du ④
        var Mx = (await entrer('Max', 'motdepasse-Max')).cookie;
        var j1 = await req('GET', '/jouer', { html: true, cookie: Mx }), j2 = await req('GET', '/jeu/index.html', { cookie: Mx }), j3 = await req('GET', '/jeu/data/System.json', { cookie: Mx });
        var j4 = await req('GET', '/', { html: true, cookie: Mx }), j5 = await req('GET', '/api/projet', { cookie: Mx }), j6 = await req('GET', '/jeu/studio/fiches.json', { cookie: Mx }), j7 = await req('GET', '/jeu/docs/INDEX.md', { cookie: Mx });
        verifier(j1.code === 200 && /iframe/.test(j1.texte) && j2.code === 200 && j3.code === 200, 'Max ouvre /jouer, le jeu (index.html, data/System.json)');
        verifier(j4.code === 302 && j4.entetes.location === '/jouer' && j5.code === 403 && j6.code === 403 && j7.code === 403, 'mais pas le Studio : l\'accueil → /jouer, l\'API 403, ni studio/ ni docs/ par /jeu/');

        titre('⑧ les secrets');
        var s = [
            await req('GET', '/jeu/studio/comptes.json', { cookie: J }), await req('GET', '/essai/studio/sessions.json', { cookie: J }),
            await req('GET', '/jeu/.git/config', { cookie: J }), await req('GET', '/jeu/.gitignore', { cookie: J }),
            await cePC('GET', '/jeu/studio/comptes.json'), await cePC('GET', '/jeu/%2e%2egit/config'), await req('GET', '/pages/../comptes.json', { cookie: J })
        ];
        verifier(s.every(function (r) { return r.code === 403 || r.code === 404; }) && s.slice(0, 5).every(function (r) { return r.code === 403; }),
            'comptes.json, sessions.json, .git, .gitignore : 403 même pour le chef, même par ce PC (' + s.map(function (r) { return r.code; }).join(' ') + ')');

        titre('⑨ qui est connecté');
        await req('POST', '/api/acces/presence', { cookie: L, corps: { page: '/cartes?carte=29', titre: 'Les cartes (carte 29)' } });
        await req('POST', '/api/acces/presence', { cookie: J, corps: { page: '/cartes?carte=29', titre: 'Les cartes (carte 29)' } });
        var pr = await req('POST', '/api/acces/presence', { cookie: V, corps: { page: '/boss?troupe=92', titre: 'L\'atelier de boss' } });
        var noms = pr.json.connectes.map(function (p) { return p.nom + '@' + p.page; }).sort();
        verifier(noms.join(' | ') === ['JOKO@/cartes?carte=29', 'Jury@/boss?troupe=92', 'Léa@/cartes?carte=29'].join(' | '), 'connectés : ' + noms.join(', '));
        var pg = await req('GET', '/cartes', { html: true, cookie: L }), cx = await req('GET', '/connexion', { html: true });
        verifier(/\/pages\/acces\.js/.test(pg.texte) && /\/pages\/recherche\.js/.test(pg.texte) && !/\/pages\/acces\.js/.test(cx.texte) && (await req('GET', '/comptes', { html: true, cookie: J })).code === 200,
            'le badge est ajouté aux pages du Studio, pas à la connexion ; la page des comptes s\'ouvre pour le chef');

        titre('⑩ fermer, changer, sortir');
        await cePC('POST', '/api/acces/compte', { nom: 'Jury', actif: false });
        var ferme = await req('GET', '/api/projet', { cookie: V }), refer = await entrer('Jury', 'motdepasse-Jury');
        verifier(ferme.code === 401 && refer.r.code === 401 && (await cePC('GET', '/api/acces/comptes')).json.comptes.some(function (x) { return x.nom === 'Jury' && !x.actif; }),
            'le compte Jury fermé : sa connexion tombe, il ne rentre plus, le compte reste (rouvrable)');
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', role: 'visiteur' });
        var lv = await req('POST', '/api/panneau/enregistrer', { cookie: L, corps: { changements: [] } });
        verifier(lv.code === 403 && (await req('GET', '/api/acces/moi', { cookie: L })).json.role === 'visiteur', 'Léa passée visiteur : sa connexion ouverte suit, elle ne peut plus enregistrer');
        await req('POST', '/api/acces/deconnexion', { cookie: L });
        verifier((await req('GET', '/api/projet', { cookie: L })).code === 401, 'Léa se déconnecte : son cookie ne vaut plus rien');
        await new Promise(function (ok) { setTimeout(ok, 50); });
        var sess = fs.readFileSync(process.env.STUDIO_SESSIONS, 'utf8');
        verifier(sess.indexOf(J.split('=')[1]) < 0 && Object.keys(JSON.parse(sess)).length >= 1, 'sessions.json garde l\'empreinte des jetons, jamais le jeton (celui de JOKO n\'y est pas)');

        titre('⑪ le partage, sans Tailscale');
        var pe = await cePC('GET', '/api/acces/partage'), po = await cePC('POST', '/api/acces/partage/ouvrir', {});
        verifier(pe.code === 200 && pe.json.installe === false && po.code === 409 && /pas installé/.test(po.json.erreur), 'Tailscale absent : l\'état le dit, « ouvrir » répond 409 sans planter');
        verifier((await req('GET', '/api/acces/partage', { cookie: (await entrer('JOKO', 'motdepasse-JOKO')).cookie })).code === 200, 'le chef le voit aussi par Funnel');

        titre('⑬ les deux portes : la privée (Tailscale) et la publique (internet)');
        await new Promise(function (ok) { srv.S.serveurPrive.listen(0, '127.0.0.1', ok); });
        var portPrive = srv.S.serveurPrive.address().port;
        function prive(methode, chemin, o) {
            o = o || {};
            var h = Object.assign({ Host: 'mon-pc.tail0.ts.net:8443', 'X-Forwarded-For': '100.64.0.5', 'X-Forwarded-Proto': 'https' }, o.entetes || {});
            var sauve = port; port = portPrive;
            var r = req(methode, chemin, { dehors: false, entetes: h, corps: o.corps, cookie: o.cookie, html: o.html });
            port = sauve; return r;
        }
        var JOKO_TS = { 'Tailscale-User-Login': 'Joko@Gmail.com', 'Tailscale-User-Name': '=?utf-8?q?J=C3=B4ko?=' };
        var i1 = await prive('GET', '/api/projet', { entetes: JOKO_TS }), m1 = (await prive('GET', '/api/acces/moi', { entetes: JOKO_TS })).json;
        var vus = (await cePC('GET', '/api/acces/comptes')).json.inconnus;
        verifier(i1.code === 401 && m1.tailscale === 'joko@gmail.com' && m1.porte === 'privee' && vus.some(function (u) { return u.login === 'joko@gmail.com' && u.nom === 'Jôko'; }),
            'porte privée, un membre Tailscale pas encore relié : 401, la connexion le reconnaît, le chef le voit (« Jôko », le nom décodé)');
        await cePC('POST', '/api/acces/compte', { nom: 'JOKO', tailscale: 'joko@gmail.com' });
        var m2 = (await prive('GET', '/api/acces/moi', { entetes: JOKO_TS })).json, p2r = await prive('GET', '/api/projet', { entetes: JOKO_TS });
        verifier(p2r.code === 200 && m2.nom === 'JOKO' && m2.role === 'chef' && m2.via === 'tailscale' && m2.porte === 'privee' && !(await cePC('GET', '/api/acces/comptes')).json.inconnus.length,
            'relié : JOKO entre par la porte privée sans mot de passe ni cookie, en chef (via Tailscale) ; il n\'est plus « inconnu »');
        var pub = await req('GET', '/api/projet', { entetes: JOKO_TS }), pubMoi = (await req('GET', '/api/acces/moi', { entetes: JOKO_TS })).json;
        verifier(pub.code === 401 && !pubMoi.connecte && !pubMoi.tailscale, 'contre-épreuve : les MÊMES en-têtes par la porte publique → 401 (l\'identité Tailscale n\'y est jamais lue)');
        await cePC('POST', '/api/acces/compte', { nom: 'Zoé', role: 'admin', tailscale: 'zoe@exemple.fr' });
        var z1 = await entrer('Zoé', 'nimportequoi'), z2 = (await prive('GET', '/api/acces/moi', { entetes: { 'Tailscale-User-Login': 'zoe@exemple.fr' } })).json;
        var z3 = await cePC('POST', '/api/acces/compte', { nom: 'Yann', role: 'admin', tailscale: 'zoe@exemple.fr' });
        verifier(z1.r.code === 401 && z2.nom === 'Zoé' && z2.role === 'admin' && z3.code === 400 && /déjà relié/.test(z3.json.erreur),
            'Zoé, un compte Tailscale sans mot de passe : la porte publique ne la laisse pas entrer, la privée oui ; un même Tailscale pour deux comptes : refusé');
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', role: 'admin' });
        var Lp = (await prive('POST', '/api/acces/connexion', { corps: { nom: 'Léa', mdp: 'motdepasse-Léa' } }));
        verifier(Lp.code === 200 && (await prive('GET', '/api/acces/moi', { cookie: jeton(Lp) })).json.nom === 'Léa', 'à la porte privée, un mot de passe marche aussi (Léa n\'est pas reliée)');

        titre('⑭ la clé de Claude');
        var k = (await cePC('POST', '/api/acces/cle', { nom: 'Claude' })).json;
        var KC = { Authorization: 'Bearer ' + k.cle };
        var km = (await req('GET', '/api/acces/moi', { entetes: KC })).json;
        verifier(/^studio_[a-f0-9]{48}$/.test(k.cle) && km.nom === 'Claude' && km.role === 'assistant' && km.via === 'cle' && fs.readFileSync(process.env.STUDIO_COMPTES, 'utf8').indexOf(k.cle) < 0,
            'une clé, montrée une fois (gardée en empreinte) : par la porte publique, « Claude, assistant »');
        var kv = [await req('GET', '/api/projet', { entetes: KC }), await req('GET', '/api/panneau/demandes', { entetes: KC }), await req('GET', '/api/medecin?leger=1', { entetes: KC })];
        verifier(kv[0].code === 200 && kv[1].code === 200, 'il lit : le projet, les demandes du groupe');
        var kp = [await req('POST', '/api/panneau/verifier', { entetes: KC, corps: { banc: '../../etc/passwd' } }),
                  await req('POST', '/api/panneau/enregistrer', { entetes: KC, corps: { changements: [] } }),
                  await req('POST', '/api/medecin/voulu', { entetes: KC, corps: { id: 'x', voulu: true } }),
                  await req('POST', '/api/acces/cle', { entetes: KC, corps: { nom: 'Claude' } })];
        verifier(kp[0].code === 404 && kp.slice(1).every(function (r) { return r.code === 403; }),
            'il lance une vérification (le portier le laisse passer : le banc demandé n\'existe pas → 404), mais enregistrer, « c\'est voulu », se faire une clé : 403');
        var faux = await req('GET', '/api/projet', { entetes: { Authorization: 'Bearer studio_' + '0'.repeat(48) } });
        await cePC('POST', '/api/acces/cle/retirer', { nom: 'Claude' });
        verifier(faux.code === 401 && (await req('GET', '/api/projet', { entetes: KC })).code === 401, 'une fausse clé : 401 ; la clé retirée ne marche plus');
        await req('POST', '/api/panneau/demander', { cookie: (await entrer('JOKO', 'motdepasse-JOKO')).cookie, corps: { texte: 'essai du banc, une demande' } });
        var dm = fs.readFileSync(F('docs', 'DEMANDES.md'), 'utf8');
        verifier(/\*\*Ce que JOKO veut\*\* : essai du banc, une demande/.test(dm), 'une demande dit qui l\'a faite (« Ce que JOKO veut »)');

        titre('⑮ ouvrir les portes (un faux Tailscale, qui répond comme le vrai)');
        var ETAT_TS = path.join(SECRETS, 'faux_tailscale.json'), FAUX = path.join(SECRETS, 'faux_tailscale.js');
        fs.writeFileSync(ETAT_TS, JSON.stringify({ serve: false, funnel: false, web: {}, allow: {} }));
        fs.writeFileSync(FAUX, [
            "var fs = require('fs'), F = " + JSON.stringify(ETAT_TS) + ", e = JSON.parse(fs.readFileSync(F, 'utf8')), a = process.argv.slice(2), H = 'mon-pc.tail0.ts.net';",
            "function ecrire() { fs.writeFileSync(F, JSON.stringify(e)); }",
            "if (a[0] === 'status') { console.log(JSON.stringify({ BackendState: 'Running', Self: { DNSName: H + '.' }, CurrentTailnet: { Name: 'joko@gmail.com' } })); process.exit(0); }",
            "if (a[0] === 'serve' && a[1] === 'status') { console.log(JSON.stringify(Object.keys(e.web).length ? { Web: e.web, AllowFunnel: e.allow } : {})); process.exit(0); }",
            "var https = (a.filter(function (x) { return /^--https=/.test(x); })[0] || '--https=443').slice(8), cle = H + ':' + https;",
            "if (a[a.length - 1] === 'off') { delete e.web[cle]; delete e.allow[cle]; ecrire(); process.exit(0); }",
            "var quoi = a[0], cible = a[a.length - 1];",
            "if (!e[quoi]) { console.log((quoi === 'serve' ? 'Serve' : 'Funnel') + ' is not enabled on your tailnet.\\nTo enable, visit:\\n\\n         https://login.tailscale.com/f/' + quoi + '?node=abc123\\n'); process.exit(1); }",
            "e.web[cle] = { Handlers: { '/': { Proxy: cible } } }; if (quoi === 'funnel') e.allow[cle] = true; ecrire();",
            "console.log('Available ' + (quoi === 'funnel' ? 'on the internet' : 'within your tailnet') + ':\\n\\nhttps://' + H + (https === '443' ? '' : ':' + https) + '/\\n|-- proxy ' + cible);"
        ].join('\n'));
        process.env.STUDIO_TAILSCALE = FAUX;
        var e0 = (await cePC('GET', '/api/acces/partage')).json;
        verifier(e0.installe && e0.connecte && e0.dns === 'mon-pc.tail0.ts.net' && !e0.privee.ouverte && !e0.publique.ouverte && e0.privee.adresse === 'https://mon-pc.tail0.ts.net:8443/',
            'l\'état : connecté, les deux portes fermées, l\'adresse de la privée (…:8443)');
        var o1 = await cePC('POST', '/api/acces/partage/ouvrir/privee', {});
        verifier(o1.code === 409 && o1.json.lien === 'https://login.tailscale.com/f/serve?node=abc123' && /pas encore activé/.test(o1.json.erreur), 'Serve pas encore activé : 409, avec le lien à ouvrir (' + o1.json.lien + ')');
        var ef = JSON.parse(fs.readFileSync(ETAT_TS, 'utf8')); ef.serve = true; ef.funnel = true; fs.writeFileSync(ETAT_TS, JSON.stringify(ef));
        var o2 = (await cePC('POST', '/api/acces/partage/ouvrir/privee', {})).json;
        var o3 = (await cePC('POST', '/api/acces/partage/ouvrir/publique', {})).json;
        var cfg = JSON.parse(fs.readFileSync(ETAT_TS, 'utf8')).web;
        verifier(o2.privee.ouverte && o3.publique.ouverte && o3.privee.ouverte && cfg['mon-pc.tail0.ts.net:8443'].Handlers['/'].Proxy === 'http://127.0.0.1:' + portPrive && cfg['mon-pc.tail0.ts.net:443'].Handlers['/'].Proxy === 'http://127.0.0.1:' + port,
            'activé : la privée relaie (:8443) vers le second écouteur, la publique (443, Funnel) vers le premier — chaque porte la sienne');
        var o4 = (await cePC('POST', '/api/acces/partage/fermer/publique', {})).json, o5 = await prive('POST', '/api/acces/partage/ouvrir/publique', { cookie: jeton(Lp), corps: {} });
        verifier(!o4.publique.ouverte && o4.privee.ouverte && o5.code === 403, 'fermer la publique laisse la privée ; un admin n\'ouvre pas une porte (403)');
        await cePC('POST', '/api/acces/partage/fermer/privee', {});
        process.env.STUDIO_TAILSCALE = path.join(SECRETS, 'pas_de_tailscale.exe');

        titre('⑫ la page, dans un vrai navigateur');
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', role: 'admin' });
        await cePC('POST', '/api/acces/compte', { nom: 'Jury', actif: true });
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var ctx = await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.9' } });
        var page = await ctx.newPage();
        await page.goto('http://127.0.0.1:' + port + '/cartes?carte=29');
        verifier(/\/connexion\?retour=/.test(page.url()), 'par « Funnel », /cartes mène à la connexion');
        await page.fill('#nom', 'Léa'); await page.fill('#mdp', 'mauvais'); await page.click('#entrer');
        await page.waitForFunction(function () { return /faux/.test(document.getElementById('erreur').textContent); }, null, { timeout: 15000 });
        await page.fill('#mdp', 'motdepasse-Léa'); await page.click('#entrer');
        await page.waitForURL(/\/cartes\?carte=29$/, { timeout: 15000 });
        await page.waitForFunction(function () { var b = document.querySelector('#badgeAcces .pilule'); return b && /Léa/.test(b.textContent); }, null, { timeout: 20000 });
        var badge = await page.textContent('#badgeAcces .pilule');
        verifier(/Léa/.test(badge) && /Admin/.test(badge), 'un faux mot de passe dit « faux », le bon ramène sur la carte 29 ; le badge : « ' + badge.trim() + ' »');
        // JOKO arrive sur la même carte depuis ce PC : Léa le voit
        await cePC('POST', '/api/acces/presence', { page: '/cartes?carte=29', titre: 'Les cartes' });
        await page.evaluate(function () { return fetch('/api/acces/presence', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: '/cartes?carte=29' }) }); });
        await page.reload();
        await page.waitForFunction(function () { var b = document.querySelector('#badgeAcces .pilule'); return b && /aussi ici/.test(b.textContent); }, null, { timeout: 20000 });
        var ici = await page.textContent('#badgeAcces .pilule');
        verifier(/⚠ [^⚠]*Ce PC[^⚠]* aussi ici/.test(ici) && !/Léa[^⚠]*aussi ici/.test(ici.split('⚠')[1] || ''), 'Léa voit qui d\'autre est sur la carte, jamais elle-même : « ' + ici.trim() + ' »');
        await page.click('#badgeAcces .pilule');
        await page.click('#badgeAcces [data-sortir]');
        await page.waitForURL(/\/connexion/, { timeout: 15000 });
        verifier(true, 'le badge → « Se déconnecter » → la connexion');
        await page.fill('#nom', 'Jury'); await page.fill('#mdp', 'motdepasse-Jury'); await page.click('#entrer');
        await page.waitForURL(function (u) { return /\/$/.test(String(u)); }, { timeout: 15000 });
        await page.waitForFunction(function () { var b = document.querySelector('#badgeAcces .pilule'); return b && /Lecture seule/.test(b.textContent); }, null, { timeout: 20000 });
        verifier(true, 'le jury arrive à l\'accueil, son badge dit « 👁 Lecture seule »');
        var p2 = await (await navigateur.newContext()).newPage();   // ce PC
        await p2.goto('http://localhost:' + port + '/comptes');
        await p2.waitForFunction(function () { return document.querySelectorAll('#comptes tr').length >= 4 && /pas installé/.test(document.getElementById('portes').textContent); }, null, { timeout: 20000 });
        await p2.fill('#nNom', 'Noé'); await p2.selectOption('#nRole', 'joueur'); await p2.fill('#nMdp', 'un-joueur-de-plus'); await p2.click('#btnCreer');
        await p2.waitForFunction(function () { return /Noé/.test(document.getElementById('comptes').textContent); }, null, { timeout: 15000 });
        p2.on('dialog', function (d) { d.accept(); });
        await p2.click('#btnCle');
        await p2.waitForFunction(function () { return /^studio_[a-f0-9]{48}$/.test(document.getElementById('cleTexte').textContent) && /Bearer/.test(document.getElementById('cleMessage').value); }, null, { timeout: 15000 });
        verifier(require(path.join(copie.vrai('studio'), 'acces.js')).listeComptes().some(function (x) { return x.nom === 'Noé' && x.role === 'joueur'; }) && (await p2.$$('#portes .porte')).length === 0,
            'ce PC : la page des comptes (Tailscale « pas installé » : elle le dit, sans portes à ouvrir), Noé créé par la page, « 🔑 Une clé pour Claude » montre la clé et le message');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('studio', 'comptes.json')) === vraiComptes && hache(copie.vrai('js', 'plugins.js')) === vraiPlugins && hache(copie.vrai('docs', 'DEMANDES.md')) === vraiDemandes, 'le vrai projet : intact (aucun comptes.json, plugins.js et DEMANDES.md comme avant)');
        try { srv.S.serveurPrive.close(); } catch (e) {}
        copie.nettoyer(); try { fs.rmSync(SECRETS, { recursive: true, force: true }); } catch (e) {}
        T.fin();
    }
})();
