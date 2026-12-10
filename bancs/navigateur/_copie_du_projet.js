/*
 * UNE COPIE DU PROJET, POUR LES BANCS DU STUDIO
 * ---------------------------------------------------------------------------
 * Les outils du Studio écrivent dans le projet. Leurs bancs travaillent sur une
 * copie, dans un dossier temporaire : tout est RELIÉ au vrai projet (lecture),
 * sauf les dossiers qu'on « ouvre » (de vrais dossiers, dont chaque entrée est
 * reliée à son tour) et les fichiers qu'on « copie » (on peut les écrire sans
 * toucher le vrai). Le vrai projet n'est jamais écrit.
 *
 *   var copie = require('./_copie_du_projet.js')({
 *       ouvrir: ['js', 'js/plugins', 'data', 'studio', 'bancs'],
 *       copier: ['js/plugins.js', 'data/Enemies.json', 'studio/fiches.json'],
 *       sauf: ['studio/historique.json']           // ni relié ni copié
 *   });
 *   copie.racine, copie.F('data', 'Enemies.json'), copie.nettoyer()
 *   copie.serveur()  → le Studio lancé sur la copie (port libre) : { port, S, fermer }
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os');
var RACINE = path.resolve(__dirname, '..', '..');

module.exports = function (o) {
    o = o || {};
    var ouvrir = {}, copier = {}, sauf = {};
    (o.ouvrir || []).forEach(function (d) { ouvrir[d] = 1; d.split('/').reduce(function (a, p) { a = a ? a + '/' + p : p; ouvrir[a] = 1; return a; }, ''); });
    (o.copier || []).forEach(function (f) { copier[f] = 1; });
    (o.sauf || []).concat(['.git', 'node_modules', 'dist']).forEach(function (f) { sauf[f] = 1; });
    var TMP = fs.mkdtempSync(path.join(os.tmpdir(), (o.nom || 'banc_studio') + '_'));
    function relier(src, dst) {
        try { fs.symlinkSync(src, dst, fs.statSync(src).isDirectory() ? 'junction' : 'file'); }
        catch (e) { fs.cpSync(src, dst, { recursive: true }); }
    }
    function monter(rel) {
        var src = path.join(RACINE, rel), dst = path.join(TMP, rel);
        fs.mkdirSync(dst, { recursive: true });
        fs.readdirSync(src).forEach(function (n) {
            var r = rel ? rel + '/' + n : n;
            if (sauf[r]) return;
            if (ouvrir[r] && fs.statSync(path.join(src, n)).isDirectory()) return monter(r);
            if (copier[r]) return fs.copyFileSync(path.join(src, n), path.join(dst, n));
            relier(path.join(src, n), path.join(dst, n));
        });
    }
    monter('');
    var copie = {
        racine: TMP,
        F: function () { return path.join.apply(path, [TMP].concat([].slice.call(arguments))); },
        vrai: function () { return path.join.apply(path, [RACINE].concat([].slice.call(arguments))); },
        nettoyer: function () { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {} },
        // le Studio sur la copie (à appeler une seule fois par processus : serveur.js lit ses réglages en se chargeant)
        serveur: function () {
            process.env.STUDIO_RACINE = TMP;
            process.env.STUDIO_SAUVEGARDES = path.join(TMP, '_sauvegardes');
            process.env.STUDIO_EDITEUR = '_aucun_editeur_du_banc.exe';
            var S = require(path.join(RACINE, 'studio', 'serveur.js'));
            S.panneau.C._editeurOuvert = false;
            return new Promise(function (ok) {
                S.serveur.listen(0, '127.0.0.1', function () {
                    var port = S.serveur.address().port;
                    S.panneau.configurer({ port: port });
                    ok({ port: port, S: S, fermer: function () { S.serveur.close(); } });
                });
            });
        }
    };
    return copie;
};

// ── petites aides communes ──────────────────────────────────────────────────
module.exports.requete = function (port, methode, chemin, corps) {
    var http = require('http');
    return new Promise(function (ok, ko) {
        var d = corps === undefined ? null : Buffer.from(JSON.stringify(corps));
        var r = http.request({ host: '127.0.0.1', port: port, path: chemin, method: methode, agent: false, headers: d ? { 'Content-Type': 'application/json', 'Content-Length': d.length } : {} }, function (res) {
            var b = []; res.on('data', function (c) { b.push(c); }); res.on('end', function () {
                var t = Buffer.concat(b).toString('utf8'), j = null; try { j = JSON.parse(t); } catch (e) {}
                ok({ code: res.statusCode, json: j, texte: t });
            });
        });
        r.on('error', ko); if (d) r.write(d); r.end();
    });
};
module.exports.attendre = function (f, ms, pas) {
    return new Promise(function (ok, ko) {
        var t0 = Date.now();
        (function v() { Promise.resolve().then(f).then(function (r) { if (r) return ok(r); if (Date.now() - t0 > ms) return ko(new Error('délai dépassé')); setTimeout(v, pas || 300); }, function (e) { if (Date.now() - t0 > ms) return ko(e); setTimeout(v, pas || 300); }); })();
    });
};
module.exports.compteur = function () {
    var c = { ok: 0, ko: 0, echecs: [] };
    c.verifier = function (cond, texte, detail) {
        if (cond) { c.ok++; console.log('  ✓ ' + texte); }
        else { c.ko++; c.echecs.push(texte); console.log('  ✗ ' + texte + (detail !== undefined ? '  — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 300) : '')); }
    };
    c.titre = function (t) { console.log('\n' + t); };
    c.fin = function () {
        console.log('\n' + '='.repeat(70) + '\n  ' + c.ok + ' contrôles passés · ' + c.ko + ' échec(s)\n' + '='.repeat(70));
        if (c.echecs.length) console.log('  ' + c.echecs.join('\n  '));
        process.exit(c.ko ? 1 : 0);
    };
    return c;
};
