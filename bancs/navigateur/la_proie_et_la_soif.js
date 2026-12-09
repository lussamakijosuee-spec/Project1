/*
 * LA PROIE ET LA SOIF — Kevératus, phases 1 et 2 (MahoragaBoss v4.1)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-09 : « Bien plus dur et Bien plus violent […] phase 1 et 2
 * c'e un combat ultra intense et intéressant », puis : la Proie, la Soif
 * monte, sans prévenir ; 1 victoire sur 3 au niveau 89.
 *
 *   ① la Proie : au-dessus de 50 %, une proie par tour (le plus blessé, jamais
 *     seiryu), l'état 🎯, la même si les ennemis rechoisissent ;
 *   ② elle agit : il la frappe du Croc, forcé, ×1,5, une fois par tour ;
 *     contre-épreuves : elle se garde, un autre héros agit, un coup forcé ;
 *   ③ sa force (réglage) touche ses coups sur les héros, pas ceux qu'il reçoit ;
 *   ④ à 49 %, sans prévenir : la proie part, La Faim est forcée une fois, les
 *     griffures ;
 *   ⑤ la Soif : +15 % par fin de tour de la Bête, une fois par tour, 10 au
 *     plus ; la rupture la fait retomber ; au Sceau, elle ne monte plus ;
 *     contre-épreuve : en phase 1, pas de Soif ;
 *   ⑥ un vrai combat (auto) posé à 62 % : la proie punie, la bascule, La
 *     Faim, la Soif qui monte, sans erreur.
 *
 *   node bancs/navigateur/la_proie_et_la_soif.js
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
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 200)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            DataManager.setupNewGame();
            $gameParty._actors = [1, 2, 3, 4];
            $gamePlayer.reserveTransfer(10, 5, 5, 2, 0);
            SceneManager.goto(Scene_Map);
        });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        async function combat() {
            await page.evaluate(function () { BattleManager.setup(21, true, true); SceneManager.push(Scene_Battle); });
            await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Battle' && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });
            await page.evaluate(function () { window.boss = $gameTroop.members()[0]; });
        }
        await combat();

        // ① la Proie
        var r1 = await page.evaluate(function () {
            var b = boss, out = {};
            $gameParty.members().forEach(function (h) { h.setHp(h.mhp); });
            var v = $gameActors.actor(3); v.setHp(Math.floor(v.mhp * 0.3));      // ludwing, le plus blessé
            var s = $gameActors.actor(6); if ($gameParty.members().indexOf(s) >= 0) s.setHp(1);
            b._proieTour = -1; b.makeActions();
            out.proie = b._proie && b._proie.name(); out.etat = v.isStateAffected(284);
            out.seiryu = !$gameActors.actor(6).isStateAffected(284);
            var p1 = b._proie; $gameActors.actor(1).setHp(5); b.makeActions();
            out.meme = b._proie === p1;
            return out;
        });
        console.log('\n① La Proie');
        V('le plus blessé est sa proie, avec l\'état 🎯', r1.proie === 'ludwing' && r1.etat, r1.proie);
        V('jamais seiryu, même à 1 PV', r1.seiryu);
        V('les ennemis rechoisissent dans le même tour : la même proie', r1.meme);

        // ② la proie agit
        var r2 = await page.evaluate(function () {
            var b = boss, v = b._proie, out = {}, q = function () { var x = $gameTemp._forceActionQueue; return x && x.list ? x.list.filter(function (c) { return c.code === 339; }).map(function (c) { return c.parameters[2] + '@' + c.parameters[3]; }) : []; };
            function agir(h, skillId, forcer) {
                var a = new Game_Action(h, !!forcer); a.setSkill(skillId); a.setTarget(0);
                BattleManager._subject = h; BattleManager._action = a; h.useItem(a.item()); h.onAllActionsEnd();
                BattleManager._subject = null; BattleManager._action = null;
            }
            $gameTemp._forceActionQueue = undefined;
            agir(v, v.guardSkillId()); out.garde = q().length;
            agir($gameActors.actor(1), 1); out.autre = q().length;
            agir(v, 1, true); out.force = q().length;
            agir(v, 1); out.puni = q(); out.idx = v.index();
            agir(v, 1); out.unefois = q().length;
            // ×1,5 sur le Croc forcé contre la proie
            var c0 = new Game_Action(b, false); c0.setSkill(1322);
            var c1 = new Game_Action(b, true); c1.setSkill(1322);
            var mr = Math.random; Math.random = function () { return 0.5; };
            v.setHp(v.mhp); var d0 = c0.makeDamageValue(v, false), d1 = c1.makeDamageValue(v, false);
            Math.random = mr;
            out.ratio = d1 / d0;
            $gameTemp._forceActionQueue = undefined;
            return out;
        });
        console.log('\n② Elle agit');
        V('contre-épreuve : elle se garde, rien', r2.garde === 0, String(r2.garde));
        V('contre-épreuve : un autre héros agit, rien', r2.autre === 0, String(r2.autre));
        V('contre-épreuve : un coup forcé (une riposte), rien', r2.force === 0, String(r2.force));
        V('elle attaque : le Croc forcé sur elle', r2.puni.length === 1 && r2.puni[0] === '1322@' + r2.idx, r2.puni.join());
        V('une fois par tour', r2.unefois === 1, String(r2.unefois));
        V('le Croc qui la punit frappe ×1,5', Math.abs(r2.ratio - 1.5) < 0.02, String(r2.ratio));

        // ③ sa force (réglage)
        var r3 = await page.evaluate(function () {
            var b = boss, h = $gameActors.actor(2), mr = Math.random; Math.random = function () { return 0.5; };
            var a = new Game_Action(b, false); a.setSkill(1322);
            var d1 = a.makeDamageValue(h, false);
            var hit = new Game_Action(h, false); hit.setAttack(); var r1 = hit.makeDamageValue(b, false);
            var vieux = b._soif; b._soif = 0;
            // la force à 200 % : ses coups doublent, les coups reçus non
            var src = LaRoue.soifMult; LaRoue.soifMult = function () { return 2; };
            var d2 = a.makeDamageValue(h, false), r2 = hit.makeDamageValue(b, false);
            LaRoue.soifMult = src; b._soif = vieux; Math.random = mr;
            return { ratio: d2 / d1, recu: r2 / Math.max(1, r1) };
        });
        console.log('\n③ Sa force');
        V('un multiplicateur sur ses coups les double', Math.abs(r3.ratio - 2) < 0.02, String(r3.ratio));
        V('contre-épreuve : les coups qu\'il reçoit ne bougent pas', Math.abs(r3.recu - 1) < 0.02, String(r3.recu));
        // v4.2 (JOKO : « au début 7 […] après 13-12 […] phase 3 complètement libre ») : la force monte d'une phase à l'autre
        var r3b = await page.evaluate(function () {
            var b = boss, h = $gameActors.actor(2), mr = Math.random; Math.random = function () { return 0.5; };
            var vb = b._bete, vs = b._sceau, vsoif = b._soif; b._soif = 0;
            var a = new Game_Action(b, false); a.setSkill(1322);
            var f = LaRoue.force; LaRoue.force = function () { return 1; };
            b._bete = false; b._sceau = null; var base = a.makeDamageValue(h, false);
            LaRoue.force = f;
            var o = {};
            b._bete = false; b._sceau = null; o.proie = a.makeDamageValue(h, false) / base;
            b._bete = true; o.bete = a.makeDamageValue(h, false) / base;
            b._sceau = { fait: 0 }; o.sceau = a.makeDamageValue(h, false) / base;
            b._bete = vb; b._sceau = vs; b._soif = vsoif; Math.random = mr;
            return o;
        });
        V('sa force monte : la Proie ×0,7, la Bête ×1,25, le Sceau ×1,7', Math.abs(r3b.proie - 0.7) < 0.02 && Math.abs(r3b.bete - 1.25) < 0.02 && Math.abs(r3b.sceau - 1.7) < 0.02, JSON.stringify(r3b));
        V('contre-épreuve : la phase 1 frappe moins que la 2, la 2 moins que la 3', r3b.proie < r3b.bete && r3b.bete < r3b.sceau);

        // ④ sans prévenir
        var r4 = await page.evaluate(function () {
            var b = boss, out = {};
            $gameTemp._forceActionQueue = undefined;
            b.setHp(Math.floor(b.mhp * 0.49)); BattleManager.endAction();
            out.bete = b._bete; out.proie = $gameParty.members().every(function (h) { return !h.isStateAffected(284); }) && !b._proie;
            var q = $gameTemp._forceActionQueue; out.faim = q && q.list ? q.list.filter(function (c) { return c.code === 339 && c.parameters[2] === 1324; }).length : 0;
            out.griffes = !!$gameTroop._griffes;
            BattleManager.endAction(); $gameParty.members()[0].onAllActionsEnd();
            q = $gameTemp._forceActionQueue; out.faim2 = q && q.list ? q.list.filter(function (c) { return c.code === 339 && c.parameters[2] === 1324; }).length : 0;
            b._proieTour = -1; b.makeActions(); out.plusDeProie = !b._proie;
            $gameTemp._forceActionQueue = undefined;
            return out;
        });
        console.log('\n④ Sans prévenir');
        V('à 49 % : la Bête, la proie part', r4.bete && r4.proie);
        V('La Faim, forcée sur le groupe', r4.faim === 1, String(r4.faim));
        V('une seule fois', r4.faim2 === 1, String(r4.faim2));
        V('les griffures', r4.griffes);
        V('contre-épreuve : la Bête ne choisit plus de proie', r4.plusDeProie);

        // ⑤ la Soif
        var r5 = await page.evaluate(function () {
            var b = boss, out = {}, h = $gameActors.actor(2), mr = Math.random; Math.random = function () { return 0.5; };
            var a = new Game_Action(b, false); a.setSkill(1322);
            b._soif = 0; var d0 = a.makeDamageValue(h, false);
            $gameTroop._turnCount++; BattleManager.endTurn(); BattleManager.endTurn();
            out.s1 = b._soif; out.ratio = a.makeDamageValue(h, false) / d0;
            for (var k = 0; k < 14; k++) { $gameTroop._turnCount++; BattleManager.endTurn(); }
            out.max = b._soif; out.ligne = LaRoue.ligne(b);
            b.addState(207); out.charge = b.isStateAffected(207); MecaBoss.rompre(b); out.rompu = b._soif;
            // phase 1 : pas de Soif
            var e = new Game_Enemy(21, 0, 0); $gameTroop._enemies.push(e);
            $gameTroop._turnCount++; BattleManager.endTurn(); out.p1 = e._soif;
            $gameTroop._enemies.pop();
            // au Sceau : elle ne monte plus
            b._soif = 3; b.setHp(Math.floor(b.mhp * 0.19)); BattleManager.endAction();
            out.sceau = !!b._sceau; $gameTroop._turnCount++; BattleManager.endTurn(); out.fige = b._soif;
            Math.random = mr;
            return out;
        });
        console.log('\n⑤ La Soif');
        V('une fin de tour de la Bête (appelée deux fois) : Soif 1', r5.s1 === 1, String(r5.s1));
        V('ses coups ×1,15', Math.abs(r5.ratio - 1.15) < 0.02, String(r5.ratio));
        V('10 tours comptés au plus', r5.max === 10, String(r5.max));
        V('sa ligne le dit', /🩸 ×2,5/.test(r5.ligne), r5.ligne);
        V('briser sa Charge : la Soif retombe', r5.charge && r5.rompu === 0, String(r5.rompu));
        V('contre-épreuve : en phase 1, pas de Soif', !r5.p1, String(r5.p1));
        V('au Sceau, elle ne monte plus', r5.sceau && r5.fige === 3, String(r5.fige));

        // ⑥ un vrai combat
        await page.evaluate(function () { BattleManager._phase = 'init'; $gameMessage.clear(); SceneManager.pop(); });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () {
            ConfigManager.vitesseCombat = 3;
            var _set = Game_BattlerBase.prototype.setHp;
            Game_BattlerBase.prototype.setHp = function (hp) { if (this.isActor && this.isActor()) hp = Math.max(hp, 1); _set.call(this, hp); };
            Game_Actor.prototype.isAutoBattle = function () { return true; };
            window.__vu = { puni: 0, faim: 0, soif: 0 };
            var _use = Game_Battler.prototype.useItem;
            Game_Battler.prototype.useItem = function (item) {
                var a = BattleManager._action;
                if (this.isEnemy() && this.isMahoraga() && a && a._forcing && item) {
                    if (item.id === 1322 && this._proieCoup) __vu.puni++;
                    if (item.id === 1324) __vu.faim++;
                }
                _use.call(this, item);
            };
            BattleManager.setup(21, true, true); SceneManager.push(Scene_Battle);
        });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Battle' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { window.boss = $gameTroop.members()[0]; boss.setHp(Math.floor(boss.mhp * 0.62)); });
        try {
            await page.waitForFunction(function () { return (boss._soif >= 2 && __vu.faim > 0) || BattleManager._phase === 'battleEnd' || $gameParty.isAllDead(); }, null, { timeout: 1500000, polling: 1000 });
        } catch (e) {
            var etat = await page.evaluate(function () { return { phase: BattleManager._phase, tour: $gameTroop.turnCount(), pv: boss.hpRate(), vu: __vu, soif: boss._soif, bete: boss._bete }; });
            throw new Error('le combat n\'arrive pas à la Soif : ' + JSON.stringify(etat));
        }
        var r6 = await page.evaluate(function () { return { vu: __vu, soif: boss._soif, tour: $gameTroop.turnCount(), bete: boss._bete }; });
        console.log('\n⑥ Un vrai combat');
        V('posé à 62 % : la proie punie au moins une fois', r6.vu.puni >= 1, String(r6.vu.puni));
        V('puis la Bête, La Faim forcée', r6.bete && r6.vu.faim >= 1, JSON.stringify(r6.vu) + ' · tour ' + r6.tour);
        V('la Soif monte', r6.soif >= 2, String(r6.soif));
        V('aucune erreur dans la page', erreurs.length === 0, erreurs.join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    }
    if (nav) await nav.close();
    serveur.close();
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles');
    process.exit(ko ? 1 : 0);
})();
