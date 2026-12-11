/*
 * OÙ C'EST UTILISÉ ? (Studio → 🔗), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11 (« Oui fais 1, 2 et 3 »). Pour un interrupteur, une
 * variable, un objet… chaque endroit du jeu qui s'en sert, où cliquer dans
 * RPG Maker, et les signes d'un oubli. Sur une copie (data copié) :
 *
 *   ① le vrai jeu : l'interrupteur 27 (le Miracle d'Aël) est lu par le réglage
 *     de LaBibliothequeDAel, pas un « jamais allumé » ; la variable 889 (les
 *     étapes du village) est servie par les habitants ; Mado est trouvée
 *   ② planté : un interrupteur allumé, un autre lu et jamais allumé, une
 *     variable écrite par script et jamais lue, un objet vendu, un événement
 *     commun en processus parallèle — chacun trouvé, à sa ligne, avec son signe
 *   ③ les contre-épreuves : on l'éteint, on la lit, on vend l'objet sans
 *     source : les signes partent ; un numéro planté sort des numéros libres
 *   ④ la page : la liste, un signe, le détail et où cliquer
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/ou_cest_utilise.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_references', ouvrir: ['studio'], sauf: ['data', 'studio/historique.json', 'studio/medecin.json'] });
var F = copie.F;
fs.cpSync(copie.vrai('data'), F('data'), { recursive: true });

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
function lire(n) { return JSON.parse(fs.readFileSync(F('data', n), 'utf8')); }
var tic = Date.now() / 1000;
function ecrire(n, o) { var f = F('data', n); fs.writeFileSync(f, JSON.stringify(o)); tic += 5; fs.utimesSync(f, tic, tic); }

// ce qu'on plante : des numéros libres du vrai jeu, pris à la volée
(async function () {
    var srv = null, navigateur = null;
    var vraiData = hacher(copie.vrai('data'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function resume(g) { return R('GET', '/api/references?genre=' + g).then(function (r) { return r.json; }); }
        function detail(g, id) { return R('GET', '/api/references?genre=' + g + '&id=' + id).then(function (r) { return r.json; }); }
        function signes(d) { return d.signes.map(function (s) { return s.cle; }); }

        titre('① le vrai jeu');
        var t0 = Date.now(), I = await resume('interrupteur');
        verifier(I.liste.length > 100 && I.libres.length, I.liste.length + ' interrupteurs servis ou nommés, des numéros libres (' + I.libres.slice(0, 3).join(', ') + '…), lu en ' + (Date.now() - t0) + ' ms');
        var m27 = await detail('interrupteur', 27);
        verifier(m27.refs.some(function (r) { return r.lieu === 'Plugin LaBibliothequeDAel' && /Miracle/.test(r.texte); }) && signes(m27).indexOf('jamaisecrit') < 0 && signes(m27).indexOf('plugin') >= 0,
            'l\'interrupteur 27 « ' + m27.nom + ' » : lu par le réglage de LaBibliothequeDAel, « un plugin s\'en sert », pas « jamais allumé »', m27.refs);
        var v889 = await detail('variable', 889);
        verifier(v889.refs.length > 20 && v889.refs.every(function (r) { return r.ou; }), 'la variable 889 (les étapes du village) : ' + v889.refs.length + ' endroits, chacun avec où cliquer');
        var trouves = (await R('GET', '/api/references/chercher?q=' + encodeURIComponent('Kevératus') + '')).json;
        verifier(trouves.some(function (x) { return x.genre === 'ennemi' && x.id === 21; }), 'chercher « Kevératus » trouve l\'ennemi 21', trouves.slice(0, 3));

        titre('② planté');
        var libS = [], libV = [];
        I.libres.forEach(function (x) { var p = x.split('-').map(Number); for (var k = p[0]; k <= (p[1] || p[0]); k++) libS.push(k); });
        (await resume('variable')).libres.forEach(function (x) { var p = x.split('-').map(Number); for (var k = p[0]; k <= (p[1] || p[0]); k++) libV.push(k); });
        var sA = libS[0], sB = libS[1], sC = libS[2], vA = libV[0];
        var O = await resume('objet');
        var sansSource = O.liste.filter(function (x) { return x.signes.some(function (s) { return s.cle === 'sanssource'; }); });
        var obj = sansSource[0].id;
        var sys = lire('System.json');
        sys.switches[sA] = 'Banc · allumé'; sys.switches[sB] = 'Banc · lu'; sys.variables[vA] = 'Banc · écrite';
        ecrire('System.json', sys);
        var carte = lire('Map029.json'), id = carte.events.length;
        var page = JSON.parse(JSON.stringify(carte.events.filter(Boolean)[0].pages[0]));
        page.conditions = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
        page.list = [
            { code: 121, indent: 0, parameters: [sA, sA, 0] },
            { code: 111, indent: 0, parameters: [0, sB, 0] },
            { code: 355, indent: 1, parameters: ['$gameVariables.setValue(' + vA + ', 3);'] },
            { code: 0, indent: 1, parameters: [] },
            { code: 412, indent: 0, parameters: [] },
            { code: 302, indent: 0, parameters: [0, obj, 0, 0, false] },
            { code: 0, indent: 0, parameters: [] }];
        carte.events.push({ id: id, name: 'Banc des références', note: '', pages: [page], x: 1, y: 1 });
        ecrire('Map029.json', carte);
        var ces = lire('CommonEvents.json'), ce = ces.length;
        ces.push({ id: ce, list: [{ code: 0, indent: 0, parameters: [] }], name: 'Banc · parallèle', switchId: sC, trigger: 2 });
        ecrire('CommonEvents.json', ces);

        var dA = await detail('interrupteur', sA), dB = await detail('interrupteur', sB), dV = await detail('variable', vA);
        var ligneA = dA.refs[0] || {};
        verifier(dA.refs.length === 1 && ligneA.action === 'allume' && ligneA.lieu === 'Carte 29 « ' + JSON.parse(fs.readFileSync(F('data', 'MapInfos.json'), 'utf8'))[29].name + ' » év.' + id + ' « Banc des références » p1 ligne 1'
            && /Carte 29 .* → événement \d+ « Banc des références » \(double-clic\) → page 1, ligne 1/.test(ligneA.ou) && signes(dA).indexOf('jamaiseteint') >= 0 && signes(dA).indexOf('jamaislu') >= 0,
            'l\'interrupteur ' + sA + ' : allumé à sa ligne (« ' + ligneA.ou + ' »), « allumé, jamais éteint », « jamais lu »', dA);
        verifier(dB.refs.length === 1 && dB.refs[0].action === 'condition' && signes(dB).indexOf('jamaisecrit') >= 0, 'l\'interrupteur ' + sB + ' : lu par une condition, « lu, jamais allumé » (le signe rouge)', dB);
        verifier(dV.refs.length === 1 && dV.refs[0].action === 'ecrit' && /setValue/.test(dV.refs[0].texte) && dV.refs[0].lieu.slice(-7) === 'ligne 3' && signes(dV).indexOf('jamaislu') >= 0,
            'la variable ' + vA + ' : écrite par le script de la ligne 3, « écrite, jamais lue »', dV);
        var dO = await detail('objet', obj);
        verifier(dO.refs.some(function (r) { return r.action === 'vend'; }) && signes(dO).indexOf('sanssource') < 0, 'l\'objet ' + obj + ' « ' + dO.nom + ' » : vendu à la boutique plantée, plus « aucune source »', dO.signes);
        var dC = await detail('interrupteur', sC), dCE = await detail('evenement', ce);
        verifier(dC.refs.some(function (r) { return /Processus parallèle/.test(r.texte) && /^Événement commun/.test(r.lieu); }) && dCE.refs.some(function (r) { return /se lance seul/.test(r.texte); }) && signes(dCE).indexOf('nomme') < 0,
            'l\'événement commun ' + ce + ' en processus parallèle : son interrupteur ' + sC + ' le dit, et il n\'est pas « jamais appelé »');

        titre('③ les contre-épreuves');
        var I2 = await resume('interrupteur');
        verifier(I2.libres.join(',').indexOf(String(sA)) !== 0, 'les numéros plantés ne sont plus libres (' + I2.libres.slice(0, 2).join(', ') + '…)');
        carte.events[id].pages[0].list.splice(6, 0,
            { code: 121, indent: 0, parameters: [sA, sA, 1] },
            { code: 111, indent: 0, parameters: [0, sA, 0] }, { code: 0, indent: 1, parameters: [] }, { code: 412, indent: 0, parameters: [] },
            { code: 355, indent: 0, parameters: ['$gameSwitches.setValue(' + sB + ', true); var x = $gameVariables.value(' + vA + ');'] });
        ecrire('Map029.json', carte);
        dA = await detail('interrupteur', sA); dB = await detail('interrupteur', sB); dV = await detail('variable', vA);
        verifier(signes(dA).length === 0 && dA.refs.length === 3, 'éteint puis lu : l\'interrupteur ' + sA + ' n\'a plus aucun signe', dA.signes);
        verifier(signes(dB).length === 0 && dB.refs.some(function (r) { return r.action === 'allume'; }), 'allumé par un script : l\'interrupteur ' + sB + ' n\'a plus « lu, jamais allumé »', dB.signes);
        verifier(signes(dV).length === 0, 'lue par un script : la variable ' + vA + ' n\'a plus « écrite, jamais lue »', dV.signes);
        var faux = await detail('interrupteur', libS[5]);
        verifier(faux.refs.length === 0, 'un numéro libre voisin (' + libS[5] + ') reste vide : rien n\'est inventé');

        titre('④ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var pg = await navigateur.newPage({ viewport: { width: 1300, height: 900 } });
        var erreursPage = []; pg.on('pageerror', function (e) { erreursPage.push(e.message); });
        var U = 'http://127.0.0.1:' + srv.port;
        await pg.goto(U + '/');
        verifier(await pg.locator('a[href="/references"]').count() === 1, 'l\'accueil a la carte 🔗');
        await pg.goto(U + '/references');
        await pg.waitForFunction(function () { return document.querySelectorAll('#liste .ligne').length > 100; }, null, { timeout: 60000 });
        await pg.selectOption('#signe', 'jamaisecrit');
        var rouges = await pg.locator('#liste .ligne').count();
        verifier(rouges > 0 && rouges < 100 && await pg.locator('#liste .signe.alerte').count() === rouges, 'le filtre « lu, jamais allumé » : ' + rouges + ' lignes, toutes en rouge');
        await pg.selectOption('#signe', '');
        await pg.fill('#filtre', 'Banc · allumé');
        await pg.click('#liste .ligne');
        await pg.waitForSelector('#detail .ref .ou');
        var txt = await pg.textContent('#detail');
        verifier(/Interrupteur \d+ « Banc · allumé »/.test(txt) && /éteint/.test(txt) && /double-clic/.test(txt), 'le détail : ses endroits, groupés, et où cliquer');
        await pg.click('#genres button[data-g="objet"]');
        await pg.waitForFunction(function () { return /Objets/.test(document.querySelector('#genres button.actif').textContent) && document.querySelectorAll('#liste .ligne').length > 10; });
        verifier(!erreursPage.length, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        titre('le vrai projet');
        verifier(hacher(copie.vrai('data')) === vraiData, 'data/ du vrai projet : intact');
        copie.nettoyer();
        T.fin();
    }
})();
