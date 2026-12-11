/*
 * LES MODÈLES (Studio → 🧱), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Créer une
 * compétence, un ennemi, un boss et sa troupe, l'essayer dans le vrai jeu avant
 * de l'écrire, puis le créer sans jamais écraser une fiche. Sur une copie :
 *
 *   ① ce que le formulaire propose : les rangs (médianes), les images, les
 *     classes (jamais la 5, seiryu), les balises de boss
 *   ② les places : après la dernière fiche nommée ; une place « vide » qu'une
 *     troupe cite, ou qu'une classe apprend, n'est jamais prise (contre-épreuve)
 *   ③ fabriquer : la formule ratio de son art, <Art:>, <HP Cost:> d'une rune,
 *     <Rang:>, <Boss>, une mécanique, la troupe ; un nom vide, une formule
 *     cassée, la classe 5 : refusés
 *   ④ l'essai : le jeu de l'essai lit la fiche proposée (data/Enemies.json),
 *     le reste à l'identique, et rien n'est écrit
 *   ⑤ créer : seules les places prises changent, la classe apprend ; RPG Maker
 *     ouvert, des places qui ont changé depuis l'essai : refusés ; une seconde
 *     création prend la place suivante
 *   ⑥ annuler : les fichiers reviennent identiques, octet pour octet
 *   ⑦ la page : un boss rempli, vu, essayé dans le vrai jeu (le combat contre
 *     lui), créé ; une compétence essayée (le héros l'a dans ses capacités)
 *
 *   node bancs/navigateur/les_modeles.js
 */
