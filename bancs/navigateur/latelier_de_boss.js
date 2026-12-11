/*
 * L'ATELIER DE BOSS (Studio → 👑), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils (en dernier) : l'atelier de boss.
 * Sur une copie (Enemies.json, Troops.json copiés ; studio/ à elle) :
 *
 *   ① le vrai jeu : Kevératus (21), Ardélia (92), ordo (559) dans la liste ;
 *     Ardélia sur la frise — le Chant à 70 %, la page 3 à 50 %, la page 6 à
 *     20 %, la transformation à 0 % —, l'avatar parmi ses ennemis (il arrive par
 *     la page 1) ; Kevératus : la Bête à 50 %, le Sceau à 20 % (MahoragaBoss) ;
 *     ordo : sa page « à 0 % » sans Immortel est signalée
 *   ② une troupe plantée : une page « Traitement du combat » à 50 %, une page
 *     « Moment » avec un message à 30 %, une transformation à 0 % sans
 *     Immortel (trois alertes) ; une action plantée qui ne part que sous 50 %
 *     (sur la frise) ; et les contre-épreuves (Immortel posé, la page en
 *     « combat » : leurs alertes partent)
 *   ③ écrire : la priorité, les deux bornes, le seuil et la portée d'une page —
 *     seules ces valeurs changent, une ligne par fichier ; une copie, un lot ;
 *     sept refus (RPG Maker ouvert, une valeur changée, une priorité 10, une
 *     borne basse au-dessus de la haute, un tour sur une page sans tour, un
 *     champ inconnu, une page qui n'existe pas) qui n'écrivent rien
 *   ④ annuler : les deux fichiers comme avant, à l'octet près
 *   ⑤ la page : la frise dessinée, une priorité changée, enregistrée, annulée ;
 *     « ⚔ L'essayer » mène à l'arène
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/latelier_de_boss.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_boss', ouvrir: ['studio', 'data'], copier: ['data/Enemies.json', 'data/Troops.json'], sauf: ['studio/historique.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function lireT(f) { return fs.readFileSync(F('data', f + '.json'), 'utf8'); }
function lireJ(f) { return JSON.parse(lireT(f)); }
function ecrireJ(f, l) { fs.writeFileSync(F('data', f + '.json'), '[\n' + l.map(function (x) { return JSON.stringify(x); }).join(',\n') + '\n]'); }
function lignesChangees(a, b) { var x = a.split('\n'), y = b.split('\n'), n = 0; for (var i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) n++; return n; }
function conditions(o) { return Object.assign({ actorHp: 50, actorId: 1, actorValid: false, enemyHp: 50, enemyIndex: 0, enemyValid: false, switchId: 1, switchValid: false, turnA: 0, turnB: 0, turnEnding: false, turnValid: false }, o); }
function cmd(code, p, indent) { return { code: code, indent: indent || 0, parameters: p }; }
var FIN = cmd(0, []);

(async function () {
    var srv = null, navigateur = null;
    var VRAIS = ['data/Enemies.json', 'data/Troops.json', 'studio/historique.json'];
    var vrais = VRAIS.map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); });
    try {
        // ── planter : une troupe et une action ──
        var E = lireJ('Enemies'), Tr = lireJ('Troops');
        E = JSON.parse(lireT('Enemies')); Tr = JSON.parse(lireT('Troops'));
        var e1 = E[1], nAct = e1.actions.length;
        e1.actions.push({ conditionParam1: 0, conditionParam2: 0.5, conditionType: 2, rating: 5, skillId: 1 });
        var idT = Tr.length;
        Tr.push({ id: idT, members: [{ enemyId: 1, x: 400, y: 400, hidden: false }], name: 'Banc · Le Faux Boss', pages: [
            { conditions: conditions({}), list: [FIN], span: 0 },
            { conditions: conditions({ enemyValid: true, enemyHp: 50 }), list: [cmd(301, [0, 1, false, false]), FIN], span: 0 },
            { conditions: conditions({ enemyValid: true, enemyHp: 30 }), list: [cmd(101, ['', 0, 0, 2]), cmd(401, ['Tu ne passeras pas.']), FIN], span: 2 },
            { conditions: conditions({ enemyValid: true, enemyHp: 0 }), list: [cmd(336, [0, 21]), FIN], span: 0 }
        ] });
        ecrireJ('Enemies', E); ecrireJ('Troops', Tr);

        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function fr(id) { return R('GET', '/api/boss/troupe?id=' + id).then(function (r) { return r.json; }); }

        titre('① le vrai jeu');
        var L = (await R('GET', '/api/boss')).json;
        verifier([21, 92, 559].every(function (i) { return L.some(function (t) { return t.id === i; }); }), 'Kevératus (21), Ardélia (92), ordo (559) dans la liste des boss (' + L.length + ')');
        verifier(L.some(function (t) { return t.id === idT; }), 'la troupe plantée « Banc · Le Faux Boss » aussi (son nom dit « boss »)');
        var A = await fr(92);
        function marque(f, pv, sorte, re) { return f.marques.some(function (m) { return m.pv === pv && m.sorte === sorte && (!re || re.test(m.nom + ' ' + m.texte)); }); }
        verifier(marque(A, 70, 'plugin', /Chant/) && marque(A, 50, 'page', /page 3/) && marque(A, 20, 'page', /page 6/) && marque(A, 0, 'page', /Transformer/),
            'Ardélia : le Chant à 70 %, la page 3 à 50 %, la page 6 à 20 %, la transformation à 0 %');
        var av = A.ennemis.find(function (e) { return e.id === 824; });
        verifier(av && av.transformePar === 1 && av.actions.length > 0, 'l\'avatar (824) parmi ses ennemis, il arrive par la page 1, ' + (av && av.actions.length) + ' actions');
        var K = await fr(21);
        verifier(marque(K, 50, 'plugin', /Bête/) && marque(K, 20, 'plugin', /Sceau/), 'Kevératus : la Bête à 50 %, le Sceau à 20 % (MahoragaBoss)');
        var O = await fr(559);
        verifier(O.pages[0].alertes.some(function (a) { return /Immortel/.test(a); }), 'ordo : sa page « à 0 % » sans Immortel est signalée');

        titre('② la troupe plantée');
        var B = await fr(idT);
        verifier(B.pages[1].alertes.some(function (a) { return /Traitement du combat/.test(a); }), 'page 2 (50 %) : « Traitement du combat » ne fait rien en combat');
        verifier(B.pages[2].alertes.some(function (a) { return /Moment/.test(a); }) && B.pages[2].porteeTexte === 'moment', 'page 3 (30 %) : « Moment » avec un message');
        verifier(B.pages[3].alertes.some(function (a) { return /Immortel/.test(a); }) && B.pages[3].fait.some(function (x) { return x.k === 'transforme' && x.en === 21; }), 'page 4 (0 %) : la transformation en Kevératus, sans Immortel');
        verifier(B.ennemis.some(function (e) { return e.id === 21 && e.transformePar === 4; }), 'Kevératus arrive par la page 4');
        verifier(marque(B, 50, 'action'), 'l\'action plantée (sous 50 %) est sur la frise');
        verifier(B.pages[0].vide && B.horsFrise.length === 0, 'la page vide n\'est ni sur la frise ni hors d\'elle');
        // contre-épreuves
        var Tr2 = JSON.parse(lireT('Troops'));
        Tr2[idT].pages[0].list = [cmd(333, [0, 0, 3]), FIN]; Tr2[idT].pages[0].conditions = conditions({ turnValid: true, turnA: 0 });
        Tr2[idT].pages[2].span = 0;
        ecrireJ('Troops', Tr2);
        var B2 = await fr(idT);
        verifier(!B2.pages[3].alertes.length && !B2.pages[2].alertes.length, 'Immortel posé au tour 0, la page 3 en « combat » : leurs alertes partent');
        verifier(B2.horsFrise.indexOf(1) >= 0, 'la page au tour 0 est hors de la frise');
        ecrireJ('Troops', Tr);

        titre('③ écrire');
        var avantE = lireT('Enemies'), avantT = lireT('Troops');
        var CH = [
            { genre: 'action', ennemi: 1, index: nAct, champ: 'priorite', avant: 5, apres: 8 },
            { genre: 'action', ennemi: 1, index: nAct, champ: 'p2', avant: 0.5, apres: 0.4 },
            { genre: 'action', ennemi: 1, index: nAct, champ: 'p1', avant: 0, apres: 0.1 },
            { genre: 'page', troupe: idT, index: 1, champ: 'pv', avant: 50, apres: 40 },
            { genre: 'page', troupe: idT, index: 2, champ: 'portee', avant: 2, apres: 1 }
        ];
        async function refus(ch, code, quoi) {
            var r = await R('POST', '/api/boss/ecrire', { changements: ch });
            verifier(r.code === code && lireT('Enemies') === avantE && lireT('Troops') === avantT, 'refusé, rien d\'écrit : ' + quoi + ' (' + r.code + ' · ' + (r.json && r.json.erreur || '').slice(0, 70) + ')');
        }
        srv.S.panneau.C._editeurOuvert = true;
        await refus(CH, 409, 'RPG Maker ouvert');
        srv.S.panneau.C._editeurOuvert = false;
        await refus([Object.assign({}, CH[0], { avant: 4 })], 409, 'une valeur changée depuis');
        await refus([Object.assign({}, CH[0], { apres: 10 })], 400, 'une priorité 10');
        await refus([Object.assign({}, CH[2], { apres: 0.7 })], 400, 'la borne basse au-dessus de la haute');
        await refus([{ genre: 'page', troupe: idT, index: 1, champ: 'tourA', avant: 0, apres: 3 }], 400, 'un tour sur une page sans condition de tour');
        await refus([{ genre: 'action', ennemi: 1, index: nAct, champ: 'skillId', avant: 1, apres: 2 }], 400, 'un champ que l\'atelier ne change pas');
        await refus([{ genre: 'page', troupe: idT, index: 9, champ: 'pv', avant: 50, apres: 40 }], 404, 'une page qui n\'existe pas');
        var w = await R('POST', '/api/boss/ecrire', { changements: CH, motif: 'banc' });
        var E3 = lireJ('Enemies'), T3 = lireJ('Troops'), a3 = E3[1].actions[nAct];
        verifier(w.code === 200 && w.json.ecrit && a3.rating === 8 && a3.conditionParam1 === 0.1 && a3.conditionParam2 === 0.4 && T3[idT].pages[1].conditions.enemyHp === 40 && T3[idT].pages[2].span === 1,
            'écrit : priorité 8, PV de 10 à 40 %, la page 2 à 40 %, la page 3 en « tour »');
        verifier(lignesChangees(avantE, lireT('Enemies')) === 1 && lignesChangees(avantT, lireT('Troops')) === 1, 'une ligne changée dans chaque fichier (la forme de RPG Maker)');
        var E3b = JSON.parse(avantE); E3b[1].actions[nAct] = a3;
        verifier(JSON.stringify(E3b) === JSON.stringify(E3), 'rien d\'autre ne change dans les ennemis');
        var copies = fs.existsSync(F('_sauvegardes', 'boss')) ? fs.readdirSync(F('_sauvegardes', 'boss')) : [];
        verifier(copies.length === 2 && w.json.lot, 'une copie de chaque fichier avant (Sauvegardes du Studio\\boss), le lot ' + w.json.lot);
        var B3 = await fr(idT);
        verifier(marque(B3, 40, 'page', /page 2/) && marque(B3, 40, 'action'), 'la frise suit : la page 2 et l\'action à 40 %');

        titre('④ annuler');
        var an = await R('POST', '/api/panneau/annuler', { lot: w.json.lot });
        verifier(an.code === 200 && lireT('Enemies') === avantE && lireT('Troops') === avantT, 'annulé : les deux fichiers comme avant, à l\'octet près');

        titre('⑤ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); });
        await P.goto('http://127.0.0.1:' + srv.port + '/boss?troupe=92');
        await P.waitForFunction(function () { return document.querySelectorAll('#svgFrise [data-marque]').length >= 5 && document.querySelectorAll('.page').length === 7; }, null, { timeout: 30000 });
        verifier(true, 'Ardélia par son adresse : la frise et ses sept pages');
        verifier(await P.evaluate(function () { var a = document.getElementById('essayer'); return a && /\/arene\?troupe=92$/.test(a.getAttribute('href')); }), '« ⚔ L\'essayer » mène à l\'arène (troupe 92)');
        await P.click('#troupes .tr[data-id="' + idT + '"]');
        await P.waitForFunction(function () { return /Faux Boss/.test(document.querySelector('.tete h2').textContent) && document.querySelectorAll('.alerte').length >= 3; }, null, { timeout: 15000 });
        verifier(true, 'la troupe plantée choisie : trois alertes');
        var sel = '[data-ennemi="1"] tr[data-action="' + nAct + '"] input[data-champ="priorite"]';
        await P.fill(sel, '7');
        verifier(await P.evaluate(function (s) { return document.querySelector(s).classList.contains('change') && !document.getElementById('barre').classList.contains('cachee'); }, sel), 'une priorité changée : en jaune, la barre « Enregistrer »');
        await P.click('#btnEnregistrer');
        await P.waitForFunction(function () { return document.getElementById('barre').classList.contains('cachee') && document.getElementById('btnAnnuler') && document.getElementById('btnAnnuler').style.display !== 'none'; }, null, { timeout: 15000 });
        verifier(lireJ('Enemies')[1].actions[nAct].rating === 7, 'enregistré par la page : priorité 7 dans Enemies.json');
        await P.click('#btnAnnuler');
        await P.waitForFunction(function () { return document.getElementById('btnAnnuler').style.display === 'none'; }, null, { timeout: 15000 });
        verifier(lireT('Enemies') === avantE, 'annulé par la page : Enemies.json comme avant');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(VRAIS.map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); }).join() === vrais.join(), 'le vrai projet : ' + VRAIS.join(', ') + ' intacts');
        copie.nettoyer();
        T.fin();
    }
})();
