// ═══════════════════════════════════════════════════════════════════════════
//  CE QUI T'ATTEND (Studio → 📋)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, sur les idées : « ce qui t'attend » — les décisions que
//  je lui laisse. Elles sont écrites dans CLAUDE.md (« … : à JOKO », « pas
//  fait », « à lui de dire ») au milieu de 1 600 lignes : cette page les
//  rassemble, article par article, avec où aller dans le Studio. Rien n'est
//  écrit dans le jeu ; ce qu'il en fait (réglé, plus tard, pas une question)
//  va dans studio/attend.json. À côté : ce qu'il m'a demandé et qui attend
//  (docs/DEMANDES.md), les signes du jeu (Où c'est utilisé ?), le carnet.
//
//    GET  /api/attend              → { decisions, regles, demandes, faites }
//    GET  /api/attend/signes       → les signes du jeu (références)
//    GET  /api/attend/carnet       → les fils ouverts, les fuites, les arcs
//    POST /api/attend/etat         → { id, etat: regle|plustard|question|'' , note }
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function manuel() { var m = require('./manuel.js'); m.configurer({ racine: C.racine }); return m; }

// ── ce qui marque une chose laissée à JOKO ─────────────────────────────────
var MARQUES = [
    { re: /(?<![\wÀ-ÿ])à JOKO\b/, sorte: 'decision' },
    { re: /(?<![\wÀ-ÿ])à lui (?:de (?:dire|décider|trancher|choisir)|demander)\b|(?<![\wÀ-ÿ])à lui\s*[:;)]/i, sorte: 'decision' },
    { re: /\bpas faite?s?\b(?!\s+pour)|\bpas encore\b|\bproposée?s?, pas faite?s?|\breste à préciser\b|\bà montrer d'abord\b/i, sorte: 'pasfait' }
];
// des phrases qui disent une règle (« les cartes sont à JOKO »), pas une question qui attend
var REGLES = [
    /un jeton à JOKO/i, /: à JOKO dans RPG Maker/i,
    /appartient à JOKO/i, /\bsont à JOKO\b/i, /\best à JOKO et ne se réécrit/i, /je n'en écris pas sans lui/i, /c'est lui qui (?:la|les|le) pose/i,
    /le jeton et le secret sont à JOKO/i, /\(il le (?:réécrit|crée)\)/i, /c'est JOKO qui les écrit/i, /voulu, d'après JOKO/i
];
// les chapitres lus : l'introduction, les repères, git (les règles 1 à 6 sont des règles)
function chapitreLu(ch) { return !ch || /^Règles de travail/i.test(ch) || /^[78]\./.test(ch); }

