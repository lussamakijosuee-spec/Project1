// ============================================================================
//  LES MODÈLES — studio/modeles.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Créer
//  une compétence, un ennemi ou un boss (et sa troupe) à partir d'un formulaire,
//  avec les balises que les plugins du jeu lisent (<Art:>, <Rang:>, <Instinct:>,
//  <Boss>…) et des chiffres tirés des fiches du jeu (la médiane de son rang).
//  On l'essaie dans le vrai jeu AVANT de l'écrire (le jeu de l'essai lit les
//  fiches proposées, rien n'est écrit), puis « Créer » l'écrit :
//    · jamais par-dessus une fiche : une place libre (sans nom, sans note, que
//      rien ne cite), la première après la dernière fiche nommée ;
//    · jamais tant que RPG Maker est ouvert ; une copie avant ; un lot dans
//      l'historique que « ↶ Annuler » défait (la place redevient vide).
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); }
function lireData(n) { var t = lireTexte(F('data', n + '.json')); return { liste: JSON.parse(t), eol: t.indexOf('\r\n') >= 0 ? '\r\n' : '\n' }; }
function texte(l, eol) { return '[' + eol + l.map(function (x) { return JSON.stringify(x); }).join(',' + eol) + eol + ']'; }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
var panneau = null;
function P() { return panneau || (panneau = require('./panneau.js')); }
function nombre(v, def, min, max) { var n = Number(v); if (v === '' || v === null || v === undefined || !isFinite(n)) n = def; if (min !== undefined) n = Math.max(min, n); if (max !== undefined) n = Math.min(max, n); return n; }
function propre(t) { return String(t === undefined || t === null ? '' : t).replace(/[<>]/g, '').trim(); }
function mediane(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? a[a.length >> 1] : 0; }
var RANGS = ['D', 'C', 'B', 'A', 'S'];

// ── les fiches vides, comme RPG Maker les crée ──────────────────────────────
var VIDE = {
    Skills: function (id) { return { id: id, animationId: 0, damage: { critical: false, elementId: 0, formula: '0', type: 0, variance: 20 }, description: '', effects: [], hitType: 0, iconIndex: 0, message1: '', message2: '', mpCost: 0, name: '', note: '', occasion: 0, repeats: 1, requiredWtypeId1: 0, requiredWtypeId2: 0, scope: 0, speed: 0, stypeId: 1, successRate: 100, tpCost: 0, tpGain: 0 }; },
    Enemies: function (id) { return { id: id, actions: [{ conditionParam1: 0, conditionParam2: 0, conditionType: 0, rating: 5, skillId: 1 }], battlerHue: 0, battlerName: '', dropItems: [{ dataId: 1, denominator: 1, kind: 0 }, { dataId: 1, denominator: 1, kind: 0 }, { dataId: 1, denominator: 1, kind: 0 }], exp: 0, traits: [{ code: 22, dataId: 0, value: 0.95 }, { code: 22, dataId: 1, value: 0.05 }, { code: 31, dataId: 1, value: 0 }], gold: 0, name: '', note: '', params: [100, 0, 10, 10, 10, 10, 10, 10] }; },
    Troops: function (id) { return { id: id, members: [], name: '', pages: [{ conditions: { actorHp: 50, actorId: 1, actorValid: false, enemyHp: 50, enemyIndex: 0, enemyValid: false, switchId: 1, switchValid: false, turnA: 0, turnB: 0, turnEnding: false, turnValid: false }, list: [{ code: 0, indent: 0, parameters: [] }], span: 0 }] }; }
};

// ── une place libre : sans nom, sans note, que rien ne cite ─────────────────
function citees(fichier) {
    var c = {};
    if (fichier === 'Enemies') lireData('Troops').liste.forEach(function (t) { if (t) t.members.forEach(function (m) { c[m.enemyId] = 1; }); });
    if (fichier === 'Skills') {
        lireData('Classes').liste.forEach(function (k) { if (k) k.learnings.forEach(function (l) { c[l.skillId] = 1; }); });
        lireData('Enemies').liste.forEach(function (e) { if (e) e.actions.forEach(function (a) { c[a.skillId] = 1; }); });
    }
    return c;
}
function estLibre(fichier, e, cite) {
    if (!e) return false;
    if (String(e.name || '').trim() || (e.note || '').trim()) return false;
    if (cite[e.id]) return false;
    if (fichier === 'Troops') return !e.members.length && e.pages.length === 1 && e.pages[0].list.length <= 1;
    if (fichier === 'Skills') return !(e.description || '').trim() && !e.effects.length;
    return true;
}
/** n places libres dans un fichier (sans compter celles déjà prises) : après la dernière fiche nommée, sinon n'importe où, sinon au bout. */
function places(fichier, n, prises) {
    var l = lireData(fichier).liste, cite = citees(fichier), dernier = 0, r = [];
    prises = prises || {};
    l.forEach(function (e, i) { if (e && String(e.name || '').trim()) dernier = i; });
    function essayer(depuis) { for (var i = depuis; i < l.length && r.length < n; i++) if (!prises[i] && r.indexOf(i) < 0 && estLibre(fichier, l[i], cite)) r.push(i); }
    essayer(dernier + 1); essayer(1);
    for (var k = l.length; r.length < n; k++) if (!prises[k] && r.indexOf(k) < 0) r.push(k);
    return r.sort(function (a, b) { return a - b; });
}

