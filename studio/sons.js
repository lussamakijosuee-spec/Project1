// ════════════════════════════════════════════════════════════════════════════
//  🔊 LE GÉNÉRATEUR DE SONS (2026-12-14 ; la n° 6 des idées pour le Studio, JOKO :
//  « Oui, cet ordre » — l'idée vient de sfxr, l'outil libre des bruitages rétro).
//  Le son est fabriqué dans la page (studio/pages/sons.html : le moteur sfxr,
//  réécrit) ; ici, il est enregistré dans audio/se en .ogg et .m4a (les deux que
//  MV lit) par ffmpeg — jamais par-dessus un son qui existe — et ses réglages
//  sont gardés dans studio/sons/<nom>.json pour le rouvrir et le retoucher.
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');
var os = require('os');
var execFile = require('child_process').execFile;

var C = { racine: path.resolve(__dirname, '..') };
function configurer(o) { if (o && o.racine) C.racine = o.racine; }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function SE() { return path.join(C.racine, 'audio', 'se'); }
function REGLAGES() { return path.join(C.racine, 'studio', 'sons'); }

// ffmpeg : STUDIO_FFMPEG, sinon le PATH, sinon là où winget l'a installé (2026-10-17)
var ffmpegTrouve = null;
function ffmpeg(rappel) {
    if (ffmpegTrouve !== null) return rappel(ffmpegTrouve);
    var essais = [process.env.STUDIO_FFMPEG, 'ffmpeg',
        path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'Microsoft', 'WinGet', 'Packages', 'Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe', 'ffmpeg-9.0.1-essentials_build', 'bin', 'ffmpeg.exe')].filter(Boolean);
    (function suivant(i) {
        if (i >= essais.length) { ffmpegTrouve = false; return rappel(false); }
        execFile(essais[i], ['-version'], { windowsHide: true, timeout: 15000 }, function (err) {
            if (err) return suivant(i + 1);
            ffmpegTrouve = essais[i]; rappel(ffmpegTrouve);
        });
    })(0);
}
function nomValide(n) {
    n = String(n || '').trim().replace(/\.(ogg|m4a|wav)$/i, '');
    if (!n) throw erreur('Donne un nom au son.');
    if (!/^[A-Za-z0-9_\- ]{1,60}$/.test(n)) throw erreur('Un nom de son : lettres sans accent, chiffres, espace, _ et - (60 au plus). Il apparaîtra tel quel dans RPG Maker.');
    return n;
}
function existe(nom) {
    var l = (nom + '.').toLowerCase();
    return fs.readdirSync(SE()).filter(function (f) { return f.toLowerCase().indexOf(l) === 0 && /\.(ogg|m4a)$/i.test(f); });
}
function liste() {
    var d = REGLAGES();
    if (!fs.existsSync(d)) return [];
    return fs.readdirSync(d).filter(function (f) { return /\.json$/i.test(f); }).map(function (f) {
        try { var j = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); return { nom: j.nom, quand: j.quand, modele: j.modele || '', present: existe(j.nom).length > 0 }; } catch (e) { return null; }
    }).filter(Boolean).sort(function (a, b) { return String(b.quand).localeCompare(String(a.quand)); });
}
function enregistrer(d, rappel) {
    var nom;
    try { nom = nomValide(d.nom); } catch (e) { return rappel(e); }
    var m = /^data:audio\/wav;base64,([A-Za-z0-9+\/=]+)$/.exec(String(d.wav || ''));
    if (!m) return rappel(erreur('Ce n\'est pas un son (WAV).'));
    var wav = Buffer.from(m[1], 'base64');
    if (wav.length < 44 || wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE') return rappel(erreur('Ce n\'est pas un WAV lisible.'));
    if (wav.length > 20 * 1024 * 1024) return rappel(erreur('Trop long (20 Mo au plus).'));
    var deja = existe(nom);
    if (deja.length) return rappel(erreur('« ' + nom + ' » existe déjà dans audio/se (' + deja.join(', ') + ') : rien n\'est remplacé. Choisis un autre nom.', 409));
    ffmpeg(function (ff) {
        if (!ff) return rappel(erreur('ffmpeg est introuvable sur ce PC : impossible de faire le .ogg et le .m4a.', 409));
        var tmp = path.join(os.tmpdir(), 'studio_son_' + process.pid + '_' + Date.now() + '.wav');
        fs.writeFileSync(tmp, wav);
        var ogg = path.join(SE(), nom + '.ogg'), m4a = path.join(SE(), nom + '.m4a');
        // -n : jamais par-dessus (ffmpeg refuse si le fichier existe)
        execFile(ff, ['-hide_banner', '-loglevel', 'error', '-n', '-i', tmp, '-c:a', 'libvorbis', '-q:a', '5', ogg], { windowsHide: true, timeout: 60000 }, function (e1) {
            if (e1) { try { fs.unlinkSync(tmp); } catch (x) {} return rappel(erreur('ffmpeg n\'a pas pu faire le .ogg : ' + e1.message, 500)); }
            execFile(ff, ['-hide_banner', '-loglevel', 'error', '-n', '-i', tmp, '-c:a', 'aac', '-b:a', '160k', m4a], { windowsHide: true, timeout: 60000 }, function (e2) {
                try { fs.unlinkSync(tmp); } catch (x) {}
                if (e2) return rappel(erreur('ffmpeg n\'a pas pu faire le .m4a : ' + e2.message, 500));
                fs.mkdirSync(REGLAGES(), { recursive: true });
                fs.writeFileSync(path.join(REGLAGES(), nom + '.json'), JSON.stringify({ nom: nom, quand: new Date().toISOString(), modele: String(d.modele || '').slice(0, 30), reglages: d.reglages || {} }, null, 1) + '\n');
                rappel(null, { nom: nom, fichiers: ['audio/se/' + nom + '.ogg', 'audio/se/' + nom + '.m4a'], octets: fs.statSync(ogg).size + fs.statSync(m4a).size });
            });
        });
    });
}
function reglages(nom) {
    var f = path.join(REGLAGES(), nomValide(nom) + '.json');
    if (!fs.existsSync(f)) throw erreur('Ce son n\'a pas été fait ici.', 404);
    return JSON.parse(fs.readFileSync(f, 'utf8'));
}

function route(req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    if (!post && sous === '') return ffmpeg(function (ff) { A.json(200, { ffmpeg: !!ff, sons: liste() }); });
    if (!post && sous === '/reglages') { try { return A.json(200, reglages(q.get('nom'))); } catch (e) { return A.ko(e); } }
    if (post && sous === '/enregistrer') return A.corps(function (d) { enregistrer(d, A.rappel); });
    A.json(404, { erreur: 'Inconnu.' });
}
module.exports = { configurer: configurer, route: route, enregistrer: enregistrer, liste: liste, ffmpeg: ffmpeg, _oublierFfmpeg: function () { ffmpegTrouve = null; } };