function propre(t) { return t.replace(/\*\*/g, '').replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim(); }
// le morceau de phrase autour d'une marque : de la dernière fin de phrase (« . », « ; ») à la suivante
function morceau(texte, i, tirets) {
    var avant = texte.slice(0, i), apres = texte.slice(i);
    function debut(s) { var m, re = /[.;!?](?=\s)|\n\n/g, d = 0; while ((m = re.exec(s))) d = m.index + m[0].length; return d; }
    var d = debut(avant);
    var f = apres.search(/[.;!?](?=\s|$)|\n\n/); f = f < 0 ? texte.length : i + f + 1;
    // « … (noms à JOKO), la suite » : la phrase s'arrête à la marque, sauf « à JOKO : ce qui suit »
    var mq = /^(?:à JOKO|à lui(?: de \S+| demander)?)/.exec(apres);
    if (mq) {
        var k = i + mq[0].length;
        var k1 = k; while (texte[k1] === '*' || texte[k1] === ')') k1++;   // « **Mesuré, à JOKO** : … », « (à JOKO) : … »
        if (!/^\s*:/.test(texte.slice(k1))) {
            while (texte[k] === '*') k++;
            var prof = 0;
            for (var c = k; c < f; c++) {
                var ch = texte[c];
                if (ch === '(' || ch === '«') prof++;
                else if ((ch === ')' || ch === '»') && prof > 0) prof--;
                else if (prof === 0 && ch === ')') { f = c + 1; break; }
                else if (prof === 0 && (ch === ',' || ch === ';' || ch === '.')) { f = ch === ',' ? c : c + 1; break; }
            }
        }
    }
    if (propre(texte.slice(d, f)).length < 25 && d > 0) d = debut(texte.slice(0, d - 1));
    // une longue phrase : on part du dernier tiret avant la marque, s'il en reste assez (« … — pas encore : … »)
    var tiret = texte.slice(d, i).lastIndexOf(' — ');
    if (tirets && tiret >= 0 && propre(texte.slice(d + tiret + 3, f)).length >= 30) d = d + tiret + 3;
    var s = propre(texte.slice(d, f));
    if (s.length > 460) { var k2 = Math.max(0, propre(texte.slice(d, i)).length - 220); s = (k2 ? '… ' : '') + s.slice(k2, k2 + 440) + (s.length > k2 + 440 ? ' …' : ''); }
    return s;
}
// où aller dans le Studio : les plugins, les cartes, les troupes, les interrupteurs, les variables cités
function liens(s) {
    var l = [], vu = {};
    function aj(t, u) { if (!vu[u]) { vu[u] = 1; l.push({ texte: t, url: u }); } }
    var m, re;
    re = /`([A-Za-z][\w]*)\.js`/g; while ((m = re.exec(s))) if (!/^\d|^_/.test(m[1])) aj('🧩 ' + m[1], '/plugins?plugin=' + encodeURIComponent(m[1]));
    re = /\bcartes? (\d{1,3})\b/gi; while ((m = re.exec(s))) aj('🗺 carte ' + m[1], '/cartes?carte=' + m[1]);
    re = /\btroupes? (\d{1,3})\b/gi; while ((m = re.exec(s))) aj('🔗 troupe ' + m[1], '/references?genre=troupe&id=' + m[1]);
    re = /\binterrupteur (\d{1,4})\b/gi; while ((m = re.exec(s))) aj('🔗 interrupteur ' + m[1], '/references?genre=interrupteur&id=' + m[1]);
    re = /\bvariable (\d{1,4})\b/gi; while ((m = re.exec(s))) aj('🔗 variable ' + m[1], '/references?genre=variable&id=' + m[1]);
    re = /\bévénement commun (\d{1,4})\b/gi; while ((m = re.exec(s))) aj('🔗 événement commun ' + m[1], '/references?genre=evenement&id=' + m[1]);
    re = /\bennemi (\d{1,4})\b/gi; while ((m = re.exec(s))) aj('🔗 ennemi ' + m[1], '/references?genre=ennemi&id=' + m[1]);
    return l.slice(0, 8);
}
function cle(titre, s) { return crypto.createHash('sha1').update(titre + '|' + s.replace(/\s+/g, ' ')).digest('hex').slice(0, 12); }

function fichierEtats() { return F('studio', 'attend.json'); }
function etats() { try { return JSON.parse(lireTexte(fichierEtats())).etats || {}; } catch (e) { return {}; } }

function decisions() {
    var arts = manuel().lireClaude(), vu = {}, out = [];
    arts.forEach(function (a) {
        if (!chapitreLu(a.chapitre)) return;
        var t = a.texte;
        MARQUES.forEach(function (mq) {
            var re = new RegExp(mq.re.source, mq.re.flags.indexOf('g') >= 0 ? mq.re.flags : mq.re.flags + 'g'), m;
            while ((m = re.exec(t))) {
                // une marque dans une citation de JOKO (« … ») n'en est pas une
                var avant = t.slice(0, m.index); if ((avant.match(/«/g) || []).length > (avant.match(/»/g) || []).length) continue;
                var s = morceau(t, m.index, mq.sorte === 'pasfait'); if (!s || vu[s]) continue; vu[s] = 1;
                out.push({ id: cle(a.titre, s), article: a.titre, chapitre: a.chapitre, n: a.n, sorte: mq.sorte, texte: s, regle: REGLES.some(function (r) { return r.test(s); }), liens: liens(s) });
            }
        });
    });
    // une même phrase marquée deux fois (« pas fait : à JOKO ») : une seule chose, et c'est une décision
    var parTexte = {};
    out.forEach(function (d) { var k = d.texte.replace(/[\s.;)]+$/, ''); if (parTexte[k]) { if (d.sorte === 'decision') parTexte[k].sorte = 'decision'; d._double = 1; } else parTexte[k] = d; });
    out = out.filter(function (d) { return !d._double; });
    out.sort(function (a, b) { return a.n - b.n; });
    return out;
}

