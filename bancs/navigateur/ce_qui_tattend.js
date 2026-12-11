/*
 * CE QUI T'ATTEND (Studio → 📋), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, sur les idées : les décisions que je lui laisse (« à
 * JOKO » dans CLAUDE.md), rassemblées. Sur une copie (CLAUDE.md copié, docs/
 * et studio/ ouverts, sans attend.json ni DEMANDES.md) :
 *
 *   ① le vrai CLAUDE.md : la Chauve-souris, « Relève-toi. » (98), le rang de
 *     la faille sont des choses à trancher ; « les cartes sont à JOKO » est
 *     une règle ; une idée qu'il n'a pas prise (« pas pris : I4 ») n'est pas
 *     une chose qui attend ; les règles 1 à 6 ne sont pas lues
 *   ② un article planté : sa décision, coupée à la marque, ses liens (le
 *     plugin, la carte, la troupe), son « pas encore » ; une marque dans une
 *     citation de JOKO ignorée ; le même texte planté dans les règles (§2) :
 *     rien
 *   ③ ce qu'il en fait : réglé (avec sa réponse), plus tard, remis en attente,
 *     trois refus ; l'article retiré, la chose réglée reste dite à part
 *   ④ ce qu'il m'a demandé (docs/DEMANDES.md) : les cases ouvertes, les faites
 *   ⑤ les signes du jeu, les mêmes que « Où c'est utilisé ? » ; le carnet
 *   ⑥ la page : les filtres, chercher, « 💤 Plus tard », « ✓ Réglé » et sa
 *     réponse, les règles, les demandes, les signes, le lien vers l'article
 *     du guide
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/ce_qui_tattend.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_attend', ouvrir: ['studio', 'docs'], copier: ['CLAUDE.md'], sauf: ['studio/attend.json', 'studio/historique.json', 'docs/DEMANDES.md'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }

var PLANTE = '**Le banc des décisions** (`BancDecide.js`, 2026-12-11 ; JOKO : *« la couleur du ciel, pas fait, à JOKO »*). La couleur du ciel du banc reste à JOKO, la suite ne compte pas ; ' +
    'elle vit sur la carte 29 et la troupe 21. Pas encore : la pluie du banc.';

(async function () {
    var srv = null, navigateur = null;
    var vrais = ['CLAUDE.md', 'studio/attend.json', 'docs/DEMANDES.md'].map(function (f) { return hache(copie.vrai(f)); });
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function chose(l, re) { return l.filter(function (d) { return re.test(d.texte); })[0]; }

        titre('① le vrai CLAUDE.md');
        var A0 = (await R('GET', '/api/attend')).json, l0 = A0.decisions;
        var chauve = chose(l0, /Chauve-souris est un Murmure/), releve = chose(l0, /\(98\).*ne se compile pas/), faille = chose(l0, /Ni le niveau, ni le rang de la faille/);
        verifier(chauve && chauve.sorte === 'decision' && !chauve.regle && /rework des ennemis/i.test(chauve.article), 'la Chauve-souris (Murmure ou bête du dehors) : à trancher, sous « ' + (chauve && chauve.article) + ' »');
        verifier(releve && faille && releve.sorte === 'decision' && faille.sorte === 'decision', '« Relève-toi. » (98) qui ne se compile pas, le rang de la faille : à trancher');
        var cartes = chose(l0, /les cartes sont à JOKO/);
        verifier(cartes && cartes.regle && A0.compte.regle >= 5, '« les cartes sont à JOKO » : une règle, pas une question (' + A0.compte.regle + ' règles)');
        verifier(!chose(l0, /pas pris : I4/) && !l0.some(function (d) { return /^[1-6]\./.test(d.chapitre); }), 'une idée qu\'il n\'a pas prise (« pas pris : I4 ») n\'attend pas ; rien n\'est lu dans les règles 1 à 6');
        verifier(A0.compte.decision >= 20 && A0.compte.pasfait >= 4 && l0.every(function (d) { return d.texte.length <= 470 && /^[0-9a-f]{12}$/.test(d.id); }), A0.compte.decision + ' à trancher, ' + A0.compte.pasfait + ' proposées pas faites ; chaque phrase tient en 470 signes');

        titre('② un article planté');
        var cm = fs.readFileSync(F('CLAUDE.md'), 'utf8');
        fs.writeFileSync(F('CLAUDE.md'), cm.replace('\n## 8. Git', '\n' + PLANTE + '\n\n## 8. Git').replace('\n## 3. On ne supprime rien', '\n**Planté dans les règles** : le vent du banc reste à JOKO.\n\n## 3. On ne supprime rien'));
        var A1 = (await R('GET', '/api/attend')).json, l1 = A1.decisions;
        var ciel = chose(l1, /couleur du ciel du banc/), pluie = chose(l1, /pluie du banc/);
        verifier(ciel && ciel.article === 'Le banc des décisions' && ciel.sorte === 'decision' && /reste à JOKO$/.test(ciel.texte) && !/la suite ne compte pas/.test(ciel.texte),
            'la décision plantée, coupée à la marque : « ' + (ciel && ciel.texte) + ' »');
        var tout = l1.filter(function (d) { return d.article === 'Le banc des décisions'; });
        verifier(pluie && pluie.sorte === 'pasfait' && /^Pas encore : la pluie du banc/.test(pluie.texte), '« Pas encore : la pluie du banc » : proposé, pas fait');
        verifier(tout.length === 2 && !tout.some(function (d) { return /la couleur du ciel, pas fait/.test(d.texte) && d.texte.indexOf('*«') === 0; }), 'la marque dans la citation de JOKO (*« …, pas fait, à JOKO »*) n\'en fait pas une de plus : 2 choses');
        verifier(!chose(l1, /vent du banc/), 'le même genre de phrase dans les règles (§2) : rien');
        // les liens : une phrase qui nomme un plugin, une carte, une troupe
        var lien = require(path.join(copie.vrai('studio'), 'attend.js')).liens('`BancDecide.js` sur la carte 29 et la troupe 21, l\'interrupteur 27');
        verifier(lien.map(function (x) { return x.url; }).join() === '/plugins?plugin=BancDecide,/cartes?carte=29,/references?genre=troupe&id=21,/references?genre=interrupteur&id=27', 'ses liens : 🧩 le plugin, 🗺 la carte 29, 🔗 la troupe 21, l\'interrupteur 27');

        titre('③ ce qu\'il en fait');
        var r1 = await R('POST', '/api/attend/etat', { id: ciel.id, etat: 'regle', note: 'Bleu nuit.' });
        var surDisque = JSON.parse(fs.readFileSync(F('studio', 'attend.json'), 'utf8')).etats[ciel.id];
        var A2 = (await R('GET', '/api/attend')).json;
        verifier(r1.code === 200 && surDisque.etat === 'regle' && surDisque.note === 'Bleu nuit.' && A2.compte.fait === 1 && A2.compte.decision === A1.compte.decision - 1 && chose(A2.decisions, /couleur du ciel du banc/).note === 'Bleu nuit.',
            '« ✓ Réglé » avec sa réponse (« Bleu nuit. ») : dans studio/attend.json, une de moins à trancher');
        await R('POST', '/api/attend/etat', { id: pluie.id, etat: 'plustard' });
        var A3 = (await R('GET', '/api/attend')).json;
        verifier(chose(A3.decisions, /pluie du banc/).etat === 'plustard' && A3.compte.pasfait === A1.compte.pasfait - 1 && A3.compte.plustard === 1, '« 💤 Plus tard » : de côté (compté à part)');
        await R('POST', '/api/attend/etat', { id: pluie.id, etat: '' });
        verifier(!chose((await R('GET', '/api/attend')).json.decisions, /pluie du banc/).etat && !JSON.parse(fs.readFileSync(F('studio', 'attend.json'), 'utf8')).etats[pluie.id], 'remise en attente : son état retiré du fichier');
        var refus = [await R('POST', '/api/attend/etat', { id: 'zz', etat: 'regle' }), await R('POST', '/api/attend/etat', { id: ciel.id, etat: 'bof' }), await R('POST', '/api/attend/etat', { id: 'abcdefabcdef', etat: 'regle' })];
        verifier(refus.map(function (r) { return r.code; }).join() === '400,400,404', 'refusés : un numéro qui n\'en est pas un, un état inconnu, une chose qui n\'est pas dans CLAUDE.md');
        fs.writeFileSync(F('CLAUDE.md'), cm.replace('\n## 8. Git', '\n' + PLANTE.replace('Pas encore : la pluie du banc.', '').replace('La couleur du ciel du banc reste à JOKO, la suite ne compte pas ; ', '') + '\n\n## 8. Git'));
        var A4 = (await R('GET', '/api/attend')).json;
        verifier(!chose(A4.decisions, /couleur du ciel du banc/) && A4.orphelins.some(function (o) { return o.id === ciel.id && o.note === 'Bleu nuit.' && /couleur du ciel/.test(o.texte); }), 'la phrase retirée de CLAUDE.md : la chose réglée reste dite à part (sa réponse, son texte)');
        fs.writeFileSync(F('CLAUDE.md'), cm.replace('\n## 8. Git', '\n' + PLANTE + '\n\n## 8. Git'));

        titre('④ ce qu\'il m\'a demandé');
        fs.writeFileSync(F('docs', 'DEMANDES.md'), '# Demandes\n\n- [ ] Le Chant : plus lent\n  Ce qu\'il regardait : LeChant\n  ```\n  vitesse 3\n  ```\n- [x] Une faite\n  fait le 2026-12-10\n- [ ] Kevératus : la Roue plus visible\n');
        var D = (await R('GET', '/api/attend')).json.demandes;
        verifier(D.existe && D.attente.length === 2 && D.faites === 1 && D.attente[0].titre === 'Le Chant : plus lent' && /vitesse 3/.test(D.attente[0].details) && D.attente[1].details === '', 'docs/DEMANDES.md : 2 en attente (avec ce qu\'il regardait), 1 faite');

        titre('⑤ les signes du jeu, le carnet');
        var G = (await R('GET', '/api/attend/signes')).json;
        var Ri = require(path.join(copie.vrai('studio'), 'references.js'));
        var tr = Ri.resume('troupe').liste.filter(function (x) { return x.signes.some(function (s) { return s.cle === 'nomme'; }); }).length;
        var trG = G.filter(function (g) { return g.genre === 'troupe'; })[0];
        verifier(G.length === 5 && trG.n === tr && tr > 0 && G.every(function (g) { return g.exemples.length <= 6; }), 'cinq signes ; les troupes jamais combattues : ' + trG.n + ', comme « Où c\'est utilisé ? »');
        var K = await R('GET', '/api/attend/carnet');
        verifier(K.code === 200 && (K.json.vide || (Array.isArray(K.json.fils) && typeof K.json.arcs === 'number')), 'le carnet : les fils ouverts, les fuites, les dates, les arcs');

        titre('⑥ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var pg = await navigateur.newPage({ viewport: { width: 1300, height: 1000 } });
        var erreurs = []; pg.on('pageerror', function (e) { erreurs.push(e.message); });
        var reponse = 'Gris perle.'; pg.on('dialog', function (d) { d.accept(reponse); });
        var U = 'http://127.0.0.1:' + srv.port;
        await pg.goto(U + '/attend');
        await pg.waitForFunction(function () { return document.querySelectorAll('.chose').length > 10; }, null, { timeout: 30000 });
        var n0 = await pg.evaluate(function () { return document.querySelectorAll('.chose').length; });
        verifier(n0 === A1.compte.decision - 1, '« À trancher » : ' + n0 + ' choses, rangées par sujet');
        verifier(await pg.evaluate(function () { return /à trancher/.test(document.getElementById('resume').textContent) && [].every.call(document.querySelectorAll('.chose'), function (c) { return c.classList.contains('decision'); }); }), 'le résumé en haut ; seulement les choses à trancher');
        await pg.fill('#cherche', 'pluie du banc');
        await pg.click('#filtres button[data-f="pasfait"]');
        await pg.waitForFunction(function () { return document.querySelectorAll('.chose').length === 1; }, null, { timeout: 5000 });
        verifier(await pg.evaluate(function () { var c = document.querySelector('.chose'); return /Le banc des décisions/.test(c.closest('.groupe').textContent) && c.querySelector('mark').textContent === 'pluie du banc'; }), 'chercher « pluie du banc » dans « Proposé, pas fait » : la chose, surlignée, sous son sujet');
        await pg.evaluate(function () { [].filter.call(document.querySelectorAll('.chose button'), function (b) { return /Plus tard/.test(b.textContent); })[0].click(); });
        await pg.waitForFunction(function () { return document.querySelectorAll('.chose').length === 0; }, null, { timeout: 5000 });
        await pg.click('#filtres button[data-f="plustard"]');
        verifier(await pg.evaluate(function () { return document.querySelectorAll('.chose.plustard').length === 1; }) && JSON.parse(fs.readFileSync(F('studio', 'attend.json'), 'utf8')).etats[pluie.id].etat === 'plustard', '« 💤 Plus tard » : elle part de la liste, elle est dans « Plus tard » (et dans le fichier)');
        await pg.fill('#cherche', 'couleur du ciel du banc');
        await pg.click('#filtres button[data-f="fait"]');
        await pg.waitForFunction(function () { return document.querySelectorAll('.chose').length === 1; }, null, { timeout: 5000 });
        verifier(await pg.evaluate(function () { return /Bleu nuit\./.test(document.querySelector('.chose .note').textContent); }), 'ce qui était déjà réglé est dans « ✓ Réglé », avec sa réponse');
        await pg.evaluate(function () { [].filter.call(document.querySelectorAll('.chose button'), function (b) { return /En attente/.test(b.textContent); })[0].click(); });
        await pg.click('#filtres button[data-f="attente"]');
        await pg.waitForFunction(function () { return document.querySelectorAll('.chose').length === 1; }, null, { timeout: 5000 });
        await pg.evaluate(function () { [].filter.call(document.querySelectorAll('.chose button'), function (b) { return /Réglé/.test(b.textContent); })[0].click(); });
        await pg.waitForFunction(function () { return document.querySelectorAll('.chose').length === 0; }, null, { timeout: 5000 });
        var et = JSON.parse(fs.readFileSync(F('studio', 'attend.json'), 'utf8')).etats[ciel.id];
        verifier(et.etat === 'regle' && et.note === reponse, '« ↺ En attente » puis « ✓ Réglé » : sa réponse (« ' + reponse + ' ») gardée');
        await pg.fill('#cherche', '');
        await pg.click('#filtres button[data-f="regle"]');
        verifier(await pg.evaluate(function () { return document.querySelectorAll('.chose.regle').length >= 5 && /les cartes sont à JOKO/.test(document.getElementById('liste').textContent); }), '« Des règles, pas des questions » : « les cartes sont à JOKO »…');
        verifier(await pg.evaluate(function () { var t = document.getElementById('demandes').textContent; return /Le Chant : plus lent/.test(t) && /Kevératus/.test(t) && /2 en attente/.test(t); }), 'ce qu\'il a demandé : les deux cases ouvertes');
        await pg.waitForFunction(function () { return document.querySelectorAll('#signes .signe').length === 5; }, null, { timeout: 30000 });
        verifier(await pg.evaluate(function (n) { var a = [].filter.call(document.querySelectorAll('#signes .signe'), function (s) { return /troupes jamais/.test(s.textContent); })[0]; return a && a.getAttribute('href') === '/references?genre=troupe' && a.querySelector('b').textContent === String(n); }, tr), 'les signes : « ' + tr + ' troupes jamais combattues », vers « Où c\'est utilisé ? »');
        await pg.click('#filtres button[data-f="tout"]');
        var href = await pg.evaluate(function () { return [].filter.call(document.querySelectorAll('.chose'), function (c) { return /Chauve-souris/.test(c.textContent); })[0].querySelector('a[href^="/manuel"]').getAttribute('href'); });
        await pg.goto(U + href);
        await pg.waitForFunction(function () { var o = document.querySelector('.article[style*="outline"]'); return o && /rework des ennemis/i.test(o.textContent); }, null, { timeout: 30000 });
        verifier(true, '« 📚 l\'article » ouvre le guide du manuel sur l\'article (' + href + ')');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.slice(0, 3).join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(['CLAUDE.md', 'studio/attend.json', 'docs/DEMANDES.md'].every(function (f, i) { return hache(copie.vrai(f)) === vrais[i]; }), 'le vrai projet : CLAUDE.md, attend.json, DEMANDES.md intacts');
        copie.nettoyer();
        T.fin();
    }
})();
