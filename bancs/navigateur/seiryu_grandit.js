/*
 * BANC NAVIGATEUR — SEIRYU GRANDIT (Korrah.js v1.5, 2026-12-10)
 * ---------------------------------------------------------------------------
 * JOKO : « Ok juste pour l'avatar de korrah il est inutile honnêtement ? »,
 * puis, sur les pistes S1-S3 : « Oui a tout même la classe », et, sur sa
 * classe : « Les deux ».
 *
 *   ① sa classe : les cinq Paroles de JOKO au niveau 1, ses techniques
 *      d'Avatar rendues (1, 25, 50, 85) ; une partie déjà commencée, au même
 *      niveau, les apprend en entrant au combat (sans oublier ses Paroles) ;
 *   ② il grandit avec elle : chaque statistique vaut au moins 75 % de celle de
 *      Korrah ; contre-épreuves : au-dessus du plancher, sa classe (ses PV au
 *      niveau 89) ; les autres héros ne bougent pas ;
 *   ③ les ordres de Korrah remarchent (« Avatar — Vise ça » → Poings Enchaînés) ;
 *      contre-épreuve : une technique qu'il ne connaît pas → « Ne sait pas
 *      encore », et il ne fait rien ;
 *   ④ son IA se sert des Paroles : l'urgent (Ce Que Le Dragon Rend, puis
 *      Guérir sans ses PM), Vague Grand contre un ennemi, Souffle du Nord
 *      contre trois, la Bénédiction si personne ne la porte (pas en Assaut),
 *      le Flux de Mana à qui manque de PM ;
 *   ⑤ sa ligne : « 🛡 n » quand il a encaissé, rien à 0 ;
 *   ⑥ un vrai tour : il agit avec une de ses techniques ; aucune erreur.
 *
 *   node bancs/navigateur/seiryu_grandit.js        (lance son propre serveur)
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
    console.log('SEIRYU GRANDIT');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        // ① et ② hors combat
        var a = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4];
            var o = {}, c = $dataClasses[5].learnings;
            o.joko = c.slice(0, 5).map(function (l) { return l.level + ':' + l.skillId; }).join(',');
            o.avatar = c.slice(5).map(function (l) { return l.level + ':' + l.skillId; }).join(',');
            var k = $gameActors.actor(2), s = $gameActors.actor(6), ves = $gameActors.actor(1);
            s._level = 1; s.initSkills();
            o.n1 = [0, 2, 3, 4, 5].map(function (i) { return [s.param(i), Math.floor((k.paramBase(i) + k.paramPlus(i)) * 0.75)]; });
            o.classe1 = s.paramBase(0);
            s._level = 89; s.initSkills();
            o.pv89 = [s.mhp, s.paramBase(0), Math.floor(k.mhp * 0.75)];
            o.vesper = [ves.atk, ves.paramBase(2) + ves.paramPlus(2)];
            // une partie d'avant : seiryu au niveau de Korrah, ne connaissant que les Paroles
            s._level = k._level; s._skills = [8, 925, 219, 297, 298];
            return o;
        });
        v('① les cinq Paroles de JOKO restent, au niveau 1, en tête', a.joko === '1:8,1:925,1:219,1:297,1:298', a.joko);
        v('① ses techniques d\'Avatar rendues (1, 25, 50, 85)', a.avatar === '1:469,1:470,1:471,1:1259,1:1261,25:1249,25:1250,25:1260,50:1251,50:1252,50:1262,85:1253,85:1254', a.avatar);
        v('② au niveau 1, chaque statistique vaut au moins 75 % de Korrah', a.n1.every(function (x) { return x[0] >= x[1]; }), JSON.stringify(a.n1) + ' (sa classe seule : ' + a.classe1 + ' PV)');
        v('② contre-épreuve : au-dessus du plancher, sa classe (PV au niveau 89)', a.pv89[0] === a.pv89[1] && a.pv89[1] > a.pv89[2], JSON.stringify(a.pv89));
        v('② contre-épreuve : Vesper ne bouge pas', a.vesper[0] === a.vesper[1], JSON.stringify(a.vesper));

        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () {
            $gameParty.members().forEach(function (a) { a.recoverAll(); });
            BattleManager.setup(833, true, true); SceneManager.push(Scene_Battle);
        });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });

        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, k = $gameActors.actor(2), s = $gameActors.actor(6), o = {};
            o.appris = [8, 925, 219, 297, 298, 469, 1259, 1261, 1249, 1251, 1253, 1254].every(function (id) { return s.isLearnedSkill(id); });
            o.present = Seiryu.present();
            sc.update = function () { };
            BattleManager._phase = 'turn';
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            Seiryu.experience(60); Seiryu.posture('libre');
            // ③ et ④ vérifient la liste de la v1.5 (toujours là : `ilPense` non) ; sa pensée (v1.6) a son banc, seiryu_pense
            Seiryu._sansPenser = true;
            var hasard = Math.random; Math.random = function () { return 0.5; };
            function id(b) { var x = b.currentAction(); return x && x.item() ? x.item().id : 0; }
            function decide() { s.clearActions(); s.makeActions(); return id(s); }
            function tous(f) { $gameParty.battleMembers().forEach(f); }
            function pleins() { tous(function (m) { m.clearResult(); m.removeState(143); m.removeState(130); m.removeState(229); m.removeState(228); m.setHp(m.mhp); m.setMp(m.mmp); }); }

            // ③ les ordres
            var file = [];
            var q = BattleManager.queueForceAction; BattleManager.queueForceAction = function (b, sk, t) { file.push(b.actorId() + ':' + sk); };
            function ordre(sk) { file = []; var act = new Game_Action(k); act.setSkill(sk); act.setTarget(0); act.apply($gameTroop.members()[0]); return file.join(','); }
            o.vise = ordre(1255);
            s.forgetSkill(1251); o.sansEtau = ordre(1256); s.learnSkill(1251);
            BattleManager.queueForceAction = q;

            // ④ son IA
            pleins();
            var ael = $gameActors.actor(4);
            ael.setHp(Math.floor(ael.mhp * 0.2)); o.urgent = decide();
            s.setMp(10); o.urgentSansPM = decide();
            pleins();
            o.benit = decide();
            tous(function (m) { m.addState(229); });
            o.benir = decide();
            tous(function (m) { m.addState(143); });
            ael.setMp(Math.floor(ael.mmp * 0.3)); o.flux = decide();
            ael.addState(130);
            var e = $gameTroop.members();
            o.trois = [e.length, decide()];
            e.forEach(function (x, i) { if (i) { x.hide(); } });
            o.un = decide();
            e.forEach(function (x) { x.appear(); });
            pleins(); Seiryu.posture('agressif'); o.assaut = decide(); Seiryu.posture('libre');

            // ⑤ la ligne
            Seiryu._sansPenser = false;
            $gameParty._seiryuBilan.encaisse = 0; o.ligne0 = FroidConfie.ligneKorrah();
            $gameParty._seiryuBilan.encaisse = 1240; o.ligne = FroidConfie.ligneKorrah();
            $gameParty._seiryuBilan.encaisse = 0;
            Math.random = hasard;
            pleins();
            return o;
        });
        v('① une partie d\'avant apprend ses techniques en entrant au combat, ses Paroles gardées', r.appris && r.present);
        v('③ « Avatar — Vise ça » : seiryu frappe de Poings Enchaînés', r.vise === '6:1249', r.vise);
        v('③ contre-épreuve : une technique qu\'il ne connaît pas → il ne fait rien', r.sansEtau === '', r.sansEtau || '(rien)');
        v('④ l\'urgent : Ce Que Le Dragon Rend', r.urgent === 1259, r.urgent);
        v('④ sans ses PM : Guérir (5 PM), la Parole de JOKO', r.urgentSansPM === 8, r.urgentSansPM);
        v('④ personne à soigner : le Souffle Qui Couvre ou la Bénédiction', r.benit === 1262 || r.benit === 298 || r.benit === 471, r.benit);
        v('④ la garde de groupe portée : la Bénédiction Stellaire', r.benir === 298, r.benir);
        v('④ la garde posée : le Flux de Mana à Aël (30 % de PM)', r.flux === 297, r.flux);
        v('④ contre trois ennemis : Souffle du Nord (zone)', r.trois[0] >= 3 && r.trois[1] === 925, JSON.stringify(r.trois));
        v('④ contre un seul : Vague Grand', r.un === 219, r.un);
        v('④ contre-épreuve : en Assaut, il frappe', [925, 219, 1253, 1254, 1251, 1250, 469, 470, 1249].indexOf(r.assaut) >= 0, r.assaut);
        v('⑤ sa ligne dit ce qu\'il a encaissé', /🛡 1240/.test(r.ligne), r.ligne);
        v('⑤ contre-épreuve : rien encaissé, rien écrit', !/🛡/.test(r.ligne0), r.ligne0);

        // ⑥ un vrai tour, combat très rapide
        var t = await page.evaluate(function () {
            var sc = SceneManager._scene; delete sc.update;
            var s = $gameActors.actor(6), fait = [];
            var _u = Game_Action.prototype.apply;
            Game_Action.prototype.apply = function (c) { var su = this.subject(); if (su && su.isActor() && su.actorId() === 6 && this.item()) { fait.push(this.item().id); } return _u.call(this, c); };
            window.__fait = fait;
            // tout le monde se garde, seiryu décide seul (le chemin de lavatar_obeit)
            $gameParty.members().forEach(function (a) {
                a.clearActions();
                if (a.actorId() === 6) { a.makeActions(); return; }
                var act = new Game_Action(a); act.setGuard(); a._actions = [act];
            });
            BattleManager.startTurn();
            BattleManager._actorIndex = -1;
            [sc._actorCommandWindow, sc._partyCommandWindow].forEach(function (w) { w.deactivate(); w.close(); });
            sc._statusWindow.deselect();
            return s.skills().length;
        });
        await page.waitForFunction(function () { return window.__fait.length > 0 || BattleManager.isBattleEnd(); }, null, { timeout: 120000 }).catch(function () { });
        var f = await page.evaluate(function () { return { fait: window.__fait.slice(0, 3), connus: $gameActors.actor(6).skills().map(function (x) { return x.id; }) }; });
        v('⑥ un vrai tour : il agit avec une de ses techniques', f.fait.length > 0 && f.connus.indexOf(f.fait[0]) >= 0, JSON.stringify(f.fait));
        v('⑥ aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) { ko++; console.log('   ✗ le banc a planté : ' + e.message); }
    if (nav) { await nav.close(); }
    serveur.close();
    console.log('\n' + ok + ' passé(s), ' + ko + ' échec(s)');
    process.exit(ko ? 1 : 0);
})();