// ── ce que le formulaire propose (lu dans le jeu) ───────────────────────────
function infos() {
    var sys = JSON.parse(lireTexte(F('data', 'System.json')));
    var E = lireData('Enemies').liste, S = lireData('Skills').liste;
    var parRang = {};
    E.forEach(function (e) {
        if (!e || !String(e.name).trim()) return;
        var boss = /<Boss>/i.test(e.note) || /<Meca\w*\s*:|<Phases\s*:/i.test(e.note);
        var m = /<Rang:\s*(\w+)\s*>/i.exec(e.note), k = boss ? 'boss' : m ? m[1].toUpperCase() : null;
        if (!k) return;
        (parRang[k] = parRang[k] || []).push(e);
    });
    var rangs = {};
    Object.keys(parRang).forEach(function (k) {
        var l = parRang[k];
        rangs[k] = { n: l.length, params: [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return mediane(l.map(function (e) { return e.params[i]; })); }), exp: mediane(l.map(function (e) { return e.exp; })), gold: mediane(l.map(function (e) { return e.gold; })) };
    });
    function valeursDe(balise) { var v = {}; E.forEach(function (e) { var m = e && new RegExp('<' + balise + ':\\s*([^>]+)>', 'i').exec(e.note); if (m) v[m[1].trim()] = (v[m[1].trim()] || 0) + 1; }); return Object.keys(v).sort(function (a, b) { return v[b] - v[a]; }); }
    var dossier = sys.optSideView ? 'sv_enemies' : 'enemies', images = [];
    try { images = fs.readdirSync(F('img', dossier)).filter(function (f) { return /\.png$/i.test(f); }).map(function (f) { return f.replace(/\.png$/i, ''); }).sort(); } catch (e) {}
    var anim = []; try { anim = JSON.parse(lireTexte(F('data', 'Animations.json'))).filter(Boolean).map(function (a) { return { id: a.id, nom: a.name }; }).filter(function (a) { return a.nom; }); } catch (e) {}
    return {
        elements: sys.elements.map(function (t, i) { return { id: i, nom: String(t || '').trim() }; }).filter(function (x) { return x.id > 0 && x.nom; }),
        typesCompetence: sys.skillTypes.map(function (t, i) { return { id: i, nom: String(t || '').trim() }; }).filter(function (x) { return x.id > 0 && x.nom; }),
        classes: lireData('Classes').liste.filter(function (c) { return c && c.id !== 5; }).map(function (c) { return { id: c.id, nom: c.name }; }),   // la classe 5 (seiryu) ne se touche pas
        heros: lireData('Actors').liste.filter(function (a) { return a && a.name; }).map(function (a) { return { id: a.id, nom: a.name, classe: a.classId }; }),
        competences: S.filter(function (s) { return s && String(s.name).trim(); }).map(function (s) { return { id: s.id, nom: s.name }; }),
        rangs: rangs, instincts: valeursDe('Instinct'), mondes: valeursDe('Monde'), peuples: valeursDe('Peuple'),
        balisesBoss: Object.keys(P().DESCRIPTIONS).filter(function (k) { return k !== 'Boss' && k !== 'Rang'; }).map(function (k) { return { balise: k, desc: P().DESCRIPTIONS[k] }; }),
        images: images, dossierImages: dossier, animations: anim
    };
}

