/*
 * BANC NAVIGATEUR — LES ARMES DE SANG DU FLOW (Vesper.js v1.3, 2026-12-14)
 * ---------------------------------------------------------------------------
 * JOKO : « Il y a un problème avec l'état de Flow […] ça lui permet de créer avec son don des armes de sang ce
 * qui lui permet d'interchanger les styles », puis : « Oui, F1 et F2 », « (b) La forme fixe le Style ».
 *
 *   ① F1 — le Flow ne scelle plus rien : dans le Flow, l'Attaque, la Garde, une capacité (type 1), une Spéciale (2)
 *      et un ultime (3) sont utilisables ; contre-épreuve : le sceau d'avant (42/1, 42/2, 42/3) remis en mémoire,
 *      ils ne le sont plus ;
 *   ② l'ordre « 🩸 Forger » : dans le Flow seulement, juste avant la Garde ; « ⚔ Changer d'arme » s'efface ;
 *      contre-épreuves : hors du Flow, pas d'ordre (et « Changer d'arme » revient) ; pas chez Korrah ;
 *   ③ par les vraies fenêtres : la liste (seule fenêtre de saisie active), une ligne par forme, l'aide dit le Style,
 *      la Voie, les arts et le prix ; annuler ne coûte rien ; OK sur la dague : la dague de sang (famille, nom), l'arme
 *      tenue n'a pas bougé (ni ses statistiques), le prix en PV, « 🩸 Dague de sang · Lame → Éclair » flotte, le tour
 *      n'est pas pris, l'ordre devient « 🩸 Forgée », grisé ; ses arts suivent (la dague, plus l'épée) ;
 *   ④ une fois par tour ; au tour suivant, le fouet → Sang (le sang versé au Pacte), le bouclier → Garde ;
 *      sans assez de PV, grisé ;
 *   ⑤ la fin du Flow : la forme retombe, l'épée revient, l'Épuisement est posé ; le combat fini, rien ne reste ;
 *   ⑥ un vrai tour dans le Flow : forgée en dague, son art de la dague part, puis l'Attaque, sans erreur ;
 *   ⑦ aucune erreur dans la page.
 *
 *   node bancs/navigateur/les_armes_de_sang.js        (lance son propre serveur)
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
    console.log('LES ARMES DE SANG DU FLOW');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        var prep = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; ConfigManager.vitesseCombat = 3;
            var ves = $gameActors.actor(1), o = {};
            function arme(t) { return $dataWeapons.filter(function (x) { return x && x.wtypeId === t && x.etypeId === 1 && ves.canEquip(x); })[0]; }
            var epee = arme(2), dague = arme(1);
            ves._equips[0].setObject(epee); ves.refresh();
            $gameParty.gainItem(dague, 1);
            o.epee = epee.id; o.atqEpee = epee.params[2];
            [1281, 1282, 1283, 1284, 1285, 1286, 126].forEach(function (id) { if (!ves.isLearnedSkill(id)) { ves.learnSkill(id); } });
            PacteDeSang.changerStyle('lame');
            return o;
        });

        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { $gameParty.members().forEach(function (a) { a.addParam(0, 999999); a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () {
            var s = SceneManager._scene;
            return s instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input' && BattleManager.actor() === $gameActors.actor(1) && s._actorCommandWindow.active;
        }, null, { timeout: 180000 });

        var r = await page.evaluate(function (prep) {
            var sc = SceneManager._scene, ves = $gameActors.actor(1), SV = StylesVesper, c = sc._actorCommandWindow, w = sc._fenetreForgerVesper, o = {};
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            var annonces = [];
            var _ann = CombatTactique.annoncer;
            CombatTactique.annoncer = function (b, t) { annonces.push(String(t)); return _ann.apply(this, arguments); };
            function symboles() { return c._list.map(function (x) { return x.symbol + (x.enabled ? '' : '(gris)'); }); }
            function actives() { return sc._windowLayer.children.filter(function (x) { return x.active && x.isOpenAndActive && x.isOpenAndActive() && x.visible !== false; }).map(function (x) { return x.constructor.name; }); }
            function base(x) { return x ? (x.baseItemId || x.id) : 0; }
            var utiles = { capacite: (ves.skills().filter(function (k) { return k.stypeId === 1; })[0] || $dataSkills[1]).id, speciale: 448, ultime: 445 };
            ves.setMp(ves.mmp); ves.setTp(100);
            function peut() {
                return { attaque: ves.canAttack(), garde: ves.canGuard(),
                    capacite: !ves.isSkillSealed(utiles.capacite) && !ves.isSkillTypeSealed($dataSkills[utiles.capacite].stypeId),
                    speciale: !ves.isSkillTypeSealed($dataSkills[utiles.speciale].stypeId), ultime: !ves.isSkillTypeSealed($dataSkills[utiles.ultime].stypeId) };
            }
            // ② hors du Flow
            o.horsFlow = symboles();
            // entrer dans le Flow
            ves.addState(SV.etats.flow); c.setup(ves);
            o.dansFlow = symboles();
            // ① F1
            o.peut = peut();
            var traits = $dataStates[SV.etats.flow].traits, sauve = traits.slice();
            traits.push({ code: 42, dataId: 1, value: 1 }, { code: 42, dataId: 2, value: 1 }, { code: 42, dataId: 3, value: 1 });
            o.peutScelle = peut();
            $dataStates[SV.etats.flow].traits = sauve;
            c.setup($gameActors.actor(2)); o.korrah = symboles(); c.setup(ves);
            o.kitEpee = SV.kit();
            // ③ la liste
            c.selectSymbol('forgerVesper'); c.callOkHandler();
            o.ouverte = { active: w.active, ordresActifs: c.active, saisie: sc.isAnyInputWindowActive(), actives: actives(), lignes: w._list.map(function (x) { return x.ext; }) };
            w.select(w._list.map(function (x) { return x.ext; }).indexOf('dague')); w.updateHelp();
            o.aide = sc._helpWindow._text;
            var pvAvant = ves.hp;
            w.callCancelHandler();
            o.annule = { pv: ves.hp === pvAvant, forgee: SV.forgee(), actif: c.active };
            c.selectSymbol('forgerVesper'); c.callOkHandler();
            w.select(w._list.map(function (x) { return x.ext; }).indexOf('dague'));
            var atqAvant = ves.atk, cout = SV.coutForger();
            w.callOkHandler();
            o.apres = {
                forgee: SV.forgee(), wtype: ves.weapons()[0].wtypeId, nom: ves.weapons()[0].name, tenue: base(ves.equips()[0]),
                atq: ves.atk === atqAvant, pv: pvAvant - ves.hp, cout: cout, style: SV.style(), acteur: BattleManager.actor() === ves,
                index: ves._actionInputIndex, ordres: symboles(), noms: c._list.map(function (x) { return x.name; }), ordresActifs: c.active,
                fenetre: w.active || w.visible, annonces: annonces.slice(), ligne: SV.ligneDuStyle(), kit: SV.kit()
            };
            // ④ une fois par tour
            o.peutApres = SV.peutForger(); o.reforge = SV.forger('hache');
            // au tour suivant : le fouet → Sang
            ves._sangForge = false;
            var pacteAvant = PacteDeSang.pacte(), pv2 = ves.hp;
            o.fouet = SV.forger('fouet');
            o.sang = { style: SV.style(), forgee: SV.forgee(), wtype: ves.weapons()[0].wtypeId, pacte: PacteDeSang.pacte() - pacteAvant, paye: pv2 - ves.hp };
            ves._sangForge = false;
            o.bouclier = SV.forger('bouclier'); o.garde = { style: SV.style(), forgee: SV.forgee() };
            // sans assez de PV
            ves._sangForge = false; var pv3 = ves.hp; ves.setHp(SV.coutForger()); o.sansPv = SV.peutForger(); ves.setHp(pv3);
            // ⑤ la fin du Flow
            ves.removeState(SV.etats.flow);
            o.fin = { forgee: SV.forgee(), arme: ves.weapons()[0] ? base(ves.weapons()[0]) : 0, nom: ves.weapons()[0].name, epuise: ves.isStateAffected(SV.etats.epuisement), forme: ves._armeDeSangForme };
            c.setup(ves); o.apresFin = symboles();
            // remise pour le vrai tour : Lame, dans le Flow, sans Épuisement
            ves.removeState(SV.etats.epuisement); PacteDeSang.changerStyle('lame'); ves.setHp(ves.mhp); ves.addState(SV.etats.flow);
            ves._sangForge = false; o.dague2 = SV.forger('dague');
            c.setup(ves); c.activate();
            return o;
        }, prep);

        // ①
        v('① dans le Flow : l\'Attaque, la Garde, une capacité, une Spéciale, un ultime sont utilisables', r.peut.attaque && r.peut.garde && r.peut.capacite && r.peut.speciale && r.peut.ultime, JSON.stringify(r.peut));
        v('① contre-épreuve : le sceau d\'avant remis, ils ne le sont plus', !r.peutScelle.attaque && !r.peutScelle.garde && !r.peutScelle.capacite && !r.peutScelle.speciale && !r.peutScelle.ultime, JSON.stringify(r.peutScelle));
        // ②
        var iF = r.dansFlow.indexOf('forgerVesper'), iG = r.dansFlow.indexOf('guard');
        v('② dans le Flow : « 🩸 Forger » juste avant la Garde', iF >= 0 && iG === iF + 1 || (iF >= 0 && iG > iF && r.dansFlow.slice(iF + 1, iG).every(function (s) { return /manier/.test(s); })), r.dansFlow.join(', '));
        v('② dans le Flow : « Changer d\'arme » s\'efface', r.dansFlow.every(function (s) { return s.indexOf('armeVesper') < 0; }));
        v('② contre-épreuve : hors du Flow, pas d\'ordre, et « Changer d\'arme » est là', r.horsFlow.indexOf('forgerVesper') < 0 && r.horsFlow.some(function (s) { return s.indexOf('armeVesper') === 0; }), r.horsFlow.join(', '));
        v('② contre-épreuve : pas chez Korrah', r.korrah.every(function (s) { return s.indexOf('forgerVesper') < 0; }));
        // ③
        v('③ la liste s\'ouvre, seule fenêtre de saisie active', r.ouverte.active && !r.ouverte.ordresActifs && r.ouverte.saisie && r.ouverte.actives.length === 1, r.ouverte.actives.join(', '));
        v('③ une ligne par forme : six armes de la Lame, le fouet, le bouclier', ['epee', 'dague', 'hache', 'lance', 'distance', 'poings', 'fouet', 'bouclier'].every(function (x) { return r.ouverte.lignes.indexOf(x) >= 0; }), r.ouverte.lignes.join(', '));
        v('③ l\'aide dit le Style, la Voie, les arts et le prix', /Lame/.test(r.aide) && /Éclair/.test(r.aide) && /Arts :/.test(r.aide) && /PV/.test(r.aide), r.aide.replace(/\n/g, ' / '));
        v('③ annuler ne coûte rien', r.annule.pv && !r.annule.forgee && r.annule.actif);
        v('③ OK : la dague de sang (famille dague, son nom)', r.apres.forgee === 'dague' && r.apres.wtype === 1 && /sang/i.test(r.apres.nom), r.apres.nom + ', type ' + r.apres.wtype);
        v('③ l\'arme tenue n\'a pas bougé, ni l\'ATQ', r.apres.tenue === prep.epee && r.apres.atq);
        v('③ payée en PV (le prix dit)', r.apres.pv === r.apres.cout && r.apres.cout > 0, '−' + r.apres.pv + ' PV');
        v('③ « 🩸 Dague de sang · Lame → Éclair » flotte', r.apres.annonces.some(function (t) { return /Dague de sang/.test(t) && /Éclair/.test(t); }), r.apres.annonces.join(' | '));
        v('③ son tour n\'est pas pris', r.apres.acteur && r.apres.index === 0 && r.apres.ordresActifs && !r.apres.fenetre);
        v('③ l\'ordre devient « 🩸 Forgée », grisé', r.apres.ordres.indexOf('forgerVesper(gris)') >= 0 && r.apres.noms.some(function (n) { return /Forgée/.test(n); }), r.apres.ordres.join(', '));
        v('③ ses arts suivent : la dague, plus l\'épée', [1284, 1285, 1286].some(function (id) { return r.apres.kit.indexOf(id) >= 0; }) && [1281, 1282, 1283].every(function (id) { return r.apres.kit.indexOf(id) < 0; }) && [1281, 1282, 1283].some(function (id) { return r.kitEpee.indexOf(id) >= 0; }));
        v('③ la ligne du Style dit la Voie de la dague', /Éclair/.test(r.apres.ligne), r.apres.ligne);
        // ④
        v('④ une fois par tour', !r.peutApres && !r.reforge);
        v('④ le fouet → le Style Sang, le sang versé au Pacte', r.fouet && r.sang.style === 'sang' && r.sang.forgee === 'fouet' && r.sang.wtype === 5 && r.sang.pacte >= r.sang.paye - 1 && r.sang.paye > 0, JSON.stringify(r.sang));
        v('④ le bouclier → le Style Garde', r.bouclier && r.garde.style === 'garde' && r.garde.forgee === 'bouclier', JSON.stringify(r.garde));
        v('④ sans assez de PV, grisé', !r.sansPv);
        // ⑤
        v('⑤ le Flow fini : la forme retombe, l\'épée revient, l\'Épuisement est posé', !r.fin.forgee && !r.fin.forme && r.fin.arme === prep.epee && !/sang/i.test(r.fin.nom) && r.fin.epuise, JSON.stringify(r.fin));
        v('⑤ hors du Flow, plus d\'ordre « Forger »', r.apresFin.indexOf('forgerVesper') < 0 && r.apresFin.indexOf('forgerVesper(gris)') < 0);

        // ⑧ le kit Lame (v1.4) : R1 les arts de sang, R2 la finition, R3 les enchaînements
        var kit = await page.evaluate(function () {
            var ves = $gameActors.actor(1), SV = StylesVesper, e = $gameTroop.aliveMembers()[0], o = {};
            var rnd = Math.random; Math.random = function () { return 0.5; };
            function degats(id, fluxAvant) { var a = new Game_Action(ves); a.setSkill(id); a._fluxAvant = fluxAvant || 0; a._sangDit = a._finitionDite = true; return a.makeDamageValue(e, false); }
            // R1 : forgée en dague (dans le Flow)
            o.forgee = SV.forgee();
            o.r1 = { art: SV.artDeSang(1285), pm: ves.skillMpCost($dataSkills[1285]), pv: ves.skillHpCost($dataSkills[1285]), prix: SV.prixDeSang(1285),
                attendu: Math.floor(ves.mhp * Math.max(5, $dataSkills[1285].mpCost / 3) / 100), epee: SV.artDeSang(1281) };
            var forge = degats(1285);
            var garde = ves._armeDeSangForme; ves._armeDeSangForme = null;
            o.r1.horsForge = { art: SV.artDeSang(1285), pm: ves.skillMpCost($dataSkills[1285]) };
            var sans = degats(1285);
            ves._armeDeSangForme = 'fouet'; o.r1.fouet = SV.artDeSang(1285);
            ves._armeDeSangForme = garde;
            o.r1.ratio = forge / sans;
            // R2 : la finition (Sous la Garde, 3ᵉ art de la dague)
            ves._armeDeSangForme = null;
            o.r2 = { deux: degats(1286, 2) / degats(1286, 1), trois: degats(1286, 3) / degats(1286, 0), pasFinition: degats(1285, 2) / degats(1285, 0) };
            ves._armeDeSangForme = garde;
            // R3 : les enchaînements
            function enchaine(id, voie, flux) {
                ves._mvtVoie = voie; ves._mvtFlux = flux;
                var a = new Game_Action(ves); a.setSkill(id); ves.clearResult(); a.apply(e); a.apply(e);   // deux coups : une seule fois
                return ves._mvtFlux;
            }
            o.r3 = { triple: enchaine(5, 'miroir', 0), double: enchaine(4, 'miroir', 0), consecutive: enchaine(3, 'miroir', 1),
                     plafond: enchaine(5, 'miroir', 2), sansPosture: enchaine(5, '', 0), autre: enchaine(1281, 'miroir', 0) };
            ves._mvtVoie = ''; ves._mvtFlux = 0;
            Math.random = rnd;
            e.recoverAll();
            return o;
        });
        v('⑧ R1 : forgée en dague, son art de la dague est un art de sang (pas celui de l\'épée)', kit.forgee === 'dague' && kit.r1.art && !kit.r1.epee);
        v('⑧ R1 : il coûte 0 PM et le tiers de ses PM en % de ses PV (5 % au moins)', kit.r1.pm === 0 && kit.r1.prix === kit.r1.attendu && kit.r1.pv >= kit.r1.prix, JSON.stringify(kit.r1));
        v('⑧ R1 : il frappe ×1,3', Math.abs(kit.r1.ratio - 1.3) < 0.01, kit.r1.ratio.toFixed(3));
        v('⑧ R1 contre-épreuves : sans forme, ses PM d\'avant ; en fouet (le Sang), pas un art de sang', !kit.r1.horsForge.art && kit.r1.horsForge.pm > 0 && !kit.r1.fouet, JSON.stringify(kit.r1.horsForge));
        v('⑧ R2 : la finition frappe ×1,5 à 2 de flux, pas à 1', Math.abs(kit.r2.deux - 1.5) < 0.01 && Math.abs(kit.r2.trois - 1.5) < 0.01, JSON.stringify(kit.r2));
        v('⑧ R2 contre-épreuve : un art qui n\'est pas une finition, rien', Math.abs(kit.r2.pasFinition - 1) < 0.001);
        v('⑧ R3 : Triple +2, Double +1, Consécutive +1 (une fois par action)', kit.r3.triple === 2 && kit.r3.double === 1 && kit.r3.consecutive === 2, JSON.stringify(kit.r3));
        v('⑧ R3 contre-épreuves : jamais au-delà de 2 (le geste juste), rien sans posture, rien pour un autre art', kit.r3.plafond === 2 && kit.r3.sansPosture === 0 && kit.r3.autre === 0);

        // ⑥ un vrai tour : forgée en dague, l'art de la dague part, puis l'Attaque
        var art = await page.evaluate(function () {
            var sc = SceneManager._scene, ves = $gameActors.actor(1);
            var id = StylesVesper.kit().filter(function (i) { return [1284, 1285, 1286].indexOf(i) >= 0; })[0];
            ves.setMp(ves.mmp); ves.setTp(100);
            var parti = [];
            var _app = Game_Action.prototype.apply;
            Game_Action.prototype.apply = function (t) { if (this.subject() === ves && this.item()) { parti.push(this.item().id + '/' + ves.weapons()[0].wtypeId); } return _app.apply(this, arguments); };
            window.__parti = parti;
            var a = BattleManager.inputtingAction(); a.setSkill(id); a.setTarget(0);
            window.__tour = $gameTroop.turnCount();
            sc._actorCommandWindow.deactivate(); sc.selectNextCommand();
            if (BattleManager.actor() === ves) { BattleManager.inputtingAction().setAttack(); BattleManager.inputtingAction().setTarget(0); sc._actorCommandWindow.deactivate(); sc.selectNextCommand(); }
            var garde = 0;
            while (BattleManager.actor() && garde++ < 10) { BattleManager.inputtingAction().setGuard(); sc._actorCommandWindow.deactivate(); sc.selectNextCommand(); }
            return { id: id, forgee: StylesVesper.forgee() };
        });
        try {
            await page.waitForFunction(function () { var p = window.__parti || []; return p.some(function (x) { return x.indexOf('1/') === 0; }) || $gameTroop.turnCount() > window.__tour + 1 || BattleManager._phase === 'battleEnd'; }, null, { timeout: 360000 });
        } catch (e) { /* jugé ci-dessous */ }
        var parti = await page.evaluate(function () { return window.__parti || []; });
        var etat = await page.evaluate(function () { return { tour: $gameTroop.turnCount(), phase: BattleManager._phase, flow: $gameActors.actor(1).isStateAffected(87), forgee: StylesVesper.forgee(), actions: $gameActors.actor(1)._actions.map(function (a) { return a.item() ? a.item().id : 0; }), sujet: BattleManager._subject ? BattleManager._subject.name() : '', log: SceneManager._scene._logWindow.isBusy(), occ: SceneManager._scene._spriteset.isBusy(), anim: SceneManager._scene._spriteset.isAnimationPlaying(), ev: $gameTroop.isEventRunning(), msg: $gameMessage.isBusy(), seq: BattleManager._phase, ordre: (BattleManager._actionBattlers||[]).map(function(b){return b.name();}), err: SceneManager._scene._logWindow._waitMode }; });
        console.log('      (après le tour : ' + JSON.stringify(etat) + ')');
        v('⑥ un vrai tour forgée en dague : l\'art de la dague part (famille dague)', art.forgee === 'dague' && parti.indexOf(art.id + '/1') >= 0, 'art ' + art.id + ' · ' + parti.join(', '));
        // au tour suivant (ses actions refaites dans le Flow) : l'Attaque, toujours forgée en dague
        try {
            await page.waitForFunction(function () { var s = SceneManager._scene; return BattleManager._phase === 'input' && BattleManager.actor() === $gameActors.actor(1) && s._actorCommandWindow.active; }, null, { timeout: 240000 });
            await page.evaluate(function () {
                var sc = SceneManager._scene, ves = $gameActors.actor(1);
                window.__tour2 = $gameTroop.turnCount();
                BattleManager.inputtingAction().setAttack(); BattleManager.inputtingAction().setTarget(0);
                sc._actorCommandWindow.deactivate(); sc.selectNextCommand();
                var garde = 0;
                while (BattleManager.actor() && garde++ < 10) { BattleManager.inputtingAction().setGuard(); sc._actorCommandWindow.deactivate(); sc.selectNextCommand(); }
            });
            await page.waitForFunction(function () { return (window.__parti || []).indexOf('1/1') >= 0 || $gameTroop.turnCount() > window.__tour2 + 1 || BattleManager._phase === 'battleEnd'; }, null, { timeout: 240000 });
        } catch (e) { /* jugé ci-dessous */ }
        parti = await page.evaluate(function () { return window.__parti || []; });
        v('⑥ puis l\'Attaque, dans le Flow (forgée en dague)', parti.indexOf('1/1') >= 0, parti.join(', '));
        // la fin du combat
        var fin = await page.evaluate(function () {
            var ves = $gameActors.actor(1);
            ves._armeDeSangForme = 'dague'; ves.onBattleEnd();
            return { forme: ves._armeDeSangForme };
        });
        v('⑤ le combat fini, rien ne reste', !fin.forme);
    } catch (e) { ko++; console.log('   ✗ le banc a planté : ' + (e && e.message ? e.message.split('\n')[0] : e)); }
    v('⑦ aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles passent.');
    if (nav) { await nav.close(); }
    serveur.close();
    process.exit(ko ? 1 : 0);
})();
