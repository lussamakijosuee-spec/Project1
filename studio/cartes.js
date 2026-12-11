// ============================================================================
//  LES CARTES — studio/cartes.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-11, sur les idées pour les images et les cartes : la photo de
//  chaque carte (dessinée par le moteur de RPG Maker lui-même, dans la page),
//  les calques, les épingles, trouver, l'atlas (qui mène où), l'avant / après.
//  En lecture seule pour le jeu : rien n'est écrit dans data/. Les épingles
//  sont les notes de JOKO, dans studio/epingles.json.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function nomFichier(id) { return 'Map' + String(id).padStart(3, '0') + '.json'; }
function carte(id) { var f = F('data', nomFichier(id)); if (!fs.existsSync(f)) throw erreur('Pas de carte n° ' + id + '.', 404); return lireJ(f); }
function infos() { return lireJ(F('data', 'MapInfos.json')); }
var medecin = null;
function ou(lieu) { medecin = medecin || require('./medecin.js'); return medecin.ouCorriger(lieu); }

// ── un cache par signature (data/ ne change pas souvent) ───────────────────
var cache = null;
function signature() {
    return fs.readdirSync(F('data')).filter(function (f) { return /^Map\d+\.json$|^MapInfos\.json$|^CommonEvents\.json$|^System\.json$/.test(f); })
        .map(function (f) { return f + fs.statSync(F('data', f)).mtimeMs; }).join(',');
}
function toutes() {
    var s = signature();
    if (cache && cache.sig === s) return cache;
    var mi = infos(), cartes = {};
    mi.forEach(function (m) { if (!m) return; try { cartes[m.id] = carte(m.id); } catch (e) { } });
    cache = { sig: s, infos: mi, cartes: cartes, sys: lireJ(F('data', 'System.json')) };
    return cache;
}

// ── ce que dit une page ─────────────────────────────────────────────────────
var DECLENCHEURS = ['Touche Action', 'Contact du joueur', 'Contact de l\'événement', 'Démarrage auto', 'Processus parallèle'];
function conditions(c, sys) {
    var l = [];
    if (c.switch1Valid) l.push('Interrupteur ' + c.switch1Id + ' « ' + (sys.switches[c.switch1Id] || '') + ' »');
    if (c.switch2Valid) l.push('Interrupteur ' + c.switch2Id + ' « ' + (sys.switches[c.switch2Id] || '') + ' »');
    if (c.variableValid) l.push('Variable ' + c.variableId + ' « ' + (sys.variables[c.variableId] || '') + ' » ≥ ' + c.variableValue);
    if (c.selfSwitchValid) l.push('Auto-interrupteur ' + c.selfSwitchCh);
    if (c.itemValid) l.push('Objet ' + c.itemId);
    if (c.actorValid) l.push('Héros ' + c.actorId);
    return l;
}
function sansCodes(t) { return String(t).replace(/\\n<([^>]*)>/gi, '$1 : ').replace(/\\[A-Za-z]+\[[^\]]*\]/g, '').replace(/\\[{}.|!><^$]/g, '').replace(/<[^>]{1,30}>/g, '').trim(); }
function textes(list) {
    var t = [], qui = '';
    (list || []).forEach(function (c) {
        if (c.code === 101) qui = c.parameters[4] || '';
        if (c.code === 401) t.push((qui ? qui + ' : ' : '') + sansCodes(c.parameters[0]));
        if (c.code === 102) t.push('▸ ' + c.parameters[0].join(' / '));
    });
    return t;
}
function transferts(list) {
    var t = [];
    (list || []).forEach(function (c, i) {
        if (c.code === 201) t.push(c.parameters[0] === 0 ? { vers: c.parameters[1], x: c.parameters[2], y: c.parameters[3], ligne: i + 1 } : { variable: true, ligne: i + 1 });
    });
    return t;
}
function resumeEvenement(e, idCarte, nomCarte, sys) {
    return {
        id: e.id, nom: e.name, x: e.x, y: e.y, note: e.note || '',
        ou: ou('Carte ' + idCarte + ' « ' + nomCarte + ' » év.' + e.id + ' « ' + e.name + ' »'),
        pages: e.pages.map(function (p, i) {
            return { n: i + 1, conditions: conditions(p.conditions, sys), image: p.image, declencheur: DECLENCHEURS[p.trigger] || '', commandes: p.list.length - 1,
                textes: textes(p.list).slice(0, 6), transferts: transferts(p.list), traversable: p.through, priorite: p.priorityType };
        })
    };
}

