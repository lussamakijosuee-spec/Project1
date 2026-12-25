/*
 * LE MANUEL (Studio → 📚), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Le manuel
 * lit le projet à chaque visite : les balises des notes (où, exemples, qui les
 * lit, l'aide du plugin, CLAUDE.md), les commandes de plugin, le guide. Sur une
 * copie du projet (_copie_du_projet.js) :
 *
 *   ① les vraies balises : <Chant dégâts> (l'avatar, 30, LeChant), <unison item
 *     actors> (les duos, DoubleX), le bloc <Custom Passive Condition> (24 états)
 *   ② une balise plantée : lue par personne ; un plugin qui la lit, allumé puis
 *     éteint (contre-épreuve) ; son aide ; une balise offerte jamais utilisée
 *   ③ une commande de plugin plantée : lue par personne, puis par le plugin qui
 *     la teste ; un mot seulement cité ailleurs n'en fait pas un lecteur
 *   ④ le guide : un article ajouté à CLAUDE.md apparaît, sa balise le cite ; un
 *     mot en gras au début d'une phrase n'est pas un titre
 *   ⑤ la page : les trois onglets, la recherche, une fiche, les filtres
 *
 *   node bancs/navigateur/le_manuel.js
 */
'use strict';
var fs = require('fs'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({
    nom: 'banc_manuel',
    ouvrir: ['js', 'js/plugins', 'data', 'studio'],
    copier: ['js/plugins.js', 'data/Skills.json', 'data/CommonEvents.json', 'CLAUDE.md'],
    sauf: ['docs', 'studio/historique.json', 'studio/medecin.json']
});
var F = copie.F;
fs.mkdirSync(F('docs'));
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8')); }
var PJ = fs.readFileSync(F('js', 'plugins.js'), 'utf8');
function inscrire(actif) { fs.writeFileSync(F('js', 'plugins.js'), PJ.replace(/\n\];\s*$/, ',\n{"name":"ZZLecteurDuBanc","status":' + actif + ',"description":"","parameters":{}}\n];\n')); }

