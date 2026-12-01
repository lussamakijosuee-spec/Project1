/*
 * UNE SEULE MÉTÉO
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-01 : « je veux juste une fusion des deux […] je préfère celui
 * de Mog, parce que les designs sont mieux faits […] ça rend la météo beaucoup
 * plus fluide », puis, sur la proposition (points 1 à 4 et les fondus) :
 * « Oui, fais-la ». MeteoVivante v1.1, CielDAel v1.1.
 *
 *   ① sur la carte, la pluie de RPG Maker n'est jamais dessinée (même posée
 *      exprès chez MV, comme le faisait l'ancien Appel d'Aël) ; MOG dessine ;
 *   ② « Changer la météo » (236) = METEO : la pluie de MOG, sa force, sa durée
 *      en fondu ; « Aucune » rend le temps libre ; dedans, personne ne voit la pluie ;
 *   ③ les fondus : l'ancien temps s'efface, le nouveau monte — et à
 *      l'arrivée sur une carte, d'un coup ;
 *   ④ en combat : la pluie du jour, dessinée par MOG ; pas de seconde pluie de
 *      MV (CielDAel) ; le ciel d'Aël est déjà « pluie » ; le décor de la carte reste dehors ;
 *   ⑤ l'Appel d'Aël (la vraie compétence) : l'orage de MOG, pour les tours qu'il dit,
 *      puis le temps du jour revient ;
 *   ⑥ MOG ne dessine plus deux fois la couche 0 quand le ciel change en combat
 *      (et sans la garde, il la dessinait deux fois : contre-épreuve) ;
 *   ⑦ après le combat : le temps du jour, rien de MV ;
 *   ⑧ une partie d'avant : « Battle Weather » est posé une fois.
 *
 *   node bancs/navigateur/une_seule_meteo.js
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
    console.log('UNE SEULE MÉTÉO');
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
            B.pluie = function () { var rd = Meteo.rideau() || []; return { dessine: Meteo.dessine(), calques: rd.map(function (x) { return x.opacite; }), c1: B.couche(1) }; };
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

        etape('── ①'); // ── ① la pluie de RPG Maker n'est jamais dessinée sur la carte
        var r1 = await page.evaluate(function () {
            Meteo._fondu.k = 1;
            window.__b.interprete([{ code: 356, indent: 0, parameters: ['METEO pluie'] }]);
            return true;
        });
        await avancer(400);
        var u = await page.evaluate(function () {
            var B = window.__b, w = B.ss()._weather;
            var avant = { mvType: w.type, mvPower: w.power, couche1: B.couche(1), pluie: B.pluie(), type: Meteo.type(), wt: $gameScreen.weatherType(), k: Meteo._fondu.k };
            // l'ancien chemin d'Aël : la pluie posée chez MV elle-même
            $gameScreen.changeWeather('rain', 7, 0);
            B.avancer(5);
            avant.apresMV = { type: w.type, power: w.power, sprites: w._sprites ? w._sprites.filter(function (s) { return s.visible && s.opacity > 0; }).length : 0 };
            // une neige posée par script chez MV, sans commande de scène : elle compte, et MOG la dessine
            B.interprete([{ code: 356, indent: 0, parameters: ['METEO auto'] }]);
            $gameScreen.changeWeather('snow', 5, 0);
            B.avancer(400);
            avant.script = { type: Meteo.type(), wt: $gameScreen.weatherType(), c1: B.couche(1), mvPower: w.power };
            $gameScreen.changeWeather('none', 0, 0);
            return avant;
        });
        V('① sur la carte, la pluie de JOKO (pluie1, pluie2) se dessine — pas les gouttes de MOG, pas la pluie de MV', u.pluie.dessine === 'pluie|1' && u.pluie.calques[0] > 0 && u.pluie.calques[1] > 0 && u.couche1.mode < 0 && u.mvPower === 0 && u.wt === 'rain',
            'pluie : ' + JSON.stringify(u.pluie) + ' · MV : ' + u.mvType + '/' + u.mvPower + ' · weatherType : ' + u.wt);
        V('① même posée exprès chez MV (l\'ancien Appel d\'Aël), aucune goutte de MV n\'apparaît', u.apresMV.power === 0 && u.apresMV.sprites === 0, 'MV : ' + u.apresMV.type + '/' + u.apresMV.power + ', ' + u.apresMV.sprites + ' goutte(s) visibles');
        V('① une neige posée par script chez MV : elle compte pour tout le jeu, et c\'est MOG qui la dessine', u.script.type === 'neige' && u.script.wt === 'snow' && u.script.c1 && u.script.c1.file === 'Snow_01' && u.script.mvPower === 0, JSON.stringify(u.script));

        etape('── ②'); // ── ② « Changer la météo » (236) = METEO
        var d = await page.evaluate(function () {
            var B = window.__b, r = {};
            B.interprete([{ code: 236, indent: 0, parameters: ['snow', 9, 60, false] }]);
            r.neige = { type: Meteo.type(), force: $gameSystem._meteo.force, k: $gameSystem._meteo.forceK, wt: $gameScreen.weatherType() };
            B.avancer(400);
            r.neige.couche1 = B.couche(1);
            B.interprete([{ code: 236, indent: 0, parameters: ['rain', 1, 0, false] }]);
            B.avancer(400);
            r.fine = B.pluie();
            B.interprete([{ code: 236, indent: 0, parameters: ['none', 0, 0, false] }]);
            r.aucune = { force: $gameSystem._meteo.force };
            return r;
        });
        V('② « Changer la météo » neige, force 9 : la neige de MOG, plus forte (130 × 1,6), et tout le jeu la voit', d.neige.type === 'neige' && d.neige.force === 'neige' && d.neige.couche1 && d.neige.couche1.file === 'Snow_01' && d.neige.couche1.power === 208 && d.neige.wt === 'snow',
            JSON.stringify(d.neige));
        V('② force 1 : une pluie fine (×0,4 : un seul calque, moins opaque) · « Aucune » rend le temps libre', d.fine.dessine === 'pluie|0.4' && d.fine.calques[0] > 0 && d.fine.calques[0] < 255 && d.fine.calques[1] === 0 && d.aucune.force === null, 'pluie : ' + JSON.stringify(d.fine) + ' · force après « Aucune » : ' + d.aucune.force);

        etape('dedans : personne'); // dedans : personne ne voit la pluie (habitants, pêche)
        await page.evaluate(function (c) { window.__b.interprete([{ code: 356, indent: 0, parameters: ['METEO pluie'] }]); $gamePlayer.reserveTransfer(c, 5, 5, 2, 0); }, DEDANS);
        await jusqua(function () { return $gameMap.mapId() === 43 && window.__b.surCarte(); }, 200);
        await avancer(10);
        var dd = await page.evaluate(function () { return { wt: $gameScreen.weatherType(), type: Meteo.type(), c1: window.__b.couche(1), dehors: !Interieurs.est() }; });
        V('② dedans, la pluie continue (le temps est le même partout) mais ne se voit ni ne se compte', dd.type === 'pluie' && dd.wt === 'none' && dd.c1.mode < 0 && !dd.dehors, JSON.stringify(dd));
        await page.evaluate(function (c) { $gamePlayer.reserveTransfer(c, 10, 10, 2, 0); }, DEHORS);
        await jusqua(function () { return $gameMap.mapId() === 29 && window.__b.surCarte(); }, 200);
        await avancer(3);
        var entree = await page.evaluate(function () { return { k: Meteo._fondu.k, pluie: window.__b.pluie() }; });
        V('③ à l\'arrivée sur une carte, la pluie est là d\'un coup (pas de fondu sur un écran qui s\'ouvre)', entree.k === 1 && entree.pluie.dessine === 'pluie|1' && entree.pluie.calques[0] === 255, JSON.stringify(entree));

        etape('── ③ les fondus'); // ── ③ les fondus
        var f = await page.evaluate(function () {
            var B = window.__b, r = { k: [] };
            window.__b.interprete([{ code: 356, indent: 0, parameters: ['METEO neige'] }]);
            for (var i = 0; i < 300; i++) {
                B.avancer(1);
                var sp = B.sprite(1);
                var t = Meteo.montre(), rd = Meteo.rideau();
                r.k.push([Math.round(Meteo._fondu.k * 100), t === 'pluie' ? 'pluie' : $gameSystem._weatherEX_Data[1].fileName, t === 'pluie' ? rd[0].opacite : (sp ? sp.opacity : -1)]);
            }
            return r;
        });
        var vuPluieQuiBaisse = f.k.some(function (x) { return x[1] === 'pluie' && x[0] > 10 && x[0] < 90 && x[2] > 0 && x[2] < 255; });
        var aZero = f.k.findIndex(function (x) { return x[1] === 'Snow_01'; });
        var vuNeigeQuiMonte = f.k.some(function (x) { return x[1] === 'Snow_01' && x[0] > 10 && x[0] < 90 && x[2] > 0 && x[2] < 255; });
        var finMonte = f.k[f.k.length - 1];
        V('③ le temps qui change : la pluie s\'efface (~1,5 s), puis la neige monte (~3 s)', vuPluieQuiBaisse && aZero > 60 && aZero < 120 && vuNeigeQuiMonte && finMonte[0] === 100,
            'la neige remplace la pluie à l\'image ' + aZero + ', fin : ' + JSON.stringify(finMonte));

        etape('── ④'); // ── ④ en combat
        await page.evaluate(function () {
            window.__b.interprete([{ code: 356, indent: 0, parameters: ['METEO pluie'] }]);
            window.__b.avancer(400);
            // un décor sur la couche 0 (des feuilles, comme les saisons)
            $gameSystem.commandSetupWeather('weather : 0 : 0 : 40 : 100 : 0 : Leaf_02B'.split(' ').slice(1));
            window.__b.avancer(5);
            window.__b.combat(7);
        });
        await jusqua(function () { return window.__b.enCombat(); }, 200);
        await avancer(30);
        var c = await page.evaluate(function () {
            var B = window.__b, ss = B.ss(), s1 = B.sprite(1), s0 = B.sprite(0);
            return { pluie: B.pluie(), s0: s0 ? s0.visible : null, mv: !!ss._cielMV, ciel: $gameSystem.ciel(), bat: $gameSystem._weatherEXScnBat };
        });
        V('④ en combat, la pluie du jour (celle de JOKO) se dessine', c.bat && c.pluie.dessine === 'pluie|1' && c.pluie.calques[0] > 0, JSON.stringify(c));
        V('④ pas de seconde pluie : CielDAel n\'ajoute pas celle de MV', !c.mv);
        V('④ le ciel d\'Aël est déjà « pluie » · le décor de la carte (couche 0) reste dehors', c.ciel === 'rain' && c.s0 === false, 'ciel : ' + c.ciel + ' · feuilles visibles : ' + c.s0);

        etape('── ⑤'); // ── ⑤ l'Appel d'Aël, la vraie compétence 475 « Que le ciel s'ouvre. » (<Appel: storm, 5>)
        var a = await page.evaluate(function () {
            var B = window.__b, ael = $gameActors.actor(4), r = {};
            $gameTroop._turnCount = 1;
            var act = new Game_Action(ael); act.setSkill(475);
            BattleManager._subject = ael;
            act.applyGlobal();
            r.apres = { type: Meteo.type(), wt: $gameScreen.weatherType(), ciel: Meteo.ciel() && { type: Meteo.ciel().type, fin: Meteo.ciel().fin } };
            B.avancer(200);
            r.apres.pluie = B.pluie(); r.apres.c2 = B.couche(2); r.apres.cielSys = $gameSystem.ciel();
            r.tours = [];
            for (var t = 1; t <= 6; t++) {
                $gameTroop._turnCount = t;
                try { BattleManager.endTurn(); } catch (e) { r.err = String(e); }
                r.tours.push([t, Meteo.ciel() ? Meteo.ciel().type : null, $gameScreen.weatherType()]);
            }
            B.avancer(200);
            r.fin = { type: Meteo.type(), pluie: B.pluie() };
            return r;
        });
        V('⑤ « Que le ciel s\'ouvre. » : l\'orage (la pluie de JOKO, plus vite, + la brume de MOG), le ciel d\'Aël est « storm »', a.apres.type === 'orage' && a.apres.pluie.dessine === 'orage|1' && a.apres.pluie.calques[0] > 0 && a.apres.c2 && a.apres.c2.file === 'Fog_01a' && a.apres.cielSys === 'storm',
            JSON.stringify(a.apres));
        var t5 = a.tours.filter(function (x) { return x[1] === 'orage'; }).map(function (x) { return x[0]; });
        V('⑤ il dure les 5 tours qu\'il dit (tours 1 à 4 encore, fini à la fin du 5ᵉ), puis la pluie du jour revient', t5.join(',') === '1,2,3,4' && a.tours[4][1] === null && a.fin.type === 'pluie' && a.fin.pluie.dessine === 'pluie|1',
            'tours d\'orage : ' + t5.join(',') + ' · après : ' + a.fin.type + (a.err ? ' · ' + a.err : ''));

        etape('── ⑥'); // ── ⑥ la couche 0 n'est pas dessinée deux fois quand le ciel change (et sans la garde, si : contre-épreuve)
        var g = await page.evaluate(function () {
            var B = window.__b, r = {};
            r.avant = B.combienDansLImage(0);
            Meteo.appelerCiel('snow', 3, null); B.avancer(200);
            r.avec = B.combienDansLImage(0);
            // contre-épreuve : la règle de MOG telle quelle
            var garde = Spriteset_Base.prototype.canCreateWeatherEX;
            Spriteset_Base.prototype.canCreateWeatherEX = function (i) { var d = $gameSystem._weatherEX_Data[i]; if (d.mode < 0) return false; if ($gameParty.inBattle()) return true; return !!d.needRefresh; };
            Meteo.appelerCiel('rain', 3, null); B.avancer(200);
            r.sans = B.combienDansLImage(0);
            Spriteset_Base.prototype.canCreateWeatherEX = garde;
            return r;
        });
        V('⑥ le ciel change en combat : la couche 0 reste une seule fois dans l\'image', g.avant === 1 && g.avec === 1, 'avant ' + g.avant + ', après ' + g.avec);
        V('⑥ contre-épreuve : avec la règle de MOG telle quelle, elle se dessinait deux fois', g.sans >= 2, g.sans + ' fois');

        etape('── ⑦'); // ── ⑦ après le combat
        await page.evaluate(function () { BattleManager._phase = 'aborting'; $gameParty.members().forEach(function (a) { a.recoverAll(); a.clearActions(); }); SceneManager.pop(); });
        await jusqua(function () { return window.__b.surCarte(); }, 200);
        await avancer(10);
        var p = await page.evaluate(function () {
            var B = window.__b, w = B.ss()._weather;
            return { ciel: Meteo.ciel(), type: Meteo.type(), pluie: B.pluie(), mvStocke: $gameScreen._weatherType, mvDessin: w.power, s0: B.sprite(0) ? B.sprite(0).visible : null };
        });
        V('⑦ après le combat : le ciel du combat est fini, la pluie du jour reprend, rien n\'est resté chez MV', p.ciel === null && p.type === 'pluie' && p.pluie.dessine === 'pluie|1' && p.pluie.calques[0] > 0 && p.mvStocke === 'none' && p.mvDessin === 0 && p.s0 !== false,
            JSON.stringify(p));

        etape('── ⑧'); // ── ⑧ une partie d'avant la v1.1
        var s = await page.evaluate(function () {
            var r = { neuve: $gameSystem._weatherEXScnBat === true && $gameSystem._meteoCombatPose === true };
            $gameSystem._meteoCombatPose = undefined; $gameSystem._weatherEXScnBat = false;
            var contenu = JsonEx.parse(JsonEx.stringify(DataManager.makeSaveContents()));
            DataManager.extractSaveContents(contenu);
            r.vieille = $gameSystem._weatherEXScnBat;
            // et un « battle_weather : false » posé ensuite reste posé
            $gameSystem._weatherEXScnBat = false;
            contenu = JsonEx.parse(JsonEx.stringify(DataManager.makeSaveContents()));
            DataManager.extractSaveContents(contenu);
            r.choixGarde = $gameSystem._weatherEXScnBat === false;
            // la pluie que l'ancien CielDAel laissait chez MV : retirée au chargement, une fois
            $gameSystem._meteoCombatPose = undefined; $gameScreen.changeWeather('rain', 7, 0);
            DataManager.extractSaveContents(JsonEx.parse(JsonEx.stringify(DataManager.makeSaveContents())));
            r.vieillePluie = $gameScreen._weatherType;
            return r;
        });
        V('⑧ une vieille partie : « Battle Weather » posé une fois (un choix fait ensuite reste), la pluie oubliée par l\'ancien Appel retirée', s.neuve && s.vieille === true && s.choixGarde && s.vieillePluie === 'none', JSON.stringify(s));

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