// ── la liste ────────────────────────────────────────────────────────────────
function liste() {
    var T = toutes(), ep = epingles();
    return T.infos.filter(Boolean).map(function (m) {
        var c = T.cartes[m.id] || {};
        var evs = (c.events || []).filter(Boolean);
        return { id: m.id, nom: m.name, parent: m.parentId, ordre: m.order, affiche: c.displayName || '', largeur: c.width, hauteur: c.height, tileset: c.tilesetId,
            evenements: evs.length, epingles: ep.filter(function (p) { return p.carte === m.id && !p.fait; }).length };
    }).sort(function (a, b) { return a.ordre - b.ordre; });
}
function detail(id) {
    var T = toutes(), c = T.cartes[id]; if (!c) throw erreur('Pas de carte n° ' + id + '.', 404);
    var m = T.infos[id] || { name: '' };
    var ts = lireJ(F('data', 'Tilesets.json'))[c.tilesetId] || {};
    var noms = {}; T.infos.forEach(function (x) { if (x) noms[x.id] = x.name; });
    return {
        id: id, nom: m.name, affiche: c.displayName, largeur: c.width, hauteur: c.height, tileset: { id: c.tilesetId, nom: ts.name, images: ts.tilesetNames },
        parallaxe: c.parallaxName, musique: c.autoplayBgm ? c.bgm.name : '', note: c.note,
        ou: ou('Carte ' + id + ' « ' + m.name + ' »') || 'Liste des cartes (en bas à gauche dans RPG Maker) → « ' + m.name + ' » → clic droit → Propriétés',
        evenements: c.events.filter(Boolean).map(function (e) {
            var r = resumeEvenement(e, id, m.name, T.sys);
            r.pages.forEach(function (p) { p.transferts.forEach(function (t) { if (t.vers) t.nom = noms[t.vers] || '?'; }); });
            return r;
        }),
        epingles: epingles().filter(function (p) { return p.carte === id; }),
        arrivees: atlas().liens.filter(function (l) { return l.vers === id && l.de !== id; })
    };
}

// ── l'atlas : qui mène où ──────────────────────────────────────────────────
function atlas() {
    var T = toutes(), liens = [];
    function parcourir(list, de, quoi) {
        (list || []).forEach(function (c) { if (c.code === 201 && c.parameters[0] === 0) liens.push(Object.assign({ de: de, vers: c.parameters[1], x: c.parameters[2], y: c.parameters[3] }, quoi)); });
    }
    Object.keys(T.cartes).forEach(function (id) {
        id = Number(id);
        T.cartes[id].events.forEach(function (e) { if (e) e.pages.forEach(function (p, i) { parcourir(p.list, id, { ev: e.id, nom: e.name, ex: e.x, ey: e.y, page: i + 1 }); }); });
    });
    var ce = lireJ(F('data', 'CommonEvents.json'));
    ce.forEach(function (e) { if (e) parcourir(e.list, 0, { evenementCommun: e.id, nom: e.name }); });
    var noeuds = T.infos.filter(Boolean).map(function (m) { var c = T.cartes[m.id] || {}; return { id: m.id, nom: m.name, parent: m.parentId, largeur: c.width, hauteur: c.height }; });
    var existe = {}; noeuds.forEach(function (n) { existe[n.id] = 1; });
    liens.forEach(function (l) { if (!existe[l.vers]) l.introuvable = true; });
    var depart = T.sys.startMapId;
    // les cartes qu'on n'atteint pas depuis le départ par un passage
    var vues = {}, file = [depart]; vues[depart] = 1;
    while (file.length) { var x = file.shift(); liens.forEach(function (l) { if ((l.de === x || l.de === 0) && !vues[l.vers]) { vues[l.vers] = 1; file.push(l.vers); } }); }
    noeuds.forEach(function (n) { n.atteinte = !!vues[n.id]; n.depart = n.id === depart; });
    // les cartes de démonstration et d'atelier : hors de l'arbre de la carte de départ, ou « ■ ★ ✎ », « MAPnnn », « (DÉMO) »
    var parId = {}; T.infos.forEach(function (m) { if (m) parId[m.id] = m; });
    function racine(id) { var m = parId[id], n = 0; while (m && m.parentId && parId[m.parentId] && n++ < 99) m = parId[m.parentId]; return m ? m.id : id; }
    var rd = racine(depart);
    noeuds.forEach(function (n) { n.demo = racine(n.id) !== rd || /^[■★✎]|^MAP\d+$|\(DÉMO\)/.test(n.nom); });
    return { noeuds: noeuds, liens: liens, depart: depart };
}