// ── fabriquer ───────────────────────────────────────────────────────────────
var SORTES = {
    mouvement: { art: 'mouvement', hitType: 1, stat: ['atk', 'def'], cout: 'tpCost', type: 1, message: ' frappe : %1 !' },
    parole: { art: 'parole', hitType: 2, stat: ['mat', 'mdf'], cout: 'mpCost', type: 1, message: ' prononce %1.' },
    rune: { art: 'ecrit', hitType: 2, stat: ['mat', 'mdf'], cout: 'pv', type: 1, message: ' trace %1.' },
    soin: { art: 'parole', hitType: 0, stat: ['mat'], cout: 'mpCost', type: 3, message: ' prononce %1.' }
};
function formuleDe(sorte, k) {
    var s = SORTES[sorte];
    if (sorte === 'soin') return 'Math.floor(a.mat * ' + k + ')';
    return 'Math.floor(a.' + s.stat[0] + ' * ' + k + ' * 200 / (200 + b.' + s.stat[1] + '))';   // la formule ratio (CLAUDE.md : une soustraction tombe à 0 en fin de partie)
}
function lignes(t) { return String(t || '').split(/\r?\n/).map(function (x) { return x.replace(/\s+$/, ''); }).filter(function (x) { return x.trim(); }); }
function competence(c, id) {
    var sorte = SORTES[c.sorte] ? c.sorte : 'mouvement', s = SORTES[sorte], e = VIDE.Skills(id);
    var nom = String(c.nom || '').trim(); if (!nom) throw erreur('Donne-lui un nom.');
    var k = nombre(c.puissance, 4, 0.1, 500), cout = Math.round(nombre(c.cout, 10, 0, 999));
    e.name = nom; e.iconIndex = Math.round(nombre(c.icone, 64, 0, 99999)); e.description = String(c.description || '').slice(0, 400);
    e.stypeId = Math.round(nombre(c.type, 1, 1)); e.scope = Math.round(nombre(c.portee, sorte === 'soin' ? 7 : 1, 0, 11));
    e.occasion = sorte === 'soin' ? 0 : 1; e.hitType = s.hitType; e.animationId = Math.round(nombre(c.animation, 0, -1));
    e.damage = { critical: sorte === 'mouvement', elementId: Math.round(nombre(c.element, sorte === 'mouvement' ? -1 : 0, -1)), formula: String(c.formule || '').trim() || formuleDe(sorte, k), type: s.type, variance: 20 };
    try { new Function('a', 'b', 'v', e.damage.formula); } catch (x) { throw erreur('La formule ne se compile pas : ' + x.message); }
    if (s.cout === 'tpCost') e.tpCost = cout; else if (s.cout === 'mpCost') e.mpCost = cout;
    e.message1 = s.message; e.speed = Math.round(nombre(c.vitesse, 0, -2000, 2000));
    var note = ['<Art: ' + s.art + '>'];
    if (s.cout === 'pv' && cout > 0) note.push('<HP Cost: ' + Math.min(cout, 95) + '%>');   // une rune se paie en PV (YEP_SkillCore)
    if (Number(c.recharge) > 0) note.push('<Cooldown: ' + Math.round(c.recharge) + '>');
    e.note = note.concat(lignes(c.balises), ['Créée par les modèles du Studio (' + new Date().toISOString().slice(0, 10) + ').']).join('\n');
    return e;
}
function ennemi(c, id, boss) {
    var inf = infos(), nom = String(c.nom || '').trim(); if (!nom) throw erreur('Donne-lui un nom.');
    var rang = boss ? 'boss' : (RANGS.indexOf(String(c.rang).toUpperCase()) >= 0 ? String(c.rang).toUpperCase() : 'D');
    var ref = inf.rangs[rang] || inf.rangs.S || { params: [100, 0, 10, 10, 10, 10, 10, 10], exp: 10, gold: 10 };
    var e = VIDE.Enemies(id), mPV = nombre(c.pv, 100, 1, 10000) / 100, mF = nombre(c.force, 100, 1, 10000) / 100;
    e.name = nom; e.battlerName = String(c.image || ''); e.battlerHue = Math.round(nombre(c.teinte, 0, 0, 360));
    e.params = ref.params.map(function (v, i) { return Math.max(i === 1 ? 0 : 1, Math.round(v * (i === 0 ? mPV : i === 2 || i === 4 ? mF : 1))); });
    e.exp = Math.round(nombre(c.exp, ref.exp, 0)); e.gold = Math.round(nombre(c.or, ref.gold, 0));
    var actions = (Array.isArray(c.actions) ? c.actions : []).filter(function (a) { return a && Number(a.competence) > 0; })
        .map(function (a) { return { conditionParam1: 0, conditionParam2: 0, conditionType: 0, rating: Math.round(nombre(a.priorite, 5, 1, 9)), skillId: Math.round(Number(a.competence)) }; });
    if (actions.length) e.actions = actions;
    e.traits = [{ code: 22, dataId: 0, value: 0.95 }, { code: 22, dataId: 1, value: 0.05 }];
    (c.faiblesses || []).forEach(function (el) { if (Number(el) > 0) e.traits.push({ code: 11, dataId: Number(el), value: 1.6 }); });
    (c.resistances || []).forEach(function (el) { if (Number(el) > 0) e.traits.push({ code: 11, dataId: Number(el), value: 0.6 }); });
    var note = [];
    if (propre(c.monde)) note.push('<Monde: ' + propre(c.monde) + '>');
    if (propre(c.peuple)) note.push('<Peuple: ' + propre(c.peuple) + '>');
    note.push('<Rang: ' + (boss ? 'S' : rang) + '>');
    if (boss) note.push('<Boss>');
    else if (propre(c.instinct)) note.push('<Instinct: ' + propre(c.instinct) + '>');
    if (propre(c.description)) note.push('<Desc: ' + propre(c.description) + '>');
    if (boss) (c.mecaniques || []).forEach(function (m) {
        var b = propre(m.balise); if (!b) return;
        note.push(m.valeur === undefined || m.valeur === '' || m.valeur === true ? '<' + b + '>' : '<' + b + ': ' + propre(m.valeur) + '>');
    });
    note = note.concat(lignes(c.balises));
    note.push('Créé par les modèles du Studio (' + new Date().toISOString().slice(0, 10) + ').');
    if (c.respire !== false) note.push('<Breathing>');
    e.note = note.join('\n');
    return e;
}
function troupe(c, id, ennemiId, boss) {
    var t = VIDE.Troops(id), n = boss ? 1 : Math.round(nombre(c.combien, 1, 1, 4));
    var xs = { 1: [300], 2: [200, 400], 3: [140, 300, 460], 4: [110, 230, 350, 470] }[n];
    t.members = xs.map(function (x) { return { enemyId: ennemiId, x: x, y: boss ? 380 : 410, hidden: false }; });
    t.name = String(c.nomTroupe || '').trim() || (boss ? 'BOSS · ' : 'Modèle · ') + String(c.nom || '').trim();
    return t;
}
/** Les fiches d'un modèle, à leurs places : [{ fichier, id, avant, apres }] (avant : ce qui est là aujourd'hui). */
function fabriquer(sorte, c) {
    c = c || {};
    var r = [];
    function placer(fichier, id, entree) {
        var l = lireData(fichier).liste;
        r.push({ fichier: fichier, id: id, avant: l[id] || VIDE[fichier](id), apres: entree, ajout: id >= l.length });
    }
    if (sorte === 'competence') {
        var sid = places('Skills', 1)[0], sk = competence(c, sid);
        placer('Skills', sid, sk);
        var kl = Math.round(Number(c.classe) || 0);
        if (kl > 0) {
            if (kl === 5) throw erreur('La classe 5 (seiryu) ne se touche pas sans JOKO.');
            var cls = lireData('Classes').liste[kl]; if (!cls) throw erreur('Classe introuvable : ' + kl);
            var nv = JSON.parse(JSON.stringify(cls));
            nv.learnings.push({ level: Math.round(nombre(c.niveau, 1, 1, 99)), note: '', skillId: sid });
            r.push({ fichier: 'Classes', id: kl, avant: cls, apres: nv });
        }
        return r;
    }
    if (sorte !== 'ennemi' && sorte !== 'boss') throw erreur('Modèle inconnu : ' + sorte);
    var eid = places('Enemies', 1)[0], tid = places('Troops', 1)[0];
    placer('Enemies', eid, ennemi(c, eid, sorte === 'boss'));
    if (c.troupe !== false) placer('Troops', tid, troupe(c, tid, eid, sorte === 'boss'));
    return r;
}

