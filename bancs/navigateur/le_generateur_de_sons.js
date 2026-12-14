/*
 * 🔊 LE GÉNÉRATEUR DE SONS — studio/sons.js, studio/pages/sfxr.js et sons.html, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 6. Sur
 * une copie (audio/se et studio/ ouverts) :
 *   ① le moteur : chaque modèle fait un son (une durée, une crête), la même
 *     graine refait le même son, des réglages hors bornes sont bornés
 *   ② enregistrer : un .ogg (OggS) et un .m4a (ftyp) écrits par ffmpeg dans
 *     audio/se, les réglages gardés ; refusés — un son qui existe (Slash1, aux
 *     majuscules près), un nom à accent, un faux WAV ; rien d'écrit
 *   ③ la page : un modèle choisi change les curseurs et s'entend, « Muter »,
 *     enregistrer par la page, le son dans « Faits ici », rouvert en variante
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/le_generateur_de_sons.js
 */
'use strict';
var fs = require('fs'), path = require('path');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_sons', ouvrir: ['audio', 'audio/se', 'studio'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json', 'studio/sons'] });
var F = copie.F;
global.window = {}; global.btoa = function (s) { return Buffer.from(s, 'binary').toString('base64'); };
eval(fs.readFileSync(copie.vrai('studio', 'pages', 'sfxr.js'), 'utf8'));
var Sfxr = window.Sfxr;

