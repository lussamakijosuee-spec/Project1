/*
 * BANC NAVIGATEUR — CE QUE LA LISTE D'AËL DIT (LaBibliothequeDAel v2.2, 2026-12-07)
 * ---------------------------------------------------------------------------
 * JOKO, sur les pistes d'Aël : « Les signes dans sa liste » et « Le ciel dans sa ligne » (sobrement :
 * « pas utiliser trop d'indications sur l'écran »). Rien ne change au combat : on montre.
 *
 *   ① sa ligne : « 📖 □□□ · ⛈ Orage 4 t. » — dans un vrai combat, elle appelle l'orage pour 5 tours : la ligne
 *      compte 4, 3, 2, 1 aux saisies suivantes, et le ciel se referme juste après le dernier ; un ciel posé
 *      jusqu'à la fin (la commande « Changer la météo ») n'a pas de chiffre ; contre-épreuves : ciel clair, rien ;
 *      sans Aël au combat, sans Parole à <Ciel:>, hors combat : rien ;
 *   ② ce que la liste dit arrive, dans de vrais combats : « ☁ tout de suite » sur Le Ciel Ouvert sous l'orage
 *      (elle part le tour même), « 🌀 2 t. » à ciel clair (elle incante), « ☁ tout de suite » sur Plein Midi à
 *      ciel clair (elle part) ; « ✦ → Crépuscule » sur l'Aube quand l'Ombre est en suspens (la Fusion a lieu,
 *      et pour elle la phrase reste) ; « 📖 dernière page » à 2 pages (le livre est plein après) ;
 *   ③ les contre-épreuves sans combat : livre plein (pas de « 🌀 » ni de page), la page du milieu (l'aide
 *      seulement), une Parole chère, la même phrase, une paire qui ne fond pas, pas de phrase, Vesper ;
 *   ④ dans la vraie liste (un signe au plus par ligne) et dans l'aide (chiffrée ; la 2ᵉ ligne d'une Parole
 *      longue remplacée) ;
 *      un signe ne s'écrit jamais sur un nom long ; un emoji de l'aide se dessine d'un morceau (relu le 2026-12-07) ;
 *   ⑤ aucune erreur dans la page.
 *
 *   node bancs/navigateur/la_ligne_dael.js        (lance son propre serveur)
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
    setTimeout(function () { console.log('   ✗ le banc dépasse 40 minutes : arrêté'); process.exit(2); }, 2400000).unref();
    console.log('CE QUE LA LISTE D\'AËL DIT');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        var hors = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6];
            return { ligne: BibliothequeAel.ciel(), signes: BibliothequeAel.signes($gameActors.actor(4), $dataSkills[477]).length };
        });
        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        // ── les vrais combats : chacun joue son plan, les autres se gardent ──
        await page.evaluate(function () {
            window.__autoOrig = Game_Actor.prototype.isAutoBattle;
            Game_Actor.prototype.isAutoBattle = function () { return true; };
            var mk = Game_Actor.prototype.makeAutoBattleActions;
            Game_Actor.prototype.makeAutoBattleActions = function () {
                if (!window.__plan) { return mk.apply(this, arguments); }
                this.clearActions();
                var act = new Game_Action(this), id = this.actorId() === 4 ? window.__plan[$gameTroop.turnCount() + 1] : 0;   // fait à la saisie du tour d'après
                if (id) { act.setSkill(id); act.setTarget(0); } else { act.setGuard(); }
                this.setAction(0, act);
            };
            var si = BattleManager.startInput;
            BattleManager.startInput = function () {
                si.apply(this, arguments);
                if (!window.__plan) { return; }
                var a = $gameActors.actor(4);
                if (window.__auDebut) { window.__auDebut(); window.__auDebut = null; }   // la 1re saisie (le compte des tours y vaut déjà 1)
                window.__saisies.push({ tour: $gameTroop.turnCount(), ligne: BibliothequeAel.ligne(), ciel: $gameSystem.ciel(), incante: !!a._incantation,
                    signes: (window.__suivre || []).map(function (id) { var g = BibliothequeAel.signes(a, $dataSkills[id]).filter(function (x) { return x.liste !== false; })[0]; return g ? g.t : ''; }) });
            };
            var et = BattleManager.endTurn;
            BattleManager.endTurn = function () {
                et.apply(this, arguments);
                // YEP rappelle endTurn à chaque image tant que la fin du tour attend : une entrée par tour et par ciel
                var f = window.__finsDeTour, x = { tour: $gameTroop.turnCount(), ciel: $gameSystem.ciel() };
                if (window.__plan && !f.some(function (y) { return y.tour === x.tour && y.ciel === x.ciel; })) { f.push(x); }
            };
            var ea = BattleManager.endAction;
            BattleManager.endAction = function () {
                var s = this._subject;
                if (window.__plan && s && s.isActor() && s.actorId() === 4) {
                    window.__actions.push({ tour: $gameTroop.turnCount(), incante: !!s._incantation, pages: BibliothequeAel.pages(),
                        phrase: LaParole.phrase(), ennemis: $gameTroop.members().reduce(function (t, e) { return t + e.hp; }, 0) });
                }
                return ea.apply(this, arguments);
            };
            var push = Window_BattleLog.prototype.push;
            Window_BattleLog.prototype.push = function (nom, t) {
                if (nom === 'addText' && window.__journal) { window.__journal.push(String(t).replace(/\\C\[\d+\]/g, '')); }
                return push.apply(this, arguments);
            };
        });
        async function combat(plan, suivre, jusqua, auDebut, assez) {
            await page.evaluate(function (o) {
                CombatFluide._force = 3;   // l'avance rapide : rien ne change au combat, il va plus vite
                window.__plan = o.plan; window.__suivre = o.suivre; window.__saisies = []; window.__finsDeTour = []; window.__actions = []; window.__journal = [];
                window.__auDebut = o.auDebut ? new Function(o.auDebut) : null;
                $gameParty.members().forEach(function (a) { if (a.actorId() !== 6) { a.addParam(0, 9999999); a.addParam(1, 9999); } a.recoverAll(); });
                BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle);
            }, { plan: plan, suivre: suivre, auDebut: auDebut || '' });
            await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
            await page.evaluate(function () {
                $gameTroop.members().forEach(function (e) { e.addParam(0, 9999999); e.recoverAll(); e.addParam(2, -e.atk + 1); e.addParam(4, -e.mat + 1); });
            });
            try {
                // en combat automatique, la saisie passe trop vite pour être vue en sondant : on attend qu'elle soit notée
                await page.waitForFunction(function (n) { return window.__saisies.some(function (s) { return s.tour >= n.t; }) || (n.assez && eval(n.assez)) || !$gameParty.inBattle(); }, { t: jusqua, assez: assez || '' }, { timeout: 900000, polling: 300 });
            } catch (e) { }
            var r = await page.evaluate(function () { return { saisies: window.__saisies, actions: window.__actions, journal: window.__journal, fins: window.__finsDeTour }; });
            await page.evaluate(function () {
                window.__plan = null; CombatFluide._force = 0;
                delete SceneManager._scene.update;
                BattleManager.endBattle(2); $gameParty.onBattleEnd(); $gameTroop.onBattleEnd(); $gameMessage.clear();
                SceneManager.goto(Scene_Map);
            });
            await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
            return r;
        }
        function saisie(r, t) { return r.saisies.filter(function (s) { return s.tour === t; })[0] || {}; }
        function action(r, t) { return r.actions.filter(function (s) { return s.tour === t; })[0] || null; }

        console.log('\n① sa ligne, et l\'orage qu\'elle appelle');
        // tour 1 : « Que le ciel s'ouvre. » (5 tours) ; tour 2 : Le Ciel Ouvert, sous l'orage
        var A = await combat({ 1: 475, 2: 477 }, [477], 6, '', "window.__finsDeTour.some(function (f) { return f.tour >= 5 && f.ciel === 'none'; })");
        // ⚠ en combat auto, MV démarre le tour dans la saisie même (le compte a déjà monté) : la saisie « 2 » est celle du tour 2
        var s0 = saisie(A, 1), s1 = saisie(A, 2);
        v('ciel clair au début : la ligne n\'en dit rien', s0.ciel === 'none' && !/Orage|Pluie|Neige|clair/.test(s0.ligne || ''), s0.ligne);
        v('l\'orage appelé : « ⛈ Orage 4 t. » à la saisie d\'après', s1.ciel === 'storm' && /⛈ Orage 4 t\./.test(s1.ligne || ''), s1.ligne + ' · ' + s1.ciel);
        var compte = [2, 3, 4, 5].map(function (t) { var m = /Orage (\d+) t\./.exec(saisie(A, t).ligne || ''); return m ? +m[1] : 0; });
        v('la ligne compte 4, 3, 2, 1', compte.join(',') === '4,3,2,1', compte.join(','));
        // la fin de chaque tour : l'orage tient jusqu'à la fin du tour 5 (le dernier annoncé « 1 t. »), et s'en va là
        var cielsDe = function (t) { return A.fins.filter(function (x) { return x.tour === t; }).map(function (x) { return x.ciel; }).join('→'); };
        v('…et le ciel se referme à la fin du dernier tour annoncé', cielsDe(4) === 'storm' && /none$/.test(cielsDe(5)), 'fin du tour 4 : ' + cielsDe(4) + ' · du tour 5 : ' + cielsDe(5));

        console.log('\n② ce que la liste dit arrive');
        v('à ciel clair, Le Ciel Ouvert dit « 🌀 2 t. »', s0.signes && s0.signes[0] === '🌀 2 t.', s0.signes && s0.signes[0]);
        v('sous l\'orage, « ☁ tout de suite »', s1.signes && s1.signes[0] === '☁ tout de suite', s1.signes && s1.signes[0]);
        var a2 = action(A, 2), a1 = action(A, 1);
        v('…et il part le tour même, sans incantation', !!a2 && !a2.incante && !!a1 && a2.ennemis < a1.ennemis, a2 ? 'tour 2, −' + (a1.ennemis - a2.ennemis) + ' PV' : 'pas d\'action au tour 2');

        // à ciel clair : Plein Midi (tour 1) part, Le Ciel Ouvert (tour 2) s'incante
        var B = await combat({ 1: 478, 2: 477 }, [478, 477], 4);
        var b0 = saisie(B, 1), b1 = action(B, 1), b2 = saisie(B, 3);   // une incantation annoncée ne passe pas par endAction : la saisie d'après le dit
        v('à ciel clair, Plein Midi dit « ☁ tout de suite »', b0.signes && b0.signes[0] === '☁ tout de suite', b0.signes && b0.signes[0]);
        v('…et il part le tour même', !!b1 && !b1.incante, b1 ? 'incante : ' + b1.incante : 'pas d\'action');
        v('contre-épreuve : Le Ciel Ouvert à ciel clair (« 🌀 2 t. ») s\'incante', b2.incante === true && b0.signes[1] === '🌀 2 t.', 'incante : ' + b2.incante + ' · ' + b0.signes[1]);

        // l'Ombre en suspens, posée par elle ; tour 1 : l'Aube (Fusion de Lumière) ; tour 2 : Rayon Stellaire, à 2 pages
        var C = await combat({ 1: 1219, 2: 166 }, [1219, 166], 4, 'LaParole.poser(15, $gameActors.actor(4).name()); $gameActors.actor(4)._livreAel = 2;');
        var c0 = saisie(C, 1), c1 = action(C, 1), c2 = action(C, 2);
        var crep = await page.evaluate(function () { return LaParole.nomEl(LaParole.fusionDe(14, 15)); });
        v('l\'Ombre en suspens : l\'Aube dit « ✦ → ' + crep + ' »', c0.signes && c0.signes[0] === '✦ → ' + crep, c0.signes && c0.signes[0]);
        v('…et la Fusion a lieu', C.journal.some(function (t) { return /FUSION/.test(t) && t.indexOf(crep) >= 0; }), C.journal.filter(function (t) { return /FUSION|Double/.test(t); }).join(' | ') || 'rien');
        v('…pour elle, la phrase reste ouverte', !!c1 && !!c1.phrase && c1.phrase.el === 15, c1 ? JSON.stringify(c1.phrase) : 'pas d\'action');
        v('à 2 pages, Rayon Stellaire dit « 📖 dernière page »', c0.signes && c0.signes[1] === '📖 dernière page', c0.signes && c0.signes[1]);
        v('…et après lui le livre est plein', !!c2 && c2.pages === 3, c2 ? c2.pages + ' pages' : 'pas d\'action');

        // ── sans combat qui tourne : les contre-épreuves, la vraie liste et l'aide ──
        await page.evaluate(function () { Game_Actor.prototype.isAutoBattle = window.__autoOrig; $gameParty.members().forEach(function (a) { a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, a = $gameActors.actor(4), ves = $gameActors.actor(1), B = BibliothequeAel, o = {};
            sc.update = function () { };
            function t(b, id) { return B.signes(b, $dataSkills[id]).filter(function (g) { return g.liste !== false; }).map(function (g) { return g.t; }); }
            function aideDe(b, id) { return B.signes(b, $dataSkills[id]).map(function (g) { return g.aide; }).join(' | '); }
            // ① la ligne : un ciel jusqu'à la fin, sans chiffre ; sans Aël ; sans Parole à <Ciel:>
            Meteo.appelerCiel('rain', Infinity, null); o.pluie = B.ligne();
            o.lSansAel = (function () { var g = $gameParty._actors; $gameParty._actors = [1, 2, 3, 6]; var x = B.ciel(); $gameParty._actors = g; return x; })();
            var ciel = [474, 475, 476, 477, 478].filter(function (id) { return a.isLearnedSkill(id); });
            ciel.forEach(function (id) { a.forgetSkill(id); }); o.lSansCiel = B.ciel(); ciel.forEach(function (id) { a.learnSkill(id); });
            // en jouant à la main, le compte des tours monte au début du tour : à la saisie, il vaut celui d'avant
            // (relu le 2026-12-07 : les vrais combats du banc sont en combat auto, où le tour démarre dans la saisie même)
            var tc = $gameTroop._turnCount, ph = BattleManager._phase;
            $gameTroop._turnCount = 1; BattleManager._phase = 'turn'; Meteo.appelerCiel('storm', 5, null);   // posé au tour 1 : jusqu'à la fin du 5
            o.main = [B.ciel()];
            BattleManager._phase = 'input'; o.main.push(B.ciel());                       // la saisie du tour 2
            $gameTroop._turnCount = 4; o.main.push(B.ciel());                            // la saisie du tour 5
            $gameTroop._turnCount = tc; BattleManager._phase = ph;
            Meteo.appelerCiel('none', Infinity, null);
            o.clair = $gameSystem.ciel(); o.lClair = B.ciel();
            // ③ les contre-épreuves
            a._livreAel = 3; o.plein477 = t(a, 477); o.plein166 = t(a, 166); o.pleinAide166 = aideDe(a, 166);
            a._livreAel = 1; o.milieu = t(a, 166); o.milieuAide = aideDe(a, 166);
            o.chere = B.signes(a, $dataSkills[1218]).filter(function (g) { return /page/.test(g.aide); }).length;
            LaParole.poser(14, 'Vesper'); o.meme = t(a, 1217); o.memeF = t(a, 1219);
            LaParole.poser(8, 'Vesper'); o.feuFusion = t(a, 1219); o.feuDouble = t(a, 1217); o.aideVesper = aideDe(a, 1217);
            LaParole.poser(8, a.name()); o.aideElle = aideDe(a, 1217);
            LaParole.poser(0); o.sansPhrase = t(a, 1219).concat(t(a, 1217));
            o.vesper = B.signes(ves, $dataSkills[166]).length + B.signes(ves, $dataSkills[1]).length;
            // ④ la vraie liste : un signe au plus par ligne, à leur place
            a._livreAel = 2; LaParole.poser(15, a.name());
            var w = sc._skillWindow, dessines = {}, ligne = -1;
            var dt = w.drawText;
            w.drawText = function (txt) {
                if (/^(☁ tout de suite|🌀 \d+ t\.|✦ → |✦ Double · |📖 dernière page)/.test(String(txt))) { (dessines[ligne] = dessines[ligne] || []).push(String(txt)); }
                return dt.apply(this, arguments);
            };
            // ses vraies listes (les Paroles, les Ultimes) : un signe au plus par ligne
            w.setActor(a); var n = 0;
            [902, 3].forEach(function (ty) {
                w.setStypeId(ty); w.refresh(); dessines = {};
                for (var i = 0; i < w.maxItems(); i++) { ligne = i; w.drawItem(i); }
                n += Object.keys(dessines).length;
                if (!Object.keys(dessines).every(function (k) { return dessines[k].length === 1; })) { o.deux = (o.deux || []).concat(Object.keys(dessines).map(function (k) { return dessines[k].join('+'); })); }
            });
            o.lignesMarquees = n;
            // trois lignes précises par le vrai dessin (dans la liste, l'Aube peut être derrière « Lumière ◂ ▸ »)
            var trouve = {};
            w._data = [$dataSkills[1219], $dataSkills[166], $dataSkills[477]]; dessines = {};
            for (var j = 0; j < 3; j++) { ligne = j; w.drawItem(j); trouve[w._data[j].id] = dessines[j] || []; }
            w.drawText = dt;
            o.trouve = trouve;
            // un nom long : il se resserre, le signe s'écrit après lui ; contre-épreuve : sans la place faite, le signe ne s'écrit pas
            var ecrits;
            w.drawText = function (txt, x) { if (/^📖 dernière page/.test(String(txt))) { ecrits.push({ t: String(txt), x: x }); } return dt.apply(this, arguments); };
            function long() { ecrits = []; w._data = [$dataSkills[102]]; w.drawItem(0); return { signes: ecrits.map(function (e) { return e.t; }), x: ecrits.length ? ecrits[0].x : 0, finDuNom: w._finDuNom }; }
            o.long = long();
            Window_SkillList._sansPlace = true; o.longSans = long(); Window_SkillList._sansPlace = false;
            w.drawText = dt;
            // un emoji dans l'aide se dessine d'un morceau ; contre-épreuve : le dessin de MV le coupe en deux
            var h = sc._helpWindow, ts = { text: '📖 x', index: 0, x: 0, y: 0, left: 0, height: 36 }, ts2 = { text: '📖 x', index: 0, x: 0, y: 0, left: 0, height: 36 };
            h.processNormalCharacter(ts); Window_Base.prototype.processNormalCharacter.call(h, ts2);
            o.emoji = [ts.index, ts2.index];
            // l'aide
            w.setHelpWindow(sc._helpWindow);
            function aide(id) { w._data = [$dataSkills[id]]; w.select(0); w.updateHelp(); return sc._helpWindow._text; }
            o.aide477 = aide(477); o.aide1219 = aide(1219);
            a._livreAel = 0; LaParole.poser(0); o.aide1 = aide(1);
            return o;
        });
        v('un ciel posé jusqu\'à la fin : « 🌧 Pluie », sans chiffre', /🌧 Pluie$/.test(r.pluie), r.pluie);
        v('contre-épreuve : sans Aël au combat, pas de ciel', r.lSansAel === '');
        v('contre-épreuve : sans Parole à <Ciel:> ni <Appel:>, pas de ciel', r.lSansCiel === '');
        v('à la main : posé au tour 1, « 5 t. » ce tour-là, « 4 t. » à la saisie du tour 2, « 1 t. » à celle du tour 5', JSON.stringify(r.main) === JSON.stringify(['⛈ Orage 5 t.', '⛈ Orage 4 t.', '⛈ Orage 1 t.']), JSON.stringify(r.main));
        v('contre-épreuve : ciel clair, rien', r.clair === 'none' && r.lClair === '');
        v('contre-épreuve : hors combat, rien', hors.ligne === '' && hors.signes === 0);
        console.log('\n③ les contre-épreuves');
        v('livre plein : pas de « 🌀 » (« 📖 » devant le nom le dit), pas de page', r.plein477.length === 0 && r.plein166.length === 0 && r.pleinAide166 === '', JSON.stringify([r.plein477, r.plein166]));
        v('la page du milieu : rien dans la liste, l\'aide dit « 1/3 → 2/3 »', r.milieu.length === 0 && /1\/3 → 2\/3/.test(r.milieuAide), r.milieuAide);
        v('une Parole de plus de 20 PM n\'écrit pas de page', r.chere === 0);
        v('la même phrase (Lumière en suspens) : ni Double ni Fusion', r.meme.length === 0 && r.memeF.length === 0);
        v('le Feu en suspens et l\'Aube : pas une de ses six fusions, rien', r.feuFusion.length === 0);
        v('le Feu en suspens et Rayon : « ✦ Double · Feu »', r.feuDouble[0] === '✦ Double · Feu', r.feuDouble[0]);
        v('posée par Vesper : pas « pour elle »', !/pour elle/.test(r.aideVesper), r.aideVesper);
        v('posée par elle : « pour elle ×1,2, la phrase reste »', /pour elle ×1,2, la phrase reste/.test(r.aideElle), r.aideElle);
        v('pas de phrase : rien', r.sansPhrase.length === 0);
        v('Vesper : rien', r.vesper === 0);
        console.log('\n④ la vraie liste et l\'aide');
        v('dans la vraie liste : « ✦ → ' + crep + ' » sur l\'Aube, « 📖 dernière page » sur Rayon Stellaire, « 🌀 2 t. » sur Le Ciel Ouvert',
            (r.trouve[1219] || [])[0] === '✦ → ' + crep && (r.trouve[166] || [])[0] === '📖 dernière page' && (r.trouve[477] || [])[0] === '🌀 2 t.', JSON.stringify(r.trouve));
        v('un nom long (« Pars. » — la Répulsion) se resserre : « 📖 dernière page » s\'écrit après lui', r.long.signes[0] === '📖 dernière page' && r.long.finDuNom > 0 && r.long.finDuNom + 8 <= r.long.x + 1, JSON.stringify(r.long));
        v('contre-épreuve : sans la place faite, le signe ne s\'écrit pas sur le nom', r.longSans.signes.length === 0, JSON.stringify(r.longSans));
        v('un emoji dans l\'aide se dessine d\'un morceau (« 📖 », pas « �� ») ; contre-épreuve : le dessin de MV le coupe', r.emoji[0] === 2 && r.emoji[1] === 1, JSON.stringify(r.emoji));
        v('dans ses vraies listes, un signe au plus par ligne', !r.deux && r.lignesMarquees > 0, r.lignesMarquees + ' lignes marquées' + (r.deux ? ' · ' + r.deux.join(' | ') : ''));
        v('l\'aide du Ciel Ouvert : les tours, l\'Appel qu\'elle connaît, le livre — et plus « Lue dans son livre »',
            /🌀 2 tours à la tenir — sous l'orage, aucun \(« Que le ciel s'ouvre\. »\)\. · 📖 lue à 3 pages \(2\/3\)/.test(r.aide477) && !/Lue dans son livre/.test(r.aide477), r.aide477);
        v('l\'aide de l\'Aube : la Fusion chiffrée, et la page', /Fusion : .* ×1,5 · part en fin de tour · pour elle/.test(r.aide1219), r.aide1219);
        v('contre-épreuve : l\'Attaque, aide inchangée (pas de signe)', !/🌀|✦ |📖/.test(r.aide1), r.aide1);
    } catch (e) { ko++; console.log('   ✗ ' + (e && e.stack || e)); }
    console.log('\n⑤ la page');
    v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    if (nav) { await nav.close(); }
    serveur.close();
    console.log('\n' + ok + ' / ' + (ok + ko) + (ko ? '  —  ' + ko + ' échec(s)' : '  —  tout passe'));
    process.exit(ko ? 1 : 0);
})();
