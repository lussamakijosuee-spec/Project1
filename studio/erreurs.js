// ============================================================================
//  LES ERREURS DU JEU — studio/erreurs.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Quand le
//  jeu plante, MV ne dit qu'une phrase en anglais. Ici :
//   ■ mouchard.txt (le jeu le remplit : LeMouchard v1.3 note chaque plantage,
//     sa pile, l'événement qui tournait ; et les gels) ;
//   ■ une erreur collée (l'écran d'erreur, la console de F8, un message d'ami) ;
//  et pour chacune : ce qu'elle veut dire en français, d'où elle vient (le
//  plugin, la ligne, le code autour), ce qui la cause le plus souvent ici — en
//  cherchant pour de vrai dans le projet : la fonction qui n'existe que dans un
//  plugin éteint, le fichier qui manque ou n'a pas les mêmes majuscules, la
//  formule de la base, le piège de MV déjà rencontré —, et où corriger.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.join(__dirname, '..'), sauvegardes: null };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }

// ── les plugins (lus à chaque analyse : JOKO peut les changer entre deux) ──
function plugins() {
    var t = lireTexte(F('js', 'plugins.js'));
    var l = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1));
    var par = {};
    l.forEach(function (p, i) { if (p && p.name && !par[p.name]) par[p.name] = { nom: p.name, actif: !!p.status, ordre: i + 1 }; });
    return { liste: l, par: par };
}
var cacheSources = null;
function sources() {
    // tous les fichiers .js du moteur et des plugins, allumés ou non (une fonction peut n'exister que dans un éteint)
    var dir = F('js', 'plugins'), l = [];
    var cle = fs.existsSync(dir) ? fs.readdirSync(dir).length + ':' + fs.statSync(dir).mtimeMs : '0';
    if (cacheSources && cacheSources.cle === cle) return cacheSources.l;
    ['rpg_core', 'rpg_managers', 'rpg_objects', 'rpg_scenes', 'rpg_sprites', 'rpg_windows'].forEach(function (n) {
        var f = F('js', n + '.js'); if (fs.existsSync(f)) l.push({ nom: n, moteur: true, texte: lireTexte(f) });
    });
    if (fs.existsSync(dir)) fs.readdirSync(dir).filter(function (x) { return /\.js$/.test(x); }).forEach(function (x) {
        l.push({ nom: x.slice(0, -3), moteur: false, texte: lireTexte(path.join(dir, x)) });
    });
    cacheSources = { cle: cle, l: l };
    return l;
}
function echapperRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
/** Qui définit ce nom : « Fusion.aura = function », « aura: function », « function aura( », « var Fusion = ». */
function quiDefinit(nom, global) {
    var n = echapperRe(nom);
    var res = global
        ? [new RegExp('(?:^|[^\\w$.])(?:var|let|const|function|class)\\s+' + n + '\\b'), new RegExp('window\\.' + n + '\\s*='), new RegExp('(?:^|[^\\w$.])' + n + '\\s*=\\s*(?!=)', 'm')]
        : nom.indexOf('.') > 0 ? [new RegExp('(?:^|[^\\w$.])' + n + '\\s*=\\s*(?!=)', 'm')]
        : [new RegExp('\\.' + n + '\\s*=\\s*(?!=)'), new RegExp('[{,]\\s*' + n + '\\s*:\\s*function'), new RegExp('[{,]\\s*["\']?' + n + '["\']?\\s*:'), new RegExp('function\\s+' + n + '\\s*\\(')];
    var P = plugins().par;
    return sources().filter(function (s) { return res.some(function (r) { return r.test(s.texte); }); }).map(function (s) {
        var p = P[s.nom];
        return { nom: s.nom, moteur: s.moteur, inscrit: !!p, actif: s.moteur || !!(p && p.actif), ordre: p ? p.ordre : 0 };
    });
}

