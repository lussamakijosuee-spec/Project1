/*
 * LES CARTES (Studio → 🗺), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, sur les idées pour les images et les cartes : la photo,
 * les calques, les épingles, trouver, l'atlas, l'avant / après. Sur une copie
 * (data/ et studio/ ouverts, la carte 29 copiée, un petit dépôt git) :
 *
 *   ① ce qu'il y a sur une carte : la Ville (40 × 40, 47 événements), Mathurin
 *     et ce qu'il dit sans les codes, ses sorties, par où on y arrive
 *   ② un événement planté dans la copie (un transfert vers la plage, une
 *     phrase) : l'atlas a son passage, trouver le trouve (par sa phrase, par le
 *     numéro de la carte) ; la contre-épreuve : une phrase que personne ne dit
 *   ③ les épingles : poser, refuser (hors de la carte, sans texte, une carte qui
 *     n'existe pas), cocher, changer la couleur, retirer
 *   ④ avant / après : la version enregistrée contre la carte changée — une case
 *     redessinée, l'événement ajouté, un autre déplacé ; une version qui
 *     n'existe pas refusée ; sans changement, rien
 *   ⑤ la page : la photo prise par le moteur du jeu (des couleurs, Mathurin
 *     dessiné à sa place, le Sol décoché qui la change), les murs comparés
 *     case par case à Game_Map.checkPassage du jeu, un clic sur une case, une
 *     épingle posée, l'avant / après, trouver puis ouvrir, l'atlas et ses
 *     vignettes, la liste des épingles
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/les_cartes.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_cartes', ouvrir: ['studio', 'data'], copier: ['data/Map029.json'], sauf: ['studio/epingles.json', 'studio/historique.json', 'studio/medecin.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function git(args) { return cp.spawnSync('git', ['-c', 'user.name=banc', '-c', 'user.email=banc@exemple.invalid'].concat(args), { cwd: copie.racine, encoding: 'utf8' }); }

(async function () {
    var srv = null, navigateur = null;
    var vrai29 = hache(copie.vrai('data', 'Map029.json')), vraiEp = hache(copie.vrai('studio', 'epingles.json'));
    try {
        // un petit dépôt git dans la copie : la carte 29 telle qu'elle est
        git(['init', '-q']); git(['add', 'data/Map029.json']); git(['commit', '-q', '-m', 'La ville du banc']);
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };

        titre('① ce qu\'il y a sur une carte');
        var L = (await R('GET', '/api/cartes')).json;
        var v = L.filter(function (c) { return c.id === 29; })[0];
        verifier(L.length > 60 && v && v.largeur === 40 && v.hauteur === 40 && v.evenements === 47, L.length + ' cartes ; la Ville Forestière : 40 × 40, 47 événements');
        var D = (await R('GET', '/api/cartes/carte?id=29')).json;
        var mat = D.evenements.filter(function (e) { return e.id === 53; })[0];
        verifier(mat && mat.nom === 'Mathurin' && mat.pages[0].textes.some(function (t) { return /OYEZ/.test(t); }) && mat.pages[0].textes.every(function (t) { return !/\\[A-Za-z]+\[/.test(t); }) && /événement 53 « Mathurin »/.test(mat.ou),
            'Mathurin (év. 53) : ce qu\'il dit (« OYEZ… », sans les codes \\C[8]), où cliquer dans RPG Maker');
        var sorties = []; D.evenements.forEach(function (e) { e.pages.forEach(function (p) { p.transferts.forEach(function (t) { if (t.vers) sorties.push(t.nom); }); }); });
        verifier(sorties.indexOf('Forêt') >= 0 && sorties.indexOf('Marché') >= 0 && D.arrivees.some(function (a) { return a.de === 30; }), 'ses sorties (la Forêt, le Marché…) et par où on y arrive (le Marché)');

        titre('② un événement planté');
        var m29 = JSON.parse(fs.readFileSync(F('data', 'Map029.json'), 'utf8'));
        var id = m29.events.length;
        m29.events.push({ id: id, name: 'Banc', note: '', x: 3, y: 30, pages: [{ conditions: { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 },
            directionFix: false, image: { tileId: 0, characterName: 'People2', direction: 2, pattern: 1, characterIndex: 1 }, list: [{ code: 401, indent: 0, parameters: ['Le banc dit bonjour.'] }, { code: 201, indent: 0, parameters: [0, 33, 5, 6, 2, 0] }, { code: 0, indent: 0, parameters: [] }],
            moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true }] });
        var moved = m29.events.filter(function (e) { return e && e.id === 12; })[0]; var avantX = moved.x; moved.x = moved.x + 1;
        var n = m29.width * m29.height; var tuileAvant = m29.data[10 * m29.width + 10]; m29.data[10 * m29.width + 10] = 2816 + 47;
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m29));
        var A = (await R('GET', '/api/cartes/atlas')).json;
        verifier(A.liens.some(function (l) { return l.de === 29 && l.vers === 33 && l.ev === id && l.x === 5; }) && A.depart === JSON.parse(fs.readFileSync(F('data', 'System.json'), 'utf8')).startMapId, 'l\'atlas a le nouveau passage Ville → plage (év. ' + id + ', vers (5, 6))');
        var tr = (await R('GET', '/api/cartes/trouver?q=' + encodeURIComponent('dit bonjour'))).json;
        verifier(tr.length === 1 && tr[0].carte === 29 && tr[0].ev === id && tr[0].quoi === 'texte' && tr[0].ligne === 1 && /page 1, ligne 1/.test(tr[0].ou), 'trouver « dit bonjour » : la carte 29, l\'événement ' + id + ', page 1 ligne 1');
        var tr33 = (await R('GET', '/api/cartes/trouver?q=33')).json;
        verifier(tr33.some(function (r) { return r.ev === id && r.quoi === 'transfert'; }), 'trouver « 33 » : le transfert vers la carte 33 en fait partie');
        verifier((await R('GET', '/api/cartes/trouver?q=' + encodeURIComponent('zzz personne ne dit ça'))).json.length === 0 && (await R('GET', '/api/cartes/trouver?q=a')).json.length === 0, 'une phrase que personne ne dit : rien ; une seule lettre : rien');

        titre('③ les épingles');
        var p1 = await R('POST', '/api/cartes/epingles', { action: 'ajouter', carte: 29, x: 4, y: 5, texte: 'Un coffre ici', couleur: 'rouge' });
        verifier(p1.code === 200 && p1.json.id === 1 && p1.json.couleur === 'rouge' && JSON.parse(fs.readFileSync(F('studio', 'epingles.json'), 'utf8')).epingles.length === 1, 'posée en (4, 5), rouge, dans studio/epingles.json');
        verifier((await R('POST', '/api/cartes/epingles', { action: 'ajouter', carte: 29, x: 40, y: 5, texte: 'x' })).code === 400 && (await R('POST', '/api/cartes/epingles', { action: 'ajouter', carte: 29, x: 1, y: 1, texte: '  ' })).code === 400 && (await R('POST', '/api/cartes/epingles', { action: 'ajouter', carte: 999, x: 1, y: 1, texte: 'x' })).code === 404,
            'refusées : hors de la carte, sans texte, une carte qui n\'existe pas');
        await R('POST', '/api/cartes/epingles', { action: 'modifier', id: 1, fait: true, couleur: 'vert' });
        var ep = (await R('GET', '/api/cartes/epingles')).json;
        verifier(ep[0].fait === true && ep[0].couleur === 'vert' && (await R('GET', '/api/cartes')).json.filter(function (c) { return c.id === 29; })[0].epingles === 0, 'cochée « fait » et verte : elle ne compte plus dans la liste');
        await R('POST', '/api/cartes/epingles', { action: 'retirer', id: 1 });
        verifier((await R('GET', '/api/cartes/epingles')).json.length === 0 && (await R('POST', '/api/cartes/epingles', { action: 'retirer', id: 1 })).code === 404, 'retirée ; la retirer encore : introuvable');

        titre('④ avant / après');
        var H = (await R('GET', '/api/cartes/historique?id=29')).json;
        verifier(H.depot && H.versions.length === 1 && H.versions[0].message === 'La ville du banc', 'l\'historique de la carte : la version du banc');
        var av = (await R('GET', '/api/cartes/avant?id=29&sha=' + H.versions[0].sha)).json, df = av.difference;
        verifier(df.memeTaille && df.cases.length === 1 && df.cases[0][0] === 10 && df.cases[0][1] === 10 && df.cases[0][2].join() === '0', 'une case redessinée : (10, 10), le sol');
        verifier(df.ajoutes.length === 1 && df.ajoutes[0].id === id && df.deplaces.length === 1 && df.deplaces[0].id === 12 && df.deplaces[0].avantX === avantX && df.retires.length === 0 && df.changes.length === 0, 'l\'événement ajouté (' + id + '), l\'événement 12 déplacé de (' + avantX + ', …) ; rien de retiré ni de changé');
        verifier(av.ancienne.events.length === id && av.ancienne.data[10 * 40 + 10] === tuileAvant, 'l\'ancienne carte est rendue telle qu\'elle était');
        verifier((await R('GET', '/api/cartes/avant?id=29&sha=zz;rm')).code === 400 && (await R('GET', '/api/cartes/avant?id=33&sha=HEAD')).code === 404, 'une version qui n\'en est pas une : refusée ; une carte absente de la version : introuvable');
        var memes = git(['stash', '-q']);
        var df0 = (await R('GET', '/api/cartes/avant?id=29&sha=HEAD')).json.difference;
        git(['stash', 'pop', '-q']);
        verifier(memes.status === 0 && df0.cases.length + df0.ajoutes.length + df0.deplaces.length + df0.changes.length + df0.retires.length === 0, 'la contre-épreuve : la carte remise comme la version, rien n\'a changé');

        titre('⑤ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var pg = await navigateur.newPage({ viewport: { width: 1500, height: 900 } });
        var erreursPage = []; pg.on('pageerror', function (e) { erreursPage.push(e.message); });
        pg.on('dialog', function (d) { d.accept(d.type() === 'prompt' ? 'Mettre un coffre' : undefined); });
        var U = 'http://127.0.0.1:' + srv.port;
        await pg.goto(U + '/');
        verifier(await pg.locator('a[href="/cartes"]').count() === 1, 'l\'accueil a la carte 🗺');
        await pg.goto(U + '/cartes?carte=29');
        await pg.waitForFunction(function () { return window._carteOuverte === 29; }, null, { timeout: 90000 });
        var photo = await pg.evaluate(function (id) {
            var c = E.base, g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data, k = 0;
            for (var i = 0; i < d.length; i += 4000) if (d[i + 3] && (d[i] !== d[i + 1] || d[i + 1] !== d[i + 2])) k++;
            // Mathurin : son personnage, dessiné sur sa case (comparé à la photo sans les événements)
            var m = E.detail.evenements.filter(function (e) { return e.id === 53; })[0], e = E.rendu.echelle;
            var a = g.getImageData(m.x * 48 * e, m.y * 48 * e, 48 * e, 48 * e).data;
            var sans = document.createElement('canvas'); sans.width = c.width; sans.height = c.height; var g2 = sans.getContext('2d'); g2.drawImage(E.rendu.dessous, 0, 0); g2.drawImage(E.rendu.dessus, 0, 0);
            var b = g2.getImageData(m.x * 48 * e, m.y * 48 * e, 48 * e, 48 * e).data, diff = 0;
            for (var j = 0; j < a.length; j += 4) if (Math.abs(a[j] - b[j]) + Math.abs(a[j + 1] - b[j + 1]) + Math.abs(a[j + 2] - b[j + 2]) > 30) diff++;
            var bc = E.detail.evenements.filter(function (x) { return x.id === id; })[0];
            return { w: c.width, couleurs: k, mathurin: diff, banc: !!bc };
        }, id);
        verifier(photo.w === 1920 && photo.couleurs > 500 && photo.banc, 'la photo : 1920 px de large, en couleurs, avec l\'événement planté');
        verifier(photo.mathurin > 150, 'Mathurin est dessiné sur sa case (' + photo.mathurin + ' pixels qui changent avec les événements)');
        var avantSol = await pg.evaluate(function () { return E.base.toDataURL().length; });
        await pg.click('[data-c="dessous"]');
        var apresSol = await pg.evaluate(function () { return E.base.toDataURL().length; });
        await pg.click('[data-c="dessous"]');
        verifier(apresSol < avantSol * 0.8, 'le Sol décoché : la photo change (' + avantSol + ' → ' + apresSol + ' octets)');
        // les murs : comparés case par case à Game_Map.checkPassage, le code du jeu
        await pg.addScriptTag({ url: '/jeu/js/rpg_objects.js' });
        var murs = await pg.evaluate(function () {
            var C = E.carte, faux = 0, murs = 0;
            window.$dataMap = C;
            var carte = Object.create(Game_Map.prototype);
            carte.tilesetFlags = function () { return E.rendu.ts.flags; };
            carte.allTiles = function (x, y) { return this.layeredTiles(x, y); };
            for (var y = 0; y < C.height; y++) for (var x = 0; x < C.width; x++) for (var b = 1; b <= 8; b *= 2) {
                var jeu = !carte.checkPassage(x, y, b), nous = Photo.bloque(C, E.rendu, x, y, b);
                if (jeu !== nous) faux++; if (jeu) murs++;
            }
            return { faux: faux, murs: murs };
        });
        verifier(murs.faux === 0 && murs.murs > 500, 'les murs : ' + murs.murs + ' côtés bloqués, chacun comme Game_Map.checkPassage du jeu (' + murs.faux + ' écart)');
        await pg.evaluate(function () { choisir(4, 5); });
        await pg.waitForSelector('#droite h3');
        verifier(/Case \(4, 5\)/.test(await pg.textContent('#droite')), 'un clic sur une case : ce qu\'elle est (région, passage, tuiles)');
        await pg.click('#droite button:has-text("Épingler ici")');
        await pg.waitForFunction(function () { return E.epingles.length === 1; });
        verifier(JSON.parse(fs.readFileSync(F('studio', 'epingles.json'), 'utf8')).epingles[0].texte === 'Mettre un coffre', '📌 Épingler ici : la note écrite, posée sur la carte');
        var shaOpt = await pg.evaluate(function () { return document.querySelectorAll('#avantApres option').length; });
        await pg.selectOption('#avantApres', { index: 1 });
        await pg.waitForFunction(function () { return E.diff && E.ancienne; }, null, { timeout: 60000 });
        var txtDiff = await pg.textContent('#droite');
        verifier(shaOpt === 2 && /＋ ajouté : év\. \d+ « Banc »/.test(txtDiff) && /↦ déplacé : év\. 12/.test(txtDiff) && /1 case redessinée/.test(txtDiff), '🕓 avant / après : l\'ajouté, le déplacé, la case redessinée');
        await pg.click('#voirAncienne');
        var sansBanc = await pg.evaluate(function () { return E.montree === E.ancienne && E.montree.carte.events.length; });
        verifier(sansBanc === id, '« voir l\'ancienne » : la photo de la version (sans l\'événement planté)');
        await pg.click('#voirAncienne');
        await pg.click('#onglets button[data-vue="trouver"]');
        await pg.fill('#q', 'dit bonjour'); await pg.click('#btnTrouver');
        await pg.waitForSelector('#resultats .resultat');
        await pg.click('#resultats .resultat');
        await pg.waitForFunction(function (id) { return E.choix && E.choix.ev && E.choix.ev.id === id && document.getElementById('vueCarte').classList.contains('active'); }, id);
        verifier(true, '🔎 trouver puis cliquer : la carte s\'ouvre sur l\'événement');
        await pg.click('#onglets button[data-vue="atlas"]');
        await pg.waitForFunction(function () { return Object.keys(Atlas.vignettes).length >= 8; }, null, { timeout: 120000 });
        var at = await pg.evaluate(function () { return { n: Atlas.noeuds.length, ville: !!Atlas.par[29], plage: Atlas.aretes.some(function (a) { return a.de === 29 && a.vers === 33; }) }; });
        verifier(at.n > 15 && at.ville && at.plage, '🧭 l\'atlas : ' + at.n + ' cartes, la Ville → la plage, les vignettes dessinées');
        await pg.click('#onglets button[data-vue="epingles"]');
        await pg.waitForSelector('#listeEpingles .epingle-l');
        await pg.click('#listeEpingles .epingle-l input[type=checkbox]');
        await pg.waitForFunction(function () { return /Toutes faites/.test(document.getElementById('listeEpingles').textContent); });
        verifier(JSON.parse(fs.readFileSync(F('studio', 'epingles.json'), 'utf8')).epingles[0].fait === true, '📌 la liste des épingles : cochée, elle passe dans « faites »');
        verifier(!erreursPage.length, 'aucune erreur dans la page', erreursPage);
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        titre('le vrai projet');
        verifier(hache(copie.vrai('data', 'Map029.json')) === vrai29 && hache(copie.vrai('studio', 'epingles.json')) === vraiEp, 'la carte 29 et les épingles du vrai projet : intactes');
        copie.nettoyer();
        T.fin();
    }
})();
