/*
 * LE JACKPOT, LE REWORK (JackpotHakari v2.0) — J1 à J6, avec leurs contre-épreuves.
 *
 *   ① J1 un vrai pari : chaque relance coûte le double (5, 10, 20 % des PV max), pas 300 PV ;
 *      la même commande hors du pari coûte toujours 300.
 *   ② J5 la machine chauffe : un pari perdu = +1 chance au suivant ; le jackpot la refroidit ; 5 au plus.
 *   ③ J4 les signes : le 7 rouge et la bordure dorée font gagner un tirage qui, sans eux, perd.
 *   ④ J4 les rouleaux : RIICHI (deux 7, le troisième rate), le gagnant toujours en RIICHI,
 *      jamais deux 7 sans RIICHI, le cadre qui dit le signe.
 *   ⑤ J2 la minute ne compte que quand le combat joue (pas la saisie, pas un message).
 *   ⑥ J3 les vieilles pages « hakari » (tour 15) ne coupent plus la minute ; l'interrupteur s'éteint avec elle.
 *   ⑦ J6 +5 s par ennemi vaincu par ludwing, une fois chacun, 30 s au plus ; pas pour un autre héros.
 *
 *   node bancs/navigateur/le_jackpot_rework.js        (lance son propre serveur)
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
    setTimeout(function () { console.log('   ✗ le banc dépasse 10 minutes : arrêté'); process.exit(2); }, 600000).unref();
    console.log('LE JACKPOT, LE REWORK');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; ConfigManager.vitesseCombat = 3; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        // ①-④ : l'événement commun 1 joué par un interpréteur, le hasard choisi, les messages répondus
        var r = await page.evaluate(function () {
            var o = {}, file = [], vrai = Math.random;
            var cycle = [0.51, 0.67, 0.83], ci = 0;
            Math.random = function () { return file.length ? file.shift() : cycle[ci++ % 3]; };
            var lud = $gameActors.actor(3);
            lud.changeLevel(89, false); lud.recoverAll();
            function jouer(liste, reponses, annonces) {
                lud.clearResult();   // MV refuse de reposer un état retiré pendant la même « action »
                var it = new Game_Interpreter(); it.setup(liste);
                var rep = reponses.slice(), n = 0;
                while (it.isRunning() && n++ < 20000) {
                    if ($gameMessage.isBusy()) {
                        if ($gameMessage.isChoice()) { $gameMessage.onChoice(rep.length ? rep.shift() : 1); }
                        $gameMessage.clear();
                    }
                    it._waitCount = 0;
                    if (it._waitMode === 'image') { it._waitMode = ''; }
                    $gameScreen.update();
                    it.update();
                }
                return n;
            }
            var ann = [], _a = window.CombatTactique && CombatTactique.annoncer;
            var CE1 = $dataCommonEvents[1].list, hasard = function (k) { return (k - 1 + 0.01) / 30; };   // var1 = k
            // un tirage perdant : le tirage, le signe, trois dés, les rouleaux (trois), RIICHI
            function P(k, sg) { return [hasard(k), sg === undefined ? 0.9 : sg, 0.5, 0.5, 0.5, 0.3, 0.6, 0.1, 0.9]; }
            // ① J1 : trois tirages perdants (sans signe), Oui, Oui, Oui, puis Non
            $gameSystem._jackpotChaud = 0;
            var pv = [], mp = [];
            var _311 = Game_Interpreter.prototype.command311;
            Game_Interpreter.prototype.command311 = function () { var h = lud.hp, m = lud.mp; var x = _311.call(this); pv.push(h - lud.hp); return x; };
            var _312 = Game_Interpreter.prototype.command312;
            Game_Interpreter.prototype.command312 = function () { var m = lud.mp; var x = _312.call(this); mp.push(m - lud.mp); return x; };
            lud.recoverAll();
            file = P(20).concat(P(20), P(20), P(20));
            jouer(CE1, [0, 0, 0, 1]);
            o.mhp = lud.mhp; o.pv = pv.slice(); o.mp = mp.slice(); o.attendus = [1, 2, 3].map(function (k) { return Jackpot.coutRelance(k, lud.mhp); });
            o.var5 = $gameVariables.value(5);
            // la même commande hors du pari : 300 comme avant
            pv.length = 0; lud.recoverAll();
            jouer([{ code: 311, indent: 0, parameters: [0, 3, 1, 0, 300, false] }, { code: 0, indent: 0, parameters: [] }], []);
            o.horsPari = pv[0];
            Game_Interpreter.prototype.command311 = _311; Game_Interpreter.prototype.command312 = _312;
            // ② J5 : il a perdu → la machine chauffe d'un cran, une seule fois pour ce pari (malgré trois relances)
            o.chaud1 = Jackpot.chaud();
            lud.recoverAll(); file = P(20);
            jouer(CE1, [1]);
            o.chaud2 = Jackpot.chaud(); o.var5Depart = $gameVariables.value(5);   // 1 + 1 (chaud du pari d'avant)
            $gameSystem._jackpotChaud = 4; lud.recoverAll(); file = P(20);
            jouer(CE1, [1]); o.chaudMax = Jackpot.chaud();
            $gameSystem._jackpotChaud = 5; lud.recoverAll(); file = P(20);
            jouer(CE1, [1]); o.chaudMax2 = Jackpot.chaud();
            // la machine chaude fait gagner : var1 = 4, chance 1 + 3
            $gameSystem._jackpotChaud = 3; lud.recoverAll(); file = [hasard(4), 0.9, 0.9];
            jouer(CE1, []);
            o.chaudGagne = { actif: Jackpot.actif(), chaud: Jackpot.chaud(), etat: lud.isStateAffected(11) };
            Jackpot.fermer(true);
            // contre-épreuve : var1 = 4 sans machine chaude → perd
            $gameSystem._jackpotChaud = 0; lud.recoverAll(); file = P(4);
            jouer(CE1, [1]); o.sansChaud = Jackpot.actif();
            // ③ J4 : les signes
            function essai(k, signe) {
                $gameSystem._jackpotChaud = 0; lud.recoverAll(); Jackpot.fermer(true);
                file = P(k, signe);
                jouer(CE1, [1]);
                var g = Jackpot.actif(), s = SceneManager._scene._rouleaux;
                Jackpot.fermer(true);
                return { gagne: g, signe: s && s._signe ? s._signe.cle : null, rouleaux: s ? s._resultat.slice() : null, riichi: s ? s._riichi : null };
            }
            o.rouge = essai(6, 0.30);        // 6 − 5 = 1 ≤ 1
            o.rougeSans = essai(6, 0.9);     // perd
            o.rougeTrop = essai(7, 0.30);    // 7 − 5 = 2 > 1 : perd
            o.doree = essai(3, 0.10);        // 3 − 2 = 1
            o.doreeTrop = essai(4, 0.10);    // perd
            o.aucun = essai(2, 0.50);        // 50 : pas de signe, perd
            // ④ les rouleaux
            function rouleaux(gagne, alea) {
                file = alea.slice();
                var s = new (SceneManager._scene._rouleaux.constructor)(gagne);
                return { r: s._resultat.slice(), riichi: s._riichi, arret: s._arrets[2] };
            }
            $gameTemp._jpSigne = null;
            o.riichiPerd = rouleaux(false, [0.1, 0.3, 0.6, 0.1]);
            o.riichiGagne = rouleaux(true, [0.9]);
            var deux7 = 0;
            Math.random = vrai;
            for (var i = 0; i < 400; i++) { var s = rouleaux(false, []); if (!s.riichi && s.r[0] === 0 && s.r[1] === 0) { deux7++; } }
            o.deux7SansRiichi = deux7;
            var riichis = 0; for (i = 0; i < 2000; i++) { if (rouleaux(false, []).riichi) { riichis++; } }
            o.riichiTaux = riichis / 2000;
            // les vraies chances d'un tirage, signes compris (10 000 tirages par le plugin)
            var g = 0; for (i = 0; i < 10000; i++) { var k = 1 + Math.floor(Math.random() * 30); var sg = Jackpot.tirerSigne(); if (sg) { k = Math.max(1, k - sg.bonus); } if (k <= 1) { g++; } }
            o.chance = g / 10000;
            return o;
        });
        console.log('  ① J1 · un vrai pari');
        v('chaque relance coûte le double, en part des PV max', JSON.stringify(r.pv) === JSON.stringify(r.attendus), 'PV max ' + r.mhp + ' · pris ' + r.pv.join(', ') + ' · attendus ' + r.attendus.join(', '));
        v('5 %, 10 %, 20 %', r.attendus[0] === Math.ceil(r.mhp * 0.05) && r.attendus[1] === Math.ceil(r.mhp * 0.10) && r.attendus[2] === Math.ceil(r.mhp * 0.20));
        v('les 50 PM de l\'événement restent', JSON.stringify(r.mp) === '[50,50,50]', r.mp.join(', '));
        v('contre-épreuve : la même commande hors du pari prend toujours 300', r.horsPari === 300, String(r.horsPari));
        console.log('  ② J5 · la machine chauffe');
        v('un pari perdu (trois relances) : +1, une seule fois', r.chaud1 === 1, String(r.chaud1));
        v('le pari suivant part avec cette chance de plus', r.var5Depart === 2 && r.chaud2 === 2, 'var5 ' + r.var5Depart + ' · chaud ' + r.chaud2);
        v('5 au plus', r.chaudMax === 5 && r.chaudMax2 === 5, r.chaudMax + ', ' + r.chaudMax2);
        v('chaude de 3, un 4 gagne ; le jackpot la refroidit', r.chaudGagne.actif && r.chaudGagne.etat && r.chaudGagne.chaud === 0, JSON.stringify(r.chaudGagne));
        v('contre-épreuve : le même 4 sans elle perd', r.sansChaud === false);
        console.log('  ③ J4 · les signes');
        v('le 7 rouge (+5) : un 6 gagne', r.rouge.gagne && r.rouge.signe === 'rouge', JSON.stringify(r.rouge));
        v('contre-épreuve : le même 6 sans signe perd', !r.rougeSans.gagne && r.rougeSans.signe === null);
        v('contre-épreuve : un 7 avec le 7 rouge perd', !r.rougeTrop.gagne && r.rougeTrop.signe === 'rouge');
        v('la bordure dorée (+2) : un 3 gagne', r.doree.gagne && r.doree.signe === 'doree');
        v('contre-épreuve : un 4 avec elle perd', !r.doreeTrop.gagne);
        v('un tirage à 50 : aucun signe', r.aucun.signe === null && !r.aucun.gagne);
        v('le 7 rouge perdant pose son 7 en premier', r.rougeTrop.rouleaux && r.rougeTrop.rouleaux[0] === 0 && !(r.rougeTrop.rouleaux[1] === 0 && r.rougeTrop.rouleaux[2] === 0), JSON.stringify(r.rougeTrop.rouleaux));
        v('la chance d\'un tirage, signes compris : environ 2 sur 30 (avant : 1 sur 30)', r.chance > 0.055 && r.chance < 0.08, (r.chance * 100).toFixed(1) + ' %');
        console.log('  ④ J4 · les rouleaux');
        v('RIICHI perdant : deux 7, le troisième rate, et se fait attendre', r.riichiPerd.riichi && r.riichiPerd.r[0] === 0 && r.riichiPerd.r[1] === 0 && r.riichiPerd.r[2] !== 0 && r.riichiPerd.arret === 146, JSON.stringify(r.riichiPerd));
        v('gagnant : trois 7, toujours en RIICHI', r.riichiGagne.riichi && r.riichiGagne.r.join() === '0,0,0');
        v('jamais deux 7 sans RIICHI (400 tirages)', r.deux7SansRiichi === 0, String(r.deux7SansRiichi));
        v('RIICHI sur un perdant ≈ 35 %', r.riichiTaux > 0.31 && r.riichiTaux < 0.39, (r.riichiTaux * 100).toFixed(1) + ' %');

        // ⑤-⑦ : en combat
        await page.evaluate(function () { $gameParty.members().forEach(function (a) { a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 180000 });
        var c = await page.evaluate(function () {
            var o = {}, lud = $gameActors.actor(3), e = function () { return $gameSystem._jackpot; };
            lud.clearResult(); Jackpot.ouvrir(3);
            // ⑤ J2
            var avant = e().images;
            for (var i = 0; i < 30; i++) { Jackpot.battre(); }
            o.saisie = { pause: Jackpot.enPause(), pris: avant - e().images };
            var ph = BattleManager._phase; BattleManager._phase = 'turn';
            avant = e().images; for (i = 0; i < 30; i++) { Jackpot.battre(); }
            o.tour = { pause: Jackpot.enPause(), pris: avant - e().images };
            $gameMessage.add('Un message'); avant = e().images; for (i = 0; i < 30; i++) { Jackpot.battre(); }
            o.message = { pause: Jackpot.enPause(), pris: avant - e().images }; $gameMessage.clear();
            BattleManager._phase = 'action'; avant = e().images; for (i = 0; i < 30; i++) { Jackpot.battre(); }
            o.action = avant - e().images;
            var w = SceneManager._scene._fenetreJackpot;
            BattleManager._phase = 'input'; w.refresh(); o.textePause = !!(w._pause);
            BattleManager._phase = ph;
            // ⑥ J3
            var page = null;
            $dataTroops[1].pages.forEach(function (p) { if (p.conditions.switchValid && p.conditions.switchId === 6) { page = p; } });
            o.aUnePage = !!page;
            $gameSwitches.setValue(6, true); $gameTroop._turnCount = 15;
            o.pagePendant = page ? $gameTroop.meetsConditions(page) : null;
            Jackpot.fermer(true);
            o.interApres = $gameSwitches.value(6);
            $gameSwitches.setValue(6, true);
            o.pageSans = page ? $gameTroop.meetsConditions(page) : null;     // contre-épreuve
            $gameSwitches.setValue(6, false); $gameTroop._turnCount = 0;
            // ⑦ J6
            lud.clearResult(); Jackpot.ouvrir(3);
            var en = $gameTroop.members(), base = e().images;
            function tuer(qui, cible) {
                cible.setHp(1);
                var a = new Game_Action(qui); a.setAttack();
                cible.clearResult(); a.executeDamage(cible, 999999);
            }
            tuer(lud, en[0]); o.apres1 = e().images - base;
            tuer(lud, en[0]); o.deuxFois = e().images - base;
            var ves = $gameActors.actor(1), autre = en[1] || en[0];
            if (en[1]) { tuer(ves, en[1]); } o.autreHeros = e().images - base;
            // le plafond : 10 ennemis de plus
            for (i = 0; i < 10; i++) { var f = new Game_Enemy(1, 0, 0); f._hidden = false; tuer(lud, f); }
            o.plafond = e().images - base; o.gagne = e().gagne;
            Jackpot.fermer(true);
            // ⑨ Pari Téméraire (50) en ratio, par le vrai moteur
            var cible = $gameTroop.members()[0], vraiR = Math.random, act = new Game_Action(lud); act.setSkill(50);
            function pari(r, def) {
                var d0 = cible.def; cible.addParam(3, def - d0);
                Math.random = function () { return r; };
                var x = act.evalDamageFormula(cible); Math.random = vraiR; cible.addParam(3, d0 - def); return x;
            }
            var L = lud.luk;
            o.pari = { luk: L, formule: $dataSkills[50].damage.formula,
                pile100: pari(0.1, 100), face100: pari(0.9, 100), face900: pari(0.9, 900),
                attPile100: Math.floor(L * 12 * 1.45 * 200 / 300), attFace900: Math.floor(L * 2 * 1.45 * 200 / 1100),
                ancienFace900: Math.max(0, L * 2 - 900), ancienMoy100: ((L * 12 - 100) + (L * 2 - 100)) / 2 };
                        // ⑧ la musique
            var carte = { name: 'Town1', volume: 90, pitch: 100, pan: 0 }, combat = { name: 'Battle1', volume: 90, pitch: 100, pan: 0 };
            var chanson = { name: 'jackpotsong', volume: 90, pitch: 100, pan: 0 };
            function nom() { return AudioManager._currentBgm ? AudioManager._currentBgm.name : ''; }
            // la minute finit en plein combat : la musique du combat revient
            AudioManager.playBgm(combat); lud.clearResult(); Jackpot.ouvrir(3); AudioManager.playBgm(chanson);
            o.pendant = nom(); Jackpot.fermer(true); o.finMinute = nom();
            // le combat se gagne pendant la minute : la carte reprend sa musique (MV la remet avant), le jackpot n'y touche pas
            AudioManager.playBgm(combat); lud.clearResult(); Jackpot.ouvrir(3); AudioManager.playBgm(chanson);
            AudioManager.playBgm(carte);                  // ce que fait BattleManager.replayBgmAndBgs
            $gameParty.onBattleEnd();                     // l'état part avec le combat
            o.finCombat = nom(); o.fermeAvec = !Jackpot.actif();
            $gameParty._inBattle = true;
            // un boss change la musique pendant la minute : on ne l'écrase pas
            AudioManager.playBgm(combat); lud.clearResult(); Jackpot.ouvrir(3); AudioManager.playBgm(chanson);
            AudioManager.playBgm({ name: 'Battle2', volume: 90, pitch: 100, pan: 0 });
            Jackpot.fermer(true); o.boss = nom();
            // sans chanson (la porte de la Salle de Test) : rien ne change
            AudioManager.playBgm(combat); lud.clearResult(); Jackpot.ouvrir(3); Jackpot.fermer(true); o.sansChanson = nom();
            // un état refusé : pas de jackpot sans l'état
            Jackpot.ouvrir(3); o.refuse = { actif: Jackpot.actif(), etat: lud.isStateAffected(11) }; lud.clearResult();
            return o;
        });
        console.log('  ⑤ J2 · la minute ne compte que quand le combat joue');
        v('pendant la saisie : rien ne part', c.saisie.pause && c.saisie.pris === 0, JSON.stringify(c.saisie));
        v('pendant le tour : chaque image compte', !c.tour.pause && c.tour.pris === 30, JSON.stringify(c.tour));
        v('pendant un message : rien ne part', c.message.pause && c.message.pris === 0, JSON.stringify(c.message));
        v('pendant une action : chaque image compte', c.action === 30, String(c.action));
        v('le décompte dit la pause', c.textePause === true);
        console.log('  ⑥ J3 · les vieilles pages');
        v('la troupe 1 a bien sa page « hakari »', c.aUnePage);
        v('pendant la minute, au tour 15, elle ne joue pas', c.pagePendant === false);
        v('la minute finie, l\'interrupteur « hakari » s\'éteint', c.interApres === false);
        v('contre-épreuve : sans minute, la page joue', c.pageSans === true);
        console.log('  ⑦ J6 · le temps gagné');
        v('ludwing achève un ennemi : +5 s', c.apres1 === 300, String(c.apres1 / 60) + ' s');
        v('le même ennemi ne compte qu\'une fois', c.deuxFois === 300);
        v('contre-épreuve : un autre héros ne lui donne rien', c.autreHeros === 300);
        v('30 s au plus par jackpot', c.plafond === 1800 && c.gagne === 30, (c.plafond / 60) + ' s');
        console.log('  ⑨ Pari Téméraire en ratio');
        var pr = c.pari;
        v('pile ou face reste (×12 / ×2 de sa CHA)', /Math\.random\(\)<0\.5/.test(pr.formule) && pr.pile100 > pr.face100 * 5, pr.pile100 + ' / ' + pr.face100);
        v('pile contre DÉF 100 : CHA × 12 × 1,45 × 200 / 300', pr.pile100 === pr.attPile100, pr.pile100 + ' = ' + pr.attPile100);
        v('la moyenne contre DÉF 100 ne change presque pas', Math.abs((pr.pile100 + pr.face100) / 2 / pr.ancienMoy100 - 1) < 0.02, ((pr.pile100 + pr.face100) / 2) + ' contre ' + pr.ancienMoy100 + ' avant');
        v('face contre DÉF 900 : plus jamais 0', pr.face900 === pr.attFace900 && pr.face900 > 0, pr.face900 + ' (avant : ' + pr.ancienFace900 + ')');
        console.log('  ⑧ la musique');
        v('pendant la minute, sa chanson', c.pendant === 'jackpotsong');
        v('la minute finie en combat, la musique du combat revient', c.finMinute === 'Battle1', c.finMinute);
        v('le combat gagné pendant la minute : la carte garde sa musique', c.finCombat === 'Town1' && c.fermeAvec, c.finCombat);
        v('une musique posée pendant la minute (un boss) n\'est pas écrasée', c.boss === 'Battle2', c.boss);
        v('sans chanson, le jackpot ne touche pas à la musique', c.sansChanson === 'Battle1', c.sansChanson);
        v('l\'état refusé (retiré dans la même action) : pas de jackpot sans lui', !c.refuse.actif && !c.refuse.etat, JSON.stringify(c.refuse));
        v('aucune erreur de page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) { ko++; console.log('   ✗ ' + (e && e.stack || e)); }
    finally { if (nav) { await nav.close(); } serveur.close(); }
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles' + (ko ? ' — ' + ko + ' échec(s)' : ' — tout passe'));
    process.exit(ko ? 1 : 0);
})();
