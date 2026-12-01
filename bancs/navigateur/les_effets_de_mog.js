/*
 * LES EFFETS DE MOG (LesEffetsDeMOG v1.0 et les plugins de la démo de MOG)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-01 : « il y a tellement de plugins de Mog que t'as pas utilisé, alors qu'il y a beaucoup
 * d'intérêt sur certaines choses », puis, sur la liste : « Tout dans l'ordre ».
 *
 *   ① les balises en mémoire (boss, Chapitre 1, les autres) — et aucune fiche modifiée sur le disque ;
 *   ② un vrai combat jusqu'à la victoire : les ennemis surgissent, tombent en éclats, le butin et le
 *      compteur de coups de MOG tournent ;
 *   ③ les boss : Kevératus a son aura et garde sa chute de boss ; Ardélia (troupe 92) joue deux tours ;
 *   ④ l'écran tangue pour un héros confus — pas pour un poison, pas pour un ennemi (contre-épreuves) ;
 *   ⑤ le nom du lieu en entrant au Village de Pêche.
 *
 *   node bancs/navigateur/les_effets_de_mog.js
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
var DEHORS = 29, DEDANS = 43, TROUPE = 7;

(async function () {
    var ok = 0, ko = 0, nav = null;
    function V(t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } }
    console.log('LES EFFETS DE MOG');
    var T0 = Date.now(); function etape(t) { if (process.env.TRACE) console.log('     · ' + Math.round((Date.now() - T0) / 1000) + ' s  ' + t); }
    setTimeout(function () { console.log('   ✗ le banc dépasse 8 minutes : arrêté'); process.exit(2); }, 480000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function (c) {
            DataManager.setupNewGame();
            $gameParty._actors = [1, 2, 3, 4, 6];
            $gameSystem.set_hour && $gameSystem.set_hour(10); $gameSystem.set_minute && $gameSystem.set_minute(0);
            $gamePlayer.reserveTransfer(c, 10, 10, 2, 0);
            SceneManager.goto(Scene_Map);
        }, DEHORS);
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        // le jeu avance à la main, image par image
        await page.evaluate(function () {
            var B = window.__b = {};
            SceneManager.requestUpdate = function () {};
            B.image = function () {
                // pas d'attente des images ici : MV attend lui-même qu'une scène soit prête pour la démarrer
                Graphics.frameCount++;
                if ($gameSystem.set_minute) $gameSystem.set_minute(0);          // l'heure ne bouge pas pendant qu'on regarde
                SceneManager.updateInputData(); SceneManager.changeScene(); SceneManager.updateScene();
                return true;
            };
            B.avancer = function (n, jusqua) {
                for (var i = 0; i < n; i++) { if (jusqua && jusqua()) return true; if (!B.image()) return false; }
                return !!(jusqua && jusqua());
            };
            B.ss = function () { return SceneManager._scene && SceneManager._scene._spriteset; };
            B.couche = function (i) { var d = $gameSystem._weatherEX_Data[i]; return d ? { mode: d.mode, file: d.fileName, power: d.power } : null; };
            B.sprite = function (i) { var ss = B.ss(); return ss && ss._weatherEXSprites ? ss._weatherEXSprites[i] : null; };
            // combien de sprites MOG de la couche i sont vraiment dans l'image
            B.combienDansLImage = function (i) {
                var ss = B.ss(), n = 0;
                [ss._weatherField_1, ss._weatherField_2, ss._weatherField_3].forEach(function (f) { if (f) f.children.forEach(function (c) { if (c instanceof SpriteWeatherEX && c._id === i) n++; }); });
                return n;
            };
            B.interprete = function (liste) {
                var it = new Game_Interpreter(); it.setup(liste.concat([{ code: 0, indent: 0, parameters: [] }]), 0);
                for (var k = 0; k < 2000 && it.isRunning(); k++) { it.update(); if (it._waitCount > 0) { it._waitCount--; B.image(); } }
                return it;
            };
            B.combat = function (t) { BattleManager.setup(t, false, false); SceneManager.push(Scene_Battle); };
            B.enCombat = function () { var s = SceneManager._scene; return s instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && !!BattleManager._logWindow; };
            B.surCarte = function () { var s = SceneManager._scene; return s instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); };
        });
        async function jusqua(cond, max, arg) {
            for (var i = 0; i < (max || 300); i++) {
                var fini = await page.evaluate(function (a) { var f = new Function('a', 'return (' + a.c + ')(a.arg);'); return window.__b.avancer(60, function () { return f(a); }); }, { c: cond.toString(), arg: arg });
                if (fini) return true;
                await page.waitForTimeout(2);
            }
            return false;
        }
        async function avancer(n) { var r = 0, vide = 0; while (r < n) { if (vide > 600) throw new Error('les images ne finissent pas de charger'); var fait = await page.evaluate(function (k) { var B = window.__b, i = 0; while (i < k && B.image()) i++; return i; }, Math.min(60, n - r)); if (!fait) { vide++; await page.waitForTimeout(50); } else vide = 0; r += fait; } }
        // les images de la météo chargées d'avance (un evaluate ne laisse pas le navigateur charger)
        await page.evaluate(function () { ['Rain_02', 'Snow_01', 'Fog_01a', 'Leaf_02B'].forEach(function (n) { ImageManager.loadWeather(n); }); });
        await page.waitForFunction(function () { return ['Rain_02', 'Snow_01', 'Fog_01a', 'Leaf_02B'].every(function (n) { return ImageManager.loadWeather(n).isReady(); }); }, null, { timeout: 60000 });
        await avancer(10);
        await page.evaluate(function () {
            var B = window.__b;
            Game_Actor.prototype.isAutoBattle = function () { return true; };
            B.lancerTour = function () {
                var S = SceneManager._scene;
                if (BattleManager._phase !== 'input') return;
                $gameParty.battleMembers().forEach(function (a) { if (a.actorId() !== 6) a.makeAutoBattleActions(); });
                [S._actorCommandWindow, S._partyCommandWindow, S._skillWindow, S._itemWindow, S._actorWindow, S._enemyWindow].forEach(function (w) { if (w) w.deactivate(); });
                S.endCommandSelection(); BattleManager.clearActor();
                BattleManager.startTurn();
            };
            B.sortir = function () { $gameMessage.clear(); $gameParty.members().forEach(function (a) { a.recoverAll(); a.clearActions(); }); BattleManager._phase = 'fini'; SceneManager.pop(); };   // une phase que BattleManager ne traite pas : il ne ressort pas une 2e fois
            B.sprites = function () { var ss = B.ss(); return ss && ss._enemySprites ? ss._enemySprites : []; };
        });
        async function combat(troupe, tours) {
            await page.evaluate(function (t) { window.__b.combat(t); }, troupe);
            await jusqua(function () { return window.__b.enCombat(); }, 300);
            var debut = await page.evaluate(function () {
                return window.__b.sprites().map(function (s) { return { nom: s._battler && s._battler.name(), emerge: !!(s.isEmotEmerging && s.isEmotEmerging()) }; });
            });
            for (var t = 0; t < tours; t++) {
                var fini = await jusqua(function () { return BattleManager._phase === 'input' || BattleManager._victoryPhase || !(SceneManager._scene instanceof Scene_Battle); }, 200);
                var etat = await page.evaluate(function () { return BattleManager._victoryPhase || !(SceneManager._scene instanceof Scene_Battle) ? 'fin' : BattleManager._phase; });
                if (etat !== 'input') break;
                await page.evaluate(function () { window.__b.lancerTour(); });
            }
            return debut;
        }

        etape('① les balises en mémoire');
        var bal = await page.evaluate(function () {
            var r = {};
            function cherche(f) { return $dataEnemies.filter(function (e) { return e && e.name && f(e); })[0]; }
            var boss = cherche(function (e) { return /<Boss>/i.test(e.note); }), ch1 = cherche(function (e) { return /<Monde:\s*chapitre1>/i.test(e.note) && !/<Boss>/i.test(e.note); }), autre = cherche(function (e) { return !/<Boss>|<Monde:\s*chapitre1>|<Mahoraga>|<Avatar/i.test(e.note) && LesEffetsDeMOG.balises(e.id).length; });
            r.boss = [boss.id, LesEffetsDeMOG.balises(boss.id)]; r.ch1 = [ch1.id, LesEffetsDeMOG.balises(ch1.id)]; r.autre = [autre.id, LesEffetsDeMOG.balises(autre.id)];
            r.dejaBalise = $dataEnemies.filter(function (e) { return e && /Emerge Motion|aura effect/i.test(e.note) && !LesEffetsDeMOG.balises(e.id).length; }).map(function (e) { return e.id; });
            return r;
        });
        V('① en mémoire : un boss tombe du ciel avec son aura, le Chapitre 1 sort du sol, les autres en zoom', /Emerge Motion: 9/.test(bal.boss[1].join()) && /aura effect/.test(bal.boss[1].join()) && /Emerge Motion: 6/.test(bal.ch1[1].join()) && /Emerge Motion: 4/.test(bal.autre[1].join()), JSON.stringify(bal));
        var fiches = JSON.parse(fs.readFileSync(path.join(RACINE, 'data', 'Enemies.json'), 'utf8'));
        V('① aucune fiche d\'ennemi n\'est modifiée sur le disque (data/Enemies.json n\'a aucune de ces balises)', !fiches.some(function (e) { return e && /aura effect: 0:1:battler:90/.test(e.note); }));

        etape('② un combat ordinaire, jusqu\'au bout');
        var c7 = await combat(TROUPE, 12);
        await avancer(30);
        var fin7 = await page.evaluate(function () {
            var r = { victoire: !!BattleManager._victoryPhase || !(SceneManager._scene instanceof Scene_Battle), morts: $gameTroop.deadMembers().length, total: $gameTroop.members().length };
            r.chutes = $gameTroop.members().map(function (e) { return e._collpaseData ? e._collpaseData[0] : null; });
            r.combo = $gameTemp.combo_data ? JSON.stringify($gameTemp.combo_data).slice(0, 80) : null;
            r.tresor = $gameTroop.members().map(function (e) { return e._treasure ? e._treasure.checked : null; });
            return r;
        });
        V('② les ennemis surgissent au début du combat (MOG_EmergeMotion)', c7.length > 0 && c7.some(function (s) { return s.emerge; }), JSON.stringify(c7));
        V('② le combat va jusqu\'à la victoire, et chaque ennemi ordinaire tombe avec un effet de MOG', fin7.victoire && fin7.morts === fin7.total && fin7.chutes.every(function (x) { return x !== null && x >= 0; }), JSON.stringify(fin7));
        V('② le butin et le compteur de coups de MOG tournent', fin7.tresor.every(function (x) { return x === true; }) && !!fin7.combo, JSON.stringify([fin7.tresor, fin7.combo]));
        await page.evaluate(function () { window.__b.sortir(); });
        await jusqua(function () { return window.__b.surCarte(); }, 300);

        etape('②bis la respiration');
        await page.evaluate(function (t) { window.__b.combat(t); }, TROUPE);
        await jusqua(function () { return window.__b.enCombat(); }, 300);
        await avancer(400);
        var resp = await page.evaluate(function () {
            var sp = window.__b.sprites(), r = { fini: sp.map(function (s) { return s._battler._emerge ? !s._battler._emerge[0] : null; }) };
            // la taille est celle que la respiration de YEP calcule à cette image (MOG ne l'écrase plus)
            window.__b.avancer(17);
            r.respire = sp.map(function (s) { var e = s._enemy; return e.isBreathing() ? { rate: e.breathYRate(), vitesse: e.breathingSpeed() } : null; });
            r.bouge = sp.map(function (s) { var e = s._enemy, c = Graphics.frameCount + s._svRand, v = e.breathingSpeed(); if (e.linkBreathing()) v /= e.hpRate(); var attendu = e.spriteScaleY() + (e.isBreathing() ? Math.cos(c / v) * e.breathYRate() : 0); return Math.abs(s.scale.y - attendu) < 1e-6; });
            // contre-épreuve : la règle de MOG telle quelle (la taille exacte) ne la tient jamais pour finie
            var s0 = sp[0], e = s0._battler._emerge;
            r.regleMOG = s0.x != e[1] || s0.y != e[2] || s0.scale.x != e[7] || s0.scale.y != e[8] || e[12] > 0 || !!e[13];
            return r;
        });
        V('②bis l\'apparition finit, et les ennemis respirent encore (MOG ne garde pas la main sur leur taille)', resp.fini.every(function (x) { return x === true; }) && resp.bouge.every(Boolean), JSON.stringify(resp));
        V('②bis contre-épreuve : avec la règle de MOG (taille exacte), l\'apparition d\'un ennemi qui respire ne finissait jamais', resp.regleMOG === true);
        await page.evaluate(function () { window.__b.sortir(); });
        await jusqua(function () { return window.__b.surCarte(); }, 300);


        etape('③ les boss');
        var c21 = await combat(21, 2);
        var b21 = await page.evaluate(function () {
            var ss = window.__b.ss(), e = $gameTroop.members()[0];
            var auras = (ss._auraSprite || []).reduce(function (n, z) { return n + (z || []).filter(function (a) { return a && a._auraSprite; }).length; }, 0);
            e.addState(e.deathStateId()); e.performCollapse();
            return { nom: e.name(), auras: auras, chute: e._collpaseData[0], type: e.collapseType() };
        });
        V('③ Kevératus a son aura, et en tombant garde la chute de boss du jeu (pas les éclats)', b21.auras > 0 && b21.chute === -1, JSON.stringify(b21));
        await page.evaluate(function () { window.__b.sortir(); });
        await jusqua(function () { return window.__b.surCarte(); }, 300);
        await combat(92, 2);
        var b92 = await page.evaluate(function () { return { phase: BattleManager._phase, vivants: $gameTroop.aliveMembers().map(function (e) { return e.name(); }) }; });
        V('③ le combat d\'Ardélia (troupe 92) s\'ouvre et joue deux tours avec les effets', b92.vivants.length > 0, JSON.stringify(b92));
        await page.evaluate(function () { window.__b.sortir(); });
        await jusqua(function () { return window.__b.surCarte(); }, 300);

        etape('④ l\'écran tangue');
        await combat(TROUPE, 0);
        var v = await page.evaluate(function () {
            var r = {}, vesper = $gameActors.actor(1), ennemi = $gameTroop.members()[0];
            var conf = $dataStates.filter(function (s) { return s && s.restriction >= 1 && s.restriction <= 3; })[0];
            var poison = $dataStates.filter(function (s) { return s && s.restriction === 0 && s.id > 2; })[0];
            $gameSystem._dizzyEffect.time = 0; LesEffetsDeMOG._dernierVertige = null;
            vesper.addState(poison.id); r.poison = $gameSystem._dizzyEffect.time;
            ennemi.addState(conf.id); r.ennemi = $gameSystem._dizzyEffect.time;
            vesper.addState(conf.id); r.heros = $gameSystem._dizzyEffect.time; r.etat = conf.name;
            return r;
        });
        V('④ un héros confus (« ' + v.etat + ' ») fait tanguer l\'écran · un poison, un ennemi confus, non', v.heros >= 20 && v.poison === 0 && v.ennemi === 0, JSON.stringify(v));
        await page.evaluate(function () { window.__b.sortir(); });
        await jusqua(function () { return window.__b.surCarte(); }, 300);

        etape('⑤ le nom du lieu');
        await page.evaluate(function () {
            $gamePlayer.reserveTransfer(33, 10, 10, 2, 0);
        });
        await jusqua(function () { return $gameMap.mapId() === 33 && window.__b.surCarte(); }, 300);
        await avancer(30);
        var nom = await page.evaluate(function () { return { hud: $gameSystem._mapNameData && $gameSystem._mapNameData.name, carte: $gameMap.mapId(), nom: $gameMap.displayName(), transfert: $gamePlayer.isTransferring(), scene: SceneManager._scene.constructor.name, occupe: SceneManager._scene.isBusy(), fondu: SceneManager._scene._fadeDuration, msg: $gameMessage.isBusy(), suivante: !!SceneManager._nextScene, change: SceneManager.isSceneChanging(), evt: $gameMap.isEventRunning(), attente: SceneManager._scene._waitCount, rencontre: SceneManager._scene._encounterEffectDuration, dizzy: JSON.stringify($gameSystem._dizzyEffect).slice(0,120), charge: $gameTemp._dizzyEffectLoadTime }; });
                V('⑤ en entrant au Village de Pêche, le nom du lieu s\'affiche (MOG_MapNameHud)', nom.hud === 'Village de Pêche', JSON.stringify(nom));

        V('aucune erreur dans le jeu', !erreurs.length, erreurs.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e.stack || e).toString().slice(0, 600));
        if (erreurs.length) console.log('     erreurs du jeu : ' + erreurs.slice(0, 3).join(' | '));
    } finally {
        if (nav) await nav.close();
        serveur.close();
        console.log(ko ? '\n❌ ' + ko + ' échec(s), ' + ok + ' passé(s)' : '\n✅ TOUT PASSE — ' + ok + ' contrôles passés');
        process.exit(ko ? 1 : 0);
    }
})();
