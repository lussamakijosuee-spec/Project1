// ============================================================================
//  LE MANUEL — studio/manuel.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Tout ce
//  qu'il faut savoir pour faire marcher le jeu, lu dans le projet à chaque
//  visite (il se met à jour seul) :
//   ■ les balises — chaque balise écrite dans une note (héros, classes,
//     compétences, objets, armes, armures, ennemis, états, cartes, tilesets) :
//     où elle sert, des exemples réels, quel plugin allumé la lit (aucun : elle
//     ne fait rien), ce que l'aide du plugin en dit, ce que CLAUDE.md en dit ;
//     et les balises que les plugins offrent sans qu'aucune note ne s'en serve ;
//   ■ les commandes de plugin des événements, et qui les lit ;
//   ■ le guide — CLAUDE.md, article par article.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); }
function lireJSON(f) { return JSON.parse(lireTexte(f)); }

var TYPES = [['Actors', 'Héros', 'héros'], ['Classes', 'Classe', 'classes'], ['Skills', 'Compétence', 'compétences'], ['Items', 'Objet', 'objets'],
    ['Weapons', 'Arme', 'armes'], ['Armors', 'Armure', 'armures'], ['Enemies', 'Ennemi', 'ennemis'], ['States', 'État', 'états'], ['Tilesets', 'Tileset', 'tilesets']];

/** Une balise d'une note : « <Nom: valeur> », « <Nom> », un bloc « <Nom> … </Nom> ». */
function balisesDe(note) {
    var res = [], m, re = /<([^<>\/\n:!][^<>\n:]{0,44}?)(?:\s*:\s*([^<>\n]*))?>/g;
    while ((m = re.exec(note))) {
        var nom = m[1].trim();
        if (!nom || /^\d/.test(nom)) continue;
        var valeur = m[2] !== undefined ? m[2].trim() : '';
        var fin = note.indexOf('</' + nom + '>', re.lastIndex);
        if (m[2] === undefined && fin < 0) fin = note.toLowerCase().indexOf('</' + nom.toLowerCase() + '>', re.lastIndex);
        if (m[2] === undefined && fin >= 0) valeur = note.slice(re.lastIndex, fin).trim().replace(/\s+/g, ' ');   // un bloc
        res.push({ nom: nom, valeur: valeur, bloc: m[2] === undefined && fin >= 0 });
    }
    return res;
}
function cle(n) { return n.toLowerCase().replace(/\s+/g, ' ').trim(); }

