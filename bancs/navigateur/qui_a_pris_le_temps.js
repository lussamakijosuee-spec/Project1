/*
 * QUI A PRIS LE TEMPS (LeMouchard.js v1.1)
 * ---------------------------------------------------------------------------
 * Le mouchard de JOKO (2026-12-05) : « IMAGE FIGÉE 1.5 s · troupe 559 « ordo » · tour 2 · ludwing · Attaque #1 ·
 * la dernière image : logique 1459 ms » — sans dire quoi. Pas reproduit ici (ni la réflexion d'ordo, ni sa page à 50 %).
 * Maintenant une image figée dit qui a pris le temps : un chrono par grand morceau, et sur PC le profileur de V8.
 *
 *   ① en combat, le profileur écoute (ici celui du banc, par le protocole de Chromium, à la place de celui de NW.js) ;
 *   ② chaque image a ses chronos : BattleManager, la fenêtre d'état, le décor du combat ;
 *   ③ un gel planté dans le coup (une boucle de 1,8 s dans executeDamage) : la ligne dit « Game_Action.apply »,
 *      et le profileur nomme la fonction (« __boucleDuBanc ») ; puis il repart ;
 *   ④ contre-épreuve : un gel hors des morceaux (dans Scene_Battle.update) ne nomme pas le coup, il dit « hors des morceaux » ;
 *   ⑤ contre-épreuve : sans profileur (en ligne), la ligne n'a que les chronos ;
 *   ⑥ lireProfil : la fonction la plus profonde hors du moteur de MV (LaSagesse.noter, pas rpg_objects.js), le
 *      ramasse-miettes compté à part, un échantillon plus vieux que le gel ignoré ;
 *   ⑦ les chronos coûtent peu : la logique d'une image, mouchard allumé contre éteint ;
 *   ⑧ aucune erreur dans la page, le combat continue.
 *
 *   node bancs/navigateur/qui_a_pris_le_temps.js
 */
