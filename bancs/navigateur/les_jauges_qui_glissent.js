/*
 * LES JAUGES QUI GLISSENT (VisualMaxEX2, 2026-12-25)
 * ---------------------------------------------------------------------------
 * Quand les PV d'un héros changent, sa jauge glisse jusqu'à la nouvelle valeur.
 * Avant, la fenêtre d'état ENTIÈRE (les cinq héros : visages, noms, jauges,
 * états) était redessinée à chaque image du glissement ; maintenant, seule la
 * ligne du héros dont la jauge bouge.
 *
 *   ① en combat, un héros perd des PV : pendant le glissement, la fenêtre n'est
 *     jamais redessinée en entier, seule sa ligne l'est ;
 *   ② l'image finale de la fenêtre est la même, pixel pour pixel, que celle
 *     de l'ancienne façon (la contre-épreuve : _toutRedessiner) ;
 *   ③ contre-épreuve : avec _toutRedessiner, la fenêtre entière est redessinée
 *     à chaque image, comme avant ;
 *   ④ deux héros touchés en même temps : leurs deux lignes, pas les autres ;
 *   ⑤ le menu (Window_MenuStatus) : la même chose ; aucune erreur.
 *
 *   node bancs/navigateur/les_jauges_qui_glissent.js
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
    var ok = 0, ko = 0, nav = null;
    function V(t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + JSON.stringify(d) : '')); } }
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            DataManager.setupNewGame();
            $gameParty._actors = [1, 2, 3, 4, 6];
            $gamePlayer.reserveTransfer(10, 5, 5, 2, 0);
            SceneManager.goto(Scene_Map);
        });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        // les outils : compter les dessins, faire avancer une fenêtre à la main
        await page.evaluate(function () {
            var B = window.__j = {};
            B.compter = function (w) {
                var c = { refresh: 0, lignes: [] };
                var r = w.refresh, d = w.redrawItem;
                w.refresh = function () { c.refresh++; return r.apply(this, arguments); };
                w.redrawItem = function (i) { c.lignes.push(i); return d.apply(this, arguments); };
                c.rendre = function () { w.refresh = r; w.redrawItem = d; };
                return c;
            };
            // fait glisser jusqu'au bout (jamais plus de 400 images)
            B.glisser = function (w) { for (var k = 0; k < 400; k++) { w.update(); var m = $gameParty.battleMembers().concat($gameParty.members()); if (m.every(function (a) { return a._mvxHpD === a.hp && a._mvxMpD === a.mp && a._mvxTpD === a.tp; }) && !w._voNeedGaugeRefresh) { for (var z = 0; z < 60; z++) w.update(); return k + 1; } } return 400; };
            B.pixels = function (w) { var c = w.contents; return c._canvas.toDataURL(); };
            B.pret = function (w) { return ImageManager.isReady(); };
        });

        // ── ① ② ③ le combat
        console.log('① un héros perd des PV, en combat');
        await page.evaluate(function () { BattleManager.setup(1, true, false); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Battle' && s._statusWindow && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.waitForFunction(function () { return ImageManager.isReady(); }, null, { timeout: 60000 });
        // l'horloge du jeu coupée : le banc fait avancer la fenêtre lui-même
        await page.evaluate(function () { window.__j.horloge = SceneManager.requestUpdate; SceneManager.requestUpdate = function () {}; });
        await page.waitForTimeout(300);

        var r1 = await page.evaluate(function () {
            var w = SceneManager._scene._statusWindow, B = window.__j, a = $gameParty.battleMembers()[1];
            w.refresh(); B.glisser(w);
            var avant = a.hp;
            var c = B.compter(w);
            a.setHp(Math.max(1, Math.floor(a.hp * 0.3)));
            var images = B.glisser(w);
            c.rendre();
            return { images: images, refresh: c.refresh, lignes: c.lignes.length, quelles: c.lignes.filter(function (x, i, l) { return l.indexOf(x) === i; }), avant: avant, apres: a.hp, membres: w.maxItems() };
        });
        V('la jauge a glissé sur plusieurs images', r1.images > 3, r1.images + ' images (' + r1.avant + ' → ' + r1.apres + ' PV)');
        V('la fenêtre n\'est jamais redessinée en entier pendant le glissement', r1.refresh === 0, r1.refresh + ' fois');
        V('seule la ligne du héros touché (n° 1) est redessinée', r1.quelles.length === 1 && r1.quelles[0] === 1 && r1.lignes > 3, r1.lignes + ' fois, lignes ' + r1.quelles.join(','));

        console.log('② l\'image finale, contre l\'ancienne façon');
        var r2 = await page.evaluate(function () {
            var w = SceneManager._scene._statusWindow, B = window.__j, a = $gameParty.battleMembers()[1];
            a.setHp(a.mhp); B.glisser(w); w.refresh();
            a.setHp(Math.floor(a.mhp * 0.4)); B.glisser(w);
            var neuve = B.pixels(w);
            // l'ancienne : la même chute, la fenêtre entière redessinée à chaque image
            VisualMaxEX2._toutRedessiner = true;
            a.setHp(a.mhp); B.glisser(w); w.refresh();
            var c = B.compter(w);
            a.setHp(Math.floor(a.mhp * 0.4)); var images = B.glisser(w);
            c.rendre();
            var ancienne = B.pixels(w);
            VisualMaxEX2._toutRedessiner = false;
            return { meme: neuve === ancienne, refresh: c.refresh, images: images };
        });
        V('la fenêtre finale est la même, pixel pour pixel', r2.meme);
        console.log('③ contre-épreuve : l\'ancienne façon');
        V('avec _toutRedessiner, la fenêtre entière est redessinée à chaque image du glissement', r2.refresh >= r2.images - 1 && r2.refresh > 3, r2.refresh + ' fois pour ' + r2.images + ' images');

        console.log('④ deux héros touchés en même temps');
        var r4 = await page.evaluate(function () {
            var w = SceneManager._scene._statusWindow, B = window.__j, m = $gameParty.battleMembers();
            m.forEach(function (a) { a.setHp(a.mhp); }); B.glisser(w); w.refresh();
            var c = B.compter(w);
            m[0].setHp(Math.floor(m[0].mhp / 2)); m[3].setMp(0);
            B.glisser(w); c.rendre();
            return { refresh: c.refresh, quelles: c.lignes.filter(function (x, i, l) { return l.indexOf(x) === i; }).sort() };
        });
        V('les lignes 0 et 3, rien d\'autre', r4.refresh === 0 && JSON.stringify(r4.quelles) === '[0,3]', r4);

        // ── ⑤ le menu
        console.log('⑤ le menu');
        await page.evaluate(function () { SceneManager.requestUpdate = window.__j.horloge; $gameParty.members().forEach(function (a) { a.recoverAll(); }); BattleManager.abort(); SceneManager.requestUpdate(); });
        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { SceneManager.push(Scene_Menu); });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Menu' && s._statusWindow && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.waitForFunction(function () { return ImageManager.isReady(); }, null, { timeout: 60000 });
        var r5 = await page.evaluate(function () {
            SceneManager.requestUpdate = function () {};
            var w = SceneManager._scene._statusWindow, B = window.__j, a = $gameParty.members()[2];
            B.glisser(w);
            var c = B.compter(w);
            a.setHp(Math.max(1, Math.floor(a.hp / 3))); var images = B.glisser(w); c.rendre();
            return { images: images, refresh: c.refresh, quelles: c.lignes.filter(function (x, i, l) { return l.indexOf(x) === i; }), membres: w.maxItems(), heros: $gameParty.members().length };
        });
        V('au menu, seule la ligne du héros touché (n° 2)', r5.refresh === 0 && r5.quelles.length === 1 && r5.quelles[0] === 2, r5);
        V('aucune erreur dans le jeu', !erreurs.length, erreurs.slice(0, 3).join(' | '));
    } catch (e) { ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e)); }
    finally {
        if (nav) await nav.close();
        serveur.close();
        console.log('\n' + ok + ' contrôles passés · ' + ko + ' échec(s)');
        process.exit(ko ? 1 : 0);
    }
})();