// ── ce que les plugins lisent : un passage par plugin ───────────────────────
function lirePlugins() {
    var t = lireTexte(F('js', 'plugins.js'));
    return JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1));
}
function aideDe(texte) {
    // les blocs de commentaire « /*: … */ » (l'aide anglaise « /*: » et française « /*:fr » comprises)
    var l = [], re = /\/\*:[\s\S]*?\*\//g, m;
    while ((m = re.exec(texte))) m[0].split(/\r?\n/).forEach(function (x) { l.push(x.replace(/^\s*\*\s?/, '').replace(/\s+$/, '')); });
    return l.filter(function (x) { return !/^@(param|text|desc|type|default|min|max|parent|option|value|on|off|dir|require|plugindesc|author|target|url)\b/.test(x.trim()); });
}
function candidatsDe(texte) {
    var n = texte.replace(/\\\\s[*+]?|\\s[*+]?|\[ \]|\\\\ |\\ /g, ' ').toLowerCase(), s = {}, m, re;
    re = /<\s*\(?(?:\?:)?([a-zà-ÿ][^<>:\n'"\\\/\[\]]{0,44})/g;
    while ((m = re.exec(n))) m[1].split(/[|)(>]/).forEach(function (x) { x = x.replace(/\s+/g, ' ').trim(); if (x.length > 1) s[x] = 1; });
    // un nom à apostrophe : « <\s*(?:Image d'arme|Weapon Image) » (la liste du dessus s'arrête à l'apostrophe)
    re = /<\s*\(?(?:\?:)?([a-zà-ÿ][a-zà-ÿ ]*\\?'[a-zà-ÿ][^<>:\n"\\\/\[\]]{0,40})/g;
    while ((m = re.exec(n))) m[1].split(/[|)(>]/).forEach(function (x) { x = x.replace(/\\'/g, "'").replace(/\s+/g, ' ').trim(); if (x.length > 1) s[x] = 1; });
    re = /meta\.([a-zà-ÿ_$][\w$à-ÿ]*)/g; while ((m = re.exec(n))) s[m[1]] = 1;
    // « (e.enemy().meta || {}).Personnage »
    re = /meta\s*\|\|\s*\{\s*\}\s*\)\s*\.([a-zà-ÿ_$][\w$à-ÿ]*)/g; while ((m = re.exec(n))) s[m[1]] = 1;
    re = /meta\[\s*['"]([^'"\n]{1,44})['"]/g; while ((m = re.exec(n))) s[m[1].trim()] = 1;
    re = /['"]([a-zà-ÿ][^'"\n<>]{1,44})['"]/g; while ((m = re.exec(n))) s[m[1].trim()] = 1;
    return s;
}
/** Les commandes de plugin qu'un plugin reconnaît : « command === 'VIE' », « case 'METEO': », « cmd.toUpperCase() === 'X' ». */
function commandesDe(texte) {
    var s = {}, m, re = /(?:command|cmd|commande|args\[0\]|nom)\b[^;\n]{0,60}?===?\s*['"]([\w.\-]+)['"]/gi;
    while ((m = re.exec(texte))) s[m[1].toLowerCase()] = 1;
    re = /case\s+['"]([\w.\-]+)['"]\s*:/g; while ((m = re.exec(texte))) s[m[1].toLowerCase()] = 1;
    re = /\[\s*['"]([\w.\-]+)['"]\s*(?:,\s*['"][\w.\-]+['"]\s*)*\]\s*\.indexOf\(\s*(?:command|cmd)/gi;
    while ((m = re.exec(texte))) m[0].replace(/['"]([\w.\-]+)['"]/g, function (_, x) { s[x.toLowerCase()] = 1; });
    // Galv : « Galv.pCmd.VISRANGE = function », « pCmd['X'] = »
    re = /pCmd\s*(?:\.\s*([A-Za-z_$][\w$]*)|\[\s*['"]([\w.\-]+)['"]\s*\])\s*=/g;
    while ((m = re.exec(texte))) s[(m[1] || m[2]).toLowerCase()] = 1;
    // le nom que le plugin donne à la commande : le 1er paramètre de son pluginCommand
    // (« function(e, a) », « function (command, args) »), et ce qu'il en tire (« var c = String(command).toUpperCase() »)
    var noms = {}, r2 = /pluginCommand\s*=\s*function\s*\(\s*([A-Za-z_$][\w$]*)/g;
    while ((m = r2.exec(texte))) noms[m[1]] = 1;
    if (/_params\s*\[\s*0\s*\]/.test(texte)) noms._params = 1;   // YEP : « var line = this._params[0] »
    Object.keys(noms).forEach(function (n) {
        var r3 = new RegExp('(?:var|let|const)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*[^;\\n]{0,30}?\\b' + n.replace(/\$/g, '\\$') + '\\b', 'g');
        while ((m = r3.exec(texte))) noms[m[1]] = 1;
    });
    Object.keys(noms).forEach(function (n) {
        var e = n.replace(/\$/g, '\\$');
        // « c === 'X' », « c !== 'X' », « 'X' === c »
        var r4 = new RegExp('\\b' + e + '\\b(?:\\.\\w+\\(\\))*\\s*[!=]==?\\s*[\'"]([\\w.\\-]+)[\'"]|[\'"]([\\w.\\-]+)[\'"]\\s*[!=]==?\\s*\\b' + e + '\\b', 'g');
        while ((m = r4.exec(texte))) s[(m[1] || m[2]).toLowerCase()] = 1;
        // « e.match(/FlushAudioCache/i) », « /^X$/i.test(command) »
        var r5 = new RegExp('\\b' + e + '\\b\\s*\\.\\s*match\\(\\s*\\/\\^?([A-Za-z_][\\w]*)|\\/\\^?([A-Za-z_][\\w]*)\\$?\\/[gimsuy]*\\.test\\(\\s*' + e + '\\b', 'g');
        while ((m = r5.exec(texte))) s[(m[1] || m[2]).toLowerCase()] = 1;
    });
    return s;
}
var cache = null;
function signature() {
    var parts = [];
    ['js/plugins.js', 'CLAUDE.md'].forEach(function (r) { var f = F(r); parts.push(fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0); });
    ['js/plugins', 'data'].forEach(function (d) {
        var dir = F(d); if (!fs.existsSync(dir)) return;
        fs.readdirSync(dir).forEach(function (n) { parts.push(n + fs.statSync(path.join(dir, n)).mtimeMs); });
    });
    return parts.join('|');
}

function lesPlugins() {
    var liste = lirePlugins(), par = {}, ordre = {};
    liste.forEach(function (p, i) { if (p && p.name && !(p.name in ordre)) { ordre[p.name] = i + 1; par[p.name] = !!p.status; } });
    var dir = F('js', 'plugins'), l = [];
    Object.keys(par).forEach(function (nom) {
        var f = path.join(dir, nom + '.js'); if (!fs.existsSync(f)) return;
        var t = lireTexte(f);
        l.push({ nom: nom, actif: par[nom], ordre: ordre[nom], candidats: candidatsDe(t), commandes: commandesDe(t), aide: aideDe(t) });
    });
    return l;
}
/** Les lignes de l'aide d'un plugin sur ce mot (la ligne, et les suivantes qui l'expliquent). */
function lignesDAide(aide, mot, commeCommande) {
    var k = mot.toLowerCase(), res = [];
    for (var i = 0; i < aide.length && res.length < 2; i++) {
        var l = aide[i], lo = l.toLowerCase();
        var ok = commeCommande ? new RegExp('^\\s*' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(l) : lo.indexOf('<' + k) >= 0;
        if (!ok) continue;
        var bloc = [l.trim()];
        for (var j = i + 1; j < aide.length && bloc.length < 6; j++) {
            var x = aide[j];
            if (!x.trim()) { if (bloc.length > 1) break; continue; }
            if (/^\s*</.test(x) && bloc.length > 1) break;
            if (/^\s*[=\-]{4,}/.test(x)) break;
            bloc.push(x.trim());
        }
        res.push(bloc.join('\n'));
        i = j - 1;
    }
    return res;
}

// ── CLAUDE.md ───────────────────────────────────────────────────────────────
function lireClaude() {
    var f = F('CLAUDE.md');
    if (!fs.existsSync(f)) return [];
    var articles = [], chapitre = '', cur = null;
    function fermer() { if (cur && cur.lignes.length) { cur.texte = cur.lignes.join('\n'); delete cur.lignes; articles.push(cur); } cur = null; }
    lireTexte(f).split(/\r?\n/).forEach(function (l) {
        var h = /^#{1,3}\s+(.*)$/.exec(l);
        if (h) { fermer(); chapitre = h[1].trim(); return; }
        if (!l.trim() || /^---\s*$/.test(l)) { fermer(); return; }
        var t = /^\*\*([^*]+)\*\*\s*(?:[(:—]|$)/.exec(l);   // un titre : « **Le chant** (… », pas « **couverture** sont retirés »
        if (t && cur && cur.lignes.length) fermer();
        if (!cur) cur = { chapitre: chapitre, titre: t ? t[1].trim() : '', lignes: [] };
        cur.lignes.push(l);
    });
    fermer();
    articles.forEach(function (a, i) {
        a.n = i + 1;
        if (!a.titre) a.titre = a.texte.replace(/[*`>_|]/g, '').trim().split(/(?<=[.:;!?])\s/)[0].slice(0, 80);
        var p = {}, m, re = /`([\w ]+)\.js`/g; while ((m = re.exec(a.texte))) p[m[1]] = 1;
        a.plugins = Object.keys(p);
    });
    return articles;
}
function phrasesSur(articles, nom) {
    var k = '<' + nom.toLowerCase(), res = [];
    articles.forEach(function (a) {
        var lo = a.texte.toLowerCase(), i = lo.indexOf(k);
        if (i < 0 || res.length >= 3) return;
        var debut = Math.max(lo.lastIndexOf('. ', i) + 2, lo.lastIndexOf(' ; ', i) + 3, i - 200, 0);
        var fin = lo.indexOf('. ', i); if (fin < 0 || fin - i > 320) fin = Math.min(lo.length, i + 320);
        res.push({ article: a.titre, texte: a.texte.slice(debut, fin + 1).replace(/\n/g, ' ').trim() });
    });
    return res;
}

// ── tout, d'un coup ─────────────────────────────────────────────────────────
function construire() {
    var t0 = Date.now();
    var plugins = lesPlugins(), articles = lireClaude();
    var lecteurs = {}, lecteursCmd = {};   // candidat → [plugins]
    plugins.forEach(function (p) {
        Object.keys(p.candidats).forEach(function (c) { (lecteurs[c] = lecteurs[c] || []).push(p); });
        Object.keys(p.commandes).forEach(function (c) { (lecteursCmd[c] = lecteursCmd[c] || []).push(p); });
    });
    var parNom = {};
    function noter(nom, valeur, bloc, type, id, nomFiche) {
        var k = cle(nom), b = parNom[k];
        if (!b) b = parNom[k] = { nom: nom, cle: k, compte: {}, total: 0, exemples: [], valeurs: {}, bloc: bloc };
        b.compte[type] = (b.compte[type] || 0) + 1; b.total++;
        if (valeur) b.valeurs[valeur] = (b.valeurs[valeur] || 0) + 1;
        if (b.exemples.length < 6 && !b.exemples.some(function (x) { return x.type === type && x.valeur === valeur; }))
            b.exemples.push({ type: type, id: id, nom: nomFiche, valeur: valeur.length > 160 ? valeur.slice(0, 160) + '…' : valeur });
    }
    TYPES.forEach(function (T) {
        var f = F('data', T[0] + '.json'); if (!fs.existsSync(f)) return;
        lireJSON(f).forEach(function (e) { if (e && e.note) balisesDe(e.note).forEach(function (b) { noter(b.nom, b.valeur, b.bloc, T[1], e.id, e.name); }); });
    });
    var infos = []; try { infos = lireJSON(F('data', 'MapInfos.json')); } catch (e) { }
    var commandes = {};
    function scanListe(l, lieu) {
        (l || []).forEach(function (c, i) {
            if (!c || c.code !== 356 || !c.parameters || !c.parameters[0]) return;
            var mot = String(c.parameters[0]).trim().split(/\s+/)[0], k = mot.toLowerCase();
            var x = commandes[k] = commandes[k] || { mot: mot, total: 0, exemples: [] };
            x.total++;
            if (x.exemples.length < 5) x.exemples.push({ lieu: lieu + ', ligne ' + (i + 1), texte: String(c.parameters[0]).slice(0, 160) });
        });
    }
    fs.readdirSync(F('data')).filter(function (n) { return /^Map\d+\.json$/.test(n); }).forEach(function (n) {
        var id = +n.slice(3, -5), m = lireJSON(F('data', n)), nomCarte = infos[id] ? infos[id].name : '';
        if (m.note) balisesDe(m.note).forEach(function (b) { noter(b.nom, b.valeur, b.bloc, 'Carte', id, nomCarte); });
        (m.events || []).forEach(function (ev) { if (ev) ev.pages.forEach(function (p, k) { scanListe(p.list, 'Carte ' + id + ' « ' + nomCarte + ' » év.' + ev.id + ' « ' + ev.name + ' » p' + (k + 1)); }); });
    });
    try { lireJSON(F('data', 'CommonEvents.json')).forEach(function (e) { if (e) scanListe(e.list, 'Événement commun ' + e.id + ' « ' + e.name + ' »'); }); } catch (e) { }
    try { lireJSON(F('data', 'Troops.json')).forEach(function (t) { if (t) t.pages.forEach(function (p, k) { scanListe(p.list, 'Troupe ' + t.id + ' « ' + t.name + ' » p' + (k + 1)); }); }); } catch (e) { }

    var descriptions = {}; try { descriptions = require('./panneau.js').DESCRIPTIONS || {}; } catch (e) { }
    var descParCle = {}; Object.keys(descriptions).forEach(function (k) { descParCle[cle(k)] = descriptions[k]; });
    function lecteursDe(k) {
        var l = (lecteurs[k] || []).slice();
        if (k.indexOf(' ') < 0) (lecteurs[k.replace(/ /g, '')] || []).forEach(function (p) { if (l.indexOf(p) < 0) l.push(p); });
        return l;
    }
    var balises = Object.keys(parNom).map(function (k) {
        var b = parNom[k], ps = lecteursDe(k);
        var actifs = ps.filter(function (p) { return p.actif; }), eteints = ps.filter(function (p) { return !p.actif; });
        var aide = [];
        actifs.concat(eteints).forEach(function (p) { if (aide.length < 3) lignesDAide(p.aide, b.nom).forEach(function (l) { aide.push({ plugin: p.nom, texte: l }); }); });
        var valeurs = Object.keys(b.valeurs).sort(function (x, y) { return b.valeurs[y] - b.valeurs[x]; });
        return {
            nom: b.nom, cle: k, total: b.total, compte: b.compte, exemples: b.exemples, bloc: b.bloc,
            valeurs: valeurs.slice(0, 8).map(function (v) { return { valeur: v.length > 80 ? v.slice(0, 80) + '…' : v, fois: b.valeurs[v] }; }), nbValeurs: valeurs.length,
            plugins: actifs.map(function (p) { return p.nom; }), eteints: eteints.map(function (p) { return p.nom; }),
            aide: aide, claude: phrasesSur(articles, b.nom), desc: descParCle[k] || ''
        };
    }).sort(function (a, b) { return b.total - a.total || a.nom.localeCompare(b.nom, 'fr'); });

    // les balises que les plugins allumés décrivent dans leur aide, jamais écrites dans une note
    var vues = {}, disponibles = [];
    plugins.filter(function (p) { return p.actif; }).forEach(function (p) {
        p.aide.forEach(function (l) {
            var m, re = /<([A-Za-zÀ-ÿ][^<>\n:]{0,40}?)(?:\s*:[^<>\n]*)?>/g;
            while ((m = re.exec(l))) {
                var k = cle(m[1]);
                if (parNom[k] || vues[k] || /^(br|b|i|p|div|span|c|wait|ws)$/.test(k) || k.length < 2) continue;
                vues[k] = 1;
                disponibles.push({ nom: m[1].trim(), cle: k, plugin: p.nom, exemple: m[0], aide: lignesDAide(p.aide, m[1].trim()).slice(0, 1).join('') });
            }
        });
    });

    var cmd = Object.keys(commandes).map(function (k) {
        var x = commandes[k], tous = lecteursCmd[k] || [], ps = tous.filter(function (p) { return p.actif; });
        var aide = [];
        ps.forEach(function (p) { if (aide.length < 2) lignesDAide(p.aide, x.mot, true).forEach(function (l) { aide.push({ plugin: p.nom, texte: l }); }); });
        return { mot: x.mot, total: x.total, exemples: x.exemples, plugins: ps.map(function (p) { return p.nom; }), eteints: tous.filter(function (p) { return !p.actif; }).map(function (p) { return p.nom; }), aide: aide };
    }).sort(function (a, b) { return b.total - a.total; });

    return { date: new Date().toISOString(), duree: Date.now() - t0, balises: balises, disponibles: disponibles, commandes: cmd, guide: articles,
        plugins: { allumes: plugins.filter(function (p) { return p.actif; }).length, total: plugins.length } };
}
function manuel() {
    var sig = signature();
    if (cache && cache.sig === sig) return cache.m;
    var m = construire();
    cache = { sig: sig, m: m };
    return m;
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); cache = null; return C; }, C: C,
    manuel: manuel, balisesDe: balisesDe, lireClaude: lireClaude, candidatsDe: candidatsDe, commandesDe: commandesDe
};
module.exports.route = function (req, res, sous, url, A) {
    if (req.method === 'GET' && sous === '') return A.json(200, manuel());
    A.json(404, { erreur: 'Inconnu.' });
};
