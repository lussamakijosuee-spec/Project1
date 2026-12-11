/*
 * LE RELECTEUR (Studio → ✍), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : le relecteur, avec le script.
 * Chaque texte que le joueur lira, relu ; le script d'un événement. Sur une
 * copie (data/Map029.json copiée), des textes plantés dans la Ville :
 *
 *   ① le vrai jeu : plus de 20 000 lignes relues ; les fautes de l'événement
 *     commun 58 (« reussi », « prommis ») trouvées ; « Sortir de la pierre »,
 *     « moisson », « porche » (de vrais mots) jamais accusés
 *   ② un événement planté : « fenetre » (→ fenêtre), « le le », « Ludwing »,
 *     \C[45], \N[999], \V[99999], \m[inconnue], \bulle[999], un code jamais
 *     fermé, cinq lignes dans un message, un « qui s'ouvre dans un message et se
 *     ferme au suivant (rien) et un « jamais fermé sur une autre page
 *   ③ deux habitants (« ◆ HABITANT ») qui disent la même longue réplique : un
 *     constat ; la même personne sur deux événements (« <Est: … > ») : rien
 *   ④ le script : l'événement page par page, qui parle, les choix, ses constats ;
 *     deux refus ; « lac » seulement au Village de Pêche
 *   ⑤ « ✓ C'est voulu » : rangé, compté, gardé ; « ↺ » le remet ; les
 *     contre-épreuves : les textes corrigés, plus aucun constat planté
 *   ⑥ la page : la liste, une sorte choisie, le mot surligné, « ✓ C'est voulu »
 *     cliqué, « 📖 Script » ouvre la feuille ; le script du carnet garde ses
 *     contrôles (lhistoire le vérifie)
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_relecteur.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_relire', ouvrir: ['studio', 'data'], copier: ['data/Map029.json'], sauf: ['studio/historique.json', 'studio/relire.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }

function page(list) {
    var c = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
    return { conditions: c, directionFix: false, image: { characterIndex: 0, characterName: '', direction: 2, pattern: 0, tileId: 0 }, list: list.concat([{ code: 0, indent: 0, parameters: [] }]),
        moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true };
}
function msg(lignes) { return [{ code: 101, indent: 0, parameters: ['', 0, 0, 2] }].concat(lignes.map(function (l) { return { code: 401, indent: 0, parameters: [l] }; })); }
function note(t) { return { code: 108, indent: 0, parameters: [t] }; }
function choix(l) { return { code: 102, indent: 0, parameters: [l, 1, 0, 2, 0] }; }
var MEME = 'La pluie de ce matin a rincé tous les pavés de la place.';

(async function () {
    var srv = null, navigateur = null;
    var vrai = hache(copie.vrai('data', 'Map029.json'));
    var carte0 = fs.readFileSync(F('data', 'Map029.json'), 'utf8');
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function relire() { return R('GET', '/api/relire').then(function (r) { return r.json; }); }
        function de(V, source) { return V.constats.filter(function (k) { return k.source === source; }); }

        titre('① le vrai jeu');
        var V0 = await relire();
        verifier(V0.compte.lignes > 20000 && V0.compte.textes > 10000, V0.compte.lignes + ' lignes relues dans ' + V0.compte.textes + ' textes');
        var ce58 = de(V0, 'ce:58').filter(function (k) { return k.cat === 'orthographe'; }).map(function (k) { return k.mot.toLowerCase(); });
        verifier(ce58.indexOf('reussi') >= 0 && ce58.indexOf('prommis') >= 0, 'l\'événement commun 58 : « reussi » (réussi), « prommis » (promis) — ' + ce58.join(', '));
        var faux = V0.constats.filter(function (k) { return k.cat === 'orthographe' && /^(moisson|porche|cracher|devinent|casses)$/i.test(k.mot); });
        verifier(!faux.length, 'de vrais mots (moisson, porche, cracher, devinent, casses) : jamais accusés');

        titre('② un événement planté');
        var m = JSON.parse(carte0);
        function ev(nom, x, y, pages) { var id = m.events.length; m.events.push({ id: id, name: nom, note: '', pages: pages, x: x, y: y }); return id; }
        var eP = ev('Banc · Relire', 2, 2, [
            page([].concat(msg(['La fenetre est ouverte.', 'Il a pris le le pain.', 'Ludwing est passé ici.', '\\C[45]Rouge ?\\C[0]']),
                msg(['\\N[999] et \\V[99999].', '\\m[inconnue] arrive.', '\\bulle[999]Bonjour.', 'Un \\C[3 sans fin.']),
                msg(['Un.', 'Deux.', 'Trois.', 'Quatre.', 'Cinq.']),
                msg(['« Je commence ici,']), msg(['et je finis là. »']), [choix(['Oui', 'Non <si: s[1]>'])])),
            page(msg(['« Celui-ci ne se ferme jamais.']))]);
        var eA = ev('Banc · Habitant A', 3, 2, [page([note('◆ HABITANT · Bancroft')].concat(msg(['\\n<Bancroft>' + MEME])))]);
        var eB = ev('Banc · Habitant B', 4, 2, [page([note('◆ HABITANT · Bancelle')].concat(msg(['\\n<Bancelle>' + MEME])))]);
        var eC = ev('Banc · A ailleurs', 5, 2, [page([note('<Est: 29:' + eA + '>')].concat(msg(['\\n<Bancroft>Une autre longue réplique, dite à deux endroits par lui.'])))]);
        ev('Banc · A encore', 6, 2, [page([note('<Est: 29:' + eA + '>')].concat(msg(['\\n<Bancroft>Une autre longue réplique, dite à deux endroits par lui.'])))]);
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));
        var V1 = await relire(), kP = de(V1, 'carte:29:' + eP);
        function a(quoi) { return kP.filter(function (k) { return quoi.test(k.quoi); }); }
        verifier(a(/« fenetre ».*« fenêtre »/).length === 1 && a(/« fenetre »/)[0].mot === 'fenetre', '« fenetre » : écrit une seule fois, « fenêtre » ?');
        verifier(a(/mot répété : « le le »/).length === 1 && a(/« Ludwing » : le jeu écrit « ludwing »/).length === 1, '« le le » et « Ludwing » : attrapés (alertes)');
        verifier(a(/\\C\[45\]/).length && a(/\\N\[999\]/).length && a(/\\V\[99999\]/).length && a(/\\m\[inconnue\]/).length && a(/\\bulle\[999\]/).length && a(/jamais fermé \(« \[ »/).length,
            'les codes : \\C[45], \\N[999], \\V[99999], \\m[inconnue], \\bulle[999], un code jamais fermé');
        verifier(a(/5 lignes dans un message/).length === 1, 'cinq lignes dans un message : YEP n\'en montre que 4');
        verifier(a(/un « jamais fermé/).length === 1 && a(/un « jamais fermé/)[0].texte === '« Celui-ci ne se ferme jamais.', 'le « ouvert dans un message et fermé au suivant : rien ; celui de la page 2 : attrapé');
        verifier(kP.every(function (k) { return !/Oui|Non/.test(k.texte) || k.genre !== 'choix'; }), 'les choix (« <si: …> » ôté) : rien');
        var rep = V1.constats.filter(function (k) { return k.cat === 'repetition' && /Bancroft|Bancelle|Banc ·/.test(k.ou + k.quoi); });
        verifier(rep.length === 1 && /2 habitants/.test(rep[0].quoi), 'deux habitants, la même réplique : un constat (' + (rep[0] && rep[0].quoi.slice(0, 80)) + ')');
        verifier(!de(V1, 'carte:29:' + eC).some(function (k) { return k.cat === 'repetition'; }) && rep.every(function (k) { return k.quoi.indexOf('A ailleurs') < 0; }), 'la même personne sur deux événements (« <Est: … > ») : rien');

        titre('③ le script');
        var sc = (await R('GET', '/api/relire/script?source=carte:29:' + eP)).json;
        var notes = []; sc.pages.forEach(function (p) { p.repliques.forEach(function (r) { r.constats.forEach(function (k) { notes.push(k.cat); }); }); });
        verifier(sc.pages.length === 2 && sc.pages[0].titre === 'Page 1' && sc.pages[0].repliques.length === 7 && sc.pages[0].repliques[6].genre === 'choix', 'la page 1 : cinq messages, deux choix ; la page 2 : un message');
        verifier(notes.indexOf('orthographe') >= 0 && notes.indexOf('codes') >= 0 && notes.indexOf('fenetre') >= 0, 'les constats sont posés sur leurs messages');
        var refus = [await R('GET', '/api/relire/script?source=carte:29'), await R('GET', '/api/relire/script?source=carte:29:9999')];
        verifier(refus.map(function (r) { return r.code; }).join() === '400,404', 'refusés : une source mal écrite, un événement sans texte');
        var Relire = require('../../studio/relire.js');
        verifier(Relire.verifierTexte('Un lac gris.', { lac: true }).some(function (k) { return k.cat === 'lac'; }) && !Relire.verifierTexte('Un lac gris.', {}).length, '« lac » : seulement au Village de Pêche');

        titre('④ « C\'est voulu »');
        var kF = a(/« fenetre »/)[0];
        var r1 = await R('POST', '/api/relire/voulu', { id: kF.id, voulu: true, texte: kF.quoi });
        var V2 = await relire(), kF2 = V2.constats.filter(function (k) { return k.id === kF.id; })[0];
        verifier(r1.code === 200 && kF2 && kF2.voulu && V2.compte.voulus === V1.compte.voulus + 1 && JSON.parse(fs.readFileSync(F('studio', 'relire.json'), 'utf8')).voulus[kF.id], 'rangé : « voulu », compté, gardé dans studio/relire.json');
        await R('POST', '/api/relire/voulu', { id: kF.id, voulu: false });
        verifier(!(await relire()).constats.filter(function (k) { return k.id === kF.id; })[0].voulu, '« ↺ » : remis à relire');
        verifier((await R('POST', '/api/relire/voulu', { id: 'pas-un-id', voulu: true })).code === 400, 'refusé : un constat inconnu');

        titre('⑤ les contre-épreuves');
        m.events[eP].pages = [page([].concat(msg(['La fenêtre est ouverte.', 'Il a pris le pain.', 'ludwing est passé ici.', '\\C[2]Rouge ?\\C[0]']),
            msg(['\\N[1] et \\V[1].', '\\m[ves] arrive.', '\\bulle[' + eA + ']Bonjour.', 'Un \\C[3]avec sa fin.']), msg(['Un.', 'Deux.', 'Trois.', 'Quatre.']))),
            page(msg(['« Celui-ci se ferme. »']))];
        m.events[eB].pages = [page([note('◆ HABITANT · Bancelle')].concat(msg(['\\n<Bancelle>Moi, je dis autre chose, avec mes mots à moi.'])))];
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));
        var V3 = await relire();
        verifier(!de(V3, 'carte:29:' + eP).length, 'les textes corrigés : plus aucun constat sur l\'événement planté');
        verifier(!V3.constats.some(function (k) { return k.cat === 'repetition' && /Bancroft|Bancelle/.test(k.quoi + k.ou); }), 'l\'habitant B dit autre chose : plus de répétition');
        fs.writeFileSync(F('data', 'Map029.json'), carte0);
        var V4 = await relire();
        verifier(V4.compte.lignes === V0.compte.lignes && V4.compte.alertes === V0.compte.alertes && V4.compte.infos === V0.compte.infos, 'la carte remise : comme avant (' + V4.compte.lignes + ' lignes)');
        // la version plantée, pour la page
        m.events[eP].pages = [page([].concat(msg(['La fenetre est ouverte.', 'Il a pris le le pain.'])))];
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));

        titre('⑥ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); });
        await P.goto('http://127.0.0.1:' + srv.port + '/relire');
        await P.waitForFunction(function () { return document.querySelector('#liste .k') && /lignes relues/.test(document.getElementById('infos').textContent); }, null, { timeout: 60000 });
        await P.click('.cat[data-cat="orthographe"]');
        await P.fill('#cherche', 'fenetre');
        var vu = await P.evaluate(function () { var k = document.querySelector('#liste .k'); return k ? { cat: k.dataset.cat, mark: k.querySelector('mark') && k.querySelector('mark').textContent, n: document.querySelectorAll('#liste .k').length } : null; });
        verifier(vu && vu.cat === 'orthographe' && vu.mark === 'fenetre' && vu.n === 1, 'la sorte « Orthographe ? », chercher « fenetre » : un constat, le mot surligné');
        await P.click('#liste .k .voulu-b');
        await P.waitForFunction(function () { return !document.querySelector('#liste .k') && /1 voulu/.test(document.getElementById('infos').textContent); }, null, { timeout: 30000 });
        verifier(true, '« ✓ C\'est voulu » cliqué : il quitte la liste, « 1 voulu(s) »');
        await P.check('#fVoulus');
        verifier(await P.evaluate(function () { return !!document.querySelector('#liste .k.voulu'); }), '« voulus » coché : il revient, grisé');
        await P.fill('#cherche', 'le le');
        await P.click('.cat:first-child');
        await P.click('#liste .k button:has-text("Script")');
        await P.waitForFunction(function () { return document.getElementById('feuille') && !document.getElementById('vue-script').hidden; }, null, { timeout: 30000 });
        var f = await P.evaluate(function () { return { t: document.getElementById('feuille').textContent, notes: document.querySelectorAll('#feuille .note').length }; });
        verifier(/Banc · Relire/.test(f.t) && /La fenetre est ouverte/.test(f.t) && f.notes >= 2, '« 📖 Script » : la feuille de l\'événement, ses ' + f.notes + ' constats posés sous les lignes');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('data', 'Map029.json')) === vrai && !fs.existsSync(copie.vrai('studio', 'relire.json')), 'le vrai projet : la carte 29 intacte, aucun studio/relire.json');
        copie.nettoyer();
        T.fin();
    }
})();
