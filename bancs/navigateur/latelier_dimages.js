/*
 * 🎨 L'ATELIER D'IMAGES — studio/images.js et sa page, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 5. Sur
 * une copie (img/characters et img/faces ouverts) :
 *   ① les dossiers comptés ; une image plantée à la mauvaise taille (un « $ »
 *     de 100 × 100, huit personnages de 500 × 400) : ⚠ et pourquoi ; une juste
 *     (144 × 192 pour un « $ ») : rien
 *   ② recolorer : une image neuve écrite, même taille ; refusés — par-dessus
 *     une image qui existe (même aux majuscules près), une autre taille, un
 *     nom interdit, les animations, un faux PNG ; rien d'écrit
 *   ③ la page : un personnage qui marche (l'image change d'un instant à
 *     l'autre), recoloré et enregistré par la page (ses pixels ont changé) ;
 *     un combattant et ses 18 mouvements ; une animation de combat jouée, son
 *     son demandé
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/latelier_dimages.js
 */
'use strict';
var fs = require('fs'), path = require('path'), zlib = require('zlib');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_images', ouvrir: ['img', 'img/characters', 'img/faces', 'studio'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });
var F = copie.F;
// un vrai PNG uni (RGBA), de la taille voulue
function png(w, h, couleur) {
    function crc(b) { var c, t = []; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } var x = 0xffffffff; for (var i = 0; i < b.length; i++) x = t[(x ^ b[i]) & 0xff] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; }
    function morceau(type, d) { var l = Buffer.alloc(4); l.writeUInt32BE(d.length); var td = Buffer.concat([Buffer.from(type), d]); var c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
    var ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
    var ligne = Buffer.alloc(1 + w * 4), brut = [];
    for (var x = 0; x < w; x++) { ligne[1 + x * 4] = couleur[0]; ligne[2 + x * 4] = couleur[1]; ligne[3 + x * 4] = couleur[2]; ligne[4 + x * 4] = 255; }
    for (var y = 0; y < h; y++) brut.push(ligne);
    return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), morceau('IHDR', ihdr), morceau('IDAT', zlib.deflateSync(Buffer.concat(brut))), morceau('IEND', Buffer.alloc(0))]);
}

