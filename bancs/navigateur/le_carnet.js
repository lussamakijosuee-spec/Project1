/*
 * LE CARNET (Studio → 📓), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11 : « l'histoire comme avec l'application Obsidian pour
 * relier les histoires », puis « juste un schéma qui ressemble à Obsidian ».
 * Sur une copie (le carnet vide, data et docs reliés) :
 *
 *   ① l'import : la Bible section par section, les héros (leur profil du jeu
 *     dans leur note de la Bible, Ludwig = ludwing), les habitants (leur fiche),
 *     leurs cartes ; relancé : rien ne bouge ; une note retouchée : gardée
 *   ② une note : créer d'un modèle, écrire, une écriture périmée refusée, les
 *     titres interdits refusés, les liens et les rétroliens, les mentions sans
 *     lien, renommer (les liens des autres suivent), archiver (rien d'effacé)
 *   ③ le jeu : [[Héros 1]] (visage, profil), [[Ennemi 21]], [[Carte 29]],
 *     [[Habitant 29:53]] ; une note qui EST ce héros absorbe son rond ; un
 *     numéro qui n'existe pas : introuvable
 *   ④ le graphe : notes, jeu, notes à créer
 *   ⑤ la page : une note, le profil du jeu et son visage, écrire avec [[ ,
 *     enregistrer, cliquer un lien, le graphe dessiné, un clic ouvre la note
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_carnet.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_carnet', ouvrir: ['studio'], sauf: ['carnet', 'studio/historique.json', 'studio/medecin.json'] });
var F = copie.F;
function hacherDossier(d) {
    if (!fs.existsSync(d)) return 'absent';
    var h = crypto.createHash('sha1');
    (function marcher(x) { fs.readdirSync(x).sort().forEach(function (n) { var p = path.join(x, n), s = fs.statSync(p); if (s.isDirectory()) return marcher(p); h.update(p.slice(d.length)); h.update(fs.readFileSync(p)); }); })(d);
    return h.digest('hex');
}
function note(t) { return fs.readFileSync(F('carnet', t + '.md'), 'utf8'); }

(async function () {
    var srv = null, navigateur = null;
    var vraiCarnet = hacherDossier(copie.vrai('carnet')), vraiData = hacherDossier(copie.vrai('data'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var enc = encodeURIComponent;

        titre('① l\'import');
        var avant = (await R('GET', '/api/carnet/import')).json;
        verifier(avant.nouvelles.length > 250 && !fs.existsSync(F('carnet')), 'l\'aperçu de l\'import : ' + avant.nouvelles.length + ' notes nouvelles, rien d\'écrit encore');
        var imp = (await R('POST', '/api/carnet/import', {})).json;
        var L = (await R('GET', '/api/carnet')).json;
        var types = {}; L.notes.forEach(function (n) { types[n.type] = (types[n.type] || 0) + 1; });
        verifier(imp.nouvelles.length === avant.nouvelles.length && L.notes.length === imp.nouvelles.length && types.personnage > 100 && types.lieu > 10 && types.organisation > 5,
            'importé : ' + L.notes.length + ' notes (' + Object.keys(types).map(function (k) { return types[k] + ' ' + k; }).join(', ') + ')');
        var vesper = note('Vesper');
        verifier(/jeu: Héros 1/.test(vesper) && /source: bible/.test(vesper) && /## Dans le jeu/.test(vesper) && /CONTRE-ATTAQUE/.test(vesper) && /\[\[Ludwig\]\]/.test(vesper),
            'Vesper : sa note de la Bible, « jeu: Héros 1 », son profil du jeu ajouté, Ludwig relié dans le texte');
        var ludwig = note('Ludwig');
        verifier(/alias: ludwing/.test(ludwig) && /jeu: Héros 3/.test(ludwig), 'Ludwig (la Bible) a pour autre nom « ludwing » (le jeu)');
        var mat = note('Mathurin');
        verifier(/jeu: Habitant 29:53/.test(mat) && /## Son secret\nil chuchote très bien/.test(mat) && /lieu: \[\[Ville Forestière\]\]/.test(mat) && /\[\[Tobias\]\]/.test(mat),
            'Mathurin : sa fiche d\'habitant (le secret, le vécu, ses liens), sa carte');
        verifier(fs.existsSync(F('carnet', 'Ville Forestière.md')) && /jeu: Carte 29/.test(note('Ville Forestière')) && /\[\[Mathurin\]\]/.test(note('Ville Forestière')), 'la Ville Forestière : « jeu: Carte 29 », qui y vit');
        var re = (await R('GET', '/api/carnet/import')).json;
        verifier(re.nouvelles.length === 0 && re.misesAJour.length === 0 && re.identiques.length === imp.nouvelles.length, 'relancé : rien de neuf, tout est déjà à jour');
        fs.appendFileSync(F('carnet', 'Mathurin.md'), '\nUne ligne de JOKO.\n');
        var re2 = (await R('GET', '/api/carnet/import')).json;
        verifier(re2.gardees.indexOf('Mathurin') >= 0 && re2.gardees.length === 1, 'une note retouchée (Mathurin) : l\'import la garde telle quelle');
        await R('POST', '/api/carnet/import', {});
        verifier(/Une ligne de JOKO/.test(note('Mathurin')), 'importé de nouveau : la ligne de JOKO est toujours là');

        titre('② une note');
        var c = await R('POST', '/api/carnet/creer', { titre: 'La veille du départ', modele: 'scene' });
        verifier(c.code === 200 && /type: scene/.test(note('La veille du départ')) && /## Qui/.test(note('La veille du départ')), 'créée du modèle « scène » (son en-tête, ses parties)');
        verifier((await R('POST', '/api/carnet/creer', { titre: 'Vesper', modele: 'idee' })).code === 409, 'un titre déjà pris : refusé');
        verifier((await R('POST', '/api/carnet/creer', { titre: 'ludwing', modele: 'idee' })).code === 409, 'l\'autre nom d\'une note (ludwing) : refusé aussi');
        verifier((await R('POST', '/api/carnet/creer', { titre: 'a/b', modele: 'idee' })).code === 400 && (await R('POST', '/api/carnet/creer', { titre: '_x', modele: 'idee' })).code === 400, 'un titre avec « / » ou qui commence par « _ » : refusé');
        var n1 = (await R('GET', '/api/carnet/note?titre=' + enc('La veille du départ'))).json;
        var texte = '---\ntype: scene\nchapitre: 1\n---\n# La veille du départ\n\n[[Mathurin]] crie l\'avis. [[ludwing]] rit. [[Interrupteur 27]] et [[Personne Inconnue]].\nAnnick attend.\n';
        var w = await R('POST', '/api/carnet/ecrire', { titre: 'La veille du départ', contenu: texte, avant: n1.empreinte });
        verifier(w.code === 200 && note('La veille du départ') === texte, 'écrite');
        verifier((await R('POST', '/api/carnet/ecrire', { titre: 'La veille du départ', contenu: 'x', avant: n1.empreinte })).code === 409 && note('La veille du départ') === texte, 'une écriture d\'après une version périmée : refusée, rien ne change');
        var n2 = (await R('GET', '/api/carnet/note?titre=' + enc('La veille du départ'))).json;
        var parCible = {}; n2.liens.forEach(function (l) { parCible[l.cible] = l; });
        verifier(parCible.Mathurin.note === 'Mathurin' && parCible.ludwing.note === 'Ludwig' && parCible['Interrupteur 27'].jeu && parCible['Personne Inconnue'].manque,
            'ses liens : une note, un autre nom (ludwing → Ludwig), le jeu, une note à créer');
        var m2 = (await R('GET', '/api/carnet/note?titre=Mathurin')).json;
        verifier(m2.retro.some(function (r) { return r.titre === 'La veille du départ'; }), 'Mathurin sait qui parle de lui (la scène est dans ses rétroliens)');
        var an = (await R('GET', '/api/carnet/note?titre=Annick')).json;
        verifier(an.mentions.some(function (r) { return r.titre === 'La veille du départ'; }) && !an.retro.some(function (r) { return r.titre === 'La veille du départ'; }), 'Annick, nommée sans lien : dans « la nomment sans lien », pas dans les rétroliens');
        var rn = (await R('POST', '/api/carnet/renommer', { ancien: 'Mathurin', nouveau: 'Mathurin le crieur' })).json;
        verifier(rn.liensChanges >= 2 && /\[\[Mathurin le crieur\]\] crie/.test(note('La veille du départ')) && /\[\[Mathurin le crieur\]\]/.test(note('Ville Forestière')) && !fs.existsSync(F('carnet', 'Mathurin.md')),
            'renommé : ' + rn.liensChanges + ' liens des autres notes suivent');
        var ar = (await R('POST', '/api/carnet/archiver', { titre: 'La veille du départ' })).json;
        verifier(ar.archive && fs.existsSync(F(ar.archive)) && !fs.existsSync(F('carnet', 'La veille du départ.md')), 'archivée : rangée dans ' + ar.archive + ', rien d\'effacé');

        titre('③ le jeu');
        var h1 = (await R('GET', '/api/carnet/jeu?genre=heros&id=1')).json;
        verifier(h1.nom === 'Vesper' && h1.image && /img\/faces\//.test(h1.image.fichier) && fs.existsSync(F(h1.image.fichier)), '[[Héros 1]] : Vesper, son visage (' + h1.image.fichier + ')');
        var e21 = (await R('GET', '/api/carnet/jeu?genre=ennemi&id=21')).json;
        verifier(/Kevératus/.test(e21.nom) && e21.image && fs.existsSync(F(e21.image.fichier)) && /PV/.test(e21.texte), '[[Ennemi 21]] : ' + e21.nom + ', son image de combat');
        var c29 = (await R('GET', '/api/carnet/jeu?genre=carte&id=29')).json, h53 = (await R('GET', '/api/carnet/jeu?genre=habitant&id=29:53')).json;
        verifier(c29.trouve && /cases/.test(c29.texte) && h53.trouve && h53.sprite && /habitants\?cle=29%3A53/.test(h53.lien), '[[Carte 29]] et [[Habitant 29:53]] : trouvés, l\'image du crieur, le lien vers ses répliques');
        var faux = (await R('GET', '/api/carnet/jeu?genre=ennemi&id=99999')).json;
        verifier(faux.trouve === false, 'contre-épreuve : [[Ennemi 99999]] est dit introuvable');

        titre('④ le graphe');
        var G = (await R('GET', '/api/carnet/graphe')).json;
        var ids = {}; G.noeuds.forEach(function (n) { ids[n.id] = n; });
        verifier(ids['n:Vesper'] && ids['n:Vesper'].jeu && !ids['j:heros:1'] && ids['n:Mathurin le crieur'] && !ids['j:habitant:29:53'],
            G.noeuds.length + ' ronds, ' + G.aretes.length + ' liens ; Vesper est le Héros 1 (un seul rond), Mathurin l\'Habitant 29:53');
        verifier(G.noeuds.some(function (n) { return n.type === 'manque'; }) && G.aretes.every(function (a) { return ids[a.a] && ids[a.b]; }), 'les notes à créer sont des ronds à part ; chaque lien relie deux ronds qui existent');

        titre('⑤ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var pg = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreursPage = []; pg.on('pageerror', function (e) { erreursPage.push(e.message); });
        pg.on('dialog', function (d) { d.accept(); });
        var U = 'http://127.0.0.1:' + srv.port;
        await pg.goto(U + '/');
        verifier(await pg.locator('a[href="/carnet"]').count() === 1, 'l\'accueil a la carte 📓');
        await pg.goto(U + '/carnet?note=Vesper');
        await pg.waitForSelector('.carte-jeu canvas');
        await pg.waitForFunction(function () { var c = document.querySelector('.carte-jeu canvas'); return c && c.width > 50; });
        var vu = await pg.evaluate(function () { return { titre: document.querySelector('.barre-note h1').textContent, carte: document.querySelector('.carte-jeu').textContent, retro: document.querySelectorAll('#droite .retro').length }; });
        verifier(/Vesper/.test(vu.titre) && /Héros 1/.test(vu.carte) && vu.retro > 2, 'Vesper : sa carte du jeu (visage dessiné), ' + vu.retro + ' notes qui parlent d\'elle');
        await pg.click('.rendu a.lien[data-note="Ludwig"]');
        await pg.waitForFunction(function () { return /Ludwig/.test(document.querySelector('.barre-note h1').textContent); });
        verifier(true, 'un clic sur [[Ludwig]] ouvre sa note');
        await pg.click('#btnNouvelle'); await pg.fill('#nvTitre', 'Le banc écrit'); await pg.selectOption('#nvModele', 'idee'); await pg.click('#nvCreer');
        await pg.waitForSelector('textarea.edition');
        await pg.focus('textarea.edition');
        await pg.keyboard.press('Control+End');
        await pg.keyboard.type('\nUn mot pour [[Aure');
        await pg.waitForFunction(function () { var a = document.getElementById('auto'); return a.style.display === 'block' && /Aurevel/.test(a.textContent); });
        await pg.keyboard.press('Enter');
        var val = await pg.inputValue('textarea.edition');
        verifier(/\[\[Aurevel\]\]/.test(val), 'écrire « [[Aure » propose Aurevel ; Entrée le complète : ' + val.split('\n').pop());
        await pg.keyboard.press('Control+s');
        await pg.waitForFunction(function () { return !document.querySelector('textarea.edition') && document.querySelector('.rendu a.lien[data-note="Aurevel"]'); });
        verifier(/\[\[Aurevel\]\]/.test(note('Le banc écrit')), 'Ctrl+S : écrite dans carnet/Le banc écrit.md, le lien se lit');
        await pg.click('#onglets button[data-vue="graphe"]');
        await pg.waitForFunction(function () { return window.Graphe && Graphe.noeuds().length > 200 && Graphe.chaleur() < 0.3; }, null, { timeout: 60000 });
        S_ok = await pg.evaluate(function () { var cv = document.getElementById('toile'); var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, k = 0; for (var i = 0; i < d.length; i += 400) if (d[i + 3] && (d[i] !== d[i + 1] || d[i + 1] !== d[i + 2])) k++; return k; });
        verifier(S_ok > 50, 'le graphe est dessiné (' + S_ok + ' points colorés)');
        await pg.fill('#chercheGraphe', 'Aurevel');
        await pg.evaluate(function () { var s = document.getElementById('local'); s.checked = true; s.onchange(); });
        await pg.waitForTimeout(400);
        var ouvert = await pg.evaluate(function () {
            var n = Graphe.noeuds().filter(function (x) { return x.titre === 'Le banc écrit'; })[0];
            return !!n;
        });
        verifier(ouvert, 'le graphe a la note neuve (autour de la note ouverte)');
        verifier(!erreursPage.length, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        titre('le vrai projet');
        verifier(hacherDossier(copie.vrai('carnet')) === vraiCarnet && hacherDossier(copie.vrai('data')) === vraiData, 'carnet/ et data/ du vrai projet : intacts');
        copie.nettoyer();
        T.fin();
    }
})();
var S_ok = 0;
