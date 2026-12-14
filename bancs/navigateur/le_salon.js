/*
 * LE SALON — le multijoueur « à distance », pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14 : les cinq modes du multijoueur, « oui je veux », puis
 * « Oui, commence » (la base, puis ③ : le classement, les tombes, les colis).
 * studio/salon.js (le serveur) et js/plugins/LeSalon.js (le jeu), sur une copie
 * (studio/ ouvert : le salon écrit dans la copie), les comptes à part.
 *
 *   ① qui joue : sans compte rien ; ce PC joue sous le nom du chef ; un joueur,
 *     un visiteur (il regarde, il ne joue pas)
 *   ② le classement : un record, un moins bon (gardé : le meilleur, mais son
 *     plus gros coup monte), un meilleur ; deux joueurs rangés ; les refus
 *   ③ les tombes : posée, vue par l'autre, pas par soi ; une carte qui n'existe
 *     pas ; une vieille tombe cachée après 7 jours, montrée si l'on demande 30
 *   ④ les colis : envoyé, un objet clé refusé, à soi-même, à un inconnu, un
 *     visiteur ; pris une seule fois
 *   ⑤ le canal (Server-Sent Events) : l'autre arrive, un colis l'attend
 *   ⑥ le vrai jeu, deux navigateurs (Léa et Max, « par Tailscale Funnel ») :
 *     le salon s'allume, « 👥 Les amis » dans le menu ; Léa tombe dans la
 *     Ville → Max voit la tombe et la lit (OK face à elle) ; Léa envoie 3
 *     Potions → elles quittent son sac et arrivent dans celui de Max, annoncées ;
 *     Léa bat Kevératus → le classement de Max le montre ; l'écran « Les amis »
 *   ⑦ contre-épreuve : sans Studio (/api/salon introuvable), le jeu se tait —
 *     ni salon, ni menu, ni erreur
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_salon.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_salon', ouvrir: ['studio'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json', 'studio/salon'] });
var F = copie.F;
var SECRETS = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_salon_comptes_'));
process.env.STUDIO_COMPTES = path.join(SECRETS, 'comptes.json');
process.env.STUDIO_SESSIONS = path.join(SECRETS, 'sessions.json');
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }

var DEHORS = { Host: 'mon-pc.tail0.ts.net', 'X-Forwarded-For': '100.64.0.7', 'X-Forwarded-Proto': 'https' };
var port;
function req(methode, chemin, o) {
    o = o || {};
    return new Promise(function (ok, ko) {
        var d = o.corps === undefined ? null : Buffer.from(JSON.stringify(o.corps));
        var h = Object.assign({}, o.dehors === false ? {} : DEHORS);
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
async function entrer(nom, mdp) {
    var r = await req('POST', '/api/acces/connexion', { corps: { nom: nom, mdp: mdp } });
    var c = ((r.entetes['set-cookie'] || [])[0] || '').split(';')[0];
    return c;
}
// le canal, écouté à la main : chaque événement reçu va dans « recus »
function ecouter(cookie) {
    var recus = [], tampon = '';
    var r = http.request({ host: '127.0.0.1', port: port, path: '/api/salon/flux', method: 'GET', agent: false, headers: Object.assign({ Cookie: cookie }, DEHORS) }, function (res) {
        res.setEncoding('utf8');
        res.on('data', function (c) {
            tampon += c; var i;
            while ((i = tampon.indexOf('\n\n')) >= 0) {
                var bloc = tampon.slice(0, i); tampon = tampon.slice(i + 2);
                var ev = /^event: (.+)$/m.exec(bloc), da = /^data: (.+)$/m.exec(bloc);
                if (ev && da) recus.push({ evenement: ev[1], donnees: JSON.parse(da[1]) });
            }
        });
    });
    r.end();
    return { recus: recus, fermer: function () { r.destroy(); } };
}
function attendre(f, ms) { return Copie.attendre(f, ms || 8000, 100); }

(async function () {
    var srv = null, navigateur = null, canal = null;
    var vraiComptes = hache(copie.vrai('studio', 'comptes.json'));
    var vraiSalon = fs.existsSync(copie.vrai('studio', 'salon')) ? fs.readdirSync(copie.vrai('studio', 'salon')).join() : 'absent';
    try {
        srv = await copie.serveur(); port = srv.port;
        await cePC('POST', '/api/acces/compte', { nom: 'Léa', role: 'joueur', mdp: 'motdepasse-Léa' });
        await cePC('POST', '/api/acces/compte', { nom: 'Max', role: 'admin', mdp: 'motdepasse-Max' });
        await cePC('POST', '/api/acces/compte', { nom: 'Jury', role: 'visiteur', mdp: 'motdepasse-Jury' });
        var L = await entrer('Léa', 'motdepasse-Léa'), M = await entrer('Max', 'motdepasse-Max'), J = await entrer('Jury', 'motdepasse-Jury');

        titre('① qui joue');
        var sans = await req('GET', '/api/salon/moi');
        var moiPC = (await cePC('GET', '/api/salon/moi')).json, moiL = (await req('GET', '/api/salon/moi', { cookie: L })).json, moiJ = (await req('GET', '/api/salon/moi', { cookie: J })).json;
        verifier(sans.code === 401 && moiPC.nom === 'JOKO' && moiPC.joue && moiL.nom === 'Léa' && moiL.joue && moiJ.nom === 'Jury' && !moiJ.joue,
            'sans compte : 401 ; ce PC joue sous « JOKO » (aucun compte chef) ; Léa (joueur) joue ; le jury regarde sans jouer');
        verifier(moiL.joueurs.join() === 'JOKO,Léa,Max', 'ceux qui peuvent recevoir un colis : ' + moiL.joueurs.join(', ') + ' (pas le visiteur)');

        titre('② le classement');
        var r1 = (await req('POST', '/api/salon/record', { cookie: L, corps: { troupe: 21, nomTroupe: 'Kevératus Vultric', tours: 9, secondes: 300, coup: 40000, parQui: 'Vesper', heros: ['Vesper', 'Aël'], niveau: 70 } })).json;
        var r2 = (await req('POST', '/api/salon/record', { cookie: L, corps: { troupe: 21, tours: 12, secondes: 200, coup: 90000, parQui: 'Korrah' } })).json;
        var e2 = (await req('GET', '/api/salon/classement', { cookie: L })).json.troupes[0].entrees[0];
        verifier(r1.garde && r1.rang === 1 && !r2.garde && e2.tours === 9 && e2.coup === 90000 && e2.parQui === 'Korrah',
            'Léa : 9 tours gardé ; 12 tours, pas gardé — mais son plus gros coup monte (90 000, Korrah)');
        await req('POST', '/api/salon/record', { cookie: M, corps: { troupe: 21, nomTroupe: 'Kevératus Vultric', tours: 8, secondes: 400, coup: 1000, heros: ['Vesper'], niveau: 89 } });
        await req('POST', '/api/salon/record', { cookie: L, corps: { troupe: 21, tours: 7, secondes: 250, coup: 5 } });
        var cl = (await req('GET', '/api/salon/classement', { cookie: J })).json;
        verifier(cl.troupes[0].nom === 'Kevératus Vultric' && cl.troupes[0].entrees.map(function (e) { return e.joueur + ':' + e.tours; }).join() === 'Léa:7,Max:8' && cl.troupes[0].entrees[0].coup === 90000 && cl.coups[0].joueur === 'Léa',
            'Max 8 tours, puis Léa 7 : « Léa 7, Max 8 » (le coup de Léa reste 90 000) ; le jury le voit');
        var refus = [await req('POST', '/api/salon/record', { cookie: J, corps: { troupe: 21, tours: 1 } }), await req('POST', '/api/salon/record', { cookie: L, corps: { troupe: 21 } }), await req('POST', '/api/salon/record', { cookie: L, corps: { tours: 3 } })];
        verifier(refus.map(function (r) { return r.code; }).join() === '403,400,400', 'refusés : un visiteur (403), sans tours, sans troupe (400)');

        titre('③ les tombes');
        var t1 = (await req('POST', '/api/salon/tombe', { cookie: L, corps: { carte: 29, x: 20, y: 12, contre: 'Bandits', troupe: 3 } })).json;
        var vuM = (await req('GET', '/api/salon/tombes?carte=29', { cookie: M })).json.tombes, vuL = (await req('GET', '/api/salon/tombes?carte=29', { cookie: L })).json.tombes;
        var ailleurs = (await req('GET', '/api/salon/tombes?carte=30', { cookie: M })).json.tombes;
        verifier(t1.garde && vuM.length === 1 && vuM[0].joueur === 'Léa' && vuM[0].contre === 'Bandits' && !vuL.length && !ailleurs.length, 'la tombe de Léa : Max la voit sur la carte 29, Léa non, personne sur la carte 30');
        verifier((await req('POST', '/api/salon/tombe', { cookie: M, corps: { carte: 999, x: 1, y: 1 } })).code === 404, 'une carte qui n\'existe pas : 404');
        var tf = JSON.parse(fs.readFileSync(F('studio', 'salon', 'tombes.json'), 'utf8'));
        tf[0].date = new Date(Date.now() - 10 * 864e5).toISOString(); fs.writeFileSync(F('studio', 'salon', 'tombes.json'), JSON.stringify(tf));
        verifier(!(await req('GET', '/api/salon/tombes?carte=29&jours=7', { cookie: M })).json.tombes.length && (await req('GET', '/api/salon/tombes?carte=29&jours=30', { cookie: M })).json.tombes.length === 1,
            'vieille de 10 jours : cachée à 7 jours, montrée à 30');
        fs.writeFileSync(F('studio', 'salon', 'tombes.json'), '[]');

        titre('④ les colis');
        var c1 = await req('POST', '/api/salon/colis', { cookie: L, corps: { a: 'max', objets: [{ genre: 'objet', id: 1, n: 3 }], mot: 'pour Kevératus' } });
        verifier(c1.code === 200 && c1.json.a === 'Max', 'Léa envoie 3 Potions Rouges à « max » (le nom retrouvé : Max)');
        var cr = [
            await req('POST', '/api/salon/colis', { cookie: L, corps: { a: 'Max', objets: [{ genre: 'objet', id: 80, n: 1 }] } }),
            await req('POST', '/api/salon/colis', { cookie: L, corps: { a: 'Léa', objets: [{ genre: 'objet', id: 1, n: 1 }] } }),
            await req('POST', '/api/salon/colis', { cookie: L, corps: { a: 'Personne', objets: [{ genre: 'objet', id: 1, n: 1 }] } }),
            await req('POST', '/api/salon/colis', { cookie: J, corps: { a: 'Max', objets: [{ genre: 'objet', id: 1, n: 1 }] } }),
            await req('POST', '/api/salon/colis', { cookie: L, corps: { a: 'Max', objets: [{ genre: 'objet', id: 1, n: 500 }] } })
        ];
        verifier(cr.map(function (r) { return r.code; }).join() === '403,400,404,403,400' && /objet clé/.test(cr[0].json.erreur),
            'refusés : un objet clé (« ' + cr[0].json.erreur + ' »), à soi-même, à un inconnu, par un visiteur, 500 d\'un coup');
        var p1 = (await req('POST', '/api/salon/colis/prendre', { cookie: M, corps: {} })).json.colis, p2 = (await req('POST', '/api/salon/colis/prendre', { cookie: M, corps: {} })).json.colis;
        verifier(p1.length === 1 && p1[0].de === 'Léa' && p1[0].objets[0].nom === 'Potion Rouge' && p1[0].objets[0].n === 3 && p1[0].mot === 'pour Kevératus' && p2.length === 0,
            'Max prend son colis (Léa, 3 × Potion Rouge, « pour Kevératus ») — une seule fois');

        titre('⑤ le canal');
        canal = ecouter(M);
        await attendre(function () { return canal.recus.some(function (e) { return e.evenement === 'bonjour'; }); });
        var canalL = ecouter(L);
        await attendre(function () { return canal.recus.some(function (e) { return e.evenement === 'enLigne' && e.donnees.arrive === 'Léa'; }); });
        await req('POST', '/api/salon/colis', { cookie: L, corps: { a: 'Max', objets: [{ genre: 'objet', id: 1, n: 1 }] } });
        await attendre(function () { return canal.recus.some(function (e) { return e.evenement === 'colis' && e.donnees.de === 'Léa'; }); });
        verifier(true, 'Max écoute : « bonjour », puis « Léa arrive », puis « un colis de Léa »');
        canalL.fermer(); canal.fermer(); canal = null;
        await req('POST', '/api/salon/colis/prendre', { cookie: M, corps: {} });

        titre('⑥ le vrai jeu, deux navigateurs');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        async function joueur(nom, mdp) {
            var ctx = await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.' + (nom === 'Léa' ? 11 : 12) }, viewport: { width: 816, height: 624 } });
            var page = await ctx.newPage();
            page.on('pageerror', function (e) { console.log('    ⚠ ' + nom + ' : ' + e.message); });
            var r = await page.request.post('http://127.0.0.1:' + port + '/api/acces/connexion', { data: { nom: nom, mdp: mdp } });
            if (!r.ok()) throw new Error('connexion de ' + nom + ' : ' + r.status());
            await page.goto('http://127.0.0.1:' + port + '/jeu/index.html');
            await page.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active; }, null, { timeout: 180000 });
            await page.evaluate(function () { DataManager.setupNewGame(); $gamePlayer.reserveTransfer(29, 20, 13, 8, 2); SceneManager.goto(Scene_Map); });
            await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && $gameMap.mapId() === 29 && Salon.actif; }, null, { timeout: 60000 });
            return page;
        }
        var pL = await joueur('Léa', 'motdepasse-Léa'), pM = await joueur('Max', 'motdepasse-Max');
        var etat = await pM.evaluate(function () {
            var w = new Window_MenuCommand(0, 0), symboles = w._list.map(function (c) { return c.symbol; }).concat((w._carnets || []).map(function (c) { return c.symbol; }));
            return { actif: Salon.actif, nom: Salon.moi.nom, menu: symboles.indexOf('amis') >= 0 };
        });
        verifier(etat.actif && etat.nom === 'Max' && etat.menu, 'le jeu de Max se relie au salon (« Max ») ; « 👥 Les amis » est dans le menu (les Carnets)');
        await pM.waitForFunction(function () { return Salon.enLigne.indexOf('Léa') >= 0; }, null, { timeout: 15000 });
        // Léa tombe dans la Ville, en (20, 12)
        await pL.evaluate(function () { $gamePlayer.locate(20, 12); BattleManager.setup(3, false, true); return Salon.tomber(); });
        await pM.waitForFunction(function () { var s = SceneManager._scene._spriteset; return Salon.tombes.length === 1 && s._tombesSalon && s._tombesSalon.length === 1; }, null, { timeout: 15000 });
        var lu = await pM.evaluate(function () {
            $gamePlayer.locate(20, 13); $gamePlayer.setDirection(8);
            var avant = Input.isTriggered; Input.isTriggered = function (k) { return k === 'ok'; };
            var r = $gamePlayer.triggerButtonAction(); Input.isTriggered = avant;
            var texte = $gameMessage._texts.join(' | '); $gameMessage.clear();
            var s = SceneManager._scene._spriteset._tombesSalon[0];
            return { r: r, texte: texte, dansLaCarte: s.parent === SceneManager._scene._spriteset._tilemap };
        });
        verifier(lu.r && /L'équipe de .*Léa.* est tombée ici, contre .*Bandit/.test(lu.texte) && /instant|il y a/.test(lu.texte) && lu.dansLaCarte,
            'Max voit la tombe (posée sur la carte), et face à elle, OK : « ' + lu.texte.replace(/\\C\[\d+\]/g, '') + ' »');
        await pM.waitForFunction(function () { return Salon.dites.concat(Salon.annonces).some(function (t) { return /équipe de Léa est tombée/.test(t); }); }, null, { timeout: 15000 });
        verifier(true, 'et l\'annonce en haut de son écran : « ✝ L\'équipe de Léa est tombée contre … »');
        // Léa envoie 3 Potions à Max, depuis son jeu
        var avantM = await pM.evaluate(function () { return $gameParty.numItems($dataItems[1]); });
        var envoi = await pL.evaluate(function () {
            $gameParty.gainItem($dataItems[1], 5);
            return Salon.envoyerColis('Max', $dataItems[1], 3).then(function (r) { return { ok: true, reste: $gameParty.numItems($dataItems[1]), a: r.a }; }, function (e) { return { ok: false, e: e.message }; });
        });
        await pM.waitForFunction(function (a) { return $gameParty.numItems($dataItems[1]) === a + 3; }, avantM, { timeout: 15000 });
        var annonceM = await pM.evaluate(function () { return Salon.dites.concat(Salon.annonces).filter(function (t) { return /📦/.test(t); }); });
        verifier(envoi.ok && envoi.reste === 2 && envoi.a === 'Max' && annonceM.some(function (t) { return /Léa t'envoie : 3 × Potion Rouge/.test(t); }),
            'Léa envoie 3 Potions (il lui en reste 2) ; elles arrivent dans le sac de Max, annoncées : « ' + annonceM[0] + ' »');
        var cle = await pL.evaluate(function () { $gameParty.gainItem($dataItems[80], 1); return [Salon.peutEnvoyer($dataItems[80]), Salon.peutEnvoyer($dataItems[1])]; });
        verifier(!cle[0] && cle[1], 'un objet clé (« Éclat d\'Âme ») ne se propose même pas ; une Potion oui');
        // Léa bat Kevératus : son combat part au classement
        var rec = await pL.evaluate(function () {
            BattleManager.setup(21, false, false);
            var C = RapportDeCombat.chiffres(); C.fin = C.debut + 95000; C.tours = 3; C.coup = { v: 123456, qui: 1, nom: 'x' };
            return Salon.recordDuCombat();
        });
        verifier(rec && rec.garde && rec.rang === 1, 'Léa bat Kevératus en 3 tours : « 1ᵉʳ sur ' + (rec && rec.sur) + ' »');
        await pM.evaluate(function () { SceneManager.push(Salon.Scene_Amis); });
        await pM.waitForFunction(function () { var s = SceneManager._scene; return s instanceof Salon.Scene_Amis && s._classement && s._classement._donnees; }, null, { timeout: 15000 });
        var ecran = await pM.evaluate(function () {
            var w = SceneManager._scene._classement, t = w._donnees.troupes.filter(function (x) { return x.troupe === 21; })[0];
            var noms = []; var dt = w.drawText; w.drawText = function (s) { noms.push(String(s)); return dt.apply(this, arguments); }; w.refresh(); w.drawText = dt;
            return { tete: t.entrees[0].joueur + ':' + t.entrees[0].tours, ecrit: noms.join(' | ') };
        });
        verifier(ecran.tete === 'Léa:3' && /👑 Léa/.test(ecran.ecrit) && /Kevératus/.test(ecran.ecrit), 'chez Max, « 👥 Les amis » → Classement : « 👑 Léa », 3 tours, contre Kevératus');
        var amis = await pM.evaluate(function () {
            var s = SceneManager._scene; s.surColis();
            return s._amis._list.map(function (c) { return c.name; });
        });
        verifier(amis.some(function (n) { return /● Léa/.test(n); }) && amis.some(function (n) { return /JOKO/.test(n); }) && !amis.some(function (n) { return /Max/.test(n); }),
            'Envoyer un colis : la liste des amis (« ● Léa » en ligne, JOKO), sans soi-même');

        titre('⑦ contre-épreuve : sans Studio');
        var ctx3 = await navigateur.newContext();
        var p3 = await ctx3.newPage(), erreurs = [];
        p3.on('pageerror', function (e) { erreurs.push(e.message); });
        await p3.route('**/api/salon/**', function (r) { r.fulfill({ status: 404, body: '' }); });
        await p3.goto('http://127.0.0.1:' + port + '/jeu/index.html');
        await p3.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active; }, null, { timeout: 180000 });
        await p3.evaluate(function () { DataManager.setupNewGame(); SceneManager.goto(Scene_Map); });
        await p3.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && Salon._demarre; }, null, { timeout: 60000 });
        await p3.waitForTimeout(1500);
        var muet = await p3.evaluate(function () {
            var w = new Window_MenuCommand(0, 0), symboles = w._list.map(function (c) { return c.symbol; }).concat((w._carnets || []).map(function (c) { return c.symbol; }));
            return { actif: Salon.actif, menu: symboles.indexOf('amis') >= 0, tomber: Salon.tomber() };
        });
        verifier(!muet.actif && !muet.menu && muet.tomber === null && !erreurs.length, 'sans /api/salon : pas de salon, pas de « Les amis », tomber ne fait rien, aucune erreur');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (canal) canal.fermer();
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        var apres = fs.existsSync(copie.vrai('studio', 'salon')) ? fs.readdirSync(copie.vrai('studio', 'salon')).join() : 'absent';
        verifier(apres === vraiSalon && hache(copie.vrai('studio', 'comptes.json')) === vraiComptes, 'le vrai projet : intact (son studio/salon et ses comptes comme avant)');
        copie.nettoyer(); try { fs.rmSync(SECRETS, { recursive: true, force: true }); } catch (e) {}
        T.fin();
    }
})();
