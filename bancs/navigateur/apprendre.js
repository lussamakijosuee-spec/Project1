/*
 * 📘 APPRENDRE — studio/apprendre.js, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 9, son
 * parcours pour le bac. Sur une copie (studio/ et js/plugins/ ouverts) :
 *   ① chaque extrait de chaque leçon est retrouvé dans le vrai fichier (sinon,
 *     la leçon ment : ce contrôle échoue le jour où un passage cité change) ;
 *     un passage planté qui n'existe pas est dit « a changé », jamais inventé
 *   ② la progression : lu, « je savais », « à revoir », par personne (ce PC =
 *     JOKO ; Léa a la sienne) ; la révision met « à revoir » en tête ; refus
 *   ③ les exercices : /bonjour pas encore fait → ses ✗ ; « mon premier plugin »
 *     écrit dans la copie → réussi ; un plugin sans l'appel à l'ancienne
 *     fonction → le ✗ qui le dit
 *   ④ la page : une leçon et son code (numéros de ligne), une question marquée,
 *     la barre qui avance, la révision ; la carte sur l'accueil
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/apprendre.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_apprendre', ouvrir: ['studio', 'js', 'js/plugins'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json', 'studio/apprendre.json'] });
var F = copie.F;
var SECRETS = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_apprendre_comptes_'));
process.env.STUDIO_COMPTES = path.join(SECRETS, 'comptes.json');
process.env.STUDIO_SESSIONS = path.join(SECRETS, 'sessions.json');

(async function () {
    var srv = null, navigateur = null;
    var vraiProgres = fs.existsSync(copie.vrai('studio', 'apprendre.json')) ? fs.readFileSync(copie.vrai('studio', 'apprendre.json'), 'utf8') : 'absent';
    var vraiPlugin = fs.existsSync(copie.vrai('js', 'plugins', 'MonPremierPlugin.js'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var A = require(path.join(copie.vrai('studio'), 'apprendre.js'));

        titre('① les extraits, lus dans les vrais fichiers');
        var liste = (await R('GET', '/api/apprendre')).json, absents = [], n = 0;
        for (var i = 0; i < liste.lecons.length; i++) {
            var l = (await R('GET', '/api/apprendre/lecon?id=' + liste.lecons[i].id)).json;
            l.extraits.forEach(function (x) { n++; if (x.absent || !x.lignes || !x.lignes.length) absents.push(l.id + ' : ' + (x.absent || x.titre)); });
        }
        verifier(liste.lecons.length >= 8 && !absents.length, liste.lecons.length + ' leçons, ' + n + ' extraits, tous retrouvés dans le projet' + (absents.length ? ' — ' + absents.join(' | ') : ''));
        var serveur = (await R('GET', '/api/apprendre/lecon?id=serveur')).json.extraits[0];
        var vraie = fs.readFileSync(copie.vrai('studio', 'serveur.js'), 'utf8').split(/\r?\n/)[serveur.debut - 1];
        verifier(serveur.lignes[0] === vraie && /listen\(PORT/.test(vraie), 'le premier extrait est mot pour mot la ligne ' + serveur.debut + ' de serveur.js');
        var faux = A.extrait({ titre: 'x', fichier: 'studio/serveur.js', cherche: 'une ligne qui n\'existe nulle part 123', lignes: 3 });
        var sansFichier = A.extrait({ titre: 'x', fichier: 'js/plugins/Absent.js', cherche: 'x' });
        verifier(/a changé/.test(faux.absent) && !faux.lignes && /n'existe plus/.test(sansFichier.absent), 'un passage qui n\'existe pas : « ce passage a changé », rien d\'inventé ; un fichier absent : dit');
        verifier((await R('GET', '/api/apprendre/lecon?id=inconnue')).code === 404, 'une leçon inconnue : 404');

        titre('② la progression');
        await R('POST', '/api/apprendre/noter', { lecon: 'serveur', lu: true });
        await R('POST', '/api/apprendre/noter', { lecon: 'serveur', question: 0, etat: 'su' });
        await R('POST', '/api/apprendre/noter', { lecon: 'portier', question: 2, etat: 'revoir' });
        var refus = [await R('POST', '/api/apprendre/noter', { lecon: 'serveur', question: 99, etat: 'su' }), await R('POST', '/api/apprendre/noter', { lecon: 'serveur', question: 0, etat: 'peut-être' }), await R('POST', '/api/apprendre/noter', { lecon: 'zzz', lu: true })];
        var p = (await R('GET', '/api/apprendre')).json;
        verifier(p.qui === 'JOKO' && p.progression.lecons.serveur.lu && p.progression.questions['serveur:0'].etat === 'su' && refus.map(function (r) { return r.code; }).join() === '400,400,404',
            'ce PC = « JOKO » : la leçon 1 lue, sa question 1 sue ; refusés : une question qui n\'existe pas, un état inconnu, une leçon inconnue');
        var rev = (await R('GET', '/api/apprendre/revision')).json.questions;
        verifier(rev[0].lecon === 'portier' && rev[0].i === 2 && rev[rev.length - 1].etat === 'su', 'la révision : « à revoir » en tête, « su » à la fin (' + rev.length + ' questions)');
        await R('POST', '/api/acces/compte', { nom: 'Léa', role: 'admin', mdp: 'motdepasse-Léa' });
        var c = await Copie.requete(srv.port, 'POST', '/api/acces/connexion', { nom: 'Léa', mdp: 'motdepasse-Léa' });
        verifier(c.code === 200, 'Léa a un compte (la porte publique la demande)');

        titre('③ les exercices');
        var e1 = (await R('POST', '/api/apprendre/verifier', { nom: 'bonjour', lecon: 'serveur' })).json;
        verifier(!e1.reussi && /404/.test(e1.points[0].texte) && /relancé/.test(e1.points[0].texte), '/bonjour pas encore écrit : pas réussi, « il répond 404 — as-tu relancé le Studio ? »');
        fs.writeFileSync(F('js', 'plugins', 'MonPremierPlugin.js'), '/*:\n * @plugindesc Mon premier plugin\n */\n(function () {\n    var _pas = Game_Player.prototype.increaseSteps;\n    Game_Player.prototype.increaseSteps = function () {\n        _pas.call(this);\n        console.log(\'un pas\');\n    };\n})();\n');
        var e2 = (await R('POST', '/api/apprendre/verifier', { nom: 'plugin', lecon: 'plugin' })).json;
        var p2 = (await R('GET', '/api/apprendre')).json.progression;
        verifier(e2.reussi && e2.points.every(function (x) { return x.ok; }) && p2.lecons.plugin && p2.lecons.plugin.exercice, '« mon premier plugin » juste : réussi, noté dans la progression');
        fs.writeFileSync(F('js', 'plugins', 'MonPremierPlugin.js'), '/*:\n * @plugindesc Mon premier plugin\n */\nvar _pas = Game_Player.prototype.increaseSteps;\nGame_Player.prototype.increaseSteps = function () { console.log(\'un pas\'); };\n');
        var e3 = (await R('POST', '/api/apprendre/verifier', { nom: 'plugin' })).json;
        var ko = e3.points.filter(function (x) { return !x.ok; }).map(function (x) { return x.texte; });
        verifier(!e3.reussi && ko.length === 1 && /rappelle l'ancienne/.test(ko[0]), 'sans rappeler l\'ancienne fonction : un seul ✗, « elle rappelle l\'ancienne »');
        fs.unlinkSync(F('js', 'plugins', 'MonPremierPlugin.js'));

        titre('④ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await (await navigateur.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
        var erreurs = []; page.on('pageerror', function (e) { erreurs.push(e.message); });
        await page.goto('http://localhost:' + srv.port + '/apprendre?lecon=portier');
        await page.waitForSelector('article pre.code');
        var vue = await page.evaluate(function () {
            return { titre: document.querySelector('article h1').textContent, codes: document.querySelectorAll('article pre.code').length, ln: document.querySelector('pre.code .ln').textContent,
                     questions: document.querySelectorAll('article .q').length, avant: document.getElementById('barreProg').style.width };
        });
        verifier(/portier/i.test(vue.titre) && vue.codes === 4 && /^\d+$/.test(vue.ln) && vue.questions === 4, 'la leçon du portier : 4 extraits avec leurs numéros de ligne, 4 questions');
        await page.locator('article .q').first().locator('button').nth(1).click();
        await page.waitForFunction(function (a) { return document.getElementById('barreProg').style.width !== a; }, vue.avant);
        verifier(await page.evaluate(function () { return document.querySelector('article .q').classList.contains('vue') && /su/.test(document.querySelector('article .q .etat').textContent); }), '« ✓ Je savais » : la réponse s\'affiche, « ✓ su », la barre avance');
        await page.click('#btnRevision');
        await page.waitForSelector('.carte-rev .qq');
        var q1 = await page.textContent('.carte-rev .qq');
        await page.click('.carte-rev button.principal');
        var vueR = await page.evaluate(function () { return getComputedStyle(document.querySelector('.carte-rev .r')).display; });
        await page.locator('.carte-rev button').nth(1).click();
        var q2 = await page.textContent('.carte-rev .qq');
        verifier(vueR === 'block' && q1 !== q2, 'la révision : retourner montre la réponse, « Je savais » passe à la suivante');
        var acc = (await R('GET', '/')).texte;
        verifier(/href="\/apprendre"/.test(acc) && !erreurs.length, 'la carte « 📘 Apprendre » est sur l\'accueil ; aucune erreur dans la page');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        var apres = fs.existsSync(copie.vrai('studio', 'apprendre.json')) ? fs.readFileSync(copie.vrai('studio', 'apprendre.json'), 'utf8') : 'absent';
        verifier(apres === vraiProgres && fs.existsSync(copie.vrai('js', 'plugins', 'MonPremierPlugin.js')) === vraiPlugin, 'le vrai projet : sa progression et js/plugins intacts');
        copie.nettoyer(); try { fs.rmSync(SECRETS, { recursive: true, force: true }); } catch (e) {}
        T.fin();
    }
})();
