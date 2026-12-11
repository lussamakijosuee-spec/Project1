/*
 * ESSAYER (Studio → 🧪), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, sur les idées pour les tests : le départ d'essai (le vrai
 * jeu ouvert où l'on veut, avec qui l'on veut, au moment de l'histoire qu'on
 * veut) et les sauvegardes (save/, lues et rouvertes sans y toucher). Sur une
 * copie (studio/ ouvert, sans departs.json ; un save/ à elle) :
 *
 *   ① ce que l'outil sait : les héros et leur visage, l'équipe et la case de
 *     départ du jeu, les objets ; la carte 29 : l'interrupteur des lampes (lu
 *     et changé par ses événements), les variables des habitants
 *   ② les départs : garder (studio/departs.json), refuser (sans nom, une case
 *     hors de la carte, une équipe vide ou d'inconnus, une carte qui n'existe
 *     pas), un même nom remplace, les nombres bornés (niveau 150 → 99), retirer,
 *     retirer ce qui n'existe pas
 *   ③ la page : le formulaire réglé (la Ville, une case, deux héros, niveau 12,
 *     de l'or, une Potion, une Épée, l'interrupteur des lampes, l'étape du
 *     village, 21 h) puis « Lancer » : le vrai jeu arrive sur la carte, à la
 *     case, l'équipe, le niveau, l'or, le sac, l'interrupteur, la variable,
 *     l'heure — et rien n'est écrit dans le projet ; une case dans un mur est
 *     signalée ; « Garder » puis « ▶ » le rejoue depuis la liste
 *   ④ les sauvegardes : une partie faite par le jeu lui-même (makeSaveContents,
 *     compressée comme MV), posée dans save/ : lue (la carte, la case,
 *     l'équipe et ses niveaux, l'or, l'interrupteur, la variable, l'heure),
 *     le départ qu'elle donne ; une abîmée (422), une absente (404) ; dans la
 *     page : la liste, « → Un départ » remplit le formulaire, « ▶ Ouvrir » la
 *     rouvre dans le jeu à sa place — save/ intact octet pour octet
 *   ⑤ « 🧪 Démarrer ici » des cartes mène au départ à cette case
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/essayer.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_essayer', ouvrir: ['studio'], sauf: ['studio/departs.json', 'studio/historique.json', 'save'] });
var F = copie.F;
fs.mkdirSync(F('save'), { recursive: true });
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function hacheDossier(d) { if (!fs.existsSync(d)) return 'absent'; return fs.readdirSync(d).sort().map(function (n) { return n + ':' + hache(path.join(d, n)); }).join('|'); }

(async function () {
    var srv = null, navigateur = null;
    var vraiDeparts = hache(copie.vrai('studio', 'departs.json')), vraiSave = hacheDossier(copie.vrai('save'));
    var vraiData = hacheDossier(copie.vrai('data'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var sys = JSON.parse(fs.readFileSync(F('data', 'System.json'), 'utf8'));

        titre('① ce que l\'outil sait');
        var I = (await R('GET', '/api/essayer')).json;
        var vesper = I.heros.filter(function (h) { return h.id === 1; })[0];
        verifier(vesper && vesper.nom === 'Vesper' && vesper.visage && I.heros.length >= 5 && I.equipeDeDepart.join() === sys.partyMembers.join() && I.depart.carte === sys.startMapId && I.depart.x === sys.startX,
            I.heros.length + ' héros (Vesper et son visage), l\'équipe de départ du jeu (' + I.equipeDeDepart.join(', ') + '), la carte de départ ' + I.depart.carte);
        verifier(I.objets.some(function (o) { return o.id === 1 && o.nom === 'Potion Rouge'; }) && I.armes.length > 50 && I.cartes.length > 60 && I.monnaie === sys.currencyUnit, 'les objets (Potion Rouge), les armes, les cartes, la monnaie « ' + I.monnaie + ' »');
        var C29 = (await R('GET', '/api/essayer/carte?id=29')).json;
        var lampes = C29.interrupteurs.filter(function (s) { return s.id === 901; })[0];
        verifier(C29.largeur === 40 && lampes && lampes.lit > 0 && lampes.ecrit > 0 && C29.variables.some(function (v) { return v.id === 882 && /tirage/.test(v.nom); }),
            'la carte 29 : l\'interrupteur 901 « ' + (lampes && lampes.nom) + ' » (lu ' + (lampes && lampes.lit) + ', changé ' + (lampes && lampes.ecrit) + '), les variables des habitants');
        verifier((await R('GET', '/api/essayer/carte?id=999')).code === 404, 'une carte qui n\'existe pas : 404');

        titre('② les départs');
        var d0 = { nom: 'Après la faille', carte: 29, x: 20, y: 12, equipe: [1, 3], niveau: 150, or: 500, objets: { 1: 3, 99999: 2 }, interrupteurs: { 901: true }, variables: { 889: 2 }, heure: 21 };
        var g = await R('POST', '/api/essayer/departs', { depart: d0 });
        var surDisque = JSON.parse(fs.readFileSync(F('studio', 'departs.json'), 'utf8')).departs;
        verifier(g.code === 200 && surDisque.length === 1 && surDisque[0].nom === 'Après la faille' && surDisque[0].niveau === 99 && !surDisque[0].objets[99999] && surDisque[0].objets[1] === 3 && surDisque[0].variables[889] === 2 && surDisque[0].heure === 21,
            'gardé dans studio/departs.json (niveau 150 → 99, l\'objet 99999 qui n\'existe pas laissé)');
        var refus = [
            await R('POST', '/api/essayer/departs', { depart: Object.assign({}, d0, { nom: '  ' }) }),
            await R('POST', '/api/essayer/departs', { depart: Object.assign({}, d0, { nom: 'x', x: 40 }) }),
            await R('POST', '/api/essayer/departs', { depart: Object.assign({}, d0, { nom: 'x', equipe: [] }) }),
            await R('POST', '/api/essayer/departs', { depart: Object.assign({}, d0, { nom: 'x', equipe: [999] }) }),
            await R('POST', '/api/essayer/departs', { depart: Object.assign({}, d0, { nom: 'x', carte: 999 }) })
        ];
        verifier(refus.map(function (r) { return r.code; }).join() === '400,400,400,400,404' && JSON.parse(fs.readFileSync(F('studio', 'departs.json'), 'utf8')).departs.length === 1,
            'refusés : sans nom, la case (40, 12) hors de la carte, une équipe vide, un héros inconnu, une carte qui n\'existe pas — rien d\'écrit');
        await R('POST', '/api/essayer/departs', { depart: Object.assign({}, d0, { nom: 'après LA faille', niveau: 30 }) });
        await R('POST', '/api/essayer/departs', { depart: Object.assign({}, d0, { nom: 'Autre', carte: 33, x: 5, y: 6 }) });
        var L = (await R('GET', '/api/essayer')).json.departs;
        verifier(L.length === 2 && L[0].nom === 'après LA faille' && L[0].niveau === 30, 'le même nom (sans les majuscules) remplace ; un autre s\'ajoute : 2 départs');
        var rr = await R('POST', '/api/essayer/departs', { action: 'retirer', nom: 'Autre' });
        var rr2 = await R('POST', '/api/essayer/departs', { action: 'retirer', nom: 'Personne' });
        verifier(rr.code === 200 && rr2.code === 404 && (await R('GET', '/api/essayer')).json.departs.length === 1, 'retirer « Autre » ; retirer un départ qui n\'existe pas : 404');

        titre('③ la page : un départ dans le vrai jeu');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var pg = await navigateur.newPage({ viewport: { width: 1500, height: 1000 } });
        var erreurs = []; pg.on('pageerror', function (e) { erreurs.push(e.message); });
        pg.on('dialog', function (d) { d.accept(); });
        var U = 'http://127.0.0.1:' + srv.port;
        await pg.goto(U + '/essayer?carte=29&x=20&y=12');
        await pg.waitForFunction(function () { return window._carteEssai === 29; }, null, { timeout: 90000 });
        verifier(await pg.evaluate(function () { return document.querySelectorAll('.hero').length >= 5 && document.querySelectorAll('.hero.choisi').length === 4 && S.$('x').value === '20' && document.querySelector('#swCarte').textContent.indexOf('Lampes allumées') >= 0; }),
            'le formulaire : les héros (l\'équipe du jeu choisie), la case (20, 12), les interrupteurs de la Ville');
        // une case dans un mur : signalée
        var mur = await pg.evaluate(function () {
            for (var y = 0; y < carteJSON.height; y++) for (var x = 0; x < carteJSON.width; x++) if ([1, 2, 4, 8].every(function (b) { return Photo.bloque(carteJSON, photo.rendu, x, y, b); })) {
                S.$('x').value = x; S.$('y').value = y; S.$('x').onchange(); return { x: x, y: y, msg: S.$('alerteCase').textContent };
            }
            return null;
        });
        verifier(mur && /mur/.test(mur.msg), 'une case dans un mur (' + (mur && mur.x) + ', ' + (mur && mur.y) + ') : « ' + (mur && mur.msg) + ' »');
        await pg.evaluate(function () { S.$('x').value = 20; S.$('y').value = 12; S.$('x').onchange(); });
        verifier(await pg.evaluate(function () { return S.$('alerteCase').textContent === ''; }), 'la case (20, 12) : rien à signaler');
        // régler le départ par les contrôles de la page
        await pg.evaluate(function () {
            [].forEach.call(document.querySelectorAll('.hero.choisi'), function (d) { d.click(); });
            document.querySelector('.hero[data-id="1"]').click(); document.querySelector('.hero[data-id="4"]').click();
            S.$('niveau').value = 12; S.$('or').value = 777; S.$('heure').value = 21; S.$('direction').value = 8;
            S.$('genreObjet').value = 'objets'; S.$('chercheObjet').value = 'Potion Rouge'; S.$('qteObjet').value = 4; S.$('btnObjet').click();
            S.$('genreObjet').value = 'armes'; S.$('genreObjet').onchange(); S.$('chercheObjet').value = '1 · Épée Rouillée'; S.$('qteObjet').value = 1; S.$('btnObjet').click();
            var cb = [].filter.call(document.querySelectorAll('#swCarte label'), function (l) { return /Lampes/.test(l.textContent); })[0].querySelector('input'); cb.checked = true; cb.dispatchEvent(new Event('change'));
            S.$('chercheSw').value = 'Variable 889 · ' + I.variables.filter(function (v) { return v.id === 889; })[0].nom; S.$('btnSw').click();
            var inp = S.$('momentChoisi').querySelector('input[type=number]'); inp.value = 3; inp.dispatchEvent(new Event('change'));
        });
        var lu = await pg.evaluate(function () { return lireDepart(); });
        verifier(lu.equipe.join() === '1,4' && lu.niveau === 12 && lu.objets[1] === 4 && lu.armes[1] === 1 && lu.interrupteurs[901] === true && lu.variables[889] === 3 && lu.heure === 21 && lu.direction === 8,
            'réglé : Vesper et Aël, niveau 12, 777 G, 4 Potions, l\'Épée Rouillée, les lampes, l\'étape 3, 21 h, tourné vers le haut');
        var dataAvant = hacheDossier(F('data'));
        await pg.click('#btnLancer');
        await pg.waitForFunction(function () { return window._essaiPret && window._essaiPret.carte === 29; }, null, { timeout: 150000 });
        var J = await pg.evaluate(function () {
            var W = Essai.W, a = W.$gameActors.actor(1);
            return { carte: W.$gameMap.mapId(), x: W.$gamePlayer.x, y: W.$gamePlayer.y, dir: W.$gamePlayer.direction(), equipe: W.$gameParty._actors.slice(), niveau: a.level, niveauAel: W.$gameActors.actor(4).level,
                or: W.$gameParty.gold(), potions: W.$gameParty.numItems(W.$dataItems[1]), epee: W.$gameParty.numItems(W.$dataWeapons[1]) + (W.$gameParty.weapons().some(function (w) { return w.baseItemId === 1; }) ? 1 : 0),
                lampes: W.$gameSwitches.value(901), etape: W.$gameVariables.value(889), heure: W.$gameVariables.value(W.$gameSystem._hour_variableId), pv: a.hp === a.mhp };
        });
        verifier(J.carte === 29 && J.x === 20 && J.y === 12 && J.dir === 8, 'le vrai jeu : la Ville Forestière, case (20, 12), tourné vers le haut');
        verifier(J.equipe.join() === '1,4' && J.niveau === 12 && J.niveauAel === 12 && J.pv, 'l\'équipe : Vesper et Aël, niveau 12, PV pleins');
        verifier(J.or === 777 && J.potions === 4 && J.epee >= 1, 'le sac : 777 G, 4 Potions Rouges, l\'Épée Rouillée');
        verifier(J.lampes === true && J.etape === 3 && J.heure === 21, 'le moment : les lampes allumées, l\'étape du village à 3, 21 h');
        verifier(hacheDossier(F('data')) === dataAvant && hacheDossier(F('save')) === '', 'rien n\'est écrit dans le projet : data/ et save/ inchangés');
        // garder puis rejouer depuis la liste
        await pg.click('#btnFermerEssai');
        await pg.fill('#nomDepart', 'Le soir des lampes');
        await pg.click('#btnGarder');
        await pg.waitForFunction(function () { return /Le soir des lampes/.test(S.$('departs').textContent); }, null, { timeout: 10000 });
        var gd = JSON.parse(fs.readFileSync(F('studio', 'departs.json'), 'utf8')).departs.filter(function (d) { return d.nom === 'Le soir des lampes'; })[0];
        verifier(gd && gd.niveau === 12 && gd.variables[889] === 3 && gd.armes[1] === 1, '« Garder » : « Le soir des lampes » dans studio/departs.json, avec tout son réglage');
        await pg.evaluate(function () { window._essaiPret = null; window._carteEssai = null; });
        await pg.evaluate(function () { [].filter.call(document.querySelectorAll('.depart-l'), function (d) { return /Le soir des lampes/.test(d.textContent); })[0].querySelector('button.principal').click(); });
        await pg.waitForFunction(function () { return window._essaiPret && window._essaiPret.carte === 29; }, null, { timeout: 150000 });
        verifier(await pg.evaluate(function () { var W = Essai.W; return W.$gameParty.gold() === 777 && W.$gameVariables.value(889) === 3 && W.$gamePlayer.x === 20; }), '« ▶ » dans la liste le rejoue : même case, même or, même étape');

        titre('④ les sauvegardes');
        // une partie faite par le jeu lui-même, compressée comme MV
        var texteSave = await pg.evaluate(function () {
            var W = Essai.W; W.$gamePlayer._x = 22; W.$gamePlayer._y = 14; W.$gameParty.gainGold(23); W.$gameVariables.setValue(889, 4); W.$gameSwitches.setValue(27, true);
            W.$gameSystem.onBeforeSave(); W.$gameParty._actors.forEach(function (id) { var a = W.$gameActors.actor(id); a._level = 17; a._exp[a._classId] = a.expForLevel(17); });
            return W.LZString.compressToBase64(W.JsonEx.stringify(W.DataManager.makeSaveContents()));
        });
        fs.writeFileSync(F('save', 'file3.rpgsave'), texteSave);
        fs.writeFileSync(F('save', 'file5.rpgsave'), 'ceci n\'est pas une sauvegarde');
        var sv = await R('GET', '/api/essayer/sauvegarde?n=3');
        var r3 = sv.json;
        verifier(sv.code === 200 && r3.carte === 29 && r3.nomCarte === 'Ville Forestière' && r3.x === 22 && r3.y === 14, 'save/file3 lue : la Ville Forestière, case (22, 14)');
        verifier(r3.equipe.map(function (a) { return a.nom + ' ' + a.niveau; }).join() === 'Vesper 17,Aël 17' && r3.or === 800 && r3.objets[1] === 4, 'son équipe (Vesper 17, Aël 17), 800 G, 4 Potions');
        verifier(r3.interrupteurs.some(function (s) { return s.id === 27 && /Miracle/.test(s.nom); }) && r3.interrupteurs.some(function (s) { return s.id === 901; }) && r3.variables.some(function (v) { return v.id === 889 && v.valeur === 4; }) && r3.heure === 21,
            'ses interrupteurs (27 « Miracle d\'Aël », 901), l\'étape 4, 21 h');
        verifier(r3.depart.carte === 29 && r3.depart.x === 22 && r3.depart.equipe.join() === '1,4' && r3.depart.niveau === 17 && r3.depart.interrupteurs[27] === true && r3.depart.variables[889] === 4, 'le départ qu\'elle donne : la même case, la même équipe au niveau 17, le même moment');
        var abimee = await R('GET', '/api/essayer/sauvegarde?n=5'), absente = await R('GET', '/api/essayer/sauvegarde?n=4');
        var liste = (await R('GET', '/api/essayer/sauvegardes')).json;
        verifier(abimee.code === 422 && absente.code === 404 && liste.length === 2 && liste[0].n === 3 && !liste[0].erreur && liste[1].erreur, 'une abîmée : 422 ; une absente : 404 ; la liste dit les deux');
        var saveAvant = hacheDossier(F('save'));
        // dans la page
        await pg.click('#btnFermerEssai');
        await pg.click('#onglets button[data-vue="sauvegardes"]');
        await pg.waitForFunction(function () { return document.querySelectorAll('.sauv').length === 2; }, null, { timeout: 10000 });
        verifier(await pg.evaluate(function () { var t = document.querySelector('.sauv[data-n="3"]').textContent; return /Ville Forestière \(22, 14\)/.test(t) && /Vesper niv\. 17/.test(t) && /800 G/.test(t); }), 'la page : « Sauvegarde 3 · Ville Forestière (22, 14) · Vesper niv. 17 · 800 G »');
        await pg.evaluate(function () { window._carteEssai = null; [].filter.call(document.querySelectorAll('.sauv[data-n="3"] button'), function (b) { return /Un départ/.test(b.textContent); })[0].click(); });
        await pg.waitForFunction(function () { return window._carteEssai === 29; }, null, { timeout: 90000 });
        verifier(await pg.evaluate(function () { var d = lireDepart(); return S.$('vueDepart').classList.contains('active') && d.x === 22 && d.y === 14 && d.niveau === 17 && d.variables[889] === 4 && d.interrupteurs[27] === true && /Sauvegarde 3/.test(d.nom); }),
            '« → Un départ » : le formulaire repris (case, niveau 17, l\'étape 4, le Miracle)');
        await pg.evaluate(function () { window._essaiPret = null; vue('sauvegardes'); [].filter.call(document.querySelectorAll('.sauv[data-n="3"] button'), function (b) { return /Ouvrir/.test(b.textContent); })[0].click(); });
        await pg.waitForFunction(function () { return window._essaiPret && window._essaiPret.sauvegarde === 3; }, null, { timeout: 150000 });
        var O = await pg.evaluate(function () { var W = Essai.W; return { carte: W.$gameMap.mapId(), x: W.$gamePlayer.x, y: W.$gamePlayer.y, equipe: W.$gameParty._actors.join(), niveau: W.$gameActors.actor(1).level, or: W.$gameParty.gold(), miracle: W.$gameSwitches.value(27), etape: W.$gameVariables.value(889) }; });
        verifier(O.carte === 29 && O.x === 22 && O.y === 14 && O.equipe === '1,4' && O.niveau === 17 && O.or === 800 && O.miracle && O.etape === 4, '« ▶ Ouvrir » : la partie rouverte dans le jeu, à sa case, son équipe, son or, son Miracle');
        verifier(hacheDossier(F('save')) === saveAvant, 'save/ intact, octet pour octet');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.slice(0, 3).join(' | ') : ''));

        titre('⑤ « 🧪 Démarrer ici » des cartes');
        await pg.goto(U + '/cartes?carte=29&ev=53');
        await pg.waitForFunction(function () { return window._carteOuverte === 29 && document.querySelector('#droite a[href^="/essayer"]'); }, null, { timeout: 90000 });
        var lien = await pg.evaluate(function () { var b = document.querySelector('#droite a[href^="/essayer"]'); return b && /Démarrer ici/.test(b.textContent) && /Mathurin/.test(S.$('droite').textContent) ? b.getAttribute('href') : ''; });
        verifier(/essayer\?carte=29&x=\d+&y=\d+/.test(lien || ''), 'le bouton mène à /essayer à la case de l\'événement (' + (lien || '').slice(0, 60) + ')');
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('studio', 'departs.json')) === vraiDeparts && hacheDossier(copie.vrai('save')) === vraiSave && hacheDossier(copie.vrai('data')) === vraiData, 'le vrai projet : departs.json, save/ et data/ intacts');
        copie.nettoyer();
        T.fin();
    }
})();
