// tools/rpgmv.js — où est RPG Maker MV sur ce PC (son dossier nwjs-win, le moteur que le « Déploiement » copie).
// ⚠️ OUTIL DE TERMINAL — ne PAS l'ajouter au gestionnaire de plugins du jeu ! Lu par version_pc.js et le Studio (Publier).
'use strict';
var fs = require('fs'), path = require('path');
function dossiersRPGMV() {
    var c = [];
    if (process.env.RPGMV_DIR) c.push(process.env.RPGMV_DIR);
    var pf = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean);
    var steams = pf.map(function (p) { return path.join(p, 'Steam'); });
    steams.forEach(function (s) {
        c.push(path.join(s, 'steamapps', 'common', 'RPG Maker MV'));
        // les autres bibliothèques de Steam (un autre disque)
        try {
            var vdf = fs.readFileSync(path.join(s, 'steamapps', 'libraryfolders.vdf'), 'utf8');
            (vdf.match(/"path"\s+"([^"]+)"/g) || []).forEach(function (l) {
                var p = /"path"\s+"([^"]+)"/.exec(l)[1].replace(/\\\\/g, '\\');
                c.push(path.join(p, 'steamapps', 'common', 'RPG Maker MV'));
            });
        } catch (e) { }
    });
    pf.forEach(function (p) { c.push(path.join(p, 'KADOKAWA', 'RPGMV'), path.join(p, 'RPG Maker MV')); });
    return c;
}
function trouverMoteur() {
    var c = dossiersRPGMV();
    for (var i = 0; i < c.length; i++) {
        var d = path.join(c[i], 'nwjs-win');
        if (fs.existsSync(path.join(d, 'nw.exe')) || fs.existsSync(path.join(d, 'Game.exe'))) return d;
    }
    return null;
}

module.exports = { dossiersRPGMV: dossiersRPGMV, trouverMoteur: trouverMoteur };
