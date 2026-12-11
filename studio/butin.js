// ═══════════════════════════════════════════════════════════════════════════
//  LE BUTIN ET LES BOUTIQUES (Studio → 💰)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : le butin et les boutiques.
//  L'argent et les objets du jeu, en lecture seule :
//
//    · chaque boutique (« Ouvrir la boutique », cartes et événements communs) :
//      ce qu'elle vend, à quel prix (celui de la fiche ou un prix écrit), ce
//      que le joueur en tirerait en revendant (la moitié de la fiche, comme MV),
//      et combien de combats d'ici paient l'objet ;
//    · chaque combat du jeu (les troupes que lancent les événements et les
//      rencontres des cartes) : l'or, l'expérience et le butin de ses ennemis ;
//    · un objet : où l'acheter, qui le laisse tomber (et où on le combat), quel
//      événement le donne, ce qu'il se revend ;
//    · les signes : un objet vendu moins cher qu'il ne se revend (de l'or sans
//      fin), vendu pour rien, deux fois dans la même boutique, une arme ou une
//      armure que personne dans l'équipe ne peut porter, un butin vers une
//      fiche vide.
//
//    GET /api/butin                 → { boutiques, combats, signes, medianeOr, … }
//    GET /api/butin/objet?genre=objet&id=7
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
var ATELIER = /^[■★✎]|^MAP\d+$|\(DÉMO\)/;
var GENRES = ['objet', 'arme', 'armure'], TABLES = { objet: 'Items', arme: 'Weapons', armure: 'Armors' };
var HEROS = [1, 2, 3, 4];     // l'équipe ; seiryu (6) ne porte rien

function mediane(l) { if (!l.length) return 0; var s = l.slice().sort(function (a, b) { return a - b; }); return s[Math.floor(s.length / 2)]; }

// ── lire tout ce qui touche à l'argent et aux objets ─────────────────────────
function lire() {
    var mi = data('MapInfos'), parId = {};
    mi.forEach(function (m) { if (m) parId[m.id] = m; });
    function racine(id) { var m = parId[id], n = 0; while (m && m.parentId && parId[m.parentId] && n++ < 99) m = parId[m.parentId]; return m ? m.id : id; }
    var rd = racine(data('System').startMapId);
    function atelierCarte(id) { if (racine(id) !== rd) return true; var m = parId[id], n = 0; while (m && n++ < 99) { if (ATELIER.test(m.name)) return true; m = parId[m.parentId]; } return false; }

    var B = { objet: data('Items'), arme: data('Weapons'), armure: data('Armors') };
    var boutiques = [], dons = [], combats = {}, orDonne = [];
    function combat(troupe, lieu) { (combats[troupe] = combats[troupe] || []).push(lieu); }
    function parcourir(list, lieu) {
        (list || []).forEach(function (c, i) {
            var q = c.parameters || [];
            if (c.code === 302) {
                var lignes = [q], j = i + 1;
                while (list[j] && list[j].code === 605) { lignes.push(list[j].parameters); j++; }
                boutiques.push(Object.assign({ ligne: i + 1, achatSeul: !!q[4], articles: lignes.map(function (p) {
                    var g = GENRES[p[0]] || 'objet', f = B[g][p[1]], specifie = p[2] === 1;
                    return { genre: g, id: p[1], nom: f ? f.name : '', prix: specifie ? p[3] : (f ? f.price : 0), prixFiche: f ? f.price : 0, specifie: specifie, existe: !!(f && f.name) };
                }) }, lieu));
            }
            if ((c.code === 126 || c.code === 127 || c.code === 128) && q[1] === 0) {
                var g2 = c.code === 126 ? 'objet' : c.code === 127 ? 'arme' : 'armure';
                dons.push(Object.assign({ genre: g2, id: q[0], nombre: q[2] === 0 ? q[3] : null, ligne: i + 1 }, lieu));
            }
            if (c.code === 125 && q[0] === 0) orDonne.push(Object.assign({ or: q[1] === 0 ? q[2] : null, ligne: i + 1 }, lieu));
            if (c.code === 301) { if (q[0] === 0) combat(q[1], Object.assign({ ligne: i + 1, sorte: 'événement' }, lieu)); }
        });
    }
    mi.forEach(function (m) {
        if (!m) return;
        var f = F('data', 'Map' + String(m.id).padStart(3, '0') + '.json');
        if (!fs.existsSync(f)) return;
        var at = atelierCarte(m.id), carte = lireJ(f);
        (carte.encounterList || []).forEach(function (r) { combat(r.troopId, { carte: m.id, sorte: 'rencontre', atelier: at, ou: 'Carte ' + m.id + ' « ' + m.name + ' » → rencontres' + (r.regionSet && r.regionSet.length ? ' (régions ' + r.regionSet.join(', ') + ')' : '') }); });
        carte.events.forEach(function (e) {
            if (!e) return;
            e.pages.forEach(function (pg, k) {
                parcourir(pg.list, { carte: m.id, ev: e.id, page: k + 1, x: e.x, y: e.y, nom: e.name, atelier: at || ATELIER.test(e.name),
                    ou: 'Carte ' + m.id + ' « ' + m.name + ' » → événement ' + e.id + ' « ' + e.name + ' » → page ' + (k + 1) });
            });
        });
    });
    data('CommonEvents').forEach(function (e) { if (e) parcourir(e.list, { ce: e.id, nom: e.name, atelier: ATELIER.test(e.name), ou: 'Base de données (F9) → Événements communs → n° ' + e.id + ' « ' + e.name + ' »' }); });
    data('Troops').forEach(function (t) { if (t) t.pages.forEach(function (pg, k) { parcourir(pg.list, { troupe: t.id, nom: t.name, atelier: ATELIER.test(t.name), ou: 'Base de données (F9) → Troupes → n° ' + t.id + ' « ' + t.name + ' » → page ' + (k + 1) }); }); });
    return { B: B, boutiques: boutiques, dons: dons, combats: combats, orDonne: orDonne };
}

