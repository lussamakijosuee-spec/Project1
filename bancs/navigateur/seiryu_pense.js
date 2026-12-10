/*
 * BANC NAVIGATEUR — SEIRYU PENSE (Korrah.js v1.6, 2026-12-10)
 * ---------------------------------------------------------------------------
 * JOKO : « Même les ordres donnés. Il faut mettre beaucoup plus stratégique et
 * intelligence », puis « I1 Il pèse, I2 Il anticipe, I3 Ordres intelligents ».
 *
 *   ① il pèse : l'allié au bord soigné, pas de soin gaspillé à 95 %, achever
 *      en Assaut, Vague Grand sur une faiblesse qui brise un bouclier, garder
 *      ses PM pour un soin d'urgence ;
 *   ② il anticipe : la cible qu'un Marqué montre (soignée avant le coup ; sans
 *      rien lu, rien), l'élan qui fait peser la garde de groupe ;
 *   ③ les ordres : « Vise ça » prend son meilleur coup et garde la cible,
 *      « Soigne-le » le soin qui sert (Guérir, Dragon Rend, Souffle Long) ;
 *      contre-épreuve : Étau reste exact ; la cible tombée, il l'oublie ;
 *   ④ contre-épreuve : `Seiryu._sansPenser`, la liste de la v1.5 ;
 *   ⑤ un vrai tour avec « Vise ça » ; aucune erreur.
 *
 *   node bancs/navigateur/seiryu_pense.js        (lance son propre serveur)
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
    setTimeout(function () { console.log('   ✗ le banc dépasse 6 minutes : arrêté'); process.exit(2); }, 360000).unref();
    console.log('SEIRYU PENSE');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });


        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4]; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () {
            $gameParty.members().forEach(function (a) { a.recoverAll(); });
            BattleManager.setup(833, true, true); SceneManager.push(Scene_Battle);
        });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });

        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, k = $gameActors.actor(2), s = $gameActors.actor(6), ael = $gameActors.actor(4), o = {};
            sc.update = function () { };
            BattleManager._phase = 'turn';
            var e = $gameTroop.members();
            // des ennemis d'un vrai combat (rang B ×5,8 : des milliers de PV) — ses coups en entament une part
            e.forEach(function (x) { x.addParam(0, 20000); x.recoverAll(); });
            Seiryu.experience(60); Seiryu.posture('libre');
            var hasard = Math.random; Math.random = function () { return 0.5; };
            function id(b) { var x = b.currentAction(); return x && x.item() ? x.item().id : 0; }
            function cible(b) { var x = b.currentAction(); return x ? x._targetIndex : null; }
            function decide() { s.clearActions(); s.makeActions(); return id(s); }
            function pleins() {
                $gameParty.battleMembers().forEach(function (m) { m.clearResult(); [143, 130, 229, 228].forEach(function (st) { m.removeState(st); }); m.setHp(m.mhp); m.setMp(m.mmp); });
                e.forEach(function (x) { x.removeState(261); x._lu = null; x._sh = 0; x.appear(); x.setHp(x.mhp); });
                $gameParty._seiryuFocus = null;
            }
            function eau(x) { x.elementRate = function (el) { return el === 9 ? 2 : Game_Battler.prototype.elementRate.call(this, el); }; }
            function sec(x) { delete x.elementRate; }

            // ① il pèse
            pleins(); ael.setHp(Math.floor(ael.mhp * 0.2));
            o.urgent = [decide(), cible(s), $gameParty.members().indexOf(ael)];
            pleins(); $gameParty.battleMembers().forEach(function (m) { m.setHp(Math.floor(m.mhp * 0.95)); m.addState(229); m.addState(143); });
            o.presquePleins = decide();
            // achever : en Assaut, l'ennemi qu'il tue plutôt qu'un entier
            pleins(); Seiryu.posture('agressif'); e[1].setHp(50); o.acheve = [decide(), cible(s)];
            e.forEach(function (x, i) { if (i) { x.hide(); } });
            // le bouclier : un seul ennemi, faible à l'eau, un point de bouclier → Vague Grand
            e[0]._sh = 1; eau(e[0]); o.bouclier = decide();
            e[0]._sh = 0; sec(e[0]);
            Seiryu.posture('libre');
            // garder de quoi soigner : 20 PM, rien à soigner — pas la Bénédiction (18), qui le laisserait sans soin d'urgence
            pleins(); e.forEach(function (x, i) { if (i) { x.hide(); } });
            $gameParty.battleMembers().forEach(function (m) { m.addState(229); });
            o.pleinPM = decide(); s.setMp(20); o.peuPM = decide();

            // ② il anticipe
            pleins();
            ael.setHp(Math.floor(ael.mhp * 0.6));
            $gameParty.battleMembers().forEach(function (m) { m.addState(229); m.addState(143); });
            o.sansLu = decide();
            e[0].addParam(2, 99999);
            e[0]._lu = { jeton: LeMarqueSeLit._jeton, actions: [{ skill: 1, objet: false, qui: ael, mot: '' }] };
            o.menaces = Seiryu.menaces().map(function (m) { return m.sur.name() + ':' + Math.round(m.degats); }).join(',');
            o.avecLu = [decide(), cible(s), $gameParty.members().indexOf(ael)];
            e[0]._lu = null; e[0].addParam(2, -99999);
            // l'élan : la garde de groupe pèse plus quand un gros coup arrive
            pleins();
            var g0 = Seiryu.noter('libre').filter(function (c) { return c.skill === 1262; })[0];
            e[0].addState(261);
            var g1 = Seiryu.noter('libre').filter(function (c) { return c.skill === 1262; })[0];
            o.elan = [g0 ? +g0.score.toFixed(2) : null, g1 ? +g1.score.toFixed(2) : null, decide()];

            // ③ les ordres
            pleins();
            var file = [], q = BattleManager.queueForceAction;
            BattleManager.queueForceAction = function (b, sk, t) { file.push(sk + '@' + t); };
            function ordre(sk, t) { file = []; var act = new Game_Action(k); act.setSkill(sk); act.apply(t); return file.join(','); }
            eau(e[2]);
            o.vise = ordre(1255, e[2]); o.focus = Seiryu.focus();
            sec(e[2]);
            o.viseSec = ordre(1255, e[1]);
            o.etau = ordre(1256, e[2]);
            $gameParty._seiryuFocus = null;
            ael.setHp(ael.mhp - 300); o.soignePeu = ordre(1264, ael);
            ael.setHp(Math.floor(ael.mhp * 0.5)); o.soigneBeaucoup = ordre(1264, ael);
            $gameParty.battleMembers().forEach(function (m) { if (m !== s) { m.setHp(Math.floor(m.mhp * 0.4)); } });
            o.soigneTrois = ordre(1264, ael);
            BattleManager.queueForceAction = q;
            // la cible gardée : en Assaut, deux ennemis égaux — il prend celle de « Vise ça »
            pleins(); Seiryu.posture('agressif');
            $gameParty._seiryuFocus = 2; o.garde = [decide(), cible(s)];
            e[2].setHp(0); e[2].addState(e[2].deathStateId()); decide(); o.focusApresMort = Seiryu.focus(); e[2].removeState(e[2].deathStateId()); e[2].setHp(e[2].mhp);
            Seiryu.posture('libre');

            // ④ contre-épreuve : sans la pensée, la liste de la v1.5
            pleins(); ael.setHp(Math.floor(ael.mhp * 0.6)); e[0].addParam(2, 99999);
            $gameParty.battleMembers().forEach(function (m) { m.addState(229); m.addState(143); });
            e[0]._lu = { jeton: LeMarqueSeLit._jeton, actions: [{ skill: 1, objet: false, qui: ael, mot: '' }] };
            Seiryu._sansPenser = true; o.v15 = decide(); Seiryu._sansPenser = false;
            e[0]._lu = null; e[0].addParam(2, -99999);
            Math.random = hasard;
            pleins();
            return o;
        });
        var a = r;
        v('① un allié à 20 % : il le soigne (Ce Que Le Dragon Rend, sur lui)', a.urgent[0] === 1259 && a.urgent[1] === a.urgent[2], JSON.stringify(a.urgent));
        v('① tout le monde à 95 %, couvert et béni : il ne gaspille pas un soin', [1259, 8, 1260].indexOf(a.presquePleins) < 0, a.presquePleins);
        v('① en Assaut : il achève l\'ennemi à 50 PV plutôt qu\'un entier', a.acheve[1] === 1 || a.acheve[1] === -1, JSON.stringify(a.acheve));
        v('① un bouclier à un point, faible à l\'eau : Vague Grand', a.bouclier === 219, a.bouclier);
        v('① 20 PM, rien à soigner : pas la Bénédiction (il garde son soin d\'urgence)', a.peuPM !== 298, 'plein : ' + a.pleinPM + ' · 20 PM : ' + a.peuPM);
        v('② sans rien lu, Aël à 60 % : il ne la soigne pas', [1259, 8].indexOf(a.sansLu) < 0, a.sansLu);
        v('② un Marqué montre un coup qui la ferait tomber : il la soigne avant', [1259, 8, 1260].indexOf(a.avecLu[0]) >= 0 && (a.avecLu[1] === a.avecLu[2] || a.avecLu[0] === 1260), JSON.stringify(a.avecLu) + ' · ' + a.menaces);
        v('② un ennemi prend son élan : la garde de groupe pèse plus, il la met', a.elan[1] > a.elan[0] && a.elan[2] === 1262, JSON.stringify(a.elan));
        v('③ « Vise ça » sur un ennemi faible à l\'eau : Vague Grand, sur lui', a.vise === '219@2', a.vise);
        v('③ il garde la cible de « Vise ça »', a.focus === 2, a.focus);
        v('③ « Vise ça » sans faiblesse : son meilleur coup, pas toujours les poings', /^\d+@1$/.test(a.viseSec), a.viseSec);
        v('③ contre-épreuve : « Étau » reste exact (Étau de l\'Armure)', a.etau === '1251@2', a.etau);
        v('③ « Soigne-le », 300 PV manquent : Guérir (5 PM)', a.soignePeu.indexOf('8@') === 0, a.soignePeu);
        v('③ « Soigne-le », la moitié manque : Ce Que Le Dragon Rend', a.soigneBeaucoup.indexOf('1259@') === 0, a.soigneBeaucoup);
        v('③ « Soigne-le », trois blessés : Le Souffle Long', a.soigneTrois.indexOf('1260@') === 0, a.soigneTrois);
        v('③ en Assaut, deux ennemis égaux : il frappe celui de « Vise ça »', a.garde[1] === 2 || a.garde[1] === -1, JSON.stringify(a.garde));
        v('③ la cible tombée, il l\'oublie', a.focusApresMort === null, a.focusApresMort);
        v('④ contre-épreuve : sans la pensée (v1.5), il ne lit pas le Marqué', [1259, 8].indexOf(a.v15) < 0, a.v15);

        // ⑤ un vrai tour : Korrah ordonne « Vise ça », seiryu frappe
        var t = await page.evaluate(function () {
            var sc = SceneManager._scene; delete sc.update;
            var s = $gameActors.actor(6), k = $gameActors.actor(2), fait = [];
            var _u = Game_Action.prototype.apply;
            Game_Action.prototype.apply = function (c) { var su = this.subject(); if (su && su.isActor() && su.actorId() === 6 && this.item()) { fait.push(this.item().id); } if (su === k && this.item() && this.item().id === 1255 && c && c.isEnemy()) { window.__cibleK = c.index(); } return _u.call(this, c); };
            window.__fait = fait;
            $gameParty.members().forEach(function (a) {
                a.clearActions();
                if (a.actorId() === 6) { a.makeActions(); return; }
                var act = new Game_Action(a);
                if (a === k) { act.setSkill(1255); act.setTarget(0); } else { act.setGuard(); }
                a._actions = [act];
            });
            BattleManager.startTurn();
            BattleManager._actorIndex = -1;
            [sc._actorCommandWindow, sc._partyCommandWindow].forEach(function (w) { w.deactivate(); w.close(); });
            sc._statusWindow.deselect();
            return true;
        });
        await page.waitForFunction(function () { return BattleManager._phase === 'input' || BattleManager.isBattleEnd(); }, null, { timeout: 120000 }).catch(function () { });
        var f = await page.evaluate(function () { return { fait: window.__fait.slice(0, 6), focus: Seiryu.focus(), cibleK: window.__cibleK }; });
        v('⑤ un vrai tour : « Vise ça » le fait frapper, et il garde la cible', f.fait.some(function (x) { return [219, 1249, 1250, 1251, 469].indexOf(x) >= 0; }) && f.focus === f.cibleK, JSON.stringify(f));
        v('⑤ aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) { ko++; console.log('   ✗ le banc a planté : ' + e.message); }
    if (nav) { await nav.close(); }
    serveur.close();
    console.log('\n' + ok + ' passé(s), ' + ko + ' échec(s)');
    process.exit(ko ? 1 : 0);
})();
