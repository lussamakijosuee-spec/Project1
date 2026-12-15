// node tools/version_pc.js [dossier] — la version PC du jeu, à donner aux potes (par défaut dist/pc)
// ⚠️ OUTIL DE TERMINAL — ne PAS l'ajouter au gestionnaire de plugins du jeu !
//
// JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi » — Publier (Studio → 🚀). Le
// « Déploiement » de RPG Maker copie tout le projet (plus de 4 Go) ; ici, comme la version web, seul
// ce que le jeu cite part (~750 Mo) :
//   1. le jeu dans <dossier>/www (tools/version_web.js, sans la limite de GitHub Pages ni les .m4a) ;
//   2. le moteur de RPG Maker MV installé sur ce PC (son dossier nwjs-win, celui que le Déploiement
//      copie) : nw.exe devient Game.exe, package.json à la racine lance www/index.html. RPG Maker
//      introuvable : le jeu est prêt dans www, et le message dit quoi faire (RPGMV_DIR=…) ;
//   3. CREDITS.txt : RPG Maker MV, l'auteur de chaque plugin allumé (@author), et pour chaque
//      ressource d'internet du jeu (Z_Net_…) sa ligne de ressources_internet/INSTALLES*.md — les
//      CC-BY demandent l'auteur ; LISEZ-MOI.txt (double-clique sur Game.exe) ;
//   4. un .zip à côté du dossier (tar sur Windows, zip ailleurs), si l'outil est là.
// VERSION_PC_WWW (pour les bancs) : un dossier www déjà fait, copié au lieu de l'étape 1.
if (typeof PluginManager !== 'undefined') {
    console.warn('version_pc.js est un outil de terminal, pas un plugin. Il ne fait rien en jeu.');
} else {
var fs = require('fs'), path = require('path'), cp = require('child_process');
var RACINE = process.env.VERSION_RACINE ? path.resolve(process.env.VERSION_RACINE) : path.join(__dirname, '..');
var SORTIE = path.resolve(RACINE, process.argv[2] || 'dist/pc');
var WWW = path.join(SORTIE, 'www');
function etape(t) { console.log('\n── ' + t); }
function arreter(t) { console.log('\n❌ ' + t); process.exit(1); }
function Mo(x) { return (x / 1048576).toFixed(0) + ' Mo'; }
function lireJSON(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }

var trouverMoteur = require('./rpgmv.js').trouverMoteur;

// ── 1. le jeu ────────────────────────────────────────────────────────────────
etape('1/4 · Le jeu, seulement ce qu\'il cite (quelques minutes)');
if (fs.existsSync(SORTIE)) fs.rmSync(SORTIE, { recursive: true, force: true });
fs.mkdirSync(SORTIE, { recursive: true });
if (process.env.VERSION_PC_WWW) {
    fs.cpSync(process.env.VERSION_PC_WWW, WWW, { recursive: true });
    console.log('   (le dossier www donné par VERSION_PC_WWW)');
} else {
    var b = cp.spawnSync(process.execPath, [path.join(__dirname, 'version_web.js'), WWW], { cwd: RACINE, stdio: 'inherit',
        env: Object.assign({}, process.env, { VERSION_PC: '1', VERSION_RACINE: RACINE }) });
    if (b.status !== 0) arreter('Le jeu n\'est pas complet (une image ou un son cité est introuvable, voir plus haut) : rien n\'est prêt.');
}
['.nojekyll'].forEach(function (f) { try { fs.unlinkSync(path.join(WWW, f)); } catch (e) { } });

// ── 2. le moteur ─────────────────────────────────────────────────────────────
etape('2/4 · Le moteur de RPG Maker MV');
var paquet = {};
try { paquet = lireJSON(path.join(RACINE, 'package.json')); } catch (e) { }
paquet.name = paquet.name || 'jeu';
paquet.main = 'www/index.html';
paquet.window = Object.assign({ toolbar: false, width: 816, height: 624 }, paquet.window || {}, { icon: 'www/icon/icon.png' });
var titre = '';
try { titre = lireJSON(path.join(WWW, 'data', 'System.json')).gameTitle || ''; } catch (e) { }
if (titre) paquet.window.title = titre;
fs.writeFileSync(path.join(SORTIE, 'package.json'), JSON.stringify(paquet, null, 2));
var moteur = trouverMoteur(), sansMoteur = false;
if (moteur) {
    fs.cpSync(moteur, SORTIE, { recursive: true, filter: function (s) { return path.basename(s) !== 'package.json'; } });
    if (fs.existsSync(path.join(SORTIE, 'nw.exe'))) fs.renameSync(path.join(SORTIE, 'nw.exe'), path.join(SORTIE, 'Game.exe'));
    console.log('   ' + moteur + ' → Game.exe');
} else {
    sansMoteur = true;
    console.log('   ⚠ RPG Maker MV introuvable sur ce PC (son dossier nwjs-win). Le jeu est prêt dans www.');
    console.log('     Indique son dossier : RPGMV_DIR=C:\\…\\RPG Maker MV, ou fais « Fichier → Déploiement… » dans RPG Maker');
    console.log('     et remplace le dossier www du déploiement par celui-ci (il ne garde que ce que le jeu cite).');
}

// ── 3. les crédits ───────────────────────────────────────────────────────────
etape('3/4 · Les crédits');
var lignes = [(titre || 'Le jeu') + ' — crédits', '', 'Fait avec RPG Maker MV (© KADOKAWA / Gotcha Gotcha Games).', ''];
var plugins = [];
try { plugins = (new Function(fs.readFileSync(path.join(WWW, 'js', 'plugins.js'), 'utf8') + '; return $plugins;'))(); } catch (e) { }
var auteurs = {};
plugins.filter(function (p) { return p && p.status; }).forEach(function (p) {
    var f = path.join(WWW, 'js', 'plugins', p.name + '.js'), src = '';
    try { src = fs.readFileSync(f, 'utf8'); } catch (e) { return; }
    var m = /@author[ \t]+([^\r\n*]+)/.exec(src);
    if (!m) return;
    var a = m[1].trim();
    (auteurs[a] = auteurs[a] || []).push(p.name);
});
var nomsAuteurs = Object.keys(auteurs).sort(function (a, b) { return a.localeCompare(b, 'fr'); });
lignes.push('PLUGINS (' + nomsAuteurs.length + ' auteurs)');
nomsAuteurs.forEach(function (a) { lignes.push('  ' + a + ' — ' + auteurs[a].join(', ')); });
lignes.push('');
// les ressources d'internet du jeu (Z_Net_…), et leurs lignes de licence
var reseau = [];
(function lister(d) {
    if (!fs.existsSync(d)) return;
    fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) {
        var p = path.join(d, e.name);
        if (e.isDirectory()) return lister(p);
        if (/^Z_Net_/i.test(e.name)) reseau.push(e.name.replace(/\.[^.]+$/, ''));
    });
})(WWW);
reseau = Array.from(new Set(reseau));
// les packs installés en entier, reconnus à leur préfixe (2026-12-14 : Thalzon's Battlers, « Tout dans le jeu »)
var PACKS = [
    { prefixe: 'Thalzon_', texte: 'Thalzon — « Thalzon\'s Battlers » (https://guild.rpgmakerofficial.com/t/topic/1724) : gratuit pour un usage commercial ou non avec RPG Maker. L\'auteur demande d\'être prévenu par message privé pour la forme du crédit, une fois le jeu presque terminé.' }
];
PACKS.forEach(function (pk) {
    var n = 0;
    (function compter(d) { if (!fs.existsSync(d)) return; fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) { if (e.isDirectory()) compter(path.join(d, e.name)); else if (e.name.indexOf(pk.prefixe) === 0) n++; }); })(WWW);
    if (n) lignes.push('PACK : ' + pk.texte + ' (' + n + ' image' + (n > 1 ? 's' : '') + ' dans le jeu)', '');
});
var licences = [], dossierLic = path.join(RACINE, 'ressources_internet');
try { licences = fs.readdirSync(dossierLic).filter(function (f) { return /^INSTALLES.*\.md$/i.test(f); }); } catch (e) { }
lignes.push('RESSOURCES D\'INTERNET (' + reseau.length + ' dans le jeu)');
var trouvees = 0, textes = licences.map(function (f) { return { f: f, l: fs.readFileSync(path.join(dossierLic, f), 'utf8').split(/\r?\n/) }; });
reseau.forEach(function (n) {
    var court = n.replace(/^Z_Net_/i, ''), bas = n.toLowerCase(), basCourt = court.toLowerCase(), vu = false;
    textes.forEach(function (t) {
        t.l.forEach(function (l) {
            var x = l.toLowerCase();
            if (x.indexOf(bas) >= 0 || (basCourt.length >= 4 && x.indexOf(basCourt) >= 0)) {
                if (!vu) { lignes.push('  ' + n + ' :'); vu = true; trouvees++; }
                lignes.push('    ' + l.replace(/^\s*[|*-]\s*/, '').replace(/\s*\|\s*/g, ' · ').trim());
            }
        });
    });
});
if (reseau.length && !textes.length) lignes.push('  ⚠ ressources_internet/INSTALLES*.md introuvable : les auteurs des ressources CC-BY sont à ajouter.');
else if (reseau.length && trouvees < reseau.length) {
    lignes.push('', '  Les listes de licences entières (des ressources n\'y sont pas nommées une par une) :');
    textes.forEach(function (t) { lignes.push('', '  ── ' + t.f + ' ──'); t.l.forEach(function (l) { lignes.push('  ' + l); }); });
}
fs.writeFileSync(path.join(SORTIE, 'CREDITS.txt'), lignes.join('\r\n') + '\r\n');
fs.writeFileSync(path.join(SORTIE, 'LISEZ-MOI.txt'), [
    titre || 'Le jeu', '',
    sansMoteur ? 'Ce dossier contient le jeu (www) sans son moteur : il faut le Déploiement de RPG Maker MV.' : 'Pour jouer : double-clique sur Game.exe.',
    'Les sauvegardes sont dans le dossier www/save.', 'Les crédits : CREDITS.txt.', ''].join('\r\n'));
