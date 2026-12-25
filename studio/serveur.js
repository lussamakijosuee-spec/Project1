// ════════════════════════════════════════════════════════════════════════════
//  LE STUDIO — les outils de JOKO pour RPG Maker MV, dans le navigateur
//  Lancement : double-clic sur STUDIO.bat (à la racine du projet)
//
//  Il LIT tout le projet (data/, img/, audio/) et Documents\RPG Maker, et
//  n'ÉCRIT qu'à cinq endroits :
//    · data/CommonEvents.json — les événements communs 600 à 699 (les scènes)
//    · studio/scenes/          — la source de chaque scène, pour la rouvrir
//    · img/ et audio/          — un fichier copié depuis Documents\RPG Maker,
//                                quand tu cliques « Copier dans le jeu » (jamais
//                                par-dessus un fichier qui existe)
//    · img/faces/              — une planche d'expressions (576×288), quand tu
//                                cliques « Enregistrer » (jamais par-dessus un
//                                fichier qui existe)
//    · data/rythmes/           — tes partitions du Theatrhythm (LesPartitions.js) ;
//                                RPG Maker ne lit pas ce dossier, il peut rester
//                                ouvert. Avant de réécrire une partition, sa
//                                version d'avant part dans Sauvegardes du Studio\rythmes
//    · js/plugins.js et data/Enemies.json — le panneau des plugins (🧩 Plugins,
//                                studio/panneau.js : ce qu'il lit et écrit y est dit)
//  Avant chaque écriture : une copie de CommonEvents.json dans
//  Documents\RPG Maker\Sauvegardes du Studio. Et rien ne s'écrit tant que
//  RPG Maker est ouvert : en enregistrant, l'éditeur écraserait la scène.
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var http = require('http');
var fs = require('fs');
var path = require('path');
var execFile = require('child_process').execFile;
var os = require('os');

var PORT = Number(process.env.STUDIO_PORT) || 8765;
// la porte privée (Tailscale Serve, le réseau Tailscale) : un second écouteur, sur ce PC seulement (studio/acces.js)
var PORT_PRIVE = Number(process.env.STUDIO_PORT_PRIVE) || PORT + 1;
var RACINE = process.env.STUDIO_RACINE ? path.resolve(process.env.STUDIO_RACINE) : path.resolve(__dirname, '..');   // le projet
var DATA = path.join(RACINE, 'data');
var PAGES = path.join(__dirname, 'pages');
var SCENES = path.join(__dirname, 'scenes');
var SAUVEGARDES = process.env.STUDIO_SAUVEGARDES || path.join(os.homedir(), 'Documents', 'RPG Maker', 'Sauvegardes du Studio');
var panneau = require('./panneau.js');
var reseau = require('./reseau.js');   // STUDIO_RESEAU.bat : les autres appareils, avec le code
var acces = require('./acces.js');   // le portier : les comptes, les rôles, qui est connecté (2026-12-14)
var google = require('./google.js');   // « Continuer avec Google » (2026-12-25)
// les outils du Studio pour continuer le jeu seul (2026-12-10) : chacun répond à /api/<nom>…, sa page est pages/<nom>.html
var OUTILS = { medecin: require('./medecin.js'), erreurs: require('./erreurs.js'), manuel: require('./manuel.js'), base: require('./base.js'), modeles: require('./modeles.js'), versions: require('./versions.js'), publier: require('./publier.js'), habitants: require('./habitants.js'), references: require('./references.js'), carnet: require('./carnet.js'), cartes: require('./cartes.js'), essayer: require('./essayer.js'), attend: require('./attend.js'), arene: require('./arene.js'), fil: require('./fil.js'), quetes: require('./quetes.js'), relire: require('./relire.js'), butin: require('./butin.js'), courbe: require('./courbe.js'), recettes: require('./recettes.js'), chercher: require('./chercher.js'), boss: require('./boss.js'), dialogues: require('./dialogues.js'), magnetoscope: require('./magnetoscope.js'), salon: require('./salon.js'), direct: require('./direct.js'), apprendre: require('./apprendre.js'), images: require('./images.js'), sons: require('./sons.js'), sequences: require('./sequences.js'), atelier: require('./atelier.js') };   // salon : le multijoueur du jeu (2026-12-14), sans page

var SEPARATEUR = 600;                                   // « ▬▬ 🎬 Studio de cinématiques ▬▬ »
var PREMIERE = 601, DERNIERE = 699;                     // les scènes

var TYPES = {
    '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.ogg': 'audio/ogg',
    '.m4a': 'audio/mp4', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff',
    '.woff2': 'font/woff2', '.webm': 'video/webm', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8'
};

// ── lecture du projet ───────────────────────────────────────────────────────
function lireJSON(fichier) {
    return JSON.parse(fs.readFileSync(fichier, 'utf8').replace(/^﻿/, ''));
}
function nomsDe(dossier, extensions) {
    var d = path.join(RACINE, dossier);
    if (!fs.existsSync(d)) return [];
    var vus = {};
    fs.readdirSync(d).forEach(function (f) {
        var ext = path.extname(f).toLowerCase();
        if (extensions.indexOf(ext) >= 0) vus[f.slice(0, -ext.length)] = true;
    });
    return Object.keys(vus).sort(function (a, b) { return a.localeCompare(b, 'fr'); });
}
function evenementsCommuns() { return lireJSON(path.join(DATA, 'CommonEvents.json')); }

function projet() {
    var sys = lireJSON(path.join(DATA, 'System.json'));
    var acteurs = lireJSON(path.join(DATA, 'Actors.json')).filter(function (a) { return a && a.name; })
        .map(function (a) { return { id: a.id, nom: a.name, visage: a.faceName, indexVisage: a.faceIndex, perso: a.characterName, indexPerso: a.characterIndex }; });
    var anims = lireJSON(path.join(DATA, 'Animations.json')).filter(function (a) { return a && a.name; })
        .map(function (a) { return { id: a.id, nom: a.name }; });
    var cartes = lireJSON(path.join(DATA, 'MapInfos.json')).filter(Boolean)
        .map(function (m) { return { id: m.id, nom: m.name }; }).sort(function (a, b) { return a.id - b.id; });
    var ce = evenementsCommuns().filter(function (c) { return c && c.name; })
        .map(function (c) { return { id: c.id, nom: c.name }; });
    return {
        titre: sys.gameTitle,
        acteurs: acteurs,
        visages: nomsDe('img/faces', ['.png']),
        personnages: nomsDe('img/characters', ['.png']),
        images: nomsDe('img/pictures', ['.png']),
        sons: { bgm: nomsDe('audio/bgm', ['.ogg', '.m4a']), bgs: nomsDe('audio/bgs', ['.ogg', '.m4a']),
                me: nomsDe('audio/me', ['.ogg', '.m4a']), se: nomsDe('audio/se', ['.ogg', '.m4a']) },
        animations: anims,
        cartes: cartes,
        interrupteurs: sys.switches.map(function (n, i) { return { id: i, nom: n || '' }; }).slice(1),
        variables: sys.variables.map(function (n, i) { return { id: i, nom: n || '' }; }).slice(1),
        evenementsCommuns: ce,
        depart: { carte: sys.startMapId, x: sys.startX, y: sys.startY },
        lignesParMessage: 4,
        scenes: listeScenes(),
        plage: [PREMIERE, DERNIERE]
    };
}

