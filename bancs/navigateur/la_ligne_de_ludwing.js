/*
 * BANC NAVIGATEUR — CE QUE LUDWING FAIT SE VOIT (LeRegistre v1.1, 2026-12-06)
 * ---------------------------------------------------------------------------
 * JOKO, sur les pistes de ludwing : « La ligne de ludwing » et « Les signes dans sa liste »
 * (sobrement : « pas utiliser trop d'indications sur l'écran »). Rien ne change au combat : on montre.
 *
 *   ① sa ligne : « ✦ 12 âmes ×1,2 · 😵 DÉF −21 % » — le × est celui de ses vrais dégâts, la DÉF celle qu'il
 *      perd vraiment ; au plus 5 âmes, pas de DÉF ; « 👑 tout gratuit » dans le Domaine ; à gauche, au-dessus de
 *      celle de Vesper, sur la rangée de Korrah sans la chevaucher ; effacée sous la liste ;
 *      contre-épreuves : sans ludwing au combat, rien ; hors combat, rien ;
 *   ② ce que la liste dit arrive : une copie « ✦ −2 » coûte 2 âmes (l'aide dit 12 → 10, et vrai), « ✦ 1/2 »
 *      quand il n'en a qu'une (et elle est grisée), « ✦ gratuit » dans le Domaine (rien ne part) ; la Roulette
 *      « ✦ mise 5 » prend 5 âmes, 3 quand il n'en a que 3, l'Arme d'Ombre « ✦ mise 3 » ; « ✦ 5 offertes » dans le
 *      Domaine ; contre-épreuves : sans âme, pas de signe ; une technique ordinaire, rien ; Vesper, rien ;
 *   ③ dans la vraie liste (un signe par ligne) et dans l'aide ;
 *   ④ l'icône du poids des âmes dit la DÉF (59), plus l'AGI (62) ;
 *   ⑤ aucune erreur dans la page.
 *
 *   node bancs/navigateur/la_ligne_de_ludwing.js        (lance son propre serveur)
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
    console.log('CE QUE LUDWING FAIT SE VOIT');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        var hors = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; $gameVariables.setValue(15, 12);
            return { ligne: Registre.ligne(), signes: Registre.signes($gameActors.actor(3), $dataSkills[14]).length };
        });

        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { $gameParty.members().forEach(function (a) { a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });

        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, l = $gameActors.actor(3), ves = $gameActors.actor(1), R = Registre, o = {};
            sc.update = function () { };
            var e = $gameTroop.members()[0];
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            function ames(n) { $gameVariables.setValue(15, n); }
            // MV refuse de reposer un état retiré dans la même action (_result) : on vide le résultat d'abord
            function dom() { l.clearResult(); l.addState(198); }
            function t(b, id) { return R.signes(b, $dataSkills[id]).filter(function (g) { return g.liste !== false; }).map(function (g) { return g.t; }); }
            function aide(b, id) { return R.signes(b, $dataSkills[id]).map(function (g) { return g.aide; }).join(' | '); }
            l.removeState(198);

            // ① la ligne
            ames(12); o.l12 = R.ligne();
            var a = new Game_Action(l); a.setAttack();
            var hasard = Math.random; Math.random = function () { return 0.5; };
            var d12 = a.makeDamageValue(e, false); R._sansPoids = true; var d0 = a.makeDamageValue(e, false); R._sansPoids = false;
            Math.random = hasard;
            o.xVrai = d12 / d0;
            var def12 = l.def; R._sansPoids = true; var defSans = l.def; R._sansPoids = false;
            o.defVrai = Math.round((1 - def12 / defSans) * 100);
            ames(5); o.l5 = R.ligne();
            ames(1); o.l1 = R.ligne();
            ames(0); o.l0 = R.ligne();
            ames(12); dom(); o.lDom = R.ligne(); l.removeState(198);
            var w = sc._fenetreLudwing, co = sc._fenetreColere, wk = sc._fenetreKorrah;
            w._cle = null; w.update(); if (wk) { wk._cle = null; wk.update(); } w.update();
            o.fen = { x: w.x, y: w.y, coY: co ? co.y : -1, kY: wk ? wk.y : -1, vis: w.visible, libre: w.placeLibre(),
                      kGauche: wk && wk._gaucheTexte !== undefined ? wk.x + wk.padding + wk._gaucheTexte : 9999,
                      fin: w.x + w.padding + 4 + w.textWidth(R.ligne()) };
            var sk = sc._skillWindow;
            sk.visible = true; sk.openness = 255; w.update(); o.sousListe = w.visible;
            sk.visible = false; sk.openness = 0; w.update(); o.sansListe = w.visible;
            var avant = $gameParty._actors.slice();
            $gameParty._actors = [1, 2, 4, 6]; o.sansLui = R.ligne(); $gameParty._actors = avant;

            // ② la liste dit ce qui arrive — une copie (la Griffe d'un ennemi)
            l._louCopiedSkills = []; R.copier(30);
            ames(12); o.copie12 = t(l, 30); o.copieAide = aide(l, 30); o.copiePeut = l.meetsSkillConditions($dataSkills[30]);
            l.paySkillCost($dataSkills[30]); o.copieApres = $gameVariables.value(15); o.copieGardee = R.copies().indexOf(30) >= 0;
            R.copier(30); ames(1); o.copie1 = t(l, 30); o.copie1Peut = l.meetsSkillConditions($dataSkills[30]);
            ames(1); dom(); o.copieDom = t(l, 30); o.copieDomPeut = l.meetsSkillConditions($dataSkills[30]);
            l.paySkillCost($dataSkills[30]); o.copieDomApres = $gameVariables.value(15); l.removeState(198);
            // la Roulette (14) et l'Arme d'Ombre (111)
            function miser(id, n) { ames(n); l.setMp(l.mmp); l.paySkillCost($dataSkills[id]); $gameTemp._registreMise = null; return $gameVariables.value(15); }
            ames(12); o.roul12 = t(l, 14); o.roulAide = aide(l, 14); o.roulApres = miser(14, 12);
            ames(3); o.roul3 = t(l, 14); o.roul3Apres = miser(14, 3);
            ames(0); o.roul0 = t(l, 14); o.roul0Aide = aide(l, 14);
            ames(12); o.arme12 = t(l, 111); o.armeApres = miser(111, 12);
            ames(2); dom(); o.roulDom = t(l, 14); o.roulDomApres = miser(14, 2); l.removeState(198);
            // contre-épreuves
            ames(12); o.ordinaire = t(l, 1) .concat(t(l, 1224));
            o.vesper = R.signes(ves, $dataSkills[14]).length + R.signes(ves, $dataSkills[30]).length;

            // ③ la vraie liste et l'aide
            ames(12); R.copier(30);
            var lst = sc._skillWindow, ecrit = [], dt = lst.drawText;
            lst.setActor(l); lst._data = [$dataSkills[30], $dataSkills[14], $dataSkills[1224]];
            lst.drawText = function (txt) { ecrit.push(String(txt)); return dt.apply(this, arguments); };
            lst.contents.clear(); lst.drawItem(0); o.ecrit0 = ecrit.slice();
            ecrit.length = 0; lst.drawItem(1); o.ecrit1 = ecrit.slice();
            ecrit.length = 0; lst.drawItem(2); o.ecrit2 = ecrit.slice();
            lst.drawText = dt;
            lst.setHelpWindow(sc._helpWindow); lst._index = 1; lst.updateHelp(); o.aideFen = String(sc._helpWindow._text || '');
            return o;
        });

        console.log(' ① sa ligne');
        v('hors combat : rien', hors.ligne === '' && hors.signes === 0);
        v('12 âmes : « ✦ 12 âmes ×1,2 · 😵 DÉF −21 % » (10 comptées au plus)', r.l12 === '✦ 12 âmes ×1,2 · 😵 DÉF −21 %', r.l12);
        v('le × est celui de ses vrais dégâts', Math.abs(r.xVrai - 1.2) < 0.06, 'mesuré ×' + r.xVrai.toFixed(3));
        v('la DÉF est celle qu\'il perd vraiment', r.defVrai >= 20 && r.defVrai <= 22, 'mesuré −' + r.defVrai + ' %');
        v('5 âmes : pas de DÉF', r.l5 === '✦ 5 âmes ×1,1', r.l5);
        v('1 âme, 0 âme : au singulier, sans ×', r.l1 === '✦ 1 âme ×1,02' && r.l0 === '✦ 0 âme', r.l1 + ' / ' + r.l0);
        v('dans le Domaine : « 👑 tout gratuit »', /👑 tout gratuit$/.test(r.lDom), r.lDom);
        v('à gauche, au-dessus de la ligne de Vesper, sur la rangée de Korrah', r.fen.x === 0 && r.fen.y === r.fen.coY - 34 && r.fen.y === r.fen.kY, 'y ' + r.fen.y + ' · Vesper ' + r.fen.coY + ' · Korrah ' + r.fen.kY);
        v('elle s\'arrête avant la ligne de Korrah', r.fen.fin < r.fen.kGauche, 'fin ' + Math.round(r.fen.fin) + ' · Korrah commence à ' + Math.round(r.fen.kGauche));
        v('effacée sous la liste, visible sans', !r.sousListe && r.sansListe);
        v('contre-épreuve : sans ludwing au combat, rien', r.sansLui === '');

        console.log(' ② ce que la liste dit arrive');
        v('une copie, 12 âmes : « ✦ −2 », l\'aide dit 12 → 10', r.copie12.join() === '✦ −2' && /12 → 10/.test(r.copieAide) && r.copiePeut, r.copieAide);
        v('… et elle coûte vraiment 2 âmes, consommée', r.copieApres === 10 && !r.copieGardee);
        v('1 âme : « ✦ 1/2 », et grisée', r.copie1.join() === '✦ 1/2' && !r.copie1Peut);
        v('dans le Domaine : « ✦ gratuit », rien ne part', r.copieDom.join() === '✦ gratuit' && r.copieDomPeut && r.copieDomApres === 1);
        v('la Roulette, 12 âmes : « ✦ mise 5 », 5 parties', r.roul12.join() === '✦ mise 5' && r.roulApres === 7 && /12 → 7/.test(r.roulAide), r.roulAide);
        v('3 âmes : « ✦ mise 3 », les 3 parties', r.roul3.join() === '✦ mise 3' && r.roul3Apres === 0);
        v('l\'Arme d\'Ombre : « ✦ mise 3 », 3 parties', r.arme12.join() === '✦ mise 3' && r.armeApres === 9);
        v('dans le Domaine : « ✦ 5 offertes », rien ne part', r.roulDom.join() === '✦ 5 offertes' && r.roulDomApres === 2);
        v('contre-épreuve : sans âme, pas de signe dans la liste (l\'aide le dit)', r.roul0.length === 0 && /Sans âme/.test(r.roul0Aide));
        v('contre-épreuve : l\'Attaque et une Parole, rien', r.ordinaire.length === 0, r.ordinaire.join());
        v('contre-épreuve : Vesper, rien', r.vesper === 0);

        console.log(' ③ la vraie liste et l\'aide');
        v('la copie écrit « ✦ −2 »', r.ecrit0.indexOf('✦ −2') >= 0, r.ecrit0.join(' | '));
        v('la Roulette écrit « ✦ mise 5 », un seul signe', r.ecrit1.filter(function (x) { return /^✦/.test(x); }).join() === '✦ mise 5', r.ecrit1.join(' | '));
        v('une Parole n\'écrit aucun signe', !r.ecrit2.some(function (x) { return /^✦/.test(x); }), r.ecrit2.join(' | '));
        v('l\'aide dit la mise et ce qu\'elle change', /Mise : 5 âmes/.test(r.aideFen) && /12 → 7/.test(r.aideFen), r.aideFen.replace(/\n/g, ' ⏎ ').slice(0, 200));

        console.log(' ④ l\'icône');
        var icone = await page.evaluate(function () { return $dataStates[259].iconIndex; });
        v('le poids des âmes a l\'icône « DÉF ↓ » (59)', icone === 59, String(icone));

        console.log(' ⑤ la page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (nav) { await nav.close(); }
        serveur.close();
        console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles passent');
        process.exit(ko ? 1 : 0);
    }
})();
