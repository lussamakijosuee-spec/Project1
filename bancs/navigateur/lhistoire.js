/*
 * L'HISTOIRE (Studio → 📓 Carnet → 📅 🎬 🤫 🧵 👪 🌿 📖), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, sur les idées pour l'histoire : la frise et les âges, le
 * tableau des scènes, qui sait quoi, les fils ouverts, le script, l'arbre des
 * liens, les arcs. Sur une copie, un carnet planté :
 *
 *   ① la frise : deux dates pour la Grande Chute attrapées, un enfant pas né
 *     qui s'en souvient, un autre qui avait deux ans, une naissance « avant la
 *     révolution » qui ne tient pas — puis, corrigés, plus aucune alerte
 *   ② les scènes : rangées par Chapitre et par ordre, une scène déplacée (le
 *     fichier change), un état qui avance, une écriture périmée refusée, une
 *     scène neuve avec ses champs
 *   ③ qui sait quoi : Mathurin ne doit pas savoir ce que la Chancellerie cache,
 *     et le dit dans ses vraies répliques (une fuite) ; un mot qu'il ne dit
 *     jamais : rien
 *   ④ les fils : payé avant d'être semé, attrapé ; un fil ouvert
 *   ⑤ les liens : la famille (« père de ») et un ami, pas de la famille
 *   ⑥ les arcs : Vesper (un héros) au Chapitre 1, rien aux autres
 *   ⑦ le script : les répliques de Mathurin, un nom écrit autrement et un
 *     « lac » attrapés, une note propre sans rien
 *   ⑧ la page : chaque vue dessinée, une scène glissée à la souris, un état
 *     cliqué, le script lu
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/lhistoire.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_histoire', ouvrir: ['studio'], sauf: ['carnet', 'studio/historique.json', 'studio/medecin.json'] });
var F = copie.F;
function hacherDossier(d) {
    if (!fs.existsSync(d)) return 'absent';
    var h = crypto.createHash('sha1');
    (function marcher(x) { fs.readdirSync(x).sort().forEach(function (n) { var p = path.join(x, n), s = fs.statSync(p); if (s.isDirectory()) return marcher(p); h.update(p.slice(d.length)); h.update(fs.readFileSync(p)); }); })(d);
    return h.digest('hex');
}
function planter(t, champs, texte) {
    fs.mkdirSync(F('carnet'), { recursive: true });
    var tete = Object.keys(champs).map(function (k) { return k + ': ' + champs[k]; }).join('\n');
    fs.writeFileSync(F('carnet', t + '.md'), '---\n' + tete + '\n---\n# ' + t + '\n\n' + (texte || '') + '\n');
}
function note(t) { return fs.readFileSync(F('carnet', t + '.md'), 'utf8'); }

planter('Mathurin', { type: 'personnage', naissance: '-50', jeu: 'Habitant 29:53' }, 'Le crieur.');
planter('Le Vieux', { type: 'personnage', age: 'soixante ans' }, 'Il a vu la Grande Chute, il y a douze ans.\n\n## Ses liens\n- père de [[Brune]]\n- ami de [[Mathurin]]');
planter('Brune', { type: 'personnage', age: '40 ans' }, 'La Grande Chute, il y a quinze ans, l\'a ruinée.');
planter('Témoin', { type: 'personnage' }, 'La Grande Chute, il y a douze ans, a tout pris.');
planter('Petit', { type: 'personnage', naissance: '-8' }, 'Il se souvient de la Grande Chute, il y a douze ans.');
planter('Ado', { type: 'personnage', naissance: '-14' }, 'Il se souvient de la Grande Chute, il y a douze ans.');
planter('Oswald', { type: 'personnage' }, 'Né il y a vingt ans, juste avant la révolution, il en garde la colère.');
planter('La révolution', { type: 'evenement', date: '-22', cles: 'révolution' }, '## Ce qui s\'est passé\nLe roi est tombé.');
planter('Vesper', { type: 'personnage', jeu: 'Héros 1' }, '## Son arc\n- Chapitre 1 : elle doute de sa lame\n- Chapitre 2 : \n- Chapitre 3 :');
planter('Le départ', { type: 'scene', chapitre: '1', ordre: '1', etat: 'idée' }, '## Qui\n- [[Mathurin]]\n- [[…]]\n\n## Ce qui se passe\nIl crie le départ.');
planter('Le retour', { type: 'scene', chapitre: '1', ordre: '2', etat: 'écrite' }, '## Qui\n- [[Brune]]\n\n## Ce qui se passe\nElle attend.');
planter('Le pont', { type: 'scene', chapitre: '2', ordre: '1', etat: 'idée' }, '## Ce qui se passe\nLe masqué parle.');
planter('Une idée', { type: 'scene', etat: 'idée' }, '## Ce qui se passe\nPeut-être.');
planter('Le masqué sait', { type: 'fil', seme: '[[Le pont]]', paye: '[[Le départ]]' }, '## L\'indice\nIl sait trop de choses.');
planter('La cloche', { type: 'fil', seme: '[[Le départ]]', chapitre: '3' }, '## L\'indice\nLa cloche fêlée.');
planter('Ce que cache la Chancellerie', { type: 'secret', mots: 'Chancellerie' }, '## Le secret\nLe rang de la faille.\n\n## Qui le sait\n- [[Le Vieux]] : depuis le Chapitre 1\n\n## Qui ne doit pas le savoir\n- [[Mathurin]]');
planter('Brouillon', { type: 'idee' }, 'Ludwing regarde le lac.\nUne autre ligne.');
planter('Propre', { type: 'idee' }, 'Une ligne sans souci.');

(async function () {
    var srv = null, navigateur = null;
    var vraiCarnet = hacherDossier(copie.vrai('carnet')), vraiData = hacherDossier(copie.vrai('data'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var enc = encodeURIComponent;
        var H = (await R('GET', '/api/carnet/histoire')).json;

        titre('① la frise');
        var al = H.frise.alertes.map(function (a) { return a.texte; });
        verifier(al.some(function (t) { return /Grande Chute/.test(t) && /12 ans/.test(t) && /15 ans selon Brune/.test(t); }), 'la Grande Chute : douze ans selon le Vieux, quinze selon Brune — attrapé', al);
        verifier(al.some(function (t) { return /Petit n'était pas né/.test(t); }), 'Petit (8 ans) se souvient d\'un fait d\'il y a douze ans : pas né');
        verifier(al.some(function (t) { return /Ado avait 2 ans/.test(t); }), 'Ado (14 ans) avait deux ans et dit s\'en souvenir');
        verifier(al.some(function (t) { return /Oswald est né il y a 20 ans, avant/.test(t) && /22 ans/.test(t); }), 'Oswald, « né il y a vingt ans, avant la révolution » — la révolution date d\'il y a 22 ans : attrapé');
        var p = {}; H.frise.personnes.forEach(function (x) { p[x.titre] = x; });
        verifier(p.Brune && p.Brune.naissance === -40 && p.Mathurin.naissance === -50 && p.Oswald && p.Oswald.naissance === -20, 'les âges : Brune par « 40 ans », Mathurin par sa naissance, Oswald par « né il y a vingt ans »');
        verifier(p['Le Vieux'].naissance === -60 && !p['Témoin'], 'le Vieux par « soixante ans » ; le Témoin (« la Grande Chute, il y a douze ans ») : ce n\'est pas son âge, il n\'est pas placé');

        titre('② les scènes');
        var sc = {}; H.scenes.forEach(function (s) { sc[s.titre] = s; });
        verifier(H.scenes.length === 4 && sc['Le départ'].chapitre === '1' && sc['Le départ'].ordre === 1 && sc['Une idée'].chapitre === '', '4 scènes, leur Chapitre et leur ordre');
        verifier(sc['Le départ'].qui.join() === 'Mathurin' && /crie le départ/.test(sc['Le départ'].resume), 'qui y est (le « […] » du modèle ignoré) et ce qui se passe');
        var vieux = (await R('GET', '/api/carnet/note?titre=' + enc('Le retour'))).json.empreinte;
        var m1 = await R('POST', '/api/carnet/champs', { titre: 'Le retour', champs: { chapitre: '2', ordre: '2' } });
        verifier(m1.code === 200 && /chapitre: 2/.test(note('Le retour')) && /ordre: 2/.test(note('Le retour')) && /Elle attend/.test(note('Le retour')), 'déplacée au Chapitre 2 : le fichier change, le texte reste');
        verifier((await R('POST', '/api/carnet/champs', { titre: 'Le retour', champs: { chapitre: '3' }, avant: vieux })).code === 409 && /chapitre: 2/.test(note('Le retour')), 'une écriture d\'après une version périmée : refusée');
        await R('POST', '/api/carnet/champs', { titre: 'Le départ', champs: { etat: 'posée', lieu: null } });
        verifier(/etat: posée/.test(note('Le départ')), 'l\'état avance (idée → posée)');
        var n = await R('POST', '/api/carnet/creer-avec', { titre: 'La veillée', modele: 'scene', champs: { chapitre: '3', ordre: '1' } });
        verifier(n.code === 200 && /type: scene/.test(note('La veillée')) && /chapitre: 3/.test(note('La veillée')) && /## Ce qui se passe/.test(note('La veillée')), 'une scène neuve, au Chapitre 3, du modèle');

        titre('③ qui sait quoi');
        var S = H.secrets;
        verifier(S.secrets.length === 1 && S.secrets[0].savent[0].qui === 'Le Vieux' && S.secrets[0].savent[0].depuis === '1' && S.secrets[0].interdits[0] === 'Mathurin', 'le secret : le Vieux le sait depuis le Chapitre 1, Mathurin ne doit pas');
        verifier(S.fuites.length > 0 && S.fuites.every(function (f) { return f.qui === 'Mathurin' && /Chancellerie/.test(f.texte); }), 'une fuite : Mathurin dit « Chancellerie » dans ses vraies répliques (' + S.fuites.length + ', ' + (S.fuites[0] || {}).ou + ')');
        planter('Ce que cache la Chancellerie', { type: 'secret', mots: 'Larmiers' }, '## Le secret\nLe rang de la faille.\n\n## Qui ne doit pas le savoir\n- [[Mathurin]]');

        titre('④ les fils');
        var fl = {}; H.fils.forEach(function (f) { fl[f.titre] = f; });
        verifier(/avant d'être semé/.test(fl['Le masqué sait'].alerte) && fl['Le masqué sait'].etat === 'payé', '« Le masqué sait » paie au Chapitre 1, semé au 2 : attrapé');
        verifier(fl['La cloche'].etat === 'ouvert' && !fl['La cloche'].alerte && fl['La cloche'].chapitre === '3', '« La cloche » : ouvert, doit payer au Chapitre 3');

        titre('⑤ les liens');
        var ar = H.liens.aretes;
        var pere = ar.filter(function (a) { return a.a === 'Le Vieux' && a.b === 'Brune'; })[0], ami = ar.filter(function (a) { return a.b === 'Mathurin'; })[0];
        verifier(pere && pere.famille === 'père' && ami && !ami.famille, 'le Vieux → Brune : père (la famille) ; → Mathurin : ami (pas la famille)');

        titre('⑥ les arcs');
        var arc = H.arcs.filter(function (a) { return a.titre === 'Vesper'; })[0];
        verifier(arc && arc.heros && arc.chapitres['1'] === 'elle doute de sa lame' && !arc.chapitres['2'], 'Vesper (un héros) : au Chapitre 1 « elle doute de sa lame », rien encore aux autres');

        titre('⑦ le script');
        var sm = (await R('GET', '/api/carnet/script?titre=Mathurin')).json;
        var nb = 0; sm.blocs.forEach(function (b) { nb += b.repliques.length; });
        verifier(sm.blocs.length > 8 && nb > 40 && /OYEZ/.test(sm.blocs[0].repliques[0].texte), 'Mathurin : ' + nb + ' répliques en ' + sm.blocs.length + ' parties, lues dans sa fiche');
        var sb = (await R('GET', '/api/carnet/script?titre=Brouillon')).json;
        verifier(sb.verifs.length === 2 && sb.verifs.some(function (v) { return /Ludwing/.test(v.texte); }) && sb.verifs.some(function (v) { return /lac/.test(v.texte); }), 'un nom écrit autrement et un « lac » : attrapés');
        verifier((await R('GET', '/api/carnet/script?titre=Propre')).json.verifs.length === 0 && (await R('GET', '/api/carnet/script?titre=' + enc('Personne'))).code === 404, 'une note propre : rien ; une note qui n\'existe pas : introuvable');

        titre('les contre-épreuves');
        planter('Brune', { type: 'personnage', age: '40 ans' }, 'La Grande Chute, il y a douze ans, l\'a ruinée.');
        planter('Petit', { type: 'personnage', naissance: '-8' }, 'Il joue.');
        planter('Ado', { type: 'personnage', naissance: '-14' }, 'On lui a raconté la Grande Chute, il y a douze ans.');
        planter('Oswald', { type: 'personnage' }, 'Né il y a vingt ans, juste après la révolution, il en garde la colère.');
        planter('Le masqué sait', { type: 'fil', seme: '[[Le départ]]', paye: '[[Le pont]]' }, '## L\'indice\nIl sait trop de choses.');
        var H2 = (await R('GET', '/api/carnet/histoire')).json;
        verifier(H2.frise.alertes.length === 0 && H2.frise.indices.length >= 3 && H2.frise.contraintes.length >= 1, 'corrigés (douze ans partout, « on lui a raconté », « après la révolution ») : plus aucune alerte, ' + H2.frise.indices.length + ' indices lus', H2.frise.alertes);
        verifier(H2.secrets.fuites.length === 0, 'un secret dont Mathurin ne dit jamais le mot (« Larmiers ») : aucune fuite');
        verifier(H2.fils.every(function (f) { return !f.alerte; }), 'le fil semé au 1 et payé au 2 : plus d\'alerte');

        titre('⑧ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var pg = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreursPage = []; pg.on('pageerror', function (e) { erreursPage.push(e.message); });
        pg.on('dialog', function (d) { d.accept('Une scène du banc'); });
        var U = 'http://127.0.0.1:' + srv.port;
        await pg.goto(U + '/carnet?vue=frise');
        await pg.click('#onglets button[data-vue="frise"]');
        await pg.waitForSelector('#frise svg rect');
        var fr = await pg.evaluate(function () { return { barres: document.querySelectorAll('#frise svg rect').length, ok: document.querySelectorAll('#vueFrise .ok-h').length, faits: document.querySelector('#frise svg').textContent }; });
        verifier(fr.barres >= 5 && fr.ok === 1 && /La révolution/.test(fr.faits), '📅 la frise : ' + fr.barres + ' vies dessinées, la révolution, rien ne se contredit');
        await pg.click('#onglets button[data-vue="scenes"]');
        await pg.waitForSelector('#vueScenes .scene-c');
        var col = await pg.evaluate(function () { return [].map.call(document.querySelectorAll('#vueScenes .colonne'), function (c) { return [].map.call(c.querySelectorAll('.scene-c'), function (x) { return x.getAttribute('data-t'); }).join('|'); }); });
        verifier(col[0] === 'Le départ' && col[1] === 'Le pont|Le retour' && col[2] === 'La veillée' && col[3] === 'Une idée', '🎬 quatre colonnes, chaque scène à sa place : ' + col.join(' / '));
        await pg.dragAndDrop('#vueScenes .scene-c[data-t="Une idée"]', '#vueScenes .colonne[data-ch="1"] .scene-c[data-t="Le départ"]', { targetPosition: { x: 20, y: 2 } });
        await pg.waitForFunction(function () { var c = document.querySelector('#vueScenes .colonne[data-ch="1"]'); return c && c.querySelectorAll('.scene-c').length === 2; });
        verifier(/chapitre: 1/.test(note('Une idée')) && /ordre: 1/.test(note('Une idée')) && /ordre: 2/.test(note('Le départ')), 'une scène glissée en tête du Chapitre 1 : son Chapitre et les deux ordres écrits');
        await pg.click('#vueScenes .scene-c[data-t="Une idée"] .etat');
        await pg.waitForFunction(function () { var e = document.querySelector('#vueScenes .scene-c[data-t="Une idée"] .etat'); return e && e.textContent === 'écrite'; });
        verifier(/etat: écrite/.test(note('Une idée')), 'un clic sur son état : idée → écrite, écrit dans la note');
        await pg.click('#vueScenes .colonne[data-ch="3"] h3 button');
        await pg.waitForFunction(function () { return /Une scène du banc/.test((document.querySelector('.barre-note h1') || {}).textContent || ''); });
        verifier(/chapitre: 3/.test(note('Une scène du banc')) && /ordre: 2/.test(note('Une scène du banc')), '＋ dans le Chapitre 3 : la scène créée à la suite (ordre 2), ouverte');
        await pg.click('#onglets button[data-vue="secrets"]');
        await pg.waitForSelector('#vueSecrets table.h td.interdit');
        verifier(await pg.locator('#vueSecrets td.sait').count() === 0 && await pg.locator('#vueSecrets .ok-h').count() === 1, '🤫 le tableau : Mathurin ⛔, aucune fuite');
        await pg.click('#onglets button[data-vue="fils"]');
        await pg.waitForSelector('#vueFils .fil');
        verifier(await pg.locator('#vueFils .fil.ouvert').count() === 1 && await pg.locator('#vueFils .fil.paye').count() === 1, '🧵 un fil ouvert, un payé');
        await pg.click('#onglets button[data-vue="liens"]');
        await pg.waitForFunction(function () { return Histoire._liens && Histoire._liens.noeuds.length === 3; });
        verifier(true, '👪 l\'arbre : le Vieux, Brune, Mathurin');
        await pg.click('#onglets button[data-vue="arcs"]');
        await pg.waitForSelector('#vueArcs table.h');
        verifier(/elle doute de sa lame/.test(await pg.textContent('#vueArcs table.h')) && await pg.locator('#vueArcs td.vide-h').count() >= 2, '🌿 Vesper au Chapitre 1, les cases vides en rouge');
        await pg.click('#onglets button[data-vue="script"]');
        await pg.fill('#vueScript input', 'Mathurin');
        await pg.click('#vueScript .entete button:has-text("Lire")');
        await pg.waitForFunction(function () { return Histoire._script && Histoire._script.repliques > 40; });
        verifier(/OYEZ/.test(await pg.textContent('#vueScript .script')), '📖 le script de Mathurin mis en page (' + await pg.evaluate(function () { return Histoire._script.repliques; }) + ' répliques)');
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