// ── un fichier : existe ? avec d'autres majuscules ? ─────────────────────────
var EXT = { img: ['.png'], audio: ['.ogg', '.m4a'], data: ['.json'], js: ['.js'], fonts: ['.ttf', '.otf', '.woff'], movies: ['.webm', '.mp4'] };
function chercherFichier(rel) {
    rel = rel.replace(/\\/g, '/').replace(/^\/+/, '').replace(/[?#].*$/, '');
    try { rel = decodeURIComponent(rel); } catch (e) { }
    var parties = rel.split('/'), dir = C.racine, vrai = [], casse = false;
    for (var i = 0; i < parties.length; i++) {
        var p = parties[i];
        if (!fs.existsSync(dir)) return { existe: false, rel: rel };
        var noms = fs.readdirSync(dir), exact = noms.indexOf(p) >= 0;
        var trouve = exact ? p : noms.find(function (x) { return x.toLowerCase() === p.toLowerCase(); });
        if (!trouve) {
            var proches = i === parties.length - 1 ? noms.filter(function (x) { return x.toLowerCase().indexOf(p.replace(/\.\w+$/, '').toLowerCase().slice(0, 5)) >= 0; }).slice(0, 6) : [];
            return { existe: false, rel: rel, dossier: vrai.join('/'), proches: proches };
        }
        if (!exact) casse = true;
        vrai.push(trouve); dir = path.join(dir, trouve);
    }
    return { existe: true, rel: rel, vrai: vrai.join('/'), casse: casse };
}

// ── la pile : chaque ligne, son fichier, sa ligne, le code autour ────────────
function lirePile(lignes) {
    return lignes.map(function (l) {
        l = String(l).trim().replace(/^(?:↳\s*)?(?:at\s+)?/, '');
        try { l = decodeURIComponent(l); } catch (e) { }
        l = l.replace(/[a-z-]+:\/\/[^\/\s)]*\/[^()\s]*?(js\/)/g, '$1').replace(/\?[^:)\s]*(?=:\d)/g, '');
        var evalDe = /eval at ([\w$.]+)/.exec(l);
        var m = /(js\/(?:plugins\/)?[^():]+?\.js):(\d+)(?::(\d+))?/.exec(l);
        var f = { texte: l, fonction: (/^([\w$.<> ]+?)\s*\(/.exec(l) || [])[1] || '' };
        if (evalDe) f.evalDe = evalDe[1];
        if (m && !evalDe) {
            f.fichier = m[1]; f.ligne = +m[2]; f.colonne = m[3] ? +m[3] : 0;
            var pm = /^js\/plugins\/(.+)\.js$/.exec(m[1]);
            f.plugin = pm ? pm[1] : null; f.moteur = !pm;
        }
        return f;
    }).filter(function (f) { return f.texte; });
}
/** Le coupable, comme le mouchard : le haut de la pile ; le moteur est sauté (un plugin l'a appelé), LeMouchard aussi
 *  (il enveloppe) ; du code sans fichier (un script, une formule, eval) n'est la faute d'aucun plugin. */
function coupable(pile) {
    for (var i = 0; i < pile.length; i++) {
        var f = pile[i];
        if (f.evalDe || /^eval\b/.test(f.texte)) return null;
        if (!f.fichier) { if (/<anonymous>\)?$|\(native\)$/.test(f.texte) && !/:\d+:\d+/.test(f.texte)) continue; return null; }
        if (f.moteur || f.plugin === 'LeMouchard') continue;
        return f;
    }
    return null;
}
function extrait(fichier, ligne) {
    var f = F(fichier);
    if (!fs.existsSync(f)) return null;
    var l = lireTexte(f).split(/\r?\n/), a = Math.max(1, ligne - 3), b = Math.min(l.length, ligne + 3), out = [];
    for (var i = a; i <= b; i++) out.push({ n: i, texte: l[i - 1].length > 220 ? l[i - 1].slice(0, 220) + '…' : l[i - 1], ici: i === ligne });
    return out;
}

