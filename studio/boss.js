// ═══════════════════════════════════════════════════════════════════════════
//  L'ATELIER DE BOSS (Studio → 👑)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils (« en dernier ») : « La vie d'un
//  boss sur une frise : ses phases selon ses PV (50 %, 20 %…) ; ce que chaque
//  page de sa troupe déclenche ; ses compétences et leur priorité d'IA ; ses
//  balises et ce qu'elles font. Tu modifies ce que tu veux et l'arène l'essaie. »
//
//  Lu : la troupe (ses pages, leurs conditions, ce qu'elles font), chaque
//  ennemi et ceux en qui il se transforme (ses actions, leur priorité, leur
//  condition), ses balises (le texte du panneau, les plugins qui les lisent),
//  les seuils que des plugins tiennent (Mahoraga, le Chant).
//  Modifié (le reste se fait dans RPG Maker, le panneau ou la base) :
//    · une action : sa priorité (1-9), les bornes d'une condition de PV ou de PM ;
//    · une page de la troupe : le seuil de PV de l'ennemi, la portée (combat,
//      tour, moment), le tour (a + b·n).
//  Écrit comme la base : refusé tant que RPG Maker est ouvert ou si une valeur
//  a changé depuis qu'on l'a ouverte ; une copie avant (Sauvegardes du
//  Studio\boss) ; un lot dans studio/historique.json, que « ↶ Annuler » défait.
//
//    GET  /api/boss               → les troupes de boss
//    GET  /api/boss/troupe?id=n   → la frise d'une troupe
//    POST /api/boss/ecrire        → { changements: [...], motif }
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); }
function lireJ(f) { return JSON.parse(lireTexte(f)); }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function mod(n) { var m = require('./' + n + '.js'); if (!m.C || m.C.racine !== C.racine) m.configurer({ racine: C.racine }); return m; }
function P() { return mod('panneau'); }

var PORTEES = ['combat', 'tour', 'moment'];
var RE_BOSS = /<\s*(Boss|Meca\w*\s*:|Phases\s*:|Mahoraga|IA\s*:|Chant[^>]*:|Personnage)\s*[^>]*>|<\s*Rang\s*:\s*S\s*>/i;

function parametresDe(nom) {
    var t = lireTexte(F('js', 'plugins.js')), l = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1));
    var p = l.find(function (x) { return x.name === nom && x.status; });
    return p ? p.parameters : null;
}

// ── les troupes de boss ─────────────────────────────────────────────────────
function troupes() {
    var T = data('Troops'), E = data('Enemies');
    return T.map(function (t) {
        if (!t || !t.members.length) return null;
        var boss = t.members.filter(function (m) { var e = E[m.enemyId]; return e && RE_BOSS.test(e.note || ''); });
        if (!boss.length && !/boss/i.test(t.name || '')) return null;
        var pages = t.pages.filter(function (p) { return p.list.length > 1; }).length;
        return { id: t.id, nom: t.name, ennemis: t.members.map(function (m) { var e = E[m.enemyId]; return e ? e.name : '?'; }), pages: pages };
    }).filter(Boolean);
}

