/*
 * LES DIALOGUES EN BULLES (Studio → 💬), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils (en dernier) : l'éditeur de
 * dialogues en bulles. Sur une copie (Map029 copiée ; studio/ à elle) :
 *
 *   ① le vrai jeu : chaque page de chaque carte, événement commun et troupe
 *     relue en arbre puis réécrite à l'identique, et sans changement elle
 *     passe le contrôle ; les pages qui parlent, la recherche sans accent ;
 *     Mathurin : la page écrite par l'outil des habitants est dite
 *   ② un événement planté dans la Ville : cinq messages, un choix à deux
 *     branches, un « Si », une commande de script ; l'arbre, les fourches, le
 *     relecteur (« le le », cinq lignes)
 *   ③ poser : un texte changé, un message neuf, un ôté, un déplacé dans une
 *     branche, un choix renommé, un choix de plus (et un message dedans) — la
 *     liste attendue, ses indentations, ses 402 renumérotés, seule la ligne de
 *     l'événement change dans la carte ; une copie, un lot ; sans changement :
 *     rien d'écrit ; huit refus qui n'écrivent rien (RPG Maker ouvert, la page
 *     changée, une commande touchée, un message vide, un choix vide, sept
 *     choix, un visage 9, une source inconnue)
 *   ④ annuler : la carte comme avant, à l'octet près
 *   ⑤ la page : les bulles et les fourches, écrire (la barre, l'aperçu dessiné),
 *     le brouillon gardé au rechargement, glisser une bulle dans une autre
 *     branche, un choix de plus, poser, annuler ; Mathurin et l'avertissement
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/les_dialogues.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_dialogues', ouvrir: ['studio', 'data'], copier: ['data/Map029.json'], sauf: ['studio/historique.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function lireT() { return fs.readFileSync(F('data', 'Map029.json'), 'utf8'); }
function c(code, indent, p) { return { code: code, indent: indent, parameters: p }; }
function lignesChangees(a, b) { var x = a.split('\n'), y = b.split('\n'), n = 0; for (var i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) n++; return n; }

var LISTE = [
    c(101, 0, ['Actor1', 0, 0, 2]), c(401, 0, ['\\n<Bancelin>Bonjour, voyageur.']), c(401, 0, ['Tu viens pour le le marché ?']),
    c(102, 0, [['Oui', 'Non'], 1, 0, 2, 0]),
    c(402, 0, [0, 'Oui']), c(101, 1, ['', 0, 0, 2]), c(401, 1, ['Parfait !']), c(355, 1, ['console.log("banc")']), c(0, 1, []),
    c(402, 0, [1, 'Non']), c(101, 1, ['', 0, 0, 2]), c(401, 1, ['Dommage.']), c(0, 1, []),
    c(404, 0, []),
    c(111, 0, [0, 5, 0]), c(101, 1, ['', 0, 0, 2]), c(401, 1, ['L\'interrupteur 5 est allumé.']), c(0, 1, []), c(412, 0, []),
    c(101, 0, ['', 0, 0, 2]), c(401, 0, ['un']), c(401, 0, ['deux']), c(401, 0, ['trois']), c(401, 0, ['quatre']), c(401, 0, ['cinq']),
    c(121, 0, [7, 7, 0]),
    c(0, 0, [])
];

(async function () {
    var srv = null, navigateur = null;
    var VRAIS = ['data/Map029.json', 'studio/historique.json'];
    var vrais = VRAIS.map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); });
    try {
        // planter l'événement
        var M = JSON.parse(lireT()), id = M.events.length;
        M.events.push({ id: id, name: 'Banc · Bancelin', note: '', pages: [{ conditions: { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 },
            directionFix: false, image: { characterIndex: 0, characterName: '', direction: 2, pattern: 0, tileId: 0 }, list: LISTE, moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false },
            moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true }], x: 3, y: 3 });
        var props = Object.keys(M).filter(function (k) { return k !== 'data' && k !== 'events'; }).map(function (k) { return JSON.stringify(k) + ':' + JSON.stringify(M[k]); }).join(',');
        fs.writeFileSync(F('data', 'Map029.json'), '{\n' + props + ',\n"data":' + JSON.stringify(M.data) + ',\n"events":[\n' + M.events.map(function (e) { return JSON.stringify(e); }).join(',\n') + '\n]\n}');
        var SRC = 'carte:29:' + id + ':1';

        srv = await copie.serveur();
        var R = function (m, ch, b) { return Copie.requete(srv.port, m, ch, b); };
        var D = require(copie.vrai('studio', 'dialogues.js'));

        titre('① le vrai jeu');
        var n = 0, ko = 0, ko2 = 0;
        function essai(list) {
            n++; var a = D.arbre(list);
            if (JSON.stringify(D.liste(a)) !== JSON.stringify(list)) ko++;
            if (list.some(function (x) { return x.code === 101 || x.code === 102; })) {
                var p = D.propre(JSON.parse(JSON.stringify(a)), '');
                if (JSON.stringify(D.squelette(p)) !== JSON.stringify(D.squelette(a)) || JSON.stringify(D.liste(p)) !== JSON.stringify(list)) ko2++;
            }
        }
        fs.readdirSync(copie.vrai('data')).filter(function (f) { return /^Map\d+\.json$/.test(f); }).forEach(function (f) { JSON.parse(fs.readFileSync(copie.vrai('data', f), 'utf8')).events.forEach(function (e) { if (e) e.pages.forEach(function (p) { essai(p.list); }); }); });
        JSON.parse(fs.readFileSync(copie.vrai('data', 'CommonEvents.json'), 'utf8')).forEach(function (x) { if (x) essai(x.list); });
        JSON.parse(fs.readFileSync(copie.vrai('data', 'Troops.json'), 'utf8')).forEach(function (t) { if (t) t.pages.forEach(function (p) { essai(p.list); }); });
        verifier(n > 5000 && ko === 0, n + ' pages relues en arbre puis réécrites à l\'identique (' + ko + ' différentes)');
        verifier(ko2 === 0, 'sans changement, chaque page qui parle passe le contrôle et se réécrit telle quelle (' + ko2 + ')');
        var L = (await R('GET', '/api/dialogues')).json, Lb = (await R('GET', '/api/dialogues?q=bancelin')).json;
        verifier(L.total > 1000 && L.liste.length === 600 && Lb.liste.some(function (x) { return x.source === SRC; }), L.total + ' pages qui parlent (600 envoyées à la fois), la plantée trouvée par « bancelin »');
        var Lm = (await R('GET', '/api/dialogues?q=' + encodeURIComponent('mathurin VILLE FORESTIERE'))).json.liste;
        verifier(Lm.some(function (x) { return x.source === 'carte:29:53:1'; }), 'chercher « mathurin VILLE FORESTIERE » (sans accent, dans le désordre) trouve Mathurin');
        var Pm = (await R('GET', '/api/dialogues/page?source=carte:29:53:1')).json;
        verifier(Pm.genere && /poser_les_habitants\.js$/.test(Pm.genere.outil) && Pm.genere.habitant === '29:53', 'Mathurin : sa page est écrite par l\'outil des habitants (' + (Pm.genere && Pm.genere.outil) + ')');

        titre('② l\'événement planté');
        var P = (await R('GET', '/api/dialogues/page?source=' + SRC)).json;
        var A = P.arbre, msgs = A.filter(function (x) { return x.code === 101; }), ch = A.find(function (x) { return x.code === 102; }), si = A.find(function (x) { return x.code === 111; });
        verifier(msgs.length === 2 && ch && ch.branches.length === 2 && si && si.branches.length === 1 && !P.genere, 'deux messages au premier niveau, un choix à deux branches, un « Si », pas d\'outil');
        verifier(ch.branches[0].corps.some(function (x) { return x.code === 355; }) && ch.branches[1].corps[0].code === 101, 'la branche « Oui » garde son script, « Non » commence par un message');
        verifier(msgs[0].constats.some(function (k) { return /répété/.test(k.quoi); }), 'le relecteur, dans la bulle : « le le »');
        verifier(P.essai === '/essayer?carte=29&x=3&y=4' && /relire\?source=carte:29:/.test(P.relire), 'essayer devant lui, et son script au relecteur');

        titre('③ poser');
        var avant = lireT();
        function arbreEdite() {
            var a = JSON.parse(JSON.stringify(P.arbre));
            var m0 = a[0], chx = a.find(function (x) { return x.code === 102; }), six = a.find(function (x) { return x.code === 111; });
            m0.suite[1].parameters[0] = 'Tu viens pour le marché ?';
            a.splice(1, 0, { code: 101, cmd: { code: 101, parameters: ['Actor1', 1, 0, 2] }, suite: [{ code: 401, parameters: ['Un message neuf.'] }], branches: [], fin: null });
            var cinq = a.findIndex(function (x) { return x.code === 101 && x.suite.length === 5; }); a.splice(cinq, 1);
            var d = six.branches[0].corps.shift();             // le message du « Si » part dans « Non »
            chx.branches[1].corps.unshift(d);
            chx.branches[1].marque.parameters[1] = 'Jamais';
            chx.branches.push({ marque: { code: 402, parameters: [2, 'Peut-être'] }, corps: [{ code: 101, cmd: { code: 101, parameters: ['', 0, 0, 2] }, suite: [{ code: 401, parameters: ['On verra.'] }], branches: [], fin: null }, { code: 0, cmd: { code: 0, parameters: [] }, suite: [], branches: [], fin: null }], nouveau: true });
            return a;
        }
        async function refus(corps, code, quoi) {
            var r = await R('POST', '/api/dialogues/poser', corps);
            verifier(r.code === code && lireT() === avant, 'refusé, rien d\'écrit : ' + quoi + ' (' + r.code + ' · ' + String(r.json && r.json.erreur || '').slice(0, 70) + ')');
        }
        var bon = { source: SRC, version: P.version, arbre: arbreEdite() };
        srv.S.panneau.C._editeurOuvert = true; await refus(bon, 409, 'RPG Maker ouvert'); srv.S.panneau.C._editeurOuvert = false;
        await refus(Object.assign({}, bon, { version: 'abc' }), 409, 'la page a changé depuis');
        var a1 = arbreEdite(); a1.find(function (x) { return x.code === 102; }).branches[0].corps.find(function (x) { return x.code === 355; }).cmd.parameters[0] = 'alert(1)';
        await refus(Object.assign({}, bon, { arbre: a1 }), 400, 'une commande (le script) touchée');
        var a2 = arbreEdite(); a2[0].suite = []; await refus(Object.assign({}, bon, { arbre: a2 }), 400, 'un message sans ligne');
        var a3 = arbreEdite(); a3.find(function (x) { return x.code === 102; }).branches[0].marque.parameters[1] = '  '; await refus(Object.assign({}, bon, { arbre: a3 }), 400, 'un choix sans texte');
        var a4 = arbreEdite(), c4 = a4.find(function (x) { return x.code === 102; }); for (var k = 0; k < 4; k++) c4.branches.push({ marque: { code: 402, parameters: [9, 'x' + k] }, corps: [{ code: 0, cmd: { code: 0, parameters: [] }, suite: [], branches: [], fin: null }], nouveau: true });
        await refus(Object.assign({}, bon, { arbre: a4 }), 400, 'sept choix');
        var a5 = arbreEdite(); a5[0].cmd.parameters[1] = 9; await refus(Object.assign({}, bon, { arbre: a5 }), 400, 'un visage n° 9');
        await refus(Object.assign({}, bon, { source: 'carte:29:999:1' }), 404, 'une source qui n\'existe pas');
        var w = await R('POST', '/api/dialogues/poser', Object.assign({ motif: 'banc' }, bon));
        var apres = lireT(), E = JSON.parse(apres).events[id].pages[0].list;
        var attendu = [
            c(101, 0, ['Actor1', 0, 0, 2]), c(401, 0, ['\\n<Bancelin>Bonjour, voyageur.']), c(401, 0, ['Tu viens pour le marché ?']),
            c(101, 0, ['Actor1', 1, 0, 2]), c(401, 0, ['Un message neuf.']),
            c(102, 0, [['Oui', 'Jamais', 'Peut-être'], 1, 0, 2, 0]),
            c(402, 0, [0, 'Oui']), c(101, 1, ['', 0, 0, 2]), c(401, 1, ['Parfait !']), c(355, 1, ['console.log("banc")']), c(0, 1, []),
            c(402, 0, [1, 'Jamais']), c(101, 1, ['', 0, 0, 2]), c(401, 1, ['L\'interrupteur 5 est allumé.']), c(101, 1, ['', 0, 0, 2]), c(401, 1, ['Dommage.']), c(0, 1, []),
            c(402, 0, [2, 'Peut-être']), c(101, 1, ['', 0, 0, 2]), c(401, 1, ['On verra.']), c(0, 1, []),
            c(404, 0, []),
            c(111, 0, [0, 5, 0]), c(0, 1, []), c(412, 0, []),
            c(121, 0, [7, 7, 0]),
            c(0, 0, [])
        ];
        verifier(w.code === 200 && w.json.ecrit && JSON.stringify(E) === JSON.stringify(attendu), 'posé : la liste attendue (indentations, trois choix renumérotés, le message déplacé, l\'ôté, le neuf)' + (JSON.stringify(E) === JSON.stringify(attendu) ? '' : ' · ' + JSON.stringify(E).slice(0, 300)));
        verifier(lignesChangees(avant, apres) === 1, 'une seule ligne de la carte change : celle de l\'événement');
        var cop = fs.existsSync(F('_sauvegardes', 'dialogues')) ? fs.readdirSync(F('_sauvegardes', 'dialogues')) : [];
        verifier(cop.length === 1 && w.json.lot, 'une copie avant (Sauvegardes du Studio\\dialogues), le lot ' + w.json.lot);
        var P2 = (await R('GET', '/api/dialogues/page?source=' + SRC)).json;
        var w2 = await R('POST', '/api/dialogues/poser', { source: SRC, version: P2.version, arbre: P2.arbre });
        verifier(w2.code === 200 && !w2.json.ecrit && lireT() === apres, 'reposé sans changement : rien d\'écrit');

        titre('④ annuler');
        var an = await R('POST', '/api/panneau/annuler', { lot: w.json.lot });
        verifier(an.code === 200 && lireT() === avant, 'annulé : la carte comme avant, à l\'octet près');

        titre('⑤ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var ctx = await navigateur.newContext({ viewport: { width: 1500, height: 950 } });
        var G = await ctx.newPage();
        var erreurs = []; G.on('pageerror', function (e) { erreurs.push(e.message); });
        await G.goto('http://127.0.0.1:' + srv.port + '/dialogues?source=' + encodeURIComponent(SRC));
        await G.waitForFunction(function () { return document.querySelectorAll('.bulle').length === 5 && document.querySelectorAll('.fourche').length === 2; }, null, { timeout: 30000 });
        verifier(true, 'cinq bulles, deux fourches (le choix, le « Si »)');
        var t0 = '.bulle textarea';
        await G.click(t0); await G.fill(t0, '\\n<Bancelin>Bonjour, \\C[2]voyageur\\C[0].\nTu viens pour le marché ?');
        await G.waitForFunction(function () { return !document.getElementById('barre').classList.contains('cachee'); }, null, { timeout: 10000 });
        var px = await G.evaluate(function () { var g = document.getElementById('apercu').getContext('2d'), d = g.getImageData(180, 30, 500, 60).data, n = 0; for (var i = 0; i < d.length; i += 4) if (d[i] > 150 || d[i + 1] > 150) n++; return n; });
        verifier(px > 200, 'écrire : la barre « Poser » paraît, l\'aperçu dessine le texte (' + px + ' points clairs) et le nom');
        await G.reload();
        await G.waitForFunction(function () { var t = document.querySelector('.bulle textarea'); return t && /C\[2\]voyageur/.test(t.value); }, null, { timeout: 30000 });
        verifier(true, 'rechargée : le brouillon est repris');
        // glisser la bulle du « Si » au début de la branche « Non »
        var src = G.locator('.fourche').nth(1).locator('.bulle .poignee').first();
        var dst = G.locator('.fourche').first().locator('.branche').nth(1).locator('.zone').first();
        await src.dragTo(dst);
        await G.waitForFunction(function () { var b = document.querySelectorAll('.fourche')[0].querySelectorAll('.branche')[1]; return b && /interrupteur 5/.test(b.querySelector('textarea').value); }, null, { timeout: 10000 });
        verifier(true, 'glisser : la bulle du « Si » est au début de la branche « Non »');
        await G.click('[data-plus-choix]');
        await G.fill('input[data-choix="2"]', 'Peut-être');
        await G.click('#btnPoser');
        await G.waitForFunction(function () { return document.getElementById('barre').classList.contains('cachee') && document.getElementById('btnAnnuler').style.display !== 'none'; }, null, { timeout: 15000 });
        var E2 = JSON.parse(lireT()).events[id].pages[0].list;
        var c102 = E2.find(function (x) { return x.code === 102; });
        verifier(JSON.stringify(c102.parameters[0]) === JSON.stringify(['Oui', 'Non', 'Peut-être']) && E2.some(function (x) { return x.code === 401 && /C\[2\]voyageur/.test(x.parameters[0]); }) && E2.filter(function (x) { return x.code === 402; }).length === 3,
            'posé par la page : le texte, trois choix, le message déplacé');
        await G.click('#btnAnnuler');
        await G.waitForFunction(function () { return document.getElementById('btnAnnuler').style.display === 'none'; }, null, { timeout: 15000 });
        verifier(lireT() === avant, 'annulé par la page : la carte comme avant');
        await G.goto('http://127.0.0.1:' + srv.port + '/dialogues?source=carte:29:53:1');
        await G.waitForSelector('#genere', { timeout: 30000 });
        verifier(await G.evaluate(function () { var a = document.querySelector('#genere a'); return a && a.getAttribute('href') === '/habitants?cle=29:53'; }), 'Mathurin : l\'avertissement, et le lien vers sa fiche des habitants');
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
