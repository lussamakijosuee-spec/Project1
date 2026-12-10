/*
 * BANC NAVIGATEUR — LE POUVOIR DE VESPER (Vesper.js v1.2, 2026-12-10)
 * ---------------------------------------------------------------------------
 * JOKO : « J'aimerais que tu développes beaucoup plus son pouvoir », puis, sur les pistes :
 * « P1 Le sang versé, P2 La riposte inscrit, P3 Manier le sang, P4 Rendre le Sang sur eux ».
 *
 *   ① P1, le sang versé : la vie payée pour une technique de son don (le vrai prix, par le vrai
 *      paiement) entre dans le Pacte ; contre-épreuves : pas en Lame, pas une technique hors de
 *      son don, pas Korrah qui paie la même ;
 *   ② P2, la riposte inscrit : en Sang, un Reflux (le vrai chemin de MaitriseVoies, un ennemi
 *      qui la frappe) inscrit la Dette sur lui, « 🩸 Dette inscrite » flotte au-dessus de lui ;
 *      contre-épreuves : pas en Garde, pas en Lame ;
 *   ③ P3, manier le sang, par les vraies fenêtres : l'ordre sous le Masque seulement (pas sans
 *      Masque, pas en Lame, pas chez Korrah), juste avant la Garde ; la liste s'ouvre, seule
 *      fenêtre de saisie ; le Fouet grisé sans porteur ; l'aide dit le prix ; annuler ne coûte rien ;
 *      OK : le Pacte paie, son tour n'est pas pris, l'ordre devient « 🩸 Sang manié », grisé ;
 *      une fois par tour, et de nouveau au tour suivant ;
 *   ④ les formes : la Lame +50 % sur une action puis s'en va (contre-épreuve : sans Lame, le même
 *      coup) ; le Bouclier encaisse le coup d'un ennemi, un seul ; le Fouet ne frappe que les
 *      porteurs de la Dette, et ne l'absorbe pas ;
 *   ⑤ P4, Rendre le Sang sur eux : chaque porteur perd la moitié du Pacte, sa Dette est reprise,
 *      le soin compte ce qui est pris ; contre-épreuve : sans porteur, le soin d'avant ;
 *   ⑥ un vrai tour : manier la Lame, puis son coup part, sans erreur ;
 *   ⑦ aucune erreur dans la page.
 *
 *   node bancs/navigateur/le_pouvoir_de_vesper.js        (lance son propre serveur)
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
    setTimeout(function () { console.log('   ✗ le banc dépasse 8 minutes : arrêté'); process.exit(2); }, 480000).unref();
    console.log('LE POUVOIR DE VESPER');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        var appris = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6];
            var ves = $gameActors.actor(1), o = [];
            [1138, 1139, 1143].forEach(function (id) { if (!ves.isLearnedSkill(id)) { ves.learnSkill(id); o.push(id); } });
            PacteDeSang.changerStyle('saignee');
            return o;
        });
        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { $gameParty.members().forEach(function (a) { a.addParam(0, 999999); a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () {
            var s = SceneManager._scene;
            return s instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input' && BattleManager.actor() === $gameActors.actor(1) && s._actorCommandWindow.active;
        }, null, { timeout: 180000 });

        // ①-③ : saisie en cours, les règles et les vraies fenêtres
        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, ves = $gameActors.actor(1), kor = $gameActors.actor(2), PS = PacteDeSang, c = sc._actorCommandWindow, w = sc._fenetreManierSang, o = {};
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            var e = $gameTroop.aliveMembers()[0];
            var annonces = [];
            var _ann = CombatTactique.annoncer;
            CombatTactique.annoncer = function (b, t) { annonces.push((b && b.name ? b.name() : '?') + ':' + String(t)); return _ann.apply(this, arguments); };
            function symboles() { return c._list.map(function (x) { return x.symbol + (x.enabled ? '' : '(gris)'); }); }
            function noms() { return c._list.map(function (x) { return x.name; }); }
            function actives() { return sc._windowLayer.children.filter(function (x) { return x.active && x.isOpenAndActive && x.isOpenAndActive() && x.visible !== false; }).map(function (x) { return x.constructor.name; }); }

            // ① P1, le sang versé
            function payer(qui, id) { PS.poser(0); qui.setHp(qui.mhp); var hp = qui.hp; qui.paySkillCost($dataSkills[id]); return { paye: hp - qui.hp, pacte: PS.pacte() }; }
            PS.changerStyle('saignee');
            o.p1 = payer(ves, 1139);                     // Lame Liquide, 7 % de PV
            o.p1annonce = annonces.filter(function (t) { return /Le sang versé/.test(t); }).slice(-1)[0] || '';
            o.p1duDon = [PS.duDon(1139), PS.duDon(1143), PS.duDon(1)];
            PS.changerStyle('lame'); o.p1lame = payer(ves, 1139);
            PS.changerStyle('saignee');
            // une technique hors de son don qui coûte de la vie : on lui en donne une le temps du contrôle
            var parole = $dataSkills.filter(function (s) { return s && s.stypeId !== 10 && s.stypeId !== 5 && !(s.meta && s.meta.Voie) && s.mpCost > 0; })[0];
            var noteAv = parole.meta['HP Cost']; var hpAv = parole.hpCost;
            o.p1horsId = parole.id;
            ves._hp = ves.mhp; PS.poser(0);
            var hp0 = ves.hp; ves.setHp(ves.mhp - 0); ves.gainHp(0);
            // le prix en vie, posé comme YEP le lit (hpCost) s'il existe, sinon retiré à la main dans paySkillCost
            if (parole.hpCost !== undefined) { parole.hpCost = 50; }
            var hpAvant = ves.hp; ves.paySkillCost(parole); o.p1hors = { paye: hpAvant - ves.hp, pacte: PS.pacte() };
            if (parole.hpCost !== undefined) { parole.hpCost = hpAv; }
            o.p1korrah = payer(kor, 1139);

            // ② P2, la riposte inscrit
            function riposte(style) {
                PS.changerStyle(style); ves.setHp(ves.mhp);
                e.removeState(PS.dette);
                ves._voieReflux = 0.5;
                var a = new Game_Action(e); a.setAttack();
                BattleManager._subject = e;
                ves.clearResult(); a.executeDamage(ves, 100);
                BattleManager._subject = null;
                ves._voieReflux = null;
                return e.isStateAffected(PS.dette);
            }
            annonces.length = 0;
            o.p2sang = riposte('saignee');
            o.p2annonce = annonces.slice();
            o.p2garde = riposte('garde');
            o.p2lame = riposte('lame');
            e.removeState(PS.dette);

            // ③ P3, l'ordre et la fenêtre
            PS.changerStyle('saignee'); ves.setHp(ves.mhp);
            PS.poser(0.25); c.setup(ves); o.sansMasque = symboles();
            PS.poser(0.8); c.setup(ves); o.ordres = symboles(); o.noms = noms(); o.masque = PS.masque();
            PS.changerStyle('lame'); c.setup(ves); o.enLame = symboles();
            PS.changerStyle('saignee'); PS.poser(0.8);
            c.setup(kor); o.korrah = symboles(); c.setup(ves);
            c.selectSymbol('manierSang'); c.callOkHandler();
            o.ouverte = { active: w.active, visible: w.visible, ordresActifs: c.active, saisie: sc.isAnyInputWindowActive(), actives: actives() };
            o.lignes = w._list.map(function (x) { return x.ext + (x.enabled ? '' : '(gris)'); });
            w.select(1); w.updateHelp(); o.aideBouclier = sc._helpWindow._text;
            w.select(2); w.updateHelp(); o.aideFouet = sc._helpWindow._text;
            var pAv = PS.pacte();
            w.callCancelHandler();
            o.annule = { pacte: PS.pacte() === pAv, ordres: symboles(), actif: c.active, fenetre: w.active };
            // OK sur la Lame
            c.selectSymbol('manierSang'); c.callOkHandler();
            w.select(0); pAv = PS.pacte(); annonces.length = 0;
            w.callOkHandler();
            o.apres = {
                paye: pAv - PS.pacte(), cout: PS.coutManier(), forme: PS.forme(), acteur: BattleManager.actor() === ves, index: ves._actionInputIndex,
                actionVide: !BattleManager.inputtingAction().item(), ordres: symboles(), noms: noms(), ordresActifs: c.active, fenetre: w.active || w.visible,
                annonces: annonces.slice(), ligne: sc._fenetreColere.texte(ves)
            };
            o.peutApres = PS.peutManier();
            c.selectSymbol('manierSang'); c.callOkHandler(); o.ouvreEncore = w.active;
            if (w.active) { w.callCancelHandler(); }
            c.activate();
            return o;
        });

        // ⑥ un vrai tour : la Lame est prête, son Attaque part
        await page.evaluate(function () {
            var sc = SceneManager._scene, ves = $gameActors.actor(1);
            window.__coups = [];
            var _ex = Game_Action.prototype.executeHpDamage;
            Game_Action.prototype.executeHpDamage = function (t, v) { if (this.subject() === ves) { window.__coups.push(v); } return _ex.apply(this, arguments); };
            var a = BattleManager.inputtingAction(); a.setAttack(); a.setTarget(0);
            window.__tour = $gameTroop.turnCount();
            sc._actorCommandWindow.deactivate(); sc.selectNextCommand();
            var garde = 0;
            while (BattleManager.actor() && garde++ < 10) { BattleManager.inputtingAction().setGuard(); sc._actorCommandWindow.deactivate(); sc.selectNextCommand(); }
        });
        await page.waitForFunction(function () { return BattleManager._phase === 'input' && $gameTroop.turnCount() > window.__tour && BattleManager.actor() === $gameActors.actor(1); }, null, { timeout: 150000 });
        var tour = await page.evaluate(function () {
            var ves = $gameActors.actor(1);
            return { coups: window.__coups.slice(), forme: PacteDeSang.forme(), lame: ves._lameDeSang || 0, peut: PacteDeSang.peutManier(), masque: PacteDeSang.masque(), pct: PacteDeSang.pct() };
        });

        // ④ ⑤ les formes et Rendre le Sang (scène figée)
        var l = await page.evaluate(function () {
            var sc = SceneManager._scene, ves = $gameActors.actor(1), PS = PacteDeSang, o = {};
            sc.update = function () { };
            BattleManager._phase = 'turn';
            Math.random = function () { return 0.5; };
            var dits = [];
            CombatTactique.annoncer = function (b, t) { dits.push(String(t)); };
            var ens = $gameTroop.aliveMembers();
            var e = ens[0], f = ens[1] || null;
            ens.forEach(function (x) { x.recoverAll(); });
            function coup(id) {
                var a = new Game_Action(ves); if (id) { a.setSkill(id); } else { a.setAttack(); } a.setTarget(e.index());
                ves._actions = [a]; ves.setMp(ves.mmp); ves.setTp(100);
                BattleManager._subject = ves; BattleManager._action = a;
                var hp = e.hp; e.clearResult(); a.apply(e);
                BattleManager.endAction(); BattleManager._subject = null; BattleManager._action = null;
                return hp - e.hp;
            }
            function prep() { ves._sangManie = false; ves._lameDeSang = 0; ves._bouclierDeSang = 0; ves.setHp(ves.mhp); PS.changerStyle('garde'); PS.poser(0); }
            // la Lame (en Garde : ni Pacte consommé, ni vol qui brouille le chiffre — on mesure le coup)
            prep(); o.sans = coup(0);
            prep(); PS.changerStyle('saignee'); PS.poser(0.8);
            o.lameOk = PS.manier('lame'); PS.changerStyle('garde'); PS.poser(0);   // sans le Masque : on ne mesure que la Lame
            o.avec = coup(0); o.lameApres = ves._lameDeSang || 0;
            o.ensuite = coup(0);
            // le Bouclier
            prep(); PS.changerStyle('saignee'); PS.poser(0.8);
            o.bouclierOk = PS.manier('bouclier');
            function frappe(qui) { var a = new Game_Action(qui); a.setAttack(); var hp = ves.hp; ves.clearResult(); a.executeHpDamage(ves, 500); return hp - ves.hp; }
            o.recu1 = frappe(e); o.recu2 = frappe(e);
            prep(); PS.changerStyle('saignee'); PS.poser(0.8); PS.manier('bouclier');
            o.parAllie = frappe($gameActors.actor(2)); o.bouclierReste = !!ves._bouclierDeSang;
            // le Fouet
            prep(); PS.changerStyle('saignee'); PS.poser(0.8);
            o.fouetSansPorteur = PS.formes().indexOf('fouet') >= 0;
            e.addState(PS.dette);
            o.fouetAvecPorteur = PS.formes().indexOf('fouet') >= 0;
            var hpE = e.hp, hpF = f ? f.hp : 0, cout = PS.coutManier();
            o.fouetOk = PS.manier('fouet');
            o.fouet = { e: hpE - e.hp, f: f ? hpF - f.hp : null, attendu: Math.floor(cout * PS.reglages.fouet), detteReste: e.isStateAffected(PS.dette), aDeux: !!f };
            e.removeState(PS.dette);
            // ⑤ Rendre le Sang sur eux
            function rendre(porteurs) {
                prep(); PS.changerStyle('saignee');
                ens.forEach(function (x) { x.removeState(PS.dette); x.recoverAll(); });
                porteurs.forEach(function (x) { x.addState(PS.dette); });
                PS.poser(0.8); var p = PS.pacte(); dits.length = 0;
                ves.setHp(Math.floor(ves.mhp * 0.3)); var hp = ves.hp, hpE = e.hp, hpF = f ? f.hp : 0;
                var a = new Game_Action(ves); a.setSkill(1143); a.setTarget(e.index());
                BattleManager._subject = ves; BattleManager._action = a;
                e.clearResult(); a.apply(e);
                BattleManager._subject = null; BattleManager._action = null;
                var m = dits.map(function (t) { return /Le sang rendu · \+(\d+) PV/.exec(t); }).filter(Boolean)[0];
                return { p: p, soin: m ? Number(m[1]) : -1, prisE: hpE - e.hp, prisF: f ? hpF - f.hp : 0, detteE: e.isStateAffected(PS.dette), detteF: f ? f.isStateAffected(PS.dette) : false, pacteApres: PS.pacte(), atk: ves.atk };
            }
            o.rendreSans = rendre([]);
            o.rendreAvec = rendre(f ? [f] : [e]);
            o.reglages = PS.reglages; o.aDeux = !!f;
            return o;
        });

        if (appris.length) { console.log('   (appris pour le banc : ' + appris.join(', ') + ')'); }
        console.log('\n① P1, le sang versé');
        v('la vie payée pour Lame Liquide entre dans le Pacte', r.p1.paye > 0 && r.p1.pacte === r.p1.paye, 'payé ' + r.p1.paye + ' PV → Pacte ' + r.p1.pacte);
        v('« 🩸 Le sang versé » flotte', /Le sang versé · Pacte \d+ %/.test(r.p1annonce), r.p1annonce);
        v('son don : Lame Liquide et Rendre le Sang oui, l\'Attaque non', r.p1duDon[0] && r.p1duDon[1] && !r.p1duDon[2], JSON.stringify(r.p1duDon));
        v('contre-épreuve : en Lame, elle paie mais rien n\'entre', r.p1lame.paye > 0 && r.p1lame.pacte === 0, JSON.stringify(r.p1lame));
        v('contre-épreuve : une technique hors de son don (' + r.p1horsId + '), rien n\'entre', r.p1hors.pacte === 0, JSON.stringify(r.p1hors));
        v('contre-épreuve : Korrah paie la même, le Pacte ne bouge pas', r.p1korrah.paye > 0 && r.p1korrah.pacte === 0, JSON.stringify(r.p1korrah));
        console.log('\n② P2, la riposte inscrit');
        v('en Sang, un Reflux inscrit la Dette sur qui la frappe', r.p2sang === true);
        v('« 🩸 Dette inscrite » flotte au-dessus de lui', r.p2annonce.some(function (t) { return /🩸 Dette inscrite/.test(t) && !/^Vesper/.test(t); }), r.p2annonce.join(' | '));
        v('contre-épreuve : en Garde, non', r.p2garde === false);
        v('contre-épreuve : en Lame, non', r.p2lame === false);
        console.log('\n③ P3, manier le sang : l\'ordre et la fenêtre');
        var iM = r.ordres.indexOf('manierSang'), iG = r.ordres.indexOf('guard');
        v('sous le Masque, « 🩸 Manier le sang » juste avant la Garde', r.masque && iM >= 0 && iG === iM + 1 && r.noms[iM] === '🩸 Manier le sang', r.ordres.join(', '));
        v('contre-épreuve : sans le Masque (25 %), pas d\'ordre', r.sansMasque.join().indexOf('manierSang') < 0, r.sansMasque.join(', '));
        v('contre-épreuve : en Lame, pas d\'ordre', r.enLame.join().indexOf('manierSang') < 0, r.enLame.join(', '));
        v('contre-épreuve : pas chez Korrah', r.korrah.join().indexOf('manierSang') < 0, r.korrah.join(', '));
        v('la liste s\'ouvre, seule fenêtre de saisie active', r.ouverte.active && r.ouverte.visible && !r.ouverte.ordresActifs && r.ouverte.saisie && r.ouverte.actives.length === 1, JSON.stringify(r.ouverte));
        v('trois formes ; le Fouet grisé sans porteur de la Dette', r.lignes.join() === 'lame,bouclier,fouet(gris)', r.lignes.join(', '));
        v('l\'aide dit ce que fait la forme et son prix', /encaisse le prochain coup/.test(r.aideBouclier) && /au Pacte \(\d+ → \d+ %/.test(r.aideBouclier) && /ne prend pas son tour/.test(r.aideBouclier), String(r.aideBouclier).replace(/\n/g, ' ⏎ '));
        v('l\'aide du Fouet dit que personne ne porte la Dette', /Personne ne porte la Dette/.test(r.aideFouet), String(r.aideFouet).replace(/\n/g, ' ⏎ '));
        v('annuler ne coûte rien', r.annule.pacte && r.annule.ordres.indexOf('manierSang') >= 0 && r.annule.actif && !r.annule.fenetre, JSON.stringify(r.annule));
        var a = r.apres;
        v('OK sur la Lame : le Pacte paie ' + a.cout + ', la Lame attend', a.paye === a.cout && a.forme === '🗡 +50 %', JSON.stringify({ paye: a.paye, forme: a.forme }));
        v('son tour n\'est pas pris : c\'est encore elle, 1re action, rien de choisi', a.acteur && a.index === 0 && a.actionVide && a.ordresActifs && !a.fenetre, JSON.stringify({ acteur: a.acteur, index: a.index, vide: a.actionVide, actifs: a.ordresActifs }));
        var j = a.ordres.indexOf('manierSang(gris)');
        v('l\'ordre devient « 🩸 Sang manié », grisé', j >= 0 && a.noms[j] === '🩸 Sang manié', a.noms.join(', '));
        v('« 🗡 Lame de sang » flotte, et la ligne le dit', a.annonces.some(function (t) { return /🗡 Lame de sang/.test(t); }) && /🗡 \+50 %/.test(a.ligne), a.annonces.join(' | ') + ' · ' + a.ligne);
        v('une fois par tour : la liste ne s\'ouvre plus', !r.peutApres && !r.ouvreEncore);
        console.log('\n⑥ Un vrai tour');
        v('son Attaque part, et la Lame s\'en va après', tour.coups.length > 0 && !tour.lame && tour.forme === '', JSON.stringify(tour));
        v('au tour suivant, elle peut de nouveau manier (sous le Masque)', tour.peut === tour.masque, JSON.stringify({ peut: tour.peut, masque: tour.masque, pacte: tour.pct }));
        console.log('\n④ Les formes');
        v('la Lame : +50 % sur le coup', l.lameOk && l.sans > 0 && Math.abs(l.avec - Math.floor(l.sans * 1.5)) <= 1, l.sans + ' → ' + l.avec);
        v('puis elle s\'en va : le coup d\'après est comme avant', l.lameApres === 0 && l.ensuite === l.sans, 'ensuite ' + l.ensuite);
        v('le Bouclier encaisse le coup d\'un ennemi, tout entier', l.bouclierOk && l.recu1 === 0, 'reçu ' + l.recu1);
        v('un seul : le coup d\'après passe', l.recu2 === 500, 'reçu ' + l.recu2);
        v('contre-épreuve : un allié qui la touche ne l\'use pas', l.parAllie === 500 && l.bouclierReste, JSON.stringify({ recu: l.parAllie, reste: l.bouclierReste }));
        v('le Fouet : grisé sans porteur, possible avec', !l.fouetSansPorteur && l.fouetAvecPorteur);
        v('il frappe le porteur pour ' + l.fouet.attendu + ', sans absorber la Dette', l.fouetOk && l.fouet.e === l.fouet.attendu && l.fouet.detteReste, JSON.stringify(l.fouet));
        v('contre-épreuve : l\'ennemi sans Dette n\'est pas touché', !l.fouet.aDeux || l.fouet.f === 0, l.fouet.aDeux ? 'reçu ' + l.fouet.f : '(un seul ennemi dans la troupe)');
        console.log('\n⑤ P4, Rendre le Sang sur eux');
        var s = l.rendreSans, w2 = l.rendreAvec, cible = l.aDeux ? 'prisF' : 'prisE', dette = l.aDeux ? 'detteF' : 'detteE';
        var attenduPris = Math.floor(w2.p * l.reglages.rendre);
        v('le porteur perd la moitié du Pacte (' + attenduPris + ')', w2[cible] >= attenduPris, JSON.stringify(w2));
        v('sa Dette est reprise', !w2[dette]);
        v('le soin compte ce qui est pris', w2.soin > s.soin && w2.soin - s.soin >= Math.floor(attenduPris * l.reglages.rendreSoin) - 2, 'sans ' + s.soin + ' · avec ' + w2.soin);
        v('contre-épreuve : sans porteur, le soin d\'avant (Pacte ÷ 2 + ATQ × 1,5)', s.soin === Math.floor(s.p * 0.5 + s.atk * 1.5) && s.pacteApres === 0, JSON.stringify(s));
        console.log('\n⑦ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (nav) { await nav.close(); }
        serveur.close();
        console.log('\n' + (ko ? '❌ ' + ko + ' échec(s) — ' : '✅ ') + ok + ' contrôle(s) réussi(s)');
        process.exit(ko ? 1 : 0);
    }
})();