function carte(id) {
    var f = path.join(DATA, 'Map' + String(id).padStart(3, '0') + '.json');
    if (!fs.existsSync(f)) return null;
    var m = lireJSON(f);
    var infos = lireJSON(path.join(DATA, 'MapInfos.json'))[id] || {};
    return {
        id: id, nom: infos.name || '', affiche: m.displayName || '', largeur: m.width, hauteur: m.height,
        evenements: (m.events || []).filter(Boolean).map(function (e) {
            var p = e.pages && e.pages[0];
            return { id: e.id, nom: e.name, x: e.x, y: e.y,
                     image: p ? { perso: p.image.characterName, index: p.image.characterIndex, direction: p.image.direction, motif: p.image.pattern } : null };
        })
    };
}

function listeScenes() {
    if (!fs.existsSync(SCENES)) return [];
    return fs.readdirSync(SCENES).filter(function (f) { return /^\d+\.json$/.test(f); }).map(function (f) {
        try { var s = lireJSON(path.join(SCENES, f)); return { id: s.ce, nom: s.nom, etapes: (s.etapes || []).length }; }
        catch (e) { return null; }
    }).filter(Boolean).sort(function (a, b) { return a.id - b.id; });
}

// ── RPG Maker est-il ouvert ? ───────────────────────────────────────────────
// STUDIO_EDITEUR ne sert qu'aux bancs : il remplace le nom du programme cherché,
// pour vérifier le refus (un programme qui tourne) comme l'écriture (aucun).
var EDITEUR = process.env.STUDIO_EDITEUR || 'RPGMV.exe';
function editeurOuvert(rappel) {
    if (process.platform !== 'win32') return rappel(false);
    execFile('tasklist', ['/FI', 'IMAGENAME eq ' + EDITEUR, '/NH'], { windowsHide: true }, function (err, sortie) {
        rappel(!err && String(sortie).toLowerCase().indexOf(EDITEUR.toLowerCase()) >= 0);
    });
}
panneau.configurer({ racine: RACINE, sauvegardes: SAUVEGARDES, port: PORT, editeurOuvert: editeurOuvert });
Object.keys(OUTILS).forEach(function (k) { if (OUTILS[k].configurer) OUTILS[k].configurer({ racine: RACINE, sauvegardes: SAUVEGARDES, editeurOuvert: editeurOuvert }); });

// ── écriture d'une scène ────────────────────────────────────────────────────
function ecrireCE(tableau, eol) {
    // le format de l'éditeur : un événement commun par ligne. Les fins de ligne
    // sont celles du fichier (git les met en CRLF sur un PC Windows).
    eol = eol || '\n';
    return '[' + eol + tableau.map(function (x) { return JSON.stringify(x); }).join(',' + eol) + eol + ']';
}
function vide(id) { return { id: id, list: [{ code: 0, indent: 0, parameters: [] }], name: '', switchId: 1, trigger: 0 }; }
function estLibre(c) { return !c || (!c.name && (!c.list || c.list.length <= 1)); }

function enregistrer(demande) {
    var scene = demande.scene, liste = demande.liste;
    if (!scene || !Array.isArray(liste) || !liste.length || liste[liste.length - 1].code !== 0)
        throw new Error('Scène mal formée : la liste de commandes doit finir par la commande 0.');
    var nom = String(scene.nom || '').trim();
    if (!nom) throw new Error('Donne un nom à la scène.');

    var fichier = path.join(DATA, 'CommonEvents.json');
    var brut = fs.readFileSync(fichier, 'utf8');
    var ce = JSON.parse(brut.replace(/^﻿/, ''));
    // garde-fou : on ne réécrit que si l'on sait reproduire le fichier à l'octet près
    var bom = brut.charCodeAt(0) === 0xFEFF ? '﻿' : '';
    var eol = brut.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
    var fin = /\r?\n$/.test(brut) ? eol : '';
    if (bom + ecrireCE(ce, eol) + fin !== brut)
        throw new Error('CommonEvents.json n\'a pas le format attendu : rien n\'est écrit. Ouvre et enregistre le projet dans RPG Maker, puis réessaie.');

    var id = Number(scene.ce) || 0;
    if (id) {
        if (id < PREMIERE || id > DERNIERE) throw new Error('Une scène vit entre ' + PREMIERE + ' et ' + DERNIERE + '.');
        var deja = ce[id];
        if (!estLibre(deja) && !/^🎬 /.test(deja.name || ''))
            throw new Error('L\'événement commun ' + id + ' « ' + deja.name + ' » n\'est pas une scène du Studio : il n\'est pas touché.');
    } else {
        for (var n = PREMIERE; n <= DERNIERE; n++) if (estLibre(ce[n])) { id = n; break; }
        if (!id) throw new Error('Les 99 places (' + PREMIERE + '–' + DERNIERE + ') sont prises.');
    }
    while (ce.length <= DERNIERE) ce.push(vide(ce.length));
    if (estLibre(ce[SEPARATEUR])) ce[SEPARATEUR] = { id: SEPARATEUR, list: [{ code: 0, indent: 0, parameters: [] }], name: '▬▬ 🎬 Studio de cinématiques ▬▬', switchId: 1, trigger: 0 };

    // la sauvegarde d'abord
    fs.mkdirSync(SAUVEGARDES, { recursive: true });
    var horo = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
    fs.writeFileSync(path.join(SAUVEGARDES, 'CommonEvents_' + horo + '.json'), brut);

    ce[id] = { id: id, list: liste, name: '🎬 ' + nom, switchId: 1, trigger: 0 };
    fs.writeFileSync(fichier, bom + ecrireCE(ce, eol) + fin);

    scene.ce = id;
    fs.mkdirSync(SCENES, { recursive: true });
    fs.writeFileSync(path.join(SCENES, id + '.json'), JSON.stringify(scene, null, 2) + '\n');
    return { ce: id, nom: '🎬 ' + nom };
}

