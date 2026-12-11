// ═══════════════════════════════════════════════════════════════════════════
//  L'ARÈNE (Studio → ⚔)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : l'arène. Une troupe : qui la
//  compose (l'image, les chiffres de la fiche et ceux du jeu — le rang les
//  multiplie, EquilibreDesCombats —, son instinct, ses mécaniques, ce qu'elle
//  fait et quand), où on la combat ; puis la combattre dans le vrai jeu, avec
//  l'équipe et le niveau qu'on veut (rien n'est écrit), ou la simuler N fois
//  (le simulateur des bancs, par le panneau) ; et l'historique de ses combats,
//  pour comparer avant / après un réglage.
//
//    GET  /api/arene               → les troupes (membres, rang, combattue ?)
//    GET  /api/arene/troupe?id=n   → le portrait d'une troupe
//    GET  /api/arene/combats?troupe=n → l'historique (combats joués et simulés)
//    POST /api/arene/combat        → garder un combat joué dans l'essai
//    POST /api/arene/simuler       → { troupe, niveau, combats, vesper } : une tâche du panneau
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function panneau() { var p = require('./panneau.js'); if (!p.C.racine) p.configurer({ racine: C.racine }); return p; }
function references() { var r = require('./references.js'); r.configurer({ racine: C.racine }); return r; }

// ── ce que le jeu fait d'une fiche : le rang (EquilibreDesCombats), les plafonds (YEP_CoreEngine) ──
function reglagesDuJeu() {
    var t = fs.readFileSync(F('js', 'plugins.js'), 'utf8'), out = { mult: null, plafonds: { pv: 999999, pm: 9999, param: 999 } };
    var m = /"name":"EquilibreDesCombats","status":(true|false)[^}]*?"parameters":(\{[^}]*\})/.exec(t);
    if (m && m[1] === 'true') {
        var p = JSON.parse(m[2]); function n(k) { var v = parseFloat(p[k]); return isNaN(v) || v <= 0 ? 1 : v; }
        out.mult = {};
        ['D', 'C', 'B', 'A', 'S'].forEach(function (r) { out.mult[r] = { pv: n('pv' + r), force: n('force' + r) }; });
        out.mult.BOSS = { pv: n('pvBoss'), force: n('forceBoss') };
    }
    var y = /"name":"YEP_CoreEngine","status":true[^}]*?"parameters":(\{[^}]*\})/.exec(t);
    if (y) { var q = JSON.parse(y[1]); out.plafonds = { pv: +q['Enemy MaxHP'] || 999999, pm: +q['Enemy MaxMP'] || 9999, param: +q['Enemy Parameter'] || 999 }; }
    return out;
}
function rangDe(note) {
    if (/<\s*(Meca\w*|Phases)\s*:/i.test(note || '')) return 'BOSS';
    var m = /<\s*Rang\s*:\s*([^>]*)>/i.exec(note || '');
    return m ? String(m[1]).trim().toUpperCase() : null;
}
function balises(note) {
    var l = [], m, re = /<([^<>\/:]{1,40})(?::([^<>]*))?>/g;
    while ((m = re.exec(note || ''))) l.push({ cle: m[1].trim(), valeur: m[2] === undefined ? '' : m[2].trim() });
    return l;
}
function enJeu(params, rang, R) {
    var mu = R.mult && rang && R.mult[rang] ? R.mult[rang] : { pv: 1, force: 1 };
    return params.map(function (v, i) {
        var x = i === 0 ? Math.round(v * mu.pv) : (i === 2 || i === 4) ? Math.round(v * mu.force) : v;
        var plafond = i === 0 ? R.plafonds.pv : i === 1 ? R.plafonds.pm : R.plafonds.param;
        return Math.min(x, plafond);
    });
}
var CONDITIONS = ['toujours', 'au tour', 'PV', 'PM', 'sous l\'état', 'niveau de l\'équipe', 'interrupteur'];
function condition(a, etats) {
    var t = a.conditionType, p1 = a.conditionParam1, p2 = a.conditionParam2;
    if (t === 0) return 'toujours';
    if (t === 1) return 'au tour ' + p1 + (p2 ? ' + ' + p2 + 'n' : '');
    // MV compare une part (0 à 1) : « entre 0 et 50 » écrit à la place de 0,5 est toujours vrai
    if (t === 2 || t === 3) return (t === 2 ? 'PV' : 'PM') + ' entre ' + Math.round(p1 * 100) + ' et ' + Math.round(p2 * 100) + ' %' + (p1 <= 0 && p2 >= 1 ? ' (toujours vrai)' : p1 > 1 ? ' (jamais vrai)' : '');
    if (t === 4) return 'sous « ' + ((etats[p1] || {}).name || ('état ' + p1)) + ' »';
    if (t === 5) return 'équipe au niveau ' + p1 + ' ou plus';
    if (t === 6) return 'interrupteur ' + p1 + ' allumé';
    return CONDITIONS[t] || '?';
}

