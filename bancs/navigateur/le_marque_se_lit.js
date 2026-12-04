/*
 * BANC NAVIGATEUR — LE MARQUÉ SE LIT (LeMarqueSeLit v1.0, 2026-12-04)
 * ---------------------------------------------------------------------------
 * JOKO, sur L1 : « Oui suis ton ordre » — ludwing lit l'ennemi qu'il a marqué :
 * le coup et la cible se voient, et ce qui est montré arrive.
 *
 *   ① à la saisie, au-dessus d'un ennemi 👁 Marqué : « 👁 Coup → Cible », celui
 *      qu'il a vraiment prévu ; rien au-dessus de l'autre (pas marqué) ;
 *   ② ce qui est montré arrive : 20 tirages, l'IA de Yanfly (au moment d'agir :
 *      getNextSubject → setAIPattern) ne change ni le coup ni la cible ;
 *   ③ contre-épreuves : sans la règle, les mêmes 20 tirages changent son choix ;
 *      l'ennemi pas marqué change aussi ;
 *   ④ sa cible est tombée : il en prend une autre et le dit ;
 *   ⑤ il ne peut plus le faire : il se ravise (l'IA choisit) et le dit ;
 *   ⑥ la fin du tour efface ce qui a été lu ;
 *   ⑦ le vrai combat, trois tours : l'étiquette se voit à la saisie, et le
 *      Marqué joue exactement le coup et la cible montrés ; contre-épreuve :
 *      montré sans être tenu, au moins une fois sur quatre il joue autre chose ;
 *   ⑨ v1.1, ce qui est annoncé arrive : l'Ogre (troupe 6, l'instinct de la
 *      charge) annonce « ⚠ Il prend son élan » — ses actions restent vides quand
 *      un héros commence à choisir (createActions), et il ne fait rien ce
 *      tour-là ; contre-épreuve, la règle coupée : YEP lui redonne un coup et il
 *      frappe le tour même (le bug d'avant) ;
 *   ⑧ aucune erreur dans la page.
 *
 *   Lance son propre petit serveur (ETT_URL pour en prendre un autre).
 *   node bancs/navigateur/le_marque_se_lit.js
 */
