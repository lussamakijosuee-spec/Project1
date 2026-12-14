/*
 * LE DÉBOGUEUR EN DIRECT — studio/pages/debogueur.js, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 2. Sur
 * une copie, la Ville (carte 29) reçoit un événement d'essai (en mémoire du
 * fichier de la copie) : ligne 1 l'interrupteur 950 ON, ligne 2 la variable
 * 951 = 5, ligne 3 attendre, ligne 4 l'interrupteur 952 ON.
 *   ① le jeu servi le porte ; F10 l'ouvre (chef) ; un Joueur ne l'a pas
 *   ② les interrupteurs et les variables : leur nom, changer d'un clic / Entrée
 *   ③ un point d'arrêt AVANT la ligne 2 : la ligne 1 faite, pas la 2, le jeu en
 *     pause (rien n'avance : l'événement reste sur sa ligne), « ▶ Continuer » :
 *     tout s'exécute
 *   ④ ⏭ pas à pas : ligne par ligne
 *   ⑤ un interrupteur qui passe à ON, une variable qui atteint 5 : la pause, et
 *     ce qui tournait (l'événement, sa ligne)
 *   ⑥ l'équipe (l'or, un objet donné), la carte (ses événements, aller ailleurs)
 *   ⑦ contre-épreuve : sans point d'arrêt, l'événement va jusqu'au bout
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_debogueur.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_debogueur', ouvrir: ['studio', 'data'], copier: ['data/Map029.json'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });
var F = copie.F;
var SECRETS = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_dbg_comptes_'));
process.env.STUDIO_COMPTES = path.join(SECRETS, 'comptes.json');
process.env.STUDIO_SESSIONS = path.join(SECRETS, 'sessions.json');
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }

// l'événement d'essai, posé dans la Ville de la copie
var carte = JSON.parse(fs.readFileSync(F('data', 'Map029.json'), 'utf8'));
var ID = carte.events.length;
var page = JSON.parse(JSON.stringify((carte.events.filter(Boolean)[0] || {}).pages[0]));
page.conditions = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
page.trigger = 0; page.image = { tileId: 0, characterName: '', direction: 2, pattern: 0, characterIndex: 0 };
page.list = [
    { code: 121, indent: 0, parameters: [950, 950, 0] },
    { code: 122, indent: 0, parameters: [951, 951, 0, 0, 5] },
    { code: 230, indent: 0, parameters: [2] },
    { code: 121, indent: 0, parameters: [952, 952, 0] },
    { code: 0, indent: 0, parameters: [] }
];
carte.events.push({ id: ID, name: 'Essai du débogueur', note: '', pages: [page], x: 2, y: 2 });
fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(carte));

(async function () {
    var srv = null, navigateur = null;
    var vraiMap = hache(copie.vrai('data', 'Map029.json'));
    try {
        srv = await copie.serveur();
        var base = 'http://localhost:' + srv.port;
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var ctx = await navigateur.newContext({ viewport: { width: 1200, height: 700 } });
        await ctx.addInitScript(function () { window.__debogueurBanc = true; });
        var p = await ctx.newPage();
        var erreurs = []; p.on('pageerror', function (e) { erreurs.push(e.message); });

        titre('① le débogueur dans le jeu servi');
        verifier(/\/pages\/debogueur\.js/.test((await Copie.requete(srv.port, 'GET', '/jeu/index.html')).texte), '/jeu/index.html porte debogueur.js');
        await p.goto(base + '/jeu/index.html');
        await p.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active && window.Debogueur && Debogueur.actif; }, null, { timeout: 180000 });
        await p.evaluate(function () { DataManager.setupNewGame(); $gamePlayer.reserveTransfer(29, 20, 13, 2, 0); SceneManager.goto(Scene_Map); });
        await p.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && $gameMap.mapId() === 29; }, null, { timeout: 60000 });
        await p.keyboard.press('F10');
        await p.waitForSelector('#dbg.ouvert');
        verifier(true, 'ce PC (chef) : F10 ouvre le panneau');

        titre('② interrupteurs et variables');
        var nom901 = await p.evaluate(function () { return $dataSystem.switches[901]; });
        await p.fill('#dbg .f input', '901');
        await p.waitForSelector('#dbg [data-sw="901"]');
        var ligne = await p.textContent('#dbg .c');
        await p.click('#dbg [data-sw="901"]');
        var sw = await p.evaluate(function () { return $gameSwitches.value(901); });
        await p.click('#dbg [data-o="var"]');
        await p.fill('#dbg .f input', '889');
        await p.waitForSelector('#dbg [data-var="889"]');
        await p.fill('#dbg [data-var="889"]', '4'); await p.press('#dbg [data-var="889"]', 'Enter');
        var v = await p.evaluate(function () { return $gameVariables.value(889); });
        verifier(ligne.indexOf(nom901) >= 0 && sw === true && v === 4, 'le 901 « ' + nom901 + ' » : un clic le passe à ON ; la 889 : 4 + Entrée → 4');

        titre('③ un point d\'arrêt avant la ligne 2');
        await p.evaluate(function (id) { Debogueur.poser({ genre: 'ev', id: id, ligne: 2 }); $gameMap.event(id).start(); }, ID);
        await p.waitForFunction(function () { return !!Debogueur.pause; }, null, { timeout: 15000 });
        var arret = await p.evaluate(function () { return { raison: Debogueur.pause.raison, s950: $gameSwitches.value(950), v951: $gameVariables.value(951), idx: $gameMap._interpreter._index, bandeau: document.querySelector('#dbg .arret').textContent }; });
        await p.waitForTimeout(1500);
        var toujours = await p.evaluate(function () { return { idx: $gameMap._interpreter._index, v951: $gameVariables.value(951), pause: !!Debogueur.pause }; });
        verifier(arret.s950 === true && arret.v951 === 0 && arret.idx === 1 && /ligne 2/.test(arret.raison) && /Variables 951/.test(arret.raison) && toujours.idx === 1 && toujours.v951 === 0 && toujours.pause,
            'la ligne 1 faite (950 ON), la 2 pas encore (951 = 0) ; 1,5 s plus tard, rien n\'a bougé — « ' + arret.raison + ' »');
        await p.click('#dbg [data-cont]');
        await p.waitForFunction(function () { return $gameSwitches.value(952) === true; }, null, { timeout: 15000 });
        verifier(await p.evaluate(function () { return $gameVariables.value(951) === 5 && !Debogueur.pause; }), '▶ Continuer : 951 = 5, puis 952 ON, jusqu\'au bout');

        titre('④ pas à pas');
        await p.evaluate(function (id) { Debogueur.points = []; [950, 952].forEach(function (s) { $gameSwitches.setValue(s, false); }); $gameVariables.setValue(951, 0); Debogueur.poser({ genre: 'ev', id: id, ligne: 1 }); $gameMap.event(id).start(); }, ID);
        await p.waitForFunction(function () { return Debogueur.pause && /ligne 1/.test(Debogueur.pause.raison); }, null, { timeout: 15000 });
        await p.click('#dbg [data-pas]');
        await p.waitForFunction(function () { return Debogueur.pause && /Pas à pas/.test(Debogueur.pause.raison); }, null, { timeout: 15000 });
        var pas1 = await p.evaluate(function () { return { r: Debogueur.pause.raison, s950: $gameSwitches.value(950), v951: $gameVariables.value(951) }; });
        await p.click('#dbg [data-pas]');
        await p.waitForFunction(function (r) { return Debogueur.pause && Debogueur.pause.raison !== r; }, pas1.r, { timeout: 15000 });
        var pas2 = await p.evaluate(function () { return { r: Debogueur.pause.raison, v951: $gameVariables.value(951) }; });
        verifier(pas1.s950 && pas1.v951 === 0 && /ligne 2/.test(pas1.r) && pas2.v951 === 5 && /ligne 3/.test(pas2.r) && /Attendre/.test(pas2.r),
            '⏭ : la ligne 1 passe, arrêt à la 2 ; ⏭ : la 2 passe (951 = 5), arrêt à la 3 (« Attendre »)');
        await p.evaluate(function () { Debogueur.points = []; Debogueur.continuer(); });
        await p.waitForFunction(function () { return $gameSwitches.value(952) === true && !$gameMap.isEventRunning(); }, null, { timeout: 15000 });

        titre('⑤ un interrupteur, une variable');
        await p.evaluate(function (id) { [950, 952].forEach(function (s) { $gameSwitches.setValue(s, false); }); $gameVariables.setValue(951, 0); Debogueur.poser({ genre: 'sw', id: 952, valeur: true }); $gameMap.event(id).start(); }, ID);
        await p.waitForFunction(function () { return !!Debogueur.pause; }, null, { timeout: 15000 });
        var s1 = await p.evaluate(function () { return { r: Debogueur.pause.raison, ou: document.querySelector('#dbg .arret .ou').textContent }; });
        await p.evaluate(function (id) { Debogueur.points = []; Debogueur.continuer(); }, ID);
        await p.waitForFunction(function () { return !$gameMap.isEventRunning(); }, null, { timeout: 15000 });
        await p.evaluate(function (id) { [950, 952].forEach(function (s) { $gameSwitches.setValue(s, false); }); $gameVariables.setValue(951, 0); Debogueur.poser({ genre: 'var', id: 951, valeur: 5 }); $gameMap.event(id).start(); }, ID);
        await p.waitForFunction(function () { return !!Debogueur.pause; }, null, { timeout: 15000 });
        var v1 = await p.evaluate(function () { return { r: Debogueur.pause.raison, s952: $gameSwitches.value(952) }; });
        verifier(/interrupteur 952/.test(s1.r) && /ON/.test(s1.r) && /Essai du débogueur/.test(s1.ou) && /La variable 951/.test(v1.r) && /0 → 5/.test(v1.r) && v1.s952 === false,
            'le 952 qui passe à ON : « ' + s1.r + ' », avec ce qui tournait ; la 951 qui atteint 5 : « ' + v1.r + ' » (le 952 pas encore)');
        await p.evaluate(function () { Debogueur.points = []; Debogueur.continuer(); });
        await p.waitForFunction(function () { return !$gameMap.isEventRunning(); }, null, { timeout: 15000 });

        titre('⑥ l\'équipe et la carte');
        await p.click('#dbg [data-o="eq"]');
        await p.fill('#dbg [data-or]', '1234'); await p.press('#dbg [data-or]', 'Enter');
        await p.fill('#dbg [data-objet]', 'potion rouge'); await p.fill('#dbg [data-nb]', '3');
        var avantPot = await p.evaluate(function () { return $gameParty.numItems($dataItems[1]); });
        await p.click('#dbg [data-donner]');
        var eq = await p.evaluate(function () { return { or: $gameParty.gold(), pot: $gameParty.numItems($dataItems[1]) }; });
        verifier(eq.or === 1234 && eq.pot === avantPot + 3, 'l\'or : 1234 ; « potion rouge » × 3 donnée');
        await p.click('#dbg [data-o="carte"]');
        var evs = await p.$$eval('#dbg [data-lancer]', function (l) { return l.length; });
        await p.fill('#dbg [data-tc]', '30'); await p.fill('#dbg [data-tx]', '10'); await p.fill('#dbg [data-ty]', '10');
        await p.click('#dbg [data-aller]');
        await p.waitForFunction(function () { return $gameMap.mapId() === 30 && !SceneManager.isSceneChanging(); }, null, { timeout: 30000 });
        verifier(evs > 10, 'la carte : ses ' + evs + ' événements (▶, 📍) ; « Y aller » carte 30 : on y est');

        titre('⑦ contre-épreuve');
        await p.evaluate(function () { $gamePlayer.reserveTransfer(29, 20, 13, 2, 0); });
        await p.waitForFunction(function () { return $gameMap.mapId() === 29 && !SceneManager.isSceneChanging(); }, null, { timeout: 30000 });
        await p.evaluate(function (id) { [950, 952].forEach(function (s) { $gameSwitches.setValue(s, false); }); $gameVariables.setValue(951, 0); $gameMap.event(id).start(); }, ID);
        await p.waitForFunction(function () { return $gameSwitches.value(952) === true; }, null, { timeout: 15000 });
        verifier(await p.evaluate(function () { return !Debogueur.pause && $gameVariables.value(951) === 5; }), 'sans point d\'arrêt : l\'événement va jusqu\'au bout, sans pause');
        verifier(!erreurs.length, 'aucune erreur dans le jeu' + (erreurs.length ? ' : ' + erreurs.slice(0, 3).join(' | ') : ''));

        titre('⑧ un compte Joueur');
        await Copie.requete(srv.port, 'POST', '/api/acces/compte', { nom: 'Max', role: 'joueur', mdp: 'motdepasse-Max' });
        var ctxJ = await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.9' } });
        await ctxJ.addInitScript(function () { window.__debogueurBanc = true; });
        var pj = await ctxJ.newPage();
        var b127 = base.replace('localhost', '127.0.0.1');
        await pj.request.post(b127 + '/api/acces/connexion', { data: { nom: 'Max', mdp: 'motdepasse-Max' } });
        await pj.goto(b127 + '/jeu/index.html', { waitUntil: 'domcontentloaded', timeout: 120000 });
        await pj.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active; }, null, { timeout: 180000 });
        await pj.waitForTimeout(1500);
        verifier(await pj.evaluate(function () { return !Debogueur.actif && !document.getElementById('dbgBouton'); }), 'Max (joueur) : pas de débogueur, pas de 🐞');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('data', 'Map029.json')) === vraiMap, 'le vrai projet : la Ville intacte');
        copie.nettoyer(); try { fs.rmSync(SECRETS, { recursive: true, force: true }); } catch (e) {}
        T.fin();
    }
})();