// ── trouver ─────────────────────────────────────────────────────────────────
function trouver(q) {
    q = String(q || '').trim().toLowerCase();
    if (q.length < 2) return [];
    var T = toutes(), r = [], nq = Number(q);
    var estNombre = /^\d+$/.test(q);
    Object.keys(T.cartes).forEach(function (id) {
        id = Number(id); var m = T.infos[id] || {}, c = T.cartes[id];
        c.events.forEach(function (e) {
            if (!e || r.length >= 400) return;
            function ajouter(page, ligne, quoi, texte) {
                r.push({ carte: id, nomCarte: m.name, ev: e.id, nom: e.name, x: e.x, y: e.y, page: page, ligne: ligne, quoi: quoi, extrait: String(texte).slice(0, 200),
                    ou: ou('Carte ' + id + ' « ' + m.name + ' » év.' + e.id + ' « ' + e.name + ' »' + (page ? ' p' + page + ' ligne ' + ligne : '')) });
            }
            if (e.name.toLowerCase().indexOf(q) >= 0) ajouter(0, 0, 'nom', e.name);
            if ((e.note || '').toLowerCase().indexOf(q) >= 0) ajouter(0, 0, 'note', e.note);
            e.pages.forEach(function (p, pi) {
                if (p.image.characterName && p.image.characterName.toLowerCase().indexOf(q) >= 0) ajouter(pi + 1, 0, 'image', p.image.characterName);
                var cnd = p.conditions;
                if (estNombre && ((cnd.switch1Valid && cnd.switch1Id === nq) || (cnd.switch2Valid && cnd.switch2Id === nq))) ajouter(pi + 1, 0, 'condition', 'Interrupteur ' + nq);
                if (estNombre && cnd.variableValid && cnd.variableId === nq) ajouter(pi + 1, 0, 'condition', 'Variable ' + nq);
                p.list.forEach(function (cm, li) {
                    var t = null, quoi = '';
                    if ([401, 405].indexOf(cm.code) >= 0) { t = cm.parameters[0]; quoi = 'texte'; }
                    else if (cm.code === 101 && cm.parameters[4]) { t = cm.parameters[4]; quoi = 'nom'; }
                    else if (cm.code === 102) { t = cm.parameters[0].join(' / '); quoi = 'choix'; }
                    else if (cm.code === 356) { t = cm.parameters[0]; quoi = 'commande'; }
                    else if (cm.code === 355 || cm.code === 655) { t = cm.parameters[0]; quoi = 'script'; }
                    else if (cm.code === 108 || cm.code === 408) { t = cm.parameters[0]; quoi = 'commentaire'; }
                    else if (estNombre && cm.code === 121 && nq >= cm.parameters[0] && nq <= cm.parameters[1]) { t = 'Interrupteur ' + nq + (cm.parameters[2] === 0 ? ' : ON' : ' : OFF'); quoi = 'interrupteur'; }
                    else if (estNombre && cm.code === 122 && nq >= cm.parameters[0] && nq <= cm.parameters[1]) { t = 'Variable ' + nq; quoi = 'variable'; }
                    else if (estNombre && cm.code === 201 && cm.parameters[0] === 0 && cm.parameters[1] === nq) { t = 'Transfert vers la carte ' + nq; quoi = 'transfert'; }
                    if (t !== null && (quoi === 'interrupteur' || quoi === 'variable' || quoi === 'transfert' || String(t).toLowerCase().indexOf(q) >= 0)) ajouter(pi + 1, li + 1, quoi, t);
                });
            });
        });
    });
    return r;
}

