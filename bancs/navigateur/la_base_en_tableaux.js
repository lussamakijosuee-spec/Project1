/*
 * LA BASE EN TABLEAUX (Studio → 🗃), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». La base
 * de données en tableaux (lire, modifier plusieurs fiches, enregistrer, annuler)
 * et le calculateur de dégâts par le vrai moteur. Sur une copie du projet :
 *
 *   ① lire : les fichiers, les colonnes, les lignes (une compétence, un ennemi
 *     et son rang lu dans sa note)
 *   ② écrire : deux compétences changées, les autres fiches identiques octet
 *     pour octet ; une copie de secours ; un lot dans l'historique
 *   ③ les refus : la valeur d'avant ne correspond plus, RPG Maker ouvert, une
 *     formule qui ne se compile pas, un champ en lecture, un nombre attendu —
 *     rien n'est écrit
 *   ④ annuler le lot : le fichier revient identique, octet pour octet
 *   ⑤ la page : double-clic, une case changée (jaune), la sélection × 2 sur les
 *     PM, enregistrer, le fichier suit ; annuler depuis la page
 *   ⑥ le calculateur : les dégâts du moteur (Math.random fixé) ; une formule du
 *     brouillon qui double change le résultat du double ; sans le brouillon, comme
 *     avant ; les niveaux montent ; une formule plantée est dite, pas un plantage
 *
 *   node bancs/navigateur/la_base_en_tableaux.js
 */
