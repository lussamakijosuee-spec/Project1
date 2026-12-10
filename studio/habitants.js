// ============================================================================
//  LES HABITANTS — studio/habitants.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Les PNJ
//  sont écrits dans bancs/outils/habitants/ (des fichiers .js : un lot, une fiche
//  OC, la situation, la refonte) et posés dans les cartes par
//  bancs/outils/poser_les_habitants.js. Ce module les ouvre sans toucher au code :
//    · la liste : chaque habitant, sa carte, s'il est posé ou laissé (et pourquoi) ;
//    · sa fiche telle qu'elle sera posée, chaque texte modifiable — une retouche
//      va dans habitants/retouches.json, posée PAR-DESSUS les fichiers .js (on
//      ne réécrit jamais leur code ; « ↺ » rend le texte d'origine) ;
//    · l'aperçu : les boîtes de dialogue telles que le jeu les montrera ;
//    · une personne neuve, sur un événement que JOKO a posé lui-même dans RPG
//      Maker (une page vide) : habitants/studio_fiches.json ;
//    · « Essayer » : l'outil pose la fiche dans un dossier à part, le jeu de
//      l'essai lit cette carte-là, on y parle à la personne ; rien n'est écrit ;
//    · « Poser » : seulement les cartes qui changent, jamais tant que RPG Maker
//      est ouvert, une copie avant, un lot que « ↶ Annuler » défait.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
var panneau = null;
function P() { return panneau || (panneau = require('./panneau.js')); }
function HAB() { return F('bancs', 'outils', 'habitants'); }
function OUTIL() { return F('bancs', 'outils', 'poser_les_habitants.js'); }
function lireJ(f, def) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return def; } }
function nomCarte(n) { return String(n).padStart(3, '0'); }

