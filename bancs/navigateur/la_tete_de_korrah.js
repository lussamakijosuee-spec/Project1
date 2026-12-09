/*
 * BANC NAVIGATEUR — LA TÊTE DE KORRAH (Korrah.js v1.4, « Sa tête », 2026-12-07)
 * ---------------------------------------------------------------------------
 * JOKO : « Pour finir avec korrah 🥹 », puis « Oui a tout mais bras de fer avec
 * vesper juste » et « Oui duo et une interactions aussi ».
 *
 *   ① les fiches : Bras de fer (1334, Combo, Korrah + Vesper), Défi : Bras de fer
 *      (1335, sur un allié), apprises au niveau 1, la ligne de LesInteractions ;
 *   ② K-A sa jauge : 5 au début du combat ; ses états de 1 à 10 posés sur elle en
 *      combat (Méditation, Maladresse, Distraite, Normal, Éveil du Génie) ; pas
 *      hors combat ; la règle coupée, aucun ; les 15 % de K1 remplacés ;
 *   ③ ce qui la bouge : Focalisation (+3) dans un vrai tour, puis le retour vers
 *      5 ; un gros coup −2 (un petit, rien) ; un coup raté −1 (touché, rien) ;
 *      en Maladresse, un coup raté fait trembler la terre, un objet tombe
 *      (Normale : l'objet marche) ;
 *   ④ K-C elle tient : à 1 PV, une fois ; la règle coupée, elle tombe ; une
 *      gêne de l'esprit, un tour (Vesper : deux) ;
 *   ⑤ K-B le coup d'avance : l'ordre chez Korrah seule, grisé sous 6, par les
 *      vraies fenêtres ; payé, l'ordre grisé, son tour gardé ; « relève »,
 *      « devant » (seiryu prend le coup), « brise » (elle frappe et ôte ses
 *      bonus ; sans plan, rien) ; un plan pas servi est perdu ;
 *   ⑥ K-D le bras de fer : un vrai tour où Vesper et Korrah le lancent, l'élan
 *      brisé ; la Charge d'un boss rompue (et pas, au mauvais tirage) ; le défi :
 *      le sol craque, les deux s'échauffent, la colère de Vesper ; sur Aël, rien ;
 *   ⑦ sa ligne ; ⑧ aucune erreur dans la page.
 *
 *   Lance son propre petit serveur (ETT_URL pour en prendre un autre).
 *   node bancs/navigateur/la_tete_de_korrah.js
 */