(async function () {
    var srv = null, navigateur = null;
    var vraiChars = fs.readdirSync(copie.vrai('img', 'characters')).filter(function (f) { return /.png$/i.test(f); }).length;
    var vraiTout = fs.readdirSync(copie.vrai('img', 'characters')).length;
    try {
        fs.writeFileSync(F('img', 'characters', '$Banc_Faux.png'), png(100, 100, [200, 30, 30]));
        fs.writeFileSync(F('img', 'characters', 'Banc_Huit.png'), png(500, 400, [30, 200, 30]));
        fs.writeFileSync(F('img', 'characters', '$Banc_Juste.png'), png(144, 192, [40, 90, 220]));
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };

        titre('① les tailles');
        var res = (await R('GET', '/api/images')).json;
        var ch = res.filter(function (d) { return d.dossier === 'characters'; })[0];
        verifier(res.length === 5 && ch.n === vraiChars + 3, '5 dossiers ; les personnages : ' + ch.n + ' (les ' + vraiChars + ' du jeu + 3 plantés)');
        var l = (await R('GET', '/api/images/liste?dossier=characters')).json.images;
        function de(n) { return l.filter(function (i) { return i.nom === n; })[0]; }
        verifier(/3 × 4/.test(de('$Banc_Faux').alerte) && /12 × 8/.test(de('Banc_Huit').alerte) && /« \$ »/.test(de('Banc_Huit').alerte) && de('$Banc_Juste').alerte === null && de('$Banc_Juste').w === 144,
            'le « $ » de 100 × 100 : ⚠ (3 × 4) ; huit personnages de 500 × 400 : ⚠ (12 × 8, ou il manque « $ ») ; le « $ » de 144 × 192 : rien');
        verifier((await R('GET', '/api/images/liste?dossier=../data')).code === 404, 'un dossier qui n\'est pas un dossier d\'images : 404');
        // « corrige » (JOKO, 2026-12-14, sur les 260 ⚠) : une taille inattendue ne gêne que si le jeu s'en sert — lu dans les champs, pas au nom
        var t1 = de('$T1'), anims = (await R('GET', '/api/images/liste?dossier=animations')).json.images;
        var attack = anims.filter(function (i) { return i.nom === 'Attack1'; })[0], ch2 = (await R('GET', '/api/images')).json.filter(function (d) { return d.dossier === 'characters'; })[0];
        verifier(t1 && t1.alerte && t1.sert && /carte 7/.test(t1.sert[0]) && !de('$Banc_Faux').sert && ch2.genantes === 1,
            '$T1 gêne (taille inattendue, et « ' + (t1 && t1.sert && t1.sert[0]) + ' ») ; le « $ » planté de 100 × 100, que rien n\'utilise, ne gêne pas ; les personnages : 1 qui gêne');
        verifier(attack && attack.alerte && !attack.sert, 'Attack1 (animations) : taille inattendue, mais pas « utilisée » — c\'est le SON Attack1 qu\'un plugin cite, pas l\'image');

        titre('② recolorer, jamais par-dessus');
        var b64 = 'data:image/png;base64,' + png(144, 192, [250, 200, 0]).toString('base64');
        var ok = await R('POST', '/api/images/enregistrer', { dossier: 'characters', nom: '$Banc_Jaune', source: '$Banc_Juste', png: b64 });
        verifier(ok.code === 200 && fs.existsSync(F('img', 'characters', '$Banc_Jaune.png')) && ok.json.fichier === 'img/characters/$Banc_Jaune.png', 'une image neuve : img/characters/$Banc_Jaune.png');
        var avantJuste = fs.readFileSync(F('img', 'characters', '$Banc_Juste.png'));
        var refus = [
            await R('POST', '/api/images/enregistrer', { dossier: 'characters', nom: '$banc_juste', source: '$Banc_Juste', png: b64 }),
            await R('POST', '/api/images/enregistrer', { dossier: 'characters', nom: '$Banc_Autre', source: '$Banc_Juste', png: 'data:image/png;base64,' + png(100, 100, [1, 2, 3]).toString('base64') }),
            await R('POST', '/api/images/enregistrer', { dossier: 'characters', nom: 'a/b', png: b64 }),
            await R('POST', '/api/images/enregistrer', { dossier: 'animations', nom: 'x', png: b64 }),
            await R('POST', '/api/images/enregistrer', { dossier: 'characters', nom: 'pasunpng', png: 'data:image/png;base64,' + Buffer.from('bonjour').toString('base64') })
        ];
        verifier(refus.map(function (r) { return r.code; }).join() === '409,400,400,400,400' && avantJuste.equals(fs.readFileSync(F('img', 'characters', '$Banc_Juste.png'))) && !fs.existsSync(F('img', 'characters', '$Banc_Autre.png')),
            'refusés : par-dessus « $banc_juste » (409, même aux majuscules près), une autre taille, « a/b », les animations, un faux PNG — l\'originale intacte');

        titre('③ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await (await navigateur.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
        var erreurs = []; page.on('pageerror', function (e) { erreurs.push(e.message); });
        var sons = []; page.on('request', function (r) { if (/\/audio\/se\//.test(r.url())) sons.push(decodeURIComponent(r.url().split('/').pop())); });
        await page.goto('http://localhost:' + srv.port + '/images?dossier=characters&nom=Actor1_1');
        await page.waitForFunction(function () { var c = document.querySelector('#vue canvas'); return c && c.width > 100; }, null, { timeout: 60000 });
        var a1 = await page.evaluate(function () { return document.querySelector('#vue canvas').toDataURL(); });
        await page.waitForTimeout(1500);
        var a2 = await page.evaluate(function () { return document.querySelector('#vue canvas').toDataURL(); });
        verifier(a1 !== a2, 'Actor1_1 : les huit personnages marchent (l\'image change d\'un instant à l\'autre)');
        await page.evaluate(function () { var r = document.querySelector('.reglages input[type=range]'); r.value = 120; r.dispatchEvent(new Event('input')); });
        await page.fill('.bloc input[placeholder="Nom de la nouvelle image"]', 'Actor1_1_banc');
        await page.click('.bloc button.principal');
        await page.waitForFunction(function () { return /✓ img\/characters\/Actor1_1_banc\.png/.test(document.querySelector('.bloc .petit').textContent); }, null, { timeout: 20000 });
        var nouvelle = F('img', 'characters', 'Actor1_1_banc.png'), vraie = copie.vrai('img', 'characters', 'Actor1_1.png');
        var t1 = require(path.join(copie.vrai('studio'), 'images.js')).taillePNG(nouvelle), t0 = require(path.join(copie.vrai('studio'), 'images.js')).taillePNG(vraie);
        verifier(fs.existsSync(nouvelle) && t1.w === t0.w && t1.h === t0.h && !fs.readFileSync(nouvelle).equals(fs.readFileSync(vraie)), 'teinte +120°, « Enregistrer » : Actor1_1_banc.png écrite, même taille, d\'autres pixels');
        await page.goto('http://localhost:' + srv.port + '/images?dossier=sv_actors&nom=Actor1_1');
        await page.waitForSelector('.motions button');
        verifier((await page.$$('.motions button')).length === 18, 'un combattant : ses 18 mouvements à choisir');
        await page.goto('http://localhost:' + srv.port + '/images?dossier=animations&nom=6');
        await page.waitForFunction(function () { return !!window.__animation; }, null, { timeout: 30000 });
        await page.click('#vue button.principal');
        await page.waitForFunction(function () { return true; });
        await page.waitForTimeout(1200);
        verifier(sons.indexOf('Slash1.ogg') >= 0, 'l\'animation 6 « Trancher Physique » jouée : son son Slash1 demandé');
        verifier(!erreurs.length, 'aucune erreur dans la page' + (erreurs.length ? ' : ' + erreurs.join(' | ') : ''));
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(fs.readdirSync(copie.vrai('img', 'characters')).length === vraiTout && !fs.existsSync(copie.vrai('img', 'characters', 'Actor1_1_banc.png')), 'le vrai projet : img/characters intact');
        copie.nettoyer();
        T.fin();
    }
})();
