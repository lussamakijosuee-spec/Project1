/*
 * LE MONDE GELÉ (LeMondeGele.js v1.0)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-05 : « que l'arrière plans change puis part après l'effet », puis « Le dégel qui
 * éclate » et « Boss : 2 tours ».
 *
 *   ① Korrah lance le Monde Gelé (24) : tous figés 5 tours, le fond « Crystal » monte en fondu par-dessus
 *      celui du combat (juste au-dessus du fond, sous les combattants) ;
 *   ② l'événement commun 6 joue en combat : sa teinte oui, son « Changer le fond de combat » non — le fond
 *      de la carte ne bouge pas (contre-épreuve : plugin coupé, la carte passe en cristal, le bug d'avant) ;
 *   ③ la glace retient ce qu'il reçoit ; au dégel il éclate pour 30 % ; un ennemi non figé ne retient rien ;
 *   ④ tant qu'un ennemi reste figé, le décor reste ; le dernier dégelé : la glace se fissure, le décor part,
 *      la teinte d'avant revient ;
 *   ⑤ pas d'éclat quand Ardélia tranche le domaine, ni pour un mort ;
 *   ⑥ un boss : 2 tours, et il s'en annonce ; les autres 5 (les tours comptés à la main) ;
 *   ⑦ la fin du combat en plein gel rend la teinte ; une vieille partie restée « en cristal » est réparée ;
 *   ⑧ aucune erreur dans la page.
 *
 *   node bancs/navigateur/le_monde_gele.js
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
    console.log('LE MONDE GELÉ');
    setTimeout(function () { console.log('   ✗ le banc dépasse 6 minutes : arrêté'); process.exit(2); }, 360000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 3, 4, 2, 6]; $gameActors.actor(2).changeLevel(89, false); SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { window.__carte = [$gameMap._battleback1Name, $gameMap._battleback2Name]; BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Battle' && BattleManager._phase === 'input' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        // les outils
        await page.evaluate(function () {
            window.__dits = [];
            var an = CombatTactique.annoncer;
            CombatTactique.annoncer = function (b, t) { window.__dits.push((b ? b.name() : '?') + ' : ' + t); return an.apply(this, arguments); };
            $gameTroop.members().forEach(function (e) { e.addParam(0, 999999); e.recoverAll(); });
            window.__geler = function () {
                var k = $gameActors.actor(2), a = new Game_Action(k); a.setSkill(24);
                $gameTroop.aliveMembers().forEach(function (e) { for (var i = 0; i < 30 && !e.isStateAffected(13); i++) { e.clearResult(); a.apply(e); } });
                // en combat, YEP réserve l'événement de la fiche par sa séquence (« action common event ») :
                // applyGlobal n'y fait rien. On le réserve comme lui.
                a.item().effects.forEach(function (f) { if (f.code === Game_Action.EFFECT_COMMON_EVENT) $gameTemp.reserveCommonEvent(f.dataId); });
            };
            window.__evenement = function () {                     // le jouer comme la troupe le joue
                var it = $gameTroop._interpreter;
                it.setupReservedCommonEvent();
                for (var i = 0; i < 400 && it.isRunning(); i++) { it.update(); }
            };
            window.__coup = function (e, n) { var a = new Game_Action($gameActors.actor(1)); a.setAttack(); e.clearResult(); a.executeDamage(e, n); };
            window.__decor = function () {
                var sp = SceneManager._scene._spriteset, c = sp._mondeGeleDecor;
                if (!c) return null;
                var bf = sp._battleField;
                return { noms: c.sprites.map(function (s) { return s._bitmapName || ''; }), op: c.sprites.map(function (s) { return Math.round(s.opacity); }), fin: c.fin,
                         rang: bf.children.indexOf(c.sprites[0]), fond: bf.children.indexOf(sp._back2Sprite),
                         ennemi: Math.min.apply(null, sp._enemySprites.map(function (x) { return bf.children.indexOf(x.parent === bf ? x : x.parent); }).filter(function (i) { return i >= 0; }).concat([999])) };
            };
        });

        // ① ② le gel s'ouvre
        var r1 = await page.evaluate(function () {
            var o = { tonAvant: $gameScreen.tone().slice() };
            __geler();
            o.figes = $gameTroop.aliveMembers().map(function (e) { return e.isStateAffected(13) ? e._stateTurns[13] : 0; });
            o.actif = MondeGele.actif(); o.ouvert = !!$gameTroop._mondeGele;
            __evenement();
            o.carte = [$gameMap._battleback1Name, $gameMap._battleback2Name];
            return o;
        });
        V('① Korrah gèle toute la troupe, 5 tours chacun', r1.figes.length > 0 && r1.figes.every(function (t) { return t === 5; }), JSON.stringify(r1.figes));
        V('① le Monde Gelé est ouvert', r1.actif && r1.ouvert);
        V('② l\'événement 6 en combat ne touche plus au fond de la carte', JSON.stringify(r1.carte) === JSON.stringify(await page.evaluate(function () { return window.__carte; })), JSON.stringify(r1.carte));
        await page.waitForFunction(function () { var d = __decor(); return d && d.op[0] >= 255 && JSON.stringify($gameScreen.tone()) === JSON.stringify([85, 85, 68, 255]); }, null, { timeout: 60000 });
        var d1 = await page.evaluate(function () { return { d: __decor(), ton: $gameScreen.tone().slice() }; });
        V('① le fond « Crystal » est monté (fondu fini)', d1.d.noms[0] === 'Crystal' && d1.d.noms[1] === 'Crystal' && d1.d.op.every(function (x) { return x === 255; }), JSON.stringify(d1.d.noms) + ' ' + JSON.stringify(d1.d.op));
        V('① posé juste au-dessus du fond, sous les ennemis', d1.d.rang === d1.d.fond + 1 && d1.d.rang < d1.d.ennemi, 'fond ' + d1.d.fond + ' · glace ' + d1.d.rang + ' · ennemis ' + d1.d.ennemi);
        V('② la teinte de l\'événement 6 joue toujours', JSON.stringify(d1.ton) === JSON.stringify([85, 85, 68, 255]), JSON.stringify(d1.ton));

        // ③ la glace retient, l'éclat
        var r3 = await page.evaluate(function () {
            var tr = $gameTroop.aliveMembers(), e = tr[0], o = { n: tr.length };
            __coup(e, 1000); __coup(e, 234);
            o.retenu = MondeGele.retenu(e);
            var hp = e.hp; e._damagePopup = []; e.removeState(13); o.eclat = hp - e.hp; o.popups = e._damagePopup.length;
            o.resteAuResultat = e.result().hpAffected;     // la « régénération » de fin de tour le remontrerait
            o.dit = __dits.filter(function (t) { return /éclate/.test(t); });
            o.encore = MondeGele.actif(); o.decorReste = !!__decor() && !__decor().fin;
            __coup(e, 1000); o.horsGel = MondeGele.retenu(e);
            return o;
        });
        V('③ la glace retient ce qu\'il reçoit', r3.retenu === 1234, String(r3.retenu));
        V('③ au dégel, il éclate pour 30 %', r3.eclat === Math.floor(1234 * 0.3), r3.eclat + ' PV');
        V('③ et ça se dit', r3.dit.length === 1 && /370/.test(r3.dit[0]), r3.dit.join(' | '));
        V('③ son chiffre s\'affiche une fois (rien ne reste pour la régénération de fin de tour)', r3.popups === 1 && !r3.resteAuResultat, r3.popups + ' · ' + r3.resteAuResultat);
        V('③ contre-épreuve : hors du gel, rien n\'est retenu', r3.horsGel === 0);
        if (r3.n > 1) V('④ tant qu\'un autre est figé, le monde et le décor restent', r3.encore && r3.decorReste);
        else V('④ (troupe d\'un seul ennemi : le dégel finit le monde)', !r3.encore);

        // ④ le dernier dégèle
        await page.evaluate(function () { $gameTroop.aliveMembers().forEach(function (e) { if (e.isStateAffected(13)) e.removeState(13); }); });
        var r4a = await page.evaluate(function () { return { actif: MondeGele.actif(), ouvert: !!$gameTroop._mondeGele }; });
        V('④ plus personne de figé : le monde se referme', !r4a.actif && !r4a.ouvert);
        await page.waitForFunction(function () { var d = __decor(); return d && d.fin > 0; }, null, { timeout: 30000 }).catch(function () { });
        var fissure = await page.evaluate(function () { var d = __decor(); return d ? d.noms.length : 0; });
        V('④ la glace se fissure (un calque de fissures s\'ajoute)', fissure === 4, fissure + ' calques');
        await page.waitForFunction(function () { return !__decor() && JSON.stringify($gameScreen.tone()) === JSON.stringify([0, 0, 0, 0]); }, null, { timeout: 60000 }).catch(function () { });
        var r4 = await page.evaluate(function () { return { decor: __decor(), ton: $gameScreen.tone().slice(), avant: null }; });
        V('④ puis le décor part : le vrai fond revient', r4.decor === null);
        V('④ et la teinte d\'avant le gel revient', JSON.stringify(r4.ton) === JSON.stringify(r1.tonAvant), JSON.stringify(r4.ton) + ' (avant ' + JSON.stringify(r1.tonAvant) + ')');

        // ⑤ tranché, ou mort figé : pas d'éclat
        var r5 = await page.evaluate(function () {
            var e = $gameTroop.aliveMembers()[0], o = {};
            __geler(); __coup(e, 1000);
            var hp = e.hp;
            if (window.LAvatar && LAvatar.trancherDomaines) { o.tranches = LAvatar.trancherDomaines(); o.perte = hp - e.hp; o.figeApres = e.isStateAffected(13); }
            o.fermeApresTranche = !$gameTroop._mondeGele;
            // mort figé
            __geler(); __coup(e, 1000);
            e.addState(e.deathStateId());
            o.mortRetenu = MondeGele.retenu(e); o.mortSansErreur = e.isDead();
            e.removeState(e.deathStateId()); e.recoverAll();
            $gameTroop.aliveMembers().forEach(function (x) { if (x.isStateAffected(13)) x.removeState(13); });
            o.ferme = !$gameTroop._mondeGele;
            return o;
        });
        V('⑤ Ardélia tranche le domaine : il part, sans éclat', r5.tranches > 0 && r5.perte === 0 && !r5.figeApres, 'tranchés ' + r5.tranches + ' · perte ' + r5.perte);
        V('⑤ le monde est refermé après la tranche', r5.fermeApresTranche);
        V('⑤ mort figé : la glace oublie, rien n\'éclate', r5.mortSansErreur && r5.mortRetenu === 0 && r5.ferme);

        // ⑥ les tours, et le boss
        var r6 = await page.evaluate(function () {
            var e = $gameTroop.aliveMembers()[0], d = $dataEnemies[e.enemyId()], note = d.note, o = {};
            function compter(b) { var t = 0; while (b.isStateAffected(13) && t < 9) { b.updateStateTurns(); b.removeStatesAuto(2); t++; } return t; }
            e.clearResult(); e.addState(13); o.toursNormal = e._stateTurns[13]; o.dureeNormal = compter(e);
            __dits.length = 0;
            d.note = note + '\n<Boss>';
            e.clearResult(); e.addState(13); o.toursBoss = e._stateTurns[13]; o.dureeBoss = compter(e);
            o.dits = __dits.slice();
            d.note = note + '\n<Rang: S>'; e.clearResult(); e.addState(13); o.rangS = e._stateTurns[13]; e.removeState(13);
            d.note = note;
            o.ferme = !$gameTroop._mondeGele;
            return o;
        });
        V('⑥ un ennemi ordinaire : 5 tours, dégelé à la 5e fin de tour', r6.toursNormal === 5 && r6.dureeNormal === 5, r6.toursNormal + ' · ' + r6.dureeNormal);
        V('⑥ un boss (<Boss>) : 2 tours', r6.toursBoss === 2 && r6.dureeBoss === 2, r6.toursBoss + ' · ' + r6.dureeBoss);
        V('⑥ rang S : 2 tours aussi', r6.rangS === 2);
        V('⑥ il s\'en annonce, et brise la glace', r6.dits.some(function (t) { return /2 tours · il résiste/.test(t); }) && r6.dits.some(function (t) { return /Il brise la glace/.test(t); }), r6.dits.join(' | '));

        // ② contre-épreuve : le plugin coupé, l'événement 6 met la carte en cristal (le bug d'avant)
        var r2 = await page.evaluate(function () {
            var o = {};
            MondeGele._eteint = true;
            $gameTemp.reserveCommonEvent(6); __evenement();
            o.carte = [$gameMap._battleback1Name, $gameMap._battleback2Name];
            __geler(); o.decorEteint = !!__decor();
            $gameTroop.aliveMembers().forEach(function (x) { x.removeState(13); });
            MondeGele._eteint = false; $gameTroop._mondeGele = null;
            return o;
        });
        V('② contre-épreuve : plugin coupé, l\'événement 6 laisse la carte en cristal', r2.carte[0] === 'Crystal' && r2.carte[1] === 'Crystal', JSON.stringify(r2.carte));
        V('① contre-épreuve : plugin coupé, aucun décor', !r2.decorEteint);

        // ⑦ la fin du combat en plein gel, puis la carte « en cristal » réparée
        var r7 = await page.evaluate(function () {
            __geler(); $gameScreen.startTint([85, 85, 68, 255], 0);
            $gameTemp.clearCommonEvent();                        // l'événement 6 réservé ne doit pas suivre sur la carte
            BattleManager.endBattle(0);
            return { ouvert: !!$gameTroop._mondeGele, tonCible: $gameScreen._toneTarget.slice() };
        });
        V('⑦ le combat finit en plein gel : le monde se referme, la teinte repart vers celle d\'avant', !r7.ouvert && JSON.stringify(r7.tonCible) === JSON.stringify(r1.tonAvant), JSON.stringify(r7.tonCible));
        await page.evaluate(function () { $gameMap._battleback1Name = 'Crystal'; $gameMap._battleback2Name = 'Crystal'; $gameMessage.clear(); BattleManager._phase = 'banc'; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        var r8 = await page.evaluate(function () { return [$gameMap._battleback1Name, $gameMap._battleback2Name]; });
        V('⑦ une partie restée « en cristal » : la carte retrouve son fond en arrivant', !(r8[0] === 'Crystal' && r8[1] === 'Crystal'), JSON.stringify(r8));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.message ? e.message.split('\n')[0] : e));
    }
    V('⑧ aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));
    console.log('\n   ' + ok + ' vert · ' + ko + ' rouge');
    if (nav) await nav.close();
    serveur.close();
    process.exit(ko ? 1 : 0);
})();
