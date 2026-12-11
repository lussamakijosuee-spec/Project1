// ============================================================================
//  LE CARNET — studio/carnet.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-11 : « l'histoire comme avec l'application Obsidian pour relier
//  les histoires », puis « juste un schéma qui ressemble à Obsidian, pas
//  forcément compatible ». Un carnet de notes reliées :
//    · une note par personnage, lieu, chapitre, organisation, scène, secret,
//      fil, fait d'histoire… : un fichier carnet/<titre>.md (un en-tête de
//      champs entre deux « --- », puis le texte) ;
//    · [[Titre]] relie deux notes ; [[Héros 1]], [[Carte 29]], [[Ennemi 21]],
//      [[Interrupteur 27]], [[Habitant 29:53]]… relient une note AU JEU (son
//      nom, son image, où il sert) ; le champ « jeu: » dit ce qu'une note est
//      dans le jeu ; « alias: » d'autres noms (ludwing pour Ludwig) ;
//    · les rétroliens (qui parle de cette note), les mentions sans lien, le
//      graphe de tout le carnet ;
//    · l'import : la Bible (le .docx, section par section), les héros (leur
//      profil du jeu), les habitants (leur fiche OC), les cartes où ils vivent.
//      Un import ne réécrit jamais une note retouchée (son empreinte change).
//  Rien n'est écrit dans le jeu. Une note n'est jamais effacée : « archiver »
//  la range dans carnet/_archive.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib'), cp = require('child_process'), os = require('os');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function DOS() { return F('carnet'); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function lireJ(f, def) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return def; } }
function hache(t) { return crypto.createHash('sha1').update(String(t)).digest('hex').slice(0, 12); }

// ── les types de note ──────────────────────────────────────────────────────
var TYPES = {
    personnage: { ic: '🧑', couleur: '#d9822b', titre: 'Personnage' },
    lieu: { ic: '📍', couleur: '#2b9d6b', titre: 'Lieu' },
    organisation: { ic: '🏛', couleur: '#8a6bd8', titre: 'Organisation' },
    chapitre: { ic: '📕', couleur: '#c0392b', titre: 'Chapitre' },
    scene: { ic: '🎬', couleur: '#e0559b', titre: 'Scène' },
    evenement: { ic: '📅', couleur: '#3b7dd8', titre: 'Fait d\'histoire' },
    secret: { ic: '🤫', couleur: '#555', titre: 'Secret' },
    fil: { ic: '🧵', couleur: '#b08a00', titre: 'Fil (indice)' },
    quete: { ic: '📜', couleur: '#7a9a1a', titre: 'Quête' },
    lore: { ic: '📖', couleur: '#6d6860', titre: 'Lore' },
    mystere: { ic: '❓', couleur: '#9a3ab0', titre: 'Mystère' },
    idee: { ic: '💡', couleur: '#e6b800', titre: 'Idée' },
    groupe: { ic: '🗂', couleur: '#999', titre: 'Sommaire' }
};
// les modèles d'une note neuve (l'en-tête, puis le texte)
var MODELES = {
    personnage: { champs: { type: 'personnage', naissance: '', lieu: '', chapitre: '', jeu: '' },
        texte: '## Qui il est\n\n## Allure\n\n## Caractère\n\n## Ce qu\'il veut\n\n## Ce qu\'il cache\n\n## Ses liens\n- père de [[…]]\n- ami de [[…]]\n\n## Son arc\n- Chapitre 1 : \n- Chapitre 2 : \n- Chapitre 3 : \n' },
    lieu: { champs: { type: 'lieu', jeu: '', royaume: '' }, texte: '## L\'endroit\n\n## Qui y vit\n\n## Ce qui s\'y passe\n' },
    scene: { champs: { type: 'scene', chapitre: '1', ordre: '', etat: 'idée', lieu: '', jeu: '' },
        texte: '## Qui\n- [[…]]\n\n## Ce qui se passe\n\n## Ce qui change après\n' },
    evenement: { champs: { type: 'evenement', date: '', chapitre: '' }, texte: '## Ce qui s\'est passé\n\n## Qui y était\n' },
    secret: { champs: { type: 'secret', revele: '' }, texte: '## Le secret\n\n## Qui le sait\n- [[…]] : depuis le Chapitre 1\n\n## Qui ne doit pas le savoir\n- [[…]]\n' },
    fil: { champs: { type: 'fil', seme: '', paye: '', etat: 'ouvert', chapitre: '' }, texte: '## L\'indice\n\n## Où il est semé\n\n## Où il paie\n' },
    quete: { champs: { type: 'quete', chapitre: '1', donneur: '', jeu: '' }, texte: '## Les étapes\n1. \n\n## La récompense\n' },
    organisation: { champs: { type: 'organisation' }, texte: '## Ce qu\'ils font\n\n## Qui en fait partie\n' },
    chapitre: { champs: { type: 'chapitre', numero: '' }, texte: '## L\'histoire\n\n## Les scènes\n' },
    idee: { champs: { type: 'idee' }, texte: '' },
    lore: { champs: { type: 'lore' }, texte: '' },
    mystere: { champs: { type: 'mystere' }, texte: '' }
};

