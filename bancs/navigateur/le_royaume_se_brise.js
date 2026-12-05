/*
 * LE ROYAUME SE BRISE (LeRoyaumeSeBrise.js v1.0)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-05 : « Fait un peu un truc similaire pour la royaume impérial », puis « Le décor seulement ».
 *
 *   ① un vrai tour : ludwing lance le Royaume Impérial (71) — sa séquence pose le château (DemonCastle),
 *      le Royaume s'ouvre, l'ombre violette monte, sous les ennemis ;
 *   ② les deux minutes tombent : le château passe devant, le vrai fond revient dessous, ses âmes s'envolent
 *      (elles montent, lui s'efface), puis tout part — les fonds sont ceux du combat (v1.1 : plus de fissures) ;
 *   ③ Ardélia tranche le Royaume : il se brise de même ;
 *   ④ un décor recréé en plein Royaume reprend le château ;
 *   ⑤ contre-épreuve : plugin coupé, le château reste après la fermeture (le défaut d'avant) ;
 *   ⑥ rien ne change au combat : la fiche 71 et RoyaumeImperial sont intacts (ses morts rendues) ;
 *   ⑦ aucune erreur dans la page.
 *
 *   node bancs/navigateur/le_royaume_se_brise.js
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
    function V(t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } }
    console.log('LE ROYAUME SE BRISE');
    setTimeout(function () { console.log('   ✗ le banc dépasse 12 minutes : arrêté'); process.exit(2); }, 720000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 3, 4, 2, 6]; $gameActors.actor(3).changeLevel(89, false); SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Battle' && BattleManager._phase === 'input' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        await page.evaluate(function () {
            var sp = SceneManager._scene._spriteset;
            window.__vrai = [sp.battleback1Name(), sp.battleback2Name()];
            window.__noms = function () { var s = SceneManager._scene._spriteset; return [s._back1Sprite._bitmapName, s._back2Sprite._bitmapName]; };
            window.__decor = function () {
                var s = SceneManager._scene._spriteset, d = s._royaumeDecor, bf = s._battleField;
                if (!d) return null;
                return { n: d.sprites.length, fin: d.fin, noms: d.sprites.map(function (x) { return x._bitmapName || ''; }), op: d.sprites.map(function (x) { return Math.round(x.opacity); }),
                         rang: bf.children.indexOf(d.sprites[0]), fond: bf.children.indexOf(s._back2Sprite),
                         ennemi: Math.min.apply(null, s._enemySprites.map(function (x) { return bf.children.indexOf(x); }).filter(function (i) { return i >= 0; }).concat([999])) };
            };
            // la séquence de JOKO (sa ligne « eval » de la fiche 71), pour ouvrir à la main
            window.__chateau = function () {
                var s = SceneManager._scene._spriteset;
                s._back1Sprite._bitmapName = 'DemonCastle1'; s._back1Sprite._battlebackType = 1; s._back1Sprite.createBitmap();
                s._back2Sprite._bitmapName = 'DemonCastle2'; s._back2Sprite._battlebackType = 2; s._back2Sprite.createBitmap();
            };
            $gameTroop.members().forEach(function (e) { e.addParam(0, 999999); e.recoverAll(); });
            $gameParty.members().forEach(function (a) { a.addParam(0, 999999); a.recoverAll(); a.setMp(a.mmp); });
            var lud = $gameActors.actor(3);
            Game_Actor.prototype.isAutoBattle = function () { return true; };
            Game_Actor.prototype.makeAutoBattleActions = function () {
                for (var i = 0; i < this.numActions(); i++) { var a = new Game_Action(this); if (this === lud && !window.__lance) { a.setSkill(71); window.__lance = 1; } else a.setGuard(); this.setAction(i, a); }
                this.setActionState('waiting');
            };
            var S = SceneManager._scene; S._actorCommandWindow.deactivate(); S._actorCommandWindow.close(); S._partyCommandWindow.deactivate();
            BattleManager._actorIndex = -1;
            $gameParty.members().forEach(function (a) { a.makeActions(); });
            BattleManager.startTurn();
        });
        // ① le vrai tour
        await page.waitForFunction(function () { var d = __decor(); return Royaume.actif() && d && d.op[0] >= 255; }, null, { timeout: 420000, polling: 100 });
        var r1 = await page.evaluate(function () { return { noms: __noms(), d: __decor(), fond: $gameTroop._royaumeFond, vrai: __vrai, porteur: Royaume.porteur() && Royaume.porteur().name() }; });
        V('① ludwing lance le Royaume (71) : il tient le domaine', r1.porteur === $_lud(), r1.porteur);
        V('① sa séquence a posé le château', r1.noms[0] === 'DemonCastle1' && r1.noms[1] === 'DemonCastle2', JSON.stringify(r1.noms) + ' (le vrai : ' + JSON.stringify(r1.vrai) + ')');
        V('① le château est retenu pour la suite', JSON.stringify(r1.fond) === JSON.stringify(['DemonCastle1', 'DemonCastle2']));
        V('① l\'ombre violette monte, au-dessus du fond et sous les ennemis', r1.d.n === 1 && r1.d.rang === r1.d.fond + 1 && r1.d.rang < r1.d.ennemi, 'fond ' + r1.d.fond + ' · ombre ' + r1.d.rang + ' · ennemis ' + r1.d.ennemi);

        // ④ un décor recréé en plein Royaume
        var r4 = await page.evaluate(function () {
            // comme un décor neuf : les fonds du combat, rien de posé, pas encore vu
            var s = SceneManager._scene._spriteset;
            s.royaumeRetirer();
            s._back1Sprite._bitmapName = __vrai[0]; s._back1Sprite.createBitmap();
            s._back2Sprite._bitmapName = __vrai[1]; s._back2Sprite.createBitmap();
            s._rsbInit = false; s.update();
            return { noms: __noms(), ombre: !!s._royaumeDecor && __decor().op[0] === 255 };
        });
        V('④ un décor recréé en plein Royaume reprend le château, avec son ombre', r4.noms[0] === 'DemonCastle1' && r4.ombre, JSON.stringify(r4.noms));

        // ② les deux minutes tombent
        await page.evaluate(function () { $gameSystem._royaume.images = 1; });
        await page.waitForFunction(function () { var d = __decor(); return !Royaume.actif() && d && d.fin > 8; }, null, { timeout: 120000, polling: 20 });
        var r2 = await page.evaluate(function () { var d = SceneManager._scene._spriteset._royaumeDecor; return { noms: __noms(), d: __decor(), fatigue: $gameActors.actor(3).isStateAffected(190), sansFissure: !d.fissure && !!(d.ames && d.ames._ames.length) }; });
        V('② le Royaume se referme (la fatigue de JOKO tombe sur ludwing)', r2.fatigue);
        V('② le château passe devant, le vrai fond revient dessous', r2.d.noms[0] === 'DemonCastle1' && r2.d.noms[1] === 'DemonCastle2' && JSON.stringify(r2.noms) === JSON.stringify(await page.evaluate(function () { return __vrai; })), JSON.stringify(r2.d.noms.slice(0, 2)) + ' devant · dessous ' + JSON.stringify(r2.noms));
        V('② les âmes s\'ajoutent (château ×2, ombre, âmes), sans fissure', r2.d.n === 4 && r2.sansFissure, r2.d.n + ' calques');
        var monte = await page.evaluate(function () {
            var d = SceneManager._scene._spriteset._royaumeDecor;
            function y() { var v = d.ames._ames.filter(function (a) { return !a.fumee && a.age >= 0 && a.age <= a.vie; }); return v.length ? v.reduce(function (t, a) { return t + a.y; }, 0) / v.length : null; }
            var avant = { y: y(), op: d.sprites[0].opacity };
            return new Promise(function (ok) { setTimeout(function () { ok({ avant: avant, apres: { y: y(), op: d.sprites[0] ? d.sprites[0].opacity : 0 } }); }, 400); });
        });
        V('② elles montent, et le château s\'efface', monte.avant.y !== null && monte.apres.y !== null && monte.apres.y < monte.avant.y && monte.apres.op < monte.avant.op,
            'hauteur ' + Math.round(monte.avant.y) + ' → ' + Math.round(monte.apres.y) + ' · château ' + Math.round(monte.avant.op) + ' → ' + Math.round(monte.apres.op));
        await page.waitForFunction(function () { return !__decor(); }, null, { timeout: 60000 }).catch(function () { });
        var r2b = await page.evaluate(function () { return { d: __decor(), noms: __noms() }; });
        V('② puis tout part : le fond du combat', r2b.d === null && JSON.stringify(r2b.noms) === JSON.stringify(await page.evaluate(function () { return __vrai; })), JSON.stringify(r2b.noms));

        // ③ Ardélia tranche
        await page.evaluate(function () { $gameActors.actor(3).removeState(190); $gameActors.actor(3).setMp($gameActors.actor(3).mmp); __chateau(); Royaume.ouvrir($gameActors.actor(3)); });
        await page.waitForFunction(function () { var d = __decor(); return d && !d.fin; }, null, { timeout: 30000 });
        var r3 = await page.evaluate(function () { var n = LAvatar.trancherDomaines(); return { n: n, actif: Royaume.actif() }; });
        await page.waitForFunction(function () { var d = __decor(); return d && d.fin > 0; }, null, { timeout: 30000 }).catch(function () { });
        await page.waitForFunction(function () { return !__decor(); }, null, { timeout: 60000 }).catch(function () { });
        var r3b = await page.evaluate(function () { return { d: __decor(), noms: __noms() }; });
        V('③ Ardélia tranche le Royaume : il se brise, le fond du combat revient', r3.n > 0 && !r3.actif && r3b.d === null && JSON.stringify(r3b.noms) === JSON.stringify(await page.evaluate(function () { return __vrai; })), 'tranchés ' + r3.n + ' · ' + JSON.stringify(r3b.noms));

        // ⑥ rien ne change au combat : une mort rendue contre une âme, comme avant
        var r6 = await page.evaluate(function () {
            var lud = $gameActors.actor(3), v = $gameActors.actor(1);
            lud.setMp(lud.mmp); Royaume.ouvrir(lud);
            $gameVariables.setValue(15, 5);
            v.clearResult(); v.addState(v.deathStateId());
            var o = { vivant: v.isAlive(), ames: $gameVariables.value(15) };
            Royaume.fermer(false);
            return o;
        });
        V('⑥ le Royaume fait ce que JOKO a écrit : une mort rendue, une âme déplacée', r6.vivant && r6.ames === 4, 'vivant ' + r6.vivant + ' · âmes 5 → ' + r6.ames);
        await page.waitForFunction(function () { return !__decor(); }, null, { timeout: 60000 }).catch(function () { });

        // ⑤ contre-épreuve
        await page.evaluate(function () { RoyaumeSeBrise._eteint = true; __chateau(); Royaume.ouvrir($gameActors.actor(3)); });
        await page.waitForTimeout(500);
        var r5 = await page.evaluate(function () { Royaume.fermer(false); return true; });
        await page.waitForTimeout(1500);
        var r5b = await page.evaluate(function () { var o = { noms: __noms(), d: __decor() }; RoyaumeSeBrise._eteint = false; return o; });
        V('⑤ contre-épreuve : plugin coupé, le château reste après la fermeture', r5 && r5b.noms[0] === 'DemonCastle1' && r5b.d === null, JSON.stringify(r5b.noms));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.message ? e.message.split('\n')[0] : e));
    }
    V('⑦ aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));
    console.log('\n   ' + ok + ' vert · ' + ko + ' rouge');
    if (nav) await nav.close();
    serveur.close();
    process.exit(ko ? 1 : 0);
})();
function $_lud() { return 'ludwing'; }