// ── les épingles (les notes de JOKO sur ses cartes) ────────────────────────
function fichierEpingles() { return F('studio', 'epingles.json'); }
function epingles() { try { return lireJ(fichierEpingles()).epingles || []; } catch (e) { return []; } }
function ecrireEpingles(l) { fs.writeFileSync(fichierEpingles(), JSON.stringify({ epingles: l }, null, 1) + '\n'); }
var COULEURS = ['jaune', 'rouge', 'vert', 'bleu', 'violet'];
function epingler(d) {
    var l = epingles(), action = d.action || 'ajouter';
    if (action === 'ajouter') {
        var id = Number(d.carte), x = Number(d.x), y = Number(d.y);
        var c = toutes().cartes[id]; if (!c) throw erreur('Pas de carte n° ' + d.carte + '.', 404);
        if (!(x >= 0 && y >= 0 && x < c.width && y < c.height)) throw erreur('Case hors de la carte.');
        var texte = String(d.texte || '').trim(); if (!texte) throw erreur('Une épingle sans texte ?');
        var p = { id: l.reduce(function (m, e) { return Math.max(m, e.id); }, 0) + 1, carte: id, x: x, y: y, texte: texte.slice(0, 2000), couleur: COULEURS.indexOf(d.couleur) >= 0 ? d.couleur : 'jaune', fait: false, date: new Date().toISOString().slice(0, 10) };
        l.push(p); ecrireEpingles(l); return p;
    }
    var e = l.filter(function (x) { return x.id === Number(d.id); })[0];
    if (!e) throw erreur('Pas d\'épingle n° ' + d.id + '.', 404);
    if (action === 'retirer') { l = l.filter(function (x) { return x !== e; }); ecrireEpingles(l); return { retiree: e.id }; }
    if (action === 'modifier') {
        if (d.texte !== undefined) { var t = String(d.texte).trim(); if (!t) throw erreur('Une épingle sans texte ?'); e.texte = t.slice(0, 2000); }
        if (d.couleur !== undefined && COULEURS.indexOf(d.couleur) >= 0) e.couleur = d.couleur;
        if (d.fait !== undefined) e.fait = !!d.fait;
        if (d.x !== undefined) { e.x = Number(d.x); e.y = Number(d.y); }
        ecrireEpingles(l); return e;
    }
    throw erreur('Action inconnue : ' + action);
}

