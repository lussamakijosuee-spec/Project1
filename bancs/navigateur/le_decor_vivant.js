/*
 * LE DÉCOR VIVANT — MeteoVivante v1.2
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-01 : « à développer ou améliorer, parce qu'en vrai de vrai […] ce plugin-là a beaucoup
 * d'intérêt », puis, sur la proposition A1-A6 et la question « la pluie doit-elle jouer sur le combat ? » :
 * « Tout dans l'ordre et oui ».
 *
 *   ① les saisons vivantes : pétales, papillons, lucioles, feuilles, flocons — jamais sous la pluie ;
 *      les événements de saison ne tournent plus, leur ancien décor de la couche 0 part (pas un autre) ;
 *   ② les étoiles filantes des nuits claires ; ③ la vapeur du matin au bord de l'eau ; ④ les rafales ;
 *   ⑤ le temps qui se prépare : couvert, puis pluie fine, puis la pluie ;
 *   ⑥ sous l'horloge de MOG, un seul cadre (UnSeulHud) : le temps, l'or, les âmes ; l'or de MOG caché ;
 *   ⑦ le temps joue en combat : la pluie, l'Eau +20 %, le Feu −20 %, dit au joueur ; dedans, rien ;
 *   ⑧ une carte qui pose sa météo par un événement la garde (le désert, 22).
 *
 *   node bancs/navigateur/le_decor_vivant.js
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
    console.log('LE DÉCOR VIVANT — MeteoVivante v1.2');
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
        await page.evaluate(function () { ['Rain_02', 'Snow_01', 'Fog_01a', 'Leaf_02B', 'Sakura_01A', 'ButterFly_01A', 'Light_01B', 'Star_01A', 'Cloud_03A', 'Leaf_01A', 'Leaf_02A', 'Leaf_03C', 'Desert0', 'Desert1', 'Desert2'].forEach(function (n) { ImageManager.loadWeather(n); }); });
        await page.waitForFunction(function () { return ['Rain_02', 'Snow_01', 'Fog_01a', 'Leaf_02B', 'Sakura_01A', 'ButterFly_01A', 'Light_01B', 'Star_01A', 'Cloud_03A', 'Leaf_01A', 'Leaf_02A', 'Leaf_03C', 'Desert0', 'Desert1', 'Desert2'].every(function (n) { return ImageManager.loadWeather(n).isReady(); }); }, null, { timeout: 60000 });
        await avancer(10);
        // aller quelque part, à une heure, une saison (1 printemps … 4 hiver), sous un temps imposé
        await page.evaluate(function () {
            var B = window.__b;
            B.meteo = function (t) { B.interprete([{ code: 356, indent: 0, parameters: ['METEO ' + t] }]); };
            B.regler = function (h, s) {
                if (s) $gameVariables._data[$gameSystem._season_variableId] = s - 1;
                $gameSystem.set_hour(h); $gameSystem.set_minute(0);
            };
            B.decor = function () { var r = {}; [0, 1, 5, 6, 7, 8].forEach(function (i) { var c = B.couche(i); r[i] = c && c.mode >= 0 ? c.file + '/' + c.mode + '/' + c.power : ''; }); return r; };
        });
        async function aller(carte, h, s) {
            await page.evaluate(function (a) { window.__b.regler(a.h, a.s); $gamePlayer.reserveTransfer(a.c, 10, 10, 2, 0); }, { c: carte, h: h, s: s });
            await jusqua(function (c) { return $gameMap.mapId() === c && window.__b.surCarte(); }, 200, carte);
            await avancer(400);
            return await page.evaluate(function () { return window.__b.decor(); });
        }
        async function regler(h, s, t) {
            await page.evaluate(function (a) { window.__b.regler(a.h, a.s); if (a.t) window.__b.meteo(a.t); }, { h: h, s: s, t: t });
            await avancer(450);
            return await page.evaluate(function () { return window.__b.decor(); });
        }

        etape('① les saisons');
        await page.evaluate(function () { window.__b.meteo('clair'); });
        var vu = {};
        vu.printempsJour = await aller(DEHORS, 10, 1);
        vu.printempsPluie = await regler(10, 1, 'pluie');
        vu.eteJour = await regler(10, 2, 'clair');
        vu.eteNuit = await regler(22, 2, 'clair');
        vu.eteCouvert = await regler(22, 2, 'nuageux');
        vu.automne = await regler(10, 3, 'clair');
        vu.hiver = await regler(10, 4, 'clair');
        var f5 = function (x) { return (x[5] || '').split('/')[0]; };
        V('① printemps : des pétales le jour · sous la pluie, plus rien', f5(vu.printempsJour) === 'Sakura_01A' && vu.printempsPluie[5] === '', JSON.stringify([vu.printempsJour[5], vu.printempsPluie[5]]));
        V('① été : des papillons le jour, des lucioles la nuit, moins nombreuses sous un ciel couvert', f5(vu.eteJour) === 'ButterFly_01A' && /^Light_01B\/5\/30$/.test(vu.eteNuit[5]) && /^Light_01B\/5\/18$/.test(vu.eteCouvert[5]),
            JSON.stringify([vu.eteJour[5], vu.eteNuit[5], vu.eteCouvert[5]]));
        V('① automne : des feuilles · hiver : quelques flocons', f5(vu.automne) === 'Leaf_02B' && f5(vu.hiver) === 'Snow_01', JSON.stringify([vu.automne[5], vu.hiver[5]]));
        var ce = await page.evaluate(function () {
            $gameSwitches.setValue(231, true); [215, 216, 217, 218].forEach(function (s) { $gameSwitches.setValue(s, true); });
            var r = {};
            [60, 61, 62, 63].forEach(function (id) { r[id] = new Game_CommonEvent(id).isActive(); });
            // contre-épreuve : un autre événement commun en parallèle, son interrupteur allumé, tourne toujours
            var autre = $dataCommonEvents.filter(function (e) { return e && e.trigger === 2 && [60, 61, 62, 63].indexOf(e.id) < 0 && e.switchId > 0; })[0];
            if (autre) { var avant = $gameSwitches.value(autre.switchId); $gameSwitches.setValue(autre.switchId, true); r.autre = autre.id + ':' + new Game_CommonEvent(autre.id).isActive(); $gameSwitches.setValue(autre.switchId, avant); }
            [215, 216, 217, 218].forEach(function (s) { $gameSwitches.setValue(s, false); });
            return r;
        });
        V('① les événements de saison 60-63 ne tournent plus (même allumés) · un autre événement parallèle tourne', !ce[60] && !ce[61] && !ce[62] && !ce[63] && /:true$/.test(ce.autre || ''), JSON.stringify(ce));
        // leur vieux décor sur la couche 0 part en entrant ; un décor qui n'est pas le leur reste
        await page.evaluate(function () { $gameSystem.commandSetupWeather('weather : 0 : 1 : 40 : 100 : 0 : Leaf_02A'.split(' ').slice(1)); });
        var zero1 = await aller(49, 10, 3);
        await page.evaluate(function () { $gameSystem.commandSetupWeather('weather : 0 : 0 : 30 : 100 : 0 : Leaf_03C'.split(' ').slice(1)); });
        var zero2 = await aller(49, 10, 3);
        V('① le vieux décor des saisons (couche 0) part en entrant · un autre décor posé là reste', zero1[0] === '' && /^Leaf_03C/.test(zero2[0]), JSON.stringify([zero1[0], zero2[0]]));

        etape('② ③ ④');
        var nuitClaire = await aller(DEHORS, 23, 2), nuitCouverte = await regler(23, 2, 'nuageux'), jourClair = await regler(14, 2, 'clair');
        V('② des étoiles filantes les nuits claires · pas sous un ciel couvert, pas le jour', /^Star_01A\/25/.test(nuitClaire[6]) && nuitCouverte[6] === '' && jourClair[6] === '', JSON.stringify([nuitClaire[6], nuitCouverte[6], jourClair[6]]));
        var plageMatin = await aller(33, 7, 2), plageMidi = await regler(12, 2, 'clair'), villeMatin = await aller(DEHORS, 7, 2);
        V('③ la vapeur du matin au bord de l\'eau · pas à midi, pas en ville', /^Cloud_03A\/23/.test(plageMatin[7]) && plageMidi[7] === '' && villeMatin[7] === '', JSON.stringify([plageMatin[7], plageMidi[7], villeMatin[7]]));
        var orage = await regler(14, 3, 'orage'), pluie = await regler(14, 3, 'pluie');
        V('④ l\'orage arrache des feuilles · pas la pluie', /^Leaf_01A\/1/.test(orage[8]) && pluie[8] === '', JSON.stringify([orage[8], pluie[8]]));

        etape('⑤ le temps qui se prépare');
        var p = await page.evaluate(function () {
            var e = $gameSystem._meteo, r = {};
            window.__b.meteo('auto');
            e.force = null; e.type = 'pluie'; e.avant = 'clair';
            e.cle = (function () { var s = $gameSystem; return s.year() + '-' + s.month() + '-' + s.day() + '-' + (s.hour() < 12 ? 0 : 1); })();
            var now = Meteo._minutes();
            e.depuis = now - 10; r.couvert = [Meteo.type(), $gameScreen.weatherType()];
            e.depuis = now - 70; r.fine = [Meteo.type(), $gameScreen.weatherType()];
            window.__b.avancer(320); r.fineCouche = Meteo.dessine(); r.fineCalques = (Meteo.rideau() || []).map(function (x) { return x.opacite; });      // l'ancien temps s'efface d'abord (1,5 s)
            e.depuis = now - 130; r.forte = [Meteo.type()];
            window.__b.avancer(200); r.forteCouche = Meteo.dessine(); r.forteCalques = (Meteo.rideau() || []).map(function (x) { return x.opacite; });
            // contre-épreuve : il pleuvait déjà, ça continue sans se préparer
            e.avant = 'pluie'; e.depuis = now - 10; r.continue = Meteo.type();
            return r;
        });
        V('⑤ après un beau temps : couvert d\'abord (personne ne rentre encore), puis une pluie fine, puis la pluie', p.couvert[0] === 'nuageux' && p.couvert[1] === 'none' && p.fine[0] === 'pluie' && p.fineCouche === 'pluie|0.5' && p.fineCalques[1] === 0 && p.fineCalques[0] > 0 && p.forteCouche === 'pluie|1' && p.forteCalques[0] > 0 && p.forteCalques[1] > 0,
            JSON.stringify(p));
        V('⑤ contre-épreuve : s\'il pleuvait déjà, la pluie continue sans repasser par le ciel couvert', p.continue === 'pluie');

        etape('⑥ l\'horloge');
        // UnSeulHud (la fusion des HUD) écrit le temps, l'or et les âmes sous l'horloge ; sans lui, MeteoVivante y écrit le temps seul
        var h = await page.evaluate(function () {
            window.__b.meteo('pluie'); $gameParty._gold = 1240; $gameVariables.setValue(15, 0); window.__b.avancer(40);
            var trouve = null;
            (function chercher(n) { if (!n || trouve) return; if (n._unSeul || n._meteoSigne) { trouve = n; return; } (n.children || []).forEach(chercher); })(SceneManager._scene);
            if (!trouve) return { trouve: false };
            trouve.update();
            var r = { trouve: true, unSeul: !!trouve._unSeul, signeSeul: !!trouve._meteoSigne, avant: JSON.parse(trouve._unSeulCle || '[]').map(function (x) { return x.t; }) };
            window.__b.meteo('neige'); $gameVariables.setValue(15, 3); window.__b.avancer(5); trouve.update();
            r.apres = JSON.parse(trouve._unSeulCle || '[]').map(function (x) { return x.t; });
            var or = SceneManager._scene._gold_hud; r.orDeMOG = or ? or.visible : null;
            $gameVariables.setValue(15, 0);
            return r;
        });
        V('⑥ sous l\'horloge de MOG, un seul cadre : le temps, l\'or (les âmes quand il en a), et il suit le temps', h.trouve && h.unSeul && !h.signeSeul && h.avant.join('|') === '🌧 Pluie|1 240 G' && h.apres.join('|') === '❄ Neige|1 240 G|✦ 3 âmes',
            JSON.stringify(h));
        V('⑥ le HUD d\'or de MOG (l\'autre coin) ne se montre plus : l\'or est sous l\'horloge', h.orDeMOG === false, 'visible : ' + h.orDeMOG);

        etape('⑦ en combat');
        await page.evaluate(function () { window.__b.meteo('pluie'); window.__b.avancer(40); window.__b.combat(7); });
        await jusqua(function () { return window.__b.enCombat(); }, 200);
        await avancer(60);
        var k = await page.evaluate(function () {
            var r = {}, ael = $gameActors.actor(4), cible = $gameTroop.aliveMembers()[0];
            r.eau = Meteo.facteur([9]); r.feu = Meteo.facteur([8]); r.deux = Meteo.facteur([9, 8]); r.terre = Meteo.facteur([11]);
            // une vraie action : la même compétence, sous la pluie puis sous un ciel clair (Aël l'appelle)
            var sk = $dataSkills.filter(function (s) { return s && s.damage.type === 1 && s.damage.elementId === 9; })[0];
            var a = new Game_Action(ael); a.setSkill(sk.id);
            r.skill = sk.name;
            r.tauxPluie = a.calcElementRate(cible);
            Meteo.appelerCiel('none', 3, ael);
            r.tauxClair = a.calcElementRate(cible);
            r.phraseClair = Meteo.phraseCombat();
            Meteo.appelerCiel('rain', 3, ael);
            r.phrase = Meteo.phraseCombat();
            return r;
        });
        V('⑦ sous la pluie : l\'Eau ×1,2, le Feu ×0,8, la Terre rien · deux éléments : le bonus et le malus', k.eau === 1.2 && k.feu === 0.8 && k.terre === 1 && Math.abs(k.deux - 0.96) < 1e-9, JSON.stringify([k.eau, k.feu, k.terre, k.deux]));
        V('⑦ une vraie compétence d\'Eau (' + k.skill + ') frappe 20 % de plus sous la pluie qu\'au ciel clair', Math.abs(k.tauxPluie / k.tauxClair - 1.2) < 1e-9, k.tauxPluie + ' / ' + k.tauxClair);
        V('⑦ le joueur le lit : « ' + k.phrase + ' » · au ciel clair, rien', /Eau \+20 %/.test(k.phrase) && /Feu −20 %/.test(k.phrase) && k.phraseClair === '', k.phraseClair);
        await page.evaluate(function () { BattleManager._phase = 'aborting'; $gameParty.members().forEach(function (a) { a.recoverAll(); a.clearActions(); }); SceneManager.pop(); });
        await jusqua(function () { return window.__b.surCarte(); }, 200);
        // dedans : le temps ne joue pas
        await aller(43, 14, 2);
        await page.evaluate(function () { window.__b.combat(7); });
        await jusqua(function () { return window.__b.enCombat(); }, 200);
        var dedans = await page.evaluate(function () { return { eau: Meteo.facteur([9]), phrase: Meteo.phraseCombat() }; });
        V('⑦ dedans, la pluie ne joue pas en combat', dedans.eau === 1 && dedans.phrase === '', JSON.stringify(dedans));
        await page.evaluate(function () { BattleManager._phase = 'aborting'; $gameParty.members().forEach(function (a) { a.recoverAll(); a.clearActions(); }); SceneManager.pop(); });
        await jusqua(function () { return window.__b.surCarte(); }, 200);

        etape('⑧ le désert');
        await page.evaluate(function () { window.__b.meteo('pluie'); });
        await aller(22, 14, 2);
        await avancer(200);
        var desert = await page.evaluate(function () { return window.__b.decor(); });
        V('⑧ le désert (carte 22) garde ses couches · la pluie ne les remplace pas', /^Desert0/.test(desert[1]), JSON.stringify(desert));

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
