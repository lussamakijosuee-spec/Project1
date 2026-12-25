/*
 * LA BARRE DU STUDIO — studio/pages/barre.js, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 1, une
 * barre latérale commune et la personnalisation. Sur une copie, dans un vrai
 * navigateur :
 *   ① ajoutée à chaque page du Studio (pas à la connexion ni à /jouer)
 *   ② ☰ / Ctrl+B : chaque outil de l'accueil, rangé par groupe, la page où l'on
 *     est surlignée ; le filtre (sans accents) ; Entrée ouvre ; Échap ferme
 *   ③ épingler : en tête du tiroir et dans l'en-tête de chaque page ; Alt+1
 *   ④ la personnalisation : l'accent, le thème, la taille, gardés d'une page à
 *     l'autre ; ↺ rend la couleur du Studio
 *   ⑤ gardée ouverte : la page se décale, et sa barre fixée aussi (l'atelier
 *     de boss) ; une bulle placée par la page à la souris, non
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/la_barre_du_studio.js
 */
'use strict';
var fs = require('fs'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_barre', ouvrir: ['studio'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });

(async function () {
    var srv = null, navigateur = null;
    try {
        srv = await copie.serveur();
        var base = 'http://localhost:' + srv.port;
        var accueil = fs.readFileSync(copie.vrai('studio', 'pages', 'accueil.html'), 'utf8');
        var nbOutils = (accueil.match(/<a class="outil"/g) || []).length, nbGroupes = (accueil.match(/<section class="groupe">/g) || []).length;

        titre('① sur chaque page');
        var pages = fs.readdirSync(copie.vrai('studio', 'pages')).filter(function (f) { return /\.html$/.test(f); });
        var sans = [], avecInterdit = [];
        for (var i = 0; i < pages.length; i++) {
            var t = (await Copie.requete(srv.port, 'GET', '/pages/' + pages[i])).texte, a = t.indexOf('/pages/barre.js') >= 0;
            if (/^(connexion|jouer|entrer)\.html$/.test(pages[i])) { if (a) avecInterdit.push(pages[i]); } else if (!a) sans.push(pages[i]);
        }
        verifier(!sans.length && !avecInterdit.length, 'la barre est sur les ' + (pages.length - 3) + ' pages du Studio, pas sur la connexion, /jouer ni /entrer' + (sans.length ? ' — manque : ' + sans.join(', ') : ''));

        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await (await navigateur.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
        var erreurs = []; page.on('pageerror', function (e) { erreurs.push(e.message); });

        titre('② le tiroir');
        await page.goto(base + '/quetes');
        await page.waitForSelector('header.barre-studio .boutonBarre');
        await page.keyboard.press('Control+b');
        await page.waitForFunction(function () { var b = document.getElementById('barreStudio'); return b && b.classList.contains('ouverte') && b.querySelectorAll('.liste a.o').length > 5; });
        var tiroir = await page.evaluate(function () {
            var b = document.getElementById('barreStudio');
            return { outils: b.querySelectorAll('.liste a.o').length, groupes: b.querySelectorAll('.liste .g').length, ici: Array.prototype.map.call(b.querySelectorAll('.o.ici'), function (a) { return a.getAttribute('href'); }), focus: document.activeElement && document.activeElement.className };
        });
        verifier(tiroir.outils >= nbOutils && tiroir.groupes >= nbGroupes && tiroir.ici.join() === '/quetes' && tiroir.focus === 'filtre',
            'Ctrl+B : ' + tiroir.outils + ' outils en ' + tiroir.groupes + ' groupes (l\'accueil en a ' + nbOutils + ' en ' + nbGroupes + '), « Les quêtes » surlignée, le filtre prêt');
        await page.fill('#barreStudio .filtre', 'atelier de boss');
        var filtres = await page.$$eval('#barreStudio .liste a.o', function (l) { return l.map(function (a) { return a.getAttribute('href'); }); });
        await page.fill('#barreStudio .filtre', 'carte');
        var sansAccent = await page.$$eval('#barreStudio .liste a.o', function (l) { return l.map(function (a) { return a.getAttribute('href'); }); });
        verifier(filtres.join() === '/boss' && sansAccent.indexOf('/cartes') >= 0, 'le filtre : « atelier de boss » → /boss ; « carte » trouve « Les cartes »');
        await page.fill('#barreStudio .filtre', 'atelier de boss');
        await Promise.all([page.waitForURL(/\/boss$/), page.press('#barreStudio .filtre', 'Enter')]);
        verifier(true, 'Entrée ouvre l\'outil filtré (/boss)');
        await page.click('header.barre-studio .boutonBarre');
        await page.waitForSelector('#barreStudio.ouverte');
        await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
        verifier(!(await page.evaluate(function () { return document.getElementById('barreStudio').classList.contains('ouverte'); })), '☰ l\'ouvre, Échap la ferme');

        titre('③ épingler');
        await page.click('header.barre-studio .boutonBarre');
        await page.waitForSelector('#barreStudio.ouverte [data-epingle="/cartes"]');
        await page.hover('#barreStudio a.o[href="/cartes"]');
        await page.click('#barreStudio a.o[href="/cartes"] [data-epingle]');
        var ep = await page.evaluate(function () {
            var b = document.getElementById('barreStudio'), premier = b.querySelector('.liste .g');
            return { tete: premier && premier.textContent, entete: Array.prototype.map.call(document.querySelectorAll('.epinglesEntete a'), function (a) { return a.getAttribute('href'); }), url: location.pathname };
        });
        verifier(/Épinglés/.test(ep.tete) && ep.entete.join() === '/cartes' && ep.url === '/boss', '⭐ « Les cartes » : en tête du tiroir et dans l\'en-tête (sans changer de page)');
        await page.keyboard.press('Escape');
        await page.goto(base + '/manuel');
        await page.waitForSelector('.epinglesEntete a[href="/cartes"]');
        await Promise.all([page.waitForURL(/\/cartes$/), page.keyboard.press('Alt+1')]);
        verifier(true, 'sur une autre page, l\'épinglé est dans l\'en-tête ; Alt+1 l\'ouvre');

        titre('④ la personnalisation');
        await page.goto(base + '/quetes');
        await page.click('header.barre-studio .boutonBarre');
        await page.click('#barreStudio [data-perso]');
        await page.click('#barreStudio [data-accent="#c56a12"]');
        await page.click('#barreStudio [data-theme="sombre"]');
        await page.click('#barreStudio [data-taille="16"]');
        var p1 = await page.evaluate(function () { var s = getComputedStyle(document.documentElement); return { accent: s.getPropertyValue('--accent').trim(), fond: s.getPropertyValue('--fond').trim(), taille: getComputedStyle(document.body).fontSize }; });
        await page.goto(base + '/arene');
        await page.waitForSelector('header.barre-studio .boutonBarre');
        var p2 = await page.evaluate(function () { var s = getComputedStyle(document.documentElement); return { accent: s.getPropertyValue('--accent').trim(), fond: s.getPropertyValue('--fond').trim(), taille: getComputedStyle(document.body).fontSize }; });
        verifier(p1.accent === '#ffa94d' && p1.fond === '#17161a' && p1.taille === '16px' && JSON.stringify(p1) === JSON.stringify(p2),
            'orange, sombre, texte 16 : posés tout de suite (l\'orange du thème sombre), et gardés sur une autre page');
        await page.click('header.barre-studio .boutonBarre'); await page.click('#barreStudio [data-perso]');
        await page.click('#barreStudio [data-accent=""]'); await page.click('#barreStudio [data-theme="clair"]');
        var p3 = await page.evaluate(function () { var s = getComputedStyle(document.documentElement); return { accent: s.getPropertyValue('--accent').trim(), fond: s.getPropertyValue('--fond').trim() }; });
        verifier(p3.accent === '#6b4fd8' && p3.fond === '#f6f5f2', '↺ rend le violet du Studio ; « clair » le fond clair');

        titre('⑤ gardée ouverte');
        await page.goto(base + '/boss?troupe=92');
        await page.waitForSelector('.barre-bas', { state: 'attached' });
        var avant = await page.evaluate(function () { return getComputedStyle(document.querySelector('.barre-bas')).left; });
        await page.click('header.barre-studio .boutonBarre');
        await page.click('#barreStudio [data-garde]');
        var garde = await page.evaluate(function () {
            var bulle = document.createElement('div'); bulle.style.cssText = 'position:fixed;left:40px;top:40px'; document.body.appendChild(bulle); BarreStudio.decaler();
            return { corps: getComputedStyle(document.body).marginLeft, bas: getComputedStyle(document.querySelector('.barre-bas')).left, bulle: bulle.style.left };
        });
        verifier(avant === '280px' && garde.corps === '264px' && garde.bas === '544px' && garde.bulle === '40px', '📌 : la page se décale (264 px), la barre du bas aussi (280 → 544 px) ; une bulle placée à la main, non');
        await page.goto(base + '/fil');
        await page.waitForFunction(function () { var b = document.getElementById('barreStudio'); return b && document.body.classList.contains('studio-garde') && getComputedStyle(b).transform === 'none'; });
        await page.click('#barreStudio [data-garde]');
        verifier(await page.evaluate(function () { return !document.body.classList.contains('studio-garde') && getComputedStyle(document.body).marginLeft === '0px'; }), 'elle reste ouverte sur la page suivante ; 📌 de nouveau la libère');
        verifier(!erreurs.length, 'aucune erreur dans les pages' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        copie.nettoyer();
        T.fin();
    }
})();