// ── ce qu'il m'a demandé (docs/DEMANDES.md) ────────────────────────────────
function demandes() {
    var f = F('docs', 'DEMANDES.md'), res = { attente: [], faites: 0, fichier: 'docs/DEMANDES.md', existe: fs.existsSync(f) };
    if (!res.existe) return res;
    var cur = null;
    lireTexte(f).split(/\r?\n/).forEach(function (l) {
        var m = /^\s*- \[( |x|X)\]\s*(.*)$/.exec(l);
        if (m) { cur = null; if (m[1] === ' ') { cur = { titre: m[2].trim(), details: [] }; res.attente.push(cur); } else res.faites++; return; }
        if (/^#/.test(l)) { cur = null; return; }
        if (cur && l.trim()) cur.details.push(l.replace(/^\s{2,4}/, ''));
    });
    res.attente.forEach(function (d) { d.details = d.details.join('\n').slice(0, 1200); });
    return res;
}

function tout() {
    var e = etats(), l = decisions(), ids = {};
    l.forEach(function (d) { ids[d.id] = 1; var x = e[d.id]; if (x) { d.etat = x.etat; d.note = x.note || ''; d.date = x.date; } });
    var orphelins = Object.keys(e).filter(function (k) { return !ids[k]; }).map(function (k) { return Object.assign({ id: k }, e[k]); });
    var compte = { decision: 0, pasfait: 0, regle: 0, fait: 0, plustard: 0 };
    l.forEach(function (d) { if (d.etat === 'regle' || d.etat === 'question') compte.fait++; else if (d.etat === 'plustard') compte.plustard++; else if (d.regle) compte.regle++; else compte[d.sorte]++; });
    return { decisions: l, compte: compte, orphelins: orphelins, demandes: demandes() };
}

function poserEtat(d) {
    var id = String(d.id || ''), etat = String(d.etat || '');
    if (!/^[0-9a-f]{12}$/.test(id)) throw erreur('Quelle chose ?');
    if (['regle', 'plustard', 'question', ''].indexOf(etat) < 0) throw erreur('État inconnu : ' + etat);
    var l = decisions(), x = l.filter(function (v) { return v.id === id; })[0];
    var e = etats();
    if (!x && !e[id]) throw erreur('Cette chose n\'est plus dans CLAUDE.md.', 404);
    if (!etat) delete e[id];
    else e[id] = { etat: etat, note: String(d.note || '').slice(0, 2000), date: new Date().toISOString().slice(0, 16).replace('T', ' '), texte: x ? x.texte.slice(0, 200) : (e[id] || {}).texte, article: x ? x.article : (e[id] || {}).article };
    fs.writeFileSync(fichierEtats(), JSON.stringify({ etats: e }, null, 1) + '\n');
    return e[id] || { id: id, etat: '' };
}

// ── les signes du jeu ──────────────────────────────────────────────────────
function signes() {
    var R = require('./references.js'); R.configurer({ racine: C.racine });
    function compte(genre, cles) {
        var r = R.resume(genre), l = r.liste.filter(function (x) { return x.signes.some(function (s) { return cles.indexOf(s.cle) >= 0; }); });
        return { genre: genre, n: l.length, exemples: l.slice(0, 6).map(function (x) { return { id: x.id, nom: x.nom }; }) };
    }
    return [
        Object.assign({ texte: 'interrupteurs lus, jamais allumés', ic: '🔘' }, compte('interrupteur', ['jamaisecrit'])),
        Object.assign({ texte: 'variables lues, jamais écrites', ic: '🔢' }, compte('variable', ['jamaisecrit'])),
        Object.assign({ texte: 'objets sans source (ni donnés, ni vendus, ni butin)', ic: '🧪' }, compte('objet', ['sanssource'])),
        Object.assign({ texte: 'armes sans source', ic: '🗡' }, compte('arme', ['sanssource'])),
        Object.assign({ texte: 'troupes jamais combattues', ic: '⚔' }, compte('troupe', ['nomme']))
    ];
}
function carnet() {
    var K = require('./carnet.js'); if (K.configurer) K.configurer({ racine: C.racine });
    if (!fs.existsSync(F('carnet'))) return { vide: true };
    var h = require('./histoire.js').tout(K);
    return {
        fils: h.fils.filter(function (f) { return f.etat !== 'payé' && f.etat !== 'paye'; }).map(function (f) { return { titre: f.titre, alerte: f.alerte || '' }; }),
        fuites: (h.secrets.fuites || []).length,
        alertes: (h.frise.alertes || []).length,
        arcs: (h.arcs || []).filter(function (a) { return !Object.keys(a.chapitres || {}).length; }).length,
        arcsHeros: (h.arcs || []).filter(function (a) { return a.heros && !Object.keys(a.chapitres || {}).length; }).map(function (a) { return a.titre; })
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); return C; }, C: C,
    tout: tout, decisions: decisions, demandes: demandes, poserEtat: poserEtat, signes: signes, carnet: carnet, morceau: morceau, liens: liens
};
module.exports.route = function (req, res, sous, url, A) {
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method === 'POST') {
        if (sous === '/etat') return A.corps(function (d) { sur(function () { return poserEtat(d); }); });
        return A.json(404, { erreur: 'Inconnu.' });
    }
    if (sous === '') return sur(tout);
    if (sous === '/signes') return sur(signes);
    if (sous === '/carnet') return sur(carnet);
    A.json(404, { erreur: 'Inconnu.' });
};
