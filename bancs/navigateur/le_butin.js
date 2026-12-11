/*
 * LE BUTIN ET LES BOUTIQUES (Studio → 💰), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : le butin et les boutiques. Sur
 * une copie (Map029, Weapons, Armors, Enemies copiés) :
 *
 *   ① le vrai jeu : les boutiques et les combats lus ; « ◈ Rune gravée :
 *     Entrave » et « Live Interdit » vendus pour rien, « Plat Douteux » deux
 *     fois au BAR ; le combat de référence est un combat sans boss
 *   ② une boutique plantée dans la Ville : la Potion Rouge à 1 G (elle se
 *     revend 25 : de l'or sans fin), l'Eau Magique à 0 G, la Potion deux fois,
 *     une arme et une armure d'un type que personne ne porte, une fiche vide ;
 *     une boutique « achat seulement » : pas de revente ; un événement qui
 *     donne l'Eau Magique ; le soldat (troupe 89) qui laisse une fiche vide
 *   ③ un objet : la Potion Rouge — achetée dans la boutique plantée (1 G ✎),
 *     laissée par les soldats ; l'Eau Magique donnée par l'événement ; la
 *     revente ; refus
 *   ④ les contre-épreuves : tout corrigé, plus aucun signe planté ; tout remis,
 *     comme avant
 *   ⑤ la page : la boutique plantée, ses articles, « ≈ n » qui suit le combat de
 *     référence choisi, un article cliqué ouvre sa fiche, les signes
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_butin.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var FICHIERS = ['Map029', 'Weapons', 'Armors', 'Enemies'];
var copie = Copie({ nom: 'banc_butin', ouvrir: ['studio', 'data'], copier: FICHIERS.map(function (f) { return 'data/' + f + '.json'; }), sauf: ['studio/historique.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function lire(f) { return fs.readFileSync(F('data', f + '.json'), 'utf8'); }
function ecrire(f, o) { fs.writeFileSync(F('data', f + '.json'), typeof o === 'string' ? o : JSON.stringify(o)); }

function page(list) {
    var c = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
    return { conditions: c, directionFix: false, image: { characterIndex: 0, characterName: '', direction: 2, pattern: 0, tileId: 0 }, list: list.concat([{ code: 0, indent: 0, parameters: [] }]),
        moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true };
}
function boutique(articles, achatSeul) {
    return articles.map(function (a, i) { return i === 0 ? { code: 302, indent: 0, parameters: [a[0], a[1], a[2] || 0, a[3] || 0, !!achatSeul] } : { code: 605, indent: 0, parameters: [a[0], a[1], a[2] || 0, a[3] || 0] }; });
}

(async function () {
    var srv = null, navigateur = null;
    var vrais = FICHIERS.map(function (f) { return hache(copie.vrai('data', f + '.json')); });
    var avant = {}; FICHIERS.forEach(function (f) { avant[f] = lire(f); });
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function resume() { return R('GET', '/api/butin').then(function (r) { return r.json; }); }

        titre('① le vrai jeu');
        var V0 = await resume();
        verifier(V0.compte.boutiques >= 10 && V0.compte.combats >= 20, V0.compte.boutiques + ' boutiques, ' + V0.compte.combats + ' combats du jeu');
        var s0 = V0.signes.filter(function (s) { return !s.atelier; }).map(function (s) { return s.cle + ':' + s.quoi; }).join('\n');
        verifier(/gratuit:« ◈ Rune gravée : Entrave »/.test(s0) && /gratuit:« Live Interdit »/.test(s0) && /deuxFois:« Plat Douteux »/.test(s0), 'vendus pour rien : la Rune gravée Entrave, Live Interdit ; « Plat Douteux » deux fois au BAR');
        var ref = V0.combats.filter(function (c) { return c.id === V0.reference; })[0];
        verifier(ref && !ref.boss && !ref.atelier && V0.medianeOr === ref.or, 'le combat de référence : « ' + (ref && ref.nom) + ' », sans boss (' + V0.medianeOr + ' ' + V0.monnaie + ')');

        titre('② les plantés');
        var W = JSON.parse(avant.Weapons), A = JSON.parse(avant.Armors), E = JSON.parse(avant.Enemies), m = JSON.parse(avant.Map029);
        W[1].wtypeId = 30; A[1].atypeId = 30;                       // un type que personne ne porte
        E[97].dropItems[0] = { kind: 1, dataId: 9999, denominator: 2 };
        E[97].dropItems[1] = { kind: 1, dataId: 1, denominator: 4 };
        ecrire('Weapons', W); ecrire('Armors', A); ecrire('Enemies', E);
        function ev(nom, x, y, list) { var id = m.events.length; m.events.push({ id: id, name: nom, note: '', pages: [page(list)], x: x, y: y }); return id; }
        var eB = ev('Banc · Boutique', 2, 2, boutique([[0, 1, 1, 1], [0, 2, 1, 0], [0, 1, 0, 0], [1, 1], [2, 1], [0, 9999]]));
        var eS = ev('Banc · Achat seul', 3, 2, boutique([[0, 2]], true));
        var eD = ev('Banc · Don', 4, 2, [{ code: 126, indent: 0, parameters: [2, 0, 0, 3] }]);
        ecrire('Map029', m);
        var V1 = await resume();
        var bB = V1.boutiques.filter(function (b) { return b.carte === 29 && b.ev === eB; })[0], bS = V1.boutiques.filter(function (b) { return b.carte === 29 && b.ev === eS; })[0];
        verifier(bB && bB.articles.length === 6 && bB.articles[0].prix === 1 && bB.articles[0].specifie && bB.articles[0].vente === 25 && bB.articles[2].prix === 50 && !bB.articles[2].specifie,
            'la boutique plantée : 6 articles ; la Potion à 1 G ✎ (revendue 25), puis à 50 G (la fiche)');
        verifier(bS && bS.achatSeul && bS.articles[0].vente === null, '« achat seulement » : pas de revente');
        var mes = V1.signes.filter(function (s) { return s.carte === 29 && s.ev === eB; }).map(function (s) { return s.cle; });
        verifier(mes.indexOf('orSansFin') >= 0 && mes.indexOf('gratuit') >= 0 && mes.indexOf('deuxFois') >= 0 && mes.filter(function (k) { return k === 'personne'; }).length === 2 && mes.indexOf('ficheVide') >= 0,
            'ses signes : de l\'or sans fin, gratuit, deux fois, deux pièces que personne ne porte, une fiche vide — ' + mes.join(', '));
        verifier(V1.signes.some(function (s) { return s.cle === 'ficheVide' && /troupe 89/.test(s.quoi); }), 'le soldat de la troupe 89 laisse une fiche vide : attrapé');
        var c89 = V1.combats.filter(function (c) { return c.id === 89; })[0];
        verifier(c89 && c89.butin.some(function (d) { return d.id === 1 && d.sur === 4; }), 'la troupe 89 : la Potion Rouge, 1 fois sur 4');

        titre('③ un objet');
        var o = (await R('GET', '/api/butin/objet?genre=objet&id=1')).json;
        verifier(o.nom === 'Potion Rouge' && o.vente === Math.floor(o.prix / 2) && o.achats.some(function (a) { return a.ev === eB && a.prix === 1 && a.specifie; }) && o.butin.some(function (b) { return b.troupe === 89 && b.sur === 4; }),
            'la Potion Rouge : achetée 1 G ✎ dans la boutique plantée, laissée par les soldats (1/4), se revend ' + o.vente);
        var o2 = (await R('GET', '/api/butin/objet?genre=objet&id=2')).json;
        verifier(o2.dons.some(function (d) { return d.ev === eD && d.nombre === 3; }), 'l\'Eau Magique : donnée ×3 par l\'événement planté');
        var refus = [await R('GET', '/api/butin/objet?genre=sort&id=1'), await R('GET', '/api/butin/objet?genre=objet&id=9999')];
        verifier(refus.map(function (r) { return r.code; }).join() === '400,404', 'refusés : un genre inconnu, une fiche qui n\'existe pas');

        titre('④ les contre-épreuves');
        m.events[eB].pages = [page(boutique([[0, 1, 1, 30], [0, 2, 1, 80], [1, 2], [2, 2]]))];
        ecrire('Map029', m); ecrire('Weapons', avant.Weapons); ecrire('Armors', avant.Armors); ecrire('Enemies', avant.Enemies);
        var V2 = await resume();
        verifier(!V2.signes.some(function (s) { return (s.carte === 29 && s.ev === eB) || /troupe 89/.test(s.quoi); }), 'corrigé (30 G, 80 G, des pièces que l\'équipe porte, le butin rendu) : plus aucun signe planté');
        ecrire('Map029', avant.Map029);
        var V3 = await resume();
        verifier(V3.compte.boutiques === V0.compte.boutiques && V3.signes.length === V0.signes.length && V3.compte.combats === V0.compte.combats, 'tout remis : comme avant');
        m.events[eB].pages = [page(boutique([[0, 1, 1, 1], [0, 2]]))];
        ecrire('Map029', m);

        titre('⑤ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); });
        await P.goto('http://127.0.0.1:' + srv.port + '/butin');
        await P.waitForFunction(function () { return document.querySelectorAll('.bt').length > 5 && document.getElementById('reference').options.length > 3; }, null, { timeout: 30000 });
        var sel = '.bt[data-ou*="Banc · Boutique"]';
        var b1 = await P.evaluate(function (s) { var b = document.querySelector(s); return b ? [].map.call(b.querySelectorAll('tbody tr'), function (tr) { return [].map.call(tr.children, function (td) { return td.textContent.trim(); }); }) : null; }, sel);
        verifier(b1 && b1.length === 2 && /Potion Rouge/.test(b1[0][0]) && b1[0][1] === '1 ✎' && b1[0][2] === '25' && b1[1][1] === '100', 'la boutique plantée : la Potion à « 1 ✎ », revendue 25 ; l\'Eau Magique à 100');
        // le combat de référence : le bandit (6 G) → l'Eau Magique coûte 17 combats
        await P.selectOption('#reference', '3');
        var n = await P.evaluate(function (s) { return document.querySelectorAll(s + ' tbody tr')[1].querySelector('.combats').textContent; }, sel);
        verifier(n === '≈ 17', 'le combat de référence « bandit » (6 G) : l\'Eau Magique, ' + n + ' combats');
        await P.click(sel + ' tbody tr:first-child');
        await P.waitForFunction(function () { var h = document.getElementById('nomObjet'); return h && /Potion Rouge/.test(h.textContent) && !document.getElementById('vue-objet').hidden; }, null, { timeout: 15000 });
        verifier(/À acheter/.test(await P.textContent('#fiche')) && /Banc · Boutique/.test(await P.textContent('#fiche')), 'un article cliqué : la fiche de la Potion Rouge, avec la boutique plantée');
        await P.click('#onglets button[data-vue="signes"]');
        verifier(await P.evaluate(function () { return [].some.call(document.querySelectorAll('#signes .signe.alerte'), function (d) { return /de l'or sans fin/.test(d.textContent) && /Banc · Boutique/.test(d.textContent); }); }), 'les signes : « de l\'or sans fin » sur la boutique plantée');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(FICHIERS.every(function (f, i) { return hache(copie.vrai('data', f + '.json')) === vrais[i]; }), 'le vrai projet : ' + FICHIERS.join(', ') + ' intacts');
        copie.nettoyer();
        T.fin();
    }
})();