function combattues() {
    var r = references().resume('troupe'), par = {};
    r.liste.forEach(function (x) { par[x.id] = x.n; });
    return par;
}
function troupes() {
    var T = data('Troops'), E = data('Enemies'), n = combattues();
    return T.map(function (t) {
        if (!t || (!t.name && !t.members.length)) return null;
        var membres = t.members.map(function (m) { var e = E[m.enemyId]; return e ? { id: e.id, nom: e.name, rang: rangDe(e.note), boss: /<\s*Boss\s*>/i.test(e.note) || rangDe(e.note) === 'BOSS' } : null; }).filter(Boolean);
        var rangs = membres.map(function (m) { return m.rang; }).filter(Boolean);
        return { id: t.id, nom: t.name, membres: membres, rang: rangs.indexOf('BOSS') >= 0 ? 'BOSS' : rangs.sort().reverse()[0] || null, boss: membres.some(function (m) { return m.boss; }), combattue: n[t.id] || 0 };
    }).filter(Boolean);
}
function troupe(id) {
    var T = data('Troops'), t = T[id];
    if (!t) throw erreur('Pas de troupe n° ' + id + '.', 404);
    var E = data('Enemies'), S = data('Skills'), ST = data('States'), sys = data('System'), R = reglagesDuJeu();
    var membres = t.members.map(function (m, i) {
        var e = E[m.enemyId]; if (!e) return { place: i + 1, id: m.enemyId, nom: '(ennemi ' + m.enemyId + ' introuvable)', x: m.x, y: m.y };
        var rang = rangDe(e.note);
        return {
            place: i + 1, id: e.id, nom: e.name, x: m.x, y: m.y, cache: !!m.hidden,
            image: e.battlerName, teinte: e.battlerHue, dossier: sys.optSideView ? 'sv_enemies' : 'enemies',
            rang: rang, params: e.params, enJeu: enJeu(e.params, rang, R), exp: e.exp, or: e.gold,
            balises: balises(e.note), instinct: ((/<\s*Instinct\s*:\s*([^>]*)>/i.exec(e.note) || [])[1] || '').trim(),
            actions: e.actions.map(function (a) { var s = S[a.skillId] || {}; return { id: a.skillId, nom: s.name || ('compétence ' + a.skillId), priorite: a.rating, quand: condition(a, ST), description: (s.description || '').replace(/\s+/g, ' ').slice(0, 160) }; }),
            butin: e.dropItems.filter(function (d) { return d.kind; }).map(function (d) { var l = d.kind === 1 ? data('Items') : d.kind === 2 ? data('Weapons') : data('Armors'); return { nom: (l[d.dataId] || {}).name || '?', chance: '1/' + d.denominator }; })
        };
    });
    var lieux = [];
    try { lieux = references().detail('troupe', id).refs.map(function (r) { return { ou: r.ou, mot: r.mot, texte: r.texte }; }); } catch (e) {}
    var pages = t.pages.filter(function (p) { return p.list.length > 1; }).length;
    var totaux = membres.reduce(function (o, m) { if (m.enJeu) { o.pv += m.enJeu[0]; o.exp += m.exp || 0; o.or += m.or || 0; } return o; }, { pv: 0, exp: 0, or: 0 });
    return { id: t.id, nom: t.name, membres: membres, lieux: lieux, pages: pages, totaux: totaux, rangs: R.mult, plafonds: R.plafonds, equilibre: !!R.mult };
}

