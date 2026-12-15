// ════════════════════════════════════════════════════════════════════════════
//  🎨 L'ATELIER D'IMAGES (2026-12-14 ; la n° 5 des idées pour le Studio, JOKO :
//  « Oui, cet ordre » — l'idée vient des studios d'images tout-en-un pour MV/MZ).
//  Les personnages qui marchent, les combattants et leurs mouvements, les
//  visages, les animations de combat jouées avec leur son ; recolorer dans un
//  NOUVEAU fichier ; les tailles que MV n'attend pas, signalées.
//
//  Il lit img/ (la taille d'un PNG est lue dans son en-tête, sans l'ouvrir) et
//  n'écrit qu'une chose : une image recolorée, sous un nom neuf, jamais
//  par-dessus un fichier qui existe.
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function configurer(o) { if (o && o.racine) C.racine = o.racine; }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }

// les dossiers, et la taille que MV attend
var DOSSIERS = {
    characters: { nom: 'Personnages', verifier: function (n, w, h) {
        var seul = /^[!]?\$/.test(n);   // « $ » : un seul personnage (3 × 4 images) ; sinon huit (12 × 8)
        if (seul) return w % 3 === 0 && h % 4 === 0 ? null : 'un « $ » se découpe en 3 × 4 : ' + w + ' × ' + h + ' ne tombe pas juste';
        return w % 12 === 0 && h % 8 === 0 ? null : 'huit personnages se découpent en 12 × 8 : ' + w + ' × ' + h + ' ne tombe pas juste (ou il manque « $ » devant le nom)';
    } },
    sv_actors: { nom: 'Combattants', verifier: function (n, w, h) { return w % 9 === 0 && h % 6 === 0 ? null : 'un combattant se découpe en 9 × 6 : ' + w + ' × ' + h + ' ne tombe pas juste'; } },
    sv_enemies: { nom: 'Ennemis', verifier: function () { return null; } },
    faces: { nom: 'Visages', verifier: function (n, w, h) { return w === 576 && h === 288 ? null : (w % 144 === 0 && h % 144 === 0 ? null : 'une planche de visages fait 576 × 288 (144 par visage) : ' + w + ' × ' + h); } },
    animations: { nom: 'Animations', verifier: function (n, w, h) { return w % 192 === 0 && h % 192 === 0 ? null : 'une image d\'animation se découpe en cases de 192 : ' + w + ' × ' + h; } }
};
function taillePNG(f) {
    try {
        var fd = fs.openSync(f, 'r'), b = Buffer.alloc(24);
        fs.readSync(fd, b, 0, 24, 0); fs.closeSync(fd);
        if (b.toString('hex', 0, 8) !== '89504e470d0a1a0a') return null;
        return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    } catch (e) { return null; }
}
// ── où une image sert VRAIMENT (2026-12-14 ; JOKO, sur les 260 ⚠ : « corrige ») : lue dans les champs, jamais
// par le nom seul (« Death », « Jump », « Fall » étaient des SONS du même nom). Gardé tant que data/ ne change pas.
var USAGES = null;
function lireData(n) { try { return JSON.parse(fs.readFileSync(path.join(C.racine, 'data', n), 'utf8').replace(/^﻿/, '')); } catch (e) { return []; } }
function usages() {
    var dd = path.join(C.racine, 'data'), sig = '';
    try { fs.readdirSync(dd).forEach(function (n) { if (/\.json$/i.test(n)) sig += n + fs.statSync(path.join(dd, n)).mtimeMs; }); } catch (e) {}
    if (USAGES && USAGES.sig === sig) return USAGES.v;
    var u = { characters: {}, faces: {}, sv_actors: {}, sv_enemies: {}, animations: {} };
    function noter(d, nom, ou) { if (!nom) return; var l = u[d][nom] = u[d][nom] || []; if (l.length < 8 && l.indexOf(ou) < 0) l.push(ou); }
    var infos = lireData('MapInfos.json');
    function liste(l, ou) {
        (l || []).forEach(function (c) {
            if (c.code === 101) noter('faces', c.parameters[0], ou + ' (message)');
            if (c.code === 322) { noter('characters', c.parameters[1], ou + ' (changer l\'image du héros)'); noter('faces', c.parameters[3], ou + ' (changer l\'image du héros)'); noter('sv_actors', c.parameters[5], ou + ' (changer l\'image du héros)'); }
            if (c.code === 505 && c.parameters[0] && c.parameters[0].code === 41) noter('characters', c.parameters[0].parameters[0], ou + ' (déplacement)');
            if (c.code === 205 && c.parameters[1]) (c.parameters[1].list || []).forEach(function (m) { if (m.code === 41) noter('characters', m.parameters[0], ou + ' (déplacement)'); });
        });
    }
    infos.forEach(function (mi) {
        if (!mi) return;
        var m = lireData('Map' + String(mi.id).padStart(3, '0') + '.json');
        (m.events || []).forEach(function (e) {
            if (!e) return;
            e.pages.forEach(function (p, i) {
                var ou = 'carte ' + mi.id + ' « ' + mi.name + ' » · év. ' + e.id + ' « ' + e.name + ' » · page ' + (i + 1);
                if (p.image && p.image.characterName) noter('characters', p.image.characterName, ou);
                liste(p.list, ou);
            });
        });
    });
    lireData('CommonEvents.json').forEach(function (c) { if (c) liste(c.list, 'événement commun ' + c.id + ' « ' + c.name + ' »'); });
    lireData('Troops.json').forEach(function (t) { if (t) t.pages.forEach(function (p) { liste(p.list, 'troupe ' + t.id + ' « ' + t.name + ' »'); }); });
    lireData('Actors.json').forEach(function (a) { if (!a) return; var ou = 'héros ' + a.id + ' « ' + a.name + ' »'; noter('characters', a.characterName, ou); noter('faces', a.faceName, ou); noter('sv_actors', a.battlerName, ou); });
    lireData('Enemies.json').forEach(function (e) { if (e && e.battlerName) noter('sv_enemies', e.battlerName, 'ennemi ' + e.id + ' « ' + e.name + ' »'); });
    lireData('Animations.json').forEach(function (a) { if (!a) return; var ou = 'animation ' + a.id + ' « ' + a.name + ' »'; noter('animations', a.animation1Name, ou); noter('animations', a.animation2Name, ou); });
    USAGES = { sig: sig, v: u };
    return u;
}