// ── lire et écrire une note ────────────────────────────────────────────────
function fichierDe(titre) {
    var t = String(titre || '').trim();
    if (!t || t.length > 120) throw erreur('Un titre de 1 à 120 caractères.');
    if (/^_/.test(t) || /[\/\\:*?"<>|\n]/.test(t)) throw erreur('Un titre ne peut pas contenir / \\ : * ? " < > | ni commencer par _.');
    return path.join(DOS(), t + '.md');
}
function decouper(contenu) {
    contenu = String(contenu || '').replace(/^﻿/, '').replace(/\r\n/g, '\n');
    var champs = {}, texte = contenu;
    var m = /^---\n([\s\S]*?)\n---\n?/.exec(contenu);
    if (m) {
        texte = contenu.slice(m[0].length);
        m[1].split('\n').forEach(function (l) {
            var k = /^([\wÀ-ÿ-]+)\s*:\s*(.*)$/.exec(l);
            if (k) champs[k[1]] = k[2].trim();
        });
    }
    return { champs: champs, texte: texte };
}
function assembler(champs, texte) {
    var ks = Object.keys(champs || {}).filter(function (k) { return champs[k] !== undefined && champs[k] !== null; });
    var tete = ks.length ? '---\n' + ks.map(function (k) { return k + ': ' + String(champs[k]).replace(/\n/g, ' '); }).join('\n') + '\n---\n' : '';
    return tete + String(texte || '').replace(/\r\n/g, '\n');
}
var RE_LIEN = /\[\[([^\[\]|#\n]+)(?:#[^\[\]|\n]*)?(?:\|([^\[\]\n]+))?\]\]/g;
var JEU = {
    'héros': 'heros', 'heros': 'heros', 'carte': 'carte', 'ennemi': 'ennemi', 'interrupteur': 'interrupteur', 'variable': 'variable',
    'objet': 'objet', 'arme': 'arme', 'armure': 'armure', 'état': 'etat', 'etat': 'etat', 'compétence': 'competence', 'competence': 'competence',
    'événement commun': 'evenement', 'evenement commun': 'evenement', 'troupe': 'troupe', 'classe': 'classe', 'animation': 'animation', 'habitant': 'habitant'
};
function lienJeu(cible) {
    var m = /^\s*(héros|heros|carte|ennemi|interrupteur|variable|objet|arme|armure|état|etat|compétence|competence|événement commun|evenement commun|troupe|classe|animation|habitant)\s+(\d+(?::\d+(?:\/\d+)?)?)\s*$/i.exec(cible);
    if (!m) return null;
    var g = JEU[m[1].toLowerCase()];
    if (g !== 'habitant' && m[2].indexOf(':') >= 0) return null;
    return { genre: g, id: m[2] };
}
function liensDe(texte, champs) {
    var out = [], m;
    var tout = String(texte || '') + '\n' + Object.keys(champs || {}).map(function (k) { return champs[k]; }).join('\n');
    RE_LIEN.lastIndex = 0;
    while ((m = RE_LIEN.exec(tout))) out.push(m[1].trim());
    if (champs && champs.jeu && lienJeu(champs.jeu)) out.push(champs.jeu.trim());
    return out;
}

var cache = null;
function signature() {
    if (!fs.existsSync(DOS())) return 'vide';
    return fs.readdirSync(DOS()).filter(function (f) { return /\.md$/.test(f); }).map(function (f) { var s = fs.statSync(path.join(DOS(), f)); return f + s.mtimeMs + ':' + s.size; }).join('|');
}
function toutes() {
    var sig = signature();
    if (cache && cache.sig === sig) return cache;
    var notes = [];
    if (fs.existsSync(DOS())) fs.readdirSync(DOS()).filter(function (f) { return /\.md$/.test(f); }).forEach(function (f) {
        var contenu = fs.readFileSync(path.join(DOS(), f), 'utf8'), d = decouper(contenu);
        var titre = f.slice(0, -3);
        notes.push({ titre: titre, champs: d.champs, texte: d.texte, liens: liensDe(d.texte, d.champs), empreinte: hache(contenu),
            alias: (d.champs.alias || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean) });
    });
    var parNom = {};
    notes.forEach(function (n) { parNom[n.titre.toLowerCase()] = n; });
    notes.forEach(function (n) { n.alias.forEach(function (a) { if (!parNom[a.toLowerCase()]) parNom[a.toLowerCase()] = n; }); });
    var parJeu = {};
    notes.forEach(function (n) { var j = n.champs.jeu && lienJeu(n.champs.jeu); if (j && !parJeu[j.genre + ':' + j.id]) parJeu[j.genre + ':' + j.id] = n; });
    cache = { sig: sig, notes: notes, parNom: parNom, parJeu: parJeu };
    return cache;
}
function resoudre(cible, ix) {
    ix = ix || toutes();
    var j = lienJeu(cible);
    if (j) { var nj = ix.parJeu[j.genre + ':' + j.id]; return nj ? { jeu: j, note: nj.titre } : { jeu: j }; }
    var n = ix.parNom[String(cible).trim().toLowerCase()];
    return n ? { note: n.titre } : { manque: String(cible).trim() };
}

function liste() {
    var ix = toutes();
    var retro = {};
    ix.notes.forEach(function (n) {
        n.liens.forEach(function (l) { var r = resoudre(l, ix); if (r.note && r.note !== n.titre) (retro[r.note] = retro[r.note] || {})[n.titre] = 1; });
    });
    return {
        types: TYPES, modeles: Object.keys(MODELES),
        notes: ix.notes.map(function (n) { return { titre: n.titre, type: n.champs.type || '', champs: n.champs, alias: n.alias, nLiens: n.liens.length, nRetro: Object.keys(retro[n.titre] || {}).length }; })
            .sort(function (a, b) { return a.titre.localeCompare(b.titre, 'fr'); })
    };
}
function lire(titre) {
    var ix = toutes(), n = ix.notes.filter(function (x) { return x.titre === titre; })[0];
    if (!n) throw erreur('Pas de note « ' + titre + ' ».', 404);
    var retro = [], mentions = [];
    var noms = [n.titre].concat(n.alias).filter(function (s) { return s.length >= 3; });
    var re = noms.length ? new RegExp('(^|[^\\wÀ-ÿ])(' + noms.map(function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?![\\wÀ-ÿ])', 'i') : null;
    ix.notes.forEach(function (o) {
        if (o.titre === n.titre) return;
        var lie = o.liens.some(function (l) { var r = resoudre(l, ix); return r.note === n.titre; });
        if (lie) { retro.push({ titre: o.titre, type: o.champs.type || '', extrait: extrait(o.texte, noms) }); return; }
        if (re) { var sans = o.texte.replace(RE_LIEN, ' '); var m = re.exec(sans); if (m) mentions.push({ titre: o.titre, type: o.champs.type || '', extrait: extrait(sans, noms) }); }
    });
    return { titre: n.titre, champs: n.champs, texte: n.texte, empreinte: n.empreinte, alias: n.alias,
        liens: n.liens.map(function (l) { var r = resoudre(l, ix); r.cible = l; return r; }), retro: retro, mentions: mentions.slice(0, 60) };
}
function extrait(texte, noms) {
    var t = String(texte || '').replace(RE_LIEN, function (_, a, b) { return b || a; }).replace(/[*#]+/g, '').replace(/\n+/g, ' ');
    var i = -1;
    noms.some(function (nm) { var k = t.toLowerCase().indexOf(nm.toLowerCase()); if (k >= 0) { i = k; return true; } return false; });
    if (i < 0) return t.slice(0, 140);
    return (i > 70 ? '…' : '') + t.slice(Math.max(0, i - 70), i + 90) + '…';
}

function ecrire(titre, contenu, avant) {
    var f = fichierDe(titre);
    fs.mkdirSync(DOS(), { recursive: true });
    if (fs.existsSync(f)) {
        var actuel = fs.readFileSync(f, 'utf8');
        if (avant !== undefined && avant !== null && hache(actuel) !== avant) throw erreur('La note a changé depuis que tu l\'as ouverte (ailleurs, ou dans une autre fenêtre). Recharge-la.', 409);
    } else if (avant) throw erreur('La note n\'existe plus.', 409);
    contenu = String(contenu || '').replace(/\r\n/g, '\n');
    fs.writeFileSync(f, contenu);
    cache = null;
    return { titre: titre, empreinte: hache(contenu) };
}
function creer(titre, modele) {
    var f = fichierDe(titre);
    if (fs.existsSync(f)) throw erreur('Une note « ' + titre + ' » existe déjà.', 409);
    var ix = toutes();
    if (ix.parNom[titre.toLowerCase()]) throw erreur('« ' + titre + ' » est déjà le nom (ou l\'alias) de la note « ' + ix.parNom[titre.toLowerCase()].titre + ' ».', 409);
    var m = MODELES[modele] || { champs: {}, texte: '' };
    return ecrire(titre, assembler(Object.assign({}, m.champs), '# ' + titre + '\n\n' + m.texte));
}
function renommer(ancien, nouveau) {
    var fa = fichierDe(ancien), fn = fichierDe(nouveau);
    if (!fs.existsSync(fa)) throw erreur('Pas de note « ' + ancien + ' ».', 404);
    if (fs.existsSync(fn)) throw erreur('Une note « ' + nouveau + ' » existe déjà.', 409);
    fs.renameSync(fa, fn);
    // les liens des autres notes suivent
    var n = 0, esc = ancien.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp('\\[\\[' + esc + '((?:#[^\\[\\]|\\n]*)?(?:\\|[^\\[\\]\\n]+)?)\\]\\]', 'gi');
    fs.readdirSync(DOS()).filter(function (f) { return /\.md$/.test(f); }).forEach(function (f) {
        var p = path.join(DOS(), f), t = fs.readFileSync(p, 'utf8');
        var u = t.replace(re, function (_, reste) { n++; return '[[' + nouveau + reste + ']]'; });
        if (u !== t) fs.writeFileSync(p, u);
    });
    cache = null;
    return { titre: nouveau, liensChanges: n };
}
function archiver(titre) {
    var f = fichierDe(titre);
    if (!fs.existsSync(f)) throw erreur('Pas de note « ' + titre + ' ».', 404);
    var d = path.join(DOS(), '_archive'); fs.mkdirSync(d, { recursive: true });
    var cible = path.join(d, titre + '.md'), k = 2;
    while (fs.existsSync(cible)) cible = path.join(d, titre + ' (' + (k++) + ').md');
    fs.renameSync(f, cible);
    cache = null;
    return { archive: path.relative(C.racine, cible) };
}

// ── le jeu : ce qu'est [[Héros 1]], [[Carte 29]]… ─────────────────────────
function dataJ(n) { return lireJ(F('data', n + '.json'), []); }
var BASES = { heros: 'Actors', ennemi: 'Enemies', objet: 'Items', arme: 'Weapons', armure: 'Armors', etat: 'States', competence: 'Skills', evenement: 'CommonEvents', troupe: 'Troops', classe: 'Classes', animation: 'Animations' };
var NOMS_G = { heros: 'Héros', carte: 'Carte', ennemi: 'Ennemi', interrupteur: 'Interrupteur', variable: 'Variable', objet: 'Objet', arme: 'Arme', armure: 'Armure', etat: 'État', competence: 'Compétence', evenement: 'Événement commun', troupe: 'Troupe', classe: 'Classe', animation: 'Animation', habitant: 'Habitant' };
function existe(rel) { return fs.existsSync(F(rel)); }
function infoJeu(genre, id) {
    var o = { genre: genre, id: id, un: NOMS_G[genre] || genre, nom: '', image: null, texte: '', lien: null, trouve: false };
    if (BASES[genre]) {
        var x = dataJ(BASES[genre])[Number(id)];
        if (x) { o.trouve = true; o.nom = x.name || ''; o.texte = x.description || x.profile || x.note && x.note.slice(0, 0) || ''; }
        if (genre === 'heros' && x) {
            o.image = x.faceName ? { sorte: 'visage', fichier: 'img/faces/' + x.faceName + '.png', index: x.faceIndex } : null;
            o.sprite = x.characterName ? { sorte: 'perso', fichier: 'img/characters/' + x.characterName + '.png', index: x.characterIndex } : null;
            o.texte = x.profile || '';
        }
        if (genre === 'ennemi' && x && x.battlerName) {
            var sv = 'img/sv_enemies/' + x.battlerName + '.png', fr = 'img/enemies/' + x.battlerName + '.png';
            o.image = { sorte: 'entier', fichier: existe(sv) ? sv : fr, teinte: x.battlerHue };
            o.texte = 'PV ' + x.params[0] + ' · ATQ ' + x.params[2] + ' · MAG ' + x.params[4];
        }
        if ((genre === 'objet' || genre === 'arme' || genre === 'armure' || genre === 'etat' || genre === 'competence') && x) o.icone = x.iconIndex;
    } else if (genre === 'carte') {
        var mi = dataJ('MapInfos')[Number(id)];
        if (mi) { o.trouve = true; o.nom = mi.name; var m = lireJ(F('data', 'Map' + String(id).padStart(3, '0') + '.json'), null); if (m) o.texte = (m.displayName ? '« ' + m.displayName + ' » · ' : '') + m.width + ' × ' + m.height + ' cases · ' + m.events.filter(Boolean).length + ' événements'; }
    } else if (genre === 'interrupteur' || genre === 'variable') {
        var sys = lireJ(F('data', 'System.json'), {});
        var n = (genre === 'interrupteur' ? sys.switches : sys.variables) || [];
        o.trouve = Number(id) < n.length; o.nom = n[Number(id)] || '';
    } else if (genre === 'habitant') {
        var p = String(id).split(/[:/]/), mm = lireJ(F('data', 'Map' + String(p[0]).padStart(3, '0') + '.json'), null);
        var e = mm && mm.events[Number(p[1])];
        if (e) {
            o.trouve = true; o.nom = e.name;
            var pg = e.pages[Number(p[2] || 1) - 1] || e.pages[0];
            if (pg && pg.image && pg.image.characterName) o.sprite = { sorte: 'perso', fichier: 'img/characters/' + pg.image.characterName + '.png', index: pg.image.characterIndex };
            var mi2 = dataJ('MapInfos')[Number(p[0])]; o.texte = 'Carte ' + p[0] + (mi2 ? ' « ' + mi2.name + ' »' : '') + ', événement ' + p[1];
            o.lien = '/habitants?cle=' + encodeURIComponent(p[0] + ':' + p[1]);
        }
    }
    if (!o.lien && genre !== 'habitant') o.lien = '/references?genre=' + genre + '&id=' + id;
    return o;
}

// ── le graphe ──────────────────────────────────────────────────────────────
function graphe() {
    var ix = toutes(), noeuds = {}, aretes = {}, estJeu = {};
    ix.notes.forEach(function (n) {
        noeuds['n:' + n.titre] = { id: 'n:' + n.titre, titre: n.titre, type: n.champs.type || '', liens: 0 };
        var j = n.champs.jeu && lienJeu(n.champs.jeu);           // une note qui EST ce héros, cet habitant, cette carte : un seul rond
        if (j) { estJeu['j:' + j.genre + ':' + j.id] = 'n:' + n.titre; noeuds['n:' + n.titre].jeu = j; }
    });
    ix.notes.forEach(function (n) {
        n.liens.forEach(function (l) {
            var r = resoudre(l, ix), id;
            if (r.note) id = 'n:' + r.note;
            else if (r.jeu && estJeu['j:' + r.jeu.genre + ':' + r.jeu.id]) id = estJeu['j:' + r.jeu.genre + ':' + r.jeu.id];
            else if (r.jeu) { id = 'j:' + r.jeu.genre + ':' + r.jeu.id; if (!noeuds[id]) noeuds[id] = { id: id, titre: (NOMS_G[r.jeu.genre] || r.jeu.genre) + ' ' + r.jeu.id, type: 'jeu', jeu: r.jeu, liens: 0 }; }
            else { id = 'm:' + r.manque.toLowerCase(); if (!noeuds[id]) noeuds[id] = { id: id, titre: r.manque, type: 'manque', liens: 0 }; }
            if (id === 'n:' + n.titre) return;
            var k = 'n:' + n.titre < id ? 'n:' + n.titre + '|' + id : id + '|n:' + n.titre;
            if (!aretes[k]) { aretes[k] = { a: 'n:' + n.titre, b: id }; noeuds[id].liens++; noeuds['n:' + n.titre].liens++; }
        });
    });
    return { noeuds: Object.keys(noeuds).map(function (k) { return noeuds[k]; }), aretes: Object.keys(aretes).map(function (k) { return aretes[k]; }), types: TYPES };
}

// ── lire un .docx sans rien installer (un zip : le répertoire, puis inflate) ─
function lireZip(fichier, nom) {
    var b = fs.readFileSync(fichier);
    var fin = -1;
    for (var i = b.length - 22; i >= Math.max(0, b.length - 70000); i--) if (b.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
    if (fin < 0) throw erreur('Ce fichier n\'est pas un .docx lisible.');
    var n = b.readUInt16LE(fin + 10), off = b.readUInt32LE(fin + 16);
    for (var k = 0; k < n; k++) {
        if (b.readUInt32LE(off) !== 0x02014b50) break;
        var meth = b.readUInt16LE(off + 10), taille = b.readUInt32LE(off + 20), ln = b.readUInt16LE(off + 28), lx = b.readUInt16LE(off + 30), lc = b.readUInt16LE(off + 32), loc = b.readUInt32LE(off + 42);
        var nomF = b.slice(off + 46, off + 46 + ln).toString('utf8');
        if (nomF === nom) {
            var d = loc + 30 + b.readUInt16LE(loc + 26) + b.readUInt16LE(loc + 28);
            var data = b.slice(d, d + taille);
            return (meth === 8 ? zlib.inflateRawSync(data) : data).toString('utf8');
        }
        off += 46 + ln + lx + lc;
    }
    throw erreur('Le .docx n\'a pas de ' + nom + '.');
}
function entites(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, '\'').replace(/&amp;/g, '&'); }
function paragraphesDocx(xml) {
    var out = [], re = /<w:p[ >][\s\S]*?<\/w:p>/g, m;
    while ((m = re.exec(xml))) {
        var p = m[0], st = /<w:pStyle w:val="([^"]+)"/.exec(p);
        var t = '', r = /<w:t[^>]*>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>/g, x;
        while ((x = r.exec(p))) t += x[1] !== undefined ? x[1] : (x[0] === '<w:tab/>' ? ' ' : '\n');
        out.push({ style: st ? st[1] : '', texte: entites(t) });
    }
    return out;
}
function propre(t) { return String(t).replace(/[’‘]/g, '\'').replace(/[\/\\:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim(); }

// la Bible : un Heading1 est un sommaire, un Heading2 / Heading3 une note
var TYPE_SECTION = [
    [/^Personnages/, 'personnage'], [/^Les sept royaumes|^Haute-Taville/, 'lieu'], [/^Organisations/, 'organisation'],
    [/^Les trois Chapitres/, 'chapitre'], [/^Chronologie|^Genèse/, 'evenement'], [/^Mystères/, 'mystere'], [/^Bilan/, null], [/.*/, 'lore']
];
function bible() {
    var f = F('docs', 'Les-Trois-Sources-la-Bible.docx');
    if (!fs.existsSync(f)) return [];
    var ps = paragraphesDocx(lireZip(f, 'word/document.xml'));
    var notes = [], h1 = null, h2 = null, cour = null, typeH1 = 'lore';
    function fermer() { if (cour) { cour.texte = cour.lignes.join('\n').replace(/\n{3,}/g, '\n\n').trim(); delete cour.lignes; notes.push(cour); } cour = null; }
    ps.forEach(function (p) {
        var t = p.texte.trim();
        if (p.style === 'Heading1') {
            fermer();
            typeH1 = null;
            for (var i = 0; i < TYPE_SECTION.length; i++) if (TYPE_SECTION[i][0].test(t)) { typeH1 = TYPE_SECTION[i][1]; break; }
            h1 = { titre: 'Bible — ' + propre(t), type: 'groupe', section: t, enfants: [], sautee: !typeH1 };
            notes.push(h1); h2 = null; return;
        }
        if (h1 && h1.sautee) return;
        if (p.style === 'Heading2' || p.style === 'Heading3') {
            fermer();
            var brut = propre(t), surnom = '';
            var m = /^(.+?)\s+[—-]\s+(.+)$/.exec(brut);
            var estPerso = typeH1 === 'personnage' && p.style === 'Heading3';
            if (m && (estPerso || typeH1 === 'chapitre')) { brut = m[1].trim(); surnom = m[2].replace(/[«»]/g, '').trim(); }
            var type = typeH1;
            if (typeH1 === 'personnage' && p.style === 'Heading2') type = 'groupe';
            cour = { titre: brut, type: type, surnom: surnom, h1: h1, h2: p.style === 'Heading3' ? h2 : null, lignes: [], section: t };
            if (p.style === 'Heading2') { h2 = cour; h2.enfants = []; }
            if (cour.h2 && cour.h2.enfants) cour.h2.enfants.push(cour);
            h1.enfants.push(cour);
            return;
        }
        if (!cour) { if (h1 && t) { h1.lignes = h1.lignes || []; h1.lignes.push(t); } return; }
        if (!t) return;
        cour.lignes.push(p.style === 'ListParagraph' ? '- ' + t : t + '\n');
    });
    fermer();
    // les titres en double : on ajoute la section
    function compter() { var v = {}; notes.forEach(function (n) { var k = n.titre.toLowerCase(); v[k] = (v[k] || 0) + 1; }); return v; }
    var vus = compter();
    notes.forEach(function (n) { if (vus[n.titre.toLowerCase()] > 1 && n.h2) { n.alias = n.titre; n.titre = n.h2.titre + ' — ' + n.titre; } });
    vus = compter();
    notes.forEach(function (n) { if (vus[n.titre.toLowerCase()] > 1 && n.h1) { n.alias = n.alias || n.titre; n.titre = n.titre + ' (' + propre(n.h1.section) + ')'; } });
    return notes;
}

// relier automatiquement les noms connus dans un texte importé (la première fois seulement)
function relier(texte, cibles, soi) {
    var deja = {};
    cibles.forEach(function (c) {
        if (c.toLowerCase() === String(soi).toLowerCase() || deja[c]) return;
        var re = new RegExp('(^|[^\\wÀ-ÿ\\[])(' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![\\wÀ-ÿ\\]])');
        if (re.test(texte)) { texte = texte.replace(re, function (_, a, b) { return a + '[[' + c + (b !== c ? '|' + b : '') + ']]'; }); deja[c] = 1; }
    });
    return texte;
}

function habitantsDuJeu() {
    var outil = F('bancs', 'outils', 'poser_les_habitants.js');
    if (!fs.existsSync(outil)) return [];
    var f = path.join(os.tmpdir(), 'carnet_hab_' + process.pid + '_' + Date.now() + '.json');
    var r = cp.spawnSync(process.execPath, [outil, '--json', f], { cwd: C.racine, encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
    var j = lireJ(f, { habitants: [] }); try { fs.unlinkSync(f); } catch (e) { }
    return (j.habitants || []).filter(function (h) { return h.statut === 'posé' && h.fiche && h.fiche.oc; });
}

var OC_CHAMPS = [['allure', 'Allure'], ['caractere', 'Caractère'], ['aime', 'Il aime'], ['deteste', 'Il déteste'], ['reve', 'Son rêve'], ['peur', 'Sa peur'],
    ['secret', 'Son secret'], ['manie', 'Sa manie'], ['phrase', 'Sa phrase'], ['vecu', 'Son vécu'], ['savoir', 'Ce qu\'il sait']];

/** Ce que l'import ferait (ou fait, avec ecrire) : une liste de notes {titre, champs, texte}. */
function aImporter(quoi) {
    quoi = quoi || { bible: 1, heros: 1, habitants: 1 };
    var sortie = [];
    var mapInfos = dataJ('MapInfos');
    var acteurs = dataJ('Actors');
    var B = quoi.bible ? bible() : [];
    // les héros du jeu : leur note de la Bible reçoit « jeu: Héros n » et leur profil
    var HEROS = { 1: 'Vesper', 2: 'Korrah', 3: 'Ludwig', 4: 'Aël', 6: 'seiryu' };
    var titresBible = B.filter(function (n) { return n.type !== 'groupe'; }).map(function (n) { return n.titre; });
    var cibles = B.filter(function (n) { return /personnage|lieu|organisation|chapitre/.test(n.type) && n.titre.length >= 4 && !/^(Le|La|Les|L') /.test(n.titre); }).map(function (n) { return n.titre; })
        .concat(['Aurevel', 'Ostrevent', 'Isembre', 'Varkhal', 'Ilmarée', 'Brévaine', 'Haute-Taville', 'Donovano', 'Ardélia']).filter(function (v, i, a) { return a.indexOf(v) === i; })
        .sort(function (a, b) { return b.length - a.length; });
    B.forEach(function (n) {
        var champs = { type: n.type, source: 'bible' };
        if (n.surnom) champs.surnom = n.surnom;
        if (n.type === 'groupe' && !n.h1) champs.alias = propre(n.section);
        if (n.alias && n.type === 'chapitre') champs.alias = n.alias;      // [[Chapitre 1]] mène au Chapitre
        var texte = '# ' + n.titre + (n.surnom ? ' — « ' + n.surnom + ' »' : '') + '\n\n';
        if (n.type === 'groupe') {
            texte += (n.lignes ? n.lignes.join('\n\n') + '\n\n' : '') + (n.enfants || []).map(function (e) { return '- [[' + e.titre + ']]'; }).join('\n') + '\n';
        } else {
            texte += '*Dans la Bible : ' + n.h1.section.replace(/[’]/g, '\'') + ' › ' + (n.h2 ? n.h2.section.replace(/[’]/g, '\'') + ' › ' : '') + n.section.replace(/[’]/g, '\'') + '.*\n\n';
            texte += relier(n.texte, cibles, n.titre) + '\n';
            if (n.enfants && n.enfants.length) texte += '\n## Dans cette partie\n' + n.enfants.map(function (e) { return '- [[' + e.titre + ']]'; }).join('\n') + '\n';
        }
        var heros = Object.keys(HEROS).filter(function (k) { return HEROS[k] === n.titre; })[0];
        if (heros && quoi.heros) {
            var a = acteurs[Number(heros)];
            champs.jeu = 'Héros ' + heros;
            if (a && a.name !== n.titre) champs.alias = a.name;
            if (a && a.profile) texte += '\n## Dans le jeu\n' + a.profile.replace(/\r/g, '') + '\n';
        }
        sortie.push({ titre: n.titre, champs: champs, texte: texte });
    });
    if (quoi.heros) Object.keys(HEROS).forEach(function (k) {
        if (titresBible.indexOf(HEROS[k]) >= 0) return;
        var a = acteurs[Number(k)]; if (!a) return;
        sortie.push({ titre: a.name, champs: { type: 'personnage', source: 'jeu', jeu: 'Héros ' + k }, texte: '# ' + a.name + '\n\n## Dans le jeu\n' + (a.profile || '').replace(/\r/g, '') + '\n' });
    });
    if (quoi.habitants) {
        var vu = {};
        var hs = habitantsDuJeu().filter(function (h) {     // la même personne sur deux pages (<Est: 29:28>) : une note
            var k = propre(h.nom).toLowerCase() + '|' + JSON.stringify(h.fiche.oc);
            if (vu[k]) return false; vu[k] = 1; return true;
        });
        var compte = {};
        hs.forEach(function (h) { var k = propre(h.nom).toLowerCase(); compte[k] = (compte[k] || 0) + 1; });
        var titres = sortie.map(function (n) { return n.titre.toLowerCase(); });
        var parCarte = {};
        hs.forEach(function (h) {
            var nom = propre(h.nom), carteNom = propre((mapInfos[h.carte] || {}).name || ('Carte ' + h.carte));
            var titre = (compte[nom.toLowerCase()] > 1 || titres.indexOf(nom.toLowerCase()) >= 0) ? nom + ' (' + carteNom + ')' : nom;
            var oc = h.fiche.oc;
            var champs = { type: 'personnage', source: 'habitants', jeu: 'Habitant ' + h.carte + ':' + h.ev, lieu: '[[' + carteNom + ']]', chapitre: '1' };
            if (oc.age) champs.age = oc.age;
            if (h.fiche.role) champs.role = String(h.fiche.role).replace(/\n/g, ' ');
            var t = '# ' + titre + '\n\n';
            OC_CHAMPS.forEach(function (c) { if (oc[c[0]]) t += '## ' + c[1] + '\n' + oc[c[0]] + '\n\n'; });
            if (oc.liens && typeof oc.liens === 'object') {
                t += '## Ses liens\n' + Object.keys(oc.liens).map(function (k) { return '- [[' + propre(k) + ']] : ' + oc.liens[k]; }).join('\n') + '\n';
            }
            sortie.push({ titre: titre, champs: champs, texte: t });
            (parCarte[h.carte] = parCarte[h.carte] || { nom: carteNom, gens: [] }).gens.push(titre);
        });
        Object.keys(parCarte).forEach(function (c) {
            var pc = parCarte[c];
            if (sortie.some(function (n) { return n.titre.toLowerCase() === pc.nom.toLowerCase(); })) return;
            sortie.push({ titre: pc.nom, champs: { type: 'lieu', source: 'jeu', jeu: 'Carte ' + c }, texte: '# ' + pc.nom + '\n\n## Qui y vit\n' + pc.gens.map(function (g) { return '- [[' + g + ']]'; }).join('\n') + '\n' });
        });
    }
    var vus = {};
    return sortie.filter(function (n) { var k = n.titre.toLowerCase(); if (vus[k]) return false; vus[k] = 1; return true; });
}
function importer(quoi, pourDeVrai) {
    var a = aImporter(quoi), bilan = { nouvelles: [], misesAJour: [], gardees: [], identiques: [] };
    if (pourDeVrai) fs.mkdirSync(DOS(), { recursive: true });
    a.forEach(function (n) {
        var f; try { f = fichierDe(n.titre); } catch (e) { return; }
        var corps = assembler(Object.assign({}, n.champs), n.texte);
        var empreinte = hache(corps);
        var contenu = assembler(Object.assign({}, n.champs, { empreinte: empreinte }), n.texte);
        if (!fs.existsSync(f)) { bilan.nouvelles.push(n.titre); if (pourDeVrai) fs.writeFileSync(f, contenu); return; }
        var d = decouper(fs.readFileSync(f, 'utf8'));
        var vieille = d.champs.empreinte; delete d.champs.empreinte;
        var actuel = hache(assembler(d.champs, d.texte));
        if (!vieille || actuel !== vieille) { bilan.gardees.push(n.titre); return; }      // retouchée (ou pas importée) : jamais réécrite
        if (vieille === empreinte) { bilan.identiques.push(n.titre); return; }
        bilan.misesAJour.push(n.titre); if (pourDeVrai) fs.writeFileSync(f, contenu);
    });
    cache = null;
    bilan.total = a.length;
    return bilan;
}

function chercher(q) {
    q = String(q || '').toLowerCase().trim(); if (!q) return [];
    var ix = toutes(), out = [];
    ix.notes.forEach(function (n) {
        var dansTitre = n.titre.toLowerCase().indexOf(q) >= 0 || n.alias.some(function (a) { return a.toLowerCase().indexOf(q) >= 0; });
        var i = n.texte.toLowerCase().indexOf(q);
        if (dansTitre || i >= 0) out.push({ titre: n.titre, type: n.champs.type || '', score: dansTitre ? 2 : 1, extrait: i >= 0 ? (i > 60 ? '…' : '') + n.texte.slice(Math.max(0, i - 60), i + 100).replace(/\n+/g, ' ') + '…' : '' });
    });
    return out.sort(function (a, b) { return b.score - a.score || a.titre.localeCompare(b.titre, 'fr'); }).slice(0, 100);
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); cache = null; return C; }, C: C,
    TYPES: TYPES, MODELES: MODELES, decouper: decouper, assembler: assembler, lienJeu: lienJeu, toutes: toutes, resoudre: resoudre,
    liste: liste, lire: lire, ecrire: ecrire, creer: creer, renommer: renommer, archiver: archiver, graphe: graphe, infoJeu: infoJeu,
    bible: bible, aImporter: aImporter, importer: importer, chercher: chercher, hache: hache
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST';
    var q = url.searchParams || new URLSearchParams(String(url.search || ''));
    function essai(fn) { try { A.json(200, fn()); } catch (e) { A.ko(e); } }
    if (!post) {
        if (sous === '' || sous === '/') return essai(liste);
        if (sous === '/note') return essai(function () { return lire(q.get('titre')); });
        if (sous === '/graphe') return essai(graphe);
        if (sous === '/jeu') return essai(function () { return infoJeu(q.get('genre'), q.get('id')); });
        if (sous === '/chercher') return essai(function () { return chercher(q.get('q')); });
        if (sous === '/import') return essai(function () { return importer(null, false); });
        if (sous === '/histoire') return essai(function () { return require('./histoire.js').tout(module.exports); });
        if (sous === '/script') return essai(function () { return require('./histoire.js').script(module.exports, q.get('titre')); });
    } else {
        return A.corps(function (d) {
            essai(function () {
                if (sous === '/ecrire') return ecrire(String(d.titre || ''), d.contenu, d.avant);
                if (sous === '/creer') return creer(String(d.titre || '').trim(), d.modele);
                if (sous === '/renommer') return renommer(String(d.ancien || ''), String(d.nouveau || '').trim());
                if (sous === '/archiver') return archiver(String(d.titre || ''));
                if (sous === '/import') return importer(d.quoi || null, true);
                if (sous === '/champs') return require('./histoire.js').champs(module.exports, String(d.titre || ''), d.champs || {}, d.avant);
                if (sous === '/creer-avec') { var r = creer(String(d.titre || '').trim(), d.modele); if (d.champs) require('./histoire.js').champs(module.exports, r.titre, d.champs); return r; }
                throw erreur('Inconnu.', 404);
            });
        });
    }
    A.json(404, { erreur: 'Inconnu.' });
};
