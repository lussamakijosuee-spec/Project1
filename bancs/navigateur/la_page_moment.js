/*
 * BANC NAVIGATEUR — UNE PAGE « MOMENT » NE FIGE PLUS LE COMBAT (CombatFluide v1.2, 2026-12-05)
 * ---------------------------------------------------------------------------
 * JOKO, contre ordo : « C'est figé ». La page 2 de la troupe 559 (« ordo à 50 % », vide, portée
 * « Moment ») se relançait à chaque image dès qu'ordo passait sous la moitié de ses PV : tant qu'un
 * événement de troupe tourne, MV fait attendre le combat.
 *
 *   ① ordo à 48 % : le combat arrive à la saisie ;
 *   ② contre-épreuve : la règle coupée (CombatFluide._eteint), il reste figé, l'événement tourne ;
 *   ③ le mage (troupe 22, page « Moment » à 90 %) à 80 % : la saisie arrive aussi ;
 *   ④ une page « Moment » se rejoue toujours : posée en mémoire sur la troupe 1, elle joue au
 *      début, puis de nouveau pendant le tour, et le combat arrive au tour 2 ;
 *   ⑤ aucune erreur dans la page.
 *
 *   node bancs/navigateur/la_page_moment.js        (lance son propre serveur)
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

(async function () {
    var ok = 0, ko = 0, nav = null, err = [];
    var v = function (t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } };
    setTimeout(function () { console.log('   ✗ le banc dépasse 10 minutes : arrêté'); process.exit(2); }, 600000).unref();
    console.log('UNE PAGE « MOMENT » NE FIGE PLUS LE COMBAT');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6];
            $gameParty.members().forEach(function (a) { if (a.level < 70) a.changeLevel(70, false); a.recoverAll(); });
            SceneManager.goto(Scene_Map);
        });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        // un combat neuf (depuis la carte ou depuis un autre combat)
        async function combat(troupe, pv, eteint) {
            await page.evaluate(function (o) {
                CombatFluide._eteint = !!o.eteint;
                if (SceneManager._scene instanceof Scene_Battle) BattleManager._phase = 'banc';
                BattleManager.setup(o.troupe, true, true);
                if (o.pv) $gameTroop.members().forEach(function (x) { x.setHp(Math.floor(x.mhp * o.pv / 100)); });
                if (SceneManager._scene instanceof Scene_Battle) SceneManager.goto(Scene_Battle); else SceneManager.push(Scene_Battle);
                window.__combatParti = Graphics.frameCount;
            }, { troupe: troupe, pv: pv, eteint: eteint });
            await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        }
        function saisie() {
            var sc = SceneManager._scene;
            return sc instanceof Scene_Battle && BattleManager._phase === 'input' && !!BattleManager.actor() && sc._actorCommandWindow.active;
        }
        async function attendreSaisie(ms) {
            try { await page.waitForFunction(saisie, null, { timeout: ms }); return true; } catch (e) { return false; }
        }

        // ① ordo à 48 %
        console.log('① ordo à 48 % de ses PV');
        await combat(559, 48, false);
        var a = await attendreSaisie(120000);
        var e1 = await page.evaluate(function () { var x = $gameTroop.members()[0]; return { nom: x.name().trim(), pv: Math.round(100 * x.hp / x.mhp), tour: $gameTroop.turnCount() }; });
        v('le combat arrive à la saisie', a, e1.nom + ' à ' + e1.pv + ' %');

        // ② contre-épreuve : la règle coupée, il reste figé
        console.log('② contre-épreuve : la règle coupée');
        await combat(559, 48, true);
        await page.waitForFunction(function () { return Graphics.frameCount - window.__combatParti > 400; }, null, { timeout: 180000 });
        var e2 = await page.evaluate(function () { return { phase: BattleManager._phase, tourne: $gameTroop._interpreter.isRunning(), saisie: BattleManager._phase === 'input', images: Graphics.frameCount - window.__combatParti }; });
        v('sans elle, le combat reste figé et l\'événement tourne', !e2.saisie && e2.tourne && e2.phase === 'start', 'phase ' + e2.phase + ', ' + e2.images + ' images');

        // ③ le mage (troupe 22, page « Moment » à 90 %)
        console.log('③ le mage à 80 %');
        await combat(22, 80, false);
        v('le combat arrive à la saisie', await attendreSaisie(120000));

        // ④ une page « Moment » se rejoue toujours
        console.log('④ une page « Moment » posée en mémoire sur la troupe 1');
        await page.evaluate(function () {
            window.__moment = 0;
            var c = { actorHp: 50, actorId: 1, actorValid: false, enemyHp: 100, enemyIndex: 0, enemyValid: true, switchId: 1, switchValid: false, turnA: 0, turnB: 0, turnEnding: false, turnValid: false };
            $dataTroops[1].pages.push({ conditions: c, span: 2, list: [{ code: 355, indent: 0, parameters: ['window.__moment++'] }, { code: 0, indent: 0, parameters: [] }] });
        });
        await combat(1, 0, false);
        var debut = await attendreSaisie(120000);
        var n1 = await page.evaluate(function () { return window.__moment; });
        v('elle joue au début, et la saisie arrive', debut && n1 >= 1 && n1 < 10, n1 + ' fois');
        await page.evaluate(function () {
            var sc = SceneManager._scene; $gameTroop.members().forEach(function (x) { x.addParam(0, 999999); x.recoverAll(); });
            var g = 0;
            while (BattleManager.actor() && g++ < 10) { BattleManager.inputtingAction().setGuard(); sc._actorCommandWindow.deactivate(); sc.selectNextCommand(); }
        });
        var tour2 = false;
        try { await page.waitForFunction(function () { return $gameTroop.turnCount() >= 1 && BattleManager._phase === 'input' && BattleManager.actor(); }, null, { timeout: 240000 }); tour2 = true; } catch (e) {}
        var n2 = await page.evaluate(function () { return window.__moment; });
        v('elle se rejoue pendant le tour, et le combat arrive au tour 2', tour2 && n2 > n1 && n2 < 200, n1 + ' → ' + n2 + ' fois');
        await page.evaluate(function () { $dataTroops[1].pages.pop(); CombatFluide._eteint = false; });

        console.log('⑤ la page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    }
    if (nav) await nav.close();
    serveur.close();
    console.log('\n' + ok + ' ✓, ' + ko + ' ✗');
    process.exit(ko ? 1 : 0);
})();
