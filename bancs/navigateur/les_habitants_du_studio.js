/*
 * LES HABITANTS (Studio → 🏘), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Ce que
 * disent les gens du village, modifiable sans toucher au code des fiches : une
 * retouche est gardée à part (bancs/outils/habitants/retouches.json) et posée
 * par-dessus la fiche ; on l'essaie dans le vrai jeu, puis on la pose dans la
 * carte. Sur une copie (data et bancs/outils copiés, pas reliés) :
 *
 *   ① la liste : les habitants posés, ceux que l'outil laisse (et pourquoi)
 *   ② une fiche : ses textes, et rien d'autre (ni la carte, ni les commandes)
 *   ③ l'aperçu : les boîtes telles que le jeu les montre
 *   ④ retoucher : gardé à part, la fiche le lit ; un texte changé ailleurs, une
 *     liste vide, un habitant que l'outil ne pose pas : refusés
 *   ⑤ essayer : le jeu de l'essai lit la retouche, la vraie carte ne bouge pas
 *   ⑥ poser : RPG Maker ouvert, refusé ; seule la carte de l'habitant change ;
 *     annuler la rend à l'octet près ; ↺ : sans retouche, poser n'écrit rien
 *   ⑦ une retouche qui ne mène plus à rien est dite, pas appliquée
 *   ⑧ une personne neuve sur un événement vide ; trois refus ; posée
 *   ⑨ la page : la liste, une fiche, garder un texte, l'essai dans le vrai jeu
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/les_habitants_du_studio.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({
    nom: 'banc_habitants',
    ouvrir: ['studio', 'bancs'],
    sauf: ['docs', 'data', 'bancs/outils', 'studio/historique.json', 'studio/medecin.json']
});
var F = copie.F;
fs.mkdirSync(F('docs'));
// copiés pour de vrai : l'outil se situe par __dirname (un lien le ramènerait au vrai projet), et la pose écrit dans data
fs.cpSync(copie.vrai('data'), F('data'), { recursive: true });
fs.cpSync(copie.vrai('bancs', 'outils'), F('bancs', 'outils'), { recursive: true });
['retouches.json', 'studio_fiches.json'].forEach(function (n) { try { fs.unlinkSync(F('bancs', 'outils', 'habitants', n)); } catch (e) {} });

function hacher(dossier) {
    var h = crypto.createHash('sha1');
    (function marcher(d) {
        fs.readdirSync(d).sort().forEach(function (n) {
            var p = path.join(d, n), s = fs.statSync(p);
            if (s.isDirectory()) return marcher(p);
            h.update(p.slice(dossier.length) + '\0'); h.update(fs.readFileSync(p));
        });
    })(dossier);
    return h.digest('hex');
}
function carte(n) { return F('data', 'Map' + String(n).padStart(3, '0') + '.json'); }
function octets(n) { return fs.readFileSync(carte(n)); }
var JETON = 'Le banc passe par ici.';

(async function () {
    var srv = null, navigateur = null;
    var vraiData = hacher(copie.vrai('data')), vraiOutils = hacher(copie.vrai('bancs', 'outils'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };

        titre('① la liste');
        var L = (await R('GET', '/api/habitants')).json;
        var poses = L.habitants.filter(function (x) { return x.statut === 'posé'; }), laisses = L.habitants.filter(function (x) { return x.statut !== 'posé' && !/poser/.test(x.statut); });
        verifier(poses.length > 80 && laisses.length && laisses.every(function (x) { return x.raison; }) && L.retouches === 0,
            poses.length + ' habitants posés par l\'outil, ' + laisses.length + ' laissés, chacun avec sa raison (« ' + (laisses[0] || {}).raison + ' »), aucune retouche');
        var H = poses.filter(function (x) { return x.cle === '29:53'; })[0];
        verifier(H && H.nom === 'Mathurin' && H.nomCarte, 'Mathurin, le crieur (29:53), est dans la liste', H);

        titre('② une fiche');
        var Fi = (await R('GET', '/api/habitants/fiche?cle=29:53')).json;
        var bonjour = Fi.champs.filter(function (c) { return JSON.stringify(c.chemin) === '["bonjourTous"]'; })[0];
        verifier(Fi.champs.length > 15 && bonjour && bonjour.lignes && bonjour.valeur.length >= 1, Fi.champs.length + ' textes, dont « Bonjour, à tout moment » (' + (bonjour ? bonjour.valeur.length : 0) + ' lignes)');
        var interdits = ['carte', 'ev', 'page', 'muet', 'tags', 'visage', 'nom', 'cmds', 'si'];
        verifier(!Fi.champs.some(function (c) { return interdits.indexOf(c.chemin[0]) >= 0 || c.chemin.some(function (k) { return k === 'cmds'; }); }) && Fi.champs.every(function (c) { return typeof c.valeur === 'string' || Array.isArray(c.valeur); }),
            'ni la carte, ni l\'événement, ni son nom, ni ses commandes : seulement des textes');

        titre('③ l\'aperçu');
        var long = 'Bonjour ! | ~Il lève sa cloche, très haut, et regarde toute la place comme on regarde un champ de blé qui attend la moisson depuis bien trop longtemps.';
        var A = (await R('POST', '/api/habitants/apercu', { nom: 'Mathurin', texte: long })).json;
        verifier(A.boites && A.boites.length >= 2 && /【Mathurin】/.test(A.boites[0].join(' ')) && A.boites.some(function (b) { return b.length > 1; }), A.boites.length + ' boîtes : « | » en ouvre une, la longue est coupée sur plusieurs lignes, le nom en tête', A.boites);

        titre('④ retoucher');
        var ap = (await R('POST', '/api/habitants/retoucher', { cle: '29:53', chemin: ['bonjourTous'], valeur: [JETON].concat(bonjour.valeur.slice(1)), avant: bonjour.valeur })).json;
        var ret = JSON.parse(fs.readFileSync(F('bancs', 'outils', 'habitants', 'retouches.json'), 'utf8'));
        var champ2 = ap.champs.filter(function (c) { return JSON.stringify(c.chemin) === '["bonjourTous"]'; })[0];
        verifier(champ2 && champ2.retouche && champ2.valeur[0] === JETON && ret['29:53'] && ret['29:53']['["bonjourTous"]'][0] === JETON, 'gardé dans retouches.json, et la fiche le lit (marqué « retouché »)');
        var c409 = await R('POST', '/api/habitants/retoucher', { cle: '29:53', chemin: ['bonjourTous'], valeur: ['Autre chose.'], avant: bonjour.valeur });
        verifier(c409.code === 409, 'un texte qui a changé depuis qu\'on l\'a ouvert : refusé (' + c409.code + ')', c409.json);
        var vide = await R('POST', '/api/habitants/retoucher', { cle: '29:53', chemin: ['bonjourTous'], valeur: ['  '], avant: champ2.valeur });
        verifier(vide.code === 400, 'une liste vide : refusée (' + vide.code + ')');
        var pasLui = await R('POST', '/api/habitants/retoucher', { cle: laisses[0].cle, chemin: ['bonjourTous'], valeur: ['x'] });
        verifier(pasLui.code === 409, 'un habitant que l\'outil laisse (' + laisses[0].nom + ') : refusé (' + pasLui.code + ')');

        titre('⑤ essayer');
        var avant29 = octets(29);
        var E = (await R('POST', '/api/habitants/essayer', { cle: '29:53' })).json;
        var dataEssai = (await R('GET', '/api/habitants/essai/data/Map029.json')).texte;
        var acteurs = (await R('GET', '/api/habitants/essai/data/Actors.json')).texte;
        verifier(E.carte === 29 && E.ev === 53 && dataEssai.indexOf(JETON) >= 0 && octets(29).equals(avant29) && fs.readFileSync(F('data', 'Map029.json'), 'utf8').indexOf(JETON) < 0,
            'le jeu de l\'essai lit la retouche (carte 29), la vraie carte ne bouge pas');
        verifier(acteurs === fs.readFileSync(F('data', 'Actors.json'), 'utf8'), 'le reste du jeu de l\'essai est le vrai (Actors.json)');

        titre('⑥ poser, annuler');
        var autres = {}; [28, 30, 33, 46].forEach(function (n) { autres[n] = octets(n); });
        srv.S.panneau.C._editeurOuvert = true;
        var ouvert = await R('POST', '/api/habitants/poser', { cles: ['29:53'] });
        srv.S.panneau.C._editeurOuvert = false;
        verifier(ouvert.code === 409 && octets(29).equals(avant29), 'RPG Maker ouvert : refusé, la carte ne bouge pas (' + ouvert.code + ')');
        var P = (await R('POST', '/api/habitants/poser', { cles: ['29:53'] })).json;
        verifier(P.ecrit && P.changements.length === 1 && P.changements[0] === 'data/Map029.json' && fs.readFileSync(carte(29), 'utf8').indexOf(JETON) >= 0 && Object.keys(autres).every(function (n) { return octets(n).equals(autres[n]); }),
            'posé : seule la carte 29 change, elle dit « ' + JETON + ' »', P);
        var copies = fs.readdirSync(path.join(process.env.STUDIO_SAUVEGARDES, 'habitants'));
        verifier(copies.some(function (n) { return /^Map029/.test(n) && !/_pose/.test(n); }), 'une copie de la carte d\'avant est gardée (Sauvegardes du Studio\\habitants)');
        var An = await R('POST', '/api/panneau/annuler', { lot: P.lot });
        verifier(An.code === 200 && octets(29).equals(avant29), 'annuler : la carte 29 redevient identique, octet pour octet', An.json);
        var sans = (await R('POST', '/api/habitants/retoucher', { cle: '29:53', chemin: ['bonjourTous'], valeur: null })).json;
        var P2 = (await R('POST', '/api/habitants/poser', { cles: ['29:53'] })).json;
        verifier(!sans.champs.some(function (c) { return c.retouche; }) && P2.ecrit === false && octets(29).equals(avant29), '↺ : la retouche partie, poser n\'écrit rien (la carte est déjà ce que l\'outil pose)', P2);

        titre('⑦ une retouche qui ne mène plus à rien');
        fs.writeFileSync(F('bancs', 'outils', 'habitants', 'retouches.json'), JSON.stringify({ '29:53': { '["pasUnChamp","x"]': 'rien' } }));
        var L2 = (await R('GET', '/api/habitants')).json;
        verifier(L2.avertis.some(function (t) { return /29:53/.test(t) && /ne mène plus/.test(t); }), 'dite (« ' + (L2.avertis[0] || '') + ' »), pas appliquée');
        var P3 = (await R('POST', '/api/habitants/poser', { cles: ['29:53'] })).json;
        verifier(P3.ecrit === false && octets(29).equals(avant29), 'et la pose n\'en est pas changée');
        fs.unlinkSync(F('bancs', 'outils', 'habitants', 'retouches.json'));

        titre('⑧ une personne neuve');
        var m = JSON.parse(fs.readFileSync(carte(29), 'utf8')), id = m.events.length;
        var modele = m.events[53];
        m.events.push({ id: id, name: 'EV_BANC', note: '', x: 3, y: 3, pages: [{ conditions: modele.pages[0].conditions, directionFix: false, image: { tileId: 0, characterName: modele.pages[0].image.characterName, direction: 2, pattern: 1, characterIndex: modele.pages[0].image.characterIndex }, list: [{ code: 0, indent: 0, parameters: [] }], moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true }] });
        fs.writeFileSync(carte(29), JSON.stringify(m));
        var avantNeuf = octets(29);
        var Ev = (await R('GET', '/api/habitants/evenements?carte=29')).json.evenements;
        var libre = Ev.filter(function (e) { return e.ev === id; })[0];
        verifier(libre && libre.muette && !libre.habitant && !libre.voulu && Ev.filter(function (e) { return e.ev === 53; })[0].habitant === 'Mathurin', 'l\'événement vide posé dans la carte est libre ; celui de Mathurin est pris');
        var neuf = { carte: 29, ev: id, nom: 'Philibert', role: 'le rémouleur, bavard', horaire: '8-20', premiere: 'Des couteaux à aiguiser ?', bonjourTous: ['Bien le bonjour !'], discuter: ['La meule tourne, le monde aussi.'], aurevoir: ['À la prochaine lame.'] };
        var r1 = await R('POST', '/api/habitants/nouveau', Object.assign({}, neuf, { ev: 53 }));
        var r2 = await R('POST', '/api/habitants/nouveau', Object.assign({}, neuf, { nom: ' ' }));
        var r3 = await R('POST', '/api/habitants/nouveau', Object.assign({}, neuf, { ev: id + 50 }));
        verifier(r1.code >= 400 && r2.code >= 400 && r3.code >= 400, 'refusés : un événement qui parle déjà (Mathurin, ' + r1.code + '), sans nom (' + r2.code + '), un événement qui n\'existe pas (' + r3.code + ')', [r1.json, r2.json, r3.json]);
        var N = await R('POST', '/api/habitants/nouveau', neuf);
        var L3 = (await R('GET', '/api/habitants')).json, lui = L3.habitants.filter(function (x) { return x.cle === '29:' + id && x.nom === 'Philibert'; })[0];
        var vieux = L3.habitants.filter(function (x) { return x.cle === '29:' + id && x.nom !== 'Philibert'; });
        verifier(N.code === 200 && lui && lui.nom === 'Philibert' && /poser/.test(lui.statut) && N.json.studio, 'sa fiche est faite (studio_fiches.json), il attend d\'être posé', lui);
        verifier(vieux.every(function (x) { return x.statut === 'autre personne' && /Philibert/.test(x.raison) && /Studio/.test(x.raison); }), id === 59 ? 'la vieille fiche de ce numéro (Petit-Louis, retiré par JOKO) lui laisse la place : « ' + (vieux[0] || {}).raison + ' »' : 'aucune vieille fiche ne lui dispute ce numéro', vieux);
        var Fi2 = (await R('GET', '/api/habitants/fiche?cle=29:' + id)).json;
        verifier(Fi2.habitant.nom === 'Philibert' && Fi2.champs.some(function (c) { return c.chemin[0] === 'discuter'; }) && !Fi2.champs.some(function (c) { return c.chemin[0] === 'evenement'; }), 'sa fiche s\'ouvre (la sienne, pas l\'ancienne), ses textes se retouchent comme les autres');
        var r4 = await R('POST', '/api/habitants/nouveau', neuf);
        verifier(r4.code >= 400, 'le même événement une seconde fois : refusé (' + r4.code + ')');
        var P4 = (await R('POST', '/api/habitants/poser', { cles: ['29:' + id] })).json;
        var apres = JSON.parse(fs.readFileSync(carte(29), 'utf8'));
        var page1 = apres.events[id].pages[0], txt = JSON.stringify(page1.list);
        var autresEv = apres.events.every(function (e, i) { return i === id || JSON.stringify(e) === JSON.stringify(m.events[i]); });
        verifier(P4.ecrit && txt.indexOf('Bien le bonjour') >= 0 && txt.indexOf('La meule tourne') >= 0 && autresEv && !octets(29).equals(avantNeuf),
            'posé : sa page parle (' + page1.list.length + ' commandes), les autres événements de la carte n\'ont pas bougé');

        titre('⑨ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await navigateur.newPage({ viewport: { width: 1400, height: 1000 } });
        var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
        page.on('dialog', function (d) { d.accept(); });
        var U = 'http://127.0.0.1:' + srv.port;
        await page.goto(U + '/');
        verifier(await page.locator('a[href="/habitants"]').count() === 1, 'l\'accueil a la carte des habitants');
        await page.goto(U + '/habitants');
        await page.waitForFunction(function () { return document.querySelectorAll('#liste .item').length > 80; }, null, { timeout: 60000 });
        await page.fill('#recherche', 'Mathurin');
        await page.click('#liste .item[data-cle="29:53"]');
        await page.waitForFunction(function () { return document.querySelectorAll('#detail .champ').length > 15; }, null, { timeout: 60000 });
        var bloc = page.locator('#detail .champ', { hasText: 'Bonjour, à tout moment' }).first();
        await bloc.locator('textarea').fill(JETON + '\nUne autre façon de dire bonjour.');
        await bloc.locator('button', { hasText: 'Garder' }).click();
        await page.waitForFunction(function () { return document.querySelector('#detail .champ.retouche'); }, null, { timeout: 60000 });
        var ret2 = JSON.parse(fs.readFileSync(F('bancs', 'outils', 'habitants', 'retouches.json'), 'utf8'))['29:53'];
        verifier(ret2 && JSON.stringify(ret2['["bonjourTous"]']) === JSON.stringify([JETON, 'Une autre façon de dire bonjour.']), 'garder un texte dans la page : la retouche est écrite, le champ marqué', ret2);
        await page.locator('#detail .champ.retouche button', { hasText: '👁' }).click();
        await page.waitForSelector('#detail .champ.retouche .boite');
        verifier(/【Mathurin】/.test(await page.textContent('#detail .champ.retouche .boites')), 'l\'aperçu montre ses boîtes');
        var avantEssai = octets(29);
        await page.fill('#heure', '12');
        await page.click('#detail button:has-text("Essayer")');
        await page.waitForFunction(function () { var W = window.Essai.W; return W && W.SceneManager._scene && W.SceneManager._scene.constructor === W.Scene_Map && W.$gameMap.mapId() === 29 && /parle|pas là/.test(document.getElementById('etatEssai').textContent); }, null, { timeout: 180000 });
        var enJeu = await page.evaluate(function () { var W = window.Essai.W; return { lu: JSON.stringify(W.$dataMap.events[53]).indexOf('Le banc passe par ici.') >= 0, parle: W.$gameMap.isEventRunning(), etat: document.getElementById('etatEssai').textContent }; });
        verifier(enJeu.lu && enJeu.parle && octets(29).equals(avantEssai), 'essayé dans le vrai jeu : la carte 29 de l\'essai porte la retouche, Mathurin parle — rien n\'est écrit', enJeu);
        await page.click('#btnFermerEssai');
        verifier(!erreursPage.length, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        titre('le vrai projet');
        verifier(hacher(copie.vrai('data')) === vraiData && hacher(copie.vrai('bancs', 'outils')) === vraiOutils, 'data/ et bancs/outils/ du vrai projet : intacts');
        copie.nettoyer();
        T.fin();
    }
})();
