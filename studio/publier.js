// ============================================================================
//  PUBLIER — studio/publier.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Deux
//  boutons et ce qu'il faut savoir avant de les presser :
//    · 🌐 Mettre en ligne — tools/publier_en_ligne.js (comme PUBLIER_EN_LIGNE.bat),
//      lancé comme une tâche du Studio (sa sortie se lit dans la page) ;
//    · 💻 La version PC — tools/version_pc.js : le jeu seul (ce qu'il cite), le
//      moteur de RPG Maker MV de ce PC (Game.exe), CREDITS.txt, un .zip.
//  Avant : la version en ligne (version.txt) contre celle du projet, ce qui
//  n'est pas encore enregistré, RPG Maker ouvert, où est RPG Maker.
//  Rien n'est écrit dans le projet : les deux outils écrivent dans dist/.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path'), cp = require('child_process');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
var ADRESSE = process.env.STUDIO_ADRESSE_JEU || 'https://lussamakijosuee-spec.github.io/Project1-jeu/';

function tete() {
    var r = cp.spawnSync('git', ['rev-parse', 'HEAD'], { cwd: C.racine, encoding: 'utf8', windowsHide: true });
    return r.status === 0 ? r.stdout.trim() : null;
}
function enLigne() {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 6000);
    return fetch(ADRESSE + 'version.txt?v=' + Date.now(), { cache: 'no-store', signal: ctl.signal }).then(function (r) {
        clearTimeout(t);
        if (!r.ok) return { joignable: true, version: null, erreur: 'version.txt : ' + r.status };
        return r.text().then(function (x) {
            return { joignable: true, version: (/commit (\S+)/.exec(x) || [])[1] || null, construite: (/construite le (\S+)/.exec(x) || [])[1] || null };
        });
    }).catch(function (e) { clearTimeout(t); return { joignable: false, erreur: e.name === 'AbortError' ? 'pas de réponse en 6 s' : e.message }; });
}
function versionPC() {
    var d = F('dist', 'pc');
    if (!fs.existsSync(path.join(d, 'LISEZ-MOI.txt'))) return null;
    var zip = d + '.zip';
    return { dossier: d, date: fs.statSync(path.join(d, 'LISEZ-MOI.txt')).mtimeMs, jeu: fs.existsSync(path.join(d, 'Game.exe')),
        zip: fs.existsSync(zip) ? { chemin: zip, taille: fs.statSync(zip).size } : null };
}
function moteur() { try { delete require.cache[require.resolve('../tools/rpgmv.js')]; return require('../tools/rpgmv.js').trouverMoteur(); } catch (e) { return null; } }

function etat(rappel) {
    var r = { adresse: ADRESSE, tete: tete(), pc: versionPC(), moteur: moteur(), outils: {
        enLigne: fs.existsSync(F('tools', 'publier_en_ligne.js')), pc: fs.existsSync(F('tools', 'version_pc.js')) } };
    try { var v = require('./versions.js'); if (v.C.racine === C.racine) { var e = v.etat(); r.changements = e.depot ? e.changements.length : null; r.github = e.depot ? e.github : null; } } catch (e) { r.changements = null; }
    var P = require('./panneau.js');
    r.taches = P.lesTaches().filter(function (t) { return t.genre === 'publier'; }).slice(0, 5);
    P.quandFerme(function (ouvert) {
        r.editeurOuvert = !!ouvert;
        enLigne().then(function (l) { r.enLigne = l; r.aJour = !!(l.version && r.tete && l.version === r.tete); rappel(null, r); });
    });
}
function lancer(sorte, o, P) {
    o = o || {};
    var occupe = P.lesTaches().filter(function (t) { return t.genre === 'publier' && (t.etat === 'en cours' || t.etat === 'attente'); })[0];
    if (occupe) throw erreur('« ' + occupe.titre + ' » est déjà en cours : attends qu\'elle finisse.', 409);
    var env = { VERSION_RACINE: C.racine };
    if (sorte === 'enligne') {
        if (!fs.existsSync(F('tools', 'publier_en_ligne.js'))) throw erreur('tools/publier_en_ligne.js est introuvable.', 404);
        return P.lancerTache({ genre: 'publier', titre: '🌐 Mettre le jeu en ligne', env: env, script: F('tools', 'publier_en_ligne.js') });
    }
    if (sorte === 'pc') {
        if (!fs.existsSync(F('tools', 'version_pc.js'))) throw erreur('tools/version_pc.js est introuvable.', 404);
        var d = String(o.rpgmv || '').trim();
        if (d) {
            if (!fs.existsSync(path.join(d, 'nwjs-win'))) throw erreur('Ce dossier n\'a pas de « nwjs-win » : ce n\'est pas le dossier de RPG Maker MV (celui qui a RPGMV.exe).', 400);
            env.RPGMV_DIR = d;
        }
        return P.lancerTache({ genre: 'publier', titre: '💻 La version PC', env: env, script: F('tools', 'version_pc.js') });
    }
    throw erreur('Inconnu : ' + sorte, 404);
}
function ouvrir() {
    var d = F('dist');
    if (process.platform !== 'win32') throw erreur('Ouvrir le dossier ne marche que sur Windows : il est dans ' + d, 400);
    cp.spawn('explorer.exe', [fs.existsSync(path.join(d, 'pc')) ? path.join(d, 'pc') : d], { detached: true, stdio: 'ignore', windowsHide: false }).unref();
    return { ouvert: d };
}

module.exports = { configurer: function (o) { Object.assign(C, o); return C; }, C: C, etat: etat, lancer: lancer };
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST';
    if (!post && sous === '') return etat(A.rappel);
    if (post && (sous === '/enligne' || sous === '/pc')) return A.corps(function (d) { try { A.json(200, lancer(sous.slice(1), d, A.panneau)); } catch (e) { A.ko(e); } });
    if (post && sous === '/ouvrir') { try { return A.json(200, ouvrir()); } catch (e) { return A.ko(e); } }
    A.json(404, { erreur: 'Inconnu.' });
};