// ── ce que fait une page ────────────────────────────────────────────────────
function resumerPage(list, D) {
    var l = [], alertes = [];
    function nom(liste, id) { return (D[liste][id] || {}).name || ('n° ' + id); }
    (list || []).forEach(function (c, i) {
        var p = c.parameters || [];
        switch (c.code) {
            case 101: { var s = list[i + 1]; l.push({ k: 'message', t: '💬 ' + (s && s.code === 401 ? s.parameters[0] : '…') }); break; }
            case 105: l.push({ k: 'message', t: '📜 texte qui défile' }); break;
            case 102: l.push({ k: 'choix', t: '❓ ' + p[0].join(' / ') }); break;
            case 111: l.push({ k: 'si', t: 'Si ' + (p[0] === 0 ? 'interrupteur ' + p[1] + ' ' + (p[2] === 0 ? 'ON' : 'OFF') : p[0] === 1 ? 'variable ' + p[1] : p[0] === 12 ? 'script ' + String(p[1]).slice(0, 50) : '(condition ' + p[0] + ')') }); break;
            case 117: l.push({ k: 'commun', t: '⚙ événement commun ' + p[0] + ' « ' + nom('ce', p[0]) + ' »', ce: p[0] }); break;
            case 121: l.push({ k: 'interrupteur', t: '🔘 interrupteur ' + p[0] + (p[1] !== p[0] ? '-' + p[1] : '') + ' ' + (p[2] === 0 ? 'ON' : 'OFF') }); break;
            case 122: l.push({ k: 'variable', t: '🔢 variable ' + p[0] }); break;
            case 108: l.push({ k: 'note', t: '✎ ' + String(p[0]).slice(0, 70) }); break;
            case 124: l.push({ k: 'chrono', t: '⏱ chronomètre ' + (p[0] === 0 ? 'lancé' : 'arrêté') }); break;
            case 132: l.push({ k: 'son', t: '🎵 musique de combat ' + ((p[0] || {}).name || '') }); break;
            case 224: l.push({ k: 'ecran', t: '⚡ éclair à l\'écran' }); break;
            case 242: l.push({ k: 'son', t: '🎵 la musique s\'efface (' + p[0] + ' s)' }); break;
            case 244: l.push({ k: 'son', t: '🎵 la musique d\'avant reprend' }); break;
            case 313: l.push({ k: 'etat', t: (p[2] === 0 ? '＋ ' : '− ') + 'état « ' + nom('etats', p[3]) + ' » sur un héros' }); break;
            case 241: l.push({ k: 'son', t: '🎵 musique ' + ((p[0] || {}).name || '(aucune)') }); break;
            case 250: l.push({ k: 'son', t: '🔊 ' + ((p[0] || {}).name || '') }); break;
            case 223: l.push({ k: 'ecran', t: '🎨 teinte de l\'écran' }); break;
            case 225: l.push({ k: 'ecran', t: '📳 l\'écran tremble' }); break;
            case 230: l.push({ k: 'attente', t: '⏳ ' + p[0] + ' images' }); break;
            case 301: l.push({ k: 'alerte', t: '⚔ Traitement du combat : ne fait rien en combat' }); alertes.push('« Traitement du combat » dans un combat ne fait rien : une phase 2 se fait par « Transformer l\'ennemi ».'); break;
            case 331: l.push({ k: 'pv', t: '❤ PV de l\'ennemi ' + (p[0] < 0 ? 'tous' : '#' + (p[0] + 1)) + ' ' + (p[1] === 0 ? '+' : '−') + (p[2] === 0 ? p[3] : 'variable ' + p[3]) }); break;
            case 333: l.push({ k: 'etat', t: (p[1] === 0 ? '＋ ' : '− ') + 'état « ' + nom('etats', p[2]) + ' » sur ' + (p[0] < 0 ? 'tous' : 'l\'ennemi #' + (p[0] + 1)), etat: p[2], pose: p[1] === 0 }); break;
            case 334: l.push({ k: 'soin', t: '✚ Soigner l\'ennemi ' + (p[0] < 0 ? 'tous' : '#' + (p[0] + 1)) + ' (retire aussi ses états, Immortel compris)', soin: true }); break;
            case 335: l.push({ k: 'apparait', t: '👁 l\'ennemi #' + (p[0] + 1) + ' apparaît' }); break;
            case 336: l.push({ k: 'transforme', t: '🔁 Transformer l\'ennemi #' + (p[0] + 1) + ' en « ' + nom('ennemis', p[1]) + ' »', en: p[1], place: p[0] }); break;
            case 337: l.push({ k: 'animation', t: '✨ animation ' + p[1] }); break;
            case 339: l.push({ k: 'force', t: '⚡ force ' + (p[0] === 0 ? 'l\'ennemi #' + (p[1] + 1) : 'le héros ' + p[1]) + ' à lancer « ' + nom('competences', p[2]) + ' »' }); break;
            case 340: l.push({ k: 'fin', t: '⏹ Abandonner le combat' }); break;
            case 355: l.push({ k: 'script', t: '⌨ ' + String(p[0]).slice(0, 70) }); break;
            case 356: l.push({ k: 'plugin', t: '🧩 ' + String(p[0]).slice(0, 70) }); break;
        }
    });
    return { lignes: l, alertes: alertes };
}