var { chromium } = require('playwright');
var http = require('http'), fs = require('fs'), path = require('path');
var RACINE = path.resolve(__dirname, '..', '..');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.ttf': 'font/ttf', '.woff': 'font/woff', '.css': 'text/css' };
var serveur = http.createServer(function (req, res) {
    var f = path.join(RACINE, decodeURIComponent(req.url.split('?')[0]));
    if (f.indexOf(RACINE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
});

(async function () {
    var BASE = process.env.ETT_URL;
    if (!BASE) { await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); }); BASE = 'http://127.0.0.1:' + serveur.address().port; }
    var nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
    var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
    var err = [];
    page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
    var ok = 0, ko = 0;
    var v = function (t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } };
    setTimeout(function () { console.log('   ✗ le banc dépasse 18 minutes : arrêté'); process.exit(2); }, 1080000).unref();

    async function ouvrir(troupe) {
        await page.evaluate(function (troupe) {
            $gameParty.members().forEach(function (a) { a.addParam(0, 9999999); a.recoverAll(); });
            BattleManager.setup(troupe || 1, true, true); SceneManager.push(Scene_Battle);
        }, troupe || 1);
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        await page.evaluate(function () { $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); }); });
    }

    try {
        await page.goto(BASE + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await ouvrir();

        console.log('LE MARQUÉ SE LIT');
        // ① l'étiquette, pendant la saisie (la scène tourne : c'est elle qui dessine)
        await page.evaluate(function () {
            var e0 = $gameTroop.members()[0];
            e0.addState(213); e0._stateTurns[213] = 9;
            BattleManager.startInput();
        });
        await page.waitForFunction(function () { var s = SceneManager._scene._spriteset, e0 = $gameTroop.members()[0]; return s && s._luSprites && s._luSprites.some(function (x) { return x._qui === e0 && x.visible; }); }, null, { timeout: 30000 });
        var r1 = await page.evaluate(function () {
            var S = SceneManager._scene, e0 = $gameTroop.members()[0], e1 = $gameTroop.members()[1];
            function de(e) { return S._spriteset._luSprites.filter(function (x) { return x._qui === e && x.visible; })[0]; }
            var act = e0.action(0), t = act.makeTargets()[0], s0 = de(e0);
            return {
                texte: s0.texte, visible: s0.visible, attendu: '👁 ' + act.item().name + ' → ' + (t ? t.name() : '?'),
                autre: !!de(e1), autreTexte: LeMarqueSeLit.texte(e1), y: s0.y
            };
        });
        console.log('\n① Ce qui se voit');
        v('au-dessus du Marqué, pendant la saisie : son coup et sa cible prévus', r1.visible && r1.texte === r1.attendu, r1.texte + ' (prévu : ' + r1.attendu + ')');
        v('l\'étiquette reste dans l\'écran', r1.y >= 24 && r1.y <= 624, 'y = ' + Math.round(r1.y));
        v('rien au-dessus de l\'ennemi qui n\'est pas marqué', !r1.autre && r1.autreTexte === '');

        // ② à ⑥ : le choix, tiré à la main (la scène figée)
        var r = await page.evaluate(function () {
            var S = SceneManager._scene, vraieMaj = S.update;
            S.update = function () { };
            var o = {}, L = LeMarqueSeLit, e0 = $gameTroop.members()[0], e1 = $gameTroop.members()[1], vraiHasard = Math.random;
            var graine = 1;
            function semer(n) { graine = n; Math.random = function () { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; }; }
            function choix(e) { var a = e.action(0); return a ? a.item().id + '→' + a._targetIndex : '—'; }
            function annonces(e) { return (e._ctAnnonces || []).map(function (a) { return a.texte; }); }
            function tirages(e, marquer) {
                var gardes = 0, changes = 0, vus = {};
                for (var k = 1; k <= 20; k++) {
                    semer(k * 7919); e.makeActions(); if (marquer) { L.lire(e); }
                    var avant = choix(e);
                    semer(k * 104729 + 3); L.agir(e);
                    var apres = choix(e); vus[apres] = 1;
                    if (apres === avant) gardes++; else changes++;
                }
                return { gardes: gardes, changes: changes, differents: Object.keys(vus).length };
            }
            try {
                o.tenu = tirages(e0, true);
                L._eteint = true; o.sansRegle = tirages(e0, true); L._eteint = false;
                o.pasMarque = tirages(e1, false);

                // ④ sa cible est tombée
                semer(11); e0.makeActions(); e0.action(0).setSkill(1); e0.action(0).setTarget(0); L.lire(e0);
                var vise = $gameParty.members()[0];
                vise.addState(1); e0._ctAnnonces = [];
                L.agir(e0);
                var t = e0.action(0).makeTargets()[0];
                o.tombe = { coup: e0.action(0).item().id, cible: t ? t.name() : '', avant: vise.name(), annonces: annonces(e0) };
                vise.removeState(1); vise.recoverAll();

                // ⑤ il ne peut plus le faire
                semer(13); e0.makeActions(); e0.action(0).setSkill(831); e0.action(0).setTarget(1); L.lire(e0);
                e0.canUse = function (it) { return !it || it.id !== 831; };
                e0._ctAnnonces = [];
                L.agir(e0);
                o.ravise = { coup: e0.action(0) ? e0.action(0).item().id : 0, annonces: annonces(e0) };
                delete e0.canUse;

                // ⑥ la fin du tour efface ce qui a été lu
                semer(17); e0.makeActions(); L.lire(e0);
                o.avantFin = !!L.lu(e0);
                BattleManager._enteredEndPhase = undefined; BattleManager.endTurn();
                o.apresFin = !!L.lu(e0);
            } finally { Math.random = vraiHasard; S.update = vraieMaj; }
            return o;
        });
        console.log('\n② Ce qui est montré arrive');
        v('20 tirages : l\'IA, au moment d\'agir, ne change ni son coup ni sa cible', r.tenu.gardes === 20, JSON.stringify(r.tenu));
        console.log('\n③ Contre-épreuves');
        v('sans la règle, les mêmes tirages changent son choix', r.sansRegle.changes >= 5, JSON.stringify(r.sansRegle));
        v('l\'ennemi qui n\'est pas marqué change aussi', r.pasMarque.changes >= 5, JSON.stringify(r.pasMarque));
        console.log('\n④ Sa cible est tombée');
        v('il garde son coup et prend une autre cible', r.tombe.coup === 1 && r.tombe.cible && r.tombe.cible !== r.tombe.avant, JSON.stringify(r.tombe));
        v('il le dit : « 👁 Il change de cible · … »', r.tombe.annonces.some(function (t) { return /Il change de cible · /.test(t); }), r.tombe.annonces.join(' | '));
        console.log('\n⑤ Il ne peut plus le faire');
        v('il se ravise : l\'IA choisit un coup qu\'il peut faire', r.ravise.coup && r.ravise.coup !== 831, JSON.stringify(r.ravise));
        v('il le dit : « 👁 Il se ravise »', r.ravise.annonces.indexOf('👁 Il se ravise') >= 0);
        console.log('\n⑥ La fin du tour');
        v('ce qui a été lu ne tient que jusqu\'à la fin du tour', r.avantFin && !r.apresFin);

        // ⑦ le vrai combat
        console.log('\n⑦ Le vrai combat, trois tours');
        await page.evaluate(function () { SceneManager.pop(); BattleManager._phase = 'quitte'; $gameMessage.clear(); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await ouvrir();
        await page.evaluate(function () {
            window._joue = [];
            var _sa = BattleManager.startAction;
            BattleManager.startAction = function () {
                var s = this._subject, a = s && s.currentAction();
                if (s && s.isEnemy() && s.index() === 0 && a && a.item()) {
                    var t = a.makeTargets()[0];
                    window._joue.push({ tour: $gameTroop.turnCount(), coup: a.item().id, cible: t ? t.name() : '' });
                }
                return _sa.apply(this, arguments);
            };
        });
        async function jouerTours(nb) {
        var tours = [];
        for (var n = 0; n < nb; n++) {
            await page.evaluate(function () {
                var e0 = $gameTroop.members()[0];
                e0.addState(213); e0._stateTurns[213] = 9;
                BattleManager.startInput();
            });
            await page.waitForFunction(function () { var s = SceneManager._scene._spriteset, e0 = $gameTroop.members()[0]; return BattleManager._phase === 'input' && s._luSprites && s._luSprites.some(function (x) { return x._qui === e0 && x.visible; }); }, null, { timeout: 30000 });
            var vu = await page.evaluate(function () {
                var e0 = $gameTroop.members()[0], lu = LeMarqueSeLit.lu(e0), S = SceneManager._scene;
                var montre = lu.actions.map(function (l) { return { coup: l.skill, cible: l.qui ? l.qui.name() : l.mot }; });
                var texte = S._spriteset._luSprites.filter(function (x) { return x._qui === e0 && x.visible; })[0].texte;
                $gameParty.members().forEach(function (a) { a.makeActions(); if (a.action(0)) a.action(0).setGuard(); });
                window._joue = [];
                S._partyCommandWindow.deactivate(); S._actorCommandWindow.deactivate(); S.endCommandSelection();
                BattleManager.startTurn();
                return { montre: montre, texte: texte };
            });
            await page.waitForFunction(function () { return BattleManager._phase === 'input' || !$gameParty.inBattle(); }, null, { timeout: 120000 });
            var joue = await page.evaluate(function () { return window._joue; });
            tours.push({ montre: vu.montre, texte: vu.texte, joue: joue });
        }
        return tours;
        }
        function pareil(t) { var m = t.montre[0] || {}, j = t.joue[0] || {}; return t.joue.length === t.montre.length && m.coup === j.coup && m.cible === j.cible; }
        var tours = await jouerTours(3);
        tours.forEach(function (t, i) {
            var m = t.montre[0] || {}, j = t.joue[0] || {};
            v('tour ' + (i + 1) + ' : montré « ' + t.texte + ' », joué exactement', pareil(t), 'joué : ' + JSON.stringify(t.joue));
        });
        await page.evaluate(function () { LeMarqueSeLit._sansTenir = true; });
        var sans = await jouerTours(4);
        await page.evaluate(function () { LeMarqueSeLit._sansTenir = false; });
        v('contre-épreuve : montré sans être tenu, l\'IA de Yanfly change son choix au moment d\'agir', sans.some(function (t) { return !pareil(t); }),
            sans.map(function (t) { return t.texte + ' ⇒ ' + JSON.stringify(t.joue[0] || {}); }).join(' | '));
        // ⑨ ce qui est annoncé arrive : l'élan de l'Ogre
        console.log('\n⑨ Ce qui est annoncé arrive (l\'élan de l\'Ogre)');
        await page.evaluate(function () { SceneManager.pop(); BattleManager._phase = 'quitte'; $gameMessage.clear(); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await ouvrir(6);
        await page.evaluate(function () {
            window._ogre = [];
            var _sa = BattleManager.startAction;
            BattleManager.startAction = function () {
                var s = this._subject, a = s && s.currentAction();
                if (s && s.isEnemy() && a && a.item()) { window._ogre.push(a.item().name); }
                return _sa.apply(this, arguments);
            };
        });
        async function tourElan(sansRegle) {
            await page.waitForFunction(function () { return BattleManager._phase === 'input'; }, null, { timeout: 120000 });
            var avant = await page.evaluate(function (sansRegle) {
                LeMarqueSeLit._eteint = !!sansRegle;
                var e = $gameTroop.members()[0], S = SceneManager._scene;
                e.removeState(261); e.clearResult(); e._compteElan = 2;   // la 3ᵉ saisie de l'instinct : l'élan (MV ne repose pas un état ôté sans clearResult)
                e._ctAnnonces = [];
                BattleManager.startInput();
                var o = { elan: e.isStateAffected(261), annonces: (e._ctAnnonces || []).map(function (a) { return a.texte; }), actions: e._actions.length };
                BattleManager.createActions();                    // ce que fait YEP quand un héros commence à choisir
                o.apresCreer = e._actions.length;
                $gameParty.members().forEach(function (a) { a.makeActions(); if (a.action(0)) a.action(0).setGuard(); });
                window._ogre = [];
                S._partyCommandWindow.deactivate(); S._actorCommandWindow.deactivate(); S.endCommandSelection();
                BattleManager.startTurn();
                return o;
            }, sansRegle);
            await page.waitForFunction(function () { return BattleManager._phase === 'input' || !$gameParty.inBattle(); }, null, { timeout: 120000 });
            avant.joue = await page.evaluate(function () { LeMarqueSeLit._eteint = false; return window._ogre; });
            return avant;
        }
        var el = await tourElan(false);
        v('il annonce « ⚠ Il prend son élan », ses actions vidées', el.elan && el.actions === 0 && el.annonces.indexOf('⚠ Il prend son élan') >= 0, JSON.stringify(el));
        v('un héros commence à choisir (createActions) : elles restent vides', el.apresCreer === 0, 'après : ' + el.apresCreer);
        v('ce tour-là, il ne fait rien', el.joue.length === 0, 'joué : ' + JSON.stringify(el.joue));
        var sansE = await tourElan(true);
        v('contre-épreuve, la règle coupée : YEP lui redonne un coup et il frappe le tour même', sansE.elan && sansE.apresCreer > 0 && sansE.joue.length > 0, JSON.stringify(sansE));

        console.log('\n⑧ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        await nav.close();
        serveur.close();
        console.log('\n' + (ko ? '❌ ' + ko + ' échec(s) — ' : '✅ ') + ok + ' contrôle(s) réussi(s)');
        process.exit(ko ? 1 : 0);
    }
})();
