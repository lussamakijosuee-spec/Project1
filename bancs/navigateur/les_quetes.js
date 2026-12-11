/*
 * LES QUÊTES (Studio → 📜), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils : les quêtes — chacune rassemblée
 * depuis les commandes « QUEST … » des événements, comme le journal la
 * montrera, ce qui coche chaque objectif, où elle finit, ce qui ne va pas ; et
 * l'essayer au moment de la recevoir ou juste avant de la finir.
 * Sur une copie (data/Map029.json copiée), trois quêtes plantées dans la Ville :
 *
 *   ① le vrai jeu : lu sans erreur ; la chasse aux « Chauve-souris » (l'ennemi
 *     s'appelle Murmure depuis le rework) et les cartes 52 et 55 des Sept Noms
 *     sont vues ; aucune quête « banc » avant
 *   ② les quêtes plantées : « bancq » donnée par une page, finie par sa page 2
 *     (interrupteur local A), une chasse aux Murmures sur l'objectif 1 — aucune
 *     alerte ; « bancmal » (auto) coche l'objectif 3 sur 2, chasse un ennemi
 *     qui n'existe pas (deux fois : un seul signe), visite la carte 999, son
 *     objectif 2 n'est coché par rien ; « bancjamais » cochée, jamais donnée
 *   ③ la quête et ses moments : où elle se donne et finit ; « la recevoir »
 *     juste sous l'événement, tourné vers lui ; « juste avant de la finir » :
 *     ses commandes (donnée, chaque objectif coché) et l'interrupteur local A ;
 *     trois refus
 *   ④ les contre-épreuves : « bancmal » corrigée, plus aucune alerte ; la carte
 *     remise, plus aucune quête du banc
 *   ⑤ la page : la liste et le filtre « avec un signe », le journal de « bancq »,
 *     les signes de « bancmal » ; « 🧪 Juste avant de la finir » ouvre Essayer, le
 *     vrai jeu se lance : la quête est dans le journal, ses deux objectifs
 *     cochés, la page 2 de l'événement est là ; lancée, elle finit la quête ;
 *     data/ inchangé
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/les_quetes.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_quetes', ouvrir: ['studio', 'data'], copier: ['data/Map029.json'], sauf: ['studio/historique.json', 'studio/departs.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function hacheDossier(d) { var h = crypto.createHash('sha1'); fs.readdirSync(d).sort().forEach(function (n) { var f = path.join(d, n); if (fs.statSync(f).isFile()) h.update(n).update(fs.readFileSync(f)); }); return h.digest('hex'); }

function page(soi, list) {
    var c = { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: !!soi, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 };
    return { conditions: c, directionFix: false, image: { characterIndex: 0, characterName: '', direction: 2, pattern: 0, tileId: 0 }, list: list.concat([{ code: 0, indent: 0, parameters: [] }]),
        moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: 1, stepAnime: false, through: false, trigger: 0, walkAnime: true };
}
function Q(t) { return { code: 356, indent: 0, parameters: ['QUEST ' + t] }; }
function soiA() { return { code: 123, indent: 0, parameters: ['A', 0] }; }

(async function () {
    var srv = null, navigateur = null;
    var vrai = hache(copie.vrai('data', 'Map029.json'));
    var carte0 = fs.readFileSync(F('data', 'Map029.json'), 'utf8');
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        function quete(id) { return R('GET', '/api/quetes/quete?id=' + encodeURIComponent(id)).then(function (r) { return r.json; }); }
        function cles(q) { return q.signes.filter(function (s) { return s.alerte; }).map(function (s) { return s.cle; }); }

        titre('① le vrai jeu');
        var R0 = (await R('GET', '/api/quetes')).json;
        verifier(R0.total.duJeu >= 8 && R0.quetes.every(function (q) { return !/^banc/.test(q.id); }), R0.total.duJeu + ' quêtes du jeu, ' + R0.total.alertes + ' avec un signe ; aucune « banc » avant');
        var ch = await quete('chauves'), noms = await quete('noms');
        verifier(ch.signes.some(function (s) { return s.cle === 'ennemiInconnu' && /Chauve-souris/.test(s.texte); }), '« Ce qui vole dans la Caverne » : sa chasse aux « Chauve-souris » ne compte rien (l\'ennemi s\'appelle Murmure)');
        verifier(noms.signes.filter(function (s) { return s.cle === 'carteInconnue'; }).length === 2, '« Les Sept Noms » : les cartes 52 et 55, qui n\'existent plus');

        titre('② les quêtes plantées');
        var m = JSON.parse(carte0);
        function ev(nom, x, y, pages) { var id = m.events.length; m.events.push({ id: id, name: nom, note: '', pages: pages, x: x, y: y }); return id; }
        var eQ = ev('Banc · Quête', 2, 2, [
            page(false, [Q('add side bancq "Le banc" "Une quête plantée par le banc."'), Q('de bancq "Le banc" "Ville"'), Q('obj bancq "Abattre des Murmures (%1 / %2)"'), Q('obj bancq "Revenir au banc"'),
                Q('prix bancq "100 or"'), Q('chasse bancq 1 2 "Murmure"'), Q('track bancq'), soiA()]),
            page(true, [Q('done bancq')])]);
        var mal = [Q('add side bancmal "Le banc mal fait"'), Q('obj bancmal "Un"'), Q('obj bancmal "Deux"'), Q('auto bancmal'), Q('step bancmal 3'),
            Q('chasse bancmal 1 1 "Bête du Banc Inconnue"'), Q('chasse bancmal 1 1 "Bête du Banc Inconnue"'), Q('visite bancmal 1 999')];
        var eM = ev('Banc · Mal', 3, 2, [page(false, mal)]);
        ev('Banc · Jamais', 4, 2, [page(false, [Q('step bancjamais 1')])]);
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));
        var R1 = (await R('GET', '/api/quetes')).json;
        var qq = await quete('bancq'), qm = await quete('bancmal'), qj = await quete('bancjamais');
        verifier(qq.titre === 'Le banc' && qq.type === 'side' && qq.de === 'Le banc' && qq.objs.length === 2 && qq.prix.join() === '100 or' && cles(qq).length === 0,
            '« bancq » : Le banc, secondaire, de « Le banc », 2 objectifs, 100 or, aucune alerte');
        verifier(qq.objs[0].compteur && qq.objs[0].compteur.sorte === 'chasse' && qq.objs[0].compteur.cible === 2 && qq.donnee[0].ev === eQ && qq.finie[0].ev === eQ && qq.finie[0].soi === 'A',
            'son objectif 1 compté (chasse, 2 Murmures), donnée et finie par l\'événement ' + eQ + ' (page 2, interrupteur local A)');
        var km = cles(qm);
        verifier(km.indexOf('horsObjectifs') >= 0 && km.indexOf('ennemiInconnu') >= 0 && km.indexOf('carteInconnue') >= 0 && km.indexOf('objectifSeul') >= 0,
            '« bancmal » : objectif 3 sur 2, ennemi inconnu, carte 999, objectif 2 coché par rien (« auto ») — ' + km.join(', '));
        verifier(qm.signes.filter(function (s) { return s.cle === 'ennemiInconnu'; }).length === 1, 'la même chasse écrite deux fois : un seul signe');
        verifier(cles(qj).join() === 'jamaisDonnee' && !qj.donnee.length, '« bancjamais » : cochée, jamais donnée');
        verifier(R1.total.alertes === R0.total.alertes + 2, 'deux quêtes de plus avec un signe (' + R0.total.alertes + ' → ' + R1.total.alertes + ')');

        titre('③ la quête et ses moments');
        var mr = (await R('GET', '/api/quetes/moment?id=bancq&quand=recue')).json;
        verifier(mr.carte === 29 && mr.x === 2 && mr.y === 3 && mr.direction === 8 && !mr.commandes.length && !mr.soi.length, 'la recevoir : carte 29, juste sous l\'événement (2, 3), tourné vers lui, rien d\'autre');
        var mf = (await R('GET', '/api/quetes/moment?id=bancq&quand=finir')).json;
        verifier(/^QUEST add side bancq/.test(mf.commandes[0]) && mf.commandes.some(function (c) { return /chasse bancq 1 2/.test(c); }) && mf.commandes.slice(-2).join('|') === 'QUEST step bancq 1|QUEST step bancq 2' && mf.soi.join() === '29,' + eQ + ',A',
            'juste avant de la finir : ' + mf.commandes.length + ' commandes (donnée, puis chaque objectif coché) et l\'interrupteur local A');
        var refus = [await R('GET', '/api/quetes/moment?id=pasdequete&quand=recue'), await R('GET', '/api/quetes/moment?id=bancq&quand=hier'), await R('GET', '/api/quetes/moment?id=bancjamais&quand=finir')];
        verifier(refus.map(function (r) { return r.code; }).join() === '404,400,404', 'refusés : une quête inconnue, un moment inconnu, finir une quête qui ne finit nulle part');

        titre('④ les contre-épreuves');
        m.events[eM].pages[0].list = [Q('add side bancmal "Le banc mal fait"'), Q('obj bancmal "Un"'), Q('obj bancmal "Deux"'), Q('auto bancmal'), Q('step bancmal 2'),
            Q('chasse bancmal 1 1 "Murmure"'), Q('visite bancmal 1 29'), { code: 0, indent: 0, parameters: [] }];
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));
        verifier(cles(await quete('bancmal')).length === 0, '« bancmal » corrigée (l\'objectif 2, les Murmures, la carte 29) : plus aucune alerte');
        fs.writeFileSync(F('data', 'Map029.json'), carte0);
        var R2 = (await R('GET', '/api/quetes')).json;
        verifier(R2.quetes.every(function (q) { return !/^banc/.test(q.id); }) && R2.total.quetes === R0.total.quetes && R2.total.alertes === R0.total.alertes, 'la carte remise : plus aucune quête du banc, ' + R2.total.quetes + ' comme avant');
        m.events[eM].pages[0].list = mal.concat([{ code: 0, indent: 0, parameters: [] }]);
        fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(m));

        titre('⑤ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var P = await navigateur.newPage({ viewport: { width: 1500, height: 900 } });
        var erreurs = []; P.on('pageerror', function (e) { erreurs.push(e.message); }); P.on('console', function (m) { if (/Essayer/.test(m.text())) console.log('    [console] ' + m.text()); });
        await P.goto('http://127.0.0.1:' + srv.port + '/quetes?id=bancmal');
        await P.waitForFunction(function () { return document.querySelector('#signes .signe') && document.querySelector('.q[data-id="bancq"]'); }, null, { timeout: 30000 });
        var vu = await P.evaluate(function () { return { signes: [].map.call(document.querySelectorAll('#signes .signe.alerte'), function (s) { return s.dataset.cle; }), info: document.getElementById('infos').textContent, choisi: !!document.querySelector('.q.choisi[data-id="bancmal"]') }; });
        verifier(vu.choisi && vu.signes.indexOf('horsObjectifs') >= 0 && vu.signes.indexOf('ennemiInconnu') >= 0 && /avec un signe/.test(vu.info), 'la page : « bancmal » choisie, ses signes rouges (' + vu.signes.join(', ') + ')');
        await P.check('#fSignes');
        var filtre = await P.evaluate(function () { return { q: !!document.querySelector('.q[data-id="bancq"]'), m: !!document.querySelector('.q[data-id="bancmal"]') }; });
        verifier(!filtre.q && filtre.m, '« avec un signe » : « bancmal » reste, « bancq » part');
        await P.uncheck('#fSignes');
        await P.click('.q[data-id="bancq"]');
        await P.waitForFunction(function () { var j = document.getElementById('journal'); return j && /Le banc/.test(j.textContent) && document.getElementById('essaiFinir'); }, null, { timeout: 15000 });
        var j = await P.evaluate(function () { return { t: document.getElementById('journal').textContent, href: document.getElementById('essaiFinir').getAttribute('href') }; });
        verifier(/Quête secondaire/.test(j.t) && /Abattre des Murmures \(0 \/ 2\)/.test(j.t) && /ennemis tués : 2 · Murmure/.test(j.t) && /100 or/.test(j.t), 'le journal de « bancq » : secondaire, « Abattre des Murmures (0 / 2) » compté, 100 or');
        var dataAvant = hacheDossier(F('data'));
        await P.goto('http://127.0.0.1:' + srv.port + j.href);
        await P.waitForFunction(function () { var e = document.getElementById('momentChoisi'); return e && /commande\(s\) de quête/.test(e.textContent) && /interrupteur local A/.test(e.textContent) && document.getElementById('carte').value === '29'; }, null, { timeout: 30000 });
        var es = await P.evaluate(function () { return { x: S.$('x').value, y: S.$('y').value, dir: S.$('direction').value, nom: S.$('nomDepart').value, d: lireDepart() }; });
        verifier(es.x === '2' && es.y === '3' && es.dir === '8' && /juste avant de la finir/.test(es.nom) && es.d.commandes.length === mf.commandes.length, 'Essayer : carte 29 (2, 3), tourné vers le haut, ' + es.d.commandes.length + ' commandes de quête, l\'interrupteur local A');
        await P.click('#btnLancer');
        await P.waitForFunction(function () { return window._essaiPret && window._essaiPret.carte === 29; }, null, { timeout: 150000 });
        var J = await P.evaluate(function (id) {
            var W = Essai.W, s = W.$gameSystem;
            return { statut: s.questStatus('bancq'), o1: s.questObjDone('bancq', 1), o2: s.questObjDone('bancq', 2), page: W.$gameMap.event(id).findProperPageIndex(), x: W.$gamePlayer.x, y: W.$gamePlayer.y };
        }, eQ);
        verifier(J.statut === 'active' && J.o1 && J.o2 && J.page === 1 && J.x === 2 && J.y === 3, 'le vrai jeu : la quête est dans le journal, ses deux objectifs cochés, la page 2 de l\'événement est là — ' + JSON.stringify(J));
        await P.evaluate(function (id) { Essai.W.$gameMap.event(id).start(); }, eQ);
        await P.waitForFunction(function () { return Essai.W.$gameSystem.questStatus('bancq') === 'done'; }, null, { timeout: 30000 });
        verifier(true, 'lancée, la page 2 finit la quête (« done »)');
        verifier(hacheDossier(F('data')) === dataAvant, 'rien n\'est écrit : data/ inchangé');
        verifier(erreurs.length === 0, 'aucune erreur dans les pages' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('data', 'Map029.json')) === vrai, 'le vrai projet : la carte 29 intacte');
        copie.nettoyer();
        T.fin();
    }
})();