// ── avant / après (les versions de git) ────────────────────────────────────
function V() { var v = require('./versions.js'); if (v.C.racine !== C.racine) v.configurer({ racine: C.racine }); return v; }
function historique(id) {
    var v = V(); if (!v.estDepot()) return { depot: false, versions: [] };
    var r = v.git(['log', '-n', '25', '--format=%H%x09%ad%x09%s', '--date=format:%Y-%m-%d %H:%M', '--', 'data/' + nomFichier(id)]);
    return { depot: true, versions: (r.ok ? r.sortie : '').split('\n').filter(Boolean).map(function (l) { var p = l.split('\t'); return { sha: p[0], date: p[1], message: p.slice(2).join('\t') }; }) };
}
function comparer(a, b) {
    // a = l'ancienne, b = l'actuelle
    var cases = [], w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
    if (a.width === b.width && a.height === b.height) {
        var n = a.width * a.height;
        for (var i = 0; i < n; i++) {
            var couches = [];
            for (var z = 0; z < 6; z++) if ((a.data[z * n + i] || 0) !== (b.data[z * n + i] || 0)) couches.push(z);
            if (couches.length) cases.push([i % a.width, Math.floor(i / a.width), couches]);
        }
    }
    var parA = {}, parB = {};
    a.events.forEach(function (e) { if (e) parA[e.id] = e; });
    b.events.forEach(function (e) { if (e) parB[e.id] = e; });
    var ajoutes = [], retires = [], deplaces = [], changes = [];
    Object.keys(parB).forEach(function (k) {
        var e = parB[k], o = parA[k];
        if (!o) return ajoutes.push({ id: e.id, nom: e.name, x: e.x, y: e.y });
        if (o.x !== e.x || o.y !== e.y) deplaces.push({ id: e.id, nom: e.name, x: e.x, y: e.y, avantX: o.x, avantY: o.y });
        var quoi = [];
        if (o.name !== e.name) quoi.push('nom « ' + o.name + ' » → « ' + e.name + ' »');
        if (o.pages.length !== e.pages.length) quoi.push(o.pages.length + ' → ' + e.pages.length + ' pages');
        else if (JSON.stringify(o.pages) !== JSON.stringify(e.pages)) {
            e.pages.forEach(function (p, i) { if (JSON.stringify(p) !== JSON.stringify(o.pages[i])) quoi.push('page ' + (i + 1)); });
        }
        if ((o.note || '') !== (e.note || '')) quoi.push('note');
        if (quoi.length) changes.push({ id: e.id, nom: e.name, x: e.x, y: e.y, quoi: quoi });
    });
    Object.keys(parA).forEach(function (k) { if (!parB[k]) { var o = parA[k]; retires.push({ id: o.id, nom: o.name, x: o.x, y: o.y }); } });
    return { tailleAvant: [a.width, a.height], tailleApres: [b.width, b.height], memeTaille: a.width === b.width && a.height === b.height, cases: cases,
        ajoutes: ajoutes, retires: retires, deplaces: deplaces, changes: changes, w: w, h: h };
}
function avant(id, sha) {
    sha = String(sha || 'HEAD');
    if (sha !== 'HEAD' && !/^[0-9a-f]{4,40}$/i.test(sha)) throw erreur('Version inconnue : ' + sha);
    var v = V(); if (!v.estDepot()) throw erreur('Le projet n\'est pas un dépôt git : pas de versions à comparer.', 400);
    var r = v.git(['show', sha + ':data/' + nomFichier(id)]);
    if (!r.ok) throw erreur('La carte n° ' + id + ' n\'existait pas dans cette version.', 404);
    var ancienne = JSON.parse(String(r.sortie).replace(/^﻿/, ''));
    return { sha: sha, ancienne: ancienne, difference: comparer(ancienne, carte(id)) };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); cache = null; return C; }, C: C,
    liste: liste, detail: detail, atlas: atlas, trouver: trouver, epingles: epingles, epingler: epingler, historique: historique, avant: avant, comparer: comparer
};
module.exports.route = function (req, res, sous, url, A) {
    var q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method === 'POST') {
        if (sous === '/epingles') return A.corps(function (d) { sur(function () { return epingler(d); }); });
        return A.json(404, { erreur: 'Inconnu.' });
    }
    if (sous === '') return sur(liste);
    if (sous === '/carte') return sur(function () { return detail(Number(q.get('id'))); });
    if (sous === '/atlas') return sur(atlas);
    if (sous === '/trouver') return sur(function () { return trouver(q.get('q')); });
    if (sous === '/epingles') return sur(epingles);
    if (sous === '/historique') return sur(function () { return historique(Number(q.get('id'))); });
    if (sous === '/avant') return sur(function () { return avant(Number(q.get('id')), q.get('sha')); });
    A.json(404, { erreur: 'Inconnu.' });
};