// gardée tant que le dossier ne change pas (une image ajoutée, retirée, remplacée change sa date)
var CACHE = {};
function liste(dossier) {
    var d = DOSSIERS[dossier];
    if (!d) throw erreur('Dossier inconnu.', 404);
    var abs = path.join(C.racine, 'img', dossier);
    if (!fs.existsSync(abs)) return { dossier: dossier, nom: d.nom, images: [] };
    var cle = abs + '|' + fs.statSync(abs).mtimeMs;
    if (!CACHE[dossier] || CACHE[dossier].cle !== cle) CACHE[dossier] = { cle: cle, v: lister(dossier, d, abs) };
    // où chaque image sert (relu si data/ a changé) ; une taille inattendue ne gêne que si l'image sert
    var u = usages()[dossier] || {}, v = CACHE[dossier].v;
    var images = v.images.map(function (i) { return Object.assign({}, i, { sert: u[i.nom] || null }); });
    return { dossier: v.dossier, nom: v.nom, images: images, alertes: v.alertes,
             genantes: images.filter(function (i) { return i.alerte && i.sert; }).length, servent: images.filter(function (i) { return i.sert; }).length };
}
function lister(dossier, d, abs) {
    var images = fs.readdirSync(abs).filter(function (f) { return /\.png$/i.test(f); }).map(function (f) {
        var nom = f.replace(/\.png$/i, ''), t = taillePNG(path.join(abs, f));
        var alerte = !t ? 'ce n\'est pas un PNG lisible' : d.verifier(nom, t.w, t.h);
        return { nom: nom, w: t ? t.w : 0, h: t ? t.h : 0, alerte: alerte || null };
    }).sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); });
    return { dossier: dossier, nom: d.nom, images: images, alertes: images.filter(function (i) { return i.alerte; }).length };
}
function resume() {
    return Object.keys(DOSSIERS).map(function (k) { var l = liste(k); return { dossier: k, nom: DOSSIERS[k].nom, n: l.images.length, alertes: l.alertes, genantes: l.genantes, servent: l.servent }; });
}
// les animations de combat : ce qu'il faut pour les jouer (leurs images, leurs cases, leurs sons)
function animations() {
    var a = [];
    try { a = JSON.parse(fs.readFileSync(path.join(C.racine, 'data', 'Animations.json'), 'utf8').replace(/^﻿/, '')); } catch (e) {}
    return a.filter(function (x) { return x && x.name; }).map(function (x) {
        return { id: x.id, nom: x.name, image1: x.animation1Name, teinte1: x.animation1Hue, image2: x.animation2Name, teinte2: x.animation2Hue,
                 position: x.position, images: x.frames.length, frames: x.frames, timings: x.timings };
    });
}
// recolorer : une image neuve, jamais par-dessus
function nomValide(n) {
    n = String(n || '').trim().replace(/\.png$/i, '');
    if (!n) throw erreur('Donne un nom à la nouvelle image.');
    if (n.length > 80 || /[<>:"\/\\|?*\x00-\x1f]/.test(n) || /^\.|[. ]$/.test(n)) throw erreur('Un nom de fichier sans < > : " / \\ | ? *, ni point au début ou à la fin.');
    if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(n.replace(/^[!$]+/, ''))) throw erreur('« ' + n + ' » est un nom réservé par Windows.');
    return n;
}
function enregistrer(d) {
    if (!DOSSIERS[d.dossier] || d.dossier === 'animations') throw erreur('On ne recolore ici que les personnages, les combattants, les ennemis et les visages.');
    var nom = nomValide(d.nom);
    var m = /^data:image\/png;base64,([A-Za-z0-9+\/=]+)$/.exec(String(d.png || ''));
    if (!m) throw erreur('Ce n\'est pas un PNG.');
    var png = Buffer.from(m[1], 'base64');
    if (png.length < 24 || png.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw erreur('Ce n\'est pas un PNG lisible.');
    var dossier = path.join(C.racine, 'img', d.dossier), cible = (nom + '.png').toLowerCase();
    if (fs.readdirSync(dossier).some(function (f) { return f.toLowerCase() === cible; })) throw erreur('« ' + nom + '.png » existe déjà dans img/' + d.dossier + ' : rien n\'est remplacé. Choisis un autre nom.', 409);
    if (d.source) {
        var s = taillePNG(path.join(dossier, d.source + '.png')), t = { w: png.readUInt32BE(16), h: png.readUInt32BE(20) };
        if (s && (s.w !== t.w || s.h !== t.h)) throw erreur('La nouvelle image n\'a pas la taille de l\'originale (' + t.w + ' × ' + t.h + ' au lieu de ' + s.w + ' × ' + s.h + ').');
    }
    fs.writeFileSync(path.join(dossier, nom + '.png'), png, { flag: 'wx' });
    return { fichier: 'img/' + d.dossier + '/' + nom + '.png', nom: nom, octets: png.length };
}

function route(req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(resume);
    if (!post && sous === '/liste') return sur(function () { return liste(q.get('dossier')); });
    if (!post && sous === '/animations') return sur(function () { return { animations: animations() }; });
    if (post && sous === '/enregistrer') return A.corps(function (d) { A.json(200, enregistrer(d)); });
    A.json(404, { erreur: 'Inconnu.' });
}
module.exports = { configurer: configurer, route: route, liste: liste, usages: usages, resume: resume, animations: animations, enregistrer: enregistrer, taillePNG: taillePNG };
