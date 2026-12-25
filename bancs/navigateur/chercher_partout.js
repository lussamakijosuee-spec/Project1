/*
 * CHERCHER PARTOUT (Ctrl+K) ET LA NOUVELLE PAGE D'ACCUEIL DU STUDIO, POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : Ctrl+K et un nouvel accueil. Sur
 * une copie (Map029 copiée ; studio/ à elle) :
 *
 *   ① la recherche : « keveratus » (sans accent) trouve l'ennemi 21 ; « 92 » la
 *     troupe 92, vers l'arène ; « mathurin » l'habitant 29:53, vers sa fiche ;
 *     « courbe » l'outil d'abord ; une phrase de Mathurin, vers son script ; un
 *     article du guide ; une recette ; rien pour rien
 *   ② des plantés : un habitant et une quête posés dans la Ville sont trouvés ;
 *     retirés, plus rien
 *   ③ les outils sont lus sur l'accueil : chaque carte mène à une page qui
 *     existe, et chaque outil du serveur a sa carte
 *   ④ chaque page du Studio porte la recherche (même celles sans commun.js) ;
 *     Ctrl+K sur le panneau des plugins, « mathurin », Entrée : sa fiche s'ouvre ;
 *     « / » ouvre, Échap ferme, « / » dans une case n'ouvre pas
 *   ⑤ l'accueil : la barre de recherche, le tableau du jour, six groupes où
 *     chaque outil est rangé, les derniers outils ouverts
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/chercher_partout.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_chercher', ouvrir: ['studio', 'data'], copier: ['data/Map029.json'], sauf: ['studio/historique.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function page(list, image) {
    var c = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
    return { conditions: c, directionFix: false, image: { characterIndex: 0, characterName: image || '', direction: 2, pattern: 0, tileId: 0 }, list: list.concat([{ code: 0, indent: 0, parameters: [] }]),
        moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true };
}

(async function () {
    var srv = null, navigateur = null, vrai = hache(copie.vrai('data', 'Map029.json'));
    var avant = fs.readFileSync(F('data', 'Map029.json'), 'utf8');
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function cherche(q) { return R('GET', '/api/chercher?q=' + encodeURIComponent(q)).then(function (r) { return r.json.resultats; }); }
        function premier(l, genre) { return l.filter(function (x) { return x.genre === genre; })[0]; }

        titre('① la recherche');
        var k = await cherche('keveratus');
        verifier(k[0] && k[0].genre === 'ennemi' && /Kevératus Vultric/.test(k[0].titre) && /n° 21/.test(k[0].sous), '« keveratus » sans accent : Kevératus Vultric (ennemi 21) en premier');
        var n = await cherche('92'), t92 = premier(n, 'troupe');
        verifier(t92 && t92.href === '/arene?troupe=92' && n[0] === t92, '« 92 » : la troupe 92 d\'abord, vers l\'arène');
        verifier(['objet', 'competence', 'arme'].every(function (g) { var x = premier(n, g); return x && /n° 92/.test(x.sous); }) && premier(n, 'objet').href === '/butin?genre=objet&id=92', '« 92 » : l\'objet, la compétence, l\'arme n° 92 aussi (l\'objet vers le butin)');
        var m = await cherche('mathurin'), h = premier(m, 'habitant');
        verifier(h && h.href === '/habitants?cle=29:53' && /crieur/.test(h.sous), '« mathurin » : l\'habitant 29:53, le crieur, vers sa fiche');
        var c = await cherche('courbe');
        verifier(c[0] && c[0].genre === 'outil' && c[0].href === '/courbe', '« courbe » : l\'outil d\'abord');
        var carte = JSON.parse(avant), phrase = null;
        carte.events[53].pages.some(function (pg) { return pg.list.some(function (x) { if (x.code === 401 && /^[A-Za-zÀ-ÿ' ,]{30,}/.test(x.parameters[0]) && x.parameters[0].indexOf('\\') < 0) { phrase = x.parameters[0].slice(4, 30); return true; } }); });
        var p = await cherche(phrase), tx = premier(p, 'texte');
        verifier(tx && tx.href === '/relire?source=' + encodeURIComponent('carte:29:53'), 'une phrase de Mathurin (« ' + phrase + ' ») : son script, au relecteur');
        var a = premier(await cherche('Souveraine Écarlate'), 'article');
        verifier(a && /^\/manuel\?article=\d+$/.test(a.href) && /Ardélia/.test(a.titre), 'un article du guide : « ' + (a && a.titre) + ' », vers le manuel');
        var rc = premier(await cherche('phase 2'), 'recette');
        verifier(rc && rc.href === '/recettes?id=boss', '« phase 2 » : la recette du boss');
        verifier((await cherche('')).length === 0 && (await cherche('zzqxwv')).length === 0, 'rien pour rien, rien pour « zzqxwv »');

        titre('② des plantés');
        var id = carte.events.length;
        carte.events.push({ id: id, name: 'Zébulon', note: '', pages: [page([{ code: 108, indent: 0, parameters: ['◆ HABITANT · Zébulon — rémouleur de passage'] }, { code: 356, indent: 0, parameters: ['QUEST add side rouelle "La roue de Zébulon"'] }], 'People1')], x: 2, y: 2 });
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(carte));
        var z = await cherche('zebulon');
        verifier(premier(z, 'habitant') && premier(z, 'habitant').href === '/habitants?cle=29:' + id && /rémouleur/.test(premier(z, 'habitant').sous), 'l\'habitant planté (« zebulon ») : trouvé, vers sa fiche');
        var qz = premier(await cherche('roue de zebulon'), 'quete');
        verifier(qz && qz.href === '/quetes?id=rouelle', 'la quête plantée : trouvée, vers les quêtes');
        fs.writeFileSync(F('data', 'Map029.json'), avant);
        var z2 = await cherche('zebulon');
        verifier(!premier(z2, 'habitant') && !premier(z2, 'quete'), 'retirés : plus rien');

        titre('③ les outils de l\'accueil');
        var outils = (await R('GET', '/api/chercher/outils')).json;
        var codes = await Promise.all(outils.map(function (o) { return R('GET', o.href).then(function (r) { return r.code; }); }));
        verifier(outils.length >= 25 && codes.every(function (x) { return x === 200; }), outils.length + ' outils lus sur l\'accueil, chacun mène à une page qui existe');
        var serveur = fs.readFileSync(path.join(__dirname, '..', '..', 'studio', 'serveur.js'), 'utf8');
        var noms = Object.keys(eval('(' + /var OUTILS = (\{[^\n]*\});/.exec(serveur)[1].replace(/require\([^)]*\)/g, '1') + ')')).filter(function (k) { return fs.existsSync(path.join(__dirname, '..', '..', 'studio', 'pages', k + '.html')) && k !== 'chercher'; });
        var sansCarte = noms.filter(function (k) { return !outils.some(function (o) { return o.href === '/' + k; }); });
        verifier(sansCarte.length === 0, 'chaque outil du serveur qui a une page a sa carte sur l\'accueil' + (sansCarte.length ? ' — manquent : ' + sansCarte.join(', ') : ''));

        titre('④ sur chaque page');
        // la connexion et /jouer restent nues (le portier, 2026-12-14) : pas de recherche avant d'être entré, ni chez un joueur
        var pages = fs.readdirSync(path.join(__dirname, '..', '..', 'studio', 'pages')).filter(function (f) { return /\.html$/.test(f) && f !== 'connexion.html' && f !== 'jouer.html' && f !== 'entrer.html'; });
        var sans = [];
        for (var i = 0; i < pages.length; i++) { var r = await R('GET', '/pages/' + pages[i]); if (r.texte.indexOf('/pages/recherche.js') < 0) sans.push(pages[i]); }
        verifier(sans.length === 0, 'les ' + pages.length + ' pages du Studio portent la recherche' + (sans.length ? ' — sauf ' + sans.join(', ') : ''));
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1300, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); });
        await P.goto('http://127.0.0.1:' + srv.port + '/plugins');
        await P.waitForFunction(function () { return !!window.Recherche; }, null, { timeout: 30000 });
        await P.keyboard.press('Control+k');
        await P.waitForSelector('#rechercheK.ouvert input', { timeout: 10000 });
        await P.keyboard.type('mathurin');
        await P.waitForFunction(function () { var a = document.querySelector('#rechercheK .k-r.actif'); return a && a.dataset.genre === 'habitant'; }, null, { timeout: 15000 });
        await P.keyboard.press('Enter');
        await P.waitForURL(/\/habitants\?cle=29:53/, { timeout: 15000 });
        await P.waitForFunction(function () { return /Mathurin/.test(document.body.textContent) && document.querySelector('.item.choisi'); }, null, { timeout: 20000 });
        verifier(true, 'sur le panneau des plugins : Ctrl+K, « mathurin », Entrée — la fiche de Mathurin s\'ouvre');
        await P.goto('http://127.0.0.1:' + srv.port + '/cinematiques');
        await P.waitForFunction(function () { return !!window.Recherche; }, null, { timeout: 20000 });
        await P.mouse.click(5, 300);
        await P.keyboard.press('/');
        var ouvert = await P.waitForSelector('#rechercheK.ouvert', { timeout: 10000 }).then(function () { return true; }, function () { return false; });
        await P.keyboard.press('Escape');
        var ferme = await P.evaluate(function () { return !document.querySelector('#rechercheK.ouvert'); });
        verifier(ouvert && ferme, 'sur les cinématiques (sans commun.js) : « / » ouvre, Échap ferme');
        await P.goto('http://127.0.0.1:' + srv.port + '/courbe');
        await P.waitForSelector('#chTroupe', { timeout: 20000 });
        await P.click('#chTroupe'); await P.keyboard.press('/');
        verifier(await P.evaluate(function () { return !document.querySelector('#rechercheK.ouvert') && document.getElementById('chTroupe').value === '/'; }), '« / » dans une case : il s\'écrit, la recherche ne s\'ouvre pas');

        titre('⑤ l\'accueil');
        await P.goto('http://127.0.0.1:' + srv.port + '/');
        await P.waitForFunction(function () { return document.querySelectorAll('.tuile').length >= 3; }, null, { timeout: 30000 });
        var vu = await P.evaluate(function () {
            return { groupes: document.querySelectorAll('section.groupe').length, horsGroupe: [].filter.call(document.querySelectorAll('.outil'), function (a) { return !a.closest('section.groupe'); }).length,
                outils: document.querySelectorAll('.outil').length, tuiles: [].map.call(document.querySelectorAll('.tuile'), function (t) { return t.id; }), recents: [].map.call(document.querySelectorAll('#recents a'), function (a) { return a.getAttribute('href'); }) };
        });
        verifier(vu.groupes === 6 && vu.horsGroupe === 0 && vu.outils === outils.length, 'six groupes, chaque outil rangé dans l\'un d\'eux (' + vu.outils + ')');
        verifier(['tAttend', 'tDemandes', 'tErreurs'].every(function (x) { return vu.tuiles.indexOf(x) >= 0; }) && vu.tuiles.indexOf('tVersions') < 0, 'le tableau du jour : ce qui t\'attend, les demandes, les erreurs du jeu ; pas les versions (la copie n\'est pas un dépôt git)');
        verifier(vu.recents[0] === '/courbe' && vu.recents.indexOf('/cinematiques') >= 0 && vu.recents.indexOf('/habitants') >= 0, 'récemment : la courbe, les cinématiques, les habitants (le plus récent d\'abord)');
        await P.click('#cherche');
        verifier(await P.waitForSelector('#rechercheK.ouvert', { timeout: 10000 }).then(function () { return true; }, function () { return false; }), 'la barre de l\'accueil ouvre la recherche');
        verifier(erreurs.length === 0, 'aucune erreur dans les pages' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('data', 'Map029.json')) === vrai, 'le vrai projet : Map029 intacte');
        copie.nettoyer();
        T.fin();
    }
})();
