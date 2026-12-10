/*
 * BANC NAVIGATEUR — UN COUP, UN VOL DE VIE ; LA RIPOSTE LA PLUS FORTE RESTE (Vesper.js, LeMouvement, 2026-12-06)
 * ---------------------------------------------------------------------------
 * JOKO, sur les doublons de Vesper mesurés (F2) : « La plus forte » (le vol de vie)
 * et « La plus forte reste » (les ripostes) ; pour Korrah, « Rien à changer ».
 *
 * Avant, quatre choses lui rendaient des PV à chaque coup porté et s'additionnaient :
 * le Style Sang (20 %), la Voie du Sang (MaitriseVoies, 45 %), le Berserker (25 %),
 * le drain de la fiche (100 %) — un coup en Sang rendait 66 %, la Pluie de Flèches 168 %.
 *
 *   ① en Sang, Lame Liquide (<Voie: sang>) : seule la Voie du Sang rend (≈ 46 %), pas 66 % ;
 *     l'Attaque, sans Voie depuis que JOKO a retiré <VoieDefaut: sang> (2026-12-09, voulu) :
 *     le Style seul, 20 % ;
 *   ② la Pluie de Flèches (drain de la fiche) : 100 %, pas 168 % ;
 *   ③ Première Entaille sous le Berserker : la Voie (≈ 47 %), pas 92 % ;
 *   ④ le Masque rend le Pacte brûlé À CÔTÉ du plus fort ;
 *   ⑤ en Garde sous le Berserker : la Voie ne passe pas (la Garde ne la laisse pas
 *      boire), le Berserker rend ses 25 % — le plus fort de ce qui passe ;
 *   ⑥ en Lame (le Pacte posé), l'Art du Sang rend son drain ; en Garde, rien ;
 *   ⑦ « 🩸 +n PV » flotte avec ce qui est vraiment rendu ;
 *   ⑧ la ligne du Style : « rend 25 % » sous le Berserker, « rend 20 % » sinon ;
 *   ⑨ contre-épreuves, la règle coupée (volUnSeul) : Lame Liquide 66 %, 168 %, « rend 20 % +25 % » ;
 *   ⑩ les ripostes : Posture de Parade après Reflux garde ×2 ; seule, ×1 ; les gardes du
 *      Miroir gardent Reflux ×1 et Renvoi ; contre-épreuve : la même règle à l'ancienne
 *      (le Reflux remis à ×1) ;
 *   ⑪ aucune erreur dans la page.
 *
 *   npx http-server -p 8899 -c-1 .
 *   node bancs/navigateur/un_coup_un_vol.js
 */
var { chromium } = require('playwright');
var BASE = process.env.ETT_URL || 'http://127.0.0.1:8899';