function conditionsPage(c, membres, D) {
    var l = [];
    if (c.turnEnding) l.push('à la fin du tour');
    if (c.turnValid) l.push('au tour ' + c.turnA + (c.turnB ? ' + ' + c.turnB + 'n' : ''));
    if (c.enemyValid) l.push((membres[c.enemyIndex] || {}).nom ? '« ' + membres[c.enemyIndex].nom + ' » à ' + c.enemyHp + ' % ou moins' : 'l\'ennemi #' + (c.enemyIndex + 1) + ' à ' + c.enemyHp + ' % ou moins');
    if (c.actorValid) l.push('« ' + ((D.heros[c.actorId] || {}).name || c.actorId) + ' » à ' + c.actorHp + ' % ou moins');
    if (c.switchValid) l.push('interrupteur ' + c.switchId + ' « ' + (D.interrupteurs[c.switchId] || '') + ' » ON');
    return l;
}

// ── la frise d'une troupe ───────────────────────────────────────────────────
function frise(id) {
    var T = data('Troops'), t = T[id];
    if (!t) throw erreur('Pas de troupe n° ' + id + '.', 404);
    var E = data('Enemies'), S = data('Skills'), ST = data('States'), sys = data('System');
    var D = { ce: data('CommonEvents'), etats: ST, ennemis: E, competences: S, heros: data('Actors'), interrupteurs: sys.switches };
    var arene = mod('arene'), R = arene.reglagesDuJeu();
    var cat = {}; try { P().catalogueBalises().forEach(function (b) { cat[b.balise.toLowerCase()] = b; }); } catch (e) {}
    var membres = t.members.map(function (m, i) { var e = E[m.enemyId]; return { place: i, id: m.enemyId, nom: e ? e.name : '?' }; });

    // les pages
    var pages = t.pages.map(function (p, i) {
        var r = resumerPage(p.list, D), c = p.conditions, alertes = r.alertes.slice();
        var vide = p.list.length <= 1;
        var aucune = !c.turnEnding && !c.turnValid && !c.enemyValid && !c.actorValid && !c.switchValid;
        if (p.span === 2 && r.lignes.some(function (x) { return x.k === 'message'; })) alertes.push('En « Moment » avec un message : la page se relance dès qu\'elle finit (CombatFluide la joue une fois par étape du combat).');
        if (r.lignes.some(function (x) { return x.soin; }) && r.lignes.some(function (x) { return x.etat === 3 && x.pose; }) === false && c.enemyValid && c.enemyHp === 0)
            alertes.push('« Soigner l\'ennemi » retire Immortel : sans le reposer après, il tombera au prochain 0 %.');
        if (c.enemyValid && c.enemyHp === 0) {
            var immortel = t.pages.some(function (q) { return q.list.some(function (x) { return x.code === 333 && x.parameters[1] === 0 && x.parameters[2] === 3; }); });
            if (!immortel) alertes.push('Une page « à 0 % » ne se joue que s\'il ne tombe pas : posez-lui Immortel (état 3) avant.');
        }
        return { index: i, numero: i + 1, vide: vide, aucune: aucune, portee: p.span, porteeTexte: PORTEES[p.span] || '?', conditions: c, quand: conditionsPage(c, membres, D), fait: r.lignes, alertes: alertes };
    });

    // les ennemis : ceux de la troupe, puis ceux en qui ils se transforment
    var vus = {}, file = membres.map(function (m) { return { id: m.id, place: m.place, par: null }; }), ennemis = [];
    pages.forEach(function (p) { p.fait.forEach(function (x) { if (x.k === 'transforme') file.push({ id: x.en, place: x.place, par: p.numero }); }); });
    file.forEach(function (f) {
        if (vus[f.id]) return; vus[f.id] = 1;
        var e = E[f.id]; if (!e) return;
        var rang = (function () { var n = e.note || ''; if (/<\s*(Meca\w*|Phases)\s*:/i.test(n)) return 'BOSS'; var m = /<\s*Rang\s*:\s*([^>]*)>/i.exec(n); return m ? m[1].trim().toUpperCase() : null; })();
        var bal = []; var re = /<([^<>\/:]{1,40})(?::([^<>]*))?>/g, m;
        while ((m = re.exec(e.note || ''))) { var k = m[1].trim(), b = cat[k.toLowerCase()] || {}; bal.push({ cle: k, valeur: m[2] === undefined ? '' : m[2].trim(), desc: b.desc || '', plugins: b.plugins || [] }); }
        // les seuils que tient un plugin
        var seuils = [];
        if (/<\s*Mahoraga\s*>/i.test(e.note || '')) {
            var pm = parametresDe('MahoragaBoss');
            if (pm) { seuils.push({ pv: Number(pm.seuilBete || 50), nom: 'La Bête', par: 'MahoragaBoss' }); seuils.push({ pv: Number(pm.seuilSceau || 20), nom: '⛓ Le Sceau (il ne tombe plus : tenir ' + (pm.toursSceau || 8) + ' tours)', par: 'MahoragaBoss' }); }
        }
        if (/<\s*Chant\s*:/i.test(e.note || '')) {
            var pc = parametresDe('LeChant'), sb = /<\s*Chant seuil\s*:\s*(\d+)\s*>/i.exec(e.note || '');
            if (pc) seuils.push({ pv: Number(sb ? sb[1] : pc.seuil || 70), nom: '♪ Le Chant (puis tous les ' + (((/<\s*Chant tours\s*:\s*(\d+)/i.exec(e.note) || [])[1]) || pc.tours || 3) + ' tours)', par: 'LeChant' });
        }
        var nombre = /<\s*MecaNombre\s*:\s*(\d+)/i.exec(e.note || '');
        if (nombre) seuils.push({ pv: 100, nom: 'Petits en nombre : jusqu\'à +' + nombre[1] + ' % de force quand ses PV baissent', par: 'MecaniquesDeBoss', continu: true });
        var pv = arene.enJeu(e.params, rang, R)[0];
        ennemis.push({
            id: e.id, nom: e.name, place: f.place, transformePar: f.par, rang: rang, pvFiche: e.params[0], pvJeu: pv, image: e.battlerName, teinte: e.battlerHue,
            dossier: sys.optSideView ? 'sv_enemies' : 'enemies', balises: bal, seuils: seuils,
            actions: e.actions.map(function (a, i) {
                var s = S[a.skillId] || {};
                return { index: i, id: a.skillId, nom: s.name || ('compétence ' + a.skillId), priorite: a.rating, type: a.conditionType, p1: a.conditionParam1, p2: a.conditionParam2,
                    quand: arene.condition(a, ST), description: (s.description || '').replace(/\s+/g, ' ').slice(0, 160) };
            })
        });
    });

    // les marques sur la frise (100 % → 0 %)
    var marques = [];
    pages.forEach(function (p) {
        if (p.vide || !p.conditions.enemyValid) return;
        var m = membres[p.conditions.enemyIndex] || {};
        var cle = p.fait.find(function (x) { return x.k === 'transforme'; }) || p.fait.find(function (x) { return x.k === 'message'; }) || p.fait.find(function (x) { return x.k !== 'si' && x.k !== 'note'; }) || p.fait[0] || {};
        marques.push({ pv: p.conditions.enemyHp, sorte: 'page', page: p.numero, ennemi: m.id, nom: 'page ' + p.numero, texte: cle.t || '', alerte: p.alertes.length > 0,
            transforme: p.fait.some(function (x) { return x.k === 'transforme'; }) });
    });
    ennemis.forEach(function (e) {
        e.seuils.forEach(function (s) { if (!s.continu) marques.push({ pv: s.pv, sorte: 'plugin', ennemi: e.id, nom: s.nom, texte: s.par }); });
        e.actions.forEach(function (a) { if (a.type === 2 && !(a.p1 <= 0 && a.p2 >= 1) && a.p1 <= 1) marques.push({ pv: Math.round(a.p2 * 100), bas: Math.round(a.p1 * 100), sorte: 'action', ennemi: e.id, nom: a.nom, texte: 'priorité ' + a.priorite }); });
    });
    marques.sort(function (a, b) { return b.pv - a.pv; });
    var autres = pages.filter(function (p) { return !p.vide && !p.conditions.enemyValid; });
    return { id: t.id, nom: t.name, membres: membres, pages: pages, ennemis: ennemis, marques: marques, horsFrise: autres.map(function (p) { return p.numero; }) };
}

