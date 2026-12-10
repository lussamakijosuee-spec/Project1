/*
 * TOUS LES BANCS RAPIDES, L'UN APRÈS L'AUTRE (pour le médecin du Studio)
 * ---------------------------------------------------------------------------
 * Lance chaque banc Node de bancs/ (pas ceux du navigateur : ils sont longs et
 * se lancent un par un depuis le panneau des plugins), relève ce qui échoue, et
 * écrit le bilan :
 *
 *   ✓ 16_mahoraga.js · 15 passés
 *   ✗ 10_troupes.js · 4 échec(s)
 *       ✗ la ligne du contrôle qui a échoué
 *
 * Avec SORTIE=fichier.json, le bilan rangé (le médecin le compare à la
 * référence, studio/medecin_reference.json : un échec qui y est déjà n'est pas
 * nouveau). LENTS=1 lance aussi les bancs lents (la_version_web : ~2 min).
 *
 *   node studio/tous_les_bancs.js
 */
'use strict';
var fs = require('fs'), path = require('path'), child = require('child_process');
var R = process.env.STUDIO_RACINE ? path.resolve(process.env.STUDIO_RACINE) : path.resolve(__dirname, '..');
var LENTS = { 'la_version_web.js': 1 };
var dir = path.join(R, 'bancs');
var liste = fs.readdirSync(dir).filter(function (f) { return /\.js$/.test(f) && !/^_/.test(f) && (process.env.LENTS || !LENTS[f]); })
    .sort(function (a, b) { return (parseInt(a, 10) || 999) - (parseInt(b, 10) || 999) || a.localeCompare(b); });
var bilan = [], ok = 0, ko = 0;
var RE = /(\d+)\s*(?:contrôles?\s*)?(?:passé\(s\)|passés?|réussis?|réussite\(s\)|ok)[^\d]*?(\d+)\s*échec/i;
liste.forEach(function (f) {
    var t0 = Date.now();
    var r = child.spawnSync(process.execPath, [path.join(dir, f)], { cwd: R, encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024, env: process.env });
    var sortie = String(r.stdout || '') + String(r.stderr || '');
    var lignes = sortie.split(/\r?\n/);
    var m = null; lignes.forEach(function (l) { var x = RE.exec(l); if (x) m = x; });
    var inv = /(\d+)\s*échec\(s\),\s*(\d+)\s*réussite/i.exec(sortie);   // « ❌ 1 échec(s), 14 réussite(s) »
    var passes = m ? +m[1] : inv ? +inv[2] : null, echecs = m ? +m[2] : inv ? +inv[1] : null;
    var lignesKo = lignes.filter(function (l) { return /^\s*(✗|KO\b|❌)/.test(l); }).map(function (l) { return l.trim().slice(0, 240); });
    var reussi = r.status === 0 && !r.error;
    if (echecs === null) echecs = reussi ? 0 : Math.max(1, lignesKo.length);
    var b = { banc: f, reussi: reussi, passes: passes, echecs: echecs, lignes: lignesKo.slice(0, 40), duree: Date.now() - t0,
        plante: !!r.error || (!reussi && !lignesKo.length && passes === null) ? String(r.error ? r.error.message : lignes.filter(Boolean).slice(-3).join(' | ')).slice(0, 300) : null };
    bilan.push(b);
    if (reussi) ok++; else ko++;
    console.log((reussi ? '✓ ' : '✗ ') + f + ' · ' + (reussi ? (passes !== null ? passes + ' passés' : 'passe') : echecs + ' échec(s)'));
    if (!reussi) b.lignes.slice(0, 6).forEach(function (l) { console.log('    ' + l); });
    if (b.plante) console.log('    (il s\'est arrêté : ' + b.plante + ')');
});
if (process.env.SORTIE) fs.writeFileSync(process.env.SORTIE, JSON.stringify({ date: new Date().toISOString(), bancs: bilan }, null, 1));
console.log('\n' + ok + ' passé(s), ' + ko + ' échec(s) — sur ' + liste.length + ' bancs');
