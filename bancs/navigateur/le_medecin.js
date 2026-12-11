/*
 * LE MÉDECIN DU JEU (Studio → 🩺), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Le
 * médecin lit tout le projet et dit ce qui plante, pourquoi, où et comment
 * corriger. Le banc travaille sur une copie du projet (_copie_du_projet.js) où
 * il plante exprès des défauts, et vérifie que chacun est trouvé, expliqué, et
 * qu'il disparaît une fois réparé (contre-épreuve) :
 *
 *   ① la vraie base : la formule de « Relève-toi. » (98) est trouvée, bloquante,
 *     avec « Base de données → Compétences → n° 98 »
 *   ② plantés : une troupe qui vise un ennemi qui n'existe pas, une image
 *     d'ennemi absente, un plugin allumé sans fichier, un plugin allumé qui ne
 *     se compile pas, une compétence apprise dont le type n'est jamais ouvert —
 *     chacun trouvé, rangé dans sa sorte, avec où et comment ; le même type
 *     ouvert par une arme n'est pas accusé
 *   ③ réparés, ils ne sont plus là
 *   ④ « C'est voulu » range un constat à part, et le défait
 *   ⑤ les bancs rapides : un échec connu (dans la référence) n'est pas nouveau,
 *     un échec qui n'y est pas l'est ; un banc qui passe, passe
 *   ⑥ la chasse dans le vrai jeu reçoit ses parties et l'adresse du jeu
 *   ⑦ la page : les chiffres, un constat et son « où », « C'est voulu »,
 *     Demander, les bancs rapides et leur échec nouveau
 *
 *   node bancs/navigateur/le_medecin.js
 */
