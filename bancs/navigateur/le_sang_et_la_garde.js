/*
 * BANC NAVIGATEUR — LE SANG SE MANIE, LA RIPOSTE REND (LesStylesDeVesper v1.3, 2026-12-04)
 * ---------------------------------------------------------------------------
 * JOKO, sur la mesure des trois Styles de Vesper : « Le sang se manie » et
 * « La riposte rend ». La Bible : « son sang se manie par les voies d'art » ;
 * son profil : « spécialiste de la CONTRE-ATTAQUE ».
 *
 *   ① en Sang, deux techniques de la Voie du Sang différentes : flux +1, ×1,15 ;
 *      au flux 3 (la 1re pose la posture : la 4ᵉ technique), le geste juste ×1,5 ;
 *   ② la même deux fois : ×0,85, le flux retombe (comme avant) ;
 *   ③ contre-épreuves : en Garde, les mêmes techniques ne font rien monter ; sans
 *      la règle (StylesVesper.seManie coupé), en Sang non plus ;
 *   ④ en Garde, une riposte fait redescendre d'un cran ce que la Garde boit, et la
 *      fin du tour boit ce cran-là (20 % au lieu de 40 %) ; elle le dit ;
 *   ⑤ contre-épreuves : sans riposte, la Garde boit 40 % ; en Sang, une riposte ne
 *      touche à rien ; l'armure brisée, non plus ; au premier cran, rien à rendre ;
 *   ⑥ aucune erreur dans la page.
 *
 *   npx http-server -p 8899 -c-1 .
 *   node bancs/navigateur/le_sang_et_la_garde.js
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
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { $gameParty.members().forEach(function (a) { a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });

        console.log('LE SANG SE MANIE, LA RIPOSTE REND');
        var r = await page.evaluate(function () {
            SceneManager._scene.update = function () { };
            BattleManager._phase = 'turn';
            var o = {}, ves = $gameActors.actor(1), M = LeMouvement, SV = StylesVesper;
            var e = $gameTroop.members()[0];
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            ves.addParam(0, 9999999); ves.recoverAll();
            Math.random = function () { return 0.5; };
            function action(id) { var a = new Game_Action(ves); if (id === 1) { a.setAttack(); } else { a.setSkill(id); } a.setTarget(e.index()); return a; }
            function annonces() { return (ves._ctAnnonces || []).map(function (a) { return a.texte; }); }
            function remettre() { ves._mvtVoie = ''; ves._mvtFlux = 0; ves._mvtDernier = 0; ves._mvtPense = false; ves._riposte = false; ves._reprise = 0; ves._touche = false; ves._lache = false; ves._ctAnnonces = []; }
            function jouer(a) {
                ves._actions = [a]; ves.setMp(ves.mmp); ves.setTp(100); ves.setHp(ves.mhp);
                BattleManager._subject = ves; BattleManager.startAction();
                e.clearResult(); a.apply(e);
                BattleManager.endAction(); BattleManager._subject = null;
                return a;
            }
            function suite(ids) { remettre(); return ids.map(function (id) { var a = jouer(action(id)); return { mult: +(a._mvtMult || 1).toFixed(2), flux: M.flux(ves), voie: M.posture(ves) }; }); }

            // ① ② en Sang
            PacteDeSang.changerStyle('saignee');
            o.sang = suite([1138, 1140, 1139, 1141]);
            o.annoncesSang = annonces();
            o.sangRepete = suite([1138, 1140, 1140]);
            // ③ en Garde, puis sans la règle
            PacteDeSang.changerStyle('garde');
            o.garde = suite([1138, 1140, 1139]);
            PacteDeSang.changerStyle('saignee');
            var vraie = SV.seManie; SV.seManie = function () { return false; };
            try { o.sansRegle = suite([1138, 1140, 1139]); } finally { SV.seManie = vraie; }

            // ④ ⑤ la Garde : ce qu'elle boit à la fin du tour
            function finDeTour(tours, avecRiposte, styleAvant) {
                PacteDeSang.changerStyle(styleAvant || 'garde');
                remettre(); ves.removeState(SV.etats.brisee);
                ves._gardeTours = tours; ves._tourVu = null;
                ves.setMp(ves.mmp); ves.setTp(ves.maxTp());
                if (avecRiposte === 'brisee') { ves.addState(SV.etats.brisee); }
                if (avecRiposte) { M.riposte(ves); }
                var apresRiposte = ves._gardeTours, ann = annonces();
                PacteDeSang.changerStyle('garde');
                $gameTroop._turnCount++;
                var mp = ves.mp;
                if (avecRiposte !== 'brisee') { BattleManager._enteredEndPhase = undefined; BattleManager.endTurn(); }
                return { tours: apresRiposte, but: Math.round((mp - ves.mp) / ves.mmp * 100), annonces: ann.filter(function (t) { return /riposte rend/.test(t); }) };
            }
            o.riposte = finDeTour(3, true);
            o.sansRiposte = finDeTour(3, false);
            o.enSang = finDeTour(3, true, 'saignee');
            o.brisee = finDeTour(3, 'brisee');
            o.premierCran = finDeTour(0, true);
            ves.removeState(SV.etats.brisee);
            return o;
        });

        console.log('\n① Le sang se manie');
        v('en Sang : Première Entaille, puis Deux Cercles — flux 1, ×1,15', r.sang[1].flux === 1 && r.sang[1].mult === 1.15 && r.sang[1].voie === 'sang', JSON.stringify(r.sang));
        v('… Lame Liquide flux 2, puis Elle Ne Recule Pas : au flux 3, le geste juste ×1,5, le flux repart de 0', r.sang[2].flux === 2 && r.sang[3].mult === 1.5 && r.sang[3].flux === 0);
        v('le geste juste s\'annonce', r.annoncesSang.some(function (t) { return /GESTE JUSTE/.test(t); }), r.annoncesSang.join(' | '));
        console.log('\n② La même deux fois');
        v('Deux Cercles deux fois de suite : ×0,85 et le flux retombe', r.sangRepete[2].mult === 0.85 && r.sangRepete[2].flux === 0, JSON.stringify(r.sangRepete));
        console.log('\n③ Contre-épreuves');
        v('en Garde, les mêmes techniques ne font rien monter', r.garde.every(function (x) { return x.flux === 0 && x.mult === 1; }), JSON.stringify(r.garde));
        v('sans la règle, en Sang non plus (c\'est bien elle qui fait monter le flux)', r.sansRegle.every(function (x) { return x.flux === 0 && x.mult === 1; }), JSON.stringify(r.sansRegle));
        console.log('\n④ La riposte rend');
        v('en Garde au 4ᵉ tour, une riposte : la fin du tour boit 20 % au lieu de 40 %', r.riposte.tours === 2 && r.riposte.but === 20, JSON.stringify(r.riposte));
        v('elle le dit : « 🛡 La riposte rend · 20 % »', r.riposte.annonces.some(function (t) { return /La riposte rend · 20 %/.test(t); }), r.riposte.annonces.join(' | '));
        console.log('\n⑤ Contre-épreuves');
        v('sans riposte, la Garde boit 40 %', r.sansRiposte.tours === 3 && r.sansRiposte.but === 40, JSON.stringify(r.sansRiposte));
        v('en Sang, une riposte ne touche pas au compte de la Garde', r.enSang.tours === 3 && !r.enSang.annonces.length, JSON.stringify(r.enSang));
        v('l\'armure brisée : la riposte ne rend rien', r.brisee.tours === 3 && !r.brisee.annonces.length, JSON.stringify(r.brisee));
        v('au premier cran, rien à rendre ni à dire', r.premierCran.tours === 0 && !r.premierCran.annonces.length, JSON.stringify(r.premierCran));
        console.log('\n⑥ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        await nav.close();
        console.log('\n' + (ko ? '❌ ' + ko + ' échec(s) — ' : '✅ ') + ok + ' contrôle(s) réussi(s)');
        process.exit(ko ? 1 : 0);
    }
})();