// ── ce que dit le message ───────────────────────────────────────────────────
var MESSAGES = [
    { re: /Cannot read propert(?:y|ies) (?:'([^']+)' )?of (undefined|null)(?: \(reading '([^']+)'\))?/i, f: function (m) {
        var prop = m[1] || m[3] || '?', quoi = m[2];
        return { prop: prop, vide: quoi, titre: 'Le jeu a voulu lire « ' + prop + ' » sur quelque chose qui n\'existe pas (' + quoi + ').',
            sens: 'Une chose que le code croyait là n\'y est pas : une entrée de la base vide ou supprimée, un événement retiré de la carte, une image pas encore chargée, une fenêtre pas créée, un plugin qui n\'a pas préparé ce qu\'un autre attend.' };
    } },
    { re: /Cannot set propert(?:y|ies) (?:'([^']+)' )?of (undefined|null)(?: \(setting '([^']+)'\))?/i, f: function (m) {
        var prop = m[1] || m[3] || '?';
        return { prop: prop, vide: m[2], titre: 'Le jeu a voulu écrire « ' + prop + ' » sur quelque chose qui n\'existe pas (' + m[2] + ').', sens: 'Comme une lecture ratée : la chose visée n\'existe pas (encore).' };
    } },
    { re: /([\w$.\[\]'"]+) is not a function/, f: function (m) {
        var nom = m[1].replace(/\[["']?([\w$]+)["']?\]/g, '.$1'), dernier = nom.split('.').pop();
        return { fonction: dernier, appel: nom, titre: '« ' + nom + ' » n\'est pas une fonction.', sens: 'Le code appelle une fonction qui n\'existe pas (ou plus) : elle vient souvent d\'un plugin éteint, d\'un plugin chargé trop tard dans la liste, ou d\'une faute de frappe dans un script.' };
    } },
    { re: /([\w$]+) is not defined/, f: function (m) {
        return { global: m[1], titre: '« ' + m[1] + ' » n\'existe pas.', sens: 'Un nom que personne n\'a créé : le plugin qui le crée est éteint, mal placé, ou c\'est une faute de frappe (dans un script d\'événement, une formule, une note).' };
    } },
    { re: /Failed to load:?\s*(\S+)/i, f: function (m) {
        return { fichierManquant: m[1], titre: 'Le jeu n\'a pas trouvé le fichier « ' + m[1] + ' ».', sens: 'Une image, un son ou un plugin est demandé mais ne se charge pas : il manque, son nom est mal écrit, ou ses majuscules diffèrent (sur PC ça passe, en ligne non).' };
    } },
    { re: /Maximum call stack size exceeded/i, f: function () {
        return { boucle: true, titre: 'Le jeu tourne en rond (une fonction s\'appelle sans fin).', sens: 'Souvent un plugin inscrit deux fois dans la liste (il s\'enveloppe lui-même), deux plugins qui s\'appellent l\'un l\'autre, ou un événement commun qui s\'appelle lui-même.' };
    } },
    { re: /Unexpected end of JSON input|JSON\.parse|Unexpected token .* in JSON/i, f: function () {
        return { json: true, titre: 'Un fichier de données est abîmé (JSON illisible).', sens: 'Un fichier de data/ (ou une sauvegarde) coupé ou mal écrit : souvent un enregistrement interrompu. Les copies de secours du Studio et git (🕘 Versions) le rendent.' };
    } },
    { re: /SyntaxError|Unexpected token|Unexpected identifier|missing \) after|Unexpected end of input|Invalid or unexpected token/i, f: function () {
        return { syntaxe: true, titre: 'Un morceau de code est mal écrit (erreur de syntaxe).', sens: 'Une formule de dégâts, un script d\'événement, une condition ou un plugin contient une faute (parenthèse en trop ou en moins, virgule, guillemet).' };
    } },
    { re: /out of memory|Allocation failed|Array buffer allocation/i, f: function () {
        return { memoire: true, titre: 'Le jeu n\'a plus de mémoire.', sens: 'Trop d\'images chargées à la fois (très grandes images, beaucoup d\'animations), ou quelque chose qui grossit sans fin.' };
    } }
];

// ── les pièges déjà rencontrés ici (CLAUDE.md, « Pièges de MV ») ─────────────
var PIEGES = [
    { si: function (a) { return a.prop === 'height' && a.plugins.indexOf('MOG_EventText') >= 0; }, texte: 'MOG_EventText : un PNJ à texte hors de l\'écran (endormi par Allegement, image pas chargée). Corrigé le 2026-11-03 dans la copie [JOKO] du plugin : si ça revient, le fichier a peut-être été remplacé par l\'original.' },
    { si: function (a) { return a.prop === 'scope'; }, texte: 'Une action vidée : une fenêtre cachée mais encore active a reçu un clic droit (le piège des runes « Garder / Piège », corrigé le 2026-11-03). Jamais deux fenêtres de saisie actives à la fois.' },
    { si: function (a) { return /^screen[XY]$/.test(a.prop) || (a.plugins.indexOf('GALV_TimedMessagePopups') >= 0 && /^(x|y|_character|character|event|_event)$/.test(a.prop || '')); }, texte: 'GALV_TimedMessagePopups : une bulle <c:…> lancée sans événement, ou sur un événement absent de la carte (corrigé dans la copie [JOKO]).' },
    { si: function (a) { return a.fonction === 'clone'; }, texte: 'Un tableau créé hors du jeu (une autre page, une iframe) n\'a pas Array.prototype.clone de MV : passer par le JSON du jeu.' },
    { si: function (a) { return a.prop === 'list' || a.prop === 'pages'; }, texte: 'Un événement ou un événement commun qui n\'existe plus (supprimé, ou appelé par un numéro vide). Supprimer une carte supprime aussi ses cartes filles.' },
    { si: function (a) { return /^(name|iconIndex|damage|scope|meta|note|stypeId|traits|effects|params)$/.test(a.prop) && a.vide; }, texte: 'Une entrée de la base vide ou hors de la liste : un numéro qui ne pointe sur rien (une compétence, un objet, un ennemi supprimé ou jamais rempli). 🩺 Le médecin du jeu liste ces références.' },
    { si: function (a) { return /^(bitmap|width|height|_bitmap|frame)$/.test(a.prop); }, texte: 'Une image pas encore chargée, ou un sprite qui n\'existe pas : le code la lit avant qu\'elle soit prête.' },
    { si: function (a) { return /^(x|y|_x|_y|screenX|screenY|direction)$/.test(a.prop); }, texte: 'Un personnage introuvable : un événement retiré de la carte, ou un numéro d\'événement (« Cet événement », « Joueur ») qui ne vaut rien ici.' },
    { si: function (a) { return a.boucle && a.doublons.length; }, texte: 'Inscrit deux fois dans la liste des plugins : ' + '%doublons%' + '. Un plugin inscrit deux fois s\'enveloppe lui-même et tourne sans fin.' }
];

// ── les erreurs que Yanfly attrape (le jeu continue sans rien dire) ─────────
var TITRES_YEP = {
    'SCRIPT CALL ERROR': 'un script d\'événement (commande « Script »)',
    'CONDITIONAL BRANCH SCRIPT ERROR': 'une condition « Script » (commande « Condition »)',
    'CONTROL VARIABLE SCRIPT ERROR': 'une variable réglée par script (commande « Variable »)',
    'MOVE ROUTE SCRIPT ERROR': 'un script dans un déplacement (« Définir un déplacement » → Script)',
    'PASSIVE STATE CUSTOM CONDITION ERROR': 'la condition <Custom Passive Condition> d\'un état passif (sa note)',
    'DAMAGE FORMULA ERROR': 'une formule de dégâts',
    'CUSTOM PARAMETER FORMULA ERROR': 'une formule de statistique (note <Custom … Formula>)',
    'ACTION SEQUENCE IF CONDITION ERROR': 'un « if » d\'une séquence d\'action (note d\'une compétence)',
    'SKILL CUSTOM REQUIRE EVAL ERROR': 'la note <Custom Requirement> d\'une compétence',
    'SKILL CUSTOM SHOW EVAL ERROR': 'la note <Custom Show Eval> d\'une compétence',
    'A.I. TURN COUNT ERROR': 'une condition de l\'IA d\'un ennemi (sa note <AI Priority>)'
};
function decrireYep(titre) {
    if (!titre) return '';
    if (TITRES_YEP[titre]) return TITRES_YEP[titre];
    return 'du code écrit dans une note ou un réglage, lu par un plugin de Yanfly (« ' + titre + ' »)';
}
var DONNEES = [['Actors', 'Héros'], ['Classes', 'Classe'], ['Skills', 'Compétence'], ['Items', 'Objet'], ['Weapons', 'Arme'], ['Armors', 'Armure'], ['Enemies', 'Ennemi'], ['States', 'État']];
/** Où vit ce code : une note, une formule, une commande d'événement (cartes, événements communs, troupes). */
function ouEstLeCode(code) {
    var lignes = String(code || '').split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return l.length >= 6; });
    if (!lignes.length) return [];
    var aiguille = lignes.sort(function (x, y) { return y.length - x.length; })[0].slice(0, 120);
    var cherche = JSON.stringify(aiguille).slice(1, -1), res = [];
    function dans(o) { return JSON.stringify(o).indexOf(cherche) >= 0; }
    function lire(n) { var f = F('data', n + '.json'); if (!fs.existsSync(f)) return null; var t = lireTexte(f); return t.indexOf(cherche) >= 0 ? JSON.parse(t) : null; }
    var medecin = require('./medecin.js');
    DONNEES.forEach(function (d) {
        var l = lire(d[0]); if (!l) return;
        l.forEach(function (e) { if (e && dans(e)) { var lieu = d[1] + ' ' + e.id + ' « ' + e.name + ' »'; res.push({ lieu: lieu + (e.note && e.note.indexOf(aiguille) >= 0 ? ' (sa note)' : e.damage && dans(e.damage) ? ' (sa formule)' : ''), ou: medecin.ouCorriger(lieu) }); } });
    });
    function liste(l, base, ouBase) {
        (l || []).forEach(function (c, i) { if (c && (c.code === 355 || c.code === 655 || c.code === 111 || c.code === 122 || c.code === 205 || c.code === 356) && dans(c.parameters)) res.push({ lieu: base + ' · ligne ' + (i + 1), ou: ouBase + ', ligne ' + (i + 1) }); });
    }
    var ce = lire('CommonEvents');
    if (ce) ce.forEach(function (e) { if (e && dans(e)) liste(e.list, 'Événement commun ' + e.id + ' « ' + e.name + ' »', 'Base de données (F9) → Événements communs → n° ' + e.id); });
    var tr = lire('Troops');
    if (tr) tr.forEach(function (t) { if (t && dans(t)) t.pages.forEach(function (p, k) { liste(p.list, 'Troupe ' + t.id + ' « ' + t.name + ' » page ' + (k + 1), 'Base de données (F9) → Troupes → n° ' + t.id + ' → page ' + (k + 1)); }); });
    var infos = null;
    try { infos = JSON.parse(lireTexte(F('data', 'MapInfos.json'))); } catch (e) { infos = []; }
    fs.readdirSync(F('data')).filter(function (n) { return /^Map\d+\.json$/.test(n); }).forEach(function (n) {
        if (res.length >= 8) return;
        var t = lireTexte(F('data', n)); if (t.indexOf(cherche) < 0) return;
        var id = +n.slice(3, -5), carte = JSON.parse(t), nom = infos[id] ? infos[id].name : '';
        (carte.events || []).forEach(function (ev) {
            if (ev && dans(ev)) ev.pages.forEach(function (p, k) { liste(p.list, 'Carte ' + id + ' « ' + nom + ' » év.' + ev.id + ' « ' + ev.name + ' » p' + (k + 1), 'Carte ' + id + ' « ' + nom + ' » (liste des cartes, à gauche) → événement ' + ev.id + ' « ' + ev.name + ' » (double-clic) → page ' + (k + 1)); });
        });
    });
    return res.slice(0, 8);
}