// ── l'essai : le jeu lit les fiches proposées, rien n'est écrit ─────────────
var essai = null;
function proposer(sorte, c) {
    var fiches = fabriquer(sorte, c);
    essai = { sorte: sorte, fiches: fiches };
    return { fiches: fiches.map(function (f) { return { fichier: f.fichier, id: f.id, nom: f.apres.name, entree: f.apres, ajout: !!f.ajout }; }) };
}
function dataDeLEssai(fichier) {
    var d = lireData(fichier), l = d.liste;
    (essai ? essai.fiches : []).forEach(function (f) {
        if (f.fichier !== fichier) return;
        while (l.length < f.id) l.push(VIDE[fichier](l.length));
        l[f.id] = f.apres;
    });
    return texte(l, d.eol);
}

// ── créer ───────────────────────────────────────────────────────────────────
function ecrireFiches(fiches, motif, verifierAvant, rappel) {
    P().quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant le projet, il réécrirait data/ et la nouvelle fiche serait perdue). « 🎮 Essayer » marche quand même.', 409));
        try {
            var par = {};
            fiches.forEach(function (f) { (par[f.fichier] = par[f.fichier] || []).push(f); });
            var donnees = {};
            Object.keys(par).forEach(function (fichier) {
                var d = donnees[fichier] = lireData(fichier);
                par[fichier].forEach(function (f) {
                    var actuel = d.liste[f.id] || (f.id >= d.liste.length ? VIDE[fichier](f.id) : null);
                    if (verifierAvant && JSON.stringify(actuel) !== JSON.stringify(f.avant))
                        throw erreur(fichier + ' n° ' + f.id + ' a changé depuis (RPG Maker, ou une autre page) : rien n\'est écrit. Recommence.', 409);
                });
            });
            var journal = [];
            Object.keys(par).forEach(function (fichier) {
                var d = donnees[fichier], f0 = F('data', fichier + '.json');
                P().copieDeSecours(f0, 'modeles', fichier);
                par[fichier].forEach(function (f) {
                    while (d.liste.length < f.id) d.liste.push(VIDE[fichier](d.liste.length));
                    d.liste[f.id] = f.apres;
                    journal.push({ type: 'modele', fichier: fichier, id: f.id, nom: f.apres.name || (f.avant && f.avant.name) || '', avant: f.avant, apres: f.apres });
                });
                fs.writeFileSync(f0, texte(d.liste, d.eol));
            });
            var lot = P().noterHistorique(journal, motif);
            rappel(null, { ecrit: true, lot: lot, fiches: journal.map(function (j) { return { fichier: j.fichier, id: j.id, nom: j.nom }; }) });
        } catch (e) { rappel(e); }
    });
}
function creer(sorte, c, attendu, motif, rappel) {
    var fiches;
    try { fiches = fabriquer(sorte, c); } catch (e) { return rappel(e); }
    // la page a montré des numéros : si une place a été prise entre-temps, on ne crée pas ailleurs sans le dire
    if (attendu && attendu.length && JSON.stringify(attendu.map(function (a) { return a.fichier + ':' + a.id; }).sort()) !== JSON.stringify(fiches.map(function (f) { return f.fichier + ':' + f.id; }).sort()))
        return rappel(erreur('Les places ont changé depuis l\'essai (une fiche a été créée ailleurs) : réessaie pour voir les nouveaux numéros.', 409));
    var nom = (fiches[0] && fiches[0].apres.name) || '';
    ecrireFiches(fiches, motif || ('Modèle : ' + { competence: 'compétence', ennemi: 'ennemi', boss: 'boss' }[sorte] + ' « ' + nom + ' »'), true, rappel);
}
function inscrireAnnulation() {
    P().annulateurs.modele = {
        inverse: function (c) { return { type: 'modele', fichier: c.fichier, id: c.id, nom: c.nom, avant: c.apres, apres: c.avant }; },
        ecrire: function (liste, motif, rappel) { ecrireFiches(liste, motif, true, rappel); }
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); inscrireAnnulation(); return C; }, C: C,
    infos: infos, places: places, fabriquer: fabriquer, proposer: proposer, creer: creer, dataDeLEssai: dataDeLEssai, VIDE: VIDE
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST';
    if (!post && sous === '/infos') return A.json(200, infos());
    if (post && sous === '/proposer') return A.corps(function (d) { A.json(200, proposer(String(d.sorte || ''), d.champs)); });
    if (post && sous === '/creer') return A.corps(function (d) { creer(String(d.sorte || ''), d.champs, d.attendu, d.motif, A.rappel); });
    // le jeu de l'essai : /api/modeles/essai/… — les fiches proposées dans data/, le reste tel quel
    var m = /^\/essai\/(.*)$/.exec(sous);
    if (!post && m) {
        var rel = decodeURIComponent(m[1] || 'index.html'), d = /^data\/(Skills|Enemies|Troops|Classes)\.json$/.exec(rel);
        if (d && essai) {
            var corps = Buffer.from(dataDeLEssai(d[1]));
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': corps.length, 'Cache-Control': 'no-store' });
            return res.end(corps);
        }
        return A.servir(C.racine, rel);
    }
    A.json(404, { erreur: 'Inconnu.' });
};
