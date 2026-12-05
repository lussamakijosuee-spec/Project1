/*
 * BANC NAVIGATEUR — LA LAME CHANGE D'ARME, LE FLOW S'ANNONCE (LesStylesDeVesper v1.5, 2026-12-05)
 * ---------------------------------------------------------------------------
 * JOKO, sur les pistes de la Lame : « L5 Changer d'arme » et « L7 Le Flow annoncé ».
 *
 *   ① l'ordre : en Lame, « ⚔ Changer d'arme » dans les ordres de Vesper, juste avant la Garde ;
 *      contre-épreuves : pas en Sang ni en Garde, pas chez Korrah, pas sans autre arme ;
 *   ② par les vraies fenêtres : la liste s'ouvre (seule fenêtre de saisie active), l'arme tenue
 *      en tête et cochée, l'aide dit la Voie, l'ATQ et les arts ; annuler ne coûte rien ; OK :
 *      elle tient la dague (échangée avec l'inventaire), « ⚔ dague → Éclair » flotte, son tour
 *      n'est pas pris, l'ordre devient « ⚔ Arme changée », grisé ;
 *   ③ ses arts et sa Voie suivent : la ligne dit « dague → Éclair », son kit a les arts de la
 *      dague et plus ceux de l'épée ;
 *   ④ une fois par tour : après, non ; au tour suivant, oui ; pas après sa 1re action choisie ;
 *   ⑤ un vrai tour : l'art de la dague part, sans erreur ;
 *   ⑥ le flux monte : après un art de l'épée (posture Miroir), un art de la dague est « +1 flux » ;
 *      contre-épreuve : sans changer, un autre art de l'épée ne fait rien monter ;
 *   ⑦ le Flow s'annonce : rien à pleine vie, « ☯ Flow à 20 % » sous 40 %, « ☯ FLOW PRÊT » sous 20 %
 *      et « ☯ L'État de Flow est prêt » une seule fois, « ☯ Flow épuisé » ; la ligne tient ;
 *      contre-épreuves : en Sang rien, dans le Flow rien de plus, sans la compétence rien ;
 *   ⑧ aucune erreur dans la page.
 *
 *   node bancs/navigateur/la_lame_change_darme.js        (lance son propre serveur)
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
    console.log('LA LAME CHANGE D\'ARME, LE FLOW S\'ANNONCE');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        var prep = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6];
            var ves = $gameActors.actor(1), o = { appris: [] };
            // une épée en main, une dague et une lance dans le sac (celles qu'elle peut porter)
            function arme(t) { return $dataWeapons.filter(function (x) { return x && x.wtypeId === t && x.etypeId === 1 && ves.canEquip(x); })[0]; }
            var epee = arme(2), dague = arme(1), lance = arme(12);
            ves._equips[0].setObject(epee); ves.refresh();
            $gameParty.gainItem(dague, 1); $gameParty.gainItem(lance, 1);
            o.epee = epee.id; o.dague = dague.id; o.lance = lance.id; o.noms = [epee.name, dague.name, lance.name];
            // ses arts de l'épée et de la dague, et l'État de Flow (s'ils ne sont pas encore appris à ce niveau)
            [1281, 1282, 1283, 1284, 1285, 1286, 126].forEach(function (id) { if (!ves.isLearnedSkill(id)) { ves.learnSkill(id); o.appris.push(id); } });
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

        // ①-④ par les vraies fenêtres
        var r = await page.evaluate(function (prep) {
            var sc = SceneManager._scene, ves = $gameActors.actor(1), SV = StylesVesper, c = sc._actorCommandWindow, w = sc._fenetreArmeVesper, o = {};
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            var annonces = [];
            var _ann = CombatTactique.annoncer;
            CombatTactique.annoncer = function (b, t) { annonces.push(String(t)); return _ann.apply(this, arguments); };
            function base(x) { return x ? (x.baseItemId || x.id) : 0; }
            function sac(id) { return $gameParty.weapons().filter(function (x) { return base(x) === id; }).length; }
            function symboles() { return c._list.map(function (x) { return x.symbol + (x.enabled ? '' : '(gris)'); }); }
            function nomsOrdres() { return c._list.map(function (x) { return x.name; }); }
            function actives() { return sc._windowLayer.children.filter(function (x) { return x.active && x.isOpenAndActive && x.isOpenAndActive() && x.visible !== false; }).map(function (x) { return x.constructor.name; }); }
            // ① l'ordre
            o.ordres = symboles(); o.noms = nomsOrdres();
            ['saignee', 'garde'].forEach(function (s) { PacteDeSang.changerStyle(s); c.refresh(); o['ordres_' + s] = symboles(); });
            PacteDeSang.changerStyle('lame'); c.refresh();
            c.setup($gameActors.actor(2)); o.korrah = symboles(); c.setup(ves);
            var sacAvantTout = $gameParty.weapons().slice();
            sacAvantTout.forEach(function (x) { delete $gameParty._weapons[x.id]; }); c.refresh(); o.sansArme = symboles();
            sacAvantTout.forEach(function (x) { $gameParty._weapons[x.id] = 1; }); c.refresh();
            o.kitEpee = SV.kit();
            // ② la liste
            c.selectSymbol('armeVesper'); c.callOkHandler();
            o.ouverte = { active: w.active, visible: w.visible, ordresActifs: c.active, saisie: sc.isAnyInputWindowActive(), actives: actives() };
            o.lignes = w._list.map(function (x) { return (x.enabled ? '' : '✓') + base(x.ext); });
            w.select(w._list.map(function (x) { return base(x.ext); }).indexOf(prep.dague)); w.updateHelp();
            o.aide = sc._helpWindow._text;
            // annuler ne coûte rien
            w.callCancelHandler();
            o.annule = { arme: base(ves.equips()[0]), ordres: symboles(), actif: c.active };
            // OK
            c.selectSymbol('armeVesper'); c.callOkHandler();
            w.select(w._list.map(function (x) { return base(x.ext); }).indexOf(prep.dague));
            var sacAvant = { epee: sac(prep.epee), dague: sac(prep.dague) };
            w.callOkHandler();
            o.apres = {
                arme: base(ves.equips()[0]), sac: { epee: sac(prep.epee), dague: sac(prep.dague) }, sacAvant: sacAvant,
                acteur: BattleManager.actor() === ves, index: ves._actionInputIndex, actionVide: !BattleManager.inputtingAction().item(),
                ordres: symboles(), noms: nomsOrdres(), ordresActifs: c.active, fenetre: w.active || w.visible, annonces: annonces.slice()
            };
            // ③ ses arts et sa Voie suivent
            o.ligne = SV.ligneDuStyle(); o.kitDague = SV.kit();
            // ④ une fois par tour
            o.peutApres = SV.peutChanger();
            c.selectSymbol('armeVesper'); c.callOkHandler(); o.ouvreEncore = w.active;
            if (w.active) { w.callCancelHandler(); }
            c.activate();
            return o;
        }, prep);

        // ⑤ un vrai tour : l'art de la dague part
        var art = await page.evaluate(function () {
            var sc = SceneManager._scene, ves = $gameActors.actor(1);
            var id = StylesVesper.kit().filter(function (i) { return [1284, 1285, 1286].indexOf(i) >= 0; })[0];
            ves.setMp(ves.mmp); ves.setTp(100);
            var parti = [];
            var _app = Game_Action.prototype.apply;
            Game_Action.prototype.apply = function (t) { var w = ves.equips()[0]; if (this.subject() === ves && this.item()) { parti.push(this.item().id + '/' + (w.baseItemId || w.id)); } return _app.apply(this, arguments); };
            window.__parti = parti;
            var a = BattleManager.inputtingAction(); a.setSkill(id); a.setTarget(0);
            window.__tour = $gameTroop.turnCount();
            // comme un OK : la fenêtre des ordres se désactive d'abord (sinon le combat se fige, CLAUDE.md §7)
            sc._actorCommandWindow.deactivate(); sc.selectNextCommand();
            var garde = 0;
            while (BattleManager.actor() && garde++ < 10) { BattleManager.inputtingAction().setGuard(); sc._actorCommandWindow.deactivate(); sc.selectNextCommand(); }
            return id;
        });
        try {
            await page.waitForFunction(function () { return BattleManager._phase === 'input' && $gameTroop.turnCount() > window.__tour && BattleManager.actor() === $gameActors.actor(1); }, null, { timeout: 150000 });
        } catch (e) {
            console.log('   (état : ' + await page.evaluate(function () {
                var a = BattleManager.actor();
                return JSON.stringify({ phase: BattleManager._phase, tour: $gameTroop.turnCount(), avant: window.__tour, acteur: a ? a.name() : null, parti: window.__parti,
                    message: $gameMessage.isBusy(), troupe: $gameTroop._interpreter.isRunning(), log: SceneManager._scene._logWindow && SceneManager._scene._logWindow._methods.length,
                    sujet: BattleManager._subject ? BattleManager._subject.name() : null, saisie: SceneManager._scene.isAnyInputWindowActive(),
                    actives: SceneManager._scene._windowLayer.children.filter(function (x) { return x.active; }).map(function (x) { return x.constructor.name; }),
                    occupe: { bm: BattleManager.isBusy(), sprites: SceneManager._scene._spriteset.isBusy(), log: SceneManager._scene._logWindow.isBusy(), anim: SceneManager._scene._spriteset.isAnimationPlaying(), effet: SceneManager._scene._spriteset.isEffecting(), bouge: SceneManager._scene._spriteset.isAnyoneMoving() }, attente: SceneManager._scene._logWindow._waitMode, ph: BattleManager._phase, act: BattleManager._actionList && BattleManager._actionList.length, actions: $gameParty.members().map(function (m) { return m.name() + ':' + m._actions.length; }) });
            }) + ')');
            throw e;
        }
        var tour = await page.evaluate(function (prep) {
            var ves = $gameActors.actor(1);
            return { parti: window.__parti.slice(), peut: StylesVesper.peutChanger() };
        }, prep);

        // ⑥ ⑦ la logique (scène figée)
        var l = await page.evaluate(function (prep) {
            var sc = SceneManager._scene, ves = $gameActors.actor(1), SV = StylesVesper, M = LeMouvement, o = {};
            sc.update = function () { };
            BattleManager._phase = 'turn';
            var e = $gameTroop.members()[0];
            Math.random = function () { return 0.5; };
            var annonces = [];
            CombatTactique.annoncer = function (b, t) { annonces.push(String(t)); };
            function remettre() { ves._mvtVoie = ''; ves._mvtFlux = 0; ves._mvtDernier = 0; ves._mvtPense = false; ves._riposte = false; ves._reprise = 0; ves._touche = false; ves._lache = false; ves._ctAnnonces = []; }
            function jouer(id) {
                var a = new Game_Action(ves); a.setSkill(id); a.setTarget(e.index());
                ves._actions = [a]; ves.setMp(ves.mmp); ves.setTp(100);
                BattleManager._subject = ves; BattleManager.startAction();
                e.clearResult(); a.apply(e);
                BattleManager.endAction(); BattleManager._subject = null;
            }
            // ⑥ le flux monte en changeant d'arme
            // l'épée de nouveau en main (celle du sac), la dague dans le sac
            var dansLeSac = function (id) { return $gameParty.weapons().filter(function (x) { return (x.baseItemId || x.id) === id; })[0]; };
            ves._armeChangee = false;
            if (dansLeSac(prep.epee)) { ves.changeEquip(0, dansLeSac(prep.epee)); }
            ves._armeChangee = false; remettre();
            jouer(1281);
            o.posture = M.posture(ves); o.fluxAvant = M.flux(ves);
            o.sansChanger = (SV.prevision(1282) || {}).genre || 'rien';
            o.change = SV.changerArme((dansLeSac(prep.dague) || {}).id);
            var p = SV.prevision(1284);
            o.avecChanger = p ? p.genre + ' ' + p.etiquette : 'rien';
            jouer(1284); o.fluxApres = M.flux(ves); o.postureApres = M.posture(ves);
            // ⑦ le Flow s'annonce
            remettre(); ves._armeChangee = false;
            var w = sc._fenetreColere;
            function etat(pct) { ves.setHp(Math.max(1, Math.floor(ves.mhp * pct))); w.update(); return { flow: SV.flow(), ligne: w.texte(ves) }; }
            ves.setHp(ves.mhp); ves._flowDit = false;
            o.plein = etat(1);
            o.approche = etat(0.35);
            annonces.length = 0;
            ves.setHp(Math.floor(ves.mhp * 0.35)); ves.gainHp(-Math.floor(ves.mhp * 0.2)); w.update();   // un coup la fait passer sous 20 %
            o.pret = { flow: SV.flow(), ligne: w.texte(ves), annonces: annonces.slice() };
            ves.gainHp(-1); ves.gainHp(1); ves.gainHp(-2);
            o.pretUneFois = annonces.filter(function (t) { return /Flow est prêt/.test(t); }).length;
            // la ligne tient
            ves._colere = 70; w.refresh();
            var t = w.texte(ves);
            o.tient = { texte: t, police: w.contents.fontSize, mesure: Math.ceil(w.textWidth(t)), place: w.contentsWidth() - 8 };
            ves._colere = 0;
            // contre-épreuves
            PacteDeSang.changerStyle('saignee'); o.enSang = SV.flow(); PacteDeSang.changerStyle('lame');
            ves.addState(SV.etats.flow); o.dansLeFlow = SV.flow(); ves.removeState(SV.etats.flow);
            ves.addState(SV.etats.epuisement); o.epuise = SV.flow(); ves.removeState(SV.etats.epuisement);
            // (l'État de Flow vient d'un trait : sans la balise, il n'y a plus de technique du Flow)
            var meta = $dataSkills[126].meta; delete meta.FlowVesper; o.sansCompetence = SV.flow(); meta.FlowVesper = true;
            return o;
        }, prep);

        if (prep.appris.length) { console.log('   (appris pour le banc : ' + prep.appris.join(', ') + ')'); }
        console.log('\n① L\'ordre');
        var iA = r.ordres.indexOf('armeVesper'), iG = r.ordres.indexOf('guard');
        v('en Lame, « ⚔ Changer d\'arme » juste avant la Garde', iA >= 0 && iG === iA + 1 && r.noms[iA] === '⚔ Changer d\'arme', r.ordres.join(', '));
        v('contre-épreuve : pas en Sang', r.ordres_saignee.indexOf('armeVesper') < 0, r.ordres_saignee.join(', '));
        v('contre-épreuve : pas en Garde', r.ordres_garde.indexOf('armeVesper') < 0, r.ordres_garde.join(', '));
        v('contre-épreuve : pas chez Korrah', r.korrah.join().indexOf('armeVesper') < 0, r.korrah.join(', '));
        v('contre-épreuve : pas sans autre arme dans le sac', r.sansArme.join().indexOf('armeVesper') < 0, r.sansArme.join(', '));
        console.log('\n② Par les vraies fenêtres');
        v('la liste s\'ouvre, seule fenêtre de saisie active', r.ouverte.active && r.ouverte.visible && !r.ouverte.ordresActifs && r.ouverte.saisie && r.ouverte.actives.length === 1, JSON.stringify(r.ouverte));
        v('l\'arme tenue en tête, cochée ; la dague et la lance ensuite', r.lignes[0] === '✓' + prep.epee && r.lignes.indexOf(String(prep.dague)) > 0 && r.lignes.indexOf(String(prep.lance)) > 0, r.lignes.join(', ') + ' (' + prep.noms.join(', ') + ')');
        var aide = String(r.aide || '');
        v('l\'aide dit la Voie, l\'ATQ et ses arts', /la Voie Éclair/.test(aide) && /ATQ \d+/.test(aide) && /Arts : /.test(aide) && /ne coûte pas son tour/.test(aide), aide.replace(/\n/g, ' ⏎ '));
        v('annuler ne coûte rien : même arme, l\'ordre toujours là', r.annule.arme === prep.epee && r.annule.ordres.indexOf('armeVesper') >= 0 && r.annule.actif, JSON.stringify(r.annule));
        var a = r.apres;
        v('OK : elle tient la dague, échangée avec le sac', a.arme === prep.dague && a.sac.epee === a.sacAvant.epee + 1 && a.sac.dague === a.sacAvant.dague - 1, JSON.stringify({ arme: a.arme, avant: a.sacAvant, apres: a.sac }));
        v('« ⚔ dague → Éclair » flotte au-dessus d\'elle', a.annonces.indexOf('⚔ dague → Éclair') >= 0, a.annonces.join(' | '));
        v('son tour n\'est pas pris : c\'est encore elle, 1re action, rien de choisi', a.acteur && a.index === 0 && a.actionVide && a.ordresActifs && !a.fenetre, JSON.stringify({ acteur: a.acteur, index: a.index, vide: a.actionVide, actifs: a.ordresActifs }));
        var j = a.ordres.indexOf('armeVesper(gris)');
        v('l\'ordre devient « ⚔ Arme changée », grisé', j >= 0 && a.noms[j] === '⚔ Arme changée', a.noms.join(', '));
        console.log('\n③ Ses arts et sa Voie suivent');
        v('la ligne dit « dague → Éclair »', /⚔ Lame · dague → Éclair/.test(r.ligne), r.ligne);
        var dagueDans = [1284, 1285, 1286].filter(function (i) { return r.kitDague.indexOf(i) >= 0; }), epeeDans = [1281, 1282, 1283].filter(function (i) { return r.kitDague.indexOf(i) >= 0; });
        v('son kit : les arts de la dague, plus ceux de l\'épée', dagueDans.length === 3 && epeeDans.length === 0 && [1281, 1282, 1283].every(function (i) { return r.kitEpee.indexOf(i) >= 0; }), 'dague ' + dagueDans.join(',') + ' · épée ' + epeeDans.join(','));
        console.log('\n④ Une fois par tour');
        v('après : non, la liste ne s\'ouvre plus', !r.peutApres && !r.ouvreEncore);
        v('au tour suivant : oui', tour.peut === true);
        console.log('\n⑤ Un vrai tour');
        v('l\'art de la dague part, la dague en main', tour.parti.indexOf(art + '/' + prep.dague) >= 0, tour.parti.join(', '));
        console.log('\n⑥ Le flux monte');
        v('un art de l\'épée : posture Miroir', l.posture === 'miroir', l.posture + ', flux ' + l.fluxAvant);
        v('contre-épreuve : sans changer, un autre art de l\'épée ne fait rien monter', l.sansChanger === 'meme', l.sansChanger);
        v('la dague prise, son art est « +1 flux »', l.change === true && /^pas \+1 flux/.test(l.avecChanger), l.avecChanger);
        v('et le flux monte vraiment, posture Éclair', l.fluxApres === l.fluxAvant + 1 && l.postureApres === 'eclair', 'flux ' + l.fluxAvant + ' → ' + l.fluxApres + ', ' + l.postureApres);
        console.log('\n⑦ Le Flow s\'annonce');
        v('à pleine vie, rien', l.plein.flow === '' && !/Flow/.test(l.plein.ligne), l.plein.ligne);
        v('sous 40 % : « ☯ Flow à 20 % »', l.approche.flow === '☯ Flow à 20 %' && /☯ Flow à 20 %/.test(l.approche.ligne), l.approche.ligne);
        v('sous 20 % : « ☯ FLOW PRÊT », et ça flotte', l.pret.flow === '☯ FLOW PRÊT' && /☯ FLOW PRÊT/.test(l.pret.ligne) && l.pret.annonces.indexOf('☯ L\'État de Flow est prêt') >= 0, l.pret.ligne + ' | ' + l.pret.annonces.join(' | '));
        v('une seule fois, même si d\'autres coups tombent', l.pretUneFois === 1, l.pretUneFois + ' fois');
        v('la ligne tient', l.tient.mesure <= l.tient.place && l.tient.police >= 12, l.tient.mesure + ' / ' + l.tient.place + ' px, police ' + l.tient.police + ' — ' + l.tient.texte);
        v('épuisé : « ☯ Flow épuisé »', l.epuise === '☯ Flow épuisé', l.epuise);
        v('contre-épreuve : en Sang, rien', l.enSang === '', l.enSang);
        v('contre-épreuve : dans le Flow, rien de plus (la Colère dit déjà ☯ FLOW)', l.dansLeFlow === '', l.dansLeFlow);
        v('contre-épreuve : sans la compétence, rien', l.sansCompetence === '', l.sansCompetence);
        console.log('\n⑧ La page');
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
