/*
 * LE MAGNÉTOSCOPE (Studio → 📼), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-11, dans l'ordre des outils (en dernier, en version limitée :
 * cartes et dialogues). Sur une copie (Map029 copiée ; studio/ à elle) :
 *
 *   ① enregistrer : un départ dans la Ville (devant Mathurin), la page joue le
 *     vrai jeu ; Entrée (lui parler), puis marcher au clavier ; arrêté et gardé
 *     — des touches, des repères, le joueur a bougé ; quatre refus
 *   ② rejouer sans rien changer : identique ; à ×4 aussi
 *   ③ un rocher planté sur le chemin : la partie diverge (la case), et « ce qui
 *     a changé » nomme la carte 29 ; la contre-épreuve : un rocher loin du
 *     chemin, identique
 *   ④ une image introuvable montrée en marchant sur une case du chemin : le jeu
 *     plante, le message est dit
 *   ⑤ ranger un enregistrement dans l'archive
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_magnetoscope.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_magneto', ouvrir: ['studio', 'data'], copier: ['data/Map029.json'], sauf: ['studio/historique.json', 'studio/departs.json', 'studio/enregistrements'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
var ORIGINE = fs.readFileSync(F('data', 'Map029.json'), 'utf8');
function planter(evs) {
    var M = JSON.parse(ORIGINE);
    evs.forEach(function (e) {
        var id = M.events.length;
        M.events.push({ id: id, name: e.nom, note: '', pages: [{ conditions: { actorId: 1, actorValid: false, itemId: 1, itemValid: false, selfSwitchCh: 'A', selfSwitchValid: false, switch1Id: 1, switch1Valid: false, switch2Id: 1, switch2Valid: false, variableId: 1, variableValid: false, variableValue: 0 },
            directionFix: false, image: { characterIndex: 0, characterName: e.image || '', direction: 2, pattern: 0, tileId: 0 }, list: (e.list || []).concat([{ code: 0, indent: 0, parameters: [] }]),
            moveFrequency: 3, moveRoute: { list: [{ code: 0, parameters: [] }], repeat: true, skippable: false, wait: false }, moveSpeed: 3, moveType: 0, priorityType: e.priorite === undefined ? 1 : e.priorite,
            stepAnime: false, through: false, trigger: e.declencheur || 0, walkAnime: true }], x: e.x, y: e.y });
    });
    fs.writeFileSync(F('data', 'Map029.json'), JSON.stringify(M));
}
function remettre() { fs.writeFileSync(F('data', 'Map029.json'), ORIGINE); }

(async function () {
    var srv = null, navigateur = null;
    var VRAIS = ['data/Map029.json', 'studio/departs.json', 'studio/historique.json'];
    var vrais = VRAIS.map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); });
    var vraiDossier = fs.existsSync(copie.vrai('studio', 'enregistrements'));
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var d = await R('POST', '/api/essayer/departs', { depart: { nom: 'Banc · la Ville', carte: 29, x: 20, y: 10, direction: 8, equipe: [1], niveau: 10, or: 100, heure: 10 } });
        if (d.code !== 200) throw new Error('le départ : ' + d.texte);

        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var G = await navigateur.newPage({ viewport: { width: 1300, height: 900 } });
        var erreurs = []; G.on('pageerror', function (e) { erreurs.push(e.message); });
        await G.goto('http://127.0.0.1:' + srv.port + '/magnetoscope');
        await G.waitForFunction(function () { return document.querySelector('#depart option[value="Banc · la Ville"]'); }, null, { timeout: 30000 });

        titre('① enregistrer');
        await G.selectOption('#depart', 'Banc · la Ville');
        await G.fill('#nom', 'parler et marcher');
        await G.click('#btnEnregistrer');
        await G.waitForFunction(function () { return window.M && M.mode === 'enregistrement' && W.SceneManager._scene instanceof W.Scene_Map && M.pas > 60; }, null, { timeout: 120000 });
        await G.click('#jeu');
        var jeu = G.frameLocator('#jeu');
        async function attendrePas(n) { var p0 = await G.evaluate(function () { return M.pas; }); await G.waitForFunction(function (x) { return M.pas >= x; }, p0 + n, { timeout: 60000 }); }
        await G.keyboard.press('Enter');
        await attendrePas(40);
        var parle = await G.evaluate(function () { return W.$gameMessage.hasText() || W.$gameMessage.isChoice() || W.$gameMap.isEventRunning(); });
        for (var k = 0; k < 20; k++) { var occupe = await G.evaluate(function () { return W.$gameMessage.isBusy() || W.$gameMap.isEventRunning(); }); if (!occupe) break; await G.keyboard.press('Escape'); await attendrePas(25); }
        await G.keyboard.down('ArrowDown'); await attendrePas(70); await G.keyboard.up('ArrowDown');
        await G.keyboard.down('ArrowLeft'); await attendrePas(50); await G.keyboard.up('ArrowLeft');
        await G.keyboard.down('ArrowDown'); await attendrePas(40); await G.keyboard.up('ArrowDown');
        await attendrePas(45);
        await G.click('#btnArreter');
        await G.waitForSelector('.enr[data-nom="parler et marcher"]', { timeout: 20000 });
        var E = JSON.parse(fs.readFileSync(F('studio', 'enregistrements', 'parler et marcher.json'), 'utf8'));
        var cases = {}; E.reperes.forEach(function (r) { cases[r.x + ',' + r.y] = r; });
        var vues = Object.keys(cases);
        verifier(E.entrees.length >= 6 && E.reperes.length >= 10 && vues.length >= 3, 'gardé : ' + E.entrees.length + ' changements de touches, ' + E.reperes.length + ' repères, ' + vues.length + ' cases vues (' + vues.slice(0, 6).join(' ') + ')');
        verifier(true, (parle ? 'Entrée devant Mathurin : un événement a parlé' : 'Entrée devant le réverbère : personne n\'a parlé (Mathurin ailleurs à cette heure)') + ' — ' + (E.reperes.some(function (r) { return r.msg; }) ? 'un message est dans les repères' : 'aucun message dans les repères'));
        async function refus(o, code, quoi) { var r = await R('POST', '/api/magnetoscope/garder', o); verifier(r.code === code, 'refusé : ' + quoi + ' (' + r.code + ' · ' + String(r.json && r.json.erreur || '').slice(0, 60) + ')'); }
        var base = { entrees: E.entrees, reperes: E.reperes, fin: E.fin };
        await refus(Object.assign({}, base, { nom: '' }), 400, 'sans nom');
        await refus(Object.assign({}, base, { nom: 'parler et marcher' }), 409, 'le même nom');
        await refus(Object.assign({}, base, { nom: 'a/b' }), 400, 'un nom avec « / »');
        await refus(Object.assign({}, base, { nom: 'vide', fin: { pas: 0 } }), 400, 'rien de joué');

        async function rejouer(vitesse) {
            await G.evaluate(function () { var r = document.getElementById('rapport'); while (r.firstChild) r.removeChild(r.firstChild); });
            await G.selectOption('.enr[data-nom="parler et marcher"] select', String(vitesse || 1));
            await G.click('[data-rejouer="parler et marcher"]');
            await G.waitForSelector('#verdict', { timeout: 240000 });
            return G.evaluate(function () { var v = document.getElementById('verdict'); return { verdict: v.getAttribute('data-verdict'), texte: v.textContent, rapport: document.getElementById('rapport').textContent, div: M.divergence, crash: M.crash }; });
        }

        titre('② rejouer sans rien changer');
        var r1 = await rejouer(1);
        verifier(r1.verdict === 'identique', 'rejoué : ' + r1.texte.slice(0, 120) + (r1.div ? ' · ' + JSON.stringify(r1.div).slice(0, 300) : ''));
        verifier(/rien\./.test(r1.rapport), 'ce qui a changé depuis : rien');
        var r4 = await rejouer(4);
        verifier(r4.verdict === 'identique', 'à ×4 : ' + r4.texte.slice(0, 100) + (r4.div ? ' · ' + JSON.stringify(r4.div).slice(0, 300) : ''));

        titre('③ un rocher sur le chemin');
        var depart = E.reperes[0], loin = E.reperes.slice(4).find(function (r) { return Math.abs(r.x - depart.x) + Math.abs(r.y - depart.y) >= 2; }) || E.reperes[E.reperes.length - 1];
        planter([{ nom: 'Banc · Rocher', image: '!Other1', x: loin.x, y: loin.y }]);
        var r2 = await rejouer(2);
        verifier(r2.verdict === 'diverge' && r2.div && (r2.div.champs.indexOf('x') >= 0 || r2.div.champs.indexOf('y') >= 0), 'un rocher en (' + loin.x + ', ' + loin.y + ') : ' + r2.texte.slice(0, 120));
        verifier(/Carte 29/.test(r2.rapport) && /changé/.test(r2.rapport), 'ce qui a changé depuis : la carte 29');
        verifier(await G.evaluate(function () { return !!document.querySelector('#rapport a[href^="/cartes?carte=29"]'); }), 'un lien vers la case, sur la carte');
        planter([{ nom: 'Banc · Rocher loin', image: '!Other1', x: 1, y: 1 }]);
        var r3 = await rejouer(2);
        verifier(r3.verdict === 'identique', 'la contre-épreuve, un rocher loin du chemin : ' + r3.texte.slice(0, 80) + (r3.div ? ' · ' + JSON.stringify(r3.div).slice(0, 200) : ''));

        titre('④ une image introuvable');
        planter([{ nom: 'Banc · Piège', x: loin.x, y: loin.y, priorite: 0, declencheur: 1, list: [{ code: 231, indent: 0, parameters: [1, 'introuvable_banc', 0, 0, 0, 0, 100, 100, 255, 0] }] }]);
        var r5 = await rejouer(2);
        verifier(r5.verdict === 'plante' && /introuvable_banc/.test(r5.texte), 'le jeu plante : ' + r5.texte.slice(0, 140));
        var L = (await R('GET', '/api/magnetoscope')).json;
        verifier(L.length === 1 && L[0].rejeu && L[0].rejeu.verdict === 'plante', 'le dernier rejeu est gardé avec l\'enregistrement (« plante »)');
        remettre();

        titre('⑤ ranger');
        var ra = await R('POST', '/api/magnetoscope/retirer', { nom: 'parler et marcher' });
        verifier(ra.code === 200 && (await R('GET', '/api/magnetoscope')).json.length === 0 && fs.readdirSync(F('studio', 'enregistrements', '_archive')).length === 1, 'rangé dans studio/enregistrements/_archive');
        verifier(erreurs.length === 0, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(VRAIS.map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); }).join() === vrais.join() && fs.existsSync(copie.vrai('studio', 'enregistrements')) === vraiDossier, 'le vrai projet : ' + VRAIS.join(', ') + ', studio/enregistrements intacts');
        copie.nettoyer();
        T.fin();
    }
})();
