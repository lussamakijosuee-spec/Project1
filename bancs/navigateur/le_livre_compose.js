/**
 * LE LIVRE QU'ELLE COMPOSE — LaBibliothequeDAel v3.0 (JOKO, 2026-12-07 : « Oui tout »).
 *
 *   ① le mot de chaque petite Parole : Rayon Stellaire → Lumière, Souffle → Vent,
 *      Guérir → Soigne, Mur de Boucliers → Garde, « Pars. » → Ordonne,
 *      « Qu'il pleuve. » → ☁ Eau, Siphon Fébrile → Mana ;
 *   ② ce que disent les mots : l'accord (3 mêmes), la force pour elle (×1,15 par
 *      mot, ×1,5 à l'accord), pour eux (Mana ×1,1 chacun, l'accord ×2), la phrase ;
 *   ③ un vrai combat : trois petites Paroles écrivent « Vent · ☁ Eau · Soigne »,
 *      la ligne du livre les montre ;
 *   ④ la lecture par les vraies fenêtres : l'ultime ouvre « Pour eux / Pour elle »
 *      (seule fenêtre active, l'aide dit les mots) ; Pour eux : l'équipe reprend
 *      10 % de ses PV, Vent et Eau font réagir (Dispersion), le livre se vide ;
 *   ⑤ Ordonne : un mot, il joue en dernier ; l'accord, il perd son action ;
 *      contre-épreuve : un boss joue en dernier, il ne perd rien ;
 *   ⑥ Garde : le prochain coup encaissé à moitié, une fois ;
 *   ⑦ Pour elle : ×1,45 (trois mots), ×1,5 à l'accord ; un mot reste dans le livre ;
 *      annuler la cible revient au choix ;
 *   ⑧ le Miracle (interrupteur 27) : la composition reste, une technique de sa
 *      liste, et lancée elle porte ses mots ; sans lui, rien ne reste ;
 *   ⑨ contre-épreuve : sans mots (une vieille partie), l'ultime part sans choix ;
 *   ⑩ aucune erreur dans la page.
 *
 *   Lance son propre petit serveur (ETT_URL pour en prendre un autre).
 *   node bancs/navigateur/le_livre_compose.js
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
            window._journal = []; window._annonces = []; window._aelFin = [];
            if (!window._espions) {
                window._espions = true;
                var _sa = BattleManager.startAction;
                BattleManager.startAction = function () {
                    var s = this._subject, a = s && s.currentAction();
                    var r = _sa.apply(this, arguments);
                    if (s && a && a.item()) {
                        window._journal.push({ tour: $gameTroop.turnCount(), qui: s.isActor() ? s.name() : 'E' + s.index(), coup: a.item().id, garde: a.isGuard(),
                            mode: a._compoAel ? a._compoAel.mode : '', mots: a._compoAel ? a._compoAel.mots.length : 0, els: a._elementsDuLivre ? a._elementsDuLivre.slice() : null });
                    }
                    return r;
                };
                var _fin = BattleManager.endAction;
                BattleManager.endAction = function () {
                    var s = this._subject, ael = s && s.isActor() && s.actorId() === 4 && this._action && this._action._compoAel;
                    var avant = ael ? $gameParty.battleMembers().map(function (b) { return b.hp; }) : null;
                    var r = _fin.apply(this, arguments);
                    if (ael) { window._aelFin.push({ avant: avant, apres: $gameParty.battleMembers().map(function (b) { return b.hp; }), mhp: $gameParty.battleMembers().map(function (b) { return b.mhp; }),
                                                     garde: $gameParty.battleMembers().map(function (b) { return b._gardeAel || 0; }) }); }
                    return r;
                };
                var _an = CombatTactique.annoncer;
                CombatTactique.annoncer = function (b, t) { window._annonces.push(String(t)); return _an.apply(this, arguments); };
            }
        });
    }
    async function quitter() {
        await page.evaluate(function () { SceneManager.pop(); BattleManager._phase = 'quitte'; $gameMessage.clear(); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
    }
    /** Un tour : Aël fait « g » (skill, cible, mode), les autres se gardent. */
    async function tour(g) {
        await page.waitForFunction(function () { return BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        await page.evaluate(function (g) {
            var S = SceneManager._scene, a = $gameActors.actor(4);
            $gameParty.members().forEach(function (m) { m.makeActions(); if (m.action(0)) { m.action(0).setGuard(); } m.setMp(m.mmp); });
            var act = a.action(0);
            if (act && g && g.skill) { act.setSkill(g.skill); act.setTarget(g.cible || 0); act._lectureMode = g.mode || null; }
            window._journal = []; window._annonces = []; window._aelFin = [];
            S._partyCommandWindow.deactivate(); S._actorCommandWindow.deactivate(); S.endCommandSelection();
            BattleManager.startTurn();
        }, g || {});
        await attendre();
        return await page.evaluate(function () { return window._journal.slice(); });
    }
    /** Attend la saisie ; sinon dit où le combat s'est arrêté. */
    async function attendre() {
        try {
            await page.waitForFunction(function () { return BattleManager._phase === 'input' || !$gameParty.inBattle(); }, null, { timeout: 120000 });
        } catch (e) {
            console.log('   (état : ' + await page.evaluate(function () {
                var S = SceneManager._scene, a = BattleManager.actor();
                return JSON.stringify({ phase: BattleManager._phase, tour: $gameTroop.turnCount(), acteur: a ? a.name() : null, sujet: BattleManager._subject ? BattleManager._subject.name() : null,
                    message: $gameMessage.isBusy(), troupe: $gameTroop._interpreter.isRunning(), saisie: S.isAnyInputWindowActive && S.isAnyInputWindowActive(),
                    actives: S._windowLayer.children.filter(function (x) { return x instanceof Window_Selectable && x.active && x.isOpen(); }).map(function (x) { return x.constructor.name; }),
                    occupe: { bm: BattleManager.isBusy(), log: S._logWindow.isBusy(), anim: S._spriteset.isAnimationPlaying(), effet: S._spriteset.isEffecting(), bouge: S._spriteset.isAnyoneMoving() },
                    attente: S._logWindow._waitMode, journal: window._journal });
            }) + ')');
            console.log('   (erreurs : ' + err.slice(0, 5).join(' | ') + ')');
            throw e;
        }
    }
    /** Le livre d'Aël, posé en mémoire. */
    async function livre(mots) {
        await page.evaluate(function (mots) {
            var a = $gameActors.actor(4);
            a._motsAel = mots.map(function (k) { return k[0] === 'e' ? { k: 'el', el: Number(k.slice(2)) } : { k: k }; });
            a._livreAel = mots.length;
        }, mots);
    }
    var etat = function () { return page.evaluate(function () { var a = $gameActors.actor(4); return { mots: BibliothequeAel.mots(), pages: BibliothequeAel.pages(), ligne: BibliothequeAel.ligne() }; }); };
    function de(j, qui) { return j.filter(function (x) { return x.qui === qui; })[0] || null; }

    try {
        await page.goto(BASE + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; ConfigManager.vitesseCombat = 3; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        console.log('LE LIVRE QU\'ELLE COMPOSE');
        console.log('\n① Le mot de chaque petite Parole');
        var m = await page.evaluate(function () {
            var B = BibliothequeAel, o = {};
            [[166, 'Lumière'], [1196, 'Vent'], [8, 'Soigne'], [1332, 'Garde'], [102, 'Ordonne'], [474, '☁ Eau'], [103, 'Mana'], [1240, 'Ordonne'], [167, 'Soigne']].forEach(function (p) { o[$dataSkills[p[0]].name] = [B.motDe(p[0]), p[1]]; });
            return o;
        });
        Object.keys(m).forEach(function (n) { v(n + ' → « ' + m[n][1] + ' »', m[n][0] === m[n][1], m[n][0]); });

        console.log('\n② Ce que disent les mots');
        var u = await page.evaluate(function () {
            var B = BibliothequeAel, M = function (l) { return l.map(function (k) { return k[0] === 'e' ? { k: 'el', el: Number(k.slice(2)) } : { k: k }; }); };
            return {
                accord: B.lireMots(M(['el14', 'el14', 'el14'])).accord, pasAccord: B.lireMots(M(['el14', 'el10', 'el14'])).accord,
                elle3: B.force({ mots: M(['soigne', 'garde', 'mana']), mode: 'elle' }), elleAccord: B.force({ mots: M(['mana', 'mana', 'mana']), mode: 'elle' }),
                euxMana2: B.force({ mots: M(['mana', 'mana', 'soigne']), mode: 'eux' }), euxAccordMana: B.force({ mots: M(['mana', 'mana', 'mana']), mode: 'eux' }),
                euxAccordEl: B.force({ mots: M(['el10', 'el10', 'el10']), mode: 'eux' }), euxSoin: B.force({ mots: M(['soigne', 'soigne', 'garde']), mode: 'eux' }),
                dEux: B.decrire(M(['el10', 'el9', 'soigne']), 'eux'), dElle: B.decrire(M(['el10', 'el10', 'soigne']), 'elle'),
                dOrd: B.decrire(M(['ordonne', 'ordonne', 'ordonne']), 'eux'), dGarde: B.decrire(M(['garde', 'soigne', 'soigne']), 'eux')
            };
        });
        v('trois mêmes mots : l\'accord ; deux sur trois : pas d\'accord', u.accord === 'el14' && u.pasAccord === '', u.accord + ' / « ' + u.pasAccord + ' »');
        v('pour elle : ×1,45 avec trois mots, ×1,5 à l\'accord', Math.abs(u.elle3 - 1.45) < 1e-9 && Math.abs(u.elleAccord - 1.5) < 1e-9, u.elle3 + ' / ' + u.elleAccord);
        v('pour eux : deux Mana ×1,2, l\'accord de Mana ×1,6, l\'accord d\'un élément ×1,3, Soigne ne touche pas au coup',
            Math.abs(u.euxMana2 - 1.2) < 1e-9 && Math.abs(u.euxAccordMana - 1.6) < 1e-9 && Math.abs(u.euxAccordEl - 1.3) < 1e-9 && u.euxSoin === 1,
            [u.euxMana2, u.euxAccordMana, u.euxAccordEl, u.euxSoin].join(' / '));
        v('la phrase dit ce qui arrivera', /Vent \+ Eau/.test(u.dEux) && /\+10 % PV/.test(u.dEux) && /Pour elle : ×1,45/.test(u.dElle) && /garde « Vent »/.test(u.dElle) &&
            /perdent leur action/.test(u.dOrd) && /1 coup\(s\) à moitié/.test(u.dGarde) && /\+40 % PV/.test(u.dGarde) === false && /\+20 % PV/.test(u.dGarde),
            u.dEux + ' | ' + u.dElle + ' | ' + u.dOrd + ' | ' + u.dGarde);

        await ouvrir(1);
        console.log('\n③ Trois petites Paroles écrivent trois mots');
        await page.evaluate(function () { var a = $gameActors.actor(4); a._livreAel = 0; a._motsAel = []; });
        await tour({ skill: 1196, cible: 0 });
        var p1 = await etat();
        await tour({ skill: 474, cible: 0 });
        var p2 = await etat();
        await tour({ skill: 8, cible: 0 });
        var p3 = await etat();
        v('Souffle : « Vent »', p1.mots.join('·') === 'Vent' && p1.pages === 1, JSON.stringify(p1.mots));
        v('« Qu\'il pleuve. » : « ☁ Eau »', p2.mots.join('·') === 'Vent·☁ Eau' && p2.pages === 2, JSON.stringify(p2.mots));
        v('Guérir : « Soigne », le livre est plein', p3.mots.join('·') === 'Vent·☁ Eau·Soigne' && p3.pages === 3, JSON.stringify(p3.mots));
        v('la ligne du livre les montre', /Vent · ☁ Eau · Soigne/.test(p3.ligne), p3.ligne);

        console.log('\n④ La lecture, par les vraies fenêtres : pour eux');
        var f = await page.evaluate(function () {
            var S = SceneManager._scene, a = $gameActors.actor(4), o = {};
            $gameParty.members().forEach(function (m) { m.setMp(m.mmp); });
            var garde = 0;
            while (BattleManager.actor() && BattleManager.actor() !== a && garde++ < 10) { BattleManager.inputtingAction().setGuard(); S._actorCommandWindow.deactivate(); S.selectNextCommand(); }
            o.qui = BattleManager.actor() && BattleManager.actor().name();
            S._actorCommandWindow.deactivate();
            var w = S._skillWindow; w.setActor(a); w.setStypeId(3); w.refresh(); w.show(); w.activate();
            var i = w._data.indexOf($dataSkills[457]); w.select(i); o.index = i;
            S.onSkillOk();
            var c = S._fenetreChoixLecture;
            o.choix = c.active && c.visible; o.liste = w.active;
            o.actives = S._windowLayer.children.filter(function (x) { return x instanceof Window_Selectable && x.active && x.isOpen(); }).map(function (x) { return x.constructor.name; });
            o.aide = S._helpWindow._text;
            c.select(0); c.processOk();
            o.apres = { choix: c.active, mode: (BattleManager.inputtingAction() || {})._lectureMode, acteur: BattleManager.actor() && BattleManager.actor().name() };
            // YEP fait confirmer une cible même « tous les ennemis » : OK dessus, comme le joueur
            if (S._enemyWindow.active) { o.apres.cible = true; S._enemyWindow.select(0); S._enemyWindow.processOk(); }
            var act = a.action(0); o.mode = act && act._lectureMode;
            garde = 0;
            while (BattleManager.actor() && garde++ < 10) { BattleManager.inputtingAction().setGuard(); S._actorCommandWindow.deactivate(); S.selectNextCommand(); }
            $gameParty.battleMembers().forEach(function (b) { b.setHp(Math.floor(b.mhp / 2)); });
            return o;
        });
        v('Aël prend Éclat de Conviction : la fenêtre « Pour eux / Pour elle » s\'ouvre, seule active', f.choix && !f.liste && f.actives.length === 1 && f.actives[0] === 'Window_Lecture', JSON.stringify(f.actives));
        v('l\'aide dit les mots et ce qu\'ils feront', /Vent · ☁ Eau · Soigne/.test(f.aide) && /Pour eux/.test(f.aide), f.aide.replace(/\n/g, ' | '));
        v('« Pour eux » : le choix est retenu sur son action', f.mode === 'eux' && !f.apres.choix, JSON.stringify(f));
        await attendre();
        var r4 = await page.evaluate(function () {
            return { j: window._journal.slice(), fin: window._aelFin.slice(), annonces: window._annonces.slice(), compte: Fusion.compte(), mots: BibliothequeAel.mots(), pages: BibliothequeAel.pages() };
        });
        var ja = de(r4.j, 'Aël');
        v('elle lit l\'ultime avec ses trois mots, pour eux', !!ja && ja.coup === 457 && ja.mode === 'eux' && ja.mots === 3, JSON.stringify(ja));
        v('ses éléments : la Lumière de l\'ultime, puis Vent et Eau', !!ja && JSON.stringify(ja.els) === '[14,10,9]', JSON.stringify(ja && ja.els));
        var soins = r4.fin[0] ? r4.fin[0].apres.map(function (h, i) { return h - r4.fin[0].avant[i]; }) : [];
        var attendus = r4.fin[0] ? r4.fin[0].mhp.map(function (h) { return Math.round(h * 0.1); }) : [];
        v('Soigne : chacun reprend 10 % de ses PV max à la fin de son action', soins.length === 5 && soins.every(function (s, i) { return s === attendus[i]; }), JSON.stringify(soins) + ' / ' + JSON.stringify(attendus));
        v('Vent et Eau font réagir : 🌪 Dispersion', (r4.compte.dispersion || 0) >= 1 || r4.annonces.some(function (t) { return /DISPERSION/i.test(t); }), JSON.stringify(r4.compte));
        v('le livre est vide', r4.mots.length === 0 && r4.pages === 0, JSON.stringify(r4.mots));

        console.log('\n⑤ Ordonne');
        await livre(['ordonne', 'soigne', 'garde']);
        await tour({ skill: 478, cible: 0, mode: 'eux' });
        var o1 = await page.evaluate(function () { var e = $gameTroop.members()[0]; return { o: e._ordonneAel, t: $gameTroop.turnCount(), autre: !!$gameTroop.members()[1]._ordonneAel }; });
        v('un mot : Plein Midi l\'ordonne, et l\'autre Murmure n\'est pas touché', !!o1.o && !o1.o.perd && o1.o.de === o1.t + 1 && !o1.autre, JSON.stringify(o1));
        var j5 = await tour({});
        var dernier = j5[j5.length - 1];
        v('au tour suivant, il joue en dernier', !!dernier && dernier.qui === 'E0', j5.map(function (x) { return x.qui; }).join(' → '));
        var j5b = await tour({});
        var i0 = j5b.findIndex(function (x) { return x.qui === 'E0'; });
        v('un tour seulement (un mot) : ensuite il rejoue à sa place', i0 >= 0 && i0 < j5b.length - 1, j5b.map(function (x) { return x.qui; }).join(' → '));
        await livre(['ordonne', 'ordonne', 'ordonne']);
        await tour({ skill: 478, cible: 0, mode: 'eux' });
        var j6 = await tour({});
        v('l\'accord : il perd son action', !de(j6, 'E0') && !!de(j6, 'E1'), j6.map(function (x) { return x.qui; }).join(' → '));
        await page.evaluate(function () { var e = $gameTroop.members()[0]; e.enemy().note += '\n<Boss>'; e.enemy().meta.Boss = true; });
        await livre(['ordonne', 'ordonne', 'ordonne']);
        await tour({ skill: 478, cible: 0, mode: 'eux' });
        var j7 = await tour({});
        await page.evaluate(function () { var e = $gameTroop.members()[0]; e.enemy().note = e.enemy().note.replace('\n<Boss>', ''); delete e.enemy().meta.Boss; });
        var d7 = j7[j7.length - 1];
        v('contre-épreuve : un boss ne perd rien, il joue en dernier', !!de(j7, 'E0') && !!d7 && d7.qui === 'E0', j7.map(function (x) { return x.qui; }).join(' → '));

        console.log('\n⑥ Garde');
        await livre(['garde', 'soigne', 'mana']);
        await tour({ skill: 478, cible: 0, mode: 'eux' });
        var g6 = await page.evaluate(function () {
            var o = {}, ves = $gameActors.actor(1), e = $gameTroop.members()[0], _r = Math.random;
            o.gardes = $gameParty.battleMembers().map(function (b) { return b._gardeAel || 0; });
            Math.random = function () { return 0.5; };
            var act = new Game_Action(e); act.setAttack();
            var g = ves._gardeAel; ves._gardeAel = 0;
            var sans = act.makeDamageValue(ves, false);
            ves._gardeAel = 1;
            var avec = act.makeDamageValue(ves, false), reste = ves._gardeAel;
            var encore = act.makeDamageValue(ves, false);
            ves._gardeAel = g; Math.random = _r;
            o.sans = sans; o.avec = avec; o.reste = reste; o.encore = encore;
            return o;
        });
        v('un mot Garde : chacun encaissera un coup à moitié', g6.gardes.every(function (n) { return n >= 1; }), JSON.stringify(g6.gardes));
        v('le coup d\'un ennemi est coupé de moitié, une seule fois', g6.sans > 0 && Math.abs(g6.avec - Math.round(g6.sans / 2)) <= 1 && g6.reste === 0 && g6.encore === g6.sans, JSON.stringify(g6));

        console.log('\n⑦ Pour elle');
        var f7 = await page.evaluate(function () {
            var a = $gameActors.actor(4), e = $gameTroop.members()[0], _r = Math.random, o = {};
            var M = function (l) { return l.map(function (k) { return { k: k }; }); };
            Math.random = function () { return 0.5; };
            var act = new Game_Action(a); act.setSkill(478);
            var nu = act.makeDamageValue(e, false);
            act._compoAel = { mots: M(['soigne', 'garde', 'mana']), mode: 'elle', cibles: [], fait: false };
            var trois = act.makeDamageValue(e, false);
            act._compoAel = { mots: M(['mana', 'mana', 'mana']), mode: 'elle', cibles: [], fait: false };
            var accord = act.makeDamageValue(e, false);
            Math.random = _r;
            o.r3 = trois / nu; o.ra = accord / nu; o.nu = nu;
            return o;
        });
        v('pour elle : son coup ×1,45 avec trois mots, ×1,5 à l\'accord', Math.abs(f7.r3 - 1.45) < 0.01 && Math.abs(f7.ra - 1.5) < 0.01, f7.r3.toFixed(3) + ' / ' + f7.ra.toFixed(3));
        await livre(['el10', 'el10', 'soigne']);
        var w7 = await page.evaluate(function () {
            var S = SceneManager._scene, a = $gameActors.actor(4), o = {}, garde = 0;
            $gameParty.members().forEach(function (m) { m.setMp(m.mmp); });
            while (BattleManager.actor() && BattleManager.actor() !== a && garde++ < 10) { BattleManager.inputtingAction().setGuard(); S._actorCommandWindow.deactivate(); S.selectNextCommand(); }
            S._actorCommandWindow.deactivate();
            var w = S._skillWindow; w.setActor(a); w.setStypeId(3); w.refresh(); w.show(); w.activate();
            w.select(w._data.indexOf($dataSkills[478]));
            S.onSkillOk();
            var c = S._fenetreChoixLecture;
            o.curseur = c.index();
            c.select(1); c.processOk();
            o.cible = S._enemyWindow.active; o.mode1 = BattleManager.inputtingAction()._lectureMode;
            S._enemyWindow.processCancel();
            o.retour = c.active && c.visible; o.listeInactive = !w.active; o.ennemiInactif = !S._enemyWindow.active;
            o.mode2 = BattleManager.inputtingAction()._lectureMode;
            c.select(1); c.processOk();
            S._enemyWindow.select(0); S._enemyWindow.processOk();
            o.mode = a.action(0)._lectureMode;
            garde = 0;
            while (BattleManager.actor() && garde++ < 10) { BattleManager.inputtingAction().setGuard(); S._actorCommandWindow.deactivate(); S.selectNextCommand(); }
            return o;
        });
        v('le curseur revient sur le dernier choix (Pour eux)', w7.curseur === 0, String(w7.curseur));
        v('« Pour elle » puis annuler la cible : on revient au choix, pas à la liste', w7.cible && w7.mode1 === 'elle' && w7.retour && w7.listeInactive && w7.ennemiInactif && !w7.mode2, JSON.stringify(w7));
        await attendre();
        var r7 = await page.evaluate(function () { return { j: window._journal.slice(), fin: window._aelFin.slice(), mots: BibliothequeAel.mots(), pages: BibliothequeAel.pages() }; });
        var j7a = de(r7.j, 'Aël');
        v('elle lit Plein Midi pour elle', !!j7a && j7a.coup === 478 && j7a.mode === 'elle', JSON.stringify(j7a));
        v('pour elle, personne n\'est soigné', r7.fin[0] && r7.fin[0].apres.every(function (h, i) { return h <= r7.fin[0].avant[i]; }), JSON.stringify(r7.fin[0] && r7.fin[0].apres.map(function (h, i) { return h - r7.fin[0].avant[i]; })));
        v('elle garde le mot le plus écrit : « Vent » reste, une page', r7.mots.join('·') === 'Vent' && r7.pages === 1, JSON.stringify(r7.mots) + ' · ' + r7.pages);

        console.log('\n⑧ Le Miracle');
        await page.evaluate(function () { $gameSwitches.setValue(27, false); });
        await livre(['el10', 'soigne', 'garde']);
        await tour({ skill: 457, cible: 0, mode: 'eux' });
        var m0 = await page.evaluate(function () { var a = $gameActors.actor(4), S = BibliothequeAel.slot(); return { garde: !!BibliothequeAel.compoGardee(), dans: a.skills().some(function (s) { return s.id === S; }) }; });
        v('contre-épreuve : sans le Miracle, rien ne reste', !m0.garde && !m0.dans, JSON.stringify(m0));
        await page.evaluate(function () { $gameSwitches.setValue(27, true); });
        await livre(['el10', 'soigne', 'garde']);
        await tour({ skill: 457, cible: 0, mode: 'eux' });
        var m1 = await page.evaluate(function () {
            var a = $gameActors.actor(4), S = BibliothequeAel.slot(), s = $dataSkills[S];
            return { slot: S, garde: BibliothequeAel.compoGardee(), dans: a.skills().some(function (x) { return x.id === S; }), nom: s && s.name, desc: s && s.description, peut: a.canUse(s), type: s && s.stypeId };
        });
        v('avec le Miracle : « 📖 Vent · Soigne · Garde » reste dans sa liste', !!m1.garde && m1.dans && m1.nom === '📖 Vent · Soigne · Garde' && m1.type === 3, JSON.stringify({ nom: m1.nom, type: m1.type, garde: m1.garde }));
        v('sa description dit l\'ultime et ce qu\'elle fera', /Éclat de Conviction · pour eux/.test(m1.desc || ''), (m1.desc || '').replace(/\n/g, ' | '));
        await tour({ skill: m1.slot, cible: 0 });
        var m2 = await page.evaluate(function () { return { j: window._journal.slice(), fin: window._aelFin.slice() }; });
        var jm = de(m2.j, 'Aël');
        v('lancée, elle porte ses mots (Vent, Soigne, Garde)', !!jm && jm.coup === m1.slot && jm.mots === 3 && jm.mode === 'eux' && JSON.stringify(jm.els) === '[14,10]', JSON.stringify(jm));
        v('et ils agissent : l\'équipe soignée, une garde de plus', m2.fin.length === 1 && m2.fin[0].garde.every(function (n) { return n >= 1; }), JSON.stringify(m2.fin[0] && m2.fin[0].garde));
        await page.evaluate(function () { $gameSwitches.setValue(27, false); });

        console.log('\n⑨ Sans mots (une vieille partie)');
        var s9 = await page.evaluate(function () {
            var S = SceneManager._scene, a = $gameActors.actor(4), o = {}, garde = 0;
            a._motsAel = []; a._livreAel = 3;
            while (BattleManager.actor() && BattleManager.actor() !== a && garde++ < 10) { BattleManager.inputtingAction().setGuard(); S._actorCommandWindow.deactivate(); S.selectNextCommand(); }
            S._actorCommandWindow.deactivate();
            var w = S._skillWindow; w.setActor(a); w.setStypeId(3); w.refresh(); w.show(); w.activate();
            w.select(w._data.indexOf($dataSkills[478]));
            S.onSkillOk();
            o.choix = S._fenetreChoixLecture.active; o.cible = S._enemyWindow.active;
            S._enemyWindow.processCancel();
            S._skillWindow.deactivate(); S._skillWindow.hide();
            BattleManager.inputtingAction().setGuard(); S.selectNextCommand();
            while (BattleManager.actor() && garde++ < 20) { BattleManager.inputtingAction().setGuard(); S._actorCommandWindow.deactivate(); S.selectNextCommand(); }
            a._livreAel = 0;
            return o;
        });
        v('livre plein sans mots : pas de choix, la cible tout de suite', !s9.choix && s9.cible, JSON.stringify(s9));
        await attendre();
        await quitter();

        console.log('\n⑩ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    }
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles');
    await nav.close(); serveur.close();
    process.exit(ko ? 1 : 0);
})();