// ── qui peut porter quoi ─────────────────────────────────────────────────────
function porteurs() {
    var A = data('Actors'), Cl = data('Classes'), r = { armes: {}, armures: {} };
    HEROS.forEach(function (id) {
        var a = A[id]; if (!a || !a.name) return;
        var t = a.traits.concat((Cl[a.classId] || { traits: [] }).traits);
        t.forEach(function (x) { if (x.code === 51) (r.armes[x.dataId] = r.armes[x.dataId] || []).push(a.name); if (x.code === 52) (r.armures[x.dataId] = r.armures[x.dataId] || []).push(a.name); });
    });
    return r;
}

// ── tout ─────────────────────────────────────────────────────────────────────
var CACHE = null;
function signature() { var s = []; try { fs.readdirSync(F('data')).forEach(function (n) { if (/\.json$/.test(n)) s.push(n + fs.statSync(F('data', n)).mtimeMs); }); } catch (e) {} return s.join('|'); }
function tout() {
    var sig = signature();
    if (CACHE && CACHE.sig === sig && CACHE.racine === C.racine) return CACHE.v;
    var L = lire(), E = data('Enemies'), T = data('Troops'), sys = data('System'), P = porteurs();
    // les combats du jeu : ce que chaque troupe rapporte
    var combats = Object.keys(L.combats).map(Number).filter(function (id) { return T[id]; }).map(function (id) {
        var t = T[id], lieux = L.combats[id], or = 0, xp = 0, butin = [];
        t.members.forEach(function (m) {
            var e = E[m.enemyId]; if (!e) return;
            or += e.gold; xp += e.exp;
            e.dropItems.forEach(function (d) {
                if (!d.kind) return;
                var g = GENRES[d.kind - 1], f = L.B[g][d.dataId];
                butin.push({ genre: g, id: d.dataId, nom: f ? f.name : '', existe: !!(f && f.name), chance: d.denominator ? 1 / d.denominator : 0, sur: d.denominator, ennemi: e.id, nomEnnemi: e.name });
            });
        });
        var boss = t.members.some(function (m) { var e = E[m.enemyId]; return e && /<\s*Boss\s*>|<Rang:\s*S\s*>/i.test(e.note); });
        return { id: id, nom: t.name, or: or, xp: xp, butin: butin, lieux: lieux, boss: boss, atelier: lieux.every(function (l) { return l.atelier; }), cartes: lieux.map(function (l) { return l.carte; }).filter(Boolean) };
    });
    var duJeu = combats.filter(function (c) { return !c.atelier; });
    // le combat de référence : le combat ordinaire (sans boss) du jeu dont l'or est la médiane ; la page en laisse choisir un autre
    var ordinaires = duJeu.filter(function (c) { return !c.boss; }).sort(function (a, b) { return a.or - b.or; });
    var reference = ordinaires[Math.floor(ordinaires.length / 2)] || duJeu[0] || null;
    var medianeOr = reference ? reference.or : 0;
    function orIci(carte) { return { or: medianeOr, ici: false }; }
    var revend = L.boutiques.some(function (b) { return !b.achatSeul && !b.atelier; });
    var signes = [];
    function signe(cle, quoi, alerte, b) { signes.push({ cle: cle, quoi: quoi, alerte: !!alerte, ou: b.ou + (b.ligne ? ', ligne ' + b.ligne : ''), carte: b.carte, ev: b.ev, ce: b.ce, troupe: b.troupe, atelier: !!b.atelier }); }
    L.boutiques.forEach(function (b) {
        var o = b.carte ? orIci(b.carte) : { or: medianeOr, ici: false }, vus = {};
        b.orCombat = o.or; b.orIci = o.ici;
        b.articles.forEach(function (a) {
            a.vente = b.achatSeul ? null : Math.floor(a.prixFiche / 2);
            a.combats = o.or > 0 ? Math.ceil(a.prix / o.or) : null;
            var k = a.genre + a.id;
            if (!a.existe) signe('ficheVide', 'vend ' + a.genre + ' n° ' + a.id + ', une fiche sans nom', true, b);
            else {
                if (vus[k]) signe('deuxFois', '« ' + a.nom + ' » deux fois dans la même boutique', false, b);
                if (a.prix === 0) signe('gratuit', '« ' + a.nom + ' » vendu pour rien (0 G)', true, b);
                else if (revend && a.prix < Math.floor(a.prixFiche / 2)) signe('orSansFin', '« ' + a.nom + ' » vendu ' + a.prix + ' G, revendu ' + Math.floor(a.prixFiche / 2) + ' G ailleurs : de l\'or sans fin', true, b);
                if (a.genre === 'arme' && !P.armes[L.B.arme[a.id].wtypeId]) signe('personne', '« ' + a.nom + ' » (' + (sys.weaponTypes[L.B.arme[a.id].wtypeId] || 'type ' + L.B.arme[a.id].wtypeId) + ') : aucun héros ne peut la porter', true, b);
                if (a.genre === 'armure' && L.B.armure[a.id].atypeId && !P.armures[L.B.armure[a.id].atypeId]) signe('personne', '« ' + a.nom + ' » (' + (sys.armorTypes[L.B.armure[a.id].atypeId] || 'type ' + L.B.armure[a.id].atypeId) + ') : aucun héros ne peut la porter', true, b);
            }
            vus[k] = 1;
        });
    });
    combats.forEach(function (c) {
        c.butin.forEach(function (d) { if (!d.existe) c.lieux.slice(0, 1).forEach(function (l) { signe('ficheVide', 'la troupe ' + c.id + ' « ' + c.nom + ' » : ' + d.nomEnnemi + ' laisse ' + d.genre + ' n° ' + d.id + ', une fiche sans nom', true, Object.assign({}, l, { atelier: c.atelier })); }); });
    });
    var v = { L: L, boutiques: L.boutiques, combats: combats, signes: signes, medianeOr: medianeOr, reference: reference ? reference.id : null, medianeXp: mediane(ordinaires.map(function (c) { return c.xp; })), monnaie: sys.currencyUnit || 'G', porteurs: P };
    CACHE = { sig: sig, racine: C.racine, v: v };
    return v;
}
function resume() {
    var v = tout();
    return {
        boutiques: v.boutiques, signes: v.signes, medianeOr: v.medianeOr, reference: v.reference, medianeXp: v.medianeXp, monnaie: v.monnaie,
        combats: v.combats.map(function (c) { return { id: c.id, nom: c.nom, or: c.or, xp: c.xp, butin: c.butin, atelier: c.atelier, boss: c.boss, lieux: c.lieux.slice(0, 8), n: c.lieux.length }; }),
        compte: { boutiques: v.boutiques.filter(function (b) { return !b.atelier; }).length, combats: v.combats.filter(function (c) { return !c.atelier; }).length,
            alertes: v.signes.filter(function (s) { return s.alerte && !s.atelier; }).length, signes: v.signes.filter(function (s) { return !s.atelier; }).length }
    };
}