'use strict';
var fs = require('fs'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var FICHIERS = ['Skills', 'Enemies', 'Troops', 'Classes'];

var copie = Copie({
    nom: 'banc_modeles',
    ouvrir: ['data', 'studio'],
    copier: FICHIERS.map(function (f) { return 'data/' + f + '.json'; }),
    sauf: ['docs', 'studio/historique.json', 'studio/medecin.json']
});
var F = copie.F;
fs.mkdirSync(F('docs'));
function lireJ(n) { return JSON.parse(fs.readFileSync(F('data', n + '.json'), 'utf8')); }
function octets(n) { return fs.readFileSync(F('data', n + '.json')); }
function ecrireJ(n, l) { fs.writeFileSync(F('data', n + '.json'), '[\n' + l.map(function (x) { return JSON.stringify(x); }).join(',\n') + '\n]'); }

(async function () {
    var srv = null, navigateur = null, vrais = {}, origine = {};
    FICHIERS.forEach(function (f) { vrais[f] = fs.readFileSync(copie.vrai('data', f + '.json')); });
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var M = srv.S.OUTILS ? srv.S.OUTILS.modeles : require(path.join(copie.vrai('studio'), 'modeles.js'));

        titre('① ce que le formulaire propose');
        var I = (await R('GET', '/api/modeles/infos')).json;
        verifier(['D', 'C', 'B', 'A', 'S', 'boss'].every(function (k) { return I.rangs[k] && I.rangs[k].n > 5 && I.rangs[k].params[0] > 0; }) && I.rangs.D.params[0] < I.rangs.B.params[0] && I.rangs.B.params[0] < I.rangs.S.params[0],
            'les médianes par rang : ' + ['D', 'C', 'B', 'A', 'S', 'boss'].map(function (k) { return k + ' ' + I.rangs[k].params[0] + ' PV'; }).join(', '));
        verifier(I.images.length > 50 && I.instincts.indexOf('meute') >= 0 && I.balisesBoss.some(function (b) { return b.balise === 'Chant'; }), I.images.length + ' images, les instincts, ' + I.balisesBoss.length + ' balises de boss');
        verifier(I.classes.length === 4 && !I.classes.some(function (c) { return c.id === 5; }), 'les classes 1 à 4 — jamais la 5 (seiryu)');

        titre('② les places');
        // on prépare la copie : une fiche nommée tout au bout des ennemis, et deux places vides piégées juste après
        var E = lireJ('Enemies'), Tr = lireJ('Troops'), K = lireJ('Classes'), S = lireJ('Skills');
        var dernier = 0; E.forEach(function (e, i) { if (e && e.name.trim()) dernier = i; });
        var piege = dernier + 1;   // vide, mais une troupe le cite
        var tLibre = Tr.findIndex(function (t, i) { return i > 0 && t && !t.name.trim() && !t.members.length; });
        Tr[tLibre].members = [{ enemyId: piege, x: 100, y: 400, hidden: false }]; Tr[tLibre].name = '';   // une troupe sans nom qui le cite
        ecrireJ('Troops', Tr);
        var sLibre = S.findIndex(function (s, i) { return i > 0 && s && !s.name.trim() && !s.note && !s.effects.length; });
        K[1].learnings.push({ level: 99, note: '', skillId: sLibre }); ecrireJ('Classes', K);   // une place de compétence qu'une classe apprend
        FICHIERS.forEach(function (f) { origine[f] = octets(f); });
        var pE = M.places('Enemies', 2), pS = M.places('Skills', 1), pT = M.places('Troops', 1);
        verifier(pE[0] > dernier && pE.indexOf(piege) < 0, 'un ennemi : après la dernière fiche nommée (' + dernier + '), pas ' + piege + ' qu\'une troupe cite → ' + pE.join(', '));
        verifier(pS[0] !== sLibre && !S[pS[0]].name && pT[0] !== tLibre, 'une compétence : pas la place ' + sLibre + ' qu\'une classe apprend → ' + pS[0] + ' ; une troupe : pas la ' + tLibre + ' qui a un membre → ' + pT[0]);

        titre('③ fabriquer');
        var f = M.fabriquer('competence', { nom: 'Rune du Banc', sorte: 'rune', puissance: 6, cout: 12, classe: 2, niveau: 7 });
        var sk = f[0].apres;
        verifier(f[0].fichier === 'Skills' && sk.damage.formula === 'Math.floor(a.mat * 6 * 200 / (200 + b.mdf))' && /<Art: ecrit>/.test(sk.note) && /<HP Cost: 12%>/.test(sk.note) && sk.mpCost === 0, 'une rune : la formule ratio de MAG, <Art: ecrit>, payée en PV', sk.note);
        verifier(f[1].fichier === 'Classes' && f[1].id === 2 && f[1].apres.learnings.length === K[2].learnings.length + 1 && f[1].apres.learnings.slice(-1)[0].skillId === f[0].id, 'la classe 2 l\'apprend au niveau 7');
        var m = M.fabriquer('competence', { nom: 'Coup du Banc', sorte: 'mouvement', puissance: 3, cout: 20 })[0].apres;
        verifier(m.tpCost === 20 && m.hitType === 1 && /a\.atk \* 3 \* 200 \/ \(200 \+ b\.def\)/.test(m.damage.formula) && /<Art: mouvement>/.test(m.note), 'un mouvement : PT, ATQ contre DÉF, <Art: mouvement>');
        var b = M.fabriquer('boss', { nom: 'Le Boss du Banc', pv: 50, mecaniques: [{ balise: 'IA', valeur: 'sage' }, { balise: 'Chant', valeur: '' }], faiblesses: [8] });
        var be = b[0].apres, bt = b[1].apres;
        verifier(/<Boss>/.test(be.note) && /<Rang: S>/.test(be.note) && /<IA: sage>/.test(be.note) && /<Chant>/.test(be.note) && be.params[0] === Math.round(I.rangs.boss.params[0] * 0.5) && be.traits.some(function (t) { return t.code === 11 && t.dataId === 8 && t.value === 1.6; }), 'un boss : <Boss>, ses mécaniques, la moitié des PV médians des boss (' + be.params[0] + '), faible au Feu');
        verifier(b[1].fichier === 'Troops' && bt.members.length === 1 && bt.members[0].enemyId === b[0].id && /^BOSS · Le Boss du Banc$/.test(bt.name), 'sa troupe « ' + bt.name + ' »');
        var en = M.fabriquer('ennemi', { nom: 'Gelée du Banc', rang: 'C', combien: 3, instinct: 'essaim', monde: 'chapitre1' })[0].apres;
        verifier(/<Rang: C>/.test(en.note) && /<Instinct: essaim>/.test(en.note) && /<Monde: chapitre1>/.test(en.note) && !/<Boss>/.test(en.note) && en.params[0] === I.rangs.C.params[0], 'un ennemi de rang C : son instinct, son monde, les PV médians du rang C');
        function refuse(fn) { try { fn(); return false; } catch (e) { return e.message; } }
        var r1 = refuse(function () { M.fabriquer('ennemi', { nom: '  ' }); }), r2 = refuse(function () { M.fabriquer('competence', { nom: 'X', formule: 'a.atk * (' }); }), r3 = refuse(function () { M.fabriquer('competence', { nom: 'X', classe: 5 }); });
        verifier(r1 && r2 && r3, 'refusés : un nom vide, une formule cassée, la classe 5 (« ' + r3 + ' »)');

        titre('④ l\'essai');
        var p = (await R('POST', '/api/modeles/proposer', { sorte: 'boss', champs: { nom: 'Le Boss du Banc', pv: 50, mecaniques: [{ balise: 'IA', valeur: 'sage' }] } })).json;
        var idB = p.fiches[0].id, idT = p.fiches[1].id;
        var ess = JSON.parse((await R('GET', '/api/modeles/essai/data/Enemies.json')).texte), essT = JSON.parse((await R('GET', '/api/modeles/essai/data/Troops.json')).texte);
        verifier(ess[idB].name === 'Le Boss du Banc' && essT[idT].members[0].enemyId === idB, 'le jeu de l\'essai lit le boss proposé (ennemi ' + idB + ', troupe ' + idT + ')');
        var orig = JSON.parse(origine.Enemies);
        verifier(ess.length === orig.length && ess.every(function (e, i) { return i === idB || JSON.stringify(e) === JSON.stringify(orig[i]); }), 'les autres fiches à l\'identique');
        var idx = await R('GET', '/api/modeles/essai/index.html');
        verifier(idx.code === 200 && /<script/.test(idx.texte) && FICHIERS.every(function (n) { return octets(n).equals(origine[n]); }), 'le reste du jeu servi tel quel ; rien n\'est écrit');

        titre('⑤ créer');
        var c = await R('POST', '/api/modeles/creer', { sorte: 'boss', champs: { nom: 'Le Boss du Banc', pv: 50, mecaniques: [{ balise: 'IA', valeur: 'sage' }] }, attendu: p.fiches.map(function (x) { return { fichier: x.fichier, id: x.id }; }) });
        verifier(c.code === 200 && c.json.lot && lireJ('Enemies')[idB].name === 'Le Boss du Banc' && lireJ('Troops')[idT].name === 'BOSS · Le Boss du Banc', 'créé : l\'ennemi ' + idB + ' et la troupe ' + idT + ' (lot ' + (c.json && c.json.lot) + ')', c.json);
        function lignesChangees(n) { var a = octets(n).toString().split('\n'), o = origine[n].toString().split('\n'); return a.map(function (x, i) { return x === o[i] ? null : i - 1; }).filter(function (x) { return x !== null; }); }
        verifier(JSON.stringify(lignesChangees('Enemies')) === JSON.stringify([idB]) && JSON.stringify(lignesChangees('Troops')) === JSON.stringify([idT]) && octets('Skills').equals(origine.Skills), 'seules leurs deux places ont changé');
        var lotBoss = c.json.lot;
        var p2 = (await R('POST', '/api/modeles/proposer', { sorte: 'competence', champs: { nom: 'Parole du Banc', sorte: 'parole', classe: 3, niveau: 4 } })).json;
        srv.S.panneau.C._editeurOuvert = true;
        var c2 = await R('POST', '/api/modeles/creer', { sorte: 'competence', champs: { nom: 'Parole du Banc', sorte: 'parole', classe: 3, niveau: 4 }, attendu: p2.fiches });
        srv.S.panneau.C._editeurOuvert = false;
        verifier(c2.code === 409 && octets('Skills').equals(origine.Skills), 'RPG Maker ouvert : refusé, rien d\'écrit');
        var c3 = await R('POST', '/api/modeles/creer', { sorte: 'competence', champs: { nom: 'Parole du Banc', sorte: 'parole', classe: 3, niveau: 4 }, attendu: [{ fichier: 'Skills', id: 1 }, { fichier: 'Classes', id: 3 }] });
        verifier(c3.code === 409 && octets('Skills').equals(origine.Skills), 'des places qui ne sont plus celles de l\'essai : refusé');
        var c4 = await R('POST', '/api/modeles/creer', { sorte: 'competence', champs: { nom: 'Parole du Banc', sorte: 'parole', classe: 3, niveau: 4 }, attendu: p2.fiches });
        var idS = p2.fiches[0].id;
        verifier(c4.code === 200 && lireJ('Skills')[idS].name === 'Parole du Banc' && lireJ('Classes')[3].learnings.slice(-1)[0].skillId === idS, 'la compétence ' + idS + ', la classe 3 l\'apprend');
        var p3 = (await R('POST', '/api/modeles/proposer', { sorte: 'boss', champs: { nom: 'Un Autre Boss' } })).json;
        verifier(p3.fiches[0].id !== idB && p3.fiches[1].id !== idT && !lireJ('Enemies')[p3.fiches[0].id].name, 'une seconde création ne prend jamais la place du premier (' + p3.fiches[0].id + ')');

        titre('⑥ annuler');
        var a1 = await R('POST', '/api/panneau/annuler', { lot: c4.json.lot }), a2 = await R('POST', '/api/panneau/annuler', { lot: lotBoss });
        verifier(a1.code === 200 && a2.code === 200 && FICHIERS.every(function (n) { return octets(n).equals(origine[n]); }), 'les deux lots annulés : les quatre fichiers identiques à l\'origine, octet pour octet', [a1.json, a2.json]);

        titre('⑦ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await navigateur.newPage({ viewport: { width: 1400, height: 1000 } });
        var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
        var U = 'http://127.0.0.1:' + srv.port;
        await page.goto(U + '/');
        verifier(await page.locator('a[href="/modeles"]').count() === 1, 'l\'accueil a la carte des modèles');
        await page.goto(U + '/modeles');
        await page.waitForFunction(function () { return document.querySelectorAll('#eMecas .meca').length > 10; });
        await page.click('#onglets button[data-s="boss"]');
        await page.fill('#eNom', 'Le Boss de la Page');
        await page.fill('#ePV', '1');
        await page.fill('#eImage', I.images[0]);
        await page.locator('#eMecas .meca[data-b="IA"] input[type=checkbox]').check();
        await page.locator('#eMecas .meca[data-b="IA"] input:not([type])').fill('sage');
        await page.click('#btnApercu');
        await page.waitForSelector('#apercu .fiche');
        var ap = await page.textContent('#apercu');
        verifier(/Le Boss de la Page/.test(ap) && /<Boss>/.test(ap) && /<IA: sage>/.test(ap) && /BOSS · Le Boss de la Page/.test(ap), 'l\'aperçu : la fiche, ses balises, sa troupe');
        await page.fill('#essaiNiveau', '50');
        await page.click('#btnEssayer');
        await page.waitForFunction(function () { var W = window.Essai.W; return W && W.SceneManager._scene && W.SceneManager._scene.constructor === W.Scene_Battle && W.$gameTroop.members().length; }, null, { timeout: 180000 });
        var enJeu = await page.evaluate(function () { var W = window.Essai.W; return { nom: W.$gameTroop.members()[0].enemy().name, boss: !!W.$gameTroop.members()[0].enemy().meta.Boss, niv: W.$gameParty.members()[0].level }; });
        verifier(enJeu.nom === 'Le Boss de la Page' && enJeu.boss && enJeu.niv === 50 && FICHIERS.every(function (n) { return octets(n).equals(origine[n]); }), 'essayé dans le vrai jeu : le combat contre lui (sa balise <Boss> lue), l\'équipe au niveau 50 — rien n\'est écrit', enJeu);
        await page.click('#btnFermerEssai');
        await page.click('#btnCreer');
        await page.waitForFunction(function () { return /Créé/.test(document.getElementById('etatCreer').textContent); });
        var Ep = lireJ('Enemies'), creeP = Ep.findIndex(function (e) { return e && e.name === 'Le Boss de la Page'; });
        verifier(creeP > 0 && Ep[creeP].params[0] === Math.round(I.rangs.boss.params[0] * 0.01), 'créé depuis la page : l\'ennemi ' + creeP);
        // une compétence, essayée : le héros l'a
        await page.click('#onglets button[data-s="competence"]');
        await page.fill('#cNom', 'Parole de la Page');
        await page.selectOption('#cSorte', 'parole');
        await page.click('#btnApercu');
        await page.waitForSelector('#apercu .fiche');
        await page.selectOption('#essaiHeros', '4');
        await page.click('#btnEssayer');
        await page.waitForFunction(function () { var W = window.Essai.W; return W && W.SceneManager._scene && W.SceneManager._scene.constructor === W.Scene_Battle; }, null, { timeout: 180000 });
        var sk2 = await page.evaluate(function () { var W = window.Essai.W, a = W.$gameActors.actor(4); return a.skills().filter(function (s) { return s.name === 'Parole de la Page'; }).map(function (s) { return s.id; }); });
        verifier(sk2.length === 1 && !lireJ('Skills')[sk2[0]].name, 'la compétence essayée : le héros 4 l\'a (n° ' + sk2[0] + '), elle n\'est pas créée');
        await page.click('#btnFermerEssai');
        verifier(erreursPage.length === 0, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        copie.nettoyer();
        verifier(FICHIERS.every(function (f) { return fs.readFileSync(copie.vrai('data', f + '.json')).equals(vrais[f]); }), 'le vrai projet est intact');
        T.fin();
    }
})();