// ── écrire ──────────────────────────────────────────────────────────────────
//  { genre:'action', ennemi, index, champ: 'priorite'|'p1'|'p2', avant, apres }
//  { genre:'page', troupe, index, champ: 'pv'|'portee'|'tourA'|'tourB', avant, apres }
var CHAMPS = {
    action: { priorite: 'rating', p1: 'conditionParam1', p2: 'conditionParam2' },
    page: { pv: 'conditions.enemyHp', portee: 'span', tourA: 'conditions.turnA', tourB: 'conditions.turnB' }
};
function obtenir(o, cle) { return cle.split('.').reduce(function (x, k) { return x == null ? undefined : x[k]; }, o); }
function poser(o, cle, v) { var k = cle.split('.'), x = o; for (var i = 0; i < k.length - 1; i++) x = x[k[i]]; x[k[k.length - 1]] = v; }
function texte(l, eol) { return '[' + eol + l.map(function (x) { return JSON.stringify(x); }).join(',' + eol) + eol + ']'; }
function lireF(n) { var t = lireTexte(F('data', n + '.json')); return { liste: JSON.parse(t), eol: t.indexOf('\r\n') >= 0 ? '\r\n' : '\n' }; }

function valeur(genre, champ, v, cible, ou) {
    var n = Number(v);
    if (v === '' || v === null || v === undefined || !isFinite(n)) throw erreur('Un nombre est attendu' + ou + '.');
    if (genre === 'action' && champ === 'priorite') { if (n !== Math.round(n) || n < 1 || n > 9) throw erreur('La priorité va de 1 à 9' + ou + '.'); return n; }
    if (genre === 'action') {
        if (cible.conditionType !== 2 && cible.conditionType !== 3) throw erreur('Cette action n\'a pas de condition de PV ou de PM' + ou + '.');
        if (n < 0 || n > 1) throw erreur('Une part de 0 à 1 est attendue (0,5 = 50 %)' + ou + '.');
        return Math.round(n * 1000) / 1000;
    }
    if (champ === 'pv') { if (!cible.conditions.enemyValid) throw erreur('Cette page n\'a pas de condition sur les PV d\'un ennemi' + ou + '.'); if (n !== Math.round(n) || n < 0 || n > 100) throw erreur('Un seuil de 0 à 100 % est attendu' + ou + '.'); return n; }
    if (champ === 'portee') { if ([0, 1, 2].indexOf(n) < 0) throw erreur('La portée est 0 (combat), 1 (tour) ou 2 (moment)' + ou + '.'); return n; }
    if (!cible.conditions.turnValid) throw erreur('Cette page n\'a pas de condition de tour' + ou + '.');
    if (n !== Math.round(n) || n < 0 || n > 999) throw erreur('Un tour de 0 à 999 est attendu' + ou + '.');
    return n;
}