// ── un objet : d'où il vient, où il part ─────────────────────────────────────
function objet(genre, id) {
    if (!TABLES[genre]) throw erreur('Un genre : objet, arme ou armure.');
    var v = tout(), f = v.L.B[genre][Number(id)];
    if (!f || !f.name) throw erreur('Pas de ' + genre + ' n° ' + id + '.', 404);
    id = Number(id);
    var achats = [], butin = [], dons = v.L.dons.filter(function (d) { return d.genre === genre && d.id === id; });
    v.boutiques.forEach(function (b) { b.articles.forEach(function (a) { if (a.genre === genre && a.id === id) achats.push({ ou: b.ou, carte: b.carte, ev: b.ev, ce: b.ce, nom: b.nom, prix: a.prix, specifie: a.specifie, combats: a.combats, atelier: b.atelier }); }); });
    v.combats.forEach(function (c) { c.butin.forEach(function (d) { if (d.genre === genre && d.id === id) butin.push({ troupe: c.id, nomTroupe: c.nom, ennemi: d.ennemi, nomEnnemi: d.nomEnnemi, sur: d.sur, chance: d.chance, lieux: c.lieux.slice(0, 4), atelier: c.atelier }); }); });
    // les ennemis qui le laissent, même jamais combattus
    var E = data('Enemies'), jamais = [];
    E.forEach(function (e) { if (e && e.name) e.dropItems.forEach(function (d) { if (d.kind && GENRES[d.kind - 1] === genre && d.dataId === id && !butin.some(function (b) { return b.ennemi === e.id; })) jamais.push({ ennemi: e.id, nomEnnemi: e.name, sur: d.denominator }); }); });
    return { genre: genre, id: id, nom: f.name, icone: f.iconIndex, description: f.description, prix: f.price, vente: Math.floor(f.price / 2), monnaie: v.monnaie,
        achats: achats, butin: butin, dons: dons.map(function (d) { return { ou: d.ou + ', ligne ' + d.ligne, carte: d.carte, ev: d.ev, ce: d.ce, troupe: d.troupe, nombre: d.nombre, atelier: d.atelier }; }), ennemisJamaisCombattus: jamais,
        porteurs: genre === 'arme' ? v.porteurs.armes[f.wtypeId] || [] : genre === 'armure' ? (f.atypeId ? v.porteurs.armures[f.atypeId] || [] : ['tous']) : null };
}
function chercher(q) {
    var v = tout(), t = String(q || '').trim().toLowerCase(), r = [];
    if (!t) return r;
    GENRES.forEach(function (g) { v.L.B[g].forEach(function (f) { if (f && f.name && (f.name.toLowerCase().indexOf(t) >= 0 || String(f.id) === t)) r.push({ genre: g, id: f.id, nom: f.name, prix: f.price }); }); });
    return r.slice(0, 40);
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); CACHE = null; return C; }, C: C,
    tout: tout, resume: resume, objet: objet, chercher: chercher, porteurs: porteurs
};
module.exports.route = function (req, res, sous, url, A) {
    var q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method !== 'GET') return A.json(404, { erreur: 'Inconnu.' });
    if (sous === '') return sur(resume);
    if (sous === '/objet') return sur(function () { return objet(q.get('genre'), q.get('id')); });
    if (sous === '/chercher') return sur(function () { return chercher(q.get('q')); });
    A.json(404, { erreur: 'Inconnu.' });
};
