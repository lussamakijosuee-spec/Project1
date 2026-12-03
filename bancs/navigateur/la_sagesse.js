/*
 * LA SAGESSE (LaSagesse v1.0) — un ennemi qui réfléchit : <IA: sage>, posé sur ordo (828)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-03 : ordo « est bien trop simple alors qu'il représente la sagesse et l'intelligence des
 * dragons », puis « encore plus intelligent autant qu'une ia ».
 *
 *   ① la balise : ordo l'a, chao non ;
 *   ② il achève : un héros à portée de mise à mort est choisi — contre-épreuve : tous debout, personne ;
 *   ③ il se protège quand ses PV baissent — contre-épreuve : déjà protégé, il ne le refait pas ;
 *   ④ il se souvient de qui le frappe : la menace monte pour ce héros-là ;
 *   ⑤ réfléchir ne touche à rien (PV, états, résultats des héros) ;
 *   ⑥ son choix est celui qui part : le crochet sur setAIPattern (l'IA de Yanfly refait le choix au moment
 *      d'agir) — contre-épreuve : éteint, l'action posée reste ;
 *   ⑦ aucune erreur dans la page.
 *
 *   node bancs/navigateur/la_sagesse.js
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
    console.log('LA SAGESSE');
    setTimeout(function () { console.log('   ✗ le banc dépasse 6 minutes : arrêté'); process.exit(2); }, 360000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () {
            DataManager.setupNewGame();
            $gameParty._actors = [1, 2, 3, 4, 6];
            $gameParty.members().forEach(function (a) { a.changeLevel(70, false); a.recoverAll(); });
            BattleManager.setup(559, true, true);          // ordo, seul
            $gameParty.onBattleStart(); $gameTroop.onBattleStart && $gameTroop.onBattleStart();
        });

        var r = await page.evaluate(function () {
            var out = {}, L = window.LaSagesse, o = $gameTroop.members()[0];
            out.charge = !!L && !!o;
            out.balise = { ordo: L.sage(o), chao: L.sage(new Game_Enemy(827, 0, 0)) };
            var heros = $gameParty.aliveMembers();
            function photo() { return heros.map(function (h) { return [h.hp, h.states().map(function (s) { return s.id; }).join(','), h.result().hpDamage].join('|'); }).join(';'); }
            BattleManager._sagesse = { coups: {}, soins: {} };

            // ② achever
            heros.forEach(function (h) { h.setHp(h.mhp); });
            var avant = photo();
            var faible = heros[2], iF = $gameParty.members().indexOf(faible);
            function surLui(c) { return c.filter(function (x) { return x.cible === iF || x.cible === -1; }); }
            var cPlein = surLui(L.noter(o));
            out.plein = { tue: cPlein.some(function (x) { return x.tue === faible; }), meilleur: +Math.max.apply(null, cPlein.map(function (x) { return x.score; })).toFixed(2) };
            faible.setHp(120);
            var cBas = surLui(L.noter(o)).filter(function (x) { return x.tue === faible; });
            out.acheve = { faible: faible.name(), coups: cBas.length, meilleur: cBas.length ? +Math.max.apply(null, cBas.map(function (x) { return x.score; })).toFixed(2) : 0, choix: (L.choisir(o)[0] || {}).tue ? L.choisir(o)[0].tue.name() : null };
            faible.setHp(faible.mhp);
            // ⑤ rien n'a bougé
            out.intact = photo() === avant;

            // ③ se protéger
            o.setHp(Math.floor(o.mhp * 0.2));
            o.eraseState(208);
            function protection() {
                var c = L.noter(o), dome = c.filter(function (x) { return x.skill === 914; })[0];
                var autres = c.filter(function (x) { return x.skill !== 914 && !x.tue; }).map(function (x) { return x.score; });
                return { dome: dome ? +dome.score.toFixed(2) : 0, meilleurAutre: +Math.max.apply(null, autres).toFixed(2) };
            }
            out.protege = protection();
            o.addState(208);
            out.dejaProtege = protection();
            o.eraseState(208); o.setHp(o.mhp);

            // ④ la menace
            var m0 = heros.map(function (h) { return +L.menace(h).toFixed(2); });
            var act = new Game_Action(heros[0]); act.setAttack();
            act.executeHpDamage(o, 5000);
            o.setHp(o.mhp);
            var m1 = heros.map(function (h) { return +L.menace(h).toFixed(2); });
            out.menace = { avant: m0, apres: m1, frappeur: heros[0].name() };

            // ⑥ son choix part : le crochet sur setAIPattern
            o.makeActions();
            o.action(0).setSkill(30); o.action(0).setTarget(0);
            L._eteint = true; L.reflechir(o, false);
            out.eteint = o.action(0).item().id;
            L._eteint = false;
            heros[1].setHp(150);
            o.setAIPattern();
            var a0 = o.action(0), f = heros[1];
            var vise = a0._targetIndex === $gameParty.members().indexOf(f) || (a0.isForOpponent() && !a0.isForOne());
            var dmg = 0; try { dmg = a0.evalDamageFormula(f) * a0.calcElementRate(f) * (a0.isPhysical() ? f.pdr : a0.isMagical() ? f.mdr : 1); } catch (x) {}
            out.motif = { skill: a0.item().name, cible: a0._targetIndex, faible: f.name(), vise: vise, estime: Math.round(dmg), pv: f.hp };
            heros[1].setHp(heros[1].mhp);
            return out;
        });

        console.log('\n① La balise');
        V('LaSagesse est chargé, ordo est dans la troupe 559', r.charge);
        V('ordo porte <IA: sage> ; contre-épreuve : chao ne la porte pas', r.balise.ordo && !r.balise.chao, JSON.stringify(r.balise));
        console.log('\n② Il achève');
        V('un héros à 120 PV : achever ce héros vaut plus que tout ce qu\'il pouvait lui faire à pleine vie, et ordo achève quelqu\'un', r.acheve.coups > 0 && r.acheve.meilleur > r.plein.meilleur && !!r.acheve.choix, JSON.stringify(r.acheve) + ' / plein ' + r.plein.meilleur);
        V('contre-épreuve : le même héros à pleine vie, aucun coup ne compte l\'achever', r.plein.tue === false, JSON.stringify(r.plein));
        console.log('\n③ Il se protège');
        V('à 20 % de ses PV, sans protection, Dôme Cosmique passe avant tout coup qui n\'achève personne', r.protege.dome > r.protege.meilleurAutre, JSON.stringify(r.protege));
        V('contre-épreuve : déjà protégé (Posture de Fer), Dôme Cosmique passe derrière ses coups', r.dejaProtege.dome < r.dejaProtege.meilleurAutre, JSON.stringify(r.dejaProtege));
        console.log('\n④ Il se souvient');
        V('après 5 000 dégâts de ' + r.menace.frappeur + ', sa menace dépasse celle des autres', r.menace.apres[0] > Math.max.apply(null, r.menace.apres.slice(1)), JSON.stringify(r.menace));
        console.log('\n⑤ Réfléchir ne touche à rien');
        V('les PV, les états et les résultats des héros sont les mêmes avant et après', r.intact);
        console.log('\n⑥ Son choix est celui qui part');
        V('au moment d\'agir (setAIPattern, l\'IA de Yanfly), un héros à 150 PV : l\'action posée le vise et l\'achève', r.motif.vise && r.motif.estime >= r.motif.pv, JSON.stringify(r.motif));
        V('contre-épreuve : éteint, l\'action posée (Griffe) reste la même', r.eteint === 30, String(r.eteint));
        console.log('\n⑦ La page');
        V('aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (nav) await nav.close();
        serveur.close();
        console.log('\n' + (ko ? '❌ ' + ko + ' échec(s) — ' : '✅ ') + ok + ' contrôle(s) réussi(s)');
        process.exit(ko ? 1 : 0);
    }
})();