function ecrire(changements, motif, rappel) {
    if (!Array.isArray(changements) || !changements.length) return rappel(erreur('Rien à écrire.'));
    P().quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant le projet, il réécrirait Enemies.json et Troops.json, et ton changement serait perdu). Tu peux quand même l\'essayer dans l\'arène après l\'avoir enregistré.', 409));
        try {
            var fich = { Enemies: lireF('Enemies'), Troops: lireF('Troops') }, journal = [];
            changements.forEach(function (ch) {
                var genre = ch.genre, cle = (CHAMPS[genre] || {})[ch.champ];
                if (!cle) throw erreur('Ce champ ne se modifie pas ici : ' + genre + ' · ' + ch.champ);
                var cible, ou, nomFiche, fichier;
                if (genre === 'action') {
                    var e = fich.Enemies.liste[Number(ch.ennemi)]; if (!e) throw erreur('Ennemi introuvable : ' + ch.ennemi, 404);
                    cible = e.actions[Number(ch.index)]; if (!cible) throw erreur('« ' + e.name + ' » n\'a pas d\'action n° ' + (Number(ch.index) + 1) + '.', 404);
                    ou = ' (« ' + e.name + ' », action ' + (Number(ch.index) + 1) + ')'; nomFiche = e.name; fichier = 'Enemies';
                } else {
                    var t = fich.Troops.liste[Number(ch.troupe)]; if (!t) throw erreur('Troupe introuvable : ' + ch.troupe, 404);
                    cible = t.pages[Number(ch.index)]; if (!cible) throw erreur('La troupe « ' + t.name + ' » n\'a pas de page ' + (Number(ch.index) + 1) + '.', 404);
                    ou = ' (troupe « ' + t.name + ' », page ' + (Number(ch.index) + 1) + ')'; nomFiche = t.name; fichier = 'Troops';
                }
                var actuel = obtenir(cible, cle);
                if (ch.hasOwnProperty('avant') && JSON.stringify(actuel) !== JSON.stringify(ch.avant))
                    throw erreur('Cette valeur a changé depuis que tu l\'as ouverte' + ou + ' (RPG Maker, ou une autre page). Recharge.', 409);
                var v = valeur(genre, ch.champ, ch.apres, cible, ou);
                if (v === actuel) return;
                poser(cible, cle, v);
                journal.push({ type: 'boss', genre: genre, fichier: fichier, ennemi: genre === 'action' ? Number(ch.ennemi) : undefined, troupe: genre === 'page' ? Number(ch.troupe) : undefined,
                    index: Number(ch.index), champ: ch.champ, nom: nomFiche, avant: actuel, apres: v });
            });
            // une condition de PV qui se contredit après coup
            journal.filter(function (j) { return j.genre === 'action'; }).forEach(function (j) {
                var a = fich.Enemies.liste[j.ennemi].actions[j.index];
                if (a.conditionParam1 > a.conditionParam2) throw erreur('La borne basse dépasse la borne haute (« ' + j.nom + ' », action ' + (j.index + 1) + ') : l\'action ne partirait jamais.');
            });
            if (!journal.length) return rappel(null, { ecrit: false, journal: [] });
            var copies = [];
            ['Enemies', 'Troops'].forEach(function (n) {
                if (!journal.some(function (j) { return j.fichier === n; })) return;
                var f = F('data', n + '.json');
                copies.push(P().copieDeSecours(f, 'boss', n));
                fs.writeFileSync(f, texte(fich[n].liste, fich[n].eol));
            });
            var lot = P().noterHistorique(journal, motif || ('👑 ' + journal.length + ' changement(s) de boss'));
            rappel(null, { ecrit: true, journal: journal, lot: lot, copies: copies });
        } catch (e) { rappel(e); }
    });
}
function inscrireAnnulation() {
    P().annulateurs.boss = {
        inverse: function (c) { var x = Object.assign({}, c); x.avant = c.apres; x.apres = c.avant; return x; },
        ecrire: function (liste, motif, rappel) { ecrire(liste, motif, rappel); }
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); inscrireAnnulation(); return C; }, C: C,
    troupes: troupes, frise: frise, ecrire: ecrire
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(troupes);
    if (!post && sous === '/troupe') return sur(function () { return frise(Number(q.get('id'))); });
    if (post && sous === '/ecrire') return A.corps(function (d) { ecrire(d.changements, d.motif, A.rappel); });
    A.json(404, { erreur: 'Inconnu.' });
};
