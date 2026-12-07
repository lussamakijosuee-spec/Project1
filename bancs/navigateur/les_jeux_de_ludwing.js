/*
 * BANC NAVIGATEUR — LES JEUX DE LUDWING (LesJeuxDeLudwing v1.0, 2026-12-07)
 * ---------------------------------------------------------------------------
 * JOKO, sur les pistes de ludwing : « Oui tout » — le jeu d'ombres et le Pari.
 *
 *   ① les fiches : la Rune de Lien (1333, sa branche de l'âme, <Ames: 2>,
 *      apprise au niveau 1), l'état 🌑 Lié (283) ;
 *   ② le prix : 1 âme, grisée ; 2, elle part ; dans le Domaine, sans âme ;
 *   ③ un vrai combat (troupe 1, deux Murmures) : il lie le premier — ce tour-là
 *      rien ne change ; au tour suivant, à la saisie, « 🌑 Il imitera ludwing »
 *      au-dessus de lui et « 🌑 frappe » dans la liste de ludwing ; il joue juste
 *      après ludwing et frappe l'autre Murmure (la cible de ludwing) ; ludwing se
 *      garde : il se garde ; ludwing le frappe : il se frappe lui-même ; une âme
 *      par tour d'après ; au bout de 3 tours, l'ombre le lâche et il rejoue
 *      comme avant ;
 *   ④ contre-épreuve : la règle coupée, lié, il frappe un héros ;
 *   ⑤ le lien casse : plus d'âme ; ludwing ne joue pas (tombé) ;
 *   ⑥ un boss : 1 tour, et il n'imite que les coups (garde → il joue) ;
 *   ⑦ le Pari : l'ordre « 🎲 Parier » chez ludwing (pas chez Vesper), la fenêtre
 *      par les vraies fenêtres, la mise ← →, OK : payé, l'ordre grisé, son tour
 *      gardé ; les paris proposés (et « Personne ne tombe » seulement en danger,
 *      « il tombe » seulement sur un ennemi entier) ; un vrai tour où l'on vise
 *      ludwing : gagné, la mise ×2 ; perdu, et 🍀 la mise qui revient ;
 *   ⑧ aucune erreur dans la page.
 *
 *   Lance son propre petit serveur (ETT_URL pour en prendre un autre).
 *   node bancs/navigateur/les_jeux_de_ludwing.js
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
            $gameParty.members().forEach(function (a) { a.addParam(0, 9999999); a.recoverAll(); });
            BattleManager.setup(troupe || 1, true, true); SceneManager.push(Scene_Battle);
        }, troupe || 1);
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        await page.evaluate(function () {
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            window._journal = [];
            if (!window._journalPose) {
                window._journalPose = true;
                var _sa = BattleManager.startAction;
                BattleManager.startAction = function () {
                    var s = this._subject, a = s && s.currentAction();
                    var r = _sa.apply(this, arguments);
                    if (s && a && a.item()) {
                        window._journal.push({ tour: $gameTroop.turnCount(), qui: s.isActor() ? s.name() : 'E' + s.index(),
                            coup: a.item().id, garde: a.isGuard(), cibles: (this._allTargets || []).map(function (c) { return c.isActor() ? c.name() : 'E' + c.index(); }) });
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
    /** Un tour : ludwing fait « geste » (une fonction sur son action), les autres se gardent. */
    async function tour(geste) {
        await page.waitForFunction(function () { return BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        await page.evaluate(function (geste) {
            var S = SceneManager._scene, l = $gameActors.actor(3);
            $gameParty.members().forEach(function (a) { a.makeActions(); if (a.action(0)) { a.action(0).setGuard(); } });
            var act = l.action(0);
            if (act) {
                if (geste.skill) { act.setSkill(geste.skill); act.setTarget(geste.cible || 0); }
                else if (geste.attaque !== undefined) { act.setAttack(); act.setTarget(geste.attaque); }
                else { act.setGuard(); }
            }
            window._journal = [];
            S._partyCommandWindow.deactivate(); S._actorCommandWindow.deactivate(); S.endCommandSelection();
            BattleManager.startTurn();
        }, geste);
        await page.waitForFunction(function () { return BattleManager._phase === 'input' || !$gameParty.inBattle(); }, null, { timeout: 120000 });
        return await page.evaluate(function () { return window._journal.slice(); });
    }
    function apres(j, qui) { var i = j.findIndex(function (x) { return x.qui === 'ludwing'; }); return i >= 0 && j[i + 1] && j[i + 1].qui === qui; }
    function coupDe(j, qui) { return j.filter(function (x) { return x.qui === qui; })[0] || null; }

    try {
        await page.goto(BASE + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; ConfigManager.vitesseCombat = 3; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        console.log('LES JEUX DE LUDWING');
        console.log('\n① Les fiches');
        var d = await page.evaluate(function () {
            var s = $dataSkills[1333], st = $dataStates[283], c = $dataClasses[3];
            return { nom: s && s.name, type: s && s.stypeId, ames: s && s.meta.Ames, jeu: !!(s && s.meta.JeuDOmbres), portee: s && s.scope,
                     appris: c.learnings.filter(function (l) { return l.skillId === 1333; }).map(function (l) { return l.level; }),
                     etat: st && st.name, fin: st && st.removeAtBattleEnd };
        });
        v('la Rune de Lien : Le Jeu d\'Ombres (1333), branche de l\'âme (9), un ennemi, 2 âmes', d.nom === 'Rune de Lien : Le Jeu d\'Ombres' && d.type === 9 && d.portee === 1 && String(d.ames).trim() === '2' && d.jeu, JSON.stringify(d));
        v('apprise par ludwing au niveau 1', d.appris.length === 1 && d.appris[0] === 1);
        v('l\'état 🌑 Lié (283), retiré à la fin du combat', d.etat === '🌑 Lié' && d.fin);

        await ouvrir(1);
        console.log('\n② Le prix');
        var px = await page.evaluate(function () {
            var l = $gameActors.actor(3), s = $dataSkills[1333], o = {};
            o.appris = l.isLearnedSkill(1333);
            $gameVariables.setValue(15, 1); o.une = l.canUse(s);
            $gameVariables.setValue(15, 2); o.deux = l.canUse(s);
            $gameVariables.setValue(15, 0); l.addState(198); o.domaine = l.canUse(s); l.removeState(198);
            $gameVariables.setValue(15, 10);
            return o;
        });
        v('ludwing la connaît dans ce combat', px.appris);
        v('1 âme : grisée ; 2 : elle part', !px.une && px.deux, JSON.stringify(px));
        v('dans le Domaine, sans âme : elle part', px.domaine);

        console.log('\n③ Un vrai combat');
        var j1 = await tour({ skill: 1333, cible: 0 });
        var t1 = await page.evaluate(function () {
            var e0 = $gameTroop.members()[0];
            return { lie: LesJeuxDeLudwing.lie(e0), etat: e0.isStateAffected(283), ames: $gameVariables.value(15), tours: e0._ombre && e0._ombre.reste };
        });
        var e0t1 = coupDe(j1, 'E0');
        v('il lie le premier Murmure : 🌑 Lié, 3 tours, 2 âmes payées', t1.lie && t1.etat && t1.tours === 3 && t1.ames === 8, JSON.stringify(t1));
        v('ce tour-là, rien ne change : il joue son propre coup', !!e0t1 && !e0t1.garde && e0t1.cibles.every(function (c) { return c[0] !== 'E'; }), JSON.stringify(e0t1));
        await page.waitForFunction(function () {
            var s = SceneManager._scene._spriteset, e0 = $gameTroop.members()[0];
            return BattleManager._phase === 'input' && s._luSprites && s._luSprites.some(function (x) { return x._qui === e0 && x.visible; });
        }, null, { timeout: 30000 });
        var vu = await page.evaluate(function () {
            var S = SceneManager._scene, e0 = $gameTroop.members()[0], e1 = $gameTroop.members()[1], l = $gameActors.actor(3);
            var sp = S._spriteset._luSprites.filter(function (x) { return x._qui === e0 && x.visible; })[0];
            var g = function (id) { var x = LesJeuxDeLudwing.signes(l, $dataSkills[id])[0]; return x ? x.t : ''; };
            var w = S._skillWindow; w.setActor(l);
            return { texte: sp ? sp.texte : '', autre: LeMarqueSeLit.texte(e1), frappe: g(l.attackSkillId()), soin: g(8), signeListe: w.signeDe($dataSkills[l.attackSkillId()]),
                     aide: (LesJeuxDeLudwing.signes(l, $dataSkills[l.attackSkillId()])[0] || {}).aide, vesper: LesJeuxDeLudwing.signes($gameActors.actor(1), $dataSkills[1]).length };
        });
        v('à la saisie, au-dessus de lui : « 🌑 Il imitera ludwing »', vu.texte === '🌑 Il imitera ludwing', vu.texte);
        v('rien au-dessus de l\'autre Murmure', vu.autre === '');
        v('dans la liste de ludwing : « 🌑 frappe » sur un coup, « 🌑 rien » sur un soin', vu.frappe === '🌑 frappe' && vu.soin === '🌑 rien' && vu.signeListe === '🌑 frappe', vu.frappe + ' / ' + vu.soin + ' / ' + vu.signeListe);
        v('l\'aide le dit en clair', /frappera ta cible/.test(vu.aide || ''), vu.aide);
        v('contre-épreuve : rien chez Vesper', vu.vesper === 0);

        var j2 = await tour({ attaque: 1 });
        var e0t2 = coupDe(j2, 'E0'), a2 = await page.evaluate(function () { return $gameVariables.value(15); });
        v('tour 2 : il joue juste après ludwing', apres(j2, 'E0'), j2.map(function (x) { return x.qui; }).join(' → '));
        v('ludwing frappe l\'autre Murmure : il le frappe aussi', !!e0t2 && e0t2.cibles.length === 1 && e0t2.cibles[0] === 'E1' && !e0t2.garde, JSON.stringify(e0t2));
        v('le premier tour d\'imitation est payé par le lien (8 âmes)', a2 === 8, a2 + ' âmes');
        var j3 = await tour({});
        var e0t3 = coupDe(j3, 'E0'), a3 = await page.evaluate(function () { return $gameVariables.value(15); });
        v('tour 3 : ludwing se garde, il se garde', !!e0t3 && e0t3.garde && apres(j3, 'E0'), JSON.stringify(e0t3));
        v('une âme au début du tour (7)', a3 === 7, a3 + ' âmes');
        var j4 = await tour({ attaque: 0 });
        var e0t4 = coupDe(j4, 'E0');
        var t4 = await page.evaluate(function () { var e0 = $gameTroop.members()[0]; return { lie: LesJeuxDeLudwing.lie(e0), etat: e0.isStateAffected(283), ames: $gameVariables.value(15) }; });
        v('tour 4 : ludwing le frappe, il se frappe lui-même', !!e0t4 && e0t4.cibles[0] === 'E0', JSON.stringify(e0t4));
        v('au bout de 3 tours, l\'ombre le lâche (6 âmes, plus d\'état)', !t4.lie && !t4.etat && t4.ames === 6, JSON.stringify(t4));
        var j5 = await tour({ attaque: 1 });
        var e0t5 = coupDe(j5, 'E0');
        v('tour 5 : il rejoue comme avant (il vise un héros)', !!e0t5 && e0t5.cibles.every(function (c) { return c[0] !== 'E'; }), JSON.stringify(e0t5));

        console.log('\n④ Contre-épreuve : la règle coupée');
        await page.evaluate(function () { LesJeuxDeLudwing.lier($gameTroop.members()[0]); $gameTroop.members()[0]._ombre.depuis = $gameTroop.turnCount(); LesJeuxDeLudwing._eteint = true; });
        var j6 = await tour({ attaque: 1 });
        await page.evaluate(function () { LesJeuxDeLudwing._eteint = false; LesJeuxDeLudwing.casser($gameTroop.members()[0]); });
        var e0t6 = coupDe(j6, 'E0');
        v('lié mais la règle coupée : il frappe un héros, comme avant', !!e0t6 && e0t6.cibles.every(function (c) { return c[0] !== 'E'; }), JSON.stringify(e0t6));

        console.log('\n⑤ Le lien casse');
        await page.evaluate(function () { $gameVariables.setValue(15, 2); });
        await tour({ skill: 1333, cible: 0 });
        await tour({ attaque: 1 });                       // le tour payé par le lien
        var j8 = await tour({ attaque: 1 });              // plus d'âme : il casse au début du tour
        var c8 = await page.evaluate(function () { return { lie: LesJeuxDeLudwing.lie($gameTroop.members()[0]), ames: $gameVariables.value(15) }; });
        var e0t8 = coupDe(j8, 'E0');
        v('sans âme pour le tour d\'après, le lien casse et il frappe un héros', !c8.lie && !!e0t8 && e0t8.cibles.every(function (c) { return c[0] !== 'E'; }), JSON.stringify(c8) + ' ' + JSON.stringify(e0t8));
        await page.evaluate(function () { $gameVariables.setValue(15, 10); });
        await tour({ skill: 1333, cible: 0 });
        await page.evaluate(function () { var l = $gameActors.actor(3); l.addState(1); });
        var j9 = await tour({});
        var c9 = await page.evaluate(function () { var l = $gameActors.actor(3); var r = { lie: LesJeuxDeLudwing.lie($gameTroop.members()[0]) }; l.removeState(1); l.recoverAll(); return r; });
        var e0t9 = coupDe(j9, 'E0');
        v('ludwing tombé ne joue pas : le lien casse, il joue comme avant', !c9.lie && !!e0t9 && e0t9.cibles.every(function (c) { return c[0] !== 'E'; }), JSON.stringify(e0t9));

        console.log('\n⑥ Un boss');
        await page.evaluate(function () { var e = $gameTroop.members()[0]; window._noteAvant = e.enemy().note; e.enemy().note += '\n<Boss>'; LesJeuxDeLudwing.casser(e); });
        await tour({ skill: 1333, cible: 0 });
        var b1 = await page.evaluate(function () { var e = $gameTroop.members()[0]; return e._ombre ? e._ombre.reste : -1; });
        v('un boss : 1 tour', b1 === 1, String(b1));
        var j11 = await tour({});
        var e0t11 = coupDe(j11, 'E0');
        v('ludwing se garde : un boss n\'imite pas, il joue (un héros)', !!e0t11 && !e0t11.garde && e0t11.cibles.every(function (c) { return c[0] !== 'E'; }), JSON.stringify(e0t11));
        await tour({ skill: 1333, cible: 0 });
        var j13 = await tour({ attaque: 1 });
        var e0t13 = coupDe(j13, 'E0');
        v('ludwing frappe : le boss frappe l\'autre aussi', !!e0t13 && e0t13.cibles[0] === 'E1', JSON.stringify(e0t13));
        await page.evaluate(function () { $gameTroop.members()[0].enemy().note = window._noteAvant; LesJeuxDeLudwing.casser($gameTroop.members()[0]); });

        console.log('\n⑦ Le Pari');
        var p1 = await page.evaluate(function () {
            var S = SceneManager._scene, o = {}, l = $gameActors.actor(3), c = S._actorCommandWindow;
            $gameVariables.setValue(15, 10);
            o.pv = $gameParty.battleMembers().map(function (m) { return m.name() + ' ' + Math.round(m.hpRate() * 100) + '%' + (m.isAlive() ? '' : ' ✝'); });
            $gameParty.battleMembers().forEach(function (m) { m.recoverAll(); });
            BattleManager._actorIndex = 0; c.setup($gameActors.actor(1)); o.vesper = c.findSymbol('pariLudwing');
            BattleManager._actorIndex = 2; c.setup(l);
            var i = c.findSymbol('pariLudwing'), ig = c.findSymbol('guard');
            o.ordre = i >= 0 && c.isCommandEnabled(i); o.avantGarde = i >= 0 && i === ig - 1; o.nom = i >= 0 ? c.commandName(i) : '';
            S._partyCommandWindow.deactivate(); c.activate(); c.select(i);
            c.callOkHandler();
            var w = S._fenetrePari;
            o.ouverte = w.visible && w.active && !c.active && S.isAnyInputWindowActive();
            o.paris = LesJeuxDeLudwing.paris().map(function (p) { return p.k; });
            o.miseDebut = w._mise; w.cursorRight(); w.cursorRight(); o.mise = w._mise; w.cursorLeft(); o.miseMoins = w._mise;
            o.aide = S._helpWindow._text;
            w.select(0); w.callOkHandler();
            o.ames = $gameVariables.value(15);
            o.pari = LesJeuxDeLudwing.pari() && { k: LesJeuxDeLudwing.pari().k, mise: LesJeuxDeLudwing.pari().mise };
            var i2 = c.findSymbol('pariLudwing');
            o.apres = { nom: c.commandName(i2), grise: !c.isCommandEnabled(i2), actif: c.active && !w.active, acteur: BattleManager.actor() === l };
            return o;
        });
        v('« 🎲 Parier » dans les ordres de ludwing, juste avant la Garde', p1.ordre && p1.avantGarde && p1.nom === '🎲 Parier', p1.nom);
        v('contre-épreuve : pas chez Vesper', p1.vesper < 0);
        v('la fenêtre s\'ouvre, seule active', p1.ouverte);
        v('sans danger, deux paris : me viser, le plus entier tombe', JSON.stringify(p1.paris) === '["vise","tombe"]', JSON.stringify(p1.paris) + ' · avant : ' + p1.pv.join(', '));
        v('la mise : 3, → 5 (le maximum), ← 4', p1.miseDebut === 3 && p1.mise === 5 && p1.miseMoins === 4, [p1.miseDebut, p1.mise, p1.miseMoins].join(' / '));
        v('l\'aide dit la mise, le gain et que son tour est gardé', /◂ 4 ▸/.test(p1.aide) && /gagné \+8/.test(p1.aide) && /ne prend pas son tour/.test(p1.aide), p1.aide.replace(/\n/g, ' ⏎ '));
        v('OK : 4 âmes payées, le pari posé', p1.ames === 6 && p1.pari && p1.pari.k === 'vise' && p1.pari.mise === 4, JSON.stringify(p1.pari));
        v('l\'ordre dit le pari, grisé ; ses ordres reprennent, son tour est gardé', p1.apres.grise && /🎲 Me viser · 4/.test(p1.apres.nom) && p1.apres.actif && p1.apres.acteur, JSON.stringify(p1.apres));
        var danger = await page.evaluate(function () {
            var v = $gameActors.actor(1), avant = v.hp; v.setHp(Math.floor(v.mhp * 0.2));
            var r = LesJeuxDeLudwing.paris().map(function (p) { return p.k; });
            v.setHp(avant);
            $gameTroop.members().forEach(function (e) { e.setHp(Math.floor(e.mhp * 0.4)); });
            var r2 = LesJeuxDeLudwing.paris().map(function (p) { return p.k; });
            $gameTroop.members().forEach(function (e) { e.recoverAll(); });
            return { danger: r, entames: r2 };
        });
        v('un héros sous 35 % : « Personne ne tombe » s\'ajoute', danger.danger.indexOf('debout') >= 0, JSON.stringify(danger.danger));
        v('contre-épreuve : tous les ennemis sous 50 %, pas de pari « il tombe »', danger.entames.indexOf('tombe') < 0, JSON.stringify(danger.entames));
        // un vrai tour : ludwing le plus blessé, les Murmures visent le plus bas → ils le visent
        await page.evaluate(function () {
            $gameParty.members().forEach(function (a) { a.setHp(a.mhp); });
            var l = $gameActors.actor(3); l.setHp(Math.floor(l.mhp * 0.5));
        });
        var jp = await tour({});
        var gp = await page.evaluate(function () { return { ames: $gameVariables.value(15), regle: LesJeuxDeLudwing.pari().regle }; });
        var vise = jp.some(function (x) { return x.qui[0] === 'E' && x.cibles.length === 1 && x.cibles[0] === 'ludwing'; });
        v('un vrai tour : un ennemi le vise, le pari est gagné (6 + 8 = 14 âmes)', vise && gp.regle && gp.ames === 14, JSON.stringify(gp) + ' ' + JSON.stringify(jp.filter(function (x) { return x.qui[0] === 'E'; })));
        var perdu = await page.evaluate(function () {
            var J = LesJeuxDeLudwing, vrai = Math.random, o = {};
            $gameVariables.setValue(15, 10);
            $gameTroop._pari = { tour: $gameTroop.turnCount(), k: 'vise', mise: 3, offert: false, vise: false, mort: false, regle: false, vivants: [] };
            $gameVariables.setValue(15, 7);
            Math.random = function () { return 0.99; }; o.r1 = J.regler(false); o.a1 = $gameVariables.value(15);
            $gameTroop._pari = { tour: $gameTroop.turnCount(), k: 'vise', mise: 3, offert: false, vise: false, mort: false, regle: false, vivants: [] };
            Math.random = function () { return 0.01; }; o.r2 = J.regler(false); o.a2 = $gameVariables.value(15);
            Math.random = vrai;
            $gameTroop._pari = { tour: $gameTroop.turnCount(), k: 'debout', mise: 2, offert: false, vise: false, mort: true, regle: false, vivants: [] };
            Math.random = function () { return 0.99; }; o.r3 = J.regler(false);
            Math.random = vrai;
            return o;
        });
        v('perdu : la mise est partie', perdu.r1 === 'perdu' && perdu.a1 === 7, JSON.stringify(perdu));
        v('🍀 une fois sur quatre, la mise revient', perdu.r2 === 'rendu' && perdu.a2 === 10);
        v('« Personne ne tombe » : un héros tombé, perdu', perdu.r3 === 'perdu');

        console.log('\n⑧ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
        await quitter();
    } catch (e) {
        ko++; console.log('   ✗ ' + (e && e.stack || e));
    }
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles passent.');
    await nav.close(); serveur.close();
    process.exit(ko ? 1 : 0);
})();