'use strict';
var { chromium } = require('playwright');
var http = require('http'), fs = require('fs'), path = require('path');
var RACINE = path.join(__dirname, '..', '..');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.ttf': 'font/ttf', '.woff': 'font/woff', '.otf': 'font/otf' };
var serveur = http.createServer(function (req, res) {
    var f = path.join(RACINE, decodeURIComponent(req.url.split('?')[0]));
    if (f.indexOf(RACINE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
});
var erreurs = [];

(async function () {
    var ok = 0, ko = 0, nav = null, page = null;
    function V(t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } }
    console.log('QUI A PRIS LE TEMPS');
    setTimeout(function () { console.log('   ✗ le banc dépasse 8 minutes : arrêté'); process.exit(2); }, 480000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        // le profileur du banc : celui de Chromium, par son protocole (NW.js prend celui de Node, le même V8)
        var cdp = await page.context().newCDPSession(page), demarrages = 0;
        await cdp.send('Profiler.enable');
        await cdp.send('Profiler.setSamplingInterval', { interval: 2000 });
        await page.exposeFunction('__cdpDemarrer', async function () { demarrages++; await cdp.send('Profiler.start'); });
        await page.exposeFunction('__cdpArreter', async function () { var r = await cdp.send('Profiler.stop'); return r.profile; });

        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            Mouchard.vider(); Mouchard.ipsMin = 0;               // ce conteneur tourne à ~10 images/s : « le jeu rame » n'est pas d'ici
            Mouchard._profileur = { demarrer: function () { window.__cdpDemarrer(); }, arreter: function (rappel) { window.__cdpArreter().then(rappel, function () { rappel(null); }); } };
            DataManager.setupNewGame(); $gameParty._actors = [1, 3, 4, 2, 6]; SceneManager.goto(Scene_Map);
        });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { BattleManager.setup(1, true, true); $gameTroop.members().forEach(function (e) { e._mhpBanc = true; e.addParam(0, 50000); e.recoverAll(); }); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Battle' && BattleManager._phase === 'input' && SceneManager.isCurrentSceneStarted() && ImageManager.isReady(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            Mouchard.vider();
            window.__boucleDuBanc = function (ms) { var t = performance.now(); while (performance.now() - t < ms) { } };
            window.__ailleurs = function (ms) { var t = performance.now(); while (performance.now() - t < ms) { } };
            // un tour : chacun attaque, par les fenêtres de MV (le gel se plante avant)
            window.__tour = function () {
                if (BattleManager._phase !== 'input' || !SceneManager.isCurrentSceneStarted()) return false;
                var S = SceneManager._scene;
                $gameParty.battleMembers().forEach(function (a) { a.clearActions(); a.setAction(0, new Game_Action(a)); a.action(0).setAttack(); a.action(0).setTarget(0); });
                [S._actorCommandWindow, S._partyCommandWindow, S._skillWindow, S._itemWindow, S._actorWindow, S._enemyWindow].forEach(function (w) { if (w) w.deactivate(); });
                S.endCommandSelection(); BattleManager.clearActor(); BattleManager.startTurn();
                return true;
            };
        });
        await page.waitForTimeout(500);

        console.log(' ① le profileur écoute en combat');
        V('il a démarré au début du combat ou à la saisie', demarrages >= 1, demarrages + ' démarrage(s)');

        console.log(' ② les chronos de chaque image');
        var ch = await page.evaluate(function () { return Mouchard.chronos(); });
        var cles = Object.keys(ch);
        V('BattleManager a ses chronos (à la saisie, ce qu\'il fait)', cles.some(function (k) { return /^BattleManager\./.test(k); }), cles.length + ' morceaux · ' + cles.filter(function (k) { return /^BattleManager\./.test(k); }).slice(0, 3).join(', '));
        V('le décor du combat (Spriteset_Battle) a le sien', cles.indexOf('Spriteset_Battle') >= 0);
        V('la fenêtre d\'état aussi', cles.some(function (k) { return /Window_BattleStatus/.test(k); }), cles.filter(function (k) { return /Window/.test(k); }).slice(0, 4).join(', '));

        console.log(' ③ un gel planté dans le coup');
        await page.waitForFunction(function () { return Mouchard.profileurEcoute(); }, null, { timeout: 30000 });
        await page.evaluate(function () {
            var u = Game_Action.prototype.executeDamage, fait = false;
            Game_Action.prototype.executeDamage = function () { if (!fait) { fait = true; __boucleDuBanc(1800); } return u.apply(this, arguments); };
            window.__rendreDegats = function () { Game_Action.prototype.executeDamage = u; };
            __tour();
        });
        await page.waitForFunction(function () { return Mouchard.gels().some(function (g) { return g.genre === 'image'; }); }, null, { timeout: 120000 });
        await page.waitForFunction(function () { return Mouchard.gels().some(function (g) { return g.genre === 'image' && /le profileur/.test(g.calcul); }); }, null, { timeout: 30000 }).catch(function () { });
        var g1 = await page.evaluate(function () { __rendreDegats(); var g = Mouchard.gels().filter(function (x) { return x.genre === 'image'; })[0]; return g && { ligne: Mouchard.ligne(g), calcul: g.calcul }; });
        console.log('      ' + (g1 ? g1.ligne : '(rien)'));
        var mApply = g1 && /Game_Action\.apply (\d+) ms/.exec(g1.calcul);
        V('la ligne dit « Game_Action.apply » et son temps', !!mApply && Number(mApply[1]) >= 1500, mApply ? mApply[0] : '');
        var mProf = g1 && /le profileur : [^,]*__boucleDuBanc[^,]* (\d+) ms/.exec(g1.calcul);
        V('pas une fonction du navigateur (« now »)', !!g1 && !/ now \d/.test(g1.calcul));
        V('le profileur nomme la fonction qui calculait', !!mProf && Number(mProf[1]) >= 1400, mProf ? mProf[0] : '');
        await page.waitForFunction(function () { return BattleManager._phase === 'input' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        var d0 = demarrages;
        await page.waitForTimeout(300);
        V('le profileur repart après le gel', demarrages >= 3, demarrages + ' démarrages');

        console.log(' ④ contre-épreuve : un gel hors des morceaux');
        await page.waitForFunction(function () { return Mouchard.profileurEcoute(); }, null, { timeout: 30000 });
        await page.evaluate(function () {
            Mouchard.vider();
            var u = Scene_Battle.prototype.update;
            Scene_Battle.prototype.update = function () { Scene_Battle.prototype.update = u; __ailleurs(1800); return u.apply(this, arguments); };
        });
        await page.waitForFunction(function () { return Mouchard.gels().some(function (g) { return g.genre === 'image'; }); }, null, { timeout: 120000 });
        await page.waitForFunction(function () { return Mouchard.gels().some(function (g) { return /le profileur/.test(g.calcul); }); }, null, { timeout: 30000 }).catch(function () { });
        var g2 = await page.evaluate(function () { var g = Mouchard.gels().filter(function (x) { return x.genre === 'image'; })[0]; return g && g.calcul; });
        console.log('      ' + g2);
        V('il ne nomme pas le coup', !!g2 && !/Game_Action\.apply/.test(g2));
        V('il dit « hors des morceaux »', !!g2 && /hors des morceaux (\d+) ms/.test(g2) && Number(/hors des morceaux (\d+)/.exec(g2)[1]) >= 1500);
        V('le profileur nomme l\'autre fonction', !!g2 && /__ailleurs/.test(g2) && !/__boucleDuBanc/.test(g2));

        console.log(' ⑤ contre-épreuve : sans profileur (en ligne)');
        await page.evaluate(function () {
            Mouchard.vider(); Mouchard._profileur = null;
            var u = Game_Action.prototype.executeDamage, fait = false;
            Game_Action.prototype.executeDamage = function () { if (!fait) { fait = true; __boucleDuBanc(1800); } return u.apply(this, arguments); };
            window.__rendreDegats = function () { Game_Action.prototype.executeDamage = u; };
            __tour();
        });
        await page.waitForFunction(function () { return Mouchard.gels().some(function (g) { return g.genre === 'image'; }); }, null, { timeout: 120000 });
        await page.waitForTimeout(1500);
        var g3 = await page.evaluate(function () { __rendreDegats(); var g = Mouchard.gels().filter(function (x) { return x.genre === 'image'; })[0]; return g && g.calcul; });
        console.log('      ' + g3);
        V('les chronos y sont', !!g3 && /Game_Action\.apply/.test(g3));
        V('pas de ligne du profileur', !!g3 && !/le profileur/.test(g3));

        console.log(' ⑥ lire un profil');
        var lu = await page.evaluate(function () {
            function n(id, nom, url, ligne, enfants) { return { id: id, callFrame: { functionName: nom, url: url, lineNumber: ligne, columnNumber: 0, scriptId: '0' }, children: enfants || [] }; }
            var nodes = [n(1, '(root)', '', -1, [2, 6, 7]), n(2, 'updateMain', 'http://x/js/rpg_managers.js', 10, [3]), n(3, 'noter', 'http://x/js/plugins/LaSagesse.js', 146, [4]),
                n(4, 'Game_Action.evalDamageFormula', 'http://x/js/rpg_objects.js', 1500, [5]), n(5, 'param', 'http://x/js/rpg_objects.js', 2000), n(6, '(garbage collector)', '', -1), n(7, 'vieux', 'http://x/js/plugins/Vieux.js', 1)];
            var samples = [], deltas = [];
            samples.push(7); deltas.push(0);                                          // un vieux, 3 s avant
            for (var i = 0; i < 600; i++) { samples.push(i % 2 ? 4 : 5); deltas.push(i === 0 ? 3000000 : 1000); }
            for (var j = 0; j < 80; j++) { samples.push(6); deltas.push(1000); }
            samples.push(1); deltas.push(1000);
            var profil = { nodes: nodes, samples: samples, timeDeltas: deltas, startTime: 0, endTime: 0 };
            return { court: Mouchard.lireProfil(profil, 900), long: Mouchard.lireProfil(profil, 5000) };
        });
        console.log('      ' + lu.court);
        V('la fonction la plus profonde hors du moteur : noter (LaSagesse.js:147)', /noter \(LaSagesse\.js:147\) (\d+) ms/.test(lu.court) && Number(/noter \(LaSagesse\.js:147\) (\d+)/.exec(lu.court)[1]) >= 550, '');
        V('pas rpg_objects.js', !/rpg_objects/.test(lu.court));
        V('le ramasse-miettes compté à part', /mémoire \(ramasse-miettes\) 8\d ms/.test(lu.court));
        V('un échantillon plus vieux que le gel ignoré (et compté sur une fenêtre plus longue)', !/vieux/.test(lu.court) && /vieux \(Vieux\.js:2\) 3000 ms/.test(lu.long), lu.long);

        console.log(' ⑦ les chronos coûtent peu');
        var cout = await page.evaluate(async function () {
            function mesure(eteint) {
                Mouchard._eteint = eteint;
                var S = SceneManager._scene, t = performance.now();
                for (var i = 0; i < 300; i++) S.update();
                return (performance.now() - t) / 300;
            }
            mesure(false); mesure(true);
            var on = 0, off = 0;
            for (var k = 0; k < 3; k++) { off += mesure(true); on += mesure(false); }
            Mouchard._eteint = false;
            return { on: on / 3, off: off / 3 };
        });
        V('une image de combat : moins de 0,5 ms de plus', cout.on - cout.off < 0.5, 'allumé ' + cout.on.toFixed(2) + ' ms, éteint ' + cout.off.toFixed(2) + ' ms');

        console.log(' ⑧ le combat continue');
        var fin = await page.evaluate(function () { return { tour: $gameTroop.turnCount(), scene: SceneManager._scene.constructor.name }; });
        V('le combat est toujours là, au tour 2 ou plus', fin.scene === 'Scene_Battle' && fin.tour >= 2, 'tour ' + fin.tour);
        V('aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (nav) await nav.close();
        serveur.close();
        console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles passent');
        process.exit(ko ? 1 : 0);
    }
})();
