// ═══════════════════════════════════════════════════════════════════════════
//  LES QUÊTES (Studio → 📜)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : les quêtes. Les quêtes du jeu
//  s'écrivent en commandes « QUEST … » (QuetesDuMonde.js, le journal de YEP),
//  éparpillées dans les cartes, les événements communs et les troupes. Cet
//  outil les rassemble, en lecture seule : chaque quête comme le journal la
//  montrera (titre, type, de qui, objectifs, récompenses), où elle se donne,
//  où chaque objectif se coche (ou ce qui le compte tout seul), où elle finit
//  ou échoue, qui la lit par script — et ce qui ne va pas (cochée mais jamais
//  donnée, jamais finie, un objectif qui n'existe pas, un ennemi à chasser que
//  la base ne connaît pas…). Et l'essayer : au moment de la recevoir, ou juste
//  avant de la finir (ses commandes rejouées dans l'essai, rien n'est écrit).
//
//    GET /api/quetes                → { quetes: [résumé], total }
//    GET /api/quetes/quete?id=lait  → la quête entière
//    GET /api/quetes/moment?id=lait&quand=recue|finir → un départ d'Essayer
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }

var TYPES = { main: 'Quête principale', side: 'Quête secondaire', perso: 'Quête de personnage', tuto: 'Apprentissage' };
var VERBES = ['add', 'de', 'obj', 'prix', 'step', 'done', 'fail', 'track', 'untrack', 'ecran', 'chasse', 'visite', 'usage', 'style', 'commande', 'achat', 'auto'];
var COMPTEURS = { chasse: 'ennemis tués', visite: 'arriver sur une carte', usage: 'techniques employées', style: 'changements de Style de Vesper', commande: 'commandes de plugin', achat: 'achats en boutique' };
var ATELIER = /^[■★✎]|^MAP\d+$|\(DÉMO\)/;

// les mots, comme QuetesDuMonde les découpe : les guillemets gardent les espaces, « _ » vaut un espace
function decouper(str) {
    var re = /"([^"]*)"|(\S+)/g, m, out = [];
    while ((m = re.exec(str)) !== null) out.push(m[1] !== undefined ? m[1] : m[2].replace(/_/g, ' '));
    return out;
}

