/*
 * L'ATELIER DES SÉQUENCES (Studio → 🎬), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-15 (après VERAS) : « OUI » — ses séquences Yanfly en blocs,
 * vérifiées, essayées dans le vrai combat, écrites une fiche à la fois.
 * Sur une copie (Skills.json copié ; studio/ à elle) :
 *
 *   ① le vrai jeu : chaque note de Skills et Items découpée puis recollée à
 *     l'identique, et réécrite à l'identique avec ses propres blocs ; les
 *     séquences comptées ; « Assaut Fulgurant » (45) : le coup qui part deux
 *     fois ; « Brisement de Concept » (87) : l'eval coupé au mauvais « : »
 *   ② une compétence plantée : un son introuvable, une animation qui n'existe
 *     pas, un geste inconnu, une commande inconnue, un eval qui ne se compile
 *     pas, un IF sans END, Immortel jamais retiré, la caméra jamais remise —
 *     chacun dit ; puis corrigée : plus rien de grave
 *   ③ écrire : seule sa ligne de Skills.json change, le texte autour des blocs
 *     gardé, une partie neuve ajoutée ; une copie, un lot ; sept refus qui
 *     n'écrivent rien
 *   ④ annuler : Skills.json comme avant, à l'octet près
 *   ⑤ la page : les cinq parties, une ligne changée au clic, une commande
 *     glissée de la palette, le brouillon repris au rechargement, enregistrer,
 *     annuler
 *   ⑥ le vrai combat : « Assaut Fulgurant » essayé — son coup part deux fois par
 *     cible ; avec une partie « Toute l'action » vide dans le brouillon, une
 *     fois (la contre-épreuve du ①) ; rien n'est écrit
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/latelier_des_sequences.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({ nom: 'banc_sequences', ouvrir: ['studio', 'data'], copier: ['data/Skills.json'], sauf: ['studio/historique.json'] });
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : 'absent'; }
function lireT() { return fs.readFileSync(F('data', 'Skills.json'), 'utf8'); }
function lignesChangees(a, b) { var x = a.split('\n'), y = b.split('\n'), n = 0; for (var i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) n++; return n; }

(async function () {
    var srv = null, navigateur = null;
    var VRAIS = ['data/Skills.json', 'data/Items.json', 'studio/historique.json'];
    var vrais = VRAIS.map(function (f) { return hache(copie.vrai.apply(null, f.split('/'))); });
    try {
        // ── planter une compétence à la fin de la copie ──
        var texteAvant = lireT(), eol = texteAvant.indexOf('\r\n') >= 0 ? '\r\n' : '\n', S0 = JSON.parse(texteAvant.replace(/^﻿/, ''));
        // « Assaut Fulgurant » (45) telle qu'elle était avant sa correction du 2026-12-15 (sans « Toute l'action ») : le cas qui frappe deux fois
        var corrige45 = /\n<whole action>\n<\/whole action>$/.test(S0[45].note);
        S0[45].note = S0[45].note.replace(/\n<whole action>\n<\/whole action>$/, '');
        var id = S0.length, base = JSON.parse(JSON.stringify(S0[1]));
        var NOTE = ['<Une balise: à garder>', '<setup action>', 'se: Nexistepas_du_banc', 'animation 99999: targets', 'motion danse: user', 'frobnicate: 3',
            'immortal: targets, true', 'camera focus: user, 20', 'eval: user.(', 'if user.hpRate() < 0.5', 'wait: 10', '</setup action>',
            '<finish action>', 'wait: 5', '</finish action>', 'Une dernière ligne de JOKO'].join('\n');
        base.id = id; base.name = 'Banc · La Séquence Plantée'; base.note = NOTE;
        S0.push(base);
        fs.writeFileSync(F('data', 'Skills.json'), '[' + eol + S0.map(function (x) { return JSON.stringify(x); }).join(',' + eol) + eol + ']');

        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var Q = require(path.join(copie.vrai('studio'), 'sequences.js'));

        titre('① le vrai jeu');
        var vraiS = JSON.parse(fs.readFileSync(copie.vrai('data', 'Skills.json'), 'utf8')), vraiI = JSON.parse(fs.readFileSync(copie.vrai('data', 'Items.json'), 'utf8'));
        var ko = 0, ko2 = 0, nb = 0;
        vraiS.concat(vraiI).forEach(function (s) {
            if (!s || !s.note) return;
            if (Q.recoller(Q.decouper(s.note)) !== s.note) ko++;
            if (Q.aDesSequences(s.note)) { nb++; if (Q.noteAvec(s.note, Q.blocsDe(s.note)) !== s.note) ko2++; }
        });
        verifier(ko === 0, 'chaque note des compétences et des objets, découpée puis recollée : à l\'identique (' + ko + ' différente)');
        verifier(ko2 === 0 && nb >= 100, nb + ' séquences réécrites avec leurs propres blocs : à l\'identique (' + ko2 + ')');
        var L = (await R('GET', '/api/sequences')).json;
        verifier(L.filter(function (f) { return f.sequence; }).length === nb + 1, 'la liste : ' + (nb + 1) + ' fiches avec une séquence (le jeu, et la plantée)');
        var A45 = (await R('GET', '/api/sequences/fiche?genre=competence&id=45')).json;
        verifier(A45.constats.some(function (c) { return c.grave && /deux fois/.test(c.texte) && c.type === 'target'; }), '« Assaut Fulgurant » (45), remise comme avant sa correction : jouée en entier, « Sur chaque cible » écrite et pas « Toute l\'action » — le coup part deux fois');
        verifier(corrige45 && [45, 56].every(function (k) { return !Q.verifier(Q.blocsDe(vraiS[k].note), vraiS[k]).length; }), 'dans le vrai jeu, 45 et 56 sont corrigées (une « Toute l\'action » vide) : plus rien à dire');
        var A87 = (await R('GET', '/api/sequences/fiche?genre=competence&id=87')).json;
        verifier(A87.constats.some(function (c) { return c.grave && /autre « : »/.test(c.texte); }), '« Brisement de Concept » (87) : l\'eval coupé au mauvais « : » est dit');
        var A1 = (await R('GET', '/api/sequences/fiche?genre=competence&id=1')).json;
        verifier(!A1.constats.length && !Object.keys(A1.blocs).length, 'l\'Attaque (1) : pas de séquence écrite, rien à dire');

        titre('② une compétence plantée');
        var P = (await R('GET', '/api/sequences/fiche?genre=competence&id=' + id)).json;
        function dit(re, grave) { return P.constats.some(function (c) { return re.test(c.texte) && (grave === undefined || c.grave === grave); }); }
        verifier(P.blocs.setup.length === 9 && P.blocs.finish.length === 1, 'ses deux parties lues (9 et 1 lignes)');
        verifier(dit(/Nexistepas_du_banc/, true), 'le son introuvable');
        verifier(dit(/animation n° 99999/, true), 'l\'animation qui n\'existe pas');
        verifier(dit(/« danse »/, false), 'le geste inconnu (danse)');
        verifier(dit(/frobnicate/, false), 'la commande que personne ne connaît');
        verifier(dit(/ne se compile pas/, true), 'l\'eval qui ne se compile pas');
        verifier(dit(/IF.*sans son « END »/, true), 'le IF sans END');
        verifier(dit(/immortal: targets, false/, true), 'Immortel posé, la Fin écrite ne le retire pas');
        verifier(dit(/jamais remise/, false), 'la caméra jamais remise');
        var juste = { setup: ['se: Attack1', 'animation 1: targets', 'motion swing: user', 'immortal: targets, true', 'camera focus: user, 20', 'eval: user.gainHp(0)', 'if user.hpRate() < 0.5', 'wait: 10', 'end'],
            finish: ['immortal: targets, false', 'reset camera: 20', 'reset zoom: 20', 'wait: 5'] };
        var V = (await R('POST', '/api/sequences/verifier', { genre: 'competence', id: id, blocs: juste })).json;
        verifier(V.constats.length === 0, 'corrigée : plus rien (' + V.constats.map(function (c) { return c.texte; }).join(' / ') + ')');
        verifier(/^<Une balise: à garder>\n<setup action>\nse: Attack1/.test(V.note) && /Une dernière ligne de JOKO$/.test(V.note), 'la note proposée garde ce qui entoure les blocs');

        titre('③ écrire');
        var avant = lireT(), h0 = hache(F('data', 'Skills.json'));
        var blocs = { setup: juste.setup, finish: juste.finish, follow: ['wait: 2'] };
        var W = await R('POST', '/api/sequences/ecrire', { genre: 'competence', id: id, avant: NOTE, blocs: blocs });
        var apres = lireT(), S1 = JSON.parse(apres.replace(/^﻿/, ''));
        verifier(W.code === 200 && W.json.ecrit && W.json.lot, 'écrite (lot ' + (W.json && W.json.lot) + ')');
        verifier(lignesChangees(avant, apres) === 1, 'une seule ligne de Skills.json change (' + lignesChangees(avant, apres) + ')');
        var n1 = S1[id].note;
        verifier(n1.indexOf('<Une balise: à garder>') === 0 && /Une dernière ligne de JOKO/.test(n1) && /<follow action>\nwait: 2\n<\/follow action>/.test(n1), 'la balise et la dernière ligne gardées, la partie « Après » ajoutée');
        var autre = JSON.parse(JSON.stringify(S1[id])); autre.note = NOTE; var orig = JSON.parse(JSON.stringify(S0[id]));
        verifier(JSON.stringify(autre) === JSON.stringify(orig), 'rien d\'autre de la fiche ne change');
        verifier(!!W.json.copie && fs.existsSync(W.json.copie), 'une copie de secours faite (Sauvegardes du Studio\\sequences)');
        var lot = W.json.lot, h1 = hache(F('data', 'Skills.json'));
        async function refus(corps, re, code, avantEcrire) {
            if (avantEcrire) avantEcrire();
            var r = await R('POST', '/api/sequences/ecrire', corps);
            srv.S.panneau.C._editeurOuvert = false;
            return r.code === code && re.test(r.json.erreur || '') && hache(F('data', 'Skills.json')) === h1;
        }
        verifier(await refus({ genre: 'competence', id: id, avant: n1, blocs: { setup: ['wait: 1'] } }, /RPG Maker est ouvert/, 409, function () { srv.S.panneau.C._editeurOuvert = true; }), 'refus : RPG Maker ouvert');
        verifier(await refus({ genre: 'competence', id: id, avant: NOTE, blocs: { setup: ['wait: 1'] } }, /a changé depuis/, 409), 'refus : la note a changé depuis');
        verifier(await refus({ genre: 'competence', id: id, avant: n1, blocs: { setup: ['wait: 1\nwait: 2'] } }, /retour à la ligne/, 400), 'refus : une ligne avec un retour à la ligne');
        verifier(await refus({ genre: 'competence', id: id, avant: n1, blocs: { setup: ['</setup action>'] } }, /balise de séquence/, 400), 'refus : une ligne qui est une balise');
        verifier(await refus({ genre: 'competence', id: id, avant: n1, blocs: { danse: ['wait: 1'] } }, /Partie inconnue/, 400), 'refus : une partie inconnue');
        verifier(await refus({ genre: 'competence', id: id, avant: n1, blocs: { setup: ['eval: (('] } }, /ne se compile pas/, 400), 'refus : du code qui ne se compile pas');
        verifier(await refus({ genre: 'competence', id: 99999, avant: '', blocs: {} }, /Pas de compétence/, 404), 'refus : une compétence qui n\'existe pas');

        titre('④ annuler');
        var U = await R('POST', '/api/panneau/annuler', { lot: lot });
        verifier(U.code === 200 && hache(F('data', 'Skills.json')) === h0, 'annulé : Skills.json comme avant, à l\'octet près');

        titre('⑤ la page');
        var pw = require('playwright');
        navigateur = await pw.chromium.launch();
        var ctx = await navigateur.newContext({ viewport: { width: 1500, height: 950 } });
        var erreurs = [], enCours = {};
        async function nouvellePage() {
            var p = await ctx.newPage();
            p.on('pageerror', function (e) { erreurs.push(e.message); });
            p.on('request', function (r) { enCours[r.url()] = Date.now(); }); p.on('requestfinished', function (r) { delete enCours[r.url()]; }); p.on('requestfailed', function (r) { delete enCours[r.url()]; });
            return p;
        }
        var Pg = await nouvellePage();
        global.enAttente = function () { return Object.keys(enCours).map(function (u) { return u.replace(/^https?:\/\/[^/]+/, '') + ' (' + Math.round((Date.now() - enCours[u]) / 1000) + ' s)'; }).join(', '); };
        await Pg.goto('http://127.0.0.1:' + srv.port + '/sequences?genre=competence&id=' + id, { waitUntil: 'domcontentloaded' });
        var tR = Date.now(); try { await Pg.waitForSelector('.col[data-type="finish"] .bloc', { timeout: 120000 }); } catch (x) { throw new Error('page pas prête ; en attente : ' + global.enAttente() + ' ; erreurs : ' + erreurs.join(' / ')); } console.log('    (page prête en ' + (Date.now() - tR) + ' ms)');
        var cols = await Pg.$$eval('.col', function (l) { return l.map(function (c) { return c.querySelectorAll('.bloc').length + (c.classList.contains('defaut') ? 'd' : ''); }); });
        verifier(cols.length === 5 && cols[0] === '9' && cols[4] === '1' && /d$/.test(cols[1]), 'cinq parties : la Préparation (9), Toute l\'action par défaut (grisée), la Fin (1) — ' + cols.join(' · '));
        await Pg.waitForFunction(function () { return document.querySelectorAll('.bloc .constat').length > 0; }, null, { timeout: 15000 });
        var sous = await Pg.$$eval('.col[data-type="setup"] .bloc', function (l) { return l.map(function (b) { return b.querySelector('.constat') ? 1 : 0; }); });
        verifier(sous[0] === 1 && sous[1] === 1, 'les constats sous leurs blocs (le son, l\'animation)');
        var fr = await Pg.$eval('.col[data-type="finish"] .bloc .fr', function (e) { return e.textContent; });
        verifier(/Attendre 5 images/.test(fr), 'la ligne dite en français (« ' + fr.slice(0, 40) + ' »)');
        await Pg.click('.col[data-type="setup"] .bloc[data-i="0"] .brut');
        await Pg.fill('.col[data-type="setup"] .bloc[data-i="0"] input.brut', 'se: Attack1');
        await Pg.keyboard.press('Enter');
        await Pg.waitForFunction(function () { return !Array.prototype.some.call(document.querySelectorAll('.bloc .constat'), function (c) { return /Nexistepas/.test(c.textContent); }); }, null, { timeout: 15000 });
        verifier(true, 'une ligne changée au clic : son constat part');
        await Pg.dragAndDrop('.pal:has-text("reset camera: 30")', '.col[data-type="finish"]');
        var fin = await Pg.$$eval('.col[data-type="finish"] .bloc .brut', function (l) { return l.map(function (b) { return b.textContent; }); });
        verifier(fin.indexOf('reset camera: 30') >= 0, 'une commande glissée de la palette dans la Fin (' + fin.join(' | ') + ')');
        // une page neuve (le même navigateur) : le brouillon est dans son localStorage
        await Pg.close(); Pg = await nouvellePage();
        await Pg.goto('http://127.0.0.1:' + srv.port + '/sequences?genre=competence&id=' + id, { waitUntil: 'domcontentloaded' });
        var tR = Date.now(); try { await Pg.waitForSelector('.col[data-type="finish"] .bloc', { timeout: 120000 }); } catch (x) { throw new Error('page pas prête ; en attente : ' + global.enAttente() + ' ; erreurs : ' + erreurs.join(' / ')); } console.log('    (page prête en ' + (Date.now() - tR) + ' ms)');
        var repris = await Pg.$$eval('.col[data-type="finish"] .bloc .brut', function (l) { return l.map(function (b) { return b.textContent; }); });
        verifier(repris.indexOf('reset camera: 30') >= 0 && (await Pg.isVisible('#btnEnregistrer')), 'rechargée : le brouillon repris');
        await Pg.click('#btnEnregistrer');
        await Pg.waitForFunction(function () { var t = document.getElementById('toast'); return t && /ne se compile pas/.test(t.textContent); }, null, { timeout: 15000 });
        verifier(hache(F('data', 'Skills.json')) === h0, 'enregistrer refusé tant que l\'eval ne se compile pas (le toast le dit), rien d\'écrit');
        var iEval = await Pg.$$eval('.col[data-type="setup"] .bloc .brut', function (l) { return l.map(function (b) { return b.textContent; }).indexOf('eval: user.('); });
        await Pg.click('.col[data-type="setup"] .bloc[data-i="' + iEval + '"] .x');
        await Pg.waitForFunction(function () { return B.setup.indexOf('eval: user.(') < 0; });
        await Pg.click('#btnEnregistrer');
        await Copie.attendre(function () { return hache(F('data', 'Skills.json')) !== h0; }, 15000);
        var S2 = JSON.parse(lireT().replace(/^﻿/, ''));
        verifier(/se: Attack1/.test(S2[id].note) && /<finish action>[^<]*reset camera: 30[^<]*<\/finish action>/.test(S2[id].note) && !/eval: user\.\(/.test(S2[id].note), 'enregistrée par la page (le son changé, l\'eval ôté, la caméra remise dans la Fin)');
        await Pg.waitForFunction(function () { return /Annuler/.test(document.getElementById('btnDefaire').textContent) && document.getElementById('btnDefaire').style.display !== 'none'; }, null, { timeout: 15000 });
        await Pg.click('#btnDefaire');
        await Copie.attendre(function () { return hache(F('data', 'Skills.json')) === h0; }, 15000);
        verifier(true, 'annulée par la page : à l\'octet près');
        await Pg.evaluate(function () { localStorage.clear(); });

        titre('⑥ le vrai combat');
        await Pg.close(); Pg = await nouvellePage();
        var hEssai = hache(F('data', 'Skills.json'));
        await Pg.goto('http://127.0.0.1:' + srv.port + '/sequences?genre=competence&id=45', { waitUntil: 'domcontentloaded' });
        await Pg.waitForSelector('.col .bloc', { timeout: 30000 });
        await Pg.click('button:has-text("Essayer dans le combat")');
        // le banc seulement : sans carte graphique, le dessin coûte ~1 s par image ; la logique (et les animations) avancent sans lui
        await Pg.waitForFunction(function () { return window.Essai && Essai.W && Essai.W.Graphics; }, null, { timeout: 240000, polling: 500 });
        await Pg.evaluate(function () { var G = Essai.W.Graphics; G.render = function () { this.frameCount++; }; });
        try { await Pg.waitForFunction(function () { return window.Essai && window.Essai.lancees >= 1 && /Jouée/.test(document.getElementById('etatJeu').textContent); }, null, { timeout: 240000, polling: 1000 }); }
        catch (x) { throw new Error('en attente : ' + global.enAttente() + ' — l\'essai n\'a pas joué : « ' + (await Pg.$eval('#etatJeu', function (e) { return e.textContent; })) + ' » ' + JSON.stringify(await Pg.evaluate(function () { var W = Essai.W; if (!W) return null; var bm = W.BattleManager, sc = W.SceneManager._scene, lw = bm._logWindow, ss = bm._spriteset; return { phase: bm._phase, lancees: Essai.lancees, reste: (bm._actionList || []).length, prochaine: (bm._actionList || [])[0], sujet: bm._subject && bm._subject.name(), logBusy: lw && lw.isBusy(), logMode: lw && lw._waitMode, msg: W.$gameMessage.isBusy(), anim: ss && ss.isAnimationPlaying(), bouge: ss && ss.isAnyoneMoving(), effet: ss && ss.isEffecting(), anims: ss && ss.battlerSprites().reduce(function (l, sp) { (sp._animationSprites || []).forEach(function (a) { l.push({ nom: a._animation && a._animation.name, duree: a._duration, pret: a.isReady && a.isReady(), b1: a._bitmap1 && [a._bitmap1._url, a._bitmap1.isReady(), a._bitmap1.isError && a._bitmap1.isError()], b2: a._bitmap2 && [a._bitmap2._url, a._bitmap2.isReady()], vis: sp.visible, parent: !!a.parent }); }); return l; }, []), frame: W.Graphics.frameCount, popups: ss && ss.isPopupPlaying && ss.isPopupPlaying(), evt: W.$gameTroop.isEventRunning(), effets: Essai.effets }; }))); }
        var e1 = await Pg.evaluate(function () { var W = Essai.W; return { effets: Essai.effets, cibles: W.$gameTroop.members().length }; });
        verifier(e1.effets === 2 * e1.cibles, 'telle qu\'elle est : le coup part ' + e1.effets + ' fois pour ' + e1.cibles + ' cible(s) — deux fois chacune');
        await Pg.evaluate(function () { B.whole = []; changer(); });
        await Pg.waitForFunction(function () { return F.noteBrouillon && /<whole action>\n<\/whole action>/.test(F.noteBrouillon); }, null, { timeout: 15000 });
        await Pg.click('#btnLancer');
        await Pg.waitForFunction(function () { return window.Essai.lancees >= 2 && /Jouée/.test(document.getElementById('etatJeu').textContent); }, null, { timeout: 240000, polling: 1000 });
        var e2 = await Pg.evaluate(function () { return { effets: Essai.effets, cibles: Essai.W.$gameTroop.members().length }; });
        verifier(e2.effets === e2.cibles, 'avec une « Toute l\'action » vide dans le brouillon : une fois chacune (' + e2.effets + ')');
        verifier(hache(F('data', 'Skills.json')) === hEssai, 'l\'essai n\'a rien écrit');
        await Pg.evaluate(function () { localStorage.clear(); });
        verifier(!erreurs.length, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.slice(0, 2).join(' / ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        titre('le vrai projet');
        verifier(VRAIS.every(function (f, i) { return hache(copie.vrai.apply(null, f.split('/'))) === vrais[i]; }), 'Skills.json, Items.json et l\'historique du vrai projet intacts');
        copie.nettoyer();
        T.fin();
    }
})();
