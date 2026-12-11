/*
 * PUBLIER (Studio → 🚀), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Mettre
 * le jeu en ligne d'un clic, et faire la version PC pour les potes. Sur un petit
 * projet d'essai (un dépôt git), avec un faux « RPG Maker MV » (son dossier
 * nwjs-win), un faux GitHub Pages (un petit serveur qui sert version.txt) et un
 * faux publier_en_ligne.js (le vrai enverrait sur GitHub) :
 *
 *   ① avant de publier : la version en ligne contre celle du projet (à jour,
 *     puis plus ancienne, puis le site muet), RPG Maker introuvable, rien
 *     d'enregistré à faire
 *   ② la version PC : Game.exe (nw.exe renommé), le moteur copié sauf son
 *     package.json, celui du jeu qui lance www/index.html avec son titre et
 *     son icône ; le jeu dans www sans .nojekyll ; CREDITS.txt — RPG Maker,
 *     l'auteur de chaque plugin ALLUMÉ (pas l'éteint), chaque ressource
 *     d'internet avec sa ligne de licence, et les listes entières quand une n'y
 *     est pas nommée ; LISEZ-MOI.txt ; le .zip (Game.exe dedans)
 *   ③ un dossier qui n'est pas RPG Maker : refusé ; deux publications à la
 *     fois : refusé
 *   ④ sans le moteur : le jeu prêt dans www, sans Game.exe, et ça le dit
 *   ⑤ en ligne : la tâche lance publier_en_ligne.js, sa sortie se lit
 *   ⑥ la page : « ✅ En ligne », le bouton de la version PC, la sortie suivie,
 *     « Dernière version PC … avec Game.exe »
 *   ⑦ le vrai projet n'a pas de dist/pc de ce banc
 *
 *   node bancs/navigateur/publier.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), http = require('http');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var VRAI = path.resolve(__dirname, '..', '..');
var vraiPC = fs.existsSync(path.join(VRAI, 'dist', 'pc')) ? fs.statSync(path.join(VRAI, 'dist', 'pc')).mtimeMs : null;

var TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_publier_'));
var PROJ = path.join(TMP, 'projet'), WWW = path.join(TMP, 'www_fait'), RPGMV = path.join(TMP, 'RPG Maker MV'), SAUV = path.join(TMP, 'sauvegardes');
function ecrire(f, t) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); }
function P() { return path.join.apply(path, [PROJ].concat([].slice.call(arguments))); }
function lire(f) { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } }

// le projet d'essai
ecrire(P('data', 'System.json'), JSON.stringify({ gameTitle: 'Le Jeu des Potes' }));
ecrire(P('package.json'), JSON.stringify({ name: 'jeu-des-potes', main: 'index.html', window: { title: '', width: 816, height: 624 } }));
['version_pc.js', 'rpgmv.js'].forEach(function (f) { fs.mkdirSync(P('tools'), { recursive: true }); fs.copyFileSync(path.join(VRAI, 'tools', f), P('tools', f)); });
ecrire(P('tools', 'publier_en_ligne.js'), "console.log('── 1/3 · La version web'); console.log('── 3/3 · GitHub Pages'); console.log('✅ En ligne : (faux, pour le banc)');\n");
ecrire(P('ressources_internet', 'INSTALLES.md'), '# Images\n| Fichier | Auteur | Licence |\n|---|---|---|\n| Z_Net_Ciel_Bleu.png | Alice Martin | CC-BY 4.0 |\n| Z_Net_Autre.png | Bob | CC0 |\n');
ecrire(P('ressources_internet', 'INSTALLES_SONS.md'), '# Sons\n- Pluie (Z_Net_Pluie.ogg) — Carla, CC-BY 3.0\n');
cp.execFileSync('git', ['init', '-q'], { cwd: PROJ }); cp.execFileSync('git', ['add', '-A'], { cwd: PROJ });
cp.execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@exemple.invalid', 'commit', '-q', '-m', 'départ'], { cwd: PROJ });
var TETE = cp.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: PROJ, encoding: 'utf8' }).trim();
// le jeu « déjà construit » (la version web a son propre banc, la_version_web)
ecrire(path.join(WWW, 'index.html'), '<!doctype html><title>jeu</title>');
ecrire(path.join(WWW, '.nojekyll'), '');
ecrire(path.join(WWW, 'data', 'System.json'), JSON.stringify({ gameTitle: 'Le Jeu des Potes' }));
ecrire(path.join(WWW, 'js', 'plugins.js'), 'var $plugins = [\n{"name":"Allume","status":true,"description":"","parameters":{}},\n{"name":"Eteint","status":false,"description":"","parameters":{}},\n{"name":"SansAuteur","status":true,"description":"","parameters":{}}\n];\n');
ecrire(path.join(WWW, 'js', 'plugins', 'Allume.js'), '/*:\n * @plugindesc Un plugin allumé\n * @author Yanfly Engine Plugins\n */\n');
ecrire(path.join(WWW, 'js', 'plugins', 'Eteint.js'), '/*:\n * @author Auteur Eteint\n */\n');
ecrire(path.join(WWW, 'js', 'plugins', 'SansAuteur.js'), '// rien\n');
ecrire(path.join(WWW, 'img', 'pictures', 'Z_Net_Ciel_Bleu.png'), 'png');
ecrire(path.join(WWW, 'img', 'pictures', 'Z_Net_Orphelin.png'), 'png');
ecrire(path.join(WWW, 'audio', 'se', 'Z_Net_Pluie.ogg'), 'ogg');
ecrire(path.join(WWW, 'icon', 'icon.png'), 'png');
// le faux RPG Maker MV
ecrire(path.join(RPGMV, 'RPGMV.exe'), 'exe');
ecrire(path.join(RPGMV, 'nwjs-win', 'nw.exe'), 'le moteur');
ecrire(path.join(RPGMV, 'nwjs-win', 'nw.dll'), 'dll');
ecrire(path.join(RPGMV, 'nwjs-win', 'locales', 'fr.pak'), 'pak');
ecrire(path.join(RPGMV, 'nwjs-win', 'package.json'), '{"name":"nwjs-du-moteur"}');

