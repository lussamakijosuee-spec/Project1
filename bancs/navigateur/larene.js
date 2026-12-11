/*
 * L'ARÈNE (Studio → ⚔), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : l'arène — une troupe, ses
 * chiffres, où on la combat ; la combattre dans le vrai jeu ou la simuler ;
 * l'historique de ses combats. Sur une copie (studio/ et js/ ouverts,
 * plugins.js copié, sans arene.json ni mesures) :
 *
 *   ① les troupes : la Mare de gelées (833 : Gelée, Gelée, Grelot, rang D,
 *     combattue nulle part), Kevératus (21, combattue sur la carte 1)
 *   ② le portrait : les chiffres de la fiche et ceux du jeu (la Gelée : 120 PV
 *     → 420, ATQ 22 → 31, le rang D d'EquilibreDesCombats ; la DÉF ne bouge
 *     pas), ce qu'elle fait et quand (« au tour 2 + 3n », une condition de PV
 *     écrite 0-5000 % dite toujours vraie) ; la contre-épreuve :
 *     EquilibreDesCombats éteint, le jeu prend la fiche
 *   ③ l'historique : un combat gardé, trois refus, un héros inconnu laissé ;
 *     une simulation du panneau (une mesure posée) y est ; « Simuler » lance
 *     une tâche du panneau (arrêtée aussitôt), une troupe inconnue refusée
 *   ④ la page : la liste, « Chapitre 1 », chercher « Grelot », la scène
 *     dessinée (les images aux places de la troupe), le tableau « en jeu » ;
 *     Kevératus et son lieu ; « ▶ Combattre » avec Vesper et Aël au niveau 30 :
 *     le vrai combat, l'équipe et le niveau ; un coup, un ennemi qui tombe,
 *     la fin : le rapport gardé (victoire, ses dégâts), puis « Recommencer »
 *     et une défaite ; data/ inchangé
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/larene.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_arene', ouvrir: ['studio', 'js'], copier: ['js/plugins.js'], sauf: ['studio/arene.json', 'studio/mesures', 'studio/historique.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function hacheDossier(d) { if (!fs.existsSync(d)) return 'absent'; return fs.readdirSync(d).sort().map(function (n) { return n + ':' + hache(path.join(d, n)); }).join('|'); }

(async function () {
    var srv = null, navigateur = null;
    var vrais = [hache(copie.vrai('studio', 'arene.json')), hacheDossier(copie.vrai('studio', 'mesures')), hache(copie.vrai('js', 'plugins.js'))];
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };

        titre('① les troupes');
        var L = (await R('GET', '/api/arene')).json;
        var mare = L.filter(function (t) { return t.id === 833; })[0], kev = L.filter(function (t) { return t.id === 21; })[0];
        verifier(L.length > 400 && mare && mare.membres.map(function (m) { return m.nom; }).join() === 'Gelée,Gelée,Grelot' && mare.rang === 'D' && mare.combattue === 0, L.length + ' troupes ; la Mare de gelées : Gelée, Gelée, Grelot, rang D, combattue nulle part');
        verifier(kev && kev.membres[0].nom === 'Kevératus Vultric' && kev.combattue > 0, 'Kevératus (21) : combattu dans le jeu');

        titre('② le portrait');
        var P = (await R('GET', '/api/arene/troupe?id=833')).json, g = P.membres[0];
        verifier(g.params[0] === 120 && g.enJeu[0] === 420 && g.params[2] === 22 && g.enJeu[2] === 31 && g.enJeu[3] === g.params[3] && P.equilibre, 'la Gelée : 120 PV → 420 en jeu, ATQ 22 → 31 (rang D : ×3,5 et ×1,4), la DÉF ne bouge pas');
        verifier(g.image && g.dossier === 'sv_enemies' && g.x > 0 && g.y > 0 && P.totaux.pv === P.membres.reduce(function (s, m) { return s + m.enJeu[0]; }, 0), 'son image (sv_enemies), sa place (' + g.x + ', ' + g.y + '), les PV de la troupe en tout : ' + P.totaux.pv);
        var quand = g.actions.map(function (a) { return a.quand; });
        verifier(quand.indexOf('au tour 2 + 3n') >= 0 && quand.some(function (q) { return /0 et 5000 % \(toujours vrai\)/.test(q); }) && P.lieux.length === 0, 'ce qu\'elle fait : « au tour 2 + 3n », « PV entre 0 et 5000 % (toujours vrai) » ; combattue nulle part');
        var P21 = (await R('GET', '/api/arene/troupe?id=21')).json;
        verifier(P21.lieux.some(function (l) { return /Carte 1 /.test(l.ou); }) && P21.membres[0].actions.some(function (a) { return a.nom === 'Déchaîné' && /Charge/.test(a.quand); }), 'Kevératus : sur la carte 1 ; Déchaîné « sous ⚡ Charge »');
        verifier((await R('GET', '/api/arene/troupe?id=99999')).code === 404, 'une troupe qui n\'existe pas : 404');
        var pj = fs.readFileSync(F('js', 'plugins.js'), 'utf8');
        fs.writeFileSync(F('js', 'plugins.js'), pj.replace('"name":"EquilibreDesCombats","status":true', '"name":"EquilibreDesCombats","status":false'));
        var Pe = (await R('GET', '/api/arene/troupe?id=833')).json;
        verifier(!Pe.equilibre && Pe.membres[0].enJeu[0] === 120 && Pe.membres[0].enJeu[2] === 22, 'contre-épreuve : EquilibreDesCombats éteint, le jeu prend la fiche (120 PV, ATQ 22)');
        fs.writeFileSync(F('js', 'plugins.js'), pj);

        titre('③ l\'historique');
        var c1 = await R('POST', '/api/arene/combat', { troupe: 833, niveau: 150, equipe: [1, 4, 999], victoire: true, tours: 3, secondes: 40, heros: [{ id: 1, inflige: 900, recu: 30, soins: 0, tombe: 0 }, { id: 999, inflige: 5 }], coup: { v: 500, qui: 1, nom: 'Attaque' } });
        var gard = JSON.parse(fs.readFileSync(F('studio', 'arene.json'), 'utf8')).combats;
        verifier(c1.code === 200 && gard.length === 1 && gard[0].niveau === 99 && gard[0].equipe.join() === '1,4' && gard[0].heros.length === 1 && gard[0].heros[0].nom === 'Vesper' && gard[0].coup.qui === 'Vesper', 'gardé dans studio/arene.json (niveau 150 → 99, le héros 999 laissé, le plus gros coup de Vesper)');
        var refus = [await R('POST', '/api/arene/combat', { troupe: 99999, victoire: true }), await R('POST', '/api/arene/combat', { troupe: 833 }), await R('POST', '/api/arene/simuler', { troupe: 99999 })];
        verifier(refus.map(function (r) { return r.code; }).join() === '404,400,404', 'refusés : une troupe inconnue, sans victoire ni défaite, simuler une troupe inconnue');
        fs.mkdirSync(F('studio', 'mesures'), { recursive: true });
        fs.writeFileSync(F('studio', 'mesures', 'm1.json'), JSON.stringify({ num: 1, date: '2026-12-11 10:00', etiquette: '', titre: 'Troupe 833', options: { mode: 'troupe', troupes: '833' }, brouillon: [],
            resume: { genre: 'troupes', lignes: [{ id: 833, nom: 'Mare', niveau: 6, combats: 3, victoires: 3, tours: 1.7, parts: [{ id: 1, nom: 'Vesper', part: 0.5 }] }], total: {} } }));
        var H = (await R('GET', '/api/arene/combats?troupe=833')).json;
        verifier(H.length === 2 && H.some(function (c) { return c.sorte === 'joue' && c.victoire; }) && H.some(function (c) { return c.sorte === 'simule' && c.victoires === 3 && c.niveau === 6; }) && (await R('GET', '/api/arene/combats?troupe=21')).json.length === 0,
            'l\'historique de la 833 : le combat joué et la simulation du panneau ; celui de la 21 : vide');
        var sim = await R('POST', '/api/arene/simuler', { troupe: 833, niveau: 20, combats: 2 });
        verifier(sim.code === 200 && sim.json.genre === 'mesure' && /⚔ Arène · Ch1 · Les Larmiers · Mare de gelées/.test(sim.json.titre), '« Simuler » : une tâche du panneau, « ' + (sim.json && sim.json.titre) + ' »');
        await R('POST', '/api/panneau/arreter', { id: sim.json.id });

        titre('④ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var pg = await navigateur.newPage({ viewport: { width: 1500, height: 1000 } });
        var erreurs = []; pg.on('pageerror', function (e) { erreurs.push(e.message); });
        var U = 'http://127.0.0.1:' + srv.port;
        await pg.goto(U + '/arene');
        await pg.waitForFunction(function () { return document.querySelectorAll('.tr').length > 300; }, null, { timeout: 30000 });
        await pg.click('#filtres button[data-f="ch1"]');
        verifier(await pg.evaluate(function () { var l = [].map.call(document.querySelectorAll('.tr'), function (d) { return d.getAttribute('data-id'); }); return l.indexOf('833') >= 0 && l.length >= 30 && l.length < 60; }), '« Chapitre 1 » : les troupes « Ch1 · … » (la 833 comprise)');
        await pg.click('#filtres button[data-f="tout"]');
        await pg.fill('#cherche', 'Grelot');
        verifier(await pg.evaluate(function () { return [].map.call(document.querySelectorAll('.tr'), function (d) { return d.getAttribute('data-id'); }).indexOf('833') >= 0 && document.querySelectorAll('.tr').length < 10; }), 'chercher « Grelot » : la 833');
        await pg.click('.tr[data-id="833"]');
        await pg.waitForFunction(function () { var c = document.getElementById('scene'); if (!c) return false; var d = c.getContext('2d').getImageData(0, 0, 816, 624).data, n = 0; for (var i = 3; i < d.length; i += 4) if (d[i]) n++; return n > 3000; }, null, { timeout: 30000 });
        var sc = await pg.evaluate(function () {
            var c = document.getElementById('scene'), g = c.getContext('2d');
            return P.membres.map(function (m) { var d = g.getImageData(m.x - 20, m.y - 60, 40, 40).data, n = 0; for (var i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
        });
        verifier(sc.length === 3 && sc.every(function (n) { return n > 200; }), 'la scène : chaque ennemi dessiné à sa place dans la troupe (' + sc.join(', ') + ' points)');
        verifier(await pg.evaluate(function () { var t = document.querySelector('table.stats'); return t && /420/.test(t.querySelector('td.change').textContent) && /nulle part/.test(document.getElementById('droite').textContent) && /Victoire/.test(document.getElementById('historique').textContent) && /3 \/ 3 victoires/.test(document.getElementById('historique').textContent); }),
            'le tableau « en jeu » (420 en couleur), « nulle part », l\'historique (le combat joué, la simulation)');
        await pg.goto(U + '/arene?troupe=21');
        await pg.waitForFunction(function () { return window.P && P.id === 21 && document.getElementById('btnCombattre'); }, null, { timeout: 30000 });
        verifier(await pg.evaluate(function () { return /Carte 1 /.test(document.getElementById('droite').textContent) && /Déchaîné/.test(document.getElementById('droite').textContent); }), '/arene?troupe=21 : Kevératus, la carte 1, Déchaîné');
        // combattre : la 833 avec Vesper et Aël au niveau 30
        await pg.goto(U + '/arene?troupe=833');
        await pg.waitForFunction(function () { return window.P && P.id === 833 && document.getElementById('btnCombattre'); }, null, { timeout: 30000 });
        await pg.evaluate(function () {
            [].forEach.call(document.querySelectorAll('.hero.choisi'), function (d) { d.click(); });
            document.querySelector('.hero[data-id="1"]').click(); document.querySelector('.hero[data-id="4"]').click();
            document.getElementById('niveau').value = 30;
        });
        var dataAvant = hacheDossier(F('data'));
        await pg.click('#btnCombattre');
        await pg.waitForFunction(function () { var W = Arene.W; return W && W.SceneManager._scene && W.SceneManager._scene.constructor === W.Scene_Battle && W.BattleManager._phase === 'input'; }, null, { timeout: 150000 });
        var J = await pg.evaluate(function () { var W = Arene.W; return { troupe: W.$gameTroop._troopId, equipe: W.$gameParty.members().map(function (a) { return a.actorId(); }), niveaux: W.$gameParty.members().map(function (a) { return a.level; }), ennemis: W.$gameTroop.members().map(function (e) { return e.name(); }) }; });
        verifier(J.troupe === 833 && J.equipe.join() === '1,4' && J.niveaux.join() === '30,30' && J.ennemis.length === 3, 'le vrai combat : la troupe 833, Vesper et Aël au niveau 30, trois ennemis');
        await pg.evaluate(function () {
            var W = Arene.W, v = W.$gameActors.actor(1);
            W.$gameTroop.members().forEach(function (e) { var a = new W.Game_Action(v); a.setAttack(); e.clearResult(); a.executeHpDamage(e, e.hp); e.addState(e.deathStateId()); });
            W.BattleManager.endBattle(0);
        });
        await pg.waitForFunction(function () { return Arene.fini && /gardé/.test(document.getElementById('etatJeu').textContent); }, null, { timeout: 20000 });
        var fin = await pg.evaluate(function () { return Arene.fini; });
        var g2 = JSON.parse(fs.readFileSync(F('studio', 'arene.json'), 'utf8')).combats;
        var der = g2[g2.length - 1];
        verifier(fin.victoire && der.victoire && der.troupe === 833 && der.niveau === 30 && der.equipe.join() === '1,4' && der.heros.some(function (h) { return h.nom === 'Vesper' && h.inflige >= 2554; }) && der.coup && der.coup.qui === 'Vesper',
            'la fin du combat : le rapport gardé (victoire, niveau 30, Vesper ' + (der.heros[0] && der.heros[0].inflige) + ' infligés, le plus gros coup)');
        await pg.click('#btnRelancer');
        await pg.waitForFunction(function () { try { var W = Arene.W; return !Arene.fini && W && W.SceneManager._scene && W.SceneManager._scene.constructor === W.Scene_Battle && W.BattleManager._phase === 'input'; } catch (e) { return false; } }, null, { timeout: 150000 });
        await pg.evaluate(function () { Arene.W.BattleManager.endBattle(2); });
        await pg.waitForFunction(function () { return Arene.fini && /Défaite/.test(document.getElementById('etatJeu').textContent); }, null, { timeout: 20000 });
        await pg.click('#btnFermer');
        await pg.waitForFunction(function () { return document.querySelectorAll('#historique .histo.d').length === 1 && document.querySelectorAll('#historique .histo.v').length === 2; }, null, { timeout: 10000 });
        verifier(true, '« Recommencer » puis une défaite : l\'historique a deux victoires (une jouée par le banc, une par la page), une défaite et la simulation');
        verifier(hacheDossier(F('data')) === dataAvant, 'data/ inchangé');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.slice(0, 3).join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('studio', 'arene.json')) === vrais[0] && hacheDossier(copie.vrai('studio', 'mesures')) === vrais[1] && hache(copie.vrai('js', 'plugins.js')) === vrais[2], 'le vrai projet : arene.json, les mesures, plugins.js intacts');
        copie.nettoyer();
        T.fin();
        setTimeout(function () { process.exit(0); }, 500);
    }
})();