'use strict';
var fs = require('fs'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({
    nom: 'banc_medecin',
    ouvrir: ['js', 'js/plugins', 'data', 'studio', 'bancs', 'bancs/navigateur'],
    copier: ['js/plugins.js', 'data/Troops.json', 'data/Enemies.json', 'data/Skills.json'],
    sauf: ['studio/medecin.json', 'studio/medecin_reference.json', 'studio/historique.json', 'docs']
});
var F = copie.F;
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8')); }
function ecrireData(n, d) { fs.writeFileSync(F('data', n + '.json'), JSON.stringify(d)); }

// les bancs rapides de la copie : seulement les nôtres (et la chasse statique)
fs.readdirSync(F('bancs')).forEach(function (n) { if (/\.js$/.test(n) && n !== '23_chasse_aux_bugs.js') fs.unlinkSync(F('bancs', n)); });
fs.writeFileSync(F('bancs', '1_passe.js'), "console.log('  ✓ tout va bien');\nconsole.log('  3 contrôles passés · 0 échec(s)');\n");
fs.writeFileSync(F('bancs', '2_connu.js'), "console.log('  ✗ un vieux défaut connu  —  depuis 12 jours');\nconsole.log('  1 contrôles passés · 1 échec(s)');\nprocess.exit(1);\n");
fs.writeFileSync(F('bancs', '3_nouveau.js'), "console.log('  ✗ un vieux défaut connu  —  7');\nconsole.log('  ✗ cassé aujourd\\'hui');\nconsole.log('  0 contrôles passés · 2 échec(s)');\nprocess.exit(1);\n");
fs.mkdirSync(F('docs'));
var refVraie = lireJ(copie.vrai('studio', 'medecin_reference.json')).bancs;
fs.writeFileSync(F('studio', 'medecin_reference.json'), JSON.stringify({ bancs: { '2_connu.js': ['un vieux défaut connu'], '3_nouveau.js': ['un vieux défaut connu'], '23_chasse_aux_bugs.js': refVraie['23_chasse_aux_bugs.js'] } }));
fs.unlinkSync(F('bancs', 'navigateur', 'la_chasse_aux_bugs.js'));
fs.writeFileSync(F('bancs', 'navigateur', 'la_chasse_aux_bugs.js'), "console.log('parties : ' + process.argv.slice(2).join(' ') + ' · jeu : ' + process.env.ETT_URL);\n");

(async function () {
    var srv = null, navigateur = null;
    var avant = { p: fs.readFileSync(copie.vrai('js', 'plugins.js')), t: fs.readFileSync(copie.vrai('data', 'Troops.json')), s: fs.readFileSync(copie.vrai('data', 'Skills.json')) };
    try {
        srv = await copie.serveur();
        var get = function (c) { return Copie.requete(srv.port, 'GET', c); }, post = function (c, d) { return Copie.requete(srv.port, 'POST', c, d); };

        titre('① la vraie base');
        var r = (await get('/api/medecin')).json;
        var f98 = r.constats.find(function (c) { return /^Compétence 98 /.test(c.lieu) && /ne se compile pas/.test(c.quoi); });
        verifier(f98 && f98.gravite === 'bloquant' && !f98.demo && f98.categorie === 'Script cassé', 'la formule de « Relève-toi. » (98) : bloquante, « Script cassé »', f98);
        verifier(f98 && f98.ou === 'Base de données (F9) → Compétences → n° 98' && /return \(\); »/.test(f98.corriger), 'où : « Base de données (F9) → Compétences → n° 98 », et comment', f98 && f98.ou);
        var carte = r.constats.find(function (c) { return /^Carte \d+ « .* » év\.\d+/.test(c.lieu); });
        verifier(carte && /^Carte \d+ « .+ » \(liste des cartes, à gauche\) → événement \d+/.test(carte.ou), 'un défaut sur une carte dit la carte et l\'événement à ouvrir', carte && carte.ou);
        verifier(r.compte.bloquant === r.constats.filter(function (c) { return c.gravite === 'bloquant' && !c.demo && !c.voulu; }).length, 'les chiffres comptent bien (' + JSON.stringify(r.compte) + ')');

        titre('② des défauts plantés');
        var tr = lireJ(F('data', 'Troops.json')), en = lireJ(F('data', 'Enemies.json')), sk = lireJ(F('data', 'Skills.json'));
        var t1 = tr[1].members[0].enemyId; tr[1].members[0].enemyId = 99999; ecrireData('Troops', tr);
        var img = en[1].battlerName; en[1].battlerName = '_image_absente_du_banc'; ecrireData('Enemies', en);
        var cls = lireJ(F('data', 'Classes.json'))[1];
        var appris = cls.learnings.map(function (l) { return sk[l.skillId]; }).filter(function (s) { return s && s.stypeId; });
        var sA = appris[0], sB = appris[1], typeA = sA.stypeId, typeB = sB.stypeId;
        sk[sA.id].stypeId = 77; sk[sB.id].stypeId = 11;   // 77 : jamais ouvert ; 11 : ouvert par une arme (67)
        ecrireData('Skills', sk);
        var pj = fs.readFileSync(F('js', 'plugins.js'), 'utf8');
        fs.writeFileSync(F('js', 'plugins', '_PluginCasseBanc.js'), 'var x = (;\n');
        fs.writeFileSync(F('js', 'plugins.js'), pj.replace(/\n\];\s*$/, ',\n{"name":"_PluginAbsentBanc","status":true,"description":"","parameters":{}},\n{"name":"_PluginCasseBanc","status":true,"description":"","parameters":{}}\n];\n'));
        r = (await get('/api/medecin')).json;
        function trouve(re, quoi) { return r.constats.find(function (c) { return re.test(c.lieu) && (!quoi || quoi.test(c.quoi)); }); }
        var c1 = trouve(/^Troupe 1 /, /99999 n'existe pas/);
        verifier(c1 && c1.gravite === 'bloquant' && c1.categorie === 'Référence vers rien' && /Troupes → n° 1/.test(c1.ou), 'la troupe 1 vise l\'ennemi 99999 : « Référence vers rien », Troupes → n° 1', c1);
        var c2 = trouve(/^Ennemi 1 /, /_image_absente_du_banc/);
        verifier(c2 && c2.categorie === 'Fichier manquant' && /Failed to load/.test(c2.pourquoi), 'l\'image absente de l\'ennemi 1 : « Fichier manquant », et pourquoi', c2);
        var c3 = trouve(/^Plugin _PluginAbsentBanc/);
        verifier(c3 && c3.gravite === 'bloquant' && /introuvable/.test(c3.quoi) && /Plugins/.test(c3.ou), 'un plugin allumé sans fichier : bloquant, à voir dans 🧩 Plugins', c3);
        var c4 = trouve(/^Plugin _PluginCasseBanc/);
        verifier(c4 && c4.gravite === 'bloquant' && /ne se compile pas/.test(c4.quoi), 'un plugin allumé qui ne se compile pas : bloquant', c4);
        var c5 = trouve(new RegExp('^Compétence ' + sA.id + ' '), /jamais ouvert/);
        verifier(c5 && c5.categorie === 'Compétence invisible' && /classe 1/.test(c5.quoi) && /Traits/.test(c5.corriger), 'une compétence apprise au type jamais ouvert : « Compétence invisible »', c5);
        verifier(!trouve(new RegExp('^Compétence ' + sB.id + ' '), /jamais ouvert/), 'contre-épreuve : le type 11, ouvert par une arme, n\'est pas accusé');

        titre('③ réparés, ils partent');
        tr[1].members[0].enemyId = t1; ecrireData('Troops', tr);
        en[1].battlerName = img; ecrireData('Enemies', en);
        sk[sA.id].stypeId = typeA; sk[sB.id].stypeId = typeB; ecrireData('Skills', sk);
        fs.writeFileSync(F('js', 'plugins.js'), pj);
        r = (await get('/api/medecin')).json;
        verifier(!trouve(/^Troupe 1 /, /99999/) && !trouve(/^Ennemi 1 /, /_image_absente/) && !trouve(/^Plugin _Plugin/) && !trouve(new RegExp('^Compétence ' + sA.id + ' '), /jamais ouvert/), 'plus aucun des défauts plantés');
        verifier(r.compte.bloquant === 1, 'il ne reste que la formule de 98 en bloquant (' + r.compte.bloquant + ')');

        titre('④ « C\'est voulu »');
        var av = r.compte;
        var x = await post('/api/medecin/voulu', { id: f98.id, voulu: true, texte: 'banc' });
        r = (await get('/api/medecin')).json;
        verifier(x.code === 200 && r.compte.bloquant === av.bloquant - 1 && r.compte.voulus === av.voulus + 1 && r.constats.find(function (c) { return c.id === f98.id; }).voulu, 'rangé : un bloquant de moins, un voulu de plus');
        verifier(lireJ(F('studio', 'medecin.json')).voulus[f98.id], 'gardé dans studio/medecin.json');
        await post('/api/medecin/voulu', { id: f98.id, voulu: false });
        r = (await get('/api/medecin')).json;
        verifier(r.compte.bloquant === av.bloquant && !r.constats.find(function (c) { return c.id === f98.id; }).voulu, 'défait : revenu comme avant');

        titre('⑤ les bancs rapides');
        var t = (await post('/api/medecin/bancs', {})).json;
        var fin = await Copie.attendre(async function () { var y = (await get('/api/panneau/tache?id=' + t.id)).json; return /fini|échec/.test(y.etat) && y; }, 60000);
        var b = fin.resultat, par = {}; (b && b.bancs || []).forEach(function (z) { par[z.banc] = z; });
        verifier(par['1_passe.js'] && par['1_passe.js'].reussi && par['1_passe.js'].passes === 3, 'un banc qui passe : ✓ 3 contrôles', par['1_passe.js']);
        verifier(par['2_connu.js'] && !par['2_connu.js'].reussi && par['2_connu.js'].nouveaux.length === 0 && par['2_connu.js'].connus === 1, 'un échec dans la référence n\'est pas nouveau (même si son détail a changé)', par['2_connu.js']);
        verifier(par['3_nouveau.js'] && par['3_nouveau.js'].nouveaux.length === 1 && /cassé aujourd'hui/.test(par['3_nouveau.js'].nouveaux[0]), 'un échec qui n\'y est pas est nouveau, et seulement lui', par['3_nouveau.js']);
        verifier(par['23_chasse_aux_bugs.js'] && !par['23_chasse_aux_bugs.js'].reussi && par['23_chasse_aux_bugs.js'].nouveaux.length === 0, 'la chasse statique compte parmi eux (elle échoue sur la formule de 98, déjà connue)', par['23_chasse_aux_bugs.js']);
        verifier(lireJ(F('studio', 'medecin.json')).bancs.bancs.length === 4, 'le bilan est gardé pour la prochaine visite');

        titre('⑥ la chasse dans le vrai jeu');
        x = await post('/api/medecin/chasse', { parties: [] });
        verifier(x.code === 400, 'sans partie : refusée', x.json);
        t = (await post('/api/medecin/chasse', { parties: ['cartes', 'combats', 'rien'] })).json;
        fin = await Copie.attendre(async function () { var y = (await get('/api/panneau/tache?id=' + t.id)).json; return /fini|échec/.test(y.etat) && y; }, 30000);
        verifier(fin.sortie.some(function (l) { return l === 'parties : cartes combats · jeu : http://127.0.0.1:' + srv.port + '/jeu'; }), 'elle reçoit ses parties (pas « rien ») et l\'adresse du jeu', fin.sortie);

        titre('⑦ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await navigateur.newPage({ viewport: { width: 1300, height: 900 } });
        var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
        var U = 'http://127.0.0.1:' + srv.port;
        await page.goto(U + '/');
        verifier(await page.locator('a[href="/medecin"]').count() === 1, 'l\'accueil du Studio a la carte du médecin');
        await page.goto(U + '/medecin');
        await page.waitForSelector('.constat');
        var chiffre = await page.locator('.chiffre').first().locator('b').textContent();
        verifier(chiffre === '1', 'les chiffres : 1 bloquant', chiffre);
        var texte = await page.locator('.constat').first().textContent();
        verifier(/Compétence 98/.test(texte) && /📍 Base de données \(F9\) → Compétences → n° 98/.test(texte), 'le constat et son « où »', texte.slice(0, 200));
        await page.locator('.constat').first().locator('button', { hasText: 'voulu' }).click();
        await page.waitForFunction(function () { return document.querySelector('.chiffre b').textContent === '0'; });
        verifier(true, '« C\'est voulu » depuis la page : 0 bloquant');
        await page.locator('.chiffre', { hasText: 'Voulus' }).click();
        await page.locator('.constat').first().locator('button', { hasText: 'Plus voulu' }).click();
        await page.locator('.chiffre').first().click();
        await page.waitForFunction(function () { return document.querySelector('.chiffre b').textContent === '1'; });
        verifier(true, '« Plus voulu » : revenu');
        await page.locator('.constat').first().locator('button', { hasText: '📝' }).click();
        await page.fill('#dcTexte', 'Corrige la formule de Relève-toi');
        await page.click('#dcEnvoyer');
        await page.waitForSelector('#dcResultat', { state: 'visible' });
        verifier(/Corrige la formule de Relève-toi/.test(fs.readFileSync(F('docs', 'DEMANDES.md'), 'utf8')) && /Compétence 98/.test(fs.readFileSync(F('docs', 'DEMANDES.md'), 'utf8')), '📝 Demander : écrit, avec le constat');
        await page.click('#modaleDemandeCommune button:has-text("Fermer")');
        await page.click('#btnBancs');
        await page.waitForFunction(function () { return /Aucun échec nouveau|échec nouveau/.test(document.getElementById('bilanBancs').textContent); }, null, { timeout: 60000 });
        var bil = await page.textContent('#bilanBancs');
        verifier(/1 banc\(s\) avec un échec nouveau/.test(bil) && /nouveau : ✗ cassé aujourd'hui/.test(bil), 'les bancs rapides depuis la page : l\'échec nouveau en rouge', bil.slice(0, 200));
        verifier(erreursPage.length === 0, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        copie.nettoyer();
        verifier(fs.readFileSync(copie.vrai('js', 'plugins.js')).equals(avant.p) && fs.readFileSync(copie.vrai('data', 'Troops.json')).equals(avant.t) && fs.readFileSync(copie.vrai('data', 'Skills.json')).equals(avant.s), 'le vrai projet est intact');
        T.fin();
    }
})();