console.log('   ' + nomsAuteurs.length + ' auteurs de plugins, ' + reseau.length + ' ressources d\'internet (' + trouvees + ' nommées dans les licences)');

// ── 4. le zip ────────────────────────────────────────────────────────────────
etape('4/4 · Le .zip');
var zip = SORTIE + '.zip', fait = false;
try { fs.unlinkSync(zip); } catch (e) { }
if (process.env.VERSION_PC_ZIP !== '0') {
    var r = process.platform === 'win32'
        ? cp.spawnSync('tar', ['-a', '-c', '-f', zip, '-C', path.dirname(SORTIE), path.basename(SORTIE)], { stdio: 'ignore', windowsHide: true })
        : cp.spawnSync('zip', ['-q', '-r', zip, path.basename(SORTIE)], { cwd: path.dirname(SORTIE), stdio: 'ignore' });
    fait = r.status === 0 && fs.existsSync(zip);
}
console.log(fait ? '   ' + zip + ' (' + Mo(fs.statSync(zip).size) + ')' : '   (pas de .zip : l\'outil n\'est pas là, le dossier suffit)');

var taille = 0;
(function compter(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) { var p = path.join(d, e.name); if (e.isDirectory()) compter(p); else taille += fs.statSync(p).size; }); })(SORTIE);
console.log('\n' + (sansMoteur ? '⚠ Prêt sans le moteur : ' : '✅ Prête : ') + SORTIE + ' (' + Mo(taille) + ')');
process.exit(sansMoteur ? 2 : 0);
}
