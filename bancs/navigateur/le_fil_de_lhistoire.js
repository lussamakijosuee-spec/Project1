/*
 * LE FIL DE L'HISTOIRE (Studio → 🧵), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : le fil de l'histoire — les
 * interrupteurs que les événements allument et attendent, dans l'ordre ; qui
 * pose quoi, ce qu'il faut d'abord, les trous ; l'essayer à ce moment-là.
 * Sur une copie (data/Map029.json et System.json copiés), sept événements
 * plantés dans la Ville, sur des interrupteurs libres (991-997) :
 *
 *   ① le vrai jeu : lu sans erreur, les interrupteurs plantés n'y sont pas
 *   ② la chaîne plantée : A (991, posé par un événement sans condition) →
 *     B (992, posé par une page qui attend A) → la page qui attend B ; B est
 *     une étape après A ; C (993) attendu, jamais posé ; D ⇄ E (994, 995)
 *     une boucle ; F (996) allumé dans un « Si B » : B → F ; G (997) allumé
 *     hors de tout « Si » à côté : pas de lien vers lui
 *   ③ un nœud : B — qui le pose, qui l'attend, il faut d'abord A ; juste avant
 *     (A, devant la page qui pose B), juste après (A et B, devant celle qui
 *     l'attend) ; C sans poseur ; trois refus
 *   ④ la contre-épreuve : la carte remise, rien de planté ne reste (ni dans le
 *     fil, ni dans les trous)
 *   ⑤ la page : le graphe (A et B dessinés, A à gauche de B), le détail de B,
 *     « il faut d'abord » A, les trous (C, la boucle), chercher « 993 » ;
 *     « 🧪 Juste après » ouvre Essayer avec A et B déjà posés, sur la carte 29
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_fil_de_lhistoire.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_fil', ouvrir: ['studio', 'data'], copier: ['data/Map029.json', 'data/System.json'], sauf: ['studio/historique.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
var A = 991, B = 992, C = 993, D = 994, E = 995, FF = 996, G = 997;

function page(cond, list, x) {
    var c = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
    if (cond) { c.switch1Id = cond; c.switch1Valid = true; }
    return { conditions: c, directionFix: false, image: { characterIndex: 0, characterName: '', direction: 2, pattern: 0, tileId: 0 }, list: list.concat([{ code: 0, indent: 0, parameters: [] }]),
        moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true };
}
function dire(t) { return [{ code: 101, indent: 0, parameters: ['', 0, 0, 2] }, { code: 401, indent: 0, parameters: [t] }]; }
function allumer(n, indent) { return { code: 121, indent: indent || 0, parameters: [n, n, 0] }; }

(async function () {
    var srv = null, navigateur = null;
    var vrais = [hache(copie.vrai('data', 'Map029.json')), hache(copie.vrai('data', 'System.json'))];
    var carte0 = fs.readFileSync(F('data', 'Map029.json'), 'utf8'), sys0 = fs.readFileSync(F('data', 'System.json'), 'utf8');
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };

        titre('① le vrai jeu');
        var G0 = (await R('GET', '/api/fil')).json;
        var tous0 = G0.noeuds.concat(G0.trous.jamaisPose, G0.trous.jamaisAttendu).map(function (n) { return n.id; });
        verifier(G0.total.pages > 1000 && G0.noeuds.length > 5 && G0.aretes.length > 0, G0.total.pages + ' pages lues, ' + G0.noeuds.length + ' interrupteurs dans le fil, ' + G0.aretes.length + ' liens');
        verifier([A, B, C, D, E, FF, G].every(function (n) { return tous0.indexOf('s' + n) < 0; }), 'les interrupteurs 991-997 : servis nulle part avant le banc');

        titre('② la chaîne plantée');
        var sys = JSON.parse(sys0); ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach(function (l, i) { sys.switches[A + i] = 'Banc · ' + l; });
        fs.writeFileSync(F('data', 'System.json'), JSON.stringify(sys));
        var m = JSON.parse(carte0), n0 = m.events.length;
        function ev(nom, x, y, pages) { var id = m.events.length; m.events.push({ id: id, name: nom, note: '', pages: pages, x: x, y: y }); return id; }
        var eA = ev('Banc A', 2, 2, [page(0, dire('Le banc commence.').concat([allumer(A)]))]);
        var eB = ev('Banc B', 3, 2, [page(A, dire('A est là, je pose B.').concat([allumer(B)]))]);
        var eFin = ev('Banc fin', 4, 2, [page(B, dire('Tout est prêt.'))]);
        ev('Banc C', 5, 2, [page(C, dire('Personne ne m\'allume.'))]);
        ev('Banc D', 6, 2, [page(D, [allumer(E)])]);
        ev('Banc E', 7, 2, [page(E, [allumer(D)])]);
        ev('Banc F', 8, 2, [page(0, [{ code: 111, indent: 0, parameters: [0, B, 0] }, allumer(FF, 1), { code: 0, indent: 1, parameters: [] }, { code: 412, indent: 0, parameters: [] }, allumer(G)])]);
        ev('Banc lit F et G', 9, 2, [page(FF, dire('F.')), page(G, dire('G.'))]);
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));
        var G1 = (await R('GET', '/api/fil')).json;
        function noeud(g, n) { return g.noeuds.filter(function (x) { return x.id === 's' + n; })[0]; }
        function lien(g, a, b) { return g.aretes.some(function (x) { return x.de === 's' + a && x.vers === 's' + b; }); }
        var nA = noeud(G1, A), nB = noeud(G1, B);
        verifier(nA && nB && lien(G1, A, B) && nB.etape === nA.etape + 1 && nB.pose === 1 && nB.attendu === 1 && /Banc · B/.test(nB.nom), 'A → B : B une étape après A (' + (nA && nA.etape) + ' → ' + (nB && nB.etape) + '), posé une fois, attendu une fois');
        verifier(G1.trous.jamaisPose.some(function (x) { return x.id === 's' + C && x.attendu === 1; }), 'C : attendu, jamais posé');
        verifier(G1.trous.boucles.some(function (x) { return x.id === 's' + D || x.id === 's' + E; }) && lien(G1, D, E) && lien(G1, E, D), 'D ⇄ E : une boucle');
        verifier(lien(G1, B, FF) && !G1.aretes.some(function (x) { return x.vers === 's' + G; }), 'F allumé dans un « Si B » : B → F ; G allumé hors du « Si » : aucun lien vers lui');

        titre('③ un nœud');
        var dB = (await R('GET', '/api/fil/noeud?id=s' + B)).json;
        verifier(dB.poseurs.length === 1 && dB.poseurs[0].ev === eB && dB.poseurs[0].carte === 29 && dB.attend.length === 1 && dB.attend[0].ev === eFin && dB.attend[0].texte === 'Tout est prêt.', 'B : posé par l\'événement ' + eB + ' de la carte 29, attendu par ' + eFin + ' (« Tout est prêt. »)');
        verifier(dB.avant.map(function (a) { return a.id; }).join() === 's' + A, 'il faut d\'abord : A, seulement');
        var av = dB.avantMoment, ap = dB.moment;
        verifier(Object.keys(av.interrupteurs).join() === String(A) && av.carte === 29 && av.x === 3 && av.y === 2, 'juste avant : A allumé, devant la page qui pose B (29 : 3, 2)');
        verifier(Object.keys(ap.interrupteurs).sort().join() === [A, B].join() && ap.carte === 29 && ap.x === 4 && ap.y === 2, 'juste après : A et B allumés, devant la page qui attend B (29 : 4, 2)');
        var dC = (await R('GET', '/api/fil/noeud?id=s' + C)).json;
        verifier(dC.poseurs.length === 0 && dC.attend.length === 1 && dC.avant.length === 0, 'C : aucun poseur, une page l\'attend');
        var refus = [await R('GET', '/api/fil/noeud?id=n27'), await R('GET', '/api/fil/noeud?id=s99999'), await R('GET', '/api/fil/noeud?id=v99999>=1')];
        verifier(refus.map(function (r) { return r.code; }).join() === '400,404,404', 'refusés : un nom qui n\'en est pas un, un interrupteur, une variable qui n\'existent pas');

        titre('④ la contre-épreuve');
        fs.writeFileSync(F('data', 'Map029.json'), carte0);
        var G2 = (await R('GET', '/api/fil')).json;
        var tous2 = G2.noeuds.concat(G2.trous.jamaisPose, G2.trous.jamaisAttendu, G2.trous.boucles).map(function (n) { return n.id; });
        verifier([A, B, C, D, E, FF, G].every(function (n) { return tous2.indexOf('s' + n) < 0; }) && G2.aretes.length === G0.aretes.length, 'la carte remise : rien de planté ne reste, ' + G2.aretes.length + ' liens comme avant');
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));

        titre('⑤ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1500, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); });
        await P.goto('http://127.0.0.1:' + srv.port + '/fil?id=s' + B);
        await P.waitForFunction(function (b) { var d = document.getElementById('detail'); return d && /Il faut d'abord/.test(d.textContent) && document.querySelector('g.n[data-id="s' + b + '"]'); }, B, { timeout: 30000 });
        var vu = await P.evaluate(function (o) {
            function pos(id) { var g = document.querySelector('g.n[data-id="' + id + '"]'); return g ? g.getBoundingClientRect().left : null; }
            var d = document.getElementById('detail').textContent;
            return { xa: pos('s' + o.A), xb: pos('s' + o.B), choisi: !!document.querySelector('g.n.choisi[data-id="s' + o.B + '"]'), avant: !!document.querySelector('g.n.avant[data-id="s' + o.A + '"]'),
                d: d, apres: document.getElementById('essaiApres').getAttribute('href'), info: document.getElementById('infos').textContent };
        }, { A: A, B: B });
        verifier(vu.xa !== null && vu.xb !== null && vu.xa < vu.xb && vu.choisi && vu.avant, 'le graphe : A et B dessinés, A à gauche de B, B choisi, A surligné comme ce qui vient avant');
        verifier(/Banc · B/.test(vu.d) && /Il faut d'abord \(1\)/.test(vu.d) && /Banc · A/.test(vu.d) && /Tout est prêt/.test(vu.d) && /Qui le pose \(1\)/.test(vu.d), 'le détail de B : il faut d\'abord A, qui le pose, « Tout est prêt. »');
        await P.click('#onglets button[data-vue="trous"]');
        var tr = await P.evaluate(function (o) { return { c: !!document.querySelector('#jamaisPose .trou[data-id="s' + o.C + '"]'), b: document.getElementById('boucles').textContent }; }, { C: C });
        verifier(tr.c && /Banc · [DE]/.test(tr.b), 'les trous : C attendu jamais posé, la boucle D ⇄ E');
        await P.fill('#cherche', '993'); await P.press('#cherche', 'Enter');
        await P.waitForFunction(function () { return /Banc · C/.test(document.querySelector('#detail h2') ? document.querySelector('#detail h2').textContent : ''); }, null, { timeout: 15000 });
        verifier(/Aucun événement ne l'allume/.test(await P.textContent('#detail')), 'chercher « 993 » : C, « aucun événement ne l\'allume »');
        verifier(/carte=29&x=4&y=2/.test(vu.apres) && new RegExp('sw=(' + A + ',' + B + '|' + B + ',' + A + ')').test(vu.apres), '« 🧪 Juste après » : ' + vu.apres);
        await P.goto('http://127.0.0.1:' + srv.port + vu.apres);
        await P.waitForFunction(function () { var e = document.getElementById('momentChoisi'); return e && /Banc · B/.test(e.textContent) && document.getElementById('carte').value === '29'; }, null, { timeout: 30000 });
        var es = await P.evaluate(function () { return { m: document.getElementById('momentChoisi').textContent, x: document.getElementById('x').value, y: document.getElementById('y').value, coches: [].filter.call(document.querySelectorAll('#momentChoisi input[type=checkbox]'), function (c) { return c.checked; }).length }; });
        verifier(/Banc · A/.test(es.m) && /Banc · B/.test(es.m) && es.coches === 2 && es.x === '4' && es.y === '2', 'Essayer s\'ouvre sur la carte 29 (4, 2), A et B déjà allumés');
        verifier(erreurs.length === 0, 'aucune erreur dans les pages' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('data', 'Map029.json')) === vrais[0] && hache(copie.vrai('data', 'System.json')) === vrais[1], 'le vrai projet : la carte 29 et System.json intacts');
        copie.nettoyer();
        T.fin();
    }
})();