// ── les ressources : ce que le jeu a, ce qu'il utilise, ce qui attend ───────
// « Utilisé » = le nom du fichier est cité quelque part dans data/ ou dans les
// plugins. C'est une estimation par le nom : un fichier cité seulement dans un
// script calculé (« 'Actor' + n ») passera pour inutilisé.
var BIBLIO = path.join(os.homedir(), 'Documents', 'RPG Maker');
var DOSSIERS_BIBLIO = ['1 Graphismes', '2 Musiques et sons', '3 Systèmes et plugins', '5 Packs communautaires 2018'];
var EXT_IMAGES = ['.png', '.jpg'], EXT_SONS = ['.ogg', '.m4a', '.mp3', '.wav'];
var cacheRessources = null;

function marcher(dossier, rappel) {
    var pile = [dossier];
    while (pile.length) {
        var d = pile.pop(), entrees;
        try { entrees = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { continue; }
        entrees.forEach(function (x) {
            var abs = path.join(d, x.name);
            if (x.isDirectory()) pile.push(abs); else if (x.isFile()) rappel(abs);
        });
    }
}
function jetonsCites() {
    var tok = new Set();
    function ajouter(s) { s = String(s).trim(); if (s) tok.add(s.toLowerCase()); }
    var fichiers = fs.readdirSync(DATA).filter(function (f) { return /\.json$/i.test(f) && f !== 'DecorsIndex.json'; })
        .map(function (f) { return path.join(DATA, f); })
        .concat([path.join(RACINE, 'js', 'plugins.js')])
        .concat(fs.readdirSync(path.join(RACINE, 'js', 'plugins')).filter(function (f) { return /\.js$/i.test(f); })
            .map(function (f) { return path.join(RACINE, 'js', 'plugins', f); }));
    fichiers.forEach(function (f) {
        var t = fs.readFileSync(f, 'utf8'), m;
        var guillemets = /"((?:[^"\\]|\\.)*)"/g;
        while ((m = guillemets.exec(t))) {
            var s = m[1].replace(/\\\\/g, '\\').replace(/\\"/g, '"').replace(/\\n/g, '\n');
            ajouter(s);
            s.split(/[<>:,;=|\n\r\t\[\]\\"']+/).forEach(function (p) {
                ajouter(p); var q = p.replace(/^.*\//, ''); ajouter(q); ajouter(q.replace(/\.(png|ogg|m4a|jpg)$/i, ''));
            });
        }
        var apostrophes = /'([^'\n]{1,120})'/g;
        while ((m = apostrophes.exec(t))) { ajouter(m[1]); ajouter(m[1].replace(/^.*\//, '')); }
    });
    return tok;
}
function categorieProposee(rel, ext) {
    var p = rel.toLowerCase().replace(/\\/g, '/');
    var mv = p.match(/(?:^|\/)(img|audio)\/([a-z_0-9]+)\//);
    if (mv) return mv[1] + '/' + mv[2];
    if (EXT_SONS.indexOf(ext) >= 0) {
        if (/bgs|ambien|ambiance|environ/.test(p)) return 'audio/bgs';
        if (/(^|\/)me(\/|_)|jingle|fanfare|victory|victoire/.test(p)) return 'audio/me';
        if (/bgm|music|musique|theme|battle/.test(p)) return 'audio/bgm';
        return 'audio/se';
    }
    var nom = p.replace(/^.*\//, '');
    if (/sv_?actor|sideview actor|sv actors/.test(p)) return 'img/sv_actors';
    if (/sv_?enem/.test(p)) return 'img/sv_enemies';
    if (/face/.test(p)) return 'img/faces';
    if (/^[$!]/.test(nom) || /charact|chara|walk|sprite/.test(p)) return 'img/characters';
    if (/battlebacks?_?2|bb2/.test(p)) return 'img/battlebacks2';
    if (/battleback|bb1/.test(p)) return 'img/battlebacks1';
    if (/enem|battler|monster|monstre|boss/.test(p)) return 'img/enemies';
    if (/tileset|tiles/.test(p)) return 'img/tilesets';
    if (/parallax|background|fond/.test(p)) return 'img/parallaxes';
    if (/animation|(^|\/)fx|effect|hitspark/.test(p)) return 'img/animations';
    if (/title/.test(p)) return 'img/titles1';
    if (/window|cursor|system/.test(p)) return 'img/system';
    return 'img/pictures';
}
function ressources(rafraichir) {
    if (cacheRessources && !rafraichir) return cacheRessources;
    var tok = jetonsCites(), jeu = [], vus = {}, nomsDuJeu = new Set(), categories = [];
    ['img', 'audio'].forEach(function (base) {
        fs.readdirSync(path.join(RACINE, base), { withFileTypes: true }).filter(function (d) { return d.isDirectory(); }).forEach(function (d) {
            var cat = base + '/' + d.name;
            if (cat === 'audio/_originaux_mp3') return;
            categories.push(cat);
            var racineCat = path.join(RACINE, base, d.name);
            marcher(racineCat, function (abs) {
                var ext = path.extname(abs).toLowerCase();
                if (['.png', '.jpg', '.ogg', '.m4a'].indexOf(ext) < 0) return;
                var nom = path.relative(racineCat, abs).split(path.sep).join('/').replace(/\.[^.]+$/, '');
                var cle = cat + '|' + nom;
                nomsDuJeu.add(path.basename(nom).toLowerCase());
                if (vus[cle]) { vus[cle].x.push(ext); return; }
                var court = path.basename(nom), nu = court.replace(/^[$!]+/, '');
                var item = { c: cat, n: nom, x: [ext], t: fs.statSync(abs).size,
                             u: tok.has(nom.toLowerCase()) || tok.has(court.toLowerCase()) || tok.has(nu.toLowerCase()) };
                vus[cle] = item; jeu.push(item);
            });
        });
    });
    var biblio = [];
    DOSSIERS_BIBLIO.forEach(function (dossier) {
        var r = path.join(BIBLIO, dossier);
        if (!fs.existsSync(r)) return;
        marcher(r, function (abs) {
            var ext = path.extname(abs).toLowerCase();
            if (EXT_IMAGES.indexOf(ext) < 0 && EXT_SONS.indexOf(ext) < 0) return;
            var rel = path.relative(BIBLIO, abs).split(path.sep).join('/');
            biblio.push({ p: rel, x: ext, t: fs.statSync(abs).size, d: nomsDuJeu.has(path.basename(abs, path.extname(abs)).toLowerCase()), g: categorieProposee(rel, ext) });
        });
    });
    cacheRessources = { jeu: jeu, bibliotheque: biblio, categories: categories.sort(), dossiers: DOSSIERS_BIBLIO, calcule: new Date().toISOString() };
    return cacheRessources;
}
function copier(demande) {
    var rel = String(demande.p || ''), cat = String(demande.c || '');
    var src = path.resolve(BIBLIO, rel);
    if (src.indexOf(BIBLIO + path.sep) !== 0 || !fs.existsSync(src)) throw new Error('Fichier introuvable dans Documents\\RPG Maker.');
    if (!/^(img|audio)\/[A-Za-z0-9_]+$/.test(cat) || !fs.existsSync(path.join(RACINE, cat))) throw new Error('Dossier du jeu inconnu : ' + cat);
    var ext = path.extname(src).toLowerCase(), image = cat.indexOf('img/') === 0;
    if (image && ext !== '.png') throw new Error('RPG Maker MV ne lit que les .png pour les images.');
    if (!image && ['.ogg', '.m4a'].indexOf(ext) < 0) throw new Error('RPG Maker MV ne lit pas les ' + ext + ' : il faut le convertir en .ogg d\'abord.');
    var copies = [];
    var aCopier = [src];
    if (!image) {      // le .ogg et le .m4a du même son voyagent ensemble
        var jumeau = src.slice(0, -ext.length) + (ext === '.ogg' ? '.m4a' : '.ogg');
        if (fs.existsSync(jumeau)) aCopier.push(jumeau);
    }
    aCopier.forEach(function (f) {
        if (fs.existsSync(path.join(RACINE, cat, path.basename(f)))) throw new Error('« ' + path.basename(f) + ' » existe déjà dans ' + cat + ' : rien n\'est remplacé.');
    });
    aCopier.forEach(function (f) {
        fs.copyFileSync(f, path.join(RACINE, cat, path.basename(f)), fs.constants.COPYFILE_EXCL);
        copies.push(cat + '/' + path.basename(f));
    });
    cacheRessources = null;
    return { copies: copies };
}

// ── la planche d'expressions : 8 visages de 144×144 assemblés dans la page ──
// Le navigateur assemble ; ici on vérifie ce qu'il envoie (un vrai PNG, à la
// taille d'une planche MV) et on l'écrit dans img/faces sans rien remplacer.
var FACES = path.join(RACINE, 'img', 'faces');
var PLANCHE = { largeur: 576, hauteur: 288 };
function erreurAvecCode(message, code, extra) {
    var e = new Error(message); e.code = code;
    for (var k in (extra || {})) e[k] = extra[k];
    return e;
}
function nomDePlanche(brut) {
    var nom = String(brut || '').trim().replace(/\.png$/i, '').trim();
    if (!nom) throw erreurAvecCode('Donne un nom à la planche.', 400);
    if (nom.length > 80) throw erreurAvecCode('Nom trop long (80 caractères au plus).', 400);
    if (/[<>:"\/\\|?*\x00-\x1f]/.test(nom)) throw erreurAvecCode('Un nom de fichier ne peut pas contenir < > : " / \\ | ? *', 400);
    if (/^\./.test(nom) || /[. ]$/.test(nom)) throw erreurAvecCode('Un nom ne peut ni commencer par un point, ni finir par un point ou une espace.', 400);
    if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(nom)) throw erreurAvecCode('« ' + nom + ' » est un nom réservé par Windows.', 400);
    return nom;
}
function existeDansFaces(nom) {
    // insensible à la casse : « Vesper » et « vesper » sont le même fichier sous Windows
    var cible = (nom + '.png').toLowerCase();
    return fs.readdirSync(FACES).some(function (f) { return f.toLowerCase() === cible; });
}
function nomLibre(nom) {
    // « Vesper » → « Vesper_2 » ; « Vesper_2 » → « Vesper_3 »
    var m = /^(.*)_(\d+)$/.exec(nom), base = m ? m[1] : nom, depart = m ? Number(m[2]) + 1 : 2;
    for (var n = depart; n < depart + 1000; n++) if (!existeDansFaces(base + '_' + n)) return base + '_' + n;
    return null;
}
function ecrirePlanche(demande) {
    var nom = nomDePlanche(demande.nom);
    var m = /^data:image\/png;base64,([A-Za-z0-9+\/=]+)$/.exec(String(demande.png || ''));
    if (!m) throw erreurAvecCode('La planche n\'est pas un PNG.', 400);
    var png = Buffer.from(m[1], 'base64');
    var signature = '89504e470d0a1a0a';
    if (png.length < 24 || png.toString('hex', 0, 8) !== signature || png.toString('ascii', 12, 16) !== 'IHDR')
        throw erreurAvecCode('La planche n\'est pas un PNG lisible.', 400);
    var l = png.readUInt32BE(16), h = png.readUInt32BE(20);
    if (l !== PLANCHE.largeur || h !== PLANCHE.hauteur)
        throw erreurAvecCode('La planche fait ' + l + ' × ' + h + ' : une planche de visages MV fait ' + PLANCHE.largeur + ' × ' + PLANCHE.hauteur + '.', 400);
    if (!fs.existsSync(FACES)) throw erreurAvecCode('Le dossier img/faces est introuvable.', 500);
    var fichier = nom + '.png';
    var deja = function () {
        var propose = nomLibre(nom);
        return erreurAvecCode('« ' + fichier + ' » existe déjà dans img/faces : rien n\'est remplacé.' +
            (propose ? ' Nom libre proposé : « ' + propose + ' ».' : ''), 409, { propose: propose });
    };
    if (existeDansFaces(nom)) throw deja();
    try { fs.writeFileSync(path.join(FACES, fichier), png, { flag: 'wx' }); }      // wx : jamais par-dessus
    catch (e) { if (e.code === 'EEXIST') throw deja(); throw e; }
    cacheRessources = null;
    return { fichier: 'img/faces/' + fichier, nom: nom, octets: png.length };
}

// ── les rythmes : les partitions du Theatrhythm (LesPartitions.js) ──────────
var RYTHMES = path.join(DATA, 'rythmes');
function nomDePartition(brut) {
    var nom = String(brut || '').trim();
    if (!nom) throw erreurAvecCode('Donne un nom à la partition.', 400);
    if (!/^[A-Za-z0-9_-]{1,60}$/.test(nom))
        throw erreurAvecCode('Le nom d\'une partition : lettres sans accent, chiffres, _ et - (pas d\'espace). Il va dans la commande « theatrhythm : ennemi : vitesse : nom ».', 400);
    return nom;
}
function partitions() {
    if (!fs.existsSync(RYTHMES)) return [];
    return fs.readdirSync(RYTHMES).filter(function (f) { return /\.json$/i.test(f); })
        .map(function (f) { return f.slice(0, -5); }).sort(function (a, b) { return a.localeCompare(b, 'fr'); });
}
function lirePartition(brut) {
    var f = path.join(RYTHMES, nomDePartition(brut) + '.json');
    if (!fs.existsSync(f)) throw erreurAvecCode('Partition introuvable.', 404);
    return lireJSON(f);
}
function ecrirePartition(demande) {
    var nom = nomDePartition(demande && demande.nom);
    var p = demande.partition;
    if (!p || !Array.isArray(p.notes)) throw erreurAvecCode('Partition illisible.', 400);
    function nombre(x, d) { x = Number(x); return isFinite(x) ? x : d; }
    function arrondi(x) { return Math.round(x * 1000) / 1000; }
    var propre = {
        version: 1,
        musique: p.musique && p.musique.name ? { name: String(p.musique.name), volume: nombre(p.musique.volume, 90), pitch: nombre(p.musique.pitch, 100), pan: nombre(p.musique.pan, 0) } : null,
        bpm: nombre(p.bpm, 120),
        decalage: arrondi(nombre(p.decalage, 0)),
        vitesse: Math.min(20, Math.max(1, nombre(p.vitesse, 6))),
        aimant: nombre(p.aimant, 4),
        notes: p.notes.filter(function (n) { return n && isFinite(n.t) && n.t >= 0; }).map(function (n) {
            return { t: arrondi(Number(n.t)), c: Math.min(3, Math.max(0, Math.floor(n.c) || 0)), b: Math.min(7, Math.max(0, Math.floor(n.b) || 0)) };
        }).sort(function (a, b) { return a.t - b.t || a.c - b.c; }),
        vitesses: (p.vitesses || []).filter(function (v) { return v && isFinite(v.t) && v.t >= 0 && Number(v.v) > 0; }).map(function (v) {
            return { t: arrondi(Number(v.t)), v: Math.min(20, Math.max(1, Number(v.v))) };
        }).sort(function (a, b) { return a.t - b.t; })
    };
    fs.mkdirSync(RYTHMES, { recursive: true });
    var f = path.join(RYTHMES, nom + '.json');
    if (fs.existsSync(f)) {
        var copies = path.join(SAUVEGARDES, 'rythmes');
        fs.mkdirSync(copies, { recursive: true });
        var horo = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
        fs.copyFileSync(f, path.join(copies, nom + '_' + horo + '.json'));
    }
    fs.writeFileSync(f, JSON.stringify(propre, null, 1) + '\n');
    return { nom: nom, notes: propre.notes.length, fichier: 'data/rythmes/' + nom + '.json' };
}

// ── le serveur ──────────────────────────────────────────────────────────────
function envoyerJSON(res, code, objet) {
    var corps = Buffer.from(JSON.stringify(objet));
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': corps.length, 'Cache-Control': 'no-store' });
    res.end(corps);
}
var RECHERCHE = '<script src="/pages/recherche.js"></script>';   // Ctrl+K sur chaque page du Studio
var BADGE = '<script src="/pages/acces.js"></script>';            // qui je suis, qui est connecté (le portier)
var DIRECT = '<script src="/pages/direct.js"></script><script src="/pages/debogueur.js"></script>';   // + 🐞 le débogueur en direct (F10)          // le jeu ouvert par le Studio se relance en gardant la partie (2026-12-14)
var BARRE = '<script src="/pages/barre.js"></script>';            // ☰ la barre des outils et la personnalisation (2026-12-14)
var SANS_AJOUT = { 'connexion.html': 1, 'jouer.html': 1, 'entrer.html': 1 };   // ces pages restent nues (entrer : le lien du chef)
function servirFichier(res, base, relatif) {
    var f = path.resolve(base, '.' + path.sep + relatif);
    if (f.indexOf(base) !== 0) { res.writeHead(403); return res.end(); }
    fs.stat(f, function (err, st) {
        if (err || !st.isFile()) { res.writeHead(404); return res.end(); }
        if (base === PAGES && /\.html$/i.test(f)) {
            var html = fs.readFileSync(f, 'utf8');
            if (!SANS_AJOUT[path.basename(f)]) {
                var ajout = (html.indexOf('/pages/recherche.js') < 0 ? RECHERCHE : '') + (html.indexOf('/pages/acces.js') < 0 ? BADGE : '') + (html.indexOf('/pages/barre.js') < 0 ? BARRE : '');
                if (ajout) html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, ajout + '\n</body>') : html + ajout;
            }
            var b = Buffer.from(html, 'utf8');
            res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Content-Length': b.length, 'Cache-Control': 'no-store' });
            return res.end(b);
        }
        // le jeu servi par le Studio (/jeu/, /essai/) : le changement en direct (studio/direct.js) — jamais la version en ligne
        if (base === RACINE && relatif.replace(/^[\\\/]+/, '') === 'index.html') {
            var jeu = fs.readFileSync(f, 'utf8');
            if (jeu.indexOf('/pages/direct.js') < 0) jeu = /<\/body>/i.test(jeu) ? jeu.replace(/<\/body>/i, DIRECT + '\n</body>') : jeu + DIRECT;
            var bj = Buffer.from(jeu, 'utf8');
            res.writeHead(200, { 'Content-Type': TYPES['.html'], 'Content-Length': bj.length, 'Cache-Control': 'no-store' });
            return res.end(bj);
        }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-store' });
        fs.createReadStream(f).pipe(res);
    });
}
function lireCorps(req, rappel) {
    rappel = acces.lier(rappel);   // la personne qui envoie suit jusqu'à l'écriture (l'historique dit qui)
    var morceaux = [];
    req.on('data', function (m) { morceaux.push(m); });
    req.on('end', function () {
        try { rappel(null, JSON.parse(Buffer.concat(morceaux).toString('utf8') || '{}')); }
        catch (e) { rappel(e); }
    });
}


// ── le panneau des plugins ──────────────────────────────────────────────────
function routePanneau(req, res, sous, url) {
    function ko(e) { envoyerJSON(res, typeof e.code === 'number' ? e.code : 500, { erreur: e.message }); }
    function avecCorps(f) {
        lireCorps(req, function (err, d) {
            if (err) return envoyerJSON(res, 400, { erreur: 'Demande illisible.' });
            try { f(d); } catch (e) { ko(e); }
        });
    }
    function rappel(err, r) { if (err) return ko(err); envoyerJSON(res, 200, r); }
    var q = url.searchParams;
    try {
        if (req.method === 'GET') {
            if (sous === '' || sous === '/') return envoyerJSON(res, 200, panneau.etat());
            if (sous === '/base') return envoyerJSON(res, 200, panneau.base());
            if (sous === '/plugin') return envoyerJSON(res, 200, panneau.detail(q.get('nom')));
            if (sous === '/fichiers') return envoyerJSON(res, 200, panneau.fichiersDe(q.get('dossier')));
            if (sous === '/historique') return envoyerJSON(res, 200, panneau.lireHistorique());
            if (sous === '/ennemis') return envoyerJSON(res, 200, panneau.ennemis(q.get('tous') === '1'));
            if (sous === '/balises') return envoyerJSON(res, 200, panneau.catalogueBalises());
            if (sous === '/taches') return envoyerJSON(res, 200, panneau.lesTaches());
            if (sous === '/tache') return envoyerJSON(res, 200, panneau.tache(Number(q.get('id')), Number(q.get('depuis')) || 0));
            if (sous === '/mesures') return envoyerJSON(res, 200, panneau.lesMesures());
            if (sous === '/demandes') return envoyerJSON(res, 200, panneau.lesDemandes());
            if (sous === '/bancs') return envoyerJSON(res, 200, panneau.bancsTous());
            if (sous === '/extraits') return envoyerJSON(res, 200, panneau.extraits((q.get('mots') || '').split(',')));
        }
        if (req.method === 'POST') {
            if (sous === '/enregistrer') return avecCorps(function (d) { panneau.ecrirePlugins(d.changements, d.motif, rappel); });
            if (sous === '/annuler') return avecCorps(function (d) { panneau.annuler(Number(d.lot), rappel); });
            if (sous === '/note') return avecCorps(function (d) { panneau.ecrireNotes(d.notes || [d], d.motif, rappel); });
            if (sous === '/fiche') return avecCorps(function (d) { envoyerJSON(res, 200, panneau.rangerDans(d.plugin, d.groupe)); });
            if (sous === '/brouillon') return avecCorps(function (d) { envoyerJSON(res, 200, panneau.poserBrouillon(d.plugins === undefined ? null : d.plugins)); });
            if (sous === '/mesurer') return avecCorps(function (d) { envoyerJSON(res, 200, panneau.mesurer(d)); });
            if (sous === '/verifier') return avecCorps(function (d) { envoyerJSON(res, 200, panneau.verifier(d)); });
            if (sous === '/arreter') return avecCorps(function (d) { envoyerJSON(res, 200, panneau.arreterTache(Number(d.id))); });
            if (sous === '/demander') return avecCorps(function (d) { envoyerJSON(res, 200, panneau.demander(d)); });
        }
        res.writeHead(404); res.end();
    } catch (e) { ko(e); }
}

function routeOutil(outil, req, res, sous, url) {
    var A = {
        json: function (code, d) { envoyerJSON(res, code, d); },
        ko: function (e) { envoyerJSON(res, typeof e.code === 'number' ? e.code : 500, { erreur: e.message }); },
        corps: function (f) { lireCorps(req, function (err, d) { if (err) return envoyerJSON(res, 400, { erreur: 'Demande illisible.' }); try { f(d); } catch (e) { A.ko(e); } }); },
        rappel: function (err, r) { if (err) return A.ko(err); envoyerJSON(res, 200, r); },
        panneau: panneau, editeurOuvert: editeurOuvert, servir: function (base, rel) { servirFichier(res, base, rel); },
        port: function () { return panneau.C.port; }, racine: RACINE, sauvegardes: SAUVEGARDES
    };
    try { outil.route(req, res, sous, url, A); } catch (e) { A.ko(e); }
}

// ── le portier (studio/acces.js) ────────────────────────────────────────────
function refuser(req, res, chemin, url, refus) {
    var accepte = String(req.headers.accept || '');
    var page = req.method === 'GET' && accepte.indexOf('text/html') >= 0 && chemin.indexOf('/api/') !== 0;
    if (page && refus.page === 'connexion') {
        res.writeHead(302, { Location: '/connexion?retour=' + encodeURIComponent(chemin + url.search), 'Cache-Control': 'no-store' });
        return res.end();
    }
    if (page && refus.page === 'jouer') { res.writeHead(302, { Location: '/jouer', 'Cache-Control': 'no-store' }); return res.end(); }
    if (page) {
        var html = Buffer.from('<!doctype html><meta charset="utf-8"><title>Le Studio</title><link rel="stylesheet" href="/pages/studio.css">' +
            '<main style="max-width:560px;margin:60px auto;padding:0 16px"><h1>🔒 Le Studio</h1><p>' + refus.message.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) +
            '</p><p><a href="/">Revenir à l\'accueil</a> · <a href="/connexion">Se connecter avec un autre compte</a></p></main>', 'utf8');
        res.writeHead(refus.code, { 'Content-Type': TYPES['.html'], 'Content-Length': html.length, 'Cache-Control': 'no-store' });
        return res.end(html);
    }
    envoyerJSON(res, refus.code, { erreur: refus.message, acces: refus.page || 'refuse' });
}
function routeAcces(req, res, sous, q) {
    function ko(e) { envoyerJSON(res, typeof e.code === 'number' ? e.code : 500, { erreur: e.message, lien: e.lien || null, texte: e.texte || null }); }
    function corps(f) { lireCorps(req, function (err, d) { if (err) return envoyerJSON(res, 400, { erreur: 'Demande illisible.' }); try { f(d || {}); } catch (e) { ko(e); } }); }
    function rappel(err, r) { if (err) return ko(err); envoyerJSON(res, 200, r); }
    var ports = lesPorts(), post = req.method === 'POST';
    if (!post && sous === '/moi') return envoyerJSON(res, 200, { connecte: !!q, nom: q ? q.nom : null, role: q ? q.role : null,
        nomRole: q ? acces.NOMS_ROLES[q.role] : null, local: q ? !!q.local : acces.estCePC(req), comptes: acces.comptesActifs().length, reseau: reseau.actif,
        porte: q ? q.porte : (req.porte || 'publique'), via: q ? q.via : null,
        tailscale: (function () { var id = acces.identiteTailscale(req); return id ? id.login : null; })(),
        google: google.configure(), googleIci: !!google.adresseRetour(req) });
    // « Continuer avec Google » : vers Google, puis son retour (studio/google.js)
    if (!post && sous === '/google/debut') {
        var qd = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
        try {
            var d = google.debut(req, qd);
            res.writeHead(302, { Location: d.url, 'Set-Cookie': d.cookie, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
            return res.end();
        } catch (e) {
            res.writeHead(302, { Location: '/connexion?google=' + (e.code === 409 && /pas encore réglée/.test(e.message) ? 'pas-configure' : 'adresse') +
                (qd.retour ? '&retour=' + encodeURIComponent(qd.retour) : ''), 'Cache-Control': 'no-store' });
            return res.end();
        }
    }
    if (!post && sous === '/google/retour') {
        var qr = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
        return google.retour(req, qr, acces, function (err, r) {
            if (err) {
                res.writeHead(302, { Location: '/connexion?google=' + encodeURIComponent(err.raison || 'erreur') + (err.email ? '&email=' + encodeURIComponent(err.email) : '') +
                    '&message=' + encodeURIComponent(String(err.message).slice(0, 200)),
                    // annulé à la main : la connexion directe s'arrête (sinon la page y repartirait toute seule)
                    'Set-Cookie': [google.effacerCookie(req)].concat(err.raison === 'annule' ? [google.cookieVu(req, false)] : []), 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
                return res.end();
            }
            res.writeHead(302, { Location: r.location, 'Set-Cookie': r.cookies, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
            res.end();
        });
    }
    // 🔗 le lien du chef : la page /entrer envoie le secret lu après le « # » (acces.entrerParLien)
    if (post && sous === '/lien') return corps(function (d) {
        var r = acces.entrerParLien(req, d.secret);
        var b = Buffer.from(JSON.stringify({ nom: r.nom, role: r.role }));
        res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Content-Length': b.length, 'Cache-Control': 'no-store', 'Set-Cookie': acces.cookie(req, r.jeton, r.duree) });
        res.end(b);
    });
    if (post && sous === '/connexion') return corps(function (d) {
        var r = acces.connexion(req, d);
        var b = Buffer.from(JSON.stringify({ nom: r.nom, role: r.role, nomRole: acces.NOMS_ROLES[r.role] }));
        res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Content-Length': b.length, 'Cache-Control': 'no-store', 'Set-Cookie': acces.cookie(req, r.jeton, r.duree) });
        res.end(b);
    });
    if (post && sous === '/deconnexion') {
        var s = acces.sessionDe(req);
        if (s) { delete acces._sessions()[s.cle]; delete acces._presences[s.cle]; }
        // se déconnecter coupe aussi la connexion directe par Google (sinon la page de connexion y repartirait toute seule)
        res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Set-Cookie': [acces.cookie(req, null), google.cookieVu(req, false)], 'Cache-Control': 'no-store' });
        return res.end('{"ok":true}');
    }
    if (post && sous === '/presence') return corps(function (d) { acces.presence(q, d); envoyerJSON(res, 200, { connectes: acces.connectes() }); });
    if (!post && sous === '/connectes') return envoyerJSON(res, 200, { connectes: acces.connectes() });
    // le chef seulement (le portier l'a déjà vérifié pour l'admin ; on le redit ici)
    if (!q || q.role !== 'chef') return envoyerJSON(res, 403, { erreur: 'Réservé au chef.' });
    if (!post && sous === '/comptes') return envoyerJSON(res, 200, { comptes: acces.listeComptes(), roles: acces.ROLES, nomsRoles: acces.NOMS_ROLES, cePC: q.local, inconnus: acces.lesInconnus() });
    if (post && sous === '/compte') return corps(function (d) { envoyerJSON(res, 200, acces.poserCompte(d, q.nom)); });
    if (post && sous === '/cle') return corps(function (d) { envoyerJSON(res, 200, acces.nouvelleCle(d, q.nom)); });
    if (post && sous === '/cle/retirer') return corps(function (d) { envoyerJSON(res, 200, acces.retirerCle(d.nom)); });
    if (!post && sous === '/google') return envoyerJSON(res, 200, Object.assign(google.etat(), { ici: google.adresseRetour(req), ports: lesPorts(), portePrivee: acces.PORTE_PRIVEE }));
    if (post && sous === '/google') return corps(function (d) { envoyerJSON(res, 200, google.poser(d)); });
    if (!post && sous === '/partage') return acces.partageEtat(ports, rappel);
    if (!post && sous === '/lien/etat') return envoyerJSON(res, 200, acces.etatLien());
    if (post && sous === '/lien/nouveau') return corps(function (d) { envoyerJSON(res, 200, acces.nouveauLien(d, q.nom)); });
    if (post && sous === '/lien/couper') return corps(function () { envoyerJSON(res, 200, acces.couperLien()); });
    // les deux portes : /partage/ouvrir/privee, /partage/fermer/publique (sans porte : la publique, comme avant)
    var mp = /^\/partage\/(ouvrir|fermer)(?:\/(privee|publique))?$/.exec(sous);
    if (post && mp) return acces[mp[1] === 'ouvrir' ? 'ouvrirPorte' : 'fermerPorte'](ports, mp[2] || 'publique', rappel);
    res.writeHead(404); res.end();
}

function lesPorts() {
    var a = serveurPrive.address();
    return { publique: panneau.C.port || PORT, privee: a ? a.port : PORT_PRIVE };
}
// les deux portes, un seul Studio : chacune dit au portier par où la requête est arrivée
var serveur = http.createServer(accueillir('publique'));
var serveurPrive = http.createServer(accueillir('privee'));
function accueillir(porte) { return function (req, res) { req.porte = porte; recevoir(req, res); }; }
function recevoir(req, res) {
    var url = new URL(req.url, 'http://localhost'), chemin;
    try { chemin = decodeURIComponent(url.pathname); } catch (e) { res.writeHead(400); return res.end(); }
    // un nom d'adresse piégé (« DNS rebinding ») : refusé, quel que soit le mode (studio/reseau.js)
    if (!reseau.hoteAccepte(req)) { res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Adresse refusée.'); }
    var q = acces.qui(req);
    if (reseau.actif && !q) {
        // STUDIO_RESEAU.bat : un appareil de la maison qui a tapé le code du Studio entre en chef (comme avant les comptes)
        q = reseau.appareil(req);
        // sans compte, ou sur la page du code : le code du Studio, comme avant (/code)
        if (!q && !acces.estCePC(req) && (chemin === '/code' || !acces.comptesActifs().length) && !reseau.garde(req, res, chemin)) return;
    }
    if (chemin === '/api/reseau') return envoyerJSON(res, 200, { reseau: reseau.actif });
    var refus = acces.autoriser(req, chemin, q);
    if (refus) return refuser(req, res, chemin, url, refus);
    acces.avec(q, function () { traiter(req, res, url, chemin, q); });
}
function traiter(req, res, url, chemin, q) {
    try {
        if (chemin.indexOf('/api/acces/') === 0) return routeAcces(req, res, chemin.slice(10), q);
        if (chemin === '/') return servirFichier(res, PAGES, 'accueil.html');
        if (chemin === '/cinematiques') return servirFichier(res, PAGES, 'cinematiques.html');
        if (chemin === '/ressources') return servirFichier(res, PAGES, 'ressources.html');
        if (chemin === '/planche') return servirFichier(res, PAGES, 'planche.html');
        if (chemin === '/rythmes') return servirFichier(res, PAGES, 'rythmes.html');
        if (chemin.indexOf('/pages/') === 0) return servirFichier(res, PAGES, chemin.slice(7));
        // ── le panneau des plugins (studio/panneau.js) ──
        if (chemin === '/plugins') return servirFichier(res, PAGES, 'plugins.html');
        if (chemin === '/essai/js/plugins.js') {
            var corpsEssai = Buffer.from(panneau.pluginsDeLEssai());
            res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Content-Length': corpsEssai.length, 'Cache-Control': 'no-store' });
            return res.end(corpsEssai);
        }
        if (chemin.indexOf('/essai/') === 0) return servirFichier(res, RACINE, chemin.slice(7));
        if (chemin.indexOf('/api/panneau') === 0) return routePanneau(req, res, chemin.slice(12), url);
        var outil = /^\/api\/([a-z]+)(\/.*)?$/.exec(chemin);
        if (outil && OUTILS[outil[1]]) return routeOutil(OUTILS[outil[1]], req, res, outil[2] || '', url);
        if (/^\/[a-z]+$/.test(chemin) && fs.existsSync(path.join(PAGES, chemin.slice(1) + '.html'))) return servirFichier(res, PAGES, chemin.slice(1) + '.html');

        if (chemin.indexOf('/jeu/') === 0) return servirFichier(res, RACINE, chemin.slice(5));
        if (chemin.indexOf('/bibliotheque/') === 0) return servirFichier(res, BIBLIO, chemin.slice(14));

        if (chemin === '/api/ressources') return envoyerJSON(res, 200, ressources(url.searchParams.get('rafraichir') === '1'));
        if (chemin === '/api/copier' && req.method === 'POST') {
            return lireCorps(req, function (err, demande) {
                if (err) return envoyerJSON(res, 400, { erreur: 'Demande illisible.' });
                try { envoyerJSON(res, 200, copier(demande)); }
                catch (e) { envoyerJSON(res, 400, { erreur: e.message }); }
            });
        }

        if (chemin === '/api/planche' && req.method === 'POST') {
            return lireCorps(req, function (err, demande) {
                if (err) return envoyerJSON(res, 400, { erreur: 'Demande illisible.' });
                editeurOuvert(function (ouvert) {
                    if (ouvert) return envoyerJSON(res, 409, { erreur: 'RPG Maker est ouvert : ferme-le d\'abord, puis enregistre à nouveau.' });
                    try { envoyerJSON(res, 200, ecrirePlanche(demande)); }
                    catch (e) { envoyerJSON(res, typeof e.code === 'number' ? e.code : 500, { erreur: e.message, propose: e.propose || null }); }
                });
            });
        }

        if (chemin === '/api/rythmes') {
            var heros = lireJSON(path.join(DATA, 'Actors.json')).filter(function (a) { return a && a.name; }).slice(0, 4).map(function (a) { return a.name; });
            return envoyerJSON(res, 200, { partitions: partitions(), musiques: nomsDe('audio/bgm', ['.ogg', '.m4a']), heros: heros });
        }
        if (chemin === '/api/rythme' && req.method === 'POST') {
            return lireCorps(req, function (err, demande) {
                if (err) return envoyerJSON(res, 400, { erreur: 'Demande illisible.' });
                try { envoyerJSON(res, 200, ecrirePartition(demande)); }
                catch (e) { envoyerJSON(res, typeof e.code === 'number' ? e.code : 500, { erreur: e.message }); }
            });
        }
        if (chemin === '/api/rythme') {
            try { return envoyerJSON(res, 200, lirePartition(url.searchParams.get('nom'))); }
            catch (e) { return envoyerJSON(res, typeof e.code === 'number' ? e.code : 500, { erreur: e.message }); }
        }
        if (chemin === '/api/projet') return envoyerJSON(res, 200, projet());
        if (chemin === '/api/carte') {
            var c = carte(Number(url.searchParams.get('id')));
            return c ? envoyerJSON(res, 200, c) : envoyerJSON(res, 404, { erreur: 'Carte introuvable.' });
        }
        if (chemin === '/api/scene') {
            var f = path.join(SCENES, Number(url.searchParams.get('id')) + '.json');
            return fs.existsSync(f) ? envoyerJSON(res, 200, lireJSON(f)) : envoyerJSON(res, 404, { erreur: 'Scène introuvable.' });
        }
        if (chemin === '/api/editeur') return editeurOuvert(function (o) { envoyerJSON(res, 200, { ouvert: o }); });
        if (chemin === '/api/enregistrer' && req.method === 'POST') {
            return lireCorps(req, function (err, demande) {
                if (err) return envoyerJSON(res, 400, { erreur: 'Demande illisible.' });
                editeurOuvert(function (ouvert) {
                    if (ouvert) return envoyerJSON(res, 409, { erreur: 'RPG Maker est ouvert : ferme-le d\'abord. Sinon, en enregistrant le projet, il écraserait la scène.' });
                    try { envoyerJSON(res, 200, enregistrer(demande)); }
                    catch (e) { envoyerJSON(res, 400, { erreur: e.message }); }
                });
            });
        }
        res.writeHead(404); res.end();
    } catch (e) {
        envoyerJSON(res, 500, { erreur: e.message });
    }
}

if (require.main === module) {
serveur.on('error', function (e) {
    if (e.code === 'EADDRINUSE') {
        if (reseau.actif) console.log('Un Studio tourne déjà, sans le réseau : ferme sa fenêtre, puis relance STUDIO_RESEAU.bat.');
        else console.log('Le Studio tourne déjà : ouvre http://localhost:' + PORT + '/');
        process.exit(0);
    }
    throw e;
});
reseau.actif = process.env.STUDIO_RESEAU === '1';
if (reseau.actif && process.argv.indexOf('nouveau') >= 0) reseau.nouveauCode();
serveurPrive.on('error', function (e) { console.log('(La porte privée ' + PORT_PRIVE + ' ne s\'ouvre pas : ' + e.code + '. Le Studio marche, sans elle.)'); });
serveur.listen(PORT, reseau.actif ? '0.0.0.0' : '127.0.0.1', function () {
    panneau.configurer({ port: serveur.address().port });
    serveurPrive.listen(PORT_PRIVE, '127.0.0.1');   // jamais le réseau : seul tailscaled (Tailscale Serve) y relaie
    console.log('Studio prêt : http://localhost:' + PORT + '/');
    if (reseau.actif) {
        var ips = reseau.adresses();
        console.log('');
        console.log('  ── Sur le réseau de la maison (téléphone, autre PC, même Wi-Fi) ──');
        if (!ips.length) console.log('  Aucun réseau trouvé : ton PC est-il connecté au Wi-Fi ou au câble ?');
        ips.forEach(function (ip) { console.log('     http://' + ip + ':' + PORT + '/'); });
        console.log('');
        console.log('     CODE :  ' + reseau.lire().code);
        console.log('');
        console.log('  Le code se tape une fois par appareil (il reste entré 30 jours).');
        console.log('  Un autre code : ferme cette fenêtre et lance  STUDIO_RESEAU.bat nouveau');
        console.log('  Windows peut demander d\'autoriser Node.js : coche « Réseaux privés ».');
    }
    console.log('');
    console.log('Laisse cette fenêtre ouverte tant que tu utilises le Studio.');
});
}

module.exports = { serveur: serveur, serveurPrive: serveurPrive, panneau: panneau, acces: acces, enregistrer: enregistrer, ecrireCE: ecrireCE, projet: projet, carte: carte, ressources: ressources, copier: copier, categorieProposee: categorieProposee, ecrirePlanche: ecrirePlanche, ecrirePartition: ecrirePartition, partitions: partitions };
