/*
 * LE PRÉCHARGEMENT — js/plugins/Prechargement.js, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 11. Le
 * plugin est ÉTEINT dans le vrai plugins.js ; une copie l'allume, et la Ville de
 * la copie reçoit une rencontre (la troupe 1 : aucune carte du jeu n'en a).
 *   ① dans la Ville : ses voisines (les transferts directs, 4 au plus) lues,
 *     les images de leurs tuiles et de leurs personnages demandées AVANT d'y
 *     aller ; l'ennemi de la rencontre aussi
 *   ② en allant sur une voisine : l'ancienne réservation rendue, la nouvelle
 *     carte préchargée à son tour ; ses tuiles étaient déjà là
 *   ③ contre-épreuve : éteint (le vrai plugins.js), rien de chargé d'avance
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_prechargement.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_prechargement', ouvrir: ['js', 'data', 'studio'], copier: ['js/plugins.js', 'data/Map029.json'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });
var F = copie.F;
function hache(f) { return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); }
fs.writeFileSync(F('js', 'plugins.js'), fs.readFileSync(F('js', 'plugins.js'), 'utf8').replace('{"name":"Prechargement","status":false', '{"name":"Prechargement","status":true'));
var carte = JSON.parse(fs.readFileSync(F('data', 'Map029.json'), 'utf8'));
carte.encounterList = [{ regionSet: [], troopId: 1, weight: 10 }];
fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(carte));
var troupe1 = JSON.parse(fs.readFileSync(copie.vrai('data', 'Troops.json'), 'utf8'))[1];
var ennemi = JSON.parse(fs.readFileSync(copie.vrai('data', 'Enemies.json'), 'utf8'))[troupe1.members[0].enemyId];

(async function () {
    var srv = null, navigateur = null, vrais = [hache(copie.vrai('js', 'plugins.js')), hache(copie.vrai('data', 'Map029.json'))];
    try {
        srv = await copie.serveur();
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        async function jeu(original, demandes) {
            var p = await (await navigateur.newContext({ viewport: { width: 816, height: 624 } })).newPage();
            if (original) await p.route('**/js/plugins.js', function (r) { r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(copie.vrai('js', 'plugins.js'), 'utf8') }); });
            p.on('request', function (r) { demandes.push(decodeURIComponent(r.url().replace(/^.*\/jeu\//, ''))); });
            await p.goto('http://localhost:' + srv.port + '/jeu/index.html', { waitUntil: 'domcontentloaded', timeout: 120000 });
            await p.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active; }, null, { timeout: 180000 });
            await p.evaluate(function () { DataManager.setupNewGame(); $gamePlayer.reserveTransfer(29, 20, 13, 2, 0); SceneManager.goto(Scene_Map); });
            await p.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && $gameMap.mapId() === 29; }, null, { timeout: 60000 });
            return p;
        }
        var demandes = [];
        var page = await jeu(false, demandes);

        titre('① dans la Ville');
        await page.waitForFunction(function () { return window.Prechargement && Prechargement.voisinesVues && Prechargement.voisinesVues.length >= 4; }, null, { timeout: 60000 });
        var etat = await page.evaluate(function () {
            var v = Prechargement.voisines(), ts = [];
            return { voisines: v, vues: Prechargement.voisinesVues.slice().sort(), reserve: Prechargement.reserve.slice(), visite: $gameMap.mapId() };
        });
        var tuilesVoisines = [];
        etat.voisines.forEach(function (id) {
            var m = JSON.parse(fs.readFileSync(copie.vrai('data', 'Map' + String(id).padStart(3, '0') + '.json'), 'utf8'));
            var ts = JSON.parse(fs.readFileSync(copie.vrai('data', 'Tilesets.json'), 'utf8'))[m.tilesetId];
            ts.tilesetNames.filter(Boolean).forEach(function (n) { if (tuilesVoisines.indexOf(n) < 0) tuilesVoisines.push(n); });
        });
        var mapsDemandees = etat.voisines.filter(function (id) { return demandes.indexOf('data/Map' + String(id).padStart(3, '0') + '.json') >= 0; });
        var tuilesDemandees = tuilesVoisines.filter(function (n) { return demandes.some(function (d) { return d.indexOf('img/tilesets/' + n + '.png') === 0; }); });
        verifier(etat.voisines.length === 4 && mapsDemandees.length === 4 && etat.visite === 29, 'dans la Ville : ses 4 premières voisines (' + etat.voisines.join(', ') + ') lues sans y aller');
        verifier(tuilesDemandees.length === tuilesVoisines.length && etat.reserve.some(function (r) { return /^Character\//.test(r); }), 'leurs tuiles (' + tuilesDemandees.length + ') et les personnages de leurs événements demandés d\'avance');
        verifier(etat.reserve.some(function (r) { return r === 'SvEnemy/' + ennemi.battlerName || r === 'Enemy/' + ennemi.battlerName; }) && demandes.some(function (d) { return d.indexOf(ennemi.battlerName + '.png') >= 0; }), 'l\'ennemi de la rencontre (« ' + ennemi.name + ' », ' + ennemi.battlerName + ') demandé d\'avance');

        titre('② en allant sur une voisine');
        var cible = etat.voisines[0], avantVoyage = demandes.length;
        await page.evaluate(function (c) { $gamePlayer.reserveTransfer(c, 5, 5, 2, 0); }, cible);
        await page.waitForFunction(function (c) { return $gameMap.mapId() === c && SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && Prechargement.derniere === c; }, cible, { timeout: 60000 });
        var apres = await page.evaluate(function () { return { reserve: Prechargement.reserve.slice(), tuiles: $gameMap.tileset().tilesetNames.filter(Boolean) }; });
        var redemandees = apres.tuiles.filter(function (n) { return demandes.slice(avantVoyage).some(function (d) { return d.indexOf('img/tilesets/' + n + '.png') === 0; }); });
        verifier(!apres.reserve.some(function (r) { return r === 'SvEnemy/' + ennemi.battlerName; }) && redemandees.length === 0,
            'sur la carte ' + cible + ' : la réservation de la Ville rendue (son ennemi n\'y est plus), et ses tuiles n\'ont pas été redemandées — elles étaient déjà là');

        titre('③ contre-épreuve : éteint');
        await page.close();
        var d2 = [], p2 = await jeu(true, d2);
        await p2.waitForTimeout(4000);
        var off = await p2.evaluate(function () { return typeof window.Prechargement; });
        var lues = etat.voisines.filter(function (id) { return d2.indexOf('data/Map' + String(id).padStart(3, '0') + '.json') >= 0; });
        // AlleesEtVenues lit déjà les cartes voisines pour ses habitants (leurs fichiers) : on regarde leurs IMAGES
        console.log('    (éteint : cartes voisines lues par d\'autres plugins : ' + (lues.join(', ') || 'aucune') + ')');
        var tilesets = JSON.parse(fs.readFileSync(copie.vrai('data', 'Tilesets.json'), 'utf8'));
        var tuilesVille = tilesets[carte.tilesetId].tilesetNames.filter(Boolean);
        var etrangeres = tuilesVoisines.filter(function (n) { return tuilesVille.indexOf(n) < 0 && d2.some(function (d) { return d.indexOf('img/tilesets/' + n + '.png') === 0; }); });
        verifier(off === 'undefined' && etrangeres.length === 0, 'le vrai plugins.js (éteint) : pas de Prechargement, aucune tuile des voisines chargée d\'avance' + (etrangeres.length ? ' — ' + etrangeres.join(', ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('js', 'plugins.js')) === vrais[0] && hache(copie.vrai('data', 'Map029.json')) === vrais[1], 'le vrai projet : plugins.js et la Ville intacts');
        copie.nettoyer();
        T.fin();
    }
})();