/** Analyse un texte d'erreur (le message et, s'il y en a, la pile). */
function analyser(texte, autour) {
    texte = String(texte || '').replace(/\r/g, '');
    if (!texte.trim()) throw erreur('Colle d\'abord le texte de l\'erreur.');
    var lignes = texte.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    var lignesPile = lignes.filter(function (l) { return /^(?:↳\s*)?at\s|^↳|\.js:\d+/.test(l) && !/^[\w]*Error\b/.test(l); });
    var message = lignes.filter(function (l) { return lignesPile.indexOf(l) < 0; }).join(' ');
    // « — LaSagesse.js, ligne 147 » : ce que l'écran d'erreur du mouchard ajoute
    var ecran = /— ([^—]+?)\.js, ligne (\d+)/.exec(message);
    if (ecran) lignesPile.push('js/plugins/' + ecran[1] + '.js:' + ecran[2]);
    var ecranEv = /— ((?:carte \d+|événement commun \d+|troupe \d+).*ligne \d+ · .+)$/.exec(message);
    if (ecranEv && !(autour && autour.evenement)) autour = Object.assign({}, autour, { evenement: ecranEv[1].trim() });
    var a = { message: message, titre: 'Erreur', sens: '', pile: lirePile(lignesPile), causes: [], plugins: [], doublons: [] };
    MESSAGES.some(function (M) { var m = M.re.exec(message); if (m) { Object.assign(a, M.f(m)); return true; } return false; });
    if (a.titre === 'Erreur') { a.titre = message.slice(0, 200); a.sens = 'Une erreur que le Studio ne connaît pas : la pile ci-dessous dit d\'où elle vient.'; }
    var P = plugins();
    a.pile.forEach(function (f) {
        if (f.plugin) { var p = P.par[f.plugin]; f.inscrit = !!p; f.actif = !!(p && p.actif); f.ordre = p ? p.ordre : 0; if (a.plugins.indexOf(f.plugin) < 0) a.plugins.push(f.plugin); }
        if (f.fichier) f.extrait = extrait(f.fichier, f.ligne);
    });
    var vus = {};
    P.liste.forEach(function (p) { if (p && p.name && p.status) { if (vus[p.name]) a.doublons.push(p.name); vus[p.name] = 1; } });
    // le suspect : la première ligne de la pile qui est dans un plugin
    a.suspect = coupable(a.pile);
    var c = a.causes;

    // une erreur silencieuse : Yanfly l'a attrapée, le jeu a continué
    if (autour && autour.silencieuse) {
        a.silencieuse = true;
        a.code = autour.code || '';
        c.push({ sur: 'fort', titre: 'Le jeu n\'a pas planté : l\'erreur a été attrapée', texte: 'Elle vient de ' + decrireYep(autour.titre) + '. Yanfly l\'attrape, l\'écrit dans la console (F8) et le jeu continue : ce que ce code devait faire ne se fait pas, sans rien dire.' });
        var places = autour.code ? ouEstLeCode(autour.code) : [];
        a.placesDuCode = places;
        if (places.length) c.push({ sur: 'fort', titre: 'Le code qui rate est ici', texte: places.map(function (p) { return p.lieu; }).join(' ; ') });
        if (!a.ouCorriger && places[0]) a.ouCorriger = places[0].ou;
    }
    // une formule ou un script de la base
    var ev = a.pile.find(function (f) { return f.evalDe; });
    if (ev && !a.silencieuse) {
        var quoi = /evalDamageFormula/.test(ev.evalDe) ? 'la formule de dégâts de la compétence ou de l\'objet utilisé (Base de données → Compétences / Objets → « Formule »)'
            : /command355|command655/.test(ev.evalDe) ? 'un script d\'événement (commande « Script »)'
            : /command111/.test(ev.evalDe) ? 'une condition « Script » (commande « Condition »)'
            : /command122/.test(ev.evalDe) ? 'une variable réglée par script (commande « Variable » → Script)'
            : 'un morceau de code écrit dans la base ou une note (évalué par ' + ev.evalDe + ')';
        c.push({ sur: 'fort', titre: 'L\'erreur est dans du code écrit dans RPG Maker', texte: 'Elle vient de ' + quoi + '. Le plugin de la pile ne fait que l\'exécuter.' + (autour && autour.action ? ' Pendant : ' + autour.action + '.' : '') });
    }
    // une fonction ou un nom qui n'existe que dans un plugin éteint, ou nulle part
    var nom = a.fonction || a.global;
    if (nom && nom.length > 1) {
        var def = null, tete = a.appel && a.appel.split('.').slice(-2, -1)[0];
        if (tete && /^[A-Z$][\w$]*$/.test(tete)) {   // « Fusion.aura » : d'abord qui définit Fusion.aura (ou aura: dans le fichier qui crée Fusion)
            var precis = quiDefinit(tete + '.' + nom, false).concat(sources().filter(function (s) {
                return new RegExp('(?:var|window\\.)\\s*' + echapperRe(tete) + '\\b').test(s.texte) && new RegExp('[{,]\\s*' + echapperRe(nom) + '\\s*:').test(s.texte);
            }).map(function (s) { var p = plugins().par[s.nom]; return { nom: s.nom, moteur: s.moteur, inscrit: !!p, actif: s.moteur || !!(p && p.actif), ordre: p ? p.ordre : 0 }; }));
            var vusP = {}; precis = precis.filter(function (d) { if (vusP[d.nom]) return false; vusP[d.nom] = 1; return true; });
            if (precis.length) def = precis;
        }
        def = def || quiDefinit(nom, !!a.global);
        a.definitions = def;
        var actifs = def.filter(function (d) { return d.actif; }), eteints = def.filter(function (d) { return !d.actif; });
        if (!def.length) c.push({ sur: 'fort', titre: '« ' + nom + ' » n\'est défini nulle part', texte: 'Aucun fichier du moteur ni aucun plugin (allumé ou non) ne crée « ' + nom + ' ». Une faute de frappe dans un script, une formule ou une note, ou un plugin qui manque au projet.' });
        else if (!actifs.length) c.push({ sur: 'fort', titre: '« ' + nom + ' » n\'existe que dans un plugin éteint', texte: 'Il est créé par ' + eteints.map(function (d) { return d.nom + (d.inscrit ? ' (éteint, n° ' + d.ordre + ')' : ' (pas inscrit dans la liste)'); }).join(', ') + '. Allume-le (🧩 Plugins), ou retire ce qui l\'appelle.' });
        else {
            var appelant = a.suspect && P.par[a.suspect.plugin];
            var apres = appelant ? actifs.filter(function (d) { return !d.moteur && d.ordre > appelant.ordre; }) : [];
            if (apres.length && apres.length === actifs.filter(function (d) { return !d.moteur; }).length && !actifs.some(function (d) { return d.moteur; }))
                c.push({ sur: 'moyen', titre: 'Peut-être l\'ordre des plugins', texte: '« ' + nom + ' » est créé par ' + apres.map(function (d) { return d.nom + ' (n° ' + d.ordre + ')'; }).join(', ') + ', placé après ' + a.suspect.plugin + ' (n° ' + appelant.ordre + ') qui l\'appelle. Si l\'appel a lieu au chargement, il faut le placer avant.' });
            else c.push({ sur: 'faible', titre: '« ' + nom + ' » existe bien', texte: 'Créé par ' + actifs.map(function (d) { return d.nom + (d.moteur ? ' (le moteur)' : ' (n° ' + d.ordre + ')'); }).join(', ') + '. C\'est donc l\'objet devant le point qui n\'est pas celui qu\'on croit' + (a.appel && a.appel.indexOf('.') > 0 ? ' (« ' + a.appel.split('.').slice(0, -1).join('.') + ' »)' : '') + ' : il n\'est pas encore créé, ou un autre plugin l\'a remplacé.' });
        }
    }
    // un fichier
    if (a.fichierManquant) {
        var r = chercherFichier(a.fichierManquant);
        a.fichier = r;
        if (r.existe && r.casse) c.push({ sur: 'fort', titre: 'Les majuscules ne sont pas les mêmes', texte: 'Le fichier existe sous le nom « ' + r.vrai + ' ». Sur PC, Windows ne fait pas la différence ; en ligne, si. Écris le nom comme le fichier (ou renomme le fichier).' });
        else if (r.existe) c.push({ sur: 'moyen', titre: 'Le fichier est bien là', texte: '« ' + r.vrai + ' » existe : le chargement a échoué (réseau en ligne, fichier ouvert ailleurs, ou un fichier abîmé). Relance ; si ça revient, ré-exporte l\'image ou le son.' });
        else c.push({ sur: 'fort', titre: 'Le fichier n\'existe pas', texte: 'Rien à « ' + r.rel + ' »' + (r.proches && r.proches.length ? '. Des noms proches dans ' + r.dossier + ' : ' + r.proches.join(', ') : '') + '. Remets le fichier, ou change le nom là où il est demandé (🩺 Le médecin du jeu dit où).' });
    }
    // une syntaxe : le plugin de la pile se compile-t-il ?
    if (a.syntaxe && a.suspect && a.suspect.fichier) {
        try { new (require('vm').Script)(lireTexte(F(a.suspect.fichier)), { filename: a.suspect.fichier }); }
        catch (e) { c.push({ sur: 'fort', titre: a.suspect.plugin + ' ne se compile pas', texte: e.message }); }
    }
    // un plugin de la pile éteint ou pas inscrit (une vieille partie, un vieux fichier)
    a.pile.forEach(function (f) {
        if (f.plugin && !f.actif && !c.some(function (x) { return x.plugin === f.plugin; })) c.push({ plugin: f.plugin, sur: 'moyen', titre: f.plugin + ' est ' + (f.inscrit ? 'éteint' : 'absent de la liste des plugins'), texte: 'Il apparaît dans la pile mais ne tourne pas dans le jeu tel qu\'il est maintenant : l\'erreur date peut-être d\'avant un changement, ou le jeu essayé n\'était pas celui-ci.' });
    });
    // les pièges connus
    PIEGES.forEach(function (p) { if (p.si(a) && !(ev && /personnage introuvable/i.test(p.texte))) c.push({ sur: 'connu', titre: 'Déjà rencontré dans ce projet', texte: p.texte.replace('%doublons%', a.doublons.join(', ')) }); });
    if (a.boucle && a.doublons.length && !c.some(function (x) { return /deux fois/.test(x.texte); })) c.push({ sur: 'fort', titre: 'Un plugin inscrit deux fois', texte: a.doublons.join(', ') });
    // où corriger
    a.ouCorriger = ouCorrigerEv(autour && autour.evenement) || (a.placesDuCode && a.placesDuCode[0] && a.placesDuCode[0].ou) || (a.suspect ? 'Le plugin ' + a.suspect.plugin + '.js, ligne ' + a.suspect.ligne + ' (Studio → 🧩 Plugins → ' + a.suspect.plugin + ' ; un plugin [JOKO] ou d\'un auteur : à demander)' : '');
    // ce que CLAUDE.md dit des plugins de la pile
    try { a.claude = require('./panneau.js').extraits(a.plugins.slice(0, 3)).slice(0, 3); } catch (e) { a.claude = []; }
    delete a.doublons;
    return a;
}
/** « carte 29 « Ville » · év. 12 « Mado » · page 1 · ligne 4 · Script (355) » → où cliquer dans RPG Maker. */
function ouCorrigerEv(e) {
    if (!e) return '';
    var m;
    if ((m = /^carte (\d+)(?: « ([^»]*) »)? · év\. (\d+) « ([^»]*) »(?: · page (\d+))? · ligne (\d+) · (.+)$/.exec(e)))
        return 'Carte ' + m[1] + (m[2] ? ' « ' + m[2] + ' »' : '') + ' (liste des cartes, à gauche) → événement ' + m[3] + ' « ' + m[4] + ' » (double-clic)' + (m[5] ? ' → page ' + m[5] : '') + ', ligne ' + m[6] + ' : ' + m[7];
    if ((m = /^événement commun (\d+) « ([^»]*) » · ligne (\d+) · (.+)$/.exec(e)))
        return 'Base de données (F9) → Événements communs → n° ' + m[1] + ' « ' + m[2] + ' », ligne ' + m[3] + ' : ' + m[4];
    if ((m = /^troupe (\d+) « ([^»]*) » · page (\d+) · ligne (\d+) · (.+)$/.exec(e)))
        return 'Base de données (F9) → Troupes → n° ' + m[1] + ' « ' + m[2] + ' » → page ' + m[3] + ' (en bas), ligne ' + m[4] + ' : ' + m[5];
    return '';
}