'use strict';
var fs = require('fs'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({
    nom: 'banc_base',
    ouvrir: ['data', 'studio'],
    copier: ['data/Skills.json', 'data/Weapons.json'],
    sauf: ['docs', 'studio/historique.json', 'studio/medecin.json']
});
var F = copie.F;
fs.mkdirSync(F('docs'));
function lignesDe(f) { return fs.readFileSync(f, 'utf8').split(/\r?\n/); }

(async function () {
    var srv = null, navigateur = null;
    var avant = { s: fs.readFileSync(copie.vrai('data', 'Skills.json')), w: fs.readFileSync(copie.vrai('data', 'Weapons.json')) };
    var origine = fs.readFileSync(F('data', 'Skills.json'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };

        titre('① lire');
        var fichiers = (await R('GET', '/api/base')).json;
        verifier(Array.isArray(fichiers) && fichiers.length === 8 && fichiers.every(function (f) { return f.n > 0; }), 'les 8 fichiers : ' + fichiers.map(function (f) { return f.nom + ' ' + f.n; }).join(', '));
        var t = (await R('GET', '/api/base/Skills')).json;
        var l = t.lignes.find(function (x) { return x.id === 10; }), sk = JSON.parse(origine)[10];
        verifier(l && l.v.name === sk.name && l.v.mpCost === sk.mpCost && l.v['damage.formula'] === sk.damage.formula, 'la compétence 10 « ' + sk.name + ' » : nom, PM, formule');
        verifier(t.colonnes.some(function (c) { return c.cle === 'stypeId' && c.options.length > 5; }) && t.colonnes.some(function (c) { return c.cle === 'damage.elementId' && c.options.some(function (o) { return o.t === 'FEU'; }); }), 'les listes viennent de System.json (types, éléments)');
        var te = (await R('GET', '/api/base/Enemies')).json, enn = JSON.parse(fs.readFileSync(F('data', 'Enemies.json'), 'utf8'));
        var rangé = enn.find(function (e) { return e && /<Rang:\s*B>/i.test(e.note); });
        var le = te.lignes.find(function (x) { return x.id === rangé.id; });
        verifier(le && le.v['@Rang'] === 'B' && le.v['params.0'] === rangé.params[0] && te.colonnes.find(function (c) { return c.cle === '@Rang'; }).lecture, 'l\'ennemi ' + rangé.id + ' : son rang B lu dans sa note (en lecture), ses PV');
        verifier((await R('GET', '/api/base/Rien')).code === 404, 'un fichier inconnu : 404');

        titre('② écrire');
        var r = await R('POST', '/api/base/ecrire', { fichier: 'Skills', motif: 'banc', changements: [
            { id: 10, champ: 'mpCost', avant: sk.mpCost, apres: sk.mpCost + 7 },
            { id: 11, champ: 'name', avant: JSON.parse(origine)[11].name, apres: 'Nom du banc' }] });
        verifier(r.code === 200 && r.json.ecrit && r.json.journal.length === 2 && r.json.lot, 'écrit : 2 changements, lot ' + r.json.lot, r.json);
        var a = lignesDe(F('data', 'Skills.json')), o = origine.toString('utf8').split(/\r?\n/);
        var diff = a.map(function (x, i) { return x === o[i] ? null : i; }).filter(function (x) { return x !== null; });
        verifier(a.length === o.length && diff.length === 2 && JSON.parse(a[11].replace(/,$/, '')).mpCost === sk.mpCost + 7 && JSON.parse(a[12].replace(/,$/, '')).name === 'Nom du banc', 'seules les lignes des fiches 10 et 11 ont changé (' + diff.join(', ') + ')');
        verifier(r.json.copie && fs.readFileSync(r.json.copie).equals(origine), 'la copie de secours est le fichier d\'avant');
        var h = (await R('GET', '/api/panneau/historique')).json, lot = h.lots.find(function (x) { return x.id === r.json.lot; });
        verifier(lot && lot.motif === 'banc' && lot.changements[0].type === 'base' && lot.changements[0].texteChamp === 'PM', 'le lot est dans l\'historique du panneau');
        var lotEcrit = r.json.lot, apresEcrit = fs.readFileSync(F('data', 'Skills.json'));

        titre('③ les refus');
        async function refus(corps, statut, quoi) {
            var x = await R('POST', '/api/base/ecrire', corps);
            verifier(x.code === statut && fs.readFileSync(F('data', 'Skills.json')).equals(apresEcrit), quoi + ' → ' + x.code + ' : ' + (x.json.erreur || '').slice(0, 90), x.json);
        }
        await refus({ fichier: 'Skills', changements: [{ id: 10, champ: 'mpCost', avant: sk.mpCost, apres: 3 }] }, 409, 'la valeur d\'avant ne correspond plus');
        srv.S.panneau.C._editeurOuvert = true;
        await refus({ fichier: 'Skills', changements: [{ id: 10, champ: 'mpCost', avant: sk.mpCost + 7, apres: 3 }] }, 409, 'RPG Maker ouvert');
        srv.S.panneau.C._editeurOuvert = false;
        await refus({ fichier: 'Skills', changements: [{ id: 10, champ: 'damage.formula', avant: sk.damage.formula, apres: 'a.atk * (4' }] }, 400, 'une formule qui ne se compile pas');
        await refus({ fichier: 'Skills', changements: [{ id: 10, champ: 'id', avant: 10, apres: 3 }] }, 400, 'un champ en lecture');
        await refus({ fichier: 'Skills', changements: [{ id: 10, champ: 'mpCost', avant: sk.mpCost + 7, apres: 'beaucoup' }] }, 400, 'un nombre attendu');
        await refus({ fichier: 'Skills', changements: [{ id: 11, champ: 'name', avant: 'Nom du banc', apres: 'X' }, { id: 10, champ: 'mpCost', avant: 0, apres: 1 }] }, 409, 'un lot dont un seul changement est faux : rien n\'est écrit');

        titre('④ annuler');
        var an = await R('POST', '/api/panneau/annuler', { lot: lotEcrit });
        verifier(an.code === 200 && fs.readFileSync(F('data', 'Skills.json')).equals(origine), 'le lot annulé : Skills.json identique à l\'origine, octet pour octet', an.json);
        h = (await R('GET', '/api/panneau/historique')).json;
        verifier(h.lots.find(function (x) { return x.id === lotEcrit; }).annule === an.json.lot, 'le lot est marqué annulé');
        verifier((await R('POST', '/api/panneau/annuler', { lot: lotEcrit })).code === 400, 'contre-épreuve : on n\'annule pas deux fois');

        titre('⑤ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
        var U = 'http://127.0.0.1:' + srv.port;
        await page.goto(U + '/');
        verifier(await page.locator('a[href="/base"]').count() === 1, 'l\'accueil a la carte de la base');
        await page.goto(U + '/base');
        await page.waitForSelector('#table tbody tr');
        // une case : double-clic, saisir, Entrée
        await page.fill('#filtre', sk.name);
        await page.waitForFunction(function () { return document.querySelector('#table tbody tr[data-id="10"]') && document.querySelectorAll('#table tbody tr').length < 10; });
        await page.dblclick('#table tbody tr[data-id="10"] td[data-cle="mpCost"]');
        await page.fill('#table tbody tr[data-id="10"] td[data-cle="mpCost"] input', String(sk.mpCost + 5));
        await page.keyboard.press('Enter');
        await page.waitForSelector('#table tbody tr[data-id="10"] td.modifie[data-cle="mpCost"]');
        verifier(fs.readFileSync(F('data', 'Skills.json')).equals(origine), 'la case est jaune ; rien n\'est écrit avant « Enregistrer »');
        // la sélection : × 2 sur les PM des compétences 2 et 3
        await page.fill('#filtre', '');
        await page.waitForFunction(function () { return document.querySelectorAll('#table tbody tr').length > 100; });
        var S0 = JSON.parse(origine), deux = S0.filter(function (x) { return x && x.id > 20 && x.id < 400 && x.mpCost > 0 && x.mpCost < 100; }).slice(0, 2).map(function (x) { return x.id; });
        for (var id of deux) await page.check('#table tbody tr[data-id="' + id + '"] td:first-child input');
        await page.click('#btnLot');
        await page.selectOption('#lotChamp', 'mpCost');
        await page.selectOption('#lotOp', 'x');
        await page.fill('#lotValeur', '2');
        await page.click('#lotAppliquer');
        page.once('dialog', function (d) { d.accept('page du banc'); });
        await page.click('#btnEnregistrer');
        await Copie.attendre(function () { return !fs.readFileSync(F('data', 'Skills.json')).equals(origine); }, 15000);
        var S1 = JSON.parse(fs.readFileSync(F('data', 'Skills.json'), 'utf8'));
        verifier(S1[10].mpCost === sk.mpCost + 5 && S1[deux[0]].mpCost === S0[deux[0]].mpCost * 2 && S1[deux[1]].mpCost === S0[deux[1]].mpCost * 2 && S1.every(function (x, i) { return !x || i === 10 || deux.indexOf(i) >= 0 || x.mpCost === S0[i].mpCost; }), 'enregistré depuis la page : la case (PM ' + S1[10].mpCost + '), la sélection × 2 (n° ' + deux[0] + ' : ' + S0[deux[0]].mpCost + ' → ' + S1[deux[0]].mpCost + ', n° ' + deux[1] + ' : ' + S0[deux[1]].mpCost + ' → ' + S1[deux[1]].mpCost + '), pas les autres');
        await page.waitForFunction(function () { return /Brouillon vide/.test(document.getElementById('etatBrouillon').textContent); });
        verifier(true, 'le brouillon est vidé');
        // annuler depuis la page
        await page.click('#blocHistorique summary');
        await page.waitForSelector('#historique button');
        page.once('dialog', function (d) { d.accept(); });
        await page.locator('#historique button', { hasText: 'Annuler' }).first().click();
        await Copie.attendre(function () { return fs.readFileSync(F('data', 'Skills.json')).equals(origine); }, 15000);
        verifier(fs.readFileSync(F('data', 'Skills.json')).equals(origine), 'annulé depuis la page : identique à l\'origine');
        // une formule cassée dans la case : refusée, pas dans le brouillon
        await page.fill('#filtre', sk.name);
        await page.waitForFunction(function () { return document.querySelector('#table tbody tr[data-id="10"]') && document.querySelectorAll('#table tbody tr').length < 10; });
        await page.click('#btnColonnes');
        verifier(await page.locator('#table tbody tr[data-id="10"] td[data-cle="damage.formula"]').count() === 1, 'la formule est une colonne affichée');
        await page.dblclick('#table tbody tr[data-id="10"] td[data-cle="damage.formula"]');
        await page.fill('#table tbody tr[data-id="10"] td[data-cle="damage.formula"] textarea', 'a.atk * (');
        await page.keyboard.press('Control+Enter');
        await page.waitForFunction(function () { return /ne se compile pas/.test((document.getElementById('toast') || {}).textContent || ''); });
        verifier(await page.locator('td.modifie').count() === 0, 'une formule cassée : refusée dans la case, pas dans le brouillon');

        titre('⑥ le calculateur');
        await page.click('#onglets button[data-f="#calcul"]');
        await page.waitForFunction(function () { return document.querySelectorAll('#cAction option').length > 100; });
        // la compétence choisie : celle de Vesper la plus simple, une formule en a. : la 1, l'Attaque ; contre la troupe 1 (le Murmure)
        var opts = { lanceurSorte: 'heros', lanceur: 1, niveau: 30, sorte: 'skill', action: 1, cibleSorte: 'ennemi', cible: 1, niveauCible: 1 };
        var calc = async function (o) { return page.evaluate(function (o) { return Calcul.calculer(o).then(function (r) { return r; }, function (e) { return { erreur: e.message }; }); }, o); };
        var c1 = await calc(Object.assign({ brouillon: false }, opts));
        verifier(c1.un && c1.un.moy > 0 && c1.un.min <= c1.un.moy && c1.un.moy <= c1.un.max && c1.un.sujet === 'Vesper', 'l\'Attaque de Vesper (niv. 30) sur « ' + (c1.un && c1.un.cible) + ' » : ' + (c1.un && [c1.un.min, c1.un.moy, c1.un.max].join(' / ')), c1);
        // à la main : le moteur du jeu lui-même, dans la même page cachée
        var main = await page.evaluate(function () {
            var W = document.getElementById('jeu').contentWindow, a = new W.Game_Actor(1); a._level = 30; a._exp[a._classId] = a.expForLevel(30); a.initSkills(); a.refresh();
            W.$gameActors._data[1] = a;   // comme en jeu : celui qui frappe est le héros de l'équipe (un plugin lit $gameActors.actor(1))
            var e = new W.Game_Enemy(1, 0, 0), act = new W.Game_Action(a); act.setSkill(1);
            W.$gameParty._inBattle = true; W.$gameTroop._enemies = [e];
            var r = W.Math.random; W.Math.random = function () { return 0.5; };
            var v = act.makeDamageValue(e, false); W.Math.random = r; W.$gameParty._inBattle = false;
            return { v: v, f: W.$dataSkills[1].damage.formula, atk: a.atk, def: e.def };
        });
        verifier(Math.abs(main.v - c1.un.moy) <= 1, 'le même coup calculé à la main par le moteur : ' + main.v + ' (formule « ' + main.f + ' », ATQ ' + main.atk + ', DÉF ' + main.def + ')');
        // le brouillon : la même formule, doublée
        await page.evaluate(function (f) { brouillon = { Skills: { '1': { 'damage.formula': { avant: f, apres: '(' + f + ') * 2' } } } }; garder(); }, main.f);
        var c2 = await calc(Object.assign({ brouillon: true }, opts)), c3 = await calc(Object.assign({ brouillon: false }, opts));
        verifier(c2.un && Math.abs(c2.un.moy / c1.un.moy - 2) < 0.02, 'avec le brouillon (formule × 2) : ' + (c2.un && c2.un.moy) + ', le double de ' + c1.un.moy, c2);
        verifier(c3.un && c3.un.moy === c1.un.moy, 'contre-épreuve : sans le brouillon, comme avant (' + (c3.un && c3.un.moy) + ') — la fiche du jeu est remise');
        verifier(c1.niveaux && c1.niveaux.length >= 9 && c1.niveaux[0].niveau === 1 && c1.niveaux.every(function (x) { return x.moy > 0; }), 'à chaque niveau : ' + (c1.niveaux || []).map(function (x) { return x.niveau + ':' + x.moy; }).join(' '));
        await page.evaluate(function () { brouillon = { Skills: { '1': { 'damage.formula': { avant: '', apres: 'a.atk *' } } } }; garder(); });
        var c4 = await calc(Object.assign({ brouillon: true }, opts));
        var c5 = await calc(Object.assign({ brouillon: false }, opts));
        verifier((c4.erreur || (c4.un && c4.un.moy === 0)) && c5.un && c5.un.moy === c1.un.moy, 'une formule plantée dans le brouillon : dite ou 0 (MV), et le jeu reste juste ensuite', { c4: c4, c5: c5 && c5.un && c5.un.moy });
        await page.evaluate(function () { brouillon = {}; garder(); });
        // la page : le bouton
        await page.selectOption('#cLanceur', '1');
        await page.click('#cCalculer');
        await page.waitForFunction(function () { return /Dégâts moyens/.test(document.getElementById('cResultat').textContent); });
        verifier(/À chaque niveau de Vesper/.test(await page.textContent('#cResultat')), 'le bouton « Calculer » : le résultat et la table des niveaux');
        verifier(erreursPage.length === 0, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        copie.nettoyer();
        verifier(fs.readFileSync(copie.vrai('data', 'Skills.json')).equals(avant.s) && fs.readFileSync(copie.vrai('data', 'Weapons.json')).equals(avant.w), 'le vrai projet est intact');
        T.fin();
    }
})();
