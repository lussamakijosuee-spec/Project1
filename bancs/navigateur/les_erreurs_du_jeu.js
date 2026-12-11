/*
 * LES ERREURS DU JEU (Studio → 🧯, LeMouchard v1.3), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Le jeu
 * note ses plantages (le mouchard), le Studio les explique. Sur une copie du
 * projet (_copie_du_projet.js), avec le vrai jeu servi par le Studio :
 *
 *   ① le vrai jeu : un script d'événement qui rate (Yanfly l'attrape, le jeu
 *     continue) — noté « silencieuse », une fois par session, avec son code et
 *     l'événement (carte, év., page, ligne, commande) ; un vrai plantage —
 *     noté, l'écran d'erreur, et aucun plugin accusé à tort (ni LeMouchard,
 *     qui enveloppe les commandes, ni un plugin plus bas dans la pile)
 *   ② mouchard.txt (écrit comme le jeu l'écrit) : l'erreur expliquée — le
 *     script d'événement, la fonction définie nulle part, où cliquer — et les gels
 *   ③ l'analyse, avec ses contre-épreuves : une fonction qui existe, puis son
 *     plugin éteint, puis un plugin pas inscrit ; un fichier aux mauvaises
 *     majuscules, présent, absent ; le message des deux versions de Chrome ;
 *     le code autour de la ligne ; un piège connu, et un message qui n'en est
 *     pas un ; la boucle sans fin et le plugin inscrit deux fois ; un plugin
 *     qui ne se compile pas ; l'écran d'erreur du mouchard (« — X.js, ligne n »)
 *   ④ vider mouchard.txt garde une copie
 *   ⑤ la page : l'erreur du jeu (la mémoire de ce navigateur) et celle de
 *     mouchard.txt, une erreur collée, 📝 Demander, l'accueil
 *
 *   node bancs/navigateur/les_erreurs_du_jeu.js
 */
