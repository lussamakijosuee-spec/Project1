/*
 * LES RECETTES DU STUDIO (Studio → 📖), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : les recettes — des pas-à-pas
 * reliés aux outils, chaque étape vérifiée sur le projet. Sur une copie (Map029,
 * Map049, Troops copiés ; studio/ à elle). (Ce n'est pas `les_recettes.js`, qui
 * fait tourner les événements communs ✎ du jeu.)
 *
 *   ① la liste ; trois refus (une recette inconnue, une valeur mal écrite, un
 *     champ inconnu)
 *   ② un habitant : Mathurin, posé, relu ; un événement planté sans image, puis
 *     avec, puis sa page « ◆ HABITANT », puis cinq lignes dans un message (le
 *     relecteur l'attrape), puis corrigé
 *   ③ un boss : une troupe plantée (la Reine) — sans phase 2, puis une page à
 *     50 % qui transforme, puis la même en « Moment » (attrapée) ; posée dans la
 *     Ville, sa place dans la courbe depuis la Caverne
 *   ④ une région : le Marécage (entrée, sortie, pas de combat), puis un combat
 *     planté ; une compétence (le Bras de fer, tout vérifié ; « Relève-toi. », la
 *     formule vide) ; une quête (les chauves-souris : le signe)
 *   ⑤ les coches à la main : cocher, décocher, une étape vérifiée refusée, une
 *     étape inconnue
 *   ⑥ la page : la recette du boss ouverte par son adresse, ses étapes, le lien
 *     vers l'arène, une valeur tapée puis « Vérifier », une coche cliquée
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/les_recettes_du_studio.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var FICHIERS = ['Map029', 'Map049', 'Troops'];
var copie = Copie({ nom: 'banc_recettes', ouvrir: ['studio', 'data'], copier: FICHIERS.map(function (f) { return 'data/' + f + '.json'; }), sauf: ['studio/historique.json', 'studio/recettes.json', 'studio/courbe.json', 'studio/mesures', 'studio/arene.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function lire(f) { return JSON.parse(fs.readFileSync(F('data', f + '.json'), 'utf8')); }
function ecrire(f, o) { fs.writeFileSync(F('data', f + '.json'), JSON.stringify(o)); }
function page(list, image) {
    var c = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
    return { conditions: c, directionFix: false, image: { characterIndex: 0, characterName: image || '', direction: 2, pattern: 0, tileId: 0 }, list: list.concat([{ code: 0, indent: 0, parameters: [] }]),
        moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true };
}
function pageTroupe(list, cond, span) {
    var c = Object.assign({ actorHp: 50, actorId: 1, actorValid: false, enemyHp: 50, enemyIndex: 0, enemyValid: false, switchId: 1, switchValid: false, turnA: 0, turnB: 0, turnEnding: false, turnValid: false }, cond || {});
    return { conditions: c, list: list.concat([{ code: 0, indent: 0, parameters: [] }]), span: span || 0 };
}
function etats(r) { var o = {}; r.etapes.forEach(function (e) { o[e.cle] = e.etat; }); return o; }

(async function () {
    var srv = null, navigateur = null;
    var VRAIS = FICHIERS.map(function (f) { return copie.vrai('data', f + '.json'); }).concat(['recettes.json', 'courbe.json'].map(function (f) { return copie.vrai('studio', f); }));
    var vrais = VRAIS.map(hache);
    var avant = {}; FICHIERS.forEach(function (f) { avant[f] = lire(f); });
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function recette(id, v) { return R('GET', '/api/recettes/recette?id=' + id + '&valeur=' + encodeURIComponent(v || '')).then(function (r) { return r.json; }); }

        titre('① la liste');
        var L = (await R('GET', '/api/recettes')).json;
        verifier(L.length === 6 && ['habitant', 'boss', 'region', 'quete', 'competence', 'enligne'].every(function (k) { return L.some(function (r) { return r.id === k; }); }), '6 recettes : habitant, boss, région, quête, compétence, en ligne');
        var refus = [await R('GET', '/api/recettes/recette?id=soupe'), await R('GET', '/api/recettes/recette?id=boss&valeur=abc'), await R('GET', '/api/recettes/choix?champ=soupe')];
        verifier(refus.map(function (r) { return r.code; }).join() === '404,400,400', 'refusés : une recette inconnue, une troupe « abc », un champ inconnu');
        var vide = await recette('boss', '');
        verifier(vide.etapes.filter(function (e) { return e.auto; }).every(function (e) { return e.etat === 'attente' || e.facultatif; }), 'sans troupe : les étapes vérifiées attendent');

        titre('② un habitant');
        var M = await recette('habitant', '29:53'), em = etats(M);
        verifier(em.evenement === 'fait' && em.fiche === 'fait' && em.pose === 'fait' && em.relire === 'fait' && em.mots === 'main', 'Mathurin : son événement, sa fiche, posé, relu sans alerte ; ses mots à cocher à la main');
        var m = lire('Map029'), id = m.events.length;
        m.events.push({ id: id, name: 'Banc · Passant', note: '', pages: [page([])], x: 2, y: 2 }); ecrire('Map029', m);
        var H1 = etats(await recette('habitant', '29:' + id));
        verifier(H1.evenement === 'afaire' && H1.fiche === 'afaire' && H1.pose === 'afaire', 'un événement planté sans image : son image à poser, pas de fiche, pas posé');
        m.events[id].pages = [page([], 'People1')]; ecrire('Map029', m);
        var H2 = etats(await recette('habitant', '29:' + id));
        verifier(H2.evenement === 'fait' && H2.pose === 'afaire', 'avec son image : l\'événement est fait, le reste non');
        var texte = function (l) { return l.map(function (t) { return { code: 401, indent: 0, parameters: [t] }; }); };
        m.events[id].pages = [page([{ code: 108, indent: 0, parameters: ['◆ HABITANT · Banc'] }, { code: 101, indent: 0, parameters: ['', 0, 0, 2] }].concat(texte(['un', 'deux', 'trois', 'quatre', 'cinq'])), 'People1')]; ecrire('Map029', m);
        var H3 = await recette('habitant', '29:' + id), h3 = etats(H3), dit = H3.etapes.filter(function (e) { return e.cle === 'relire'; })[0].dit;
        verifier(h3.fiche === 'fait' && h3.pose === 'fait' && h3.relire === 'afaire' && /1 alerte/.test(dit), 'sa page « ◆ HABITANT » : posé ; cinq lignes dans un message — « ' + dit + ' »');
        m.events[id].pages = [page([{ code: 108, indent: 0, parameters: ['◆ HABITANT · Banc'] }, { code: 101, indent: 0, parameters: ['', 0, 0, 2] }].concat(texte(['un', 'deux'])), 'People1')]; ecrire('Map029', m);
        verifier(etats(await recette('habitant', '29:' + id)).relire === 'fait', 'corrigé (deux lignes) : relu sans alerte');

        titre('③ un boss');
        var Tr = lire('Troops'), tid = Tr.length;
        Tr.push({ id: tid, members: [{ enemyId: 830, x: 400, y: 300, hidden: false }], name: 'BOSS · Banc', pages: [pageTroupe([])] }); ecrire('Troops', Tr);
        var B1 = etats(await recette('boss', tid));
        verifier(B1.creer === 'fait' && B1.phase2 === 'afaire' && B1.pose === 'afaire', 'la troupe plantée (la Reine) : créée ; pas de phase 2, pas posée');
        Tr[tid].pages.push(pageTroupe([{ code: 336, indent: 0, parameters: [0, 824] }], { enemyValid: true, enemyHp: 50 }, 1)); ecrire('Troops', Tr);
        var B2 = await recette('boss', tid);
        verifier(etats(B2).phase2 === 'fait' && /à 50 %/.test(B2.etapes[1].dit), 'une page à 50 % qui transforme : la phase 2 est faite');
        Tr[tid].pages[1].span = 2; ecrire('Troops', Tr);
        var B3 = await recette('boss', tid);
        verifier(etats(B3).phase2 === 'afaire' && /Moment/.test(B3.etapes[1].dit), 'la même en « Moment » : attrapée (« ' + B3.etapes[1].dit + ' »)');
        Tr[tid].pages[1].span = 1; ecrire('Troops', Tr);
        var eb = m.events.length; m.events.push({ id: eb, name: 'Banc · Combat', note: '', pages: [page([{ code: 301, indent: 0, parameters: [0, tid, false, false] }])], x: 3, y: 3 }); ecrire('Map029', m);
        await R('POST', '/api/courbe/depart', { depart: 28 });
        var B4 = await recette('boss', tid), b4 = etats(B4), dc = B4.etapes.filter(function (e) { return e.cle === 'courbe'; })[0].dit;
        verifier(b4.pose === 'fait' && b4.courbe === 'fait' && /étape 3/.test(dc), 'posée dans la Ville : lancée par l\'événement ; dans la courbe depuis la Caverne — « ' + dc + ' »');
        var lien = B4.etapes.filter(function (e) { return e.cle === 'essai'; })[0].outil.href;
        verifier(lien === '/arene?troupe=' + tid, 'l\'outil de l\'essai : ' + lien);

        titre('④ une région, une compétence, une quête');
        var G1 = etats(await recette('region', 49));
        verifier(G1.carte === 'fait' && G1.entree === 'fait' && G1.sortie === 'fait' && G1.combats === 'afaire' && G1.courbe === 'fait', 'le Marécage : la carte, une entrée, une sortie, sur la courbe ; aucun combat');
        var m49 = lire('Map049'); m49.events.push({ id: m49.events.length, name: 'Banc · Mare', note: '', pages: [page([{ code: 301, indent: 0, parameters: [0, 833, false, false] }])], x: 1, y: 1 }); ecrire('Map049', m49);
        verifier(etats(await recette('region', 49)).combats === 'fait', 'un combat planté au Marécage : ses combats sont faits');
        var K1 = etats(await recette('competence', 1334));
        verifier(K1.creer === 'fait' && K1.formule === 'fait' && K1.apprise === 'fait' && K1.type === 'fait', 'le Bras de fer : créé, sa formule, appris par deux classes, son type (Combo) ouvert');
        var K2 = await recette('competence', 98);
        verifier(etats(K2).formule === 'afaire' && etats(K2).apprise === 'afaire', '« Relève-toi. » : sa formule (« ' + K2.etapes[1].dit + ' »), aucune classe ne l\'apprend');
        var Qc = await recette('quete', 'chauves');
        verifier(etats(Qc).definir === 'fait' && etats(Qc).signes === 'afaire' && /Chauve-souris/.test(Qc.etapes[4].dit), 'la quête des chauves-souris : définie, et le signe (« ' + Qc.etapes[4].dit.slice(0, 70) + ' »)');

        titre('⑤ les coches à la main');
        var c1 = await R('POST', '/api/recettes/coche', { id: 'habitant', valeur: '29:53', etape: 'mots', fait: true });
        verifier(c1.code === 200 && etats(await recette('habitant', '29:53')).mots === 'coche' && fs.existsSync(F('studio', 'recettes.json')), 'cocher « ses mots » : coché, dans studio/recettes.json');
        verifier(etats(await recette('habitant', '29:54')).mots === 'main', 'un autre habitant : pas coché');
        var refus2 = [await R('POST', '/api/recettes/coche', { id: 'habitant', valeur: '29:53', etape: 'pose', fait: true }), await R('POST', '/api/recettes/coche', { id: 'habitant', valeur: '29:53', etape: 'soupe', fait: true })];
        verifier(refus2.map(function (r) { return r.code; }).join() === '400,404', 'refusés : cocher une étape qui se vérifie seule, une étape inconnue');
        await R('POST', '/api/recettes/coche', { id: 'habitant', valeur: '29:53', etape: 'mots', fait: false });
        verifier(etats(await recette('habitant', '29:53')).mots === 'main', 'décoché');

        titre('⑥ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); });
        await P.goto('http://127.0.0.1:' + srv.port + '/recettes?id=boss&valeur=' + tid);
        await P.waitForFunction(function () { return document.querySelectorAll('.etape').length === 7; }, null, { timeout: 30000 });
        var vu = await P.evaluate(function () { var o = {}; [].forEach.call(document.querySelectorAll('.etape'), function (d) { o[d.dataset.etape] = d.dataset.etat; }); return { o: o, actif: (document.querySelector('.liste .r.actif') || {}).dataset, lien: (document.querySelector('.etape[data-etape="essai"] a') || {}).getAttribute('href') }; });
        verifier(vu.o.creer === 'fait' && vu.o.phase2 === 'fait' && vu.o.pose === 'fait' && vu.lien === '/arene?troupe=' + tid, 'ouverte par son adresse : créé, phase 2, posé ; « L\'essayer » mène à l\'arène');
        await P.fill('#valeur', '21');
        await P.click('#verifier');
        await P.waitForFunction(function () { return /valeur=21/.test(location.search) && /phases viennent d'un plugin/.test((document.querySelector('.etape[data-etape="phase2"]') || {}).textContent || ''); }, null, { timeout: 15000 });
        verifier(true, 'la troupe 21 tapée puis « Vérifier » : Kevératus, ses phases viennent d\'un plugin');
        await P.click('.liste .r[data-id="habitant"]');
        await P.waitForSelector('#valeur', { timeout: 15000 });
        await P.fill('#valeur', '29:53'); await P.press('#valeur', 'Enter');
        await P.waitForFunction(function () { return document.querySelector('.etape[data-etape="mots"] input[type=checkbox]'); }, null, { timeout: 15000 });
        await P.click('.etape[data-etape="mots"] input[type=checkbox]');
        await P.waitForFunction(function () { var d = document.querySelector('.etape[data-etape="mots"]'); return d && d.dataset.etat === 'coche'; }, null, { timeout: 15000 });
        verifier(true, 'Mathurin, « ses mots » coché dans la page');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(VRAIS.map(hache).join() === vrais.join(), 'le vrai projet : ' + FICHIERS.join(', ') + ', studio/recettes.json, studio/courbe.json intacts');
        copie.nettoyer();
        T.fin();
    }
})();