// ── l'outil de pose, lancé à part ───────────────────────────────────────────
function lancerOutil(args) {
    var r = cp.spawnSync(process.execPath, [OUTIL()].concat(args), { cwd: C.racine, encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
    return { code: r.status, sortie: String(r.stdout || '') + String(r.stderr || '') };
}
var TMP = null;
function tmp() { return TMP || (TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio_habitants_'))); }
function tout(fiches) {
    if (!fs.existsSync(OUTIL())) throw erreur('bancs/outils/poser_les_habitants.js est introuvable.', 404);
    var f = path.join(tmp(), 'fiches_' + Date.now() + '_' + Math.random().toString(36).slice(2) + '.json');
    var r = lancerOutil(['--json', f].concat(fiches ? ['--fiches', fiches] : []));
    if (r.code !== 0 || !fs.existsSync(f)) throw erreur('L\'outil des habitants a échoué : ' + r.sortie.split('\n').filter(Boolean).slice(-3).join(' · '), 500);
    var j = lireJ(f, { habitants: [] }); try { fs.unlinkSync(f); } catch (e) { }
    return j;
}

// ── ce qui se modifie dans une fiche ────────────────────────────────────────
var SAUTER = { carte: 1, ev: 1, page: 1, muet: 1, _lot: 1, tags: 1, visage: 1, accord: 1, cmds: 1, si: 1, garder: 1, saisonnieres: 1, avant: 1, apresAccueil: 1, annonceAnniversaires: 1, nom: 1, evenement: 1 };
var NOMS = {
    role: 'Son rôle', voix: 'Sa voix (une note pour toi)', murmure: 'Son murmure (la bulle au-dessus de lui)', horaire: 'Ses heures (« 8-18 »)',
    premiere: 'La première rencontre', bonjour: 'Bonjour, selon le moment', bonjourTous: 'Bonjour, à tout moment', saisons: 'Selon la saison',
    discuter: 'Discuter', nouvelles: 'Des nouvelles', aurevoir: 'Au revoir', perso: 'Ses confidences', paliers: 'selon l\'amitié', titre: 'le titre',
    meteo: 'Selon le temps', lieux: 'Selon où il est', avis: 'Ce qu\'il dit des autres', aCote: 'Quand l\'autre est à côté', triste: 'Un jour de tristesse',
    retour: 'Après 7 jours sans le voir', blesse: 'Quand tu es blessé', anniv: 'Le jour de son anniversaire', anniversaire: 'Son anniversaire (« mois/jour »)',
    oc: 'Sa fiche (qui il est)', age: 'âge', allure: 'allure', caractere: 'caractère', aime: 'aime', deteste: 'déteste', reve: 'rêve', secret: 'secret', peur: 'peur',
    manies: 'manies', phrase: 'sa phrase', liens: 'ses liens', amitie: 'Selon l\'amitié', scenes: 'Ses scènes d\'amitié', cadeaux: 'Les cadeaux', options: 'Son menu',
    fil: 'Le fil (une conversation neuve par jour)', question: 'La question', ragots: 'Les ragots', etapes: 'Les étapes du village',
    1: '1', 2: '2', 3: '3', 4: '4'
};
var MOMENTS = { bonjour: { 1: 'le matin', 2: 'le midi', 3: 'le soir', 4: 'la nuit' }, saisons: { 1: 'printemps', 2: 'été', 3: 'automne', 4: 'hiver' } };
function estCommande(a) { return Array.isArray(a) && a.length === 3 && typeof a[0] === 'number' && typeof a[1] === 'number' && Array.isArray(a[2]); }
function editables(fiche) {
    var r = [];
    function etiquette(k, parent) {
        if (MOMENTS[parent] && MOMENTS[parent][k]) return MOMENTS[parent][k];
        if (typeof k === 'number') return '#' + (k + 1);
        return NOMS[k] || k;
    }
    // un geste de scène : ['bulle', …], ['attend', 30], ['choix', [...], [...]] — son premier mot est une commande, pas un texte
    function motCle(v) { return Array.isArray(v) && typeof v[0] === 'string' && /^[a-zà-ÿ_]{2,12}$/.test(v[0]) && !v.every(function (x) { return typeof x === 'string'; }); }
    function marcher(v, chemin, noms) {
        if (chemin.length > 8) return;
        var k = chemin[chemin.length - 1];
        if (chemin.length && typeof k === 'string' && SAUTER[k]) return;
        if (typeof v === 'string') return r.push({ chemin: chemin, nom: noms.join(' › '), valeur: v });
        if (Array.isArray(v)) {
            if (!v.length || v.some(estCommande)) return;
            if (v.every(function (x) { return typeof x === 'string'; })) return r.push({ chemin: chemin, nom: noms.join(' › '), valeur: v.slice(), lignes: true });
            // un palier : [3, …] — « dès l'amitié 3 »
            if (v.length === 2 && typeof v[0] === 'number' && typeof v[1] !== 'number') return marcher(v[1], chemin.concat([1]), noms.concat(['dès l\'amitié ' + v[0]]));
            var cle = motCle(v);
            return v.forEach(function (x, i) { if (cle && i === 0) return; marcher(x, chemin.concat([i]), noms.concat([cle ? (i === 1 ? v[0] : v[0] + ' ' + i) : etiquette(i)])); });
        }
        if (v && typeof v === 'object') Object.keys(v).forEach(function (c) { marcher(v[c], chemin.concat([c]), noms.concat([etiquette(c, k)])); });
    }
    marcher(fiche, [], []);
    return r;
}
function valeurA(o, chemin) { for (var i = 0; i < chemin.length; i++) { if (o === null || o === undefined) return undefined; o = o[chemin[i]]; } return o; }

// ── la liste, une fiche, l'aperçu ───────────────────────────────────────────
function cartes() { var m = {}; (lireJ(F('data', 'MapInfos.json'), []) || []).forEach(function (x) { if (x) m[x.id] = x.name; }); return m; }
function liste() {
    var j = tout(null), noms = cartes();
    return {
        habitants: j.habitants.map(function (h) { return { cle: h.cle, carte: h.carte, nomCarte: noms[h.carte] || '', ev: h.ev, page: h.page, nom: h.nom, lot: h.lot, statut: h.statut, raison: h.raison || null, sources: h.sources || null, role: h.fiche ? h.fiche.role || '' : '' }; }),
        avertis: j.avertis || [], retouches: Object.keys(retouches()).length
    };
}
function lePose(j, cle) { var l = j.habitants.filter(function (x) { return x.cle === cle; }); return l.filter(function (x) { return x.fiche; })[0] || l[0]; }
function retouches() { return lireJ(path.join(HAB(), 'retouches.json'), {}) || {}; }
function fiche(cle) {
    cle = verifierCle(cle);
    var j = tout(cle.split('/')[0]), h = lePose(j, cle);
    if (!h) throw erreur('Pas d\'habitant « ' + cle + ' ».', 404);
    var ret = retouches()[cle] || {};
    var champs = h.fiche ? editables(h.fiche).map(function (c) { c.retouche = Object.prototype.hasOwnProperty.call(ret, JSON.stringify(c.chemin)); return c; }) : [];
    return { habitant: Object.assign({}, h, { fiche: undefined }), champs: champs, avertis: (j.avertis || []).filter(function (t) { return t.indexOf(cle + ' ') === 0; }), studio: estDuStudio(cle) };
}
function verifierCle(cle) { cle = String(cle || ''); if (!/^\d+:\d+(\/\d+)?$/.test(cle)) throw erreur('Habitant inconnu : ' + cle); return cle; }
var H = null;
function moteur() {
    var f = path.join(HAB(), 'moteur.js');
    if (!H || H._f !== f) { delete require.cache[require.resolve(f)]; H = require(f); H._f = f; }
    return H;
}
/** Les boîtes de dialogue d'un texte, telles que le jeu les montrera (le même moteur que l'outil). */
function apercu(nom, texte) {
    var l = moteur().compiler({ carte: 0, ev: 0, nom: String(nom || '…'), discuter: [String(texte || '')] });
    var boites = [], b = null, k = l.findIndex(function (c) { return c[0] === 401; });
    for (var i = k - 1; i < l.length; i++) {
        var c = l[i]; if (!c) continue;
        if (c[0] === 101) { b = []; boites.push(b); }
        else if (c[0] === 401 && b) b.push(String(c[2][0]));
        else if (b && b.length && c[0] !== 401) break;
    }
    return boites.filter(function (x) { return x.length; }).map(function (x) {
        return x.map(function (t) { return t.replace(/\\n<([^>]*)>/, '【$1】').replace(/\\C\[\d+\]/g, '').replace(/\\[A-Za-z]+\[[^\]]*\]/g, ''); });
    });
}

// ── retoucher un texte ──────────────────────────────────────────────────────
function retoucher(cle, chemin, valeur, avant) {
    cle = verifierCle(cle);
    if (!Array.isArray(chemin) || !chemin.length || chemin.length > 8 || !chemin.every(function (k) { return typeof k === 'string' || (typeof k === 'number' && k >= 0); }))
        throw erreur('Champ inconnu.');
    var j = tout(cle.split('/')[0]), h = lePose(j, cle);
    if (!h || !h.fiche) throw erreur('Cet habitant n\'est pas posé par l\'outil (il est à toi dans RPG Maker) : rien à retoucher ici.', 409);
    var actuel = valeurA(h.fiche, chemin);
    if (typeof actuel !== 'string' && !Array.isArray(actuel)) throw erreur('Ce champ n\'est pas un texte.');
    if (avant !== undefined && JSON.stringify(avant) !== JSON.stringify(actuel)) throw erreur('Ce texte a changé depuis que tu l\'as ouvert : recharge la fiche.', 409);
    var R = retouches(), cleChemin = JSON.stringify(chemin);
    if (valeur === null) {
        if (!R[cle] || !Object.prototype.hasOwnProperty.call(R[cle], cleChemin)) throw erreur('Ce texte n\'a pas de retouche.', 409);
        delete R[cle][cleChemin]; if (!Object.keys(R[cle]).length) delete R[cle];
    } else {
        if (typeof actuel === 'string' && typeof valeur !== 'string') throw erreur('Un texte est attendu.');
        if (Array.isArray(actuel) && !(Array.isArray(valeur) && valeur.every(function (x) { return typeof x === 'string'; }))) throw erreur('Une liste de lignes est attendue.');
        if (Array.isArray(valeur)) { valeur = valeur.map(function (x) { return x.replace(/\r/g, ''); }).filter(function (x) { return x.trim(); }); if (!valeur.length) throw erreur('Garde au moins une ligne (une liste vide ne dirait rien).'); }
        else { valeur = valeur.replace(/\r/g, ''); if (!valeur.trim() && chemin[0] !== 'murmure') throw erreur('Un texte vide ne dirait rien.'); }
        (R[cle] = R[cle] || {})[cleChemin] = valeur;
    }
    fs.writeFileSync(path.join(HAB(), 'retouches.json'), JSON.stringify(R, null, 1) + '\n');
    return fiche(cle);
}

// ── une personne neuve ──────────────────────────────────────────────────────
function studioFiches() { return lireJ(path.join(HAB(), 'studio_fiches.json'), []) || []; }
function estDuStudio(cle) { return studioFiches().some(function (f) { return f.carte + ':' + f.ev === cle; }); }
function lireCarte(n) { var f = F('data', 'Map' + nomCarte(n) + '.json'); if (!fs.existsSync(f)) return null; return lireJ(f, null); }
function muette(p) { return p && p.list.every(function (c) { return c.code === 0 || c.code === 108 || c.code === 408; }); }
function evenements(carte) {
    carte = Number(carte); var m = lireCarte(carte);
    if (!m) throw erreur('Pas de carte ' + carte + '.', 404);
    var pris = {}; tout(null).habitants.forEach(function (h) { if (h.carte === carte && (h.page || 1) === 1 && (h.statut === 'posé' || /poser/.test(h.statut))) pris[h.ev] = h.nom; });   // une fiche laissée (retiré, autre personne…) ne prend plus son numéro
    var voulu = null; try { voulu = require(F('bancs', 'outils', 'voulu.js')); } catch (e) { }
    return m.events.filter(Boolean).map(function (e) {
        return { ev: e.id, nom: e.name, x: e.x, y: e.y, image: e.pages[0] && e.pages[0].image.characterName, muette: muette(e.pages[0]),
            habitant: pris[e.id] || null, voulu: !!(voulu && voulu.est(carte, e.id)) };
    });
}
var CHAMPS_NEUFS = ['role', 'voix', 'horaire', 'murmure', 'premiere'], LISTES_NEUVES = ['bonjourTous', 'discuter', 'nouvelles', 'aurevoir'];
function nouveau(o) {
    o = o || {};
    var carte = Number(o.carte), ev = Number(o.ev), nom = String(o.nom || '').replace(/[<>|\\]/g, '').trim();
    if (!nom) throw erreur('Donne-lui un nom.');
    var m = lireCarte(carte); if (!m) throw erreur('Pas de carte ' + carte + '.', 404);
    var e = m.events[ev]; if (!e) throw erreur('Pas d\'événement ' + ev + ' sur cette carte : pose-le d\'abord dans RPG Maker (une page vide, son image).', 404);
    var ev2 = evenements(carte).filter(function (x) { return x.ev === ev; })[0];
    if (ev2.habitant) throw erreur('Cet événement a déjà sa fiche : « ' + ev2.habitant + ' ».', 409);
    if (ev2.voulu) throw erreur('Cet événement est « voulu tel quel » (bancs/outils/voulu.js) : l\'outil n\'y touche pas.', 409);
    if (!muette(e.pages[0])) throw erreur('La page 1 de cet événement parle déjà : elle est à toi. Une fiche ne remplit qu\'une page vide (des commentaires au plus).', 409);
    var f = { carte: carte, ev: ev, nom: nom, evenement: String(e.name || '') };   // le nom de l'événement à sa création : c'est lui (qui_est_la)
    CHAMPS_NEUFS.forEach(function (k) { var v = String(o[k] || '').replace(/\r/g, '').trim(); if (v) f[k] = v; });
    LISTES_NEUVES.forEach(function (k) { var v = [].concat(o[k] || []).map(function (x) { return String(x).replace(/\r/g, '').trim(); }).filter(Boolean); if (v.length) f[k] = v; });
    if (f.horaire && !/^\d{1,2}-\d{1,2}$/.test(f.horaire)) throw erreur('Ses heures s\'écrivent « 8-18 ».');
    if (!f.premiere && !f.bonjourTous && !f.discuter) throw erreur('Donne-lui au moins quelque chose à dire (la première rencontre, un bonjour, ou de quoi discuter).');
    try { moteur().compiler(Object.assign({}, f)); } catch (err) { throw erreur('La fiche ne se compile pas : ' + err.message); }
    var l = studioFiches(); l.push(f);
    fs.writeFileSync(path.join(HAB(), 'studio_fiches.json'), JSON.stringify(l, null, 1) + '\n');
    return fiche(carte + ':' + ev);
}

// ── essayer, poser ──────────────────────────────────────────────────────────
var essai = null;   // { dossier, cle }
function construire(cles) {
    var d = fs.mkdtempSync(path.join(tmp(), 'pose_'));
    var evs = Array.from(new Set(cles.map(function (c) { return verifierCle(c).split('/')[0]; })));
    var r = lancerOutil(['--ecrire', '--sortie', d, '--fiches', evs.join(',')]);
    var lignes = r.sortie.split('\n').filter(Boolean);
    if (r.code !== 0) throw erreur('La fiche a des défauts : ' + lignes.filter(function (l) { return /✗|défaut/.test(l) || /^\s{5}/.test(l); }).slice(0, 12).join(' · '), 400);
    return { dossier: d, sortie: lignes, cartes: Array.from(new Set(evs.map(function (c) { return Number(c.split(':')[0]); }))) };
}
function essayer(cle) {
    cle = verifierCle(cle);
    var b = construire([cle]);
    if (essai && essai.dossier !== b.dossier) try { fs.rmSync(essai.dossier, { recursive: true, force: true }); } catch (e) { }
    essai = { dossier: b.dossier, cle: cle };
    var carte = Number(cle.split(':')[0]), ev = Number(cle.split(':')[1].split('/')[0]);
    var m = lireJ(path.join(b.dossier, 'Map' + nomCarte(carte) + '.json'), null), e = m && m.events[ev];
    return { cle: cle, carte: carte, ev: ev, x: e ? e.x : 0, y: e ? e.y : 0, sortie: b.sortie.slice(-4) };
}
function dataDeLEssai(rel) {
    var m = /^data\/(Map\d{3}\.json|System\.json)$/.exec(rel);
    if (!m || !essai) return null;
    var f = path.join(essai.dossier, m[1]);
    return fs.existsSync(f) ? fs.readFileSync(f) : null;
}
function poser(cles, motif, rappel) {
    P().quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant, il réécrirait les cartes et la pose serait perdue). Tu peux quand même « Essayer ».', 409));
        try {
            if (!Array.isArray(cles) || !cles.length) throw erreur('Choisis au moins un habitant.');
            var b = construire(cles), changements = [];
            b.cartes.map(function (n) { return 'Map' + nomCarte(n) + '.json'; }).concat(['System.json']).forEach(function (n) {
                var neuf = path.join(b.dossier, n), vrai = F('data', n);
                if (!fs.existsSync(neuf)) return;
                var a = fs.existsSync(vrai) ? fs.readFileSync(vrai) : null, z = fs.readFileSync(neuf);
                if (a && a.equals(z)) return;
                var copieAvant = a ? P().copieDeSecours(vrai, 'habitants', n.replace(/\.json$/, '')) : null;
                fs.writeFileSync(vrai, z);
                var copieApres = P().copieDeSecours(vrai, 'habitants', n.replace(/\.json$/, '') + '_pose');
                changements.push({ type: 'habitants', fichier: 'data/' + n, avant: copieAvant, apres: copieApres, cles: cles });
            });
            try { fs.rmSync(b.dossier, { recursive: true, force: true }); } catch (e) { }
            if (!changements.length) return rappel(null, { ecrit: false, changements: [] });
            var lot = P().noterHistorique(changements, motif || ('Habitants posés : ' + cles.join(', ')));
            rappel(null, { ecrit: true, lot: lot, changements: changements.map(function (c) { return c.fichier; }) });
        } catch (e) { rappel(e); }
    });
}
function inscrireAnnulation() {
    P().annulateurs.habitants = {
        inverse: function (c) { return { type: 'habitants', fichier: c.fichier, avant: c.apres, apres: c.avant, cles: c.cles }; },
        ecrire: function (liste, motif, rappel) {
            P().quandFerme(function (ouvert) {
                if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord.', 409));
                try {
                    var faits = [];
                    liste.forEach(function (c) {
                        if (!c.apres || !fs.existsSync(c.apres)) throw erreur('La copie de ' + c.fichier + ' est introuvable : rien n\'est défait.', 409);
                    });
                    liste.forEach(function (c) {
                        var vrai = F(c.fichier), copie = P().copieDeSecours(vrai, 'habitants', path.basename(c.fichier, '.json') + '_annule');
                        fs.copyFileSync(c.apres, vrai);
                        faits.push({ type: 'habitants', fichier: c.fichier, avant: copie, apres: c.apres, cles: c.cles });
                    });
                    rappel(null, { ecrit: true, lot: P().noterHistorique(faits, motif), changements: faits.map(function (c) { return c.fichier; }) });
                } catch (e) { rappel(e); }
            });
        }
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); inscrireAnnulation(); return C; }, C: C,
    liste: liste, fiche: fiche, editables: editables, apercu: apercu, retoucher: retoucher, nouveau: nouveau, evenements: evenements, essayer: essayer, poser: poser
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(liste);
    if (!post && sous === '/fiche') return sur(function () { return fiche(q.get('cle')); });
    if (!post && sous === '/evenements') return sur(function () { return { carte: Number(q.get('carte')), evenements: evenements(q.get('carte')) }; });
    if (!post && sous === '/cartes') return sur(function () { var c = cartes(); return { cartes: Object.keys(c).map(function (k) { return { id: Number(k), nom: c[k] }; }).filter(function (x) { return fs.existsSync(F('data', 'Map' + nomCarte(x.id) + '.json')); }) }; });
    if (post && sous === '/apercu') return A.corps(function (d) { sur(function () { return { boites: apercu(d.nom, d.texte) }; }); });
    if (post && sous === '/retoucher') return A.corps(function (d) { sur(function () { return retoucher(d.cle, d.chemin, d.valeur === undefined ? null : d.valeur, d.avant); }); });
    if (post && sous === '/nouveau') return A.corps(function (d) { sur(function () { return nouveau(d); }); });
    if (post && sous === '/essayer') return A.corps(function (d) { sur(function () { return essayer(d.cle); }); });
    if (post && sous === '/poser') return A.corps(function (d) { poser(d.cles, d.motif, A.rappel); });
    var m = /^\/essai\/(.*)$/.exec(sous);
    if (!post && m) {
        var rel = decodeURIComponent(m[1] || 'index.html'), corps = dataDeLEssai(rel);
        if (corps) { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': corps.length, 'Cache-Control': 'no-store' }); return res.end(corps); }
        return A.servir(C.racine, rel);
    }
    A.json(404, { erreur: 'Inconnu.' });
};
