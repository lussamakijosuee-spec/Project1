/*
 * LES GELS (CombatFluide.js v1.1 ⑥ et LeMouchard.js v1.0)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-05 : « des gros moments de lag où ça fait une action et que ça bouge pas pendant
 * plusieurs secondes […] même en ligne », puis « Le mouchard » et « Une animation n'attend que ses images ».
 *
 *   ① une animation dont les images sont prêtes joue même si une AUTRE image charge encore ;
 *      contre-épreuve : CombatFluide coupé, elle attend (le gel d'avant : Desktop_Updates attend tout) ;
 *   ② une animation dont l'image est en erreur repasse par le contrôle d'avant, sans planter ;
 *   ③ le mouchard note une image figée (le jeu bloqué 1,8 s en plein combat) : où, la troupe, le calcul ;
 *      contre-épreuves : bloqué 0,6 s, rien ; un onglet caché pendant le blocage, rien ;
 *   ④ le mouchard note un combat où rien ne bouge (la pause du journal) et dit ce qu'il attend ;
 *      une chute de boss n'en est pas un (v1.2 ; contre-épreuve : sans compter l'effet, notée) ;
 *      contre-épreuve : la même pause, le jeu qui rame (trop peu d'images), n'en est pas un ;
 *      contre-épreuve : une animation qui joue vraiment, aussi longtemps, n'est pas un gel ;
 *   ⑤ une animation qui attend son image est nommée dans le gel ;
 *   ⑥ les gels sont gardés dans le navigateur ; Maj+F7 les montre, Maj+F7 les cache ;
 *   ⑧ le jeu rame : sous ipsMin images par seconde, noté une fois par combat ; contre-épreuve : au-dessus, rien ;
 *   ⑦ aucune erreur dans la page.
 *
 *   node bancs/navigateur/les_gels.js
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
    console.log('LES GELS');
    setTimeout(function () { console.log('   ✗ le banc dépasse 8 minutes : arrêté'); process.exit(2); }, 480000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { Mouchard.vider(); DataManager.setupNewGame(); $gameParty._actors = [1, 3, 4, 2, 6]; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Battle' && BattleManager._phase === 'input' && SceneManager.isCurrentSceneStarted() && ImageManager.isReady(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            Mouchard.vider();
            Mouchard.ipsMin = 0;                                // ce conteneur tourne à ~10 images/s : « le jeu rame » se teste à part (⑧)
            window.__assez = function (t0, f0) { return performance.now() - t0 > 2200 && Graphics.frameCount - f0 > 100; };   // 1,5 s à 60 images/s : 90 images
            window.__lent = function (ms) {                     // chaque image du combat calcule ms millisecondes (le jeu rame)
                if (window.__lentU) { Scene_Battle.prototype.update = window.__lentU; window.__lentU = null; }
                if (!ms) return;
                var u = window.__lentU = Scene_Battle.prototype.update;
                Scene_Battle.prototype.update = function () { var t = performance.now(); while (performance.now() - t < ms) { } return u.apply(this, arguments); };
            };
            // une image « coincée » : elle ne finit jamais de charger (une grosse image en ligne, un disque lent)
            window.__coincee = function () { var b = new Bitmap(); b._loadingState = 'decoding'; b._decodeAfterRequest = true; b._url = 'img/animations/Coincee.png'; return b; };
            window.__bloquer = function (ms, cacher) {          // la prochaine image du combat calcule ms millisecondes
                var u = Scene_Battle.prototype.update;
                Scene_Battle.prototype.update = function () {
                    Scene_Battle.prototype.update = u;
                    var t = performance.now(); while (performance.now() - t < ms) { }
                    if (cacher) document.dispatchEvent(new Event('visibilitychange'));
                    return u.apply(this, arguments);
                };
            };
            window.__anim = function () {                     // une animation sur le premier ennemi, son sprite
                var sp = SceneManager._scene._spriteset, es = sp._enemySprites[0];
                es.startAnimation($dataAnimations[1], false, 0);
                return es._animationSprites[es._animationSprites.length - 1];
            };
        });

        // les images de l'animation d'essai, chargées d'abord
        await page.evaluate(function () { var a = $dataAnimations[1]; ImageManager.loadAnimation(a.animation1Name, a.animation1Hue); ImageManager.loadAnimation(a.animation2Name, a.animation2Hue); });
        await page.waitForFunction(function () { return ImageManager.isReady(); }, null, { timeout: 60000 });

        // ① une animation n'attend que ses images
        var r1 = await page.evaluate(function () {
            ImageManager.cache.setItem('coincee', __coincee());
            var a = __anim();
            return { pretGlobal: ImageManager.isReady(), pret: a.isReady(), d: a._duration };
        });
        await page.waitForTimeout(2500);
        var r1b = await page.evaluate(function () {
            var sp = SceneManager._scene._spriteset, es = sp._enemySprites[0], a = es._animationSprites[es._animationSprites.length - 1];
            return { joue: !a || a._duration < 1000, d: a ? a._duration : 0, fini: !a || !a.isPlaying() };
        });
        V('① une autre image charge encore (le cache n\'est pas prêt), l\'animation est prête', !r1.pretGlobal && r1.pret, JSON.stringify(r1));
        V('① elle joue : sa durée descend', r1b.fini || r1b.d < r1.d, r1.d + ' → ' + r1b.d);
        var r1c = await page.evaluate(function () {
            CombatFluide._eteint = true;
            var a = __anim(), d = a._duration, p = a.isReady();
            window.__a1c = { a: a, d: d };
            return { pret: p, d: d };
        });
        await page.waitForTimeout(2500);
        var r1d = await page.evaluate(function () { var a = __a1c.a; var o = { d: a._duration }; CombatFluide._eteint = false; return o; });
        V('① contre-épreuve : CombatFluide coupé, elle attend toutes les images (le gel d\'avant)', !r1c.pret && r1d.d === r1c.d, r1c.d + ' → ' + r1d.d);

        // ② une image en erreur
        var r2 = await page.evaluate(function () {
            delete ImageManager.cache._inner.coincee;
            var a = __a1c.a, b = a._bitmap1, avant = b._loadingState;
            b._loadingState = 'error';
            function essai() { try { return 'prête : ' + a.isReady(); } catch (e) { return 'erreur : ' + e.message; } }
            var o = { allume: essai() };
            CombatFluide._eteint = true; o.eteint = essai(); CombatFluide._eteint = false;
            b._loadingState = avant;
            return o;
        });
        V('② une image en erreur : la même réponse qu\'avant (l\'erreur de MV, pas une attente sans fin)', r2.allume === r2.eteint && /Failed to load/.test(r2.allume), JSON.stringify(r2));
        await page.waitForFunction(function () { return !SceneManager._scene._spriteset.isAnimationPlaying(); }, null, { timeout: 60000 });

        // ③ l'image figée
        await page.evaluate(function () { Mouchard.vider(); __bloquer(1800); });
        await page.waitForFunction(function () { return Mouchard.gels().length > 0; }, null, { timeout: 30000 }).catch(function () { });
        var r3 = await page.evaluate(function () { return Mouchard.gels(); });
        var g3 = r3[0] || {};
        V('③ le jeu bloqué 1,8 s en combat : une image figée est notée', r3.length === 1 && g3.genre === 'image' && g3.ms >= 1700, JSON.stringify(g3).slice(0, 300));
        V('③ elle dit où : la troupe, le tour', /combat · troupe 1 « .*» · tour 0/.test(g3.ou || ''), g3.ou);
        V('③ elle dit ce qui a pris le temps dans la dernière image', /logique \d+ ms, dessin \d+ ms/.test(g3.calcul || '') && Number((g3.calcul.match(/logique (\d+)/) || [])[1]) >= 1700, g3.calcul);
        await page.evaluate(function () { Mouchard.vider(); __bloquer(600); });
        await page.waitForTimeout(2500);
        V('③ contre-épreuve : bloqué 0,6 s, rien n\'est noté', (await page.evaluate(function () { return Mouchard.gels().length; })) === 0);
        await page.evaluate(function () { __bloquer(1800, true); });
        await page.waitForTimeout(3000);
        V('③ contre-épreuve : un onglet caché pendant ce temps n\'est pas un gel', (await page.evaluate(function () { return Mouchard.gels().length; })) === 0);

        // ④ rien ne bouge : la pause du journal, en pleine action
        await page.evaluate(function () {
            Mouchard.vider();
            var w = SceneManager._scene;
            [w._actorCommandWindow, w._partyCommandWindow].forEach(function (x) { x.deactivate(); x.close(); });
            window.__phase = BattleManager._phase;
            window.__bmU = BattleManager.update; BattleManager.update = function () { };   // la phase « action » sans action : le combat ne la joue pas
            BattleManager._phase = 'action';
            BattleManager._logWindow._waitCount = 100000;
            window.__t0 = performance.now(); window.__f0 = Graphics.frameCount;
        });
        await page.waitForFunction(function () { return __assez(__t0, __f0); }, null, { timeout: 60000 });
        var r4 = await page.evaluate(function () {
            BattleManager._logWindow._waitCount = 0; BattleManager._phase = 'banc';
            SceneManager._scene.update();
            return Mouchard.gels();
        });
        var g4 = r4[0] || {};
        V('④ un combat où rien ne bouge plus de 1,5 s pendant une action est noté', r4.length === 1 && g4.genre === 'immobile' && g4.ms >= 1500, JSON.stringify(g4).slice(0, 300));
        V('④ il dit ce que le combat attendait : la pause du journal', /la pause du journal/.test(g4.attend || ''), g4.attend);

        // ④ contre-épreuve : la même pause, mais le jeu rame (150 ms par image) : trop peu d'images pour un « rien ne bouge »
        await page.evaluate(function () {
            Mouchard.vider(); BattleManager._phase = 'action'; BattleManager._logWindow._waitCount = 100000;
            __lent(150); window.__t0 = performance.now();
        });
        await page.waitForFunction(function () { return performance.now() - __t0 > 2500; }, null, { timeout: 60000 });
        var r4c = await page.evaluate(function () {
            __lent(0); BattleManager._logWindow._waitCount = 0; BattleManager._phase = 'banc';
            SceneManager._scene.update();
            return Mouchard.gels();
        });
        V('④ contre-épreuve : une pause qui ne paraît longue que parce que le jeu rame n\'est pas un « rien ne bouge »', r4c.length === 0, JSON.stringify(r4c).slice(0, 200));

        // ④ v1.2 : une chute (celle d'un boss : autant d'images que son image est haute) n'est pas un gel — Kevératus, chez JOKO
        await page.evaluate(function () {
            Mouchard.vider(); BattleManager._phase = 'action'; BattleManager._logWindow._waitCount = 100000;
            var sp = SceneManager._scene._spriteset._enemySprites[0];
            window.__chute = sp; sp._effectType = 'bossCollapse'; sp._effectDuration = 100000;
            sp.updateBossCollapse = function () { };   // elle dure tout le temps du contrôle
            window.__t0 = performance.now(); window.__f0 = Graphics.frameCount;
        });
        await page.waitForFunction(function () { return __assez(__t0, __f0); }, null, { timeout: 60000 });
        var r4d = await page.evaluate(function () {
            BattleManager._logWindow._waitCount = 0; BattleManager._phase = 'banc';
            SceneManager._scene.update();
            var g = Mouchard.gels();
            __chute._effectType = null; __chute._effectDuration = 0; delete __chute.updateBossCollapse; __chute.opacity = 255; __chute.blendMode = 0; __chute.setBlendColor([0, 0, 0, 0]);
            return g;
        });
        V('④ une chute de boss qui dure n\'est pas un « rien ne bouge » (v1.2)', r4d.length === 0, JSON.stringify(r4d).slice(0, 200));
        // contre-épreuve : la même chute, le mouchard v1.1 (l'effet ne compte pas) la noterait
        await page.evaluate(function () {
            Mouchard.vider(); BattleManager._phase = 'action'; BattleManager._logWindow._waitCount = 100000;
            var ss = SceneManager._scene._spriteset; window.__isEff = ss.isEffecting; ss.isEffecting = function () { return false; };
            var sp = ss._enemySprites[0]; sp._effectType = 'bossCollapse'; sp._effectDuration = 100000; sp.updateBossCollapse = function () { };
            window.__t0 = performance.now(); window.__f0 = Graphics.frameCount;
        });
        await page.waitForFunction(function () { return __assez(__t0, __f0); }, null, { timeout: 60000 });
        var r4e = await page.evaluate(function () {
            BattleManager._logWindow._waitCount = 0; BattleManager._phase = 'banc';
            SceneManager._scene.update();
            var g = Mouchard.gels(), ss = SceneManager._scene._spriteset, sp = ss._enemySprites[0];
            ss.isEffecting = __isEff; sp._effectType = null; sp._effectDuration = 0; delete sp.updateBossCollapse; sp.opacity = 255; sp.blendMode = 0; sp.setBlendColor([0, 0, 0, 0]);
            return g;
        });
        V('④ contre-épreuve : sans compter l\'effet, la même chute serait notée', r4e.length === 1 && r4e[0].genre === 'immobile', JSON.stringify(r4e).slice(0, 200));

        // ④ contre-épreuve : une animation qui joue vraiment n'est pas un gel
        await page.evaluate(function () {
            Mouchard.vider();
            BattleManager._phase = 'action';
            var a = __anim(), d0 = a._duration;              // elle joue (ses images sont là), en boucle, aussi longtemps qu'il faut
            window.__aLong = a; window.__t0 = performance.now(); window.__f0 = Graphics.frameCount;
            window.__boucle = setInterval(function () { if (a._duration < 4) a._duration = d0; }, 20);
        });
        await page.waitForFunction(function () { return __assez(__t0, __f0); }, null, { timeout: 60000 });
        var r4b = await page.evaluate(function () { clearInterval(__boucle); var n = Mouchard.gels().length; BattleManager._phase = 'banc'; return { n: n, joue: __aLong.isPlaying() && __aLong.isReady(), arret: !!SceneManager._stopped }; });
        V('④ contre-épreuve : une animation qui joue 2 s n\'est pas un gel', r4b.n === 0 && r4b.joue && !r4b.arret, JSON.stringify(r4b));
        await page.waitForFunction(function () { return !SceneManager._scene._spriteset.isAnimationPlaying(); }, null, { timeout: 60000 }).catch(async function () {
            console.log('     (animations encore là : ' + await page.evaluate(function () { var sp = SceneManager._scene._spriteset; return JSON.stringify(sp._enemySprites.concat(sp._actorSprites).map(function (s) { return (s._animationSprites || []).map(function (a) { return a._duration + '/' + a.isReady(); }); })); }) + ')');
        });

        // ⑤ une animation qui attend SON image
        await page.evaluate(function () {
            Mouchard.vider(); BattleManager._phase = 'action';
            var a = __anim(); a._bitmap1 = __coincee(); a._duration = 100000;
            window.__aC = a; window.__t0 = performance.now(); window.__f0 = Graphics.frameCount;
        });
        await page.waitForFunction(function () { return __assez(__t0, __f0); }, null, { timeout: 60000 });
        var r5 = await page.evaluate(function () {
            __aC._bitmap1 = ImageManager.loadAnimation($dataAnimations[1].animation1Name); __aC._duration = 1;
            BattleManager._phase = 'banc'; SceneManager._scene.update();
            BattleManager.update = __bmU;
            return Mouchard.gels();
        });
        var g5 = r5[0] || {};
        V('⑤ une animation qui attend son image : le gel la nomme', r5.length === 1 && /une animation attend ses images \(Coincee\.png/.test(g5.attend || ''), (g5.attend || '').slice(0, 160));

        // ⑥ gardés, et Maj+F7
        var r6 = await page.evaluate(function () {
            var o = { garde: 0, ouvert: false, ferme: false, texte: '' };
            try { o.garde = JSON.parse(localStorage.getItem('Project1-mouchard') || '[]').length; } catch (e) { }
            document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 118, shiftKey: true }));
            var s = SceneManager._scene, f = s.children.filter(function (c) { return c.constructor.name === 'Sprite_Mouchard'; })[0];
            o.ouvert = !!f;
            if (f) { f.update(); o.texte = Mouchard.ligne(Mouchard.gels()[0]); }
            document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 118, shiftKey: true }));
            o.ferme = !s.children.some(function (c) { return c.constructor.name === 'Sprite_Mouchard'; });
            o.etiquettes = window.AtelierDeTest ? !!AtelierDeTest.etiquettes : false;
            return o;
        });
        V('⑥ le gel est gardé dans le navigateur', r6.garde === 1, r6.garde + ' gardé(s)');
        V('⑥ Maj+F7 montre les gels, Maj+F7 les cache', r6.ouvert && r6.ferme, r6.texte.slice(0, 160));
        V('⑥ Maj+F7 n\'allume pas les étiquettes de l\'atelier de test (F7)', !r6.etiquettes);

        // ⑧ le jeu rame : deux secondes sous ipsMin images par seconde, une fois par combat
        await page.evaluate(function () { Mouchard.vider(); Mouchard.ipsMin = 1; SceneManager._scene._mouchardLent = false; window.__t0 = performance.now(); });   // (au début du combat, à ~10 images/s, il l'a déjà noté une fois)
        await page.waitForFunction(function () { return performance.now() - __t0 > 2600; }, null, { timeout: 30000 });
        var r8a = await page.evaluate(function () { return Mouchard.gels().length; });
        V('⑧ contre-épreuve : au-dessus du seuil (1 image/s), rien n\'est noté', r8a === 0, r8a + ' noté(s)');
        await page.evaluate(function () { Mouchard.ipsMin = 1000; window.__t0 = performance.now(); });
        await page.waitForFunction(function () { return performance.now() - __t0 > 5000; }, null, { timeout: 30000 });
        var r8 = await page.evaluate(function () { Mouchard.ipsMin = 0; return Mouchard.gels(); });
        var g8 = r8[0] || {};
        V('⑧ sous le seuil : « le jeu rame » est noté, avec ses images par seconde et ce que coûte une image', g8.genre === 'lent' && g8.ips > 0 && /par image, en moyenne : logique \d+ ms, dessin \d+ ms/.test(g8.calcul || '') && /LE JEU RAME \(\d+ images\/s\)/.test(await page.evaluate(function (g) { return Mouchard.ligne(g); }, g8)), JSON.stringify(g8).slice(0, 200));
        V('⑧ une seule fois par combat (5 s sous le seuil)', r8.length === 1, r8.length + ' noté(s)');
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.message ? e.message.split('\n')[0] : e));
    }
    if (page) { try { var arret = await page.evaluate(function () { return SceneManager._stopped ? (Graphics._errorPrinter ? Graphics._errorPrinter.innerText.slice(0, 200) : 'arrêté') : ''; }); if (arret) erreurs.push(arret); } catch (e) { } }
    V('⑦ aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));
    console.log('\n   ' + ok + ' vert · ' + ko + ' rouge');
    if (nav) await nav.close();
    serveur.close();
    process.exit(ko ? 1 : 0);
})();