// le faux GitHub Pages
var enLigneVersion = TETE, enLigneMuet = false;
var pages = http.createServer(function (req, res) {
    if (enLigneMuet) { res.writeHead(500); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('commit ' + enLigneVersion + '\nconstruite le 2026-12-10T10:00:00.000Z\n');
});

process.env.STUDIO_RACINE = PROJ;
process.env.STUDIO_SAUVEGARDES = SAUV;
process.env.STUDIO_EDITEUR = '_aucun_editeur_du_banc.exe';
process.env.VERSION_PC_WWW = WWW;
delete process.env.RPGMV_DIR; delete process.env.ProgramFiles; delete process.env['ProgramFiles(x86)'];
var S, port;
function api(m, chemin, corps) { return Copie.requete(port, m, '/api/publier' + chemin, corps); }
function attendreTache(id) {
    return Copie.attendre(function () { return Copie.requete(port, 'GET', '/api/panneau/tache?id=' + id).then(function (r) { return r.json && /fini|échec|arrêté/.test(r.json.etat) && r.json; }); }, 60000, 300);
}

(async function () {
    await new Promise(function (ok) { pages.listen(0, '127.0.0.1', ok); });
    process.env.STUDIO_ADRESSE_JEU = 'http://127.0.0.1:' + pages.address().port + '/';
    S = require(path.join(VRAI, 'studio', 'serveur.js'));
    S.panneau.C._editeurOuvert = false;
    await new Promise(function (ok) { S.serveur.listen(0, '127.0.0.1', function () { port = S.serveur.address().port; S.panneau.configurer({ port: port }); ok(); }); });

    titre('① Avant de publier');
    var r = await api('GET', '');
    verifier(r.code === 200 && r.json.enLigne.version === TETE && r.json.aJour === true, 'en ligne : la version du projet, « à jour »', r.json && r.json.enLigne);
    verifier(r.json.moteur === null && r.json.pc === null && r.json.editeurOuvert === false && r.json.changements === 0, 'RPG Maker introuvable, pas encore de version PC, rien à enregistrer', r.json);
    enLigneVersion = 'abcdef0123456789';
    r = await api('GET', '');
    verifier(r.json.aJour === false && r.json.enLigne.version === 'abcdef0123456789', 'une version plus ancienne en ligne : « pas à jour »', r.json.enLigne);
    enLigneMuet = true;
    r = await api('GET', '');
    verifier(r.json.aJour === false && r.json.enLigne.joignable && !r.json.enLigne.version, 'le site répond mal : rien n\'est dit à jour', r.json.enLigne);
    enLigneMuet = false; enLigneVersion = TETE;

    titre('② La version PC');
    r = await api('POST', '/pc', { rpgmv: path.join(TMP, 'pas_rpgmaker') });
    verifier(r.code === 400 && /nwjs-win/.test(r.json.erreur), 'un dossier qui n\'est pas RPG Maker : refusé (400)', r.json);
    r = await api('POST', '/pc', { rpgmv: RPGMV });
    var r2 = await api('POST', '/enligne', {});
    verifier(r2.code === 409, 'pendant ce temps, mettre en ligne : refusé (409), une publication à la fois', r2.json);
    var t = await attendreTache(r.json.id);
    var PC = P('dist', 'pc');
    verifier(t.etat === 'fini' && t.code === 0, 'la tâche finit bien', t.sortie.slice(-6));
    verifier(lire(path.join(PC, 'Game.exe')) === 'le moteur' && !fs.existsSync(path.join(PC, 'nw.exe')) && lire(path.join(PC, 'nw.dll')) === 'dll' && lire(path.join(PC, 'locales', 'fr.pak')) === 'pak', 'le moteur copié, nw.exe devenu Game.exe');
    var pk = JSON.parse(lire(path.join(PC, 'package.json')) || '{}');
    verifier(pk.name === 'jeu-des-potes' && pk.main === 'www/index.html' && pk.window && pk.window.icon === 'www/icon/icon.png' && pk.window.title === 'Le Jeu des Potes', 'package.json : celui du jeu (pas celui du moteur), il lance www/index.html, son titre, son icône', pk);
    verifier(fs.existsSync(path.join(PC, 'www', 'index.html')) && !fs.existsSync(path.join(PC, 'www', '.nojekyll')), 'le jeu dans www, sans ce qui ne sert qu\'à GitHub Pages');
    var cr = lire(path.join(PC, 'CREDITS.txt')) || '';
    verifier(/RPG Maker MV/.test(cr) && /Le Jeu des Potes/.test(cr), 'CREDITS.txt : le titre, RPG Maker MV', cr.slice(0, 200));
    verifier(/Yanfly Engine Plugins — Allume/.test(cr) && !/Auteur Eteint/.test(cr), 'l\'auteur de chaque plugin allumé, pas celui de l\'éteint', cr);
    verifier(/Z_Net_Ciel_Bleu :\r?\n\s+Z_Net_Ciel_Bleu\.png · Alice Martin · CC-BY 4\.0/.test(cr) && /Z_Net_Pluie :\r?\n.*Carla, CC-BY 3\.0/.test(cr), 'chaque ressource d\'internet du jeu avec sa ligne de licence (l\'auteur des CC-BY)', cr);
    verifier(!/Bob/.test(cr.split('listes de licences entières')[0]) && /listes de licences entières/.test(cr) && /Bob · CC0|Bob \| CC0/.test(cr), 'une ressource pas nommée (Orphelin) : les listes de licences sont jointes entières', cr.slice(-400));
    verifier(/Game\.exe/.test(lire(path.join(PC, 'LISEZ-MOI.txt')) || ''), 'LISEZ-MOI.txt : « double-clique sur Game.exe »');
    var zip = PC + '.zip', dans = fs.existsSync(zip) ? cp.execFileSync('unzip', ['-l', zip], { encoding: 'utf8' }) : '';
    verifier(/pc\/Game\.exe/.test(dans) && /pc\/www\/index\.html/.test(dans) && /pc\/CREDITS\.txt/.test(dans), 'le .zip, Game.exe et le jeu dedans', dans.split('\n').slice(0, 6));
    r = await api('GET', '');
    verifier(r.json.pc && r.json.pc.jeu === true && r.json.pc.zip && r.json.pc.zip.taille > 0, 'la page le sait : « avec Game.exe », le .zip', r.json.pc);

    titre('④ Sans le moteur');
    r = await api('POST', '/pc', {});
    t = await attendreTache(r.json.id);
    verifier(t.code === 2 && !fs.existsSync(path.join(PC, 'Game.exe')) && fs.existsSync(path.join(PC, 'www', 'index.html')), 'RPG Maker introuvable : le jeu prêt dans www, sans Game.exe', t.sortie.slice(-4));
    verifier(t.sortie.some(function (l) { return /RPG Maker MV introuvable/.test(l); }) && /sans son moteur/.test(lire(path.join(PC, 'LISEZ-MOI.txt')) || ''), 'et ça le dit (la sortie, LISEZ-MOI.txt)');

    titre('⑤ En ligne');
    r = await api('POST', '/enligne', {});
    t = await attendreTache(r.json.id);
    verifier(t.etat === 'fini' && t.sortie.some(function (l) { return /En ligne/.test(l); }), 'la tâche lance publier_en_ligne.js, sa sortie se lit', t.sortie);

    titre('⑥ La page');
    var chromium = require('playwright').chromium, nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: 1300, height: 900 } });
    var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
    page.on('dialog', function (d) { d.accept(); });
    await page.goto('http://127.0.0.1:' + port + '/publier');
    await page.waitForFunction(function () { return /En ligne/.test(document.getElementById('enLigne').textContent); });
    verifier(/✅ En ligne, la version du projet/.test(await page.$eval('#enLigne', function (e) { return e.textContent; })), '« ✅ En ligne, la version du projet »');
    verifier(await page.$eval('#choixMoteur', function (e) { return e.style.display !== 'none'; }), 'RPG Maker pas trouvé : la case pour son dossier est là');
    await page.fill('#rpgmv', RPGMV);
    await page.click('#btnPC');
    await page.waitForFunction(function () { return /Prête/.test(document.getElementById('suivi').textContent); }, null, { timeout: 60000 });
    await page.waitForFunction(function () { return /avec Game\.exe/.test(document.getElementById('pc').textContent); }, null, { timeout: 20000 }).catch(function () {});
    verifier(/avec Game\.exe/.test(await page.$eval('#pc', function (e) { return e.textContent; })), 'le bouton : la sortie suivie jusqu\'à « Prête », puis « Dernière version PC … avec Game.exe »');
    verifier(!erreursPage.length, 'aucune erreur dans la page', erreursPage);
    await nav.close();

    titre('⑦ Le vrai projet');
    var apres = fs.existsSync(path.join(VRAI, 'dist', 'pc')) ? fs.statSync(path.join(VRAI, 'dist', 'pc')).mtimeMs : null;
    verifier(apres === vraiPC, 'le vrai projet : son dist/pc n\'a pas bougé');

    S.serveur.close(); pages.close();
    try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
    T.fin();
})().catch(function (e) { console.error(e); try { S.serveur.close(); pages.close(); } catch (x) { } try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { } process.exit(1); });