var { chromium } = require('playwright');
var http = require('http'), fs = require('fs'), path = require('path');
var RACINE = path.resolve(__dirname, '..', '..');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.ttf': 'font/ttf', '.woff': 'font/woff', '.css': 'text/css' };
var serveur = http.createServer(function (req, res) {
    var f = path.join(RACINE, decodeURIComponent(req.url.split('?')[0]));
    if (f.indexOf(RACINE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
});

(async function () {
    var BASE = process.env.ETT_URL;
    if (!BASE) { await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); }); BASE = 'http://127.0.0.1:' + serveur.address().port; }
    var nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
    var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
    var err = [];
    page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
    var ok = 0, ko = 0;
    var v = function (t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } };
    setTimeout(function () { console.log('   ✗ le banc dépasse 35 minutes : arrêté'); process.exit(2); }, 2100000).unref();

    async function ouvrir(troupe) {
        await page.evaluate(function (troupe) {
            $gameParty.members().forEach(function (a) { a.recoverAll(); });
            BattleManager.setup(troupe || 1, true, true); SceneManager.push(Scene_Battle);
        }, troupe || 1);
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        await page.evaluate(function () {
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            // des héros solides (sauf ce qu'un contrôle règle lui-même) : personne ne tombe pendant le banc
            $gameParty.members().forEach(function (a) { if (!a._pvBanc) { a._pvBanc = true; a.addParam(0, 200000); } a.recoverAll(); });
            window._journal = [];
            if (!window._journalPose) {
                window._journalPose = true;
                var _sa = BattleManager.startAction;
                BattleManager.startAction = function () {
                    var s = this._subject, a = s && s.currentAction();
                    var r = _sa.apply(this, arguments);
                    if (s && a && a.item()) {
                        window._journal.push({ tour: $gameTroop.turnCount(), qui: s.isActor() ? s.name() : 'E' + s.index(), coup: a.item().id,
                            force: !!a._forcing, cibles: (this._allTargets || []).map(function (c) { return c.isActor() ? c.name() : 'E' + c.index(); }) });
                    }
                    return r;
                };
            }
        });
    }
    async function quitter() {
        await page.evaluate(function () { SceneManager.pop(); BattleManager._phase = 'quitte'; $gameMessage.clear(); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
    }
    /** Un tour joué : `prep` (le texte d'une fonction) règle les actions ; les autres se gardent. */
    async function tour(prep) {
        await page.waitForFunction(function () { return BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        await page.evaluate(function (prep) {
            var S = SceneManager._scene;
            $gameParty.members().forEach(function (a) { a.makeActions(); if (a.action(0)) { a.action(0).setGuard(); } });
            $gameTroop.members().forEach(function (e) { if (e.action(0)) { e.action(0).setGuard(); if (window.LeMarqueSeLit) { LeMarqueSeLit.decide(e); } } });
            (new Function(prep))();
            window._journal = [];
            S._partyCommandWindow.deactivate(); S._actorCommandWindow.deactivate(); S.endCommandSelection();
            BattleManager.startTurn();
        }, prep || '');
        await page.waitForFunction(function () { return BattleManager._phase === 'input' || !$gameParty.inBattle(); }, null, { timeout: 120000 });
        return await page.evaluate(function () { return window._journal.slice(); });
    }

    try {
        await page.goto(BASE + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; ConfigManager.vitesseCombat = 3; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        console.log('LA TÊTE DE KORRAH');
        console.log('\n① Les fiches');
        var d = await page.evaluate(function () {
            var b = $dataSkills[1334], f = $dataSkills[1335], C = $dataClasses;
            function appris(c, id) { return C[c].learnings.filter(function (l) { return l.skillId === id; }).map(function (l) { return l.level; }); }
            var ligne = window.Interactions && Interactions.table.filter(function (l) { return l.competence === 1335; })[0];
            return { b: b && [b.name, b.stypeId, b.scope, !!b.meta.BrasDeFer, String(b.meta['unison item actors'] || '').trim()],
                     f: f && [f.name, f.stypeId, f.scope, !!f.meta.BrasDeFerDefi],
                     aV: appris(1, 1334), aK: appris(2, 1334), aKd: appris(2, 1335),
                     ligne: ligne && [ligne.lanceur, ligne.cible, ligne.colere, ligne.dit.length, ligne.repond.length],
                     table: ligne && ligne.dit.concat(ligne.repond).some(function (x) { return /table casse/i.test(x); }) };
        });
        v('Bras de fer (1334) : Combo (25), un ennemi, Korrah + Vesper', d.b && d.b[0] === 'Bras de fer' && d.b[1] === 25 && d.b[2] === 1 && d.b[3] && d.b[4] === '1, 2', JSON.stringify(d.b));
        v('Défi : Bras de fer (1335) : Combo, un allié', d.f && d.f[0] === 'Défi : Bras de fer' && d.f[1] === 25 && d.f[2] === 7 && d.f[3], JSON.stringify(d.f));
        v('apprises au niveau 1 : le duo par les deux, le défi par Korrah', d.aV[0] === 1 && d.aK[0] === 1 && d.aKd[0] === 1);
        v('LesInteractions : Korrah → Défi → Vesper, colère +20, cinq répliques de chaque côté (JOKO : « imagine un dialogue »), aucune « table casse »', d.ligne && d.ligne[0] === 2 && d.ligne[1] === 1 && d.ligne[2] === 20 && d.ligne[3] === 5 && d.ligne[4] === 5 && !d.table, JSON.stringify(d.ligne));

        console.log('\n② K-A · Sa jauge');
        var hors = await page.evaluate(function () {
            var k = $gameActors.actor(2); $gameVariables.setValue(12, 2); k._passiveStatesRaw = undefined;
            return { e24: k.isStateAffected(24) };
        });
        await ouvrir(1);
        var j = await page.evaluate(function () {
            var k = $gameActors.actor(2), o = { depart: KorrahTete.conc() }, M = LeMouvement.tete;
            o.etats = [1, 2, 3, 4, 5, 6, 8, 9, 10].map(function (n) {
                KorrahTete.poser(n, '', true);
                return n + ':' + [25, 24, 23, 62, 22].filter(function (id) { return k.isStateAffected(id); }).join('/');
            });
            o.rate = M.rateDe(k, 0.15);
            KorrahTete._eteint = true; k._passiveStatesRaw = undefined;
            KorrahTete.poser(2, '', true); o.eteint = [25, 24, 23, 22].filter(function (id) { return k.isStateAffected(id); }).length; o.rateEteint = M.rateDe(k, 0.15);
            KorrahTete._eteint = false; k._passiveStatesRaw = undefined;
            KorrahTete.poser(5, '', true);
            return o;
        });
        v('5 au début du combat', j.depart === 5, String(j.depart));
        v('ses états suivent la jauge (1 Méditation · 2-3 Maladresse · 4-5 Distraite · 6-8 Normal · 9-10 Éveil)',
            JSON.stringify(j.etats) === JSON.stringify(['1:25', '2:24', '3:24', '4:23', '5:23', '6:62', '8:62', '9:22', '10:22']), JSON.stringify(j.etats));
        v('hors combat, à 2 : pas de Maladresse', !hors.e24);
        v('contre-épreuve : la règle coupée, aucun de ses états', j.eteint === 0);
        v('les 15 % de la tête en l\'air : remplacés (0) ; la règle coupée, 15 %', j.rate === 0 && j.rateEteint === 0.15, j.rate + ' / ' + j.rateEteint);
        // Méditation Profonde (JOKO, 2026-12-09, « comme tu veux ») : sa note, une action sur trois échoue — plus la restriction 4
        var med = await page.evaluate(function () {
            var k = $gameActors.actor(2), e = $gameTroop.members()[0], o = {}, dits = [], R = Math.random, _an = CombatTactique.annoncer;
            CombatTactique.annoncer = function (b, t) { dits.push(t); };
            KorrahTete.poser(1, '', true);
            o.etat = k.isStateAffected(25); o.restriction = $dataStates[25].restriction; o.agit = k.canMove() && k.canInput();
            var a = new Game_Action(k); a.setAttack();
            Math.random = function () { return 0.1; };
            o.rate = a.onPreDamageStateEffects(e, 500); var a2 = new Game_Action(k); a2.setAttack(); o.rate2 = a2.onPreDamageStateEffects(e, 500);
            var b = new Game_Action(k); b.setAttack();
            Math.random = function () { return 0.9; };
            o.passe = b.onPreDamageStateEffects(e, 500);
            KorrahTete.poser(5, '', true);
            var c = new Game_Action(k); c.setAttack();
            Math.random = function () { return 0.1; };
            o.normal = c.onPreDamageStateEffects(e, 500);
            Math.random = R; CombatTactique.annoncer = _an;
            o.dits = dits.filter(function (t) { return /tête ailleurs/.test(t); }).length;
            return o;
        });
        v('Méditation Profonde (à 1) : elle agit encore (restriction 0), comme le dit sa note', med.etat && med.restriction === 0 && med.agit, JSON.stringify(med));
        v('… une action sur trois échoue (le tirage sous 33 % : 0 dégât), « 🌀 La tête ailleurs… rien » au-dessus d\'elle à chaque échec', med.rate === 0 && med.rate2 === 0 && med.dits === 2);
        v('contre-épreuves : le tirage au-dessus, le coup part ; à 5 (Distraite), rien n\'échoue', med.passe === 500 && med.normal === 500);

        console.log('\n③ Ce qui la bouge');
        var jf = await tour("var k=$gameActors.actor(2); if(!k.isLearnedSkill(451)) k.learnSkill(451); k.action(0).setSkill(451); k.action(0).setTarget(k.index()); window._concVu=[]; var _p=KorrahTete.poser; KorrahTete._vu=[]; ");
        var c1 = await page.evaluate(function () { return KorrahTete.conc(); });
        v('Focalisation : 5 → 8, puis en fin de tour un cran vers 5 : 7', c1 === 7, 'après le tour : ' + c1 + ' · ' + JSON.stringify(jf.filter(function (x) { return x.qui === 'Korrah'; })));
        var coups = await page.evaluate(function () {
            var k = $gameActors.actor(2), e = $gameTroop.members()[0], o = {};
            BattleManager._phase = 'turn';
            KorrahTete.poser(7, '', true);
            var a = new Game_Action(e); a.setAttack(); k.clearResult();
            a.executeHpDamage(k, Math.floor(k.mhp * 0.1)); o.petit = KorrahTete.conc();
            a = new Game_Action(e); a.setAttack(); k.clearResult();
            a.executeHpDamage(k, Math.ceil(k.mhp * 0.2)); o.gros = KorrahTete.conc();
            k.recoverAll();
            KorrahTete.poser(7, '', true);
            var t = new Game_Action(k); t.setAttack(); t.itemHit = function () { return 1; }; t.itemEva = function () { return 0; };
            t.apply(e); o.touche = KorrahTete.conc();
            var r = new Game_Action(k); r.setAttack(); r.itemHit = function () { return 0; };
            r.apply(e); o.rate = KorrahTete.conc();
            r.apply($gameTroop.members()[1] || e); o.rateMemeAction = KorrahTete.conc();
            BattleManager._phase = 'input';
            return o;
        });
        v('un petit coup (10 %) : rien ; un gros (20 %) : −2', coups.petit === 7 && coups.gros === 5, JSON.stringify(coups));
        v('touché : rien ; raté : −1, une fois par action', coups.touche === 7 && coups.rate === 6 && coups.rateMemeAction === 6);
        // Maladresse : un coup raté fait trembler la terre
        var avantOnde = await page.evaluate(function () { return $gameTroop.aliveMembers().map(function (e) { return e.hp; }); });
        await tour("KorrahTete.poser(2,'',true); var k=$gameActors.actor(2); k.action(0).setAttack(); k.action(0).setTarget(0); window._ih=Game_Action.prototype.itemHit; Game_Action.prototype.itemHit=function(t){ return this.subject()===k ? 0 : window._ih.call(this,t); };");
        var onde = await page.evaluate(function () {
            Game_Action.prototype.itemHit = window._ih;
            var k = $gameActors.actor(2);
            return { hp: $gameTroop.aliveMembers().map(function (e) { return e.hp; }), attendu: Math.floor(k.atk * 0.1), conc: KorrahTete.conc() };
        });
        var perte = avantOnde.map(function (h, i) { return h - onde.hp[i]; });
        v('Maladresse : son coup raté fait trembler la terre (ATQ × 10 % à chaque ennemi)', perte.length > 0 && perte.every(function (p) { return p === onde.attendu; }), 'pertes ' + JSON.stringify(perte) + ' · attendu ' + onde.attendu);
        v('raté (2 → 1), puis un cran vers 5 : 2', onde.conc === 2, String(onde.conc));
        // l'objet qui tombe
        var obj = await page.evaluate(function () {
            var id = $dataItems.filter(function (x) { return x && x.damage && x.damage.type === 3 && x.scope === 7 && x.occasion !== 3; })[0];
            $gameParty.gainItem(id, 5);
            return id ? id.id : 0;
        });
        await tour("KorrahTete.poser(2,'',true); var k=$gameActors.actor(2); k.setHp(Math.floor(k.mhp/2)); window._pvK=k.hp; k.action(0).setItem(" + obj + "); k.action(0).setTarget(k.index()); window._hasard=Math.random; Math.random=function(){return 0.1;};");
        var tombe = await page.evaluate(function () { Math.random = window._hasard; var k = $gameActors.actor(2); return { avant: window._pvK, apres: k.hp }; });
        v('Maladresse : l\'objet lui glisse des mains (il ne soigne pas)', tombe.apres <= tombe.avant, JSON.stringify(tombe));
        await tour("KorrahTete.poser(7,'',true); var k=$gameActors.actor(2); k.setHp(Math.floor(k.mhp/2)); window._pvK=k.hp; k.action(0).setItem(" + obj + "); k.action(0).setTarget(k.index()); window._hasard=Math.random; Math.random=function(){return 0.1;};");
        var marche = await page.evaluate(function () { Math.random = window._hasard; var k = $gameActors.actor(2); return { avant: window._pvK, apres: k.hp }; });
        v('contre-épreuve : Normale, le même objet soigne', marche.apres > marche.avant, JSON.stringify(marche));

        console.log('\n④ K-C · Elle tient');
        var t4 = await page.evaluate(function () {
            var k = $gameActors.actor(2), v = $gameActors.actor(1), e = $gameTroop.members()[0], o = {};
            BattleManager._phase = 'turn';
            k._aTenu = false; k.setHp(100);
            var a = new Game_Action(e); a.setAttack(); k.clearResult(); a.executeHpDamage(k, 500); o.un = k.hp;
            a = new Game_Action(e); a.setAttack(); k.clearResult(); a.executeHpDamage(k, 500); o.deux = k.hp;
            k.revive(); k.recoverAll(); k._aTenu = false;
            KorrahTete._eteint = true; k.setHp(100);
            a = new Game_Action(e); a.setAttack(); k.clearResult(); a.executeHpDamage(k, 500); o.eteint = k.hp;
            KorrahTete._eteint = false; k.revive(); k.recoverAll(); k._aTenu = false;
            k.addState(8); o.kConfus = k._stateTurns[8]; k.removeState(8);
            v.addState(8); o.vConfus = v._stateTurns[8]; v.removeState(8);
            // tombée, seiryu s'éteignait avec elle : on le rend pour la suite
            var s = $gameActors.actor(6); s.revive(); s.recoverAll(); $gameParty._seiryuAbsence = null;
            BattleManager._phase = 'input';
            return o;
        });
        v('un coup qui la mettrait à terre : 1 PV', t4.un === 1, JSON.stringify(t4));
        v('une fois par combat : le suivant la met à terre', t4.deux === 0);
        v('contre-épreuve : la règle coupée, elle tombe', t4.eteint === 0);
        v('confuse : un tour ; Vesper, deux', t4.kConfus === 1 && t4.vConfus === 2);

        console.log('\n⑤ K-B · Le coup d\'avance');
        // l'ordre, par les vraies fenêtres
        var ordre = await page.evaluate(function () {
            var S = SceneManager._scene, k = $gameActors.actor(2), o = {};
            function ordres(id) {
                var a = $gameActors.actor(id); a.makeActions();
                S._actorCommandWindow.setup(a);
                return S._actorCommandWindow._list.filter(function (c) { return c.symbol === 'prevoirKorrah'; })[0] || null;
            }
            KorrahTete.poser(5, '', true); o.bas = ordres(2);
            KorrahTete.poser(7, '', true); o.haut = ordres(2);
            o.vesper = ordres(1);
            return { bas: o.bas && [o.bas.name, o.bas.enabled], haut: o.haut && [o.haut.name, o.haut.enabled], vesper: !!o.vesper };
        });
        v('« 🧠 Prévoir » chez Korrah, pas chez Vesper', !!ordre.haut && !ordre.vesper, JSON.stringify(ordre));
        v('à 5 : grisé, « · 🎯6 » ; à 7 : il part', ordre.bas && !ordre.bas[1] && /🎯6/.test(ordre.bas[0]) && ordre.haut[1]);
        var choix = await page.evaluate(function () {
            var S = SceneManager._scene, k = $gameActors.actor(2), c = S._actorCommandWindow;
            $gameParty.members().forEach(function (a) { a.makeActions(); });
            BattleManager._actorIndex = $gameParty.members().indexOf(k);
            c.setup(k); c.activate();
            c.selectSymbol('prevoirKorrah'); c.processOk();
            var w = S._fenetrePrevoir, o = { ouverte: w.active && w.visible, plans: KorrahTete.plans().map(function (p) { return p.k; }) };
            o.actives = S.children.concat(S._windowLayer ? S._windowLayer.children : []).filter(function (x) { return x instanceof Window_Selectable && x.active && x.isOpen(); }).length;
            w.select(KorrahTete.plans().map(function (p) { return p.k; }).indexOf('soin')); w.processOk();
            var p = KorrahTete.plan();
            o.plan = p && [p.k, p.tour - $gameTroop.turnCount()];
            o.conc = KorrahTete.conc();
            var n = c._list.filter(function (x) { return x.symbol === 'prevoirKorrah'; })[0];
            o.ordre = n && [n.name, n.enabled];
            o.saTour = BattleManager.actor() === k && c.active;
            return o;
        });
        v('la fenêtre s\'ouvre, seule active ; trois plans', choix.ouverte && choix.actives === 1 && choix.plans.join() === 'devant,brise,soin', JSON.stringify(choix));
        v('OK : « relève » pour le tour qui vient, payé 2 (7 → 5)', choix.plan && choix.plan[0] === 'soin' && choix.plan[1] === 1 && choix.conc === 5);
        v('l\'ordre devient « 🧠 relève », grisé ; son tour reste à jouer', choix.ordre && /relève/.test(choix.ordre[0]) && !choix.ordre[1] && choix.saTour, JSON.stringify(choix.ordre));
        await tour("var a=$gameActors.actor(4); a.setHp(Math.floor(a.mhp*0.2)); window._pvA=a.hp;");
        var rel = await page.evaluate(function () { var a = $gameActors.actor(4), p = KorrahTete.plan(); return { avant: window._pvA, apres: a.hp, gain: Math.floor(a.mhp * 0.25), fait: p && p.fait }; });
        v('un vrai tour : Aël sous 30 %, elle la relève (+25 % de ses PV)', rel.fait && rel.apres >= rel.avant + rel.gain - 1, JSON.stringify(rel));
        // devant
        await page.evaluate(function () { KorrahTete.poser(8, '', true); var a = $gameActors.actor(4); a.recoverAll(); a.setHp(Math.floor(a.mhp * 0.5)); KorrahTete.prevoir('devant'); });
        var pd = await page.evaluate(function () { var p = KorrahTete.plan(); return p && [p.k, p.protege && p.protege.name(), p.protecteur && p.protecteur.name()]; });
        await tour("var e=$gameTroop.members()[0]; var a=$gameActors.actor(4); e.action(0).setAttack(); e.action(0).setTarget(a.index()); if(window.LeMarqueSeLit) LeMarqueSeLit.decide(e); window._pv=[a.hp,$gameActors.actor(6).hp]; window._ih=Game_Action.prototype.itemHit; window._ie=Game_Action.prototype.itemEva; Game_Action.prototype.itemHit=function(t){ return this.subject()===e ? 1 : window._ih.call(this,t); }; Game_Action.prototype.itemEva=function(t){ return this.subject()===e ? 0 : window._ie.call(this,t); };");
        var dv = await page.evaluate(function () { Game_Action.prototype.itemHit = window._ih; Game_Action.prototype.itemEva = window._ie; var p = KorrahTete.plan(); return { fait: p && p.fait, ael: [window._pv[0], $gameActors.actor(4).hp], seiryu: [window._pv[1], $gameActors.actor(6).hp] }; });
        v('« devant » : le plus blessé (Aël), seiryu s\'interpose', pd && pd[0] === 'devant' && pd[1] === 'Aël' && pd[2] === 'seiryu', JSON.stringify(pd));
        v('un vrai tour : l\'ennemi vise Aël, seiryu prend le coup', dv.fait && dv.ael[1] === dv.ael[0] && dv.seiryu[1] < dv.seiryu[0], JSON.stringify(dv));
        // brise
        await page.evaluate(function () { KorrahTete.poser(8, '', true); KorrahTete.prevoir('brise'); });
        // son coup touche (les Murmures esquivent jusqu'au premier coup : le mirage)
        var jb = await tour("var e=$gameTroop.members()[0]; e.addBuff(3,5); e.action(0).setGuard(); if(window.LeMarqueSeLit) LeMarqueSeLit.decide(e); var QUI=$gameActors.actor(2); window._ih=Game_Action.prototype.itemHit; window._ie=Game_Action.prototype.itemEva; Game_Action.prototype.itemHit=function(t){ return this.subject()===QUI ? 1 : window._ih.call(this,t); }; Game_Action.prototype.itemEva=function(t){ return this.subject()===QUI ? 0 : window._ie.call(this,t); };");
        var br = await page.evaluate(function () { Game_Action.prototype.itemHit = window._ih; Game_Action.prototype.itemEva = window._ie; var p = KorrahTete.plan(), e = $gameTroop.members()[0]; return { fait: p && p.fait, buff: e._buffs[3] }; });
        var forcee = jb.filter(function (x) { return x.qui === 'Korrah' && x.force; });
        v('« brise » : l\'ennemi se garde, elle le frappe aussitôt (sans perdre son tour)', br.fait && forcee.length === 1 && forcee[0].cibles[0] === 'E0' && jb.filter(function (x) { return x.qui === 'Korrah'; }).length === 2, JSON.stringify(jb.filter(function (x) { return x.qui === 'Korrah' || x.qui === 'E0'; })));
        v('et lui ôte ses bonus', br.buff === 0, String(br.buff));
        var jsans = await tour("var e=$gameTroop.members()[0]; e.addBuff(3,5); e.action(0).setGuard(); if(window.LeMarqueSeLit) LeMarqueSeLit.decide(e);");
        var sans = await page.evaluate(function () { return $gameTroop.members()[0]._buffs[3]; });
        v('contre-épreuve : sans plan, elle ne frappe pas, il garde ses bonus', jsans.filter(function (x) { return x.qui === 'Korrah'; }).length === 1 && sans > 0, String(sans));
        await page.evaluate(function () { KorrahTete.poser(8, '', true); KorrahTete.prevoir('devant'); });
        await tour('');
        var perdu = await page.evaluate(function () { var p = KorrahTete.plan(); return p && [p.fini, p.fait]; });
        v('un plan qui n\'a pas servi est perdu à la fin du tour', perdu && perdu[0] && !perdu[1], JSON.stringify(perdu));

        console.log('\n⑥ K-D · Le bras de fer');
        var jbf = await tour("var e=$gameTroop.members()[0]; e.addState(261); e.action(0).setGuard(); if(window.LeMarqueSeLit) LeMarqueSeLit.decide(e); var v=$gameActors.actor(1); v.gainTp(100); $gameActors.actor(2).gainTp(100); window._peut=v.canUse($dataSkills[1334]); v.action(0).setSkill(1334); v.action(0).setTarget(0); var QUI=v; window._ih=Game_Action.prototype.itemHit; window._ie=Game_Action.prototype.itemEva; Game_Action.prototype.itemHit=function(t){ return this.subject()===QUI ? 1 : window._ih.call(this,t); }; Game_Action.prototype.itemEva=function(t){ return this.subject()===QUI ? 0 : window._ie.call(this,t); };");
        var bf = await page.evaluate(function () { Game_Action.prototype.itemHit = window._ih; Game_Action.prototype.itemEva = window._ie; return { peut: window._peut, elan: $gameTroop.members()[0].isStateAffected(261) }; });
        var parti = jbf.filter(function (x) { return x.coup === 1334; });
        v('un vrai tour : Vesper et Korrah le lancent (le duo)', bf.peut && parti.length === 1, JSON.stringify(jbf.filter(function (x) { return x.qui !== 'E0' && x.qui !== 'E1'; })));
        v('l\'élan est brisé', !bf.elan);
        var ch = await page.evaluate(function () {
            var e = $gameTroop.members()[0], o = {}, h = Math.random;
            o.chance = KorrahTete.chanceBrasDeFer(e);
            e.removeState(261);
            function essai(x) {
                e.removeState(218); e.clearResult(); e.addState(207);   // MV refuse de reposer un état retiré sans résultat vidé
                var a = new Game_Action($gameActors.actor(1)); a.setSkill(1334);
                Math.random = function () { return x; };
                a.itemHit = function () { return 1; }; a.itemEva = function () { return 0; };
                BattleManager._phase = 'turn';
                try { a.apply(e); } finally { Math.random = h; }
                BattleManager._phase = 'input';
                return e.isStateAffected(207);
            }
            o.gagne = !essai(0.01);
            o.perd = essai(0.99);
            e.removeState(207); e.removeState(218);
            return o;
        });
        v('la Charge d\'un boss : une chance entre 20 et 90 %', ch.chance >= 0.2 && ch.chance <= 0.9, String(ch.chance));
        v('gagné : la Charge rompue ; perdu : elle tient', ch.gagne && ch.perd, JSON.stringify(ch));
        var df = await page.evaluate(function () {
            var k = $gameActors.actor(2), v = $gameActors.actor(1), a = $gameActors.actor(4), o = {};
            [k, v, a].forEach(function (x) { x.removeBuff(2); x.setTp(0); });
            v._colere = 0; var col0 = window.StylesVesper && StylesVesper.colere ? StylesVesper.colere(v) : null;
            BattleManager._phase = 'turn';
            var act = new Game_Action(k); act.setSkill(1335); act.apply(v);
            o.buffs = [k._buffs[2], v._buffs[2]]; o.pt = [k.tp, v.tp];
            o.colere = window.StylesVesper && StylesVesper.colere ? [col0, StylesVesper.colere(v)] : null;
            [k, v].forEach(function (x) { x.removeBuff(2); x.setTp(0); });
            act = new Game_Action(k); act.setSkill(1335); act.apply(a);
            o.aelBuff = [k._buffs[2], a._buffs[2]];
            BattleManager._phase = 'input';
            return o;
        });
        v('le défi : les deux s\'échauffent (ATQ +1 cran)', df.buffs[0] === 1 && df.buffs[1] === 1, JSON.stringify(df));
        v('la gagnante prend 20 PT', (df.pt[0] >= 20) !== (df.pt[1] >= 20));
        v('contre-épreuve : défier Aël ne fait rien', df.aelBuff[0] === 0 && df.aelBuff[1] === 0);

        console.log('\n⑦ Sa ligne');
        var li = await page.evaluate(function () {
            var o = {};
            var k = $gameActors.actor(2); k.removeState(258);
            KorrahTete.poser(7, '', true); o.normal = FroidConfie.ligneKorrah();
            KorrahTete.poser(2, '', true); o.mal = FroidConfie.ligneKorrah();
            KorrahTete.poser(9, '', true); KorrahTete.prevoir('soin'); o.plan = FroidConfie.ligneKorrah();
            return o;
        });
        v('Normale : « 🎯 7 », sans nom d\'état', /🎯 7/.test(li.normal) && !/Normal|sûr/.test(li.normal), li.normal);
        v('2 : « 🎯 2 · Maladresse »', /🎯 2 · Maladresse/.test(li.mal), li.mal);
        v('un plan : payé (9 → 7), « 🧠 relève »', /🎯 7/.test(li.plan) && /🧠 relève/.test(li.plan), li.plan);

        await quitter();
        console.log('\n⑧ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
    }
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles');
    await nav.close();
    serveur.close();
    process.exit(ko ? 1 : 0);
})();