(async function () {
    var srv = null, navigateur = null;
    var avant = { p: fs.readFileSync(copie.vrai('js', 'plugins.js')), s: fs.readFileSync(copie.vrai('data', 'Skills.json')), c: fs.readFileSync(copie.vrai('CLAUDE.md')) };
    try {
        srv = await copie.serveur();
        var get = async function () { return (await Copie.requete(srv.port, 'GET', '/api/manuel')).json; };
        function bal(m, k) { return m.balises.find(function (b) { return b.cle === k; }); }

        titre('① les vraies balises');
        var m = await get();
        verifier(m.balises.length > 100 && m.guide.length > 50 && m.commandes.length > 20, 'lues : ' + m.balises.length + ' balises, ' + m.commandes.length + ' commandes, ' + m.guide.length + ' articles (' + m.duree + ' ms)');
        var b = bal(m, 'chant dégâts');
        verifier(b && b.compte.Ennemi === 1 && b.exemples[0].id === 824 && b.exemples[0].valeur === '30', '<Chant dégâts: 30> sur l\'ennemi 824', b && b.exemples);
        verifier(b && b.plugins.indexOf('LeChant') >= 0 && b.aide.some(function (a) { return a.plugin === 'LeChant'; }) && b.claude.length && b.desc, 'lue par LeChant, son aide, CLAUDE.md, sa description', b && { p: b.plugins, a: b.aide.length, c: b.claude.length });
        b = bal(m, 'unison item actors');
        verifier(b && b.compte['Compétence'] >= 6 && b.plugins.some(function (p) { return /Unison Item Config/.test(p); }), '<unison item actors> : les duos, lue par DoubleX', b && b.plugins);
        b = bal(m, 'custom passive condition');
        verifier(b && b.bloc && b.compte['État'] >= 20 && b.plugins.indexOf('YEP_AutoPassiveStates') >= 0 && /condition/.test(b.exemples[0].valeur), 'le bloc <Custom Passive Condition> : les états, YEP_AutoPassiveStates, son code', b && b.exemples[0]);

        titre('② une balise plantée');
        var sk = lireJ(F('data', 'Skills.json'));
        sk[1].note = (sk[1].note || '') + '\n<BaliseDuBanc: 7>\n<BaliseParenthese>\n<Image d\'essai: Sword>';
        fs.writeFileSync(F('data', 'Skills.json'), JSON.stringify(sk));
        m = await get(); b = bal(m, 'balisedubanc');
        verifier(b && b.total === 1 && b.compte['Compétence'] === 1 && b.exemples[0].valeur === '7' && !b.plugins.length, 'trouvée, lue par aucun plugin', b);
        fs.writeFileSync(F('js', 'plugins', 'ZZLecteurDuBanc.js'), [
            '/*:', ' * @plugindesc Le plugin du banc', ' * @help', ' * <BaliseDuBanc: n>', ' *   Fait trembler le banc n fois.', ' *', ' * <BaliseOfferteDuBanc>', ' *   Jamais utilisée.', ' *', ' * BANCMOT faire n', ' *   La commande du banc.', ' */',
            'var x = $dataSkills && $dataSkills[1] && $dataSkills[1].meta.BaliseDuBanc;',
            'var _pc = Game_Interpreter.prototype.pluginCommand;',
            'Game_Interpreter.prototype.pluginCommand = function (command, args) { if (command === \'BANCMOT\') return; _pc.apply(this, arguments); };',
            // les formes que le manuel ratait (2026-12-25) : une variable tirée de la commande, « !== », Galv, une expression rationnelle
            'var _pc2 = Game_Interpreter.prototype.pluginCommand;',
            'Game_Interpreter.prototype.pluginCommand = function (e, a) { var c = String(e).toUpperCase(); if (c !== \'BANCNON\') { _pc2.apply(this, arguments); } if (e.match(/BANCRE/i)) return; };',
            'var Galv = {pCmd: {}}; Galv.pCmd.BANCGALV = function () {};',
            'var y = ($dataSkills[1].meta || {}).BaliseParenthese;',
            'var z = /<\\s*(?:Image d\\\'essai|Bench Image)\\s*:/i;',
            'var cite = \'BANCCITE\';'].join('\n'));
        inscrire(true);
        m = await get(); b = bal(m, 'balisedubanc');
        verifier(b && b.plugins.indexOf('ZZLecteurDuBanc') >= 0 && b.aide.some(function (a) { return /Fait trembler le banc/.test(a.texte); }), 'un plugin allumé la lit : son nom, son aide', b && { p: b.plugins, a: b.aide });
        verifier(m.disponibles.some(function (d) { return d.cle === 'baliseoffertedubanc' && d.plugin === 'ZZLecteurDuBanc' && /Jamais utilisée/.test(d.aide); }), 'la balise offerte jamais utilisée est « disponible »');
        verifier(!m.disponibles.some(function (d) { return d.cle === 'balisedubanc'; }), 'contre-épreuve : la balise utilisée n\'est pas « disponible »');
        verifier(['baliseparenthese', "image d'essai"].every(function (k) { var x = bal(m, k); return x && x.plugins.indexOf('ZZLecteurDuBanc') >= 0; }), '« (meta || {}).X » et « <\\s*(?:Image d\'essai|…) » (une apostrophe ou un groupe) sont lues', ['baliseparenthese', "image d'essai"].map(function (k) { var x = bal(m, k); return x && x.plugins; }));
        inscrire(false);
        m = await get(); b = bal(m, 'balisedubanc');
        verifier(b && !b.plugins.length && b.eteints.indexOf('ZZLecteurDuBanc') >= 0, 'contre-épreuve : plugin éteint, elle n\'est plus lue (le plugin éteint est nommé)', b && { p: b.plugins, e: b.eteints });

        titre('③ une commande plantée');
        var ce = lireJ(F('data', 'CommonEvents.json'));
        ce[1].list.unshift({ code: 356, indent: 0, parameters: ['BANCMOT faire 3'] }, { code: 356, indent: 0, parameters: ['BANCCITE vite'] },
            { code: 356, indent: 0, parameters: ['BANCNON 1'] }, { code: 356, indent: 0, parameters: ['BANCRE 1'] }, { code: 356, indent: 0, parameters: ['BANCGALV 1'] });
        fs.writeFileSync(F('data', 'CommonEvents.json'), JSON.stringify(ce));
        m = await get();
        var c = m.commandes.find(function (x) { return x.mot === 'BANCMOT'; }), c2 = m.commandes.find(function (x) { return x.mot === 'BANCCITE'; });
        verifier(c && c.total === 1 && !c.plugins.length && c.eteints.indexOf('ZZLecteurDuBanc') >= 0 && /Événement commun 1 /.test(c.exemples[0].lieu), 'trouvée (événement commun 1), lue par aucun plugin allumé', c);
        inscrire(true);
        m = await get();
        c = m.commandes.find(function (x) { return x.mot === 'BANCMOT'; }); c2 = m.commandes.find(function (x) { return x.mot === 'BANCCITE'; });
        verifier(c && c.plugins.indexOf('ZZLecteurDuBanc') >= 0 && c.aide.some(function (a) { return /La commande du banc/.test(a.texte); }), 'plugin allumé : il la lit, son aide', c && { p: c.plugins, a: c.aide });
        verifier(c2 && !c2.plugins.length, 'contre-épreuve : « BANCCITE », seulement cité dans le plugin, n\'a pas de lecteur', c2 && c2.plugins);
        var formes = ['BANCNON', 'BANCRE', 'BANCGALV'].map(function (w) { var x = m.commandes.find(function (y) { return y.mot === w; }); return x && x.plugins.indexOf('ZZLecteurDuBanc') >= 0; });
        verifier(formes.every(Boolean), '« c !== \'X\' » (c tiré de la commande), « e.match(/X/i) », « Galv.pCmd.X » : lues', formes);
        inscrire(false); m = await get();
        formes = ['BANCNON', 'BANCRE', 'BANCGALV'].map(function (w) { var x = m.commandes.find(function (y) { return y.mot === w; }); return x && !x.plugins.length; });
        verifier(formes.every(Boolean), 'contre-épreuve : plugin éteint, ces trois-là n\'ont plus de lecteur', formes);
        inscrire(true);

        titre('④ le guide');
        fs.appendFileSync(F('CLAUDE.md'), '\n**Le test du banc** (2026-12-10) : `ZZLecteurDuBanc.js` lit `<BaliseDuBanc: 7>` sur la compétence 1.\n');
        m = await get();
        var a = m.guide.find(function (x) { return x.titre === 'Le test du banc'; });
        verifier(a && a.plugins.indexOf('ZZLecteurDuBanc') >= 0, 'l\'article ajouté apparaît, avec son plugin', a);
        b = bal(m, 'balisedubanc');
        verifier(b && b.claude.some(function (x) { return x.article === 'Le test du banc'; }), 'la balise cite l\'article qui la nomme');
        verifier(!m.guide.some(function (x) { return x.titre === 'couverture'; }) && m.guide.some(function (x) { return x.titre === 'Le chant'; }), 'contre-épreuve : « **couverture** sont retirés » n\'est pas un titre ; « **Le chant** (… » en est un');

        titre('⑤ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await navigateur.newPage({ viewport: { width: 1300, height: 900 } });
        var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
        var U = 'http://127.0.0.1:' + srv.port;
        await page.goto(U + '/');
        verifier(await page.locator('a[href="/manuel"]').count() === 1, 'l\'accueil a la carte du manuel');
        await page.goto(U + '/manuel');
        await page.waitForSelector('#listeBalises .item');
        await page.fill('#recherche', 'Chant dégâts');
        await page.waitForFunction(function () { var l = document.querySelectorAll('#listeBalises .item'); return l.length >= 1 && l.length < 10; });
        await page.locator('#listeBalises .item', { hasText: '<Chant dégâts' }).first().click();
        var fiche = await page.textContent('#ficheBalise');
        verifier(/Lue par : LeChant/.test(fiche) && /Ennemi 824/.test(fiche) && /Ce que CLAUDE\.md en dit/.test(fiche), 'chercher, ouvrir : lue par LeChant, l\'exemple, CLAUDE.md', fiche.slice(0, 200));
        await page.fill('#recherche', 'BaliseDuBanc');
        await page.selectOption('#filtreEtat', 'lue');
        await page.waitForFunction(function () { return document.querySelectorAll('#listeBalises .item').length === 1; });
        await page.selectOption('#filtreEtat', 'dispo');
        await page.fill('#recherche', 'BaliseOfferte');
        await page.waitForFunction(function () { return /BaliseOfferteDuBanc/.test(document.getElementById('listeBalises').textContent); });
        verifier(true, 'les filtres : lues, disponibles');
        await page.click('#onglets button[data-o="commandes"]');
        await page.fill('#recherche', 'BANCMOT');
        await page.waitForFunction(function () { return /BANCMOT/.test(document.getElementById('listeCommandes').textContent); });
        await page.locator('#listeCommandes .item').first().click();
        verifier(/Lue par : ZZLecteurDuBanc/.test(await page.textContent('#ficheCommande')), 'l\'onglet des commandes : BANCMOT, lue par le plugin du banc');
        await page.click('#onglets button[data-o="guide"]');
        await page.fill('#recherche', 'test du banc');
        await page.waitForFunction(function () { return document.querySelectorAll('#articles .article').length >= 1 && document.querySelector('#articles mark'); });
        verifier(/Le test du banc/.test(await page.textContent('#articles')), 'le guide : chercher, l\'article, surligné');
        verifier(erreursPage.length === 0, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        copie.nettoyer();
        verifier(fs.readFileSync(copie.vrai('js', 'plugins.js')).equals(avant.p) && fs.readFileSync(copie.vrai('data', 'Skills.json')).equals(avant.s) && fs.readFileSync(copie.vrai('CLAUDE.md')).equals(avant.c) && !fs.existsSync(copie.vrai('js', 'plugins', 'ZZLecteurDuBanc.js')), 'le vrai projet est intact');
        T.fin();
    }
})();