(async function () {
    var srv = null, navigateur = null;
    var vraiSE = fs.readdirSync(copie.vrai('audio', 'se')).length;
    try {
        titre('① le moteur');
        var tous = ['piece', 'laser', 'explosion', 'bonus', 'coup', 'saut', 'bip', 'hasard'].map(function (m) {
            Sfxr.graine(7); var w = Sfxr.wav(Sfxr.modele(m)), mx = 0; w.echantillons.forEach(function (v) { mx = Math.max(mx, Math.abs(v)); });
            return { m: m, d: w.duree, mx: mx, data: w.data };
        });
        verifier(tous.every(function (x) { return x.d > 0.01 && x.d <= 6 && x.mx > 0.02 && x.mx <= 1; }), 'les 8 modèles font un son : ' + tous.map(function (x) { return x.m + ' ' + x.d.toFixed(2) + ' s'; }).join(', '));
        Sfxr.graine(7); var a = Sfxr.wav(Sfxr.modele('laser')).data; Sfxr.graine(7); var b = Sfxr.wav(Sfxr.modele('laser')).data; Sfxr.graine(8); var c = Sfxr.wav(Sfxr.modele('laser')).data;
        var borne = Sfxr.borner({ freq: 9, glisse: -9, onde: 7 });
        verifier(a === b && a !== c && borne.freq === 1 && borne.glisse === -1 && borne.onde === 3, 'la même graine refait le même son, une autre non ; 9 → 1, -9 → -1, l\'onde 7 → 3');

        titre('② enregistrer');
        srv = await copie.serveur();
        var R = function (m, ch, bo) { return Copie.requete(srv.port, m, ch, bo); };
        var etat = (await R('GET', '/api/sons')).json;
        verifier(etat.ffmpeg === true, 'ffmpeg trouvé');
        Sfxr.graine(3); var reg = Sfxr.modele('piece'), w = Sfxr.wav(reg);
        var ok = await R('POST', '/api/sons/enregistrer', { nom: 'Banc_Piece', wav: w.data, modele: 'piece', reglages: reg });
        var ogg = F('audio', 'se', 'Banc_Piece.ogg'), m4a = F('audio', 'se', 'Banc_Piece.m4a');
        verifier(ok.code === 200 && fs.existsSync(ogg) && fs.readFileSync(ogg).toString('ascii', 0, 4) === 'OggS' && fs.existsSync(m4a) && fs.readFileSync(m4a).toString('ascii', 4, 8) === 'ftyp' && fs.existsSync(F('studio', 'sons', 'Banc_Piece.json')),
            'Banc_Piece : un vrai .ogg (OggS) et un vrai .m4a (ftyp) dans audio/se, ses réglages dans studio/sons', ok.json);
        var avantSlash = fs.readFileSync(F('audio', 'se', 'Slash1.ogg'));
        var refus = [
            await R('POST', '/api/sons/enregistrer', { nom: 'slash1', wav: w.data }),
            await R('POST', '/api/sons/enregistrer', { nom: 'Pièce', wav: w.data }),
            await R('POST', '/api/sons/enregistrer', { nom: 'Faux', wav: 'data:audio/wav;base64,' + Buffer.from('bonjour').toString('base64') })
        ];
        verifier(refus.map(function (r) { return r.code; }).join() === '409,400,400' && avantSlash.equals(fs.readFileSync(F('audio', 'se', 'Slash1.ogg'))) && !fs.existsSync(F('audio', 'se', 'Faux.ogg')),
            'refusés : « slash1 » (Slash1 existe, 409), « Pièce » (un accent), un faux WAV — Slash1 intact');
        var rr = (await R('GET', '/api/sons/reglages?nom=Banc_Piece')).json;
        verifier(rr.modele === 'piece' && Math.abs(rr.reglages.freq - reg.freq) < 1e-9, 'ses réglages se relisent (le modèle, la hauteur)');

        titre('③ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await (await navigateur.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
        var erreurs = []; page.on('pageerror', function (e) { erreurs.push(e.message); });
        await page.goto('http://localhost:' + srv.port + '/sons');
        await page.waitForFunction(function () { return /ffmpeg prêt/.test(document.getElementById('ff').textContent) && document.querySelectorAll('#groupes input[type=range]').length > 20; });
        var avant = await page.$eval('#groupes input[data-p="freq"]', function (e) { return e.value; });
        await page.click('#modeles button:nth-child(3)');
        await page.waitForFunction(function () { return !!window.__dernierEcoute; });
        var apres = await page.evaluate(function () { return { freq: document.querySelector('#groupes input[data-p="freq"]').value, onde: document.querySelector('#ondes button.on').textContent, duree: document.getElementById('duree').textContent }; });
        verifier(apres.onde === 'Bruit' && /s$/.test(apres.duree), '« 💥 Explosion » : l\'onde passe à « Bruit », les curseurs suivent (' + avant + ' → ' + apres.freq + '), il s\'entend (' + apres.duree + ')');
        var avantMut = await page.evaluate(function () { return JSON.stringify(R); });
        await page.click('#btnMuter');
        verifier(await page.evaluate(function (x) { return JSON.stringify(R) !== x; }, avantMut), '« 🎲 Muter » : un voisin');
        await page.fill('#nom', 'Banc_Page');
        await page.click('#btnEnregistrer');
        await page.waitForFunction(function () { return /✓ audio\/se\/Banc_Page\.ogg/.test(document.getElementById('resultat').textContent); }, null, { timeout: 60000 });
        await page.waitForFunction(function () { return /Banc_Page/.test(document.getElementById('faits').textContent); });
        await page.click('#faits .son >> text=Banc_Page');
        await page.waitForFunction(function () { return document.getElementById('nom').value === 'Banc_Page_2'; });
        verifier(fs.existsSync(F('audio', 'se', 'Banc_Page.ogg')) && fs.existsSync(F('audio', 'se', 'Banc_Page.m4a')), 'enregistré par la page (.ogg et .m4a), il est dans « Faits ici » ; un clic le rouvre en variante (« Banc_Page_2 »)');
        verifier(!erreurs.length, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(fs.readdirSync(copie.vrai('audio', 'se')).length === vraiSE && !fs.existsSync(copie.vrai('studio', 'sons', 'Banc_Piece.json')), 'le vrai projet : audio/se et studio/sons intacts');
        copie.nettoyer();
        T.fin();
    }
})();
