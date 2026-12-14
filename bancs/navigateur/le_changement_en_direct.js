/*
 * LE CHANGEMENT EN DIRECT — studio/direct.js et studio/pages/direct.js, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 3. Sur
 * une copie (data/ et js/ ouverts, Skills.json, Items.json et plugins.js copiés),
 * le vrai jeu servi par le Studio :
 *   ① le jeu servi par le Studio porte direct.js ; une page du Studio non ; le
 *     serveur voit un fichier changer et le dit (le canal)
 *   ② une compétence renommée dans Skills.json → le bandeau, puis le jeu se
 *     relance seul : même carte, même case, même direction, l'or, une variable,
 *     un interrupteur, l'équipe — et le nouveau nom
 *   ③ en combat : il attend (« après le combat ») ; le combat fini, il relance
 *   ④ un réglage de plugin changé dans plugins.js : relu après la relance
 *   ⑤ « Jamais » : il le dit, il ne relance pas ; « Pas cette fois » : rien
 *   ⑥ un compte Joueur n'a pas le changement en direct (403)
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_changement_en_direct.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_direct', ouvrir: ['studio', 'data', 'js'], copier: ['data/Skills.json', 'data/Items.json', 'js/plugins.js'],
                    sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });
var F = copie.F;
var SECRETS = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_direct_comptes_'));
process.env.STUDIO_COMPTES = path.join(SECRETS, 'comptes.json');
process.env.STUDIO_SESSIONS = path.join(SECRETS, 'sessions.json');
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
// changer une fiche dans un fichier de RPG Maker (une fiche par ligne)
function changerFiche(fichier, id, f) {
    var t = fs.readFileSync(fichier, 'utf8'), eol = t.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
    var l = t.split(eol), i = l.findIndex(function (x) { return x.indexOf('{"id":' + id + ',') === 0; });
    var v = JSON.parse(l[i].replace(/,$/, '')); f(v);
    l[i] = JSON.stringify(v) + (/,$/.test(l[i]) ? ',' : '');
    fs.writeFileSync(fichier, l.join(eol));
}

(async function () {
    var srv = null, navigateur = null;
    var vrais = ['data/Skills.json', 'data/Items.json', 'js/plugins.js'].map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); });
    try {
        srv = await copie.serveur();
        var base = 'http://localhost:' + srv.port;

        titre('① le jeu servi porte direct.js, le serveur surveille');
        var jeu = (await Copie.requete(srv.port, 'GET', '/jeu/index.html')).texte, essai = (await Copie.requete(srv.port, 'GET', '/essai/index.html')).texte;
        var studio = (await Copie.requete(srv.port, 'GET', '/quetes')).texte, etat = (await Copie.requete(srv.port, 'GET', '/api/direct')).json;
        verifier(/\/pages\/direct\.js/.test(jeu) && /\/pages\/direct\.js/.test(essai) && !/\/pages\/direct\.js/.test(studio) && etat.actif && etat.surveille >= 2,
            '/jeu/ et /essai/ le portent, une page du Studio non ; le serveur surveille data/ et js/');

        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var ctx = await navigateur.newContext({ viewport: { width: 816, height: 624 } });
        await ctx.addInitScript(function () { window.__directBanc = true; });
        var page = await ctx.newPage();
        var erreurs = []; page.on('pageerror', function (e) { erreurs.push(e.message); });
        await page.goto(base + '/jeu/index.html');
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active && window.Direct && Direct.actif; }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gamePlayer.reserveTransfer(29, 20, 13, 4, 2); SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && $gameMap.mapId() === 29; }, null, { timeout: 60000 });
        var avant = await page.evaluate(function () {
            $gameParty.gainGold(777 - $gameParty.gold()); $gameVariables.setValue(889, 3); $gameSwitches.setValue(901, true); $gamePlayer.setDirection(4);
            return { equipe: $gameParty._actors.join(), nom: $dataSkills[1].name };
        });

        titre('② une compétence renommée : la relance qui garde la partie');
        changerFiche(F('data', 'Skills.json'), 1, function (s) { s.name = 'Attaque du banc'; });
        await page.waitForFunction(function () { var b = document.getElementById('bandeauDirect'); return b && /compétences/.test(b.textContent); }, null, { timeout: 15000 });
        verifier(true, 'le bandeau : « 🔄 Changé : les compétences — le jeu se relance en gardant ta partie… »');
        await page.waitForFunction(function () { try { return window.Direct && Direct.reprise && SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && $gameMap.mapId() === 29; } catch (e) { return false; } }, null, { timeout: 120000 });
        var apres = await page.evaluate(function () {
            return { carte: $gameMap.mapId(), x: $gamePlayer.x, y: $gamePlayer.y, d: $gamePlayer.direction(), or: $gameParty.gold(), v: $gameVariables.value(889), s: $gameSwitches.value(901),
                     equipe: $gameParty._actors.join(), nom: $dataSkills[1].name, actifDeNouveau: Direct.actif || true };
        });
        verifier(apres.x === 20 && apres.y === 13 && apres.d === 4 && apres.or === 777 && apres.v === 3 && apres.s === true && apres.equipe === avant.equipe,
            'relancé : la Ville, (20, 13), tourné à gauche, 777 G, la variable 889 = 3, l\'interrupteur 901, la même équipe');
        verifier(avant.nom !== 'Attaque du banc' && apres.nom === 'Attaque du banc', 'et la compétence 1 s\'appelle maintenant « ' + apres.nom + ' » (avant : « ' + avant.nom + ' »)');
        await page.waitForFunction(function () { try { return Direct.actif; } catch (e) { return false; } }, null, { timeout: 30000 });

        titre('③ en combat, il attend');
        await page.evaluate(function () { BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && !SceneManager.isSceneChanging(); }, null, { timeout: 60000 });
        changerFiche(F('data', 'Items.json'), 1, function (o) { o.name = 'Potion du banc'; });
        await page.waitForFunction(function () { var b = document.getElementById('bandeauDirect'); return b && /après le combat/.test(b.textContent); }, null, { timeout: 15000 });
        await page.waitForTimeout(4000);
        var toujoursEnCombat = await page.evaluate(function () { return SceneManager._scene instanceof Scene_Battle && $dataItems[1].name; });
        verifier(toujoursEnCombat && toujoursEnCombat !== 'Potion du banc', 'en combat : « le jeu se relancera après le combat », et rien ne bouge (4 s plus tard, toujours en combat)');
        await page.evaluate(function () { BattleManager.abort(); });   // la fuite : le combat finit comme dans le jeu
        await page.waitForFunction(function () { try { return window.$dataItems && $dataItems[1].name === 'Potion du banc' && SceneManager._scene instanceof Scene_Map && $gameMap.mapId() === 29; } catch (e) { return false; } }, null, { timeout: 120000 });
        verifier(true, 'le combat fini : relancé, de retour dans la Ville, « Potion du banc »');
        await page.waitForFunction(function () { try { return Direct.actif; } catch (e) { return false; } }, null, { timeout: 30000 });

        titre('④ un réglage de plugin');
        var avantParam = await page.evaluate(function () { return PluginManager.parameters('RapportDeCombat').toursMin; });
        var pj = fs.readFileSync(F('js', 'plugins.js'), 'utf8');
        fs.writeFileSync(F('js', 'plugins.js'), pj.replace(/("name":"RapportDeCombat"[^\n]*?"toursMin":")(\d+)(")/, '$17$3'));
        await page.waitForFunction(function () { try { return PluginManager.parameters('RapportDeCombat').toursMin === '7' && SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging() && Direct.reprise; } catch (e) { return false; } }, null, { timeout: 120000 });
        verifier(avantParam !== '7', 'plugins.js : « toursMin » de RapportDeCombat ' + avantParam + ' → 7, relu par le jeu après la relance');
        await page.waitForFunction(function () { try { return Direct.actif; } catch (e) { return false; } }, null, { timeout: 30000 });

        titre('⑤ « Jamais », « Pas cette fois »');
        var relancesAvant = await page.evaluate(function () { Direct.choisir('jamais'); window.__marque = 'pas relancé'; return true; });
        changerFiche(F('data', 'Skills.json'), 1, function (s) { s.name = 'Attaque jamais'; });
        await page.waitForFunction(function () { var b = document.getElementById('bandeauDirect'); return b && /Relance le jeu pour le voir/.test(b.textContent); }, null, { timeout: 15000 });
        await page.waitForTimeout(4000);
        var jamais = await page.evaluate(function () { return window.__marque === 'pas relancé' && $dataSkills[1].name; });
        verifier(jamais === 'Attaque du banc', '« Jamais » : il le dit (« relance le jeu pour le voir »), le jeu ne bouge pas');
        await page.evaluate(function () { Direct.choisir('toujours'); });
        changerFiche(F('data', 'Skills.json'), 1, function (s) { s.name = 'Attaque refusée'; });
        await page.waitForFunction(function () { var b = document.getElementById('bandeauDirect'); return b && b.style.display !== 'none' && /Pas cette fois/.test(b.textContent) && /compétences/.test(b.textContent); }, null, { timeout: 15000 });
        await page.evaluate(function () { Array.prototype.filter.call(document.querySelectorAll('#bandeauDirect button'), function (b) { return /Pas cette fois/.test(b.textContent); })[0].click(); });
        await page.waitForTimeout(4000);
        verifier(await page.evaluate(function () { return window.__marque === 'pas relancé'; }), '« Pas cette fois » : pas de relance');
        verifier(!erreurs.length, 'aucune erreur dans le jeu' + (erreurs.length ? ' : ' + erreurs.slice(0, 3).join(' | ') : ''));

        titre('⑥ un compte Joueur');
        var cree = await Copie.requete(srv.port, 'POST', '/api/acces/compte', { nom: 'Max', role: 'joueur', mdp: 'motdepasse-Max' });
        var ctxJ = await navigateur.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': '100.64.0.9' } });
        var pj2 = await ctxJ.newPage();
        await pj2.request.post(base.replace('localhost', '127.0.0.1') + '/api/acces/connexion', { data: { nom: 'Max', mdp: 'motdepasse-Max' } });
        var rj = await pj2.request.get(base.replace('localhost', '127.0.0.1') + '/api/direct');
        verifier(cree.code === 200 && rj.status() === 403, 'Max (joueur) : /api/direct répond 403 — son jeu n\'a pas le changement en direct');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        var apresVrais = ['data/Skills.json', 'data/Items.json', 'js/plugins.js'].map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); });
        verifier(apresVrais.join() === vrais.join(), 'le vrai projet : Skills.json, Items.json, plugins.js intacts');
        copie.nettoyer(); try { fs.rmSync(SECRETS, { recursive: true, force: true }); } catch (e) {}
        T.fin();
    }
})();
