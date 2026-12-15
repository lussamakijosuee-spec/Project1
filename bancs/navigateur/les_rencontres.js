/*
 * LES RENCONTRES — js/plugins/LesRencontres.js, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur « aucune carte du jeu n'a de rencontres aléatoires » :
 * « fais et corrige ». Les cartes ne sont pas touchées : les rencontres sont un
 * réglage. Dans le vrai jeu (le vrai plugins.js) :
 *   ① le réglage lu : la Caverne de Pierre (870, 871), le Marécage (865, 870),
 *     la Forêt (866, 867, 868, 869) ; « ×n » le poids ; une troupe inconnue
 *     laissée ; les villages sans rien
 *   ② la Forêt : 1 200 tirages comme MV — le Loup et l'Ours plus rares (≈ 1 sur 12)
 *   ③ une vraie rencontre dans la Caverne : le combat s'ouvre contre une troupe
 *     « Sortis de la faille », on peut fuir
 *   ④ une carte qui a ses propres rencontres les garde ; l'interrupteur les
 *     coupe ; pendant un événement, rien
 *   ⑤ les fichiers des cartes : intacts (aucune n'a de rencontre écrite)
 *
 *   node bancs/navigateur/les_rencontres.js
 */
'use strict';
var fs = require('fs');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_rencontres', ouvrir: ['studio'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });
var troupes = JSON.parse(fs.readFileSync(copie.vrai('data', 'Troops.json'), 'utf8'));

(async function () {
    var srv = null, navigateur = null;
    try {
        srv = await copie.serveur();
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await (await navigateur.newContext({ viewport: { width: 816, height: 624 } })).newPage();
        var erreurs = []; page.on('pageerror', function (e) { erreurs.push(e.message); });
        await page.goto('http://localhost:' + srv.port + '/jeu/index.html', { waitUntil: 'domcontentloaded', timeout: 120000 });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active; }, null, { timeout: 180000 });
        async function aller(c) {
            await page.evaluate(function (c) { if (!$gameParty.members().length || !$gameMap.mapId()) { DataManager.setupNewGame(); } $gamePlayer.reserveTransfer(c, 10, 10, 2, 0); if (!(SceneManager._scene instanceof Scene_Map)) SceneManager.goto(Scene_Map); }, c);
            await page.waitForFunction(function (c) { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && $gameMap.mapId() === c; }, c, { timeout: 60000 });
        }
        await aller(28);

        titre('① le réglage');
        var r = await page.evaluate(function () {
            function ids(c) { return LesRencontres.liste(c).map(function (e) { return e.troopId + '×' + e.weight; }).join(','); }
            var essai = LesRencontres.lire('12: 1, 2×3, abc | x: 4 | 13:99999');
            return { c28: ids(28), c49: ids(49), c31: ids(31), c29: ids(29), c33: ids(33), pas: $gameMap.encounterStep(), liste28: $gameMap.encounterList().length,
                     essai: JSON.stringify(essai), essai13: LesRencontres.table[13] };
        });
        verifier(r.c28 === '870×5,871×5' && r.c49 === '865×6,870×2' && r.c31 === '866×5,867×5,868×1,869×1' && r.c29 === '' && r.c33 === '' && r.pas === 30 && r.liste28 === 2,
            'Caverne ' + r.c28 + ' · Marécage ' + r.c49 + ' · Forêt ' + r.c31 + ' · Ville et Village de Pêche : rien · 30 pas');
        var e = JSON.parse(r.essai);
        verifier(e[12].length === 2 && e[12][1].weight === 3 && !e.x && e[13] && e[13][0].troopId === 99999, '« 12: 1, 2×3, abc | x: 4 » : 1 (poids 5) et 2 (poids 3), « abc » et « x » laissés');
        verifier([870, 871, 865, 866, 867, 868, 869].every(function (id) { return troupes[id] && /^Aurevel/.test(troupes[id].name); }), 'les 7 troupes « Aurevel » existent dans la base');

        titre('② la Forêt, 1 200 tirages');
        await aller(31);
        var t = await page.evaluate(function () { var n = {}; for (var i = 0; i < 1200; i++) { var id = $gamePlayer.makeEncounterTroopId(); n[id] = (n[id] || 0) + 1; } return n; });
        verifier((t[868] || 0) > 30 && t[868] < 180 && (t[869] || 0) > 30 && t[869] < 180 && t[866] > 350 && t[867] > 350, 'Araignées ' + t[866] + ', Serpents ' + t[867] + ', Loup ' + t[868] + ', Ours ' + t[869] + ' (attendu ≈ 500, 500, 100, 100)');

        titre('③ une vraie rencontre dans la Caverne');
        await aller(28);
        await page.evaluate(function () { $gamePlayer._encounterCount = 0; if ($gamePlayer.executeEncounter()) SceneManager.push(Scene_Battle); });   // ce que fait la carte (Scene_Map.updateEncounter)
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && !SceneManager.isSceneChanging(); }, null, { timeout: 60000 });
        var c = await page.evaluate(function () { return { troupe: $gameTroop._troopId, nom: $dataTroops[$gameTroop._troopId].name, fuite: BattleManager.canEscape(), ennemis: $gameTroop.members().map(function (e) { return e.name(); }) }; });
        verifier((c.troupe === 870 || c.troupe === 871) && c.fuite && c.ennemis.length >= 2, 'le combat s\'ouvre : « ' + c.nom + ' » (' + c.ennemis.join(', ') + '), on peut fuir');
        await page.evaluate(function () { BattleManager.abort(); $gameParty.onBattleEnd(); $gameTroop.onBattleEnd(); SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && !!window.$dataMap && SceneManager._scene.isActive(); }, null, { timeout: 60000 });

        titre('④ ce qui l\'empêche');
        var f = await page.evaluate(function () {
            var propre = $dataMap.encounterList; $dataMap.encounterList = [{ troopId: 1, weight: 10, regionSet: [] }];
            var garde = $gameMap.encounterList().map(function (e) { return e.troopId; }).join(',');
            $dataMap.encounterList = propre;
            $gameMap._interpreter.setup([{ code: 230, indent: 0, parameters: [600] }, { code: 0, indent: 0, parameters: [] }], 0);
            $gamePlayer._encounterCount = 0; var pendant = $gamePlayer.executeEncounter(); $gameMap._interpreter.clear();
            return { garde: garde, pendant: pendant };
        });
        verifier(f.garde === '1' && f.pendant === false, 'une carte avec ses propres rencontres (la troupe 1) les garde ; pendant un événement, aucune rencontre');
        verifier(!erreurs.length, 'aucune erreur dans le jeu' + (erreurs.length ? ' : ' + erreurs.slice(0, 3).join(' | ') : ''));

        titre('⑤ les cartes');
        var ecrites = [28, 31, 49].filter(function (id) { return (JSON.parse(fs.readFileSync(copie.vrai('data', 'Map' + String(id).padStart(3, '0') + '.json'), 'utf8')).encounterList || []).length; });
        verifier(!ecrites.length, 'la Caverne, la Forêt, le Marécage : aucune rencontre écrite dans leurs fichiers (tout est dans le réglage)');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        copie.nettoyer();
        T.fin();
    }
})();