(async function () {
    var nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
    var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
    var err = [];
    page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
    var ok = 0, ko = 0;
    var v = function (t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } };
    setTimeout(function () { console.log('   ✗ le banc dépasse 6 minutes : arrêté'); process.exit(2); }, 360000).unref();

    try {
        await page.goto(BASE + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; $gameParty.members().forEach(function (a) { if (a.level < 60) { a.changeLevel(60, false); } a.recoverAll(); }); SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 180000 });

        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, ves = $gameActors.actor(1), PV = PluginManager.parameters('Vesper');
            sc.update = function () { };
            BattleManager._phase = 'turn';
            var e = $gameTroop.members()[0];
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            Math.random = function () { return 0.5; };
            var annonces = [];
            var vraiAnn = CombatTactique.annoncer;
            CombatTactique.annoncer = function (b, t) { if (b === ves) { annonces.push(String(t)); } return vraiAnn.apply(this, arguments); };
            var inflige = 0, masque = 0;
            var _x = Game_Action.prototype.executeHpDamage;
            Game_Action.prototype.executeHpDamage = function (t, val) { _x.call(this, t, val); if (this.subject() === ves && t.isEnemy() && val > 0) { inflige += val; } };
            // le Pacte brûlé sous le Masque : ce qui baisse dans le Pacte pendant le coup, en Sang, revient en PV
            function cas(style, id, berserk, pacte, sansRegle) {
                PV.volUnSeul = sansRegle ? 'false' : 'true';
                PacteDeSang.changerStyle(style);
                ves._mvtVoie = ''; ves._mvtFlux = 0; ves._mvtDernier = 0;
                ves.removeState(12); if (berserk) { ves.clearResult(); ves.addState(12); }
                PacteDeSang.poser(pacte || 0);
                ves.addParam(0, 9999999 - ves.mhp); ves.setHp(Math.floor(ves.mhp / 2)); ves.setMp(ves.mmp); ves.setTp(100);
                ves._sangRendu = 0; ves._dernierVol = null;
                inflige = 0; annonces.length = 0;
                var pacteAvant = PacteDeSang.pacte(), hpAvant = ves.hp;
                var a = new Game_Action(ves); if (id === 1) { a.setAttack(); } else { a.setSkill(id); } a.setTarget(e.index());
                ves._actions = [a]; BattleManager._subject = ves; BattleManager._action = a; BattleManager.startAction();
                pacteAvant = PacteDeSang.pacte();   // v1.2 (P1) : le prix payé, le sang versé est entré au Pacte — le brûlé se compte après
                var n = Math.max(1, a.numRepeats ? a.numRepeats() : 1);
                for (var i = 0; i < n; i++) { e.clearResult(); a.apply(e); }
                var rendu = ves.hp - hpAvant;
                BattleManager.endAction(); BattleManager._subject = null;
                ves.onAllActionsEnd();
                var dv = PacteDeSang.dernierVol();
                var brule = pacteAvant - PacteDeSang.pacte();
                PV.volUnSeul = 'true';
                // ce qui est rendu : la somme des soins de ses coups, ce que « 🩸 +n PV » dit (sous le Berserker,
                // la vie qu'elle paie pour frapper se mêle à l'écart de PV) ; l'écart de PV, pour ⑦
                var fl = annonces.filter(function (t) { return /^🩸 \+/.test(t); });
                var soins = fl.length ? parseInt(fl[0].replace(/[^0-9]/g, ''), 10) : 0;
                return { pct: Math.round(soins / Math.max(1, inflige) * 100), rendu: soins, ecart: rendu, brule: brule, source: dv ? dv.source : '-', parts: dv ? dv.parts : 0,
                    flotte: fl, berserk: ves.isStateAffected(12) };
            }
            var o = {};
            o.sangAttaque = cas('saignee', 1);
            o.sangLame = cas('saignee', 1139);      // Lame Liquide : <Voie: sang>, le Style et la Voie passent
            o.pluie = cas('saignee', 55);
            o.entailleB = cas('saignee', 1138, true);
            o.entailleBM = cas('saignee', 1138, true, 0.4);
            o.gardeB = cas('garde', 1138, true);
            o.lameArt = cas('lame', 1132);
            o.gardeArt = cas('garde', 1132);
            // la ligne du Style
            PacteDeSang.changerStyle('saignee'); PacteDeSang.poser(0);
            ves.removeState(12); o.ligne = StylesVesper.ligneDuStyle();
            ves.clearResult(); ves.addState(12); o.ligneB = StylesVesper.ligneDuStyle();
            PV.volUnSeul = 'false'; o.ligneBSans = StylesVesper.ligneDuStyle(); PV.volUnSeul = 'true';
            ves.removeState(12);
            // contre-épreuves
            o.sangAttaqueSans = cas('saignee', 1, false, 0, true);
            o.sangLameSans = cas('saignee', 1139, false, 0, true);
            o.pluieSans = cas('saignee', 55, false, 0, true);
            o.entailleBSans = cas('saignee', 1138, true, 0, true);

            // ⑩ les ripostes
            function lancer(id, garder) {
                if (!garder) { ves._voieReflux = null; ves._voieRenvoi = null; }
                ves._mvtVoie = ''; ves._mvtFlux = 0;
                var a = new Game_Action(ves); a.setSkill(id);
                a.setTarget(a.isForFriend() ? 0 : e.index());
                ves._actions = [a]; ves.setMp(ves.mmp); ves.setTp(100);
                BattleManager._subject = ves; BattleManager._action = a; BattleManager.startAction();
                var t = a.isForFriend() ? ves : e; t.clearResult(); a.apply(t);
                BattleManager.endAction(); BattleManager._subject = null;
                return { reflux: ves._voieReflux || 0, renvoi: ves._voieRenvoi ? ves._voieRenvoi.reflect : 0 };
            }
            PacteDeSang.changerStyle('garde');
            o.reflux = lancer(1074);
            o.parade = lancer(420);
            o.refluxPuisParade = (lancer(1074), lancer(420, true));
            o.gardeHaute = lancer(1233);
            // contre-épreuve : la règle d'avant (le Reflux remis au chiffre de <Riposte>)
            var vraiMax = Math.max;
            lancer(1074);
            Math.max = function (x, y) { return (arguments.length === 2 && x > 1.5 && y === 1) ? y : vraiMax.apply(Math, arguments); };
            o.refluxPuisParadeAvant = lancer(420, true);
            Math.max = vraiMax;
            return o;
        });

        console.log('\n① – ⑥ un coup, un vol de vie');
        v('en Sang, Lame Liquide : la Voie du Sang seule (≈ 46 %)', r.sangLame.source === 'voie' && r.sangLame.pct >= 40 && r.sangLame.pct <= 50 && r.sangLame.parts === 2, JSON.stringify(r.sangLame));
        v('en Sang, l\'Attaque (sans Voie par défaut) : le Style seul, 20 %', r.sangAttaque.source === 'style' && r.sangAttaque.pct >= 18 && r.sangAttaque.pct <= 22 && r.sangAttaque.parts === 1, JSON.stringify(r.sangAttaque));
        v('la Pluie de Flèches : le drain de la fiche, 100 %', r.pluie.source === 'fiche' && r.pluie.pct === 100, JSON.stringify(r.pluie));
        v('Première Entaille sous le Berserker : la Voie (≈ 47 %)', r.entailleB.berserk && r.entailleB.source === 'voie' && r.entailleB.pct >= 40 && r.entailleB.pct <= 50 && r.entailleB.parts === 3, JSON.stringify(r.entailleB));
        v('le Masque rend le Pacte brûlé à côté du plus fort', r.entailleBM.brule > 0 && r.entailleBM.source === 'voie' && r.entailleBM.pct > r.entailleB.pct + 5, JSON.stringify(r.entailleBM));
        v('en Garde sous le Berserker : le Berserker rend 25 % (la Voie ne passe pas)', r.gardeB.source === 'berserker' && r.gardeB.pct === 25, JSON.stringify(r.gardeB));
        v('en Lame, l\'Art du Sang rend son drain ; en Garde, rien', r.lameArt.source === 'fiche' && r.lameArt.pct > 40 && r.gardeArt.rendu === 0 && r.gardeArt.ecart === 0, JSON.stringify(r.lameArt) + ' · ' + JSON.stringify(r.gardeArt));

        console.log('\n⑦ – ⑧ ce qui se voit');
        v('« 🩸 +n PV » flotte avec ce qui est vraiment rendu (l\'écart de ses PV)', r.sangAttaque.flotte.length === 1 && r.sangAttaque.rendu === r.sangAttaque.ecart && r.pluie.rendu === r.pluie.ecart, JSON.stringify(r.sangAttaque.flotte) + ' / ' + r.sangAttaque.ecart + ' · ' + r.pluie.rendu + ' / ' + r.pluie.ecart);
        v('la ligne : « rend 20 % », puis « rend 25 % » sous le Berserker', /rend 20 %/.test(r.ligne) && /rend 25 %/.test(r.ligneB) && !/\+25/.test(r.ligneB), r.ligne + '  ·  ' + r.ligneB);

        console.log('\n⑨ contre-épreuves, la règle coupée');
        v('Lame Liquide en Sang rend de nouveau ≈ 66 %', r.sangLameSans.pct >= 60 && r.sangLameSans.pct <= 70, JSON.stringify(r.sangLameSans));
        v('l\'Attaque en Sang, la règle coupée : 20 % (rien à additionner)', r.sangAttaqueSans.pct >= 18 && r.sangAttaqueSans.pct <= 22, JSON.stringify(r.sangAttaqueSans));
        v('la Pluie de Flèches rend de nouveau ≈ 168 %', r.pluieSans.pct >= 160, JSON.stringify(r.pluieSans));
        v('Première Entaille sous le Berserker ≈ 92 %', r.entailleBSans.pct >= 85, JSON.stringify(r.entailleBSans));
        v('la ligne dit « rend 20 % +25 % »', /rend 20 % \+25 %/.test(r.ligneBSans), r.ligneBSans);

        console.log('\n⑩ la riposte la plus forte reste');
        v('Reflux seul : ×2', r.reflux.reflux >= 2, JSON.stringify(r.reflux));
        v('Posture de Parade après Reflux garde ×2', r.refluxPuisParade.reflux >= 2, JSON.stringify(r.refluxPuisParade));
        v('Posture de Parade seule : ×2 aussi (un art de l\'Onde)', r.parade.reflux >= 2, JSON.stringify(r.parade));
        v('Garde Haute : Reflux ×1 et Renvoi', r.gardeHaute.reflux === 1 && r.gardeHaute.renvoi === 1, JSON.stringify(r.gardeHaute));
        v('contre-épreuve : la règle d\'avant remet le Reflux à ×1', r.refluxPuisParadeAvant.reflux === 1, JSON.stringify(r.refluxPuisParadeAvant));

        console.log('\n⑪');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (x) {
        ko++; console.log('   ✗ le banc a planté : ' + x.message);
    }
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles passent');
    await nav.close();
    process.exit(ko ? 1 : 0);
})();