// ── mouchard.txt ────────────────────────────────────────────────────────────
var GELS = {
    'IMAGE FIGÉE': 'Une image a mis longtemps à venir : le jeu calculait (« logique ») ou dessinait (« dessin »). « le temps : … » nomme ce qui a pris le temps. Une fois de temps en temps, rien de grave ; souvent au même endroit : à regarder.',
    'RIEN NE BOUGE': 'En combat, plus rien ne bougeait pendant une action. « attend : … » dit ce que le combat attendait (une animation et ses images, la pause du journal, une séquence de Yanfly, un événement de la troupe).',
    'LE JEU RAME': 'Le jeu tournait sous la vitesse normale (60 images par seconde) : trop à dessiner ou à calculer. Les pauses paraissent alors plus longues.'
};
function lireMouchard() {
    var f = F('mouchard.txt');
    if (!fs.existsSync(f)) return { existe: false, erreurs: [], gels: [] };
    var entrees = [], cur = null;
    lireTexte(f).split(/\r?\n/).forEach(function (l) {
        if (!l.trim()) return;
        if (/^\s+↳/.test(l)) { if (cur) cur.suite.push(l.trim().replace(/^↳\s*/, '')); return; }
        if (/^\s+⌨/.test(l)) { if (cur) cur.code.push(l.replace(/^\s+⌨ ?/, '')); return; }
        var m = /^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) · (.*)$/.exec(l);
        if (!m) return;
        cur = { quand: m[1], texte: m[2], suite: [], code: [] }; entrees.push(cur);
    });
    var erreurs = [], gels = [];
    entrees.slice().reverse().forEach(function (e) {   // le plus récent d'abord
        var sil = /^SILENCIEUSE /.test(e.texte);
        if (/^ERREUR /.test(e.texte) || sil) {
            var corps = e.texte.slice(sil ? 12 : 7), i = corps.indexOf(' : '), nom = corps.slice(0, i), reste = corps.slice(i + 3);
            var bouts = reste.split(' · '), msg = [], ou = [], k, titreYep = '';
            // le message s'arrête au premier « · » suivi d'un lieu connu (ou du titre de Yanfly)
            for (k = 0; k < bouts.length; k++) {
                if (k > 0 && /^[A-Z][A-Z .\-]*ERROR$/.test(bouts[k])) { titreYep = bouts[k]; continue; }
                if (/^(combat|carte \d+|Scene_\w+|—|\?)/.test(bouts[k]) && k > 0) break;
                if (!titreYep) msg.push(bouts[k]);
            }
            ou = bouts.slice(k);
            var autour = { ou: ou.join(' · ') };
            if (sil) { autour.silencieuse = true; autour.titre = titreYep; autour.code = e.code.join('\n'); }
            var fin = ou.findIndex(function (x) { return /^ligne \d+/.test(x); }), j = -1;
            for (var q = fin - 1; q >= 0; q--) if (/^(carte \d+|événement commun \d+|troupe \d+)/.test(ou[q])) { j = q; break; }   // le dernier lieu avant « ligne » : l'événement
            if (j >= 0) {
                autour.evenement = ou.slice(j, fin + 2).join(' · ');
                autour.action = ou.slice(fin + 2).join(' · ');
            }
            var texte = nom + ': ' + msg.join(' · ') + '\n' + e.suite.map(function (x) { return '↳ ' + x; }).join('\n');
            var a = analyser(texte, autour);
            var cle = nom + '|' + msg.join(' · ') + '|' + autour.code;
            var deja = erreurs.find(function (x) { return x.cle === cle; });
            if (deja) { deja.fois++; deja.premiere = e.quand; return; }   // la même, une autre session : comptée
            erreurs.push({ cle: cle, fois: 1, quand: e.quand, silencieuse: sil, nom: nom, message: msg.join(' · '), ou: autour.ou, evenement: autour.evenement || '', analyse: a,
                texte: e.quand + ' · ' + e.texte + (e.code.length ? '\n' + e.code.map(function (s) { return '    ⌨ ' + s; }).join('\n') : '') + '\n' + e.suite.map(function (s) { return '    ↳ ' + s; }).join('\n') });
            return;
        }
        var g = /^(IMAGE FIGÉE|RIEN NE BOUGE|LE JEU RAME)/.exec(e.texte);
        if (g) gels.push({ quand: e.quand, genre: g[1], texte: e.texte + (e.suite.length ? ' · ' + e.suite.join(' · ') : ''), explication: GELS[g[1]], duree: +((/ ([\d.]+) s · /.exec(e.texte) || [])[1] || 0) });
    });
    return { existe: true, erreurs: erreurs, gels: gels };
}
function viderMouchard() {
    var f = F('mouchard.txt');
    if (!fs.existsSync(f)) return { vide: true };
    var copie = null;
    if (C.sauvegardes) {
        var d = path.join(C.sauvegardes, 'mouchard'); fs.mkdirSync(d, { recursive: true });
        var t = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
        copie = path.join(d, 'mouchard_' + t + '.txt'); fs.copyFileSync(f, copie);
    }
    fs.writeFileSync(f, '');
    return { vide: true, copie: copie };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); cacheSources = null; return C; }, C: C,
    analyser: analyser, lireMouchard: lireMouchard, viderMouchard: viderMouchard, chercherFichier: chercherFichier, quiDefinit: quiDefinit, ouCorrigerEv: ouCorrigerEv
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST';
    if (!post && sous === '/mouchard') return A.json(200, lireMouchard());
    if (post && sous === '/analyser') return A.corps(function (d) { A.json(200, analyser(d.texte, d.autour)); });
    if (post && sous === '/vider') return A.json(200, viderMouchard());
    A.json(404, { erreur: 'Inconnu.' });
};