// ── lire : chaque commande QUEST, chaque script qui lit une quête ───────────
function lire() {
    var mi = data('MapInfos'), sys = data('System'), cmds = [], lectures = [];
    var parId = {}; mi.forEach(function (m) { if (m) parId[m.id] = m; });
    function atelierCarte(id) { var m = parId[id], n = 0; while (m && n++ < 99) { if (ATELIER.test(m.name)) return true; m = parId[m.parentId]; } return false; }
    function parcourir(list, lieu) {
        (list || []).forEach(function (c, i) {
            var q = c.parameters || [];
            if (c.code === 356 && /^QUEST\s/i.test(String(q[0]))) {
                var t = decouper(String(q[0]).replace(/^\S+\s*/, '')), verbe = (t[0] || '').toLowerCase();
                if (VERBES.indexOf(verbe) < 0) return;
                cmds.push(Object.assign({ verbe: verbe, t: t, ligne: i + 1, texte: String(q[0]) }, lieu));
            }
            var s = c.code === 355 || c.code === 655 ? q[0] : c.code === 111 && q[0] === 12 ? q[1] : c.code === 122 && q[3] === 4 ? q[4] : null;
            if (typeof s === 'string') {
                var re = /quest(Status|Done|ObjDone|Compte)\(\s*['"]([^'"]+)['"]/g, m;
                while ((m = re.exec(s)) !== null) lectures.push(Object.assign({ id: m[2], fn: 'quest' + m[1], ligne: i + 1, texte: s.slice(0, 200) }, lieu));
            }
        });
    }
    mi.forEach(function (m) {
        if (!m) return;
        var f = F('data', 'Map' + String(m.id).padStart(3, '0') + '.json');
        if (!fs.existsSync(f)) return;
        var at = atelierCarte(m.id);
        lireJ(f).events.forEach(function (e) {
            if (!e) return;
            e.pages.forEach(function (pg, k) {
                var c = pg.conditions, besoins = [];
                if (c.switch1Valid) besoins.push('s' + c.switch1Id);
                if (c.switch2Valid && c.switch2Id !== c.switch1Id) besoins.push('s' + c.switch2Id);
                if (c.variableValid) besoins.push('v' + c.variableId + '>=' + c.variableValue);
                parcourir(pg.list, { carte: m.id, nomCarte: m.name, ev: e.id, nomEv: e.name, page: k + 1, x: e.x, y: e.y, atelier: at, besoins: besoins,
                    soi: c.selfSwitchValid ? c.selfSwitchCh : '', ou: 'Carte ' + m.id + ' « ' + m.name + ' » → événement ' + e.id + ' « ' + e.name + ' » → page ' + (k + 1) });
            });
        });
    });
    data('CommonEvents').forEach(function (e) {
        if (!e) return;
        parcourir(e.list, { ce: e.id, nomEv: e.name, atelier: ATELIER.test(e.name), besoins: e.trigger ? ['s' + e.switchId] : [], ou: 'Base de données (F9) → Événements communs → n° ' + e.id + ' « ' + e.name + ' »' });
    });
    data('Troops').forEach(function (t) {
        if (!t) return;
        t.pages.forEach(function (pg, k) { parcourir(pg.list, { troupe: t.id, nomEv: t.name, page: k + 1, atelier: ATELIER.test(t.name), besoins: [], ou: 'Base de données (F9) → Troupes → n° ' + t.id + ' « ' + t.name + ' » → page ' + (k + 1) }); });
    });
    return { cmds: cmds, lectures: lectures, sys: sys };
}

function ouDe(c) {
    var r = { ou: c.ou, ligne: c.ligne, texte: c.texte, atelier: !!c.atelier };
    ['carte', 'ev', 'page', 'x', 'y', 'ce', 'troupe', 'soi'].forEach(function (k) { if (c[k] !== undefined && c[k] !== '') r[k] = c[k]; });
    if (c.besoins && c.besoins.length) r.besoins = c.besoins;
    return r;
}

// ── les quêtes, telles que le journal les montrera ───────────────────────────
var CACHE = null;
function signature() {
    var s = [];
    ['MapInfos', 'CommonEvents', 'Troops', 'System', 'Enemies'].forEach(function (n) { try { s.push(fs.statSync(F('data', n + '.json')).mtimeMs); } catch (e) {} });
    try { fs.readdirSync(F('data')).forEach(function (n) { if (/^Map\d+\.json$/.test(n)) s.push(n + fs.statSync(F('data', n)).mtimeMs); }); } catch (e) {}
    return s.join('|');
}
function toutes() {
    var sig = signature();
    if (CACHE && CACHE.sig === sig && CACHE.racine === C.racine) return CACHE.v;
    var L = lire(), Q = {}, ennemis = data('Enemies'), comp = data('Skills'), mi = data('MapInfos');
    var nomsEnnemis = {}; ennemis.forEach(function (e) { if (e && e.name) nomsEnnemis[e.name.trim().toLowerCase()] = e.id; });
    function quete(id) {
        return Q[id] = Q[id] || { id: id, type: '', titre: '', desc: '', de: '', lieu: '', objs: [], prix: [], auto: false,
            donnee: [], finie: [], ratee: [], suivie: [], coches: [], suivantes: [], compteurs: [], lue: [], toutes: [] };
    }
    L.cmds.forEach(function (c) {
        var t = c.t, v = c.verbe, id = v === 'add' ? t[2] : t[1];
        if (v === 'untrack' || v === 'ecran' || !id) return;
        var q = quete(id), o = ouDe(c);
        q.toutes.push(Object.assign({ verbe: v }, o));
        if (v === 'add') {
            q.donnee.push(o);
            if (!q.titre) { q.typeEcrit = (t[1] || 'side').toLowerCase(); q.type = TYPES[q.typeEcrit] ? q.typeEcrit : 'side'; q.titre = t[3] || id; q.desc = t[4] || ''; }
        } else if (v === 'de') { if (!q.de) { q.de = t[2] || ''; q.lieu = t[3] || ''; } }
        else if (v === 'obj') { var tx = t[2] || ''; if (!q.objs.some(function (x) { return x.texte === tx; })) q.objs.push({ texte: tx, ecrit: o, coche: [], compteur: null }); }
        else if (v === 'prix') { if (q.prix.indexOf(t[2] || '') < 0) q.prix.push(t[2] || ''); }
        else if (v === 'step') { if (!t[2] || t[2] === 'next') q.suivantes.push(o); else q.coches.push(Object.assign({ n: parseInt(t[2], 10) }, o)); }
        else if (v === 'done') q.finie.push(o);
        else if (v === 'fail') q.ratee.push(o);
        else if (v === 'track') q.suivie.push(o);
        else if (v === 'auto') q.auto = true;
        else if (COMPTEURS[v]) {
            var cp = { sorte: v, n: parseInt(t[2], 10), ou: o };
            if (v === 'visite') { cp.cible = 1; cp.cles = [parseInt(t[3], 10)]; }
            else if (v === 'style' || v === 'achat') { cp.cible = parseInt(t[3], 10); cp.cles = []; }
            else { cp.cible = parseInt(t[3], 10); cp.cles = t.slice(4); }
            q.compteurs.push(cp);
        }
    });
    L.lectures.forEach(function (l) { quete(l.id).lue.push(Object.assign({ fn: l.fn }, ouDe(l))); });

    var liste = Object.keys(Q).map(function (id) {
        var q = Q[id];
        var dansLeJeu = q.toutes.concat(q.lue).filter(function (x) { return !x.atelier; });
        q.atelier = dansLeJeu.length === 0;
        // qui coche chaque objectif
        q.coches.forEach(function (c) { if (q.objs[c.n - 1]) q.objs[c.n - 1].coche.push(c); });
        q.compteurs.forEach(function (c) { if (q.objs[c.n - 1]) q.objs[c.n - 1].compteur = c; });
        var libres = q.objs.filter(function (o) { return !o.coche.length && !o.compteur; });
        q.suivantes.forEach(function (s, i) { if (libres[i]) libres[i].coche.push(Object.assign({ n: 'next' }, s)); });
        // les signes
        var S = [], vu = {};
        function signe(cle, texte, alerte) { if (vu[cle + texte]) return; vu[cle + texte] = 1; S.push({ cle: cle, texte: texte, alerte: !!alerte }); }
        if (!q.donnee.length && (q.toutes.length || q.lue.length)) signe('jamaisDonnee', q.toutes.length ? 'cochée, finie ou suivie, mais jamais donnée (aucun « QUEST add »)' : 'lue par un script, jamais donnée', true);
        if (q.donnee.length && !q.finie.length && !q.ratee.length && !q.auto) signe('jamaisFinie', 'donnée, jamais finie (ni « done », ni « fail », ni « auto »)', true);
        if (q.donnee.length && q.auto && !q.objs.length) signe('autoSansObjectif', '« auto » sans objectif : elle ne finit jamais seule', true);
        if (q.donnee.length) q.coches.forEach(function (c) { if (!(c.n >= 1 && c.n <= q.objs.length)) signe('horsObjectifs', 'coche l\'objectif ' + c.n + ', elle n\'en a que ' + q.objs.length + ' — ' + c.ou, true); });
        q.compteurs.forEach(function (c) {
            if (q.donnee.length && !(c.n >= 1 && c.n <= q.objs.length)) signe('horsObjectifs', 'un compteur (' + c.sorte + ') sur l\'objectif ' + c.n + ', elle n\'en a que ' + q.objs.length, true);
            if (c.sorte === 'chasse') c.cles.forEach(function (nom) { if (!nomsEnnemis[String(nom).trim().toLowerCase()]) signe('ennemiInconnu', 'chasse « ' + nom + ' » : aucun ennemi de ce nom dans la base (renommé ?)', true); });
            if (c.sorte === 'visite') c.cles.forEach(function (id) { if (!mi[id]) signe('carteInconnue', 'visite la carte ' + id + ', qui n\'existe pas', true); });
            if (c.sorte === 'usage') c.cles.forEach(function (id) { if (!comp[+id] || !comp[+id].name) signe('competenceInconnue', 'usage de la compétence ' + id + ', qui n\'existe pas', true); });
            if (!(c.cible >= 1)) signe('cibleVide', 'un compteur (' + c.sorte + ') sans nombre à atteindre', true);
        });
        if (q.auto) q.objs.forEach(function (o, i) { if (!o.coche.length && !o.compteur) signe('objectifSeul', '« auto » : l\'objectif ' + (i + 1) + ' n\'est coché par rien, elle ne finira jamais seule', true); });
        else if (q.donnee.length) q.objs.forEach(function (o, i) { if (!o.coche.length && !o.compteur) signe('cocheParLaFin', 'l\'objectif ' + (i + 1) + ' ne se coche qu\'à la fin (« done » coche tout)'); });
        if (q.typeEcrit && !TYPES[q.typeEcrit]) signe('typeInconnu', 'type « ' + q.typeEcrit + ' » inconnu : le journal la range en secondaire', true);
        var lieux = q.donnee.filter(function (d) { return !d.atelier; });
        if (lieux.length > 1) signe('deuxFois', 'donnée à ' + lieux.length + ' endroits (la seconde fois, rien ne se passe)');
        q.signes = S;
        return q;
    });
    liste.sort(function (a, b) { return (a.atelier ? 1 : 0) - (b.atelier ? 1 : 0) || (a.titre || a.id).localeCompare(b.titre || b.id, 'fr'); });
    var v = { liste: liste, parId: Q };
    CACHE = { sig: sig, racine: C.racine, v: v };
    return v;
}

function resume() {
    var T = toutes();
    return {
        quetes: T.liste.map(function (q) {
            return { id: q.id, titre: q.titre || q.id, type: q.type, de: q.de, lieu: q.lieu, objs: q.objs.length, prix: q.prix.length, atelier: q.atelier,
                donnee: q.donnee.length, finie: q.finie.length, ratee: q.ratee.length, auto: q.auto, lue: q.lue.length,
                signes: q.signes.filter(function (s) { return s.alerte; }).length, notes: q.signes.length,
                ou: q.donnee[0] ? q.donnee[0].ou : (q.toutes[0] || q.lue[0] || {}).ou || '' };
        }),
        total: { quetes: T.liste.length, duJeu: T.liste.filter(function (q) { return !q.atelier; }).length, alertes: T.liste.filter(function (q) { return !q.atelier && q.signes.some(function (s) { return s.alerte; }); }).length },
        types: TYPES, compteurs: COMPTEURS
    };
}
function detail(id) {
    var q = toutes().parId[String(id || '')];
    if (!q) throw erreur('Pas de quête « ' + id + ' ».', 404);
    return Object.assign({}, q, { nomType: TYPES[q.type] || '' });
}

// ── le moment à essayer : la recevoir, ou juste avant de la finir ───────────
function avantDe(besoins) {
    var sw = {}, va = {};
    try {
        var Fil = require('./fil.js'); Fil.configurer({ racine: C.racine });
        besoins.forEach(function (k) {
            var n = Fil.noeud(k);
            Object.keys(n.moment.interrupteurs).forEach(function (s) { sw[s] = true; });
            Object.keys(n.moment.variables).forEach(function (v) { va[v] = Math.max(va[v] === undefined ? -Infinity : va[v], n.moment.variables[v]); });
        });
    } catch (e) {
        besoins.forEach(function (k) { var a = /^s(\d+)$/.exec(k), b = /^v(\d+)>=(-?\d+)$/.exec(k); if (a) sw[a[1]] = true; if (b) va[b[1]] = +b[2]; });
    }
    return { interrupteurs: sw, variables: va };
}
// le joueur se pose juste sous l'événement, tourné vers lui (sur sa case, il ne pourrait pas lui parler)
function devant(p) {
    if (!p || !p.carte) return { carte: null };
    var h = 0; try { h = lireJ(F('data', 'Map' + String(p.carte).padStart(3, '0') + '.json')).height; } catch (e) {}
    return p.y + 1 < h ? { carte: p.carte, x: p.x, y: p.y + 1, direction: 8 } : { carte: p.carte, x: p.x, y: p.y, direction: 2 };
}
function moment(id, quand) {
    var q = detail(id);
    if (quand !== 'recue' && quand !== 'finir') throw erreur('Quand ? « recue » ou « finir ».');
    var surCarte = function (x) { return x.carte; };
    var donne = q.donnee.filter(surCarte)[0] || q.donnee[0];
    if (quand === 'recue') {
        if (!donne) throw erreur('Elle n\'est donnée nulle part.', 404);
        var m = avantDe(donne.besoins || []);
        return Object.assign({ nom: 'Quête « ' + (q.titre || q.id) + ' » · la recevoir' }, devant(donne), { interrupteurs: m.interrupteurs, variables: m.variables, commandes: [], soi: [], ou: donne.ou });
    }
    var fin = q.finie.filter(surCarte)[0] || q.finie[0];
    if (!fin) throw erreur('Elle ne finit nulle part (aucun « QUEST done »).', 404);
    // la quête donnée : ses commandes de définition, rejouées dans l'ordre ; puis chaque objectif coché
    var defs = q.toutes.filter(function (c) { return ['add', 'de', 'obj', 'prix', 'auto', 'track'].indexOf(c.verbe) >= 0 || COMPTEURS[c.verbe]; });
    var vus = {}, commandes = [];
    defs.forEach(function (c) { if (c.verbe === 'add' && vus.add) return; if (c.verbe === 'add') vus.add = 1; if (vus[c.texte]) return; vus[c.texte] = 1; commandes.push(c.texte); });
    q.objs.forEach(function (o, i) { commandes.push('QUEST step ' + q.id + ' ' + (i + 1)); });
    var mf = avantDe(fin.besoins || []);
    if (donne) { var md = avantDe(donne.besoins || []); Object.assign(mf.interrupteurs, md.interrupteurs); Object.keys(md.variables).forEach(function (v) { mf.variables[v] = Math.max(mf.variables[v] === undefined ? -Infinity : mf.variables[v], md.variables[v]); }); }
    return Object.assign({ nom: 'Quête « ' + (q.titre || q.id) + ' » · juste avant de la finir' }, devant(fin), { interrupteurs: mf.interrupteurs, variables: mf.variables, commandes: commandes, soi: fin.soi && fin.carte ? [fin.carte + ',' + fin.ev + ',' + fin.soi] : [], ou: fin.ou });
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); CACHE = null; return C; }, C: C,
    decouper: decouper, toutes: toutes, resume: resume, detail: detail, moment: moment
};
module.exports.route = function (req, res, sous, url, A) {
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method !== 'GET') return A.json(404, { erreur: 'Inconnu.' });
    if (sous === '') return sur(resume);
    if (sous === '/quete') return sur(function () { return detail(url.searchParams.get('id')); });
    if (sous === '/moment') return sur(function () { return moment(url.searchParams.get('id'), url.searchParams.get('quand')); });
    A.json(404, { erreur: 'Inconnu.' });
};
