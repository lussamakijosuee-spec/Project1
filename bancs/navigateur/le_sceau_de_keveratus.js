/*
 * LE SCEAU DE KEVÉRATUS — Mahoraga v4 (MahoragaBoss.js), la phase 3
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-09 : « une troisième phrase oui il s'adapte en continu la roue
 * tourne constamment le seule moyen de gagné et de durer assez longtemps pour
 * le scellé dans sont Chapitre a nouveau », puis : phases par PV, puis le
 * Sceau ; la Roue tourne seule en phase 3 seulement.
 *
 *   ① il ne tombe pas : jamais sous 1 PV, la mort d'état refusée ; contre-
 *     épreuve : un ennemi ordinaire tombe ;
 *   ② sous 20 % le Sceau commence (la Bête comprise, ses actions) ; à 25 %,
 *     rien ;
 *   ③ adapté à la personne (v4.3 ; JOKO : « complètement adapté, mais cette
 *     fois pas à la technique, mais à la personne ») : au Sceau, l'Attaque et
 *     une Parole ×0,1, adapté au premier coup, il répond à qui l'a frappé,
 *     changer d'art ne sert à rien, la fin de tour ne tourne plus les arts, il
 *     n'oublie personne ; contre-épreuves : avant le Sceau, la Roue suit l'art
 *     (trois secteurs) ; en phase 2, un art pas vu perd un cran ;
 *   ④ YEP appelle endTurn plusieurs fois par tour : le Sceau ne compte qu'une
 *     fois (et la Roue n'oublie qu'un cran) ;
 *   ⑤ 7 fins de tour : il est encore là ; la 8ᵉ : scellé, à terre, la victoire ;
 *   ⑥ à l'écran : sa ligne (« ⛓ LE SCEAU 3/8 »), l'anneau de maillons ;
 *   ⑦ un vrai combat (combat auto) : posé à 19 %, il tient 8 tours puis
 *     l'équipe gagne, sans erreur.
 *
 *   node bancs/navigateur/le_sceau_de_keveratus.js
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
var erreurs = [];

(async function () {
    var ok = 0, ko = 0, nav = null;
    function V(t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } }
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 200)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            DataManager.setupNewGame();
            $gameParty._actors = [1, 2, 3, 4];
            $gamePlayer.reserveTransfer(10, 5, 5, 2, 0);
            SceneManager.goto(Scene_Map);
        });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        async function combat() {
            await page.evaluate(function () { BattleManager.setup(21, true, true); SceneManager.push(Scene_Battle); });
            await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Battle' && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });
            await page.evaluate(function () { window.boss = $gameTroop.members()[0]; });
        }
        await combat();

        // ① il ne tombe pas
        var r1 = await page.evaluate(function () {
            var b = boss, out = {};
            b.gainHp(-b.mhp * 3); out.hp = b.hp; out.vivant = b.isAlive();
            b.addState(b.deathStateId()); out.apresMort = b.isAlive() && !b.isStateAffected(b.deathStateId());
            var o = new Game_Enemy(1, 0, 0); o.gainHp(-o.mhp * 3); out.ordinaire = o.isDead();
            b.setHp(b.mhp);
            return out;
        });
        console.log('\n① Il ne tombe pas');
        V('un coup trois fois ses PV : il reste à 1 PV, debout', r1.hp === 1 && r1.vivant, 'PV ' + r1.hp);
        V('la mort d\'état lui est refusée', r1.apresMort);
        V('contre-épreuve : un ennemi ordinaire tombe', r1.ordinaire);

        // ② le seuil du Sceau
        var r2 = await page.evaluate(function () {
            var b = boss, out = {};
            b.setHp(Math.floor(b.mhp * 0.25)); LaRoue.sceau(b); out.a25 = !!b._sceau;
            b.setHp(Math.floor(b.mhp * 0.19)); BattleManager.endAction(); out.a19 = !!b._sceau; out.bete = b._bete;
            out.actions = b.makeActionTimes(); out.tours = LaRoue.toursSceau;
            return out;
        });
        console.log('\n② Sous 20 %, le Sceau');
        V('à 25 % : pas de Sceau', !r2.a25);
        V('à 19 %, après une action : le Sceau commence, avec la Bête', r2.a19 && r2.bete);
        V('ses actions par tour (réglage)', r2.actions >= 2, r2.actions + ' actions, ' + r2.tours + ' tours à tenir');

        // ③ adapté à la personne (v4.3), plus aux arts
        var r3 = await page.evaluate(function () {
            var b = boss, out = {}, mr = Math.random; Math.random = function () { return 0.5; };
            var forces = []; var _f = window.Interactions && Interactions.forcer;
            if (window.Interactions) Interactions.forcer = function (s, id, i) { forces.push(id + '→' + i); };
            function degats(heros, skillId) {
                var a = new Game_Action(heros); a.setSkill(skillId); return a.makeDamageValue(b, false);
            }
            var vesper = $gameActors.actor(1), ael = $gameActors.actor(4);
            out.artAttaque = LesTroisArts.art($dataSkills[1]); out.artParole = LesTroisArts.art($dataSkills[1186]);
            // la base : les mêmes coups hors du Sceau, Roue des arts à zéro
            var sc = b._sceau; b._sceau = null; b._roue = { mouvement: 0, parole: 0, ecrit: 0 };
            var baseV = degats(vesper, 1), baseA = degats(ael, 1186);
            b._sceau = sc; b._personnes = {}; b._personnesVues = {};
            out.v = degats(vesper, 1) / baseV; out.a = degats(ael, 1186) / baseA;
            // le premier coup de Vesper au Sceau : adapté, il lui répond
            LaRoue.tourner(b, out.artAttaque, vesper);
            out.adV = LaRoue.adapteP(b, vesper); out.forces1 = forces.slice();
            // elle change d'art : ça ne sert à rien
            b._roue = { mouvement: 0, parole: 0, ecrit: 0 };
            LaRoue.tourner(b, 'parole', vesper);
            out.roueArts = [b._roue.mouvement, b._roue.parole, b._roue.ecrit].join();
            out.forces2 = forces.slice();
            out.ligne = LaRoue.ligne(b);
            out.secteurs = LaRoue.secteurs(b).map(function (x) { return x.initiale + (x.adapte ? '!' : ''); }).join();
            out.debout = $gameParty.battleMembers().filter(function (h) { return h.isAlive(); }).length;
            // une fin de tour : les arts ne tournent plus seuls, le Sceau compte, il n'oublie personne
            $gameTroop._turnCount++; BattleManager.endTurn();
            out.apres1 = [b._roue.mouvement, b._roue.parole, b._roue.ecrit].join();
            $gameTroop._turnCount++; BattleManager.endTurn();
            out.fait = b._sceau.fait; out.garde = LaRoue.adapteP(b, vesper);
            // contre-épreuve : avant le Sceau, la Roue suit l'art, pas la personne
            var e = new Game_Enemy(21, 0, 0); $gameTroop._enemies.push(e);
            LaRoue.tourner(e, 'parole', vesper);
            out.horsP = JSON.stringify(e._personnes); out.horsArt = e._roue.parole;
            out.horsSect = LaRoue.secteurs(e).map(function (x) { return x.initiale; }).join();
            out.horsLigne = LaRoue.ligne(e);
            // contre-épreuve : la Bête sans Sceau oublie ce qu'elle n'a pas vue
            var f = new Game_Enemy(21, 0, 0); f._bete = true; f._roue = { mouvement: 0, parole: 2, ecrit: 0 }; f._roueVu = {};
            $gameTroop._enemies.push(f); $gameTroop._turnCount++; BattleManager.endTurn();
            out.oublie = f._roue.parole; $gameTroop._enemies.pop(); $gameTroop._enemies.pop();
            if (window.Interactions) Interactions.forcer = _f; Math.random = mr;
            out.idxV = vesper.index();
            return out;
        });
        console.log('\n③ Adapté à la personne');
        V('au Sceau, l\'Attaque de Vesper (art : ' + (r3.artAttaque || 'aucun') + ') ne fait que ×0,1', Math.abs(r3.v - 0.1) < 0.02, r3.v.toFixed(3));
        V('une Parole d\'Aël, ×0,1 aussi : c\'est la personne qui compte', Math.abs(r3.a - 0.1) < 0.02, r3.a.toFixed(3));
        V('son premier coup : adapté à Vesper, et il lui répond', r3.adV && r3.forces1.length === 1 && r3.forces1[0] === '1325→' + r3.idxV, r3.forces1.join());
        V('changer d\'art ne sert à rien : la Roue des arts ne bouge plus, il répond encore', r3.roueArts === '0,0,0' && r3.forces2.length === 2, r3.roueArts + ' · ' + r3.forces2.join());
        V('sa ligne dit « ADAPTÉ À VOUS »', /ADAPTÉ À VOUS/.test(r3.ligne) && /LE SCEAU/.test(r3.ligne), r3.ligne);
        V('la Roue : un secteur par héros debout (seiryu compris), son initiale', r3.secteurs.split(',').length === r3.debout && r3.debout >= 4, r3.secteurs);
        V('une fin de tour : les arts ne tournent plus seuls', r3.apres1 === '0,0,0', r3.apres1);
        V('le Sceau compte : 2, et il n\'oublie pas Vesper', r3.fait === 2 && r3.garde, String(r3.fait));
        V('contre-épreuve : avant le Sceau, la Roue suit l\'art (Paroles 0 → 1), pas la personne', r3.horsArt === 1 && (r3.horsP === '{}' || r3.horsP === undefined), 'art ' + r3.horsArt + ', personnes ' + r3.horsP);
        V('contre-épreuve : avant le Sceau, trois secteurs, les arts', r3.horsSect === 'V,P,R' && /Voies/.test(r3.horsLigne), r3.horsSect + ' · ' + r3.horsLigne);
        V('contre-épreuve : la Bête sans Sceau oublie l\'art pas vu (2 → 1)', r3.oublie === 1, String(r3.oublie));

        // ④ une seule fois par tour
        var r4 = await page.evaluate(function () {
            var b = boss, avant = b._sceau.fait;
            BattleManager.endTurn(); BattleManager.endTurn();
            var compte = b._sceau.fait - avant;
            var e = new Game_Enemy(21, 0, 0); e._bete = true; e._roue = { mouvement: 0, parole: 2, ecrit: 0 }; e._roueVu = {};
            $gameTroop._enemies.push(e); $gameTroop._turnCount++;
            BattleManager.endTurn(); BattleManager.endTurn(); BattleManager.endTurn();
            var oubli = e._roue.parole; $gameTroop._enemies.pop();
            return { compte: compte, oubli: oubli, fait: b._sceau.fait };
        });
        console.log('\n④ Une fois par tour');
        V('endTurn rappelé dans le même tour : le Sceau ne bouge pas', r4.compte === 0, '+' + r4.compte);
        V('la Roue de la Bête n\'oublie qu\'un cran par tour, même appelé trois fois', r4.oubli === 1, String(r4.oubli));

        // ⑤ scellé à la 8ᵉ
        var r5 = await page.evaluate(function () {
            var b = boss, out = {};
            b._sceau.fait = 0; b._roueFinTour = $gameTroop.turnCount();
            for (var k = 0; k < LaRoue.toursSceau - 1; k++) { $gameTroop._turnCount++; BattleManager.endTurn(); }
            out.a7 = b.isAlive() && !b._scelle; out.reste = LaRoue.sceauReste(b); out.ligne = LaRoue.ligne(b);
            $gameTroop._turnCount++; BattleManager.endTurn();
            out.scelle = b._scelle; out.mort = b.isDead(); out.victoire = $gameTroop.isAllDead();
            return out;
        });
        console.log('\n⑤ Scellé');
        V('après 7 fins de tour, il est encore là (1 à tenir)', r5.a7 && r5.reste === 1, 'reste ' + r5.reste);
        V('sa ligne dit le Sceau', /⛓ LE SCEAU 7\/8/.test(r5.ligne), r5.ligne);
        V('la 8ᵉ : scellé, à terre, la troupe est vaincue', r5.scelle && r5.mort && r5.victoire);

        // ⑥ à l'écran
        var r6 = await page.evaluate(function () {
            var sp = SceneManager._scene._spriteset._roue;
            return { anneau: !!(sp && sp._anneau && sp._anneau.bitmap) };
        });
        console.log('\n⑥ À l\'écran');
        V('l\'anneau du Sceau est posé sous la Roue', r6.anneau);

        // ⑦ un vrai combat
        await page.evaluate(function () { BattleManager._phase = 'init'; $gameMessage.clear(); SceneManager.pop(); });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () {
            // l'équipe ne tombe pas (on mesure le Sceau), et joue seule, vite
            ConfigManager.vitesseCombat = 3;
            var _set = Game_BattlerBase.prototype.setHp;
            Game_BattlerBase.prototype.setHp = function (hp) { if (this.isActor && this.isActor()) hp = Math.max(hp, 1); _set.call(this, hp); };
            Game_Actor.prototype.isAutoBattle = function () { return true; };
            window.__tours = [];
            var _fin = BattleManager.endTurn;
            BattleManager.endTurn = function () { _fin.call(this); if (window.boss && boss._sceau) __tours.push($gameTroop.turnCount() + ':' + boss._sceau.fait); };
            BattleManager.setup(21, true, true); SceneManager.push(Scene_Battle);
        });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Battle' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { window.boss = $gameTroop.members()[0]; boss.setHp(Math.floor(boss.mhp * 0.19)); });
        try {
            await page.waitForFunction(function () { return BattleManager._phase === 'battleEnd' || BattleManager._phase === 'aftermath' || $gameTroop.isAllDead(); }, null, { timeout: 1500000, polling: 1000 });
        } catch (e) {
            var etat = await page.evaluate(function () { return { phase: BattleManager._phase, tour: $gameTroop.turnCount(), pv: boss.hp, sceau: boss._sceau && boss._sceau.fait, sujet: BattleManager._subject && BattleManager._subject.name(), msg: $gameMessage.isBusy(), ev: $gameTroop.isEventRunning(), tours: __tours.join(' ') }; });
            throw new Error('le combat ne finit pas : ' + JSON.stringify(etat));
        }
        var r7 = await page.evaluate(function () {
            var vus = {}; __tours.forEach(function (x) { vus[x.split(':')[1]] = (vus[x.split(':')[1]] || 0) + 1; });
            return { tours: $gameTroop.turnCount(), scelle: boss._scelle, fini: $gameTroop.isAllDead(), fait: boss._sceau && boss._sceau.fait, compte: vus };
        });
        console.log('\n⑦ Un vrai combat');
        V('posé à 19 %, il est scellé et l\'équipe gagne', r7.scelle && r7.fini, 'tour ' + r7.tours + ', Sceau ' + r7.fait);
        V('le Sceau compte 1, 2, … 8, un par tour', r7.fait === 8 && [1, 2, 3, 4, 5, 6, 7].every(function (k) { return r7.compte[k] >= 1; }), JSON.stringify(r7.compte));
        V('aucune erreur dans la page', erreurs.length === 0, erreurs.join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    }
    if (nav) await nav.close();
    serveur.close();
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles');
    process.exit(ko ? 1 : 0);
})();