'use strict';
var fs = require('fs'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({
    nom: 'banc_erreurs',
    ouvrir: ['js', 'js/plugins', 'studio'],
    copier: ['js/plugins.js'],
    sauf: ['mouchard.txt', 'docs', 'studio/historique.json', 'studio/medecin.json']
});
var F = copie.F;
fs.mkdirSync(F('docs'));
var PJ = fs.readFileSync(F('js', 'plugins.js'), 'utf8');
function plugins(f) { fs.writeFileSync(F('js', 'plugins.js'), f(PJ)); }
function statut(texte, nom, actif) { return texte.replace(new RegExp('("name":"' + nom + '","status":)(true|false)'), '$1' + actif); }

(async function () {
    var srv = null, navigateur = null;
    var avant = { p: fs.readFileSync(copie.vrai('js', 'plugins.js')), m: fs.existsSync(copie.vrai('mouchard.txt')) ? fs.readFileSync(copie.vrai('mouchard.txt')) : null };
    try {
        srv = await copie.serveur();
        var get = function (c) { return Copie.requete(srv.port, 'GET', c); }, post = function (c, d) { return Copie.requete(srv.port, 'POST', c, d); };
        var analyser = async function (t, au) { return (await post('/api/erreurs/analyser', { texte: t, autour: au })).json; };
        var U = 'http://127.0.0.1:' + srv.port;
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var contexte = await navigateur.newContext({ viewport: { width: 1300, height: 900 } });

        titre('① le vrai jeu plante');
        var jeu = await contexte.newPage();
        await jeu.goto(U + '/jeu/index.html', { waitUntil: 'load' });
        await jeu.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await jeu.evaluate(function () { Mouchard.vider(); DataManager.setupNewGame(); SceneManager.goto(Scene_Map); });
        await jeu.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted() && $gameMap.events().length > 0; }, null, { timeout: 120000 });
        // une erreur silencieuse : un script d'événement qui rate (Yanfly l'attrape, le jeu continue)
        var plante = await jeu.evaluate(function () {
            var ev = $gameMap.events().find(function (e) { return e.page() && e.page().list; });
            var liste = ev.page().list;
            liste.unshift({ code: 355, indent: 0, parameters: ['$gameSystem.fonctionDuBanc()'] });
            $gameMap._interpreter.setup(liste, ev.eventId());
            return { carte: $gameMap.mapId(), ev: ev.eventId(), nom: ev.event().name, page: ev.event().pages.indexOf(ev.page()) + 1 };
        });
        await jeu.waitForFunction(function () { return Mouchard.gels().some(function (g) { return g.genre === 'silencieuse'; }); }, null, { timeout: 30000 });
        var s0 = await jeu.evaluate(function () { return Mouchard.gels().filter(function (x) { return x.genre === 'silencieuse'; }).pop(); });
        verifier(s0.nom === 'TypeError' && /fonctionDuBanc is not a function/.test(s0.message) && s0.titre === 'SCRIPT CALL ERROR' && /fonctionDuBanc/.test(s0.code), 'silencieuse : le message, « SCRIPT CALL ERROR », le code qui rate', { m: s0.message, t: s0.titre, c: s0.code });
        verifier(s0.evenement.indexOf('carte ' + plante.carte + ' « ') === 0 && s0.evenement.indexOf('· év. ' + plante.ev + ' « ' + plante.nom + ' » · page ' + plante.page + ' · ligne 1 · Script (355)') > 0, 'l\'événement qui tournait : carte, év., page, ligne 1, Script (355)', s0.evenement);
        verifier(!s0.plugin && /eval/.test(s0.pile[0]), 'aucun plugin accusé : c\'est un script de RPG Maker (et pas LeMouchard, qui enveloppe la commande)', s0.pile.slice(0, 3));
        var continue1 = await jeu.evaluate(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && !SceneManager._stopped && !(Graphics._errorPrinter && Graphics._errorPrinter.textContent); });
        await jeu.evaluate(function () { $gameMap._interpreter.setup([{ code: 355, indent: 0, parameters: ['$gameSystem.fonctionDuBanc()'] }, { code: 0, indent: 0, parameters: [] }], 0); });
        await jeu.waitForFunction(function () { return !$gameMap._interpreter.isRunning(); }, null, { timeout: 20000 });
        var nbSil = await jeu.evaluate(function () { return Mouchard.gels().filter(function (x) { return x.genre === 'silencieuse'; }).length; });
        verifier(continue1 && nbSil === 1, 'le jeu continue, et la même erreur n\'est notée qu\'une fois par session', { continue1: continue1, nbSil: nbSil });
        var texteSil = await jeu.evaluate(function () { return Mouchard.ligne(Mouchard.gels().filter(function (x) { return x.genre === 'silencieuse'; }).pop()); });

        // un vrai plantage : quelque chose qui casse pendant la mise à jour de la scène
        await jeu.evaluate(function () { var sp = new Sprite(); sp.update = function () { var rien; return rien.casse; }; SceneManager._scene.addChild(sp); });
        await jeu.waitForFunction(function () { return Mouchard.gels().some(function (g) { return g.genre === 'erreur'; }); }, null, { timeout: 30000 });
        var g = await jeu.evaluate(function () { return Mouchard.gels().filter(function (x) { return x.genre === 'erreur'; }).pop(); });
        verifier(g.nom === 'TypeError' && /casse/.test(g.message) && /^carte \d+ « /.test(g.ou), 'un plantage : noté, avec où', { m: g.message, ou: g.ou });
        verifier(g.pile.length > 2 && g.pile.some(function (l) { return /js\/rpg_\w+\.js:\d+/.test(l); }) && !g.plugin, 'la pile, ses chemins raccourcis ; du code sans fichier : aucun plugin accusé (pas SceneManager.updateMain d\'un plugin plus bas)', { pile: g.pile.slice(0, 5), plugin: g.plugin });
        var ecran = await jeu.evaluate(function () { return Graphics._errorPrinter ? Graphics._errorPrinter.textContent : ''; });
        verifier(/casse/.test(ecran), 'l\'écran d\'erreur s\'affiche', ecran.slice(0, 160));
        var texteFichier = await jeu.evaluate(function () { return Mouchard.ligne(Mouchard.gels().filter(function (x) { return x.genre === 'erreur'; }).pop()); });
        var gPlug = await jeu.evaluate(function () {
            var e = new Error('x'); e.stack = 'Error: x\n    at Window_Base.drawIcon (http://h/jeu/js/plugins/LeMouchard.js:530:9)\n    at Window_SkillList.drawItem (http://h/jeu/js/plugins/LesFavoris.js:212:14)';
            return Mouchard.noterErreur('TypeError', 'test', Mouchard.pileDe(e)).plugin;
        });
        verifier(gPlug && gPlug.nom === 'LesFavoris' && gPlug.ligne === 212, 'une erreur dans un plugin : le premier plugin de la pile, LeMouchard sauté', gPlug);
        var gMot = await jeu.evaluate(function () {
            var e = new Error('x'); e.stack = 'Error: x\n    at Game_Battler.refresh (http://h/jeu/js/rpg_objects.js:3000:9)\n    at Game_Actor.refresh (http://h/jeu/js/plugins/Korrah.js:812:14)';
            return Mouchard.noterErreur('TypeError', 'test', Mouchard.pileDe(e)).plugin;
        });
        verifier(gMot && gMot.nom === 'Korrah' && gMot.ligne === 812, 'dans le moteur, appelé par un plugin : le plugin', gMot);

        titre('② mouchard.txt');
        fs.writeFileSync(F('mouchard.txt'), '2026-12-05 22:07:00 · IMAGE FIGÉE 1.7 s · combat · troupe 559 « ordo » · tour 0 · start · la dernière image : logique 671 ms, dessin 229 ms\n' + texteSil + '\n' + texteSil.replace(/^\S+ \S+/, '2026-12-11 09:00:00') + '\n' + texteFichier + '\n');
        var m = (await get('/api/erreurs/mouchard')).json;
        var e0 = m.erreurs.find(function (x) { return x.silencieuse; }), e1 = m.erreurs.find(function (x) { return !x.silencieuse; });
        verifier(m.existe && m.erreurs.length === 2 && m.gels.length === 1 && e0 && e0.fois === 2, 'une silencieuse (deux sessions, comptée deux fois), un plantage, un gel', { e: m.erreurs.length, g: m.gels.length, fois: e0 && e0.fois });
        verifier(e0 && /n'est pas une fonction/.test(e0.analyse.titre) && e0.analyse.causes.some(function (c) { return /pas planté/.test(c.titre) && /script d'événement/.test(c.texte); }) && e0.analyse.causes.some(function (c) { return /défini nulle part/.test(c.titre); }) && /fonctionDuBanc/.test(e0.analyse.code), 'la silencieuse expliquée : pas planté, un script d\'événement, « fonctionDuBanc » défini nulle part, son code', e0 && e0.analyse.causes.map(function (c) { return c.titre; }));
        verifier(e0 && e0.analyse.ouCorriger.indexOf('Carte ' + plante.carte + ' «') === 0 && e0.analyse.ouCorriger.indexOf('→ événement ' + plante.ev + ' « ' + plante.nom + ' » (double-clic) → page ' + plante.page + ', ligne 1 : Script (355)') > 0, 'où cliquer dans RPG Maker', e0 && e0.analyse.ouCorriger);
        verifier(e1 && /« casse »/.test(e1.analyse.titre) && !e1.analyse.suspect, 'le plantage lu, sans coupable inventé', e1 && e1.analyse.titre);
        verifier(m.gels[0].genre === 'IMAGE FIGÉE' && /logique/.test(m.gels[0].explication), 'le gel et ce qu\'il veut dire');

        titre('③ l\'analyse');
        var a = await analyser("TypeError: Fusion.aura is not a function\n    at Game_Action.apply (http://127.0.0.1/jeu/js/plugins/LesTroisArts.js:120:9)");
        verifier(a.causes.some(function (c) { return c.sur === 'faible' && /existe bien/.test(c.titre) && /FusionElements/.test(c.texte); }), 'Fusion.aura existe (FusionElements) : c\'est « Fusion » qui n\'est pas le bon', a.causes);
        var l120 = fs.readFileSync(F('js', 'plugins', 'LesTroisArts.js'), 'utf8').split(/\r?\n/)[119];
        verifier(a.suspect && a.suspect.plugin === 'LesTroisArts' && a.suspect.extrait.find(function (x) { return x.ici; }).texte === l120.slice(0, 220), 'le code autour : la vraie ligne 120 de LesTroisArts.js');
        plugins(function (t) { return statut(t, 'FusionElements', false); });
        a = await analyser("TypeError: Fusion.aura is not a function\n    at f (js/plugins/LesTroisArts.js:120:9)");
        verifier(a.causes.some(function (c) { return /que dans un plugin éteint/.test(c.titre) && /FusionElements \(éteint, n° \d+\)/.test(c.texte); }), 'FusionElements éteint : « n\'existe que dans un plugin éteint »', a.causes.map(function (c) { return c.titre; }));
        plugins(function (t) { return t; });
        fs.writeFileSync(F('js', 'plugins', 'ZZOutilDuBanc.js'), 'var ZZOutilDuBanc = {};\nZZOutilDuBanc.creuser = function () {};\n');
        a = await analyser("TypeError: ZZOutilDuBanc.creuser is not a function");
        verifier(a.causes.some(function (c) { return /que dans un plugin éteint/.test(c.titre) && /ZZOutilDuBanc \(pas inscrit/.test(c.texte); }), 'un plugin sur le disque mais pas inscrit', a.causes.map(function (c) { return c.texte; }));
        a = await analyser("TypeError: Fusion.aura is not a function");
        verifier(!a.causes.some(function (c) { return /éteint/.test(c.titre); }), 'contre-épreuve : rallumé, il n\'est plus accusé');
        var f1 = await analyser('Error: Failed to load: img/pictures/Pluie1.png'), f2 = await analyser('Error: Failed to load: img/pictures/pluie1.png'), f3 = await analyser('Error: Failed to load: img/pictures/Pluie_du_banc.png');
        verifier(f1.causes[0].titre === 'Les majuscules ne sont pas les mêmes' && /pluie1\.png/.test(f1.causes[0].texte), 'Pluie1.png : les majuscules (le fichier est pluie1.png)');
        verifier(f2.causes[0].titre === 'Le fichier est bien là', 'contre-épreuve : pluie1.png, le bon nom, n\'est pas accusé');
        verifier(f3.causes[0].titre === 'Le fichier n\'existe pas' && /pluie1\.png/.test(f3.causes[0].texte), 'un fichier absent, et des noms proches', f3.causes[0].texte);
        var v1 = await analyser("TypeError: Cannot read property 'height' of undefined"), v2 = await analyser("TypeError: Cannot read properties of undefined (reading 'height')");
        verifier(v1.titre === v2.titre && /« height »/.test(v1.titre), 'le message des deux versions de Chrome se lit pareil', v1.titre);
        var p1 = await analyser("TypeError: Cannot read property 'screenX' of undefined\n at s (js/plugins/GALV_TimedMessagePopups.js:300:20)");
        var p2 = await analyser("TypeError: Cannot read property 'zorglub' of undefined\n at s (js/plugins/GALV_TimedMessagePopups.js:300:20)");
        verifier(p1.causes.some(function (c) { return c.sur === 'connu' && /bulle <c:…>/.test(c.texte); }), 'un piège connu (la bulle GALV sans événement)');
        verifier(!p2.causes.some(function (c) { return c.sur === 'connu'; }), 'contre-épreuve : « zorglub » n\'est pas un piège connu');
        plugins(function (t) { return t.replace(/\n\];\s*$/, ',\n{"name":"LaSagesse","status":true,"description":"","parameters":{}}\n];\n'); });
        a = await analyser('RangeError: Maximum call stack size exceeded');
        verifier(a.causes.some(function (c) { return /deux fois/.test(c.texte) && /LaSagesse/.test(c.texte); }), 'la boucle sans fin : LaSagesse inscrit deux fois', a.causes);
        plugins(function (t) { return t; });
        a = await analyser('RangeError: Maximum call stack size exceeded');
        verifier(!a.causes.some(function (c) { return /deux fois/.test(c.texte); }), 'contre-épreuve : sans doublon, personne n\'est accusé');
        fs.writeFileSync(F('js', 'plugins', 'ZZCasseDuBanc.js'), 'var a = (;\n');
        a = await analyser("SyntaxError: Unexpected token ';'\n at js/plugins/ZZCasseDuBanc.js:1:10");
        verifier(a.causes.some(function (c) { return /ZZCasseDuBanc ne se compile pas/.test(c.titre); }), 'un plugin qui ne se compile pas', a.causes);
        a = await analyser("TypeError: Cannot read property 'name' of null — LaSagesse.js, ligne 147");
        verifier(a.suspect && a.suspect.plugin === 'LaSagesse' && a.suspect.ligne === 147 && a.suspect.extrait, 'l\'écran d\'erreur du mouchard (« — LaSagesse.js, ligne 147 ») : le plugin et son code');
        var noteMal = JSON.parse(fs.readFileSync(F('data', 'States.json'), 'utf8'))[24].note;
        var codeMal = (noteMal.split(/<Custom Passive Condition>/i)[1] || '').split(/<\/Custom Passive Condition>/i)[0];
        a = await analyser("TypeError: Cannot read property 'x' of undefined\n at eval (eval at Game_BattlerBase.passiveCondition (js/plugins/YEP_AutoPassiveStates.js:600:5), <anonymous>:1:1)", { silencieuse: true, titre: 'PASSIVE STATE CUSTOM CONDITION ERROR', code: codeMal });
        verifier(codeMal.trim().length > 6 && a.causes.some(function (c) { return /est ici/.test(c.titre) && /État 24 « Maladresse » \(sa note\)/.test(c.texte); }) && a.ouCorriger === 'Base de données (F9) → États → n° 24', 'le code d\'une note : retrouvé (État 24 « Maladresse », sa note), où cliquer', a.causes.map(function (c) { return c.texte; }));
        verifier(!a.causes.some(function (c) { return /personnage introuvable/i.test(c.texte); }), 'dans le code d\'une note, « x » n\'est pas un personnage introuvable');
        a = await analyser("TypeError: y is undefined", { silencieuse: true, titre: 'PASSIVE STATE CUSTOM CONDITION ERROR', code: 'zorglubDuBanc.estLa === quarante2' });
        verifier(!a.causes.some(function (c) { return /est ici/.test(c.titre); }), 'contre-épreuve : un code qui n\'est nulle part n\'est pas « retrouvé »');
        var vide = await post('/api/erreurs/analyser', { texte: '  ' });
        verifier(vide.code === 400, 'un texte vide : refusé');

        titre('④ vider');
        var vd = (await post('/api/erreurs/vider', {})).json;
        verifier(fs.readFileSync(F('mouchard.txt'), 'utf8') === '' && vd.copie && /IMAGE FIGÉE/.test(fs.readFileSync(vd.copie, 'utf8')), 'mouchard.txt vidé, une copie gardée');
        fs.writeFileSync(F('mouchard.txt'), texteSil + '\n' + texteFichier + '\n');

        titre('⑤ la page');
        var page = await contexte.newPage();
        var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
        page.on('dialog', function (d) { d.accept(); });
        await page.goto(U + '/');
        verifier(await page.locator('a[href="/erreurs"]').count() === 1, 'l\'accueil a la carte des erreurs');
        await page.goto(U + '/erreurs');
        await page.waitForFunction(function () { return document.querySelectorAll('#notees .erreur').length >= 4; }, null, { timeout: 30000 });
        var sources = await page.$$eval('#notees .erreur .source', function (l) { return l.map(function (x) { return x.textContent; }); });
        verifier(sources.some(function (s) { return /ce navigateur/.test(s); }) && sources.some(function (s) { return /mouchard\.txt/.test(s); }), 'les deux : la mémoire du navigateur (le jeu joué ici) et mouchard.txt', sources);
        var carte = await page.locator('#notees .erreur').first().textContent();
        var silTxt = await page.locator('#notees .erreur.silencieuse').first().textContent();
        verifier(/🤫 silencieuse/.test(silTxt) && /n'est pas une fonction/.test(silTxt) && /📍 Carte \d+/.test(silTxt) && /défini nulle part/.test(silTxt) && /⌨/.test(silTxt), 'la silencieuse : 🤫, le titre, 📍 où, la cause, le code', silTxt.slice(0, 300));
        await page.fill('#colle', "TypeError: Cannot read property 'screenX' of undefined\n    at Sprite.update (js/plugins/GALV_TimedMessagePopups.js:300:20)");
        await page.click('#btnAnalyser');
        await page.waitForSelector('#analyseCollee .erreur');
        var col = await page.textContent('#analyseCollee');
        verifier(/« screenX »/.test(col) && /Déjà rencontré/.test(col) && /GALV_TimedMessagePopups\.js, ligne 300/.test(col), 'une erreur collée, expliquée, avec le code');
        await page.locator('#analyseCollee .erreur button', { hasText: '📝' }).click();
        await page.fill('#dcTexte', 'Corrige ça');
        await page.click('#dcEnvoyer');
        await page.waitForSelector('#dcResultat', { state: 'visible' });
        var dem = fs.readFileSync(F('docs', 'DEMANDES.md'), 'utf8');
        verifier(/Les erreurs du jeu/.test(dem) && /screenX/.test(dem) && /```/.test(dem), '📝 Demander : écrit, avec l\'erreur', dem.slice(-300));
        verifier(erreursPage.length === 0, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        copie.nettoyer();
        var mAp = fs.existsSync(copie.vrai('mouchard.txt')) ? fs.readFileSync(copie.vrai('mouchard.txt')) : null;
        verifier(fs.readFileSync(copie.vrai('js', 'plugins.js')).equals(avant.p) && ((!mAp && !avant.m) || (mAp && avant.m && mAp.equals(avant.m))), 'le vrai projet est intact (plugins.js, mouchard.txt)');
        T.fin();
    }
})();