// ── l'historique : les combats joués dans l'essai, les simulations du panneau ──
function fichier() { return F('studio', 'arene.json'); }
function lire() { try { return lireJ(fichier()).combats || []; } catch (e) { return []; } }
function garderCombat(c) {
    var id = Number(c.troupe), T = data('Troops');
    if (!T[id]) throw erreur('Pas de troupe n° ' + c.troupe + '.', 404);
    if (typeof c.victoire !== 'boolean') throw erreur('Victoire ou défaite ?');
    var A = data('Actors');
    var heros = (c.heros || []).filter(function (h) { return A[h.id]; }).map(function (h) {
        function n(v) { return Math.max(0, Math.round(Number(v) || 0)); }
        return { id: Number(h.id), nom: A[h.id].name, inflige: n(h.inflige), recu: n(h.recu), soins: n(h.soins), tombe: n(h.tombe) };
    });
    var l = lire();
    var x = { n: l.reduce(function (m, y) { return Math.max(m, y.n || 0); }, 0) + 1, sorte: 'joue', troupe: id, nom: T[id].name, date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        niveau: Math.max(1, Math.min(99, Math.round(Number(c.niveau) || 1))), equipe: (c.equipe || []).map(Number).filter(function (i) { return A[i]; }),
        victoire: c.victoire, fuite: !!c.fuite, tours: Math.max(0, Math.round(Number(c.tours) || 0)), secondes: Math.max(0, Math.round(Number(c.secondes) || 0)),
        heros: heros, coup: c.coup && c.coup.v ? { v: Math.round(c.coup.v), nom: String(c.coup.nom || '').slice(0, 80), qui: (A[c.coup.qui] || {}).name || '' } : null, note: String(c.note || '').slice(0, 300) };
    l.push(x);
    fs.writeFileSync(fichier(), JSON.stringify({ combats: l }, null, 1) + '\n');
    return x;
}
function combats(id) {
    id = Number(id);
    var joues = lire().filter(function (c) { return c.troupe === id; });
    var sims = [];
    try {
        panneau().lesMesures().forEach(function (m) {
            if (!m.options || m.options.mode !== 'troupe' || !m.resume || m.resume.genre !== 'troupes') return;
            m.resume.lignes.forEach(function (l) {
                if (l.id !== id) return;
                sims.push({ n: m.num, sorte: 'simule', troupe: id, date: m.date, niveau: l.niveau, combats: l.combats, victoires: l.victoires, tours: l.tours, parts: l.parts, etiquette: m.etiquette || '', brouillon: (m.brouillon || []).length });
            });
        });
    } catch (e) {}
    return joues.concat(sims).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) || b.n - a.n; });
}
function simuler(o) {
    var id = Number(o.troupe);
    if (!data('Troops')[id]) throw erreur('Pas de troupe n° ' + o.troupe + '.', 404);
    return panneau().mesurer({ mode: 'troupe', troupes: String(id), niveau: o.niveau ? Number(o.niveau) : '', combats: Math.max(1, Math.min(20, Number(o.combats) || 3)),
        vesper: o.vesper || '', etiquette: '⚔ Arène · ' + (data('Troops')[id].name || ('troupe ' + id)) + (o.etiquette ? ' · ' + o.etiquette : ''), brouillon: !!o.brouillon });
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); return C; }, C: C,
    troupes: troupes, troupe: troupe, combats: combats, garderCombat: garderCombat, simuler: simuler, reglagesDuJeu: reglagesDuJeu, enJeu: enJeu, condition: condition
};
module.exports.route = function (req, res, sous, url, A) {
    var q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method === 'POST') {
        if (sous === '/combat') return A.corps(function (d) { sur(function () { return garderCombat(d); }); });
        if (sous === '/simuler') return A.corps(function (d) { sur(function () { return simuler(d); }); });
        return A.json(404, { erreur: 'Inconnu.' });
    }
    if (sous === '') return sur(troupes);
    if (sous === '/troupe') return sur(function () { return troupe(Number(q.get('id'))); });
    if (sous === '/combats') return sur(function () { return combats(q.get('troupe')); });
    A.json(404, { erreur: 'Inconnu.' });
};
