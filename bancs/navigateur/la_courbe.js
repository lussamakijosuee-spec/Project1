/*
 * LA COURBE DE DIFFICULTÉ (Studio → 📈), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : la courbe de difficulté. Sur une
 * copie (Map049, Map031, Map029 copiées ; studio/ à elle) :
 *
 *   ① le vrai jeu : depuis la carte de départ (la Plaine, l'arène), les boss à
 *     l'étape 0 ; les rencontres des héros (événements communs 201-204) sans
 *     place, « un plugin peut » ; depuis la Caverne de Pierre (28), aucun
 *     combat sur le chemin
 *   ② des combats plantés sur le chemin de la Caverne : une mare de gelées au
 *     Marécage (étape 1), un appel à l'événement commun 58 dans la Forêt (ses
 *     trois combats y prennent leur place, étape 2), les Âmes Errantes (37 120
 *     PV) dans la Ville (étape 3) : un mur ; l'expérience recalculée à la main
 *     (la courbe de MV) ; une simulation (une mesure posée) qui perd au niveau
 *     de son rang
 *   ③ le plan : une troupe prévue au Village de Pêche, à son étape ; garder le
 *     départ ; refus (une troupe, une carte, un atelier) ; retirer
 *   ④ les contre-épreuves : un mur à ×20, plus de mur ; la mesure gagnée, plus
 *     de signe ; tout remis, comme avant
 *   ⑤ simuler : une étape lance une tâche (arrêtée), une étape vide refusée
 *   ⑥ la page : le départ, les étapes, le mur en rouge, un point du graphe
 *     cliqué choisit sa ligne, prévoir par la page
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/la_courbe.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var FICHIERS = ['Map049', 'Map031', 'Map029'];
var copie = Copie({ nom: 'banc_courbe', ouvrir: ['studio', 'data'], copier: FICHIERS.map(function (f) { return 'data/' + f + '.json'; }), sauf: ['studio/historique.json', 'studio/courbe.json', 'studio/mesures'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function lire(f) { return fs.readFileSync(F('data', f + '.json'), 'utf8'); }
function ecrire(f, o) { fs.writeFileSync(F('data', f + '.json'), typeof o === 'string' ? o : JSON.stringify(o)); }
function page(list) {
    var c = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
    return { conditions: c, directionFix: false, image: { characterIndex: 0, characterName: '', direction: 2, pattern: 0, tileId: 0 }, list: list.concat([{ code: 0, indent: 0, parameters: [] }]),
        moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true };
}
function planter(carte, nom, list) { var m = JSON.parse(lire(carte)); var id = m.events.length; m.events.push({ id: id, name: nom, note: '', pages: [page(list)], x: 1, y: 1 }); ecrire(carte, m); return id; }
function combat(t) { return [{ code: 301, indent: 0, parameters: [0, t, false, false] }]; }
function expPour(p, lv) { return Math.round(p[0] * Math.pow(lv - 1, 0.9 + p[2] / 250) * lv * (lv + 1) / (6 + Math.pow(lv, 2) / 50 / p[3]) + (lv - 1) * p[1]); }

(async function () {
    var srv = null, navigateur = null;
    var vrais = FICHIERS.map(function (f) { return hache(copie.vrai('data', f + '.json')); }).concat([hache(copie.vrai('studio', 'courbe.json'))]);
    var avant = {}; FICHIERS.forEach(function (f) { avant[f] = lire(f); });
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function courbe(q) { return R('GET', '/api/courbe' + (q ? '?' + q : '')).then(function (r) { return r.json; }); }

        titre('① le vrai jeu');
        var V1 = await courbe('niveau=1');
        var e0 = V1.etapes[0];
        verifier(V1.depart === 1 && e0 && e0.etape === 0 && e0.combats >= 10 && V1.combats.some(function (c) { return c.id === 21 && c.etape === 0; }), 'depuis la Plaine (la carte de départ) : ' + (e0 && e0.combats) + ' combats à l\'étape 0, Kevératus parmi eux');
        var s504 = V1.signes.filter(function (s) { return s.cle === 'sansPlace' && s.troupe === 504; })[0];
        verifier(s504 && /un plugin peut/.test(s504.quoi), 'Vesper, le Dément (rencontres des héros) : sans place, « un plugin peut appeler cet événement commun »');
        var V28 = await courbe('depart=28&niveau=1');
        verifier(V28.depart === 28 && V28.compte.places === 0 && V28.etapes.length === 0, 'depuis la Caverne de Pierre : aucun combat sur le chemin (' + V28.compte.sansPlace + ' sans place)');

        titre('② des combats plantés');
        planter('Map049', 'Banc · Mare', combat(833));
        planter('Map031', 'Banc · Appel 58', [{ code: 117, indent: 0, parameters: [58] }]);
        var eMur = planter('Map029', 'Banc · Mur', combat(516));
        var V2 = await courbe('depart=28&niveau=1');
        var c833 = V2.combats.filter(function (c) { return c.id === 833; })[0], c516 = V2.combats.filter(function (c) { return c.id === 516; })[0];
        verifier(c833 && c833.etape === 1 && c833.carte === 49 && c833.via === 'événement', 'la mare de gelées : étape 1, au Marécage (49)');
        var de58 = V2.combats.filter(function (c) { return [89, 90, 93].indexOf(c.id) >= 0; });
        verifier(de58.length === 3 && de58.every(function (c) { return c.etape === 2 && c.carte === 31 && /événement commun 58/.test(c.via); }), 'l\'événement commun 58 appelé dans la Forêt : ses trois combats à l\'étape 2, « via l\'événement commun 58 »');
        verifier(c516 && c516.etape === 3 && c516.mur > 3 && V2.signes.some(function (s) { return s.cle === 'mur' && s.troupe === 516 && s.alerte; }), 'les Âmes Errantes dans la Ville : étape 3, un mur ×' + (c516 && c516.mur) + ' (alerte)');
        verifier(!V2.signes.some(function (s) { return s.cle === 'mur' && s.troupe !== 516; }), 'aucun autre mur');
        // l'expérience à la main : la courbe de MV, chaque combat une fois, dans l'ordre
        var Cl = JSON.parse(fs.readFileSync(F('data', 'Classes.json'), 'utf8')), A = JSON.parse(fs.readFileSync(F('data', 'Actors.json'), 'utf8'));
        var p = Cl[A[1].classId].expParams, exp = expPour(p, 1), ok = true;
        V2.combats.filter(function (c) { return c.etape !== null; }).forEach(function (c) {
            var lvA = 1; while (lvA < 99 && expPour(p, lvA + 1) <= exp) lvA++;
            exp += c.xp;
            var lvB = 1; while (lvB < 99 && expPour(p, lvB + 1) <= exp) lvB++;
            if (c.niveauAvant[0] !== lvA || c.niveauApres[0] !== lvB) ok = false;
        });
        verifier(ok && V2.combats[0].niveauAvant[0] === 1, 'le niveau de Vesper, combat après combat : celui de la courbe de MV, à la main (de 1 à ' + V2.etapes[V2.etapes.length - 1].niveau[0] + ')');
        var V2b = await courbe('depart=28&niveau=40');
        verifier(V2b.combats[0].niveauAvant[0] === 40, 'parti du niveau 40 : le premier combat à 40');
        // une mesure du simulateur : la mare perdue au niveau de son rang (C, 20)
        fs.mkdirSync(F('studio', 'mesures'), { recursive: true });
        function mesure(v) { fs.writeFileSync(F('studio', 'mesures', 'm1.json'), JSON.stringify({ num: 1, date: '2026-12-11 10:00', options: { mode: 'troupe' }, brouillon: [], resume: { genre: 'troupes', lignes: [{ id: 833, niveau: 20, combats: 4, victoires: v, tours: 3.5 }] } })); }
        mesure(1);
        var V3 = await courbe('depart=28&niveau=1');
        var sim = V3.combats.filter(function (c) { return c.id === 833; })[0].sims[0];
        verifier(sim && sim.victoires === 1 && sim.combats === 4 && V3.signes.some(function (s) { return s.cle === 'perdu' && s.troupe === 833 && /1 victoire sur 4/.test(s.quoi); }), 'simulé au niveau 20 (son rang C) : 1 victoire sur 4 — signalé');

        titre('③ le plan');
        var pv = await R('POST', '/api/courbe/prevoir', { troupe: 840, carte: 33 });
        var V4 = await courbe('depart=28&niveau=1');
        var c840 = V4.combats.filter(function (c) { return c.id === 840; })[0], d33 = V4.cartes.filter(function (m) { return m.id === 33; })[0];
        verifier(pv.code === 200 && c840 && c840.prevu && c840.auPlan && c840.carte === 33 && c840.via === 'prévu' && c840.etape === d33.distance, 'la meute prévue au Village de Pêche : comptée à son étape (' + (c840 && c840.etape) + '), « prévu »');
        verifier(fs.existsSync(F('studio', 'courbe.json')) && hache(copie.vrai('data', 'Map033.json')) === hache(F('data', 'Map033.json')), 'gardée dans studio/courbe.json ; la carte 33 n\'est pas touchée');
        var g = await R('POST', '/api/courbe/depart', { depart: 28 });
        var V5 = await courbe('niveau=1');
        verifier(g.code === 200 && V5.depart === 28 && V5.departGarde === 28, 'le départ gardé (28) : la courbe part de la Caverne sans le dire');
        var refus = [await R('POST', '/api/courbe/prevoir', { troupe: 99999, carte: 33 }), await R('POST', '/api/courbe/prevoir', { troupe: 840, carte: 9999 }), await R('POST', '/api/courbe/prevoir', { troupe: 840, carte: 2 }), await R('POST', '/api/courbe/depart', { depart: 9999 }), await R('GET', '/api/courbe?depart=9999')];
        verifier(refus.map(function (r) { return r.code; }).join() === '404,404,400,404,404', 'refusés : une troupe inconnue, une carte inconnue, un atelier (la salle de test), un départ inconnu (deux fois) — ' + refus.map(function (r) { return r.code; }).join());
        await R('POST', '/api/courbe/prevoir', { troupe: 840, carte: '' });
        var V6 = await courbe('niveau=1');
        verifier(!V6.combats.some(function (c) { return c.id === 840; }) && V6.prevus.length === 0, 'retirée du plan : elle n\'est plus dans la courbe');

        titre('④ les contre-épreuves');
        var V7 = await courbe('depart=28&niveau=1&mur=20');
        verifier(!V7.signes.some(function (s) { return s.cle === 'mur'; }), 'un mur à ×20 : plus aucun mur');
        mesure(4);
        var V8 = await courbe('depart=28&niveau=1');
        verifier(!V8.signes.some(function (s) { return s.cle === 'perdu'; }), 'la mesure gagnée (4 sur 4) : plus de signe');
        FICHIERS.forEach(function (f) { ecrire(f, avant[f]); });
        var V9 = await courbe('depart=28&niveau=1');
        verifier(V9.compte.places === 0 && V9.compte.combats === V28.compte.combats, 'les cartes remises : plus aucun combat sur le chemin, comme avant');

        titre('⑤ simuler');
        var vide = await R('POST', '/api/courbe/simuler', { depart: 28, etape: 1 });
        verifier(vide.code === 400, 'simuler une étape vide : refusé');
        var tache = await R('POST', '/api/courbe/simuler', { depart: 1, etape: 0, combats: 1 });
        verifier(tache.code === 200 && tache.json && tache.json.id && /Courbe · étape 0/.test(tache.json.titre || ''), 'simuler l\'étape 0 : une tâche du panneau (« ' + (tache.json && tache.json.titre) + ' »)');
        if (tache.json && tache.json.id) await R('POST', '/api/panneau/arreter', { id: tache.json.id });

        titre('⑥ la page');
        planter('Map049', 'Banc · Mare', combat(833));
        planter('Map029', 'Banc · Mur', combat(516));
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); });
        await P.goto('http://127.0.0.1:' + srv.port + '/courbe');
        await P.waitForFunction(function () { return document.getElementById('depart').value === '28' && document.querySelectorAll('.etape').length === 2; }, null, { timeout: 30000 });
        verifier(true, 'le départ gardé (28) choisi, deux étapes');
        var mur = await P.evaluate(function () { var tr = document.querySelector('tr[data-id="516"]'); return tr && tr.classList.contains('mur') && /mur ×/.test(tr.textContent); });
        verifier(mur, 'les Âmes Errantes : la ligne du mur, en rouge');
        await P.click('#graphe circle[data-id="833"]');
        verifier(await P.evaluate(function () { var tr = document.querySelector('tr[data-id="833"]'); return tr && tr.classList.contains('choisi'); }), 'un point du graphe cliqué : sa ligne est choisie');
        await P.fill('#chTroupe', 'Meute de Loups');
        await P.waitForSelector('#resTroupes div[data-troupe="840"]', { timeout: 15000 });
        await P.selectOption('#resTroupes div[data-troupe="840"] select', '31');
        await P.click('#resTroupes div[data-troupe="840"] button');
        await P.waitForFunction(function () { return document.querySelector('tr[data-id="840"]') && document.querySelector('#prevus [data-prevu="840"]') && document.querySelectorAll('.etape').length === 3; }, null, { timeout: 15000 });
        verifier(await P.evaluate(function () { return document.querySelector('tr[data-id="840"]').classList.contains('prevu'); }), 'prévue par la page dans la Forêt : une étape de plus, la ligne en pointillés');
        await P.selectOption('#depart', '1');
        await P.waitForFunction(function () { return /Plaine/.test(document.getElementById('infos').textContent); }, null, { timeout: 15000 });
        verifier(await P.evaluate(function () { return document.querySelectorAll('#graphe circle').length >= 10; }), 'depuis la Plaine : l\'arène et ses boss dans le graphe');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(FICHIERS.map(function (f) { return hache(copie.vrai('data', f + '.json')); }).concat([hache(copie.vrai('studio', 'courbe.json'))]).join() === vrais.join(), 'le vrai projet : ' + FICHIERS.join(', ') + ', studio/courbe.json intacts');
        copie.nettoyer();
        T.fin();
    }
})();
