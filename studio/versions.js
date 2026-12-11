// ============================================================================
//  LES VERSIONS — studio/versions.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Le
//  projet est un dépôt git (GitHub) : chaque version enregistrée est un commit.
//  Ce module le dit en clair, sans la ligne de commande :
//    · ce qui a changé depuis la dernière version, fichier par fichier, et pour
//      la base (data/*.json) fiche par fiche (« Compétence n° 98 « Relève-toi. »
//      : formule ») ;
//    · enregistrer une version (git add -A + commit, comme JOKO le fait) ;
//    · l'historique, et ce que chaque version a changé ;
//    · revenir en arrière SANS rien perdre : annuler le changement d'un fichier
//      (sa copie part dans Sauvegardes du Studio\versions), remettre un fichier
//      comme dans une version, défaire une version (git revert), ramener tout le
//      projet à une version (une version de plus : l'historique ne s'efface
//      jamais) ;
//    · envoyer sur GitHub (git push), récupérer de GitHub (fetch + merge, jamais
//      en force ; un conflit est annulé et dit).
//  Rien ne s'écrit dans le projet tant que RPG Maker est ouvert (il réécrirait
//  tout en enregistrant). Une seule opération git à la fois.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path'), cp = require('child_process');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
var panneau = null;
function P() { return panneau || (panneau = require('./panneau.js')); }
var VIDE_ARBRE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';   // l'arbre vide de git (le parent d'un premier commit)
var IDENTITE = { nom: 'lussamakijosuee-spec', email: '293176437+lussamakijosuee-spec@users.noreply.github.com' };

// ── git ─────────────────────────────────────────────────────────────────────
// Sur PC, git n'est pas toujours dans le PATH (GitHub Desktop a le sien) : on le cherche.
var gitExe = null;
function trouverGit() {
    if (gitExe) return gitExe;
    var candidats = [process.env.STUDIO_GIT, 'git'].filter(Boolean);
    if (process.platform === 'win32') {
        ['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'].forEach(function (v) {
            if (process.env[v]) candidats.push(path.join(process.env[v], 'Git', 'cmd', 'git.exe'), path.join(process.env[v], 'Programs', 'Git', 'cmd', 'git.exe'));
        });
        var gd = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'GitHubDesktop');
        try { fs.readdirSync(gd).filter(function (d) { return /^app-/.test(d); }).sort().reverse().forEach(function (d) { candidats.push(path.join(gd, d, 'resources', 'app', 'git', 'cmd', 'git.exe')); }); } catch (e) { }
    }
    for (var i = 0; i < candidats.length; i++) {
        var r = cp.spawnSync(candidats[i], ['--version'], { encoding: 'utf8', windowsHide: true });
        if (r.status === 0) return (gitExe = candidats[i]);
    }
    throw erreur('git est introuvable sur ce PC. Installe « Git for Windows » (git-scm.com) ou GitHub Desktop, puis relance le Studio.', 500);
}
/** git(args) → { ok, sortie (texte ou Buffer), erreur } ; jamais par un shell. */
function git(args, o) {
    o = o || {};
    var env = Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C', LANG: 'C' }, o.env || {});
    var r = cp.spawnSync(trouverGit(), ['-c', 'core.quotepath=false', '-c', 'color.ui=false'].concat(args), {
        cwd: C.racine, env: env, encoding: o.brut ? null : 'utf8', maxBuffer: 512 * 1024 * 1024, windowsHide: true, timeout: o.delai || 60000
    });
    return { ok: r.status === 0, sortie: r.stdout === null ? '' : r.stdout, erreur: String(r.stderr || (r.error && r.error.message) || '').trim() };
}
function gitOuErreur(args, o) { var r = git(args, o); if (!r.ok) throw erreur('git ' + args[0] + ' : ' + (r.erreur.split('\n')[0] || 'échec')); return r.sortie; }
function estDepot() { return git(['rev-parse', '--is-inside-work-tree']).ok; }

var occupe = false;
function seul(f) {
    if (occupe) throw erreur('Une autre opération sur les versions est en cours : attends qu\'elle finisse.', 409);
    occupe = true;
    try { return f(); } finally { occupe = false; }
}
function quandFerme(rappel) { P().quandFerme(rappel); }
function verifierSha(s) { s = String(s || ''); if (s !== 'HEAD' && !/^[0-9a-f]{4,40}$/i.test(s)) throw erreur('Version inconnue : ' + s); return s; }
function verifierChemin(c) {
    c = String(c || '').replace(/\\/g, '/');
    if (!c || c[0] === '/' || /(^|\/)\.\.(\/|$)/.test(c) || /^\.git(\/|$)/.test(c)) throw erreur('Chemin refusé : ' + c);
    return c;
}

// ── ce qu'est un fichier, en clair ─────────────────────────────────────────
var BASE = { Actors: 'les Héros', Classes: 'les Classes', Skills: 'les Compétences', Items: 'les Objets', Weapons: 'les Armes', Armors: 'les Armures',
    Enemies: 'les Ennemis', Troops: 'les Troupes', States: 'les États', Animations: 'les Animations', Tilesets: 'les Tilesets',
    CommonEvents: 'les Événements communs', System: 'le Système (termes, interrupteurs, variables…)', MapInfos: 'la liste des cartes' };
var FICHE = { Actors: 'Héros', Classes: 'Classe', Skills: 'Compétence', Items: 'Objet', Weapons: 'Arme', Armors: 'Armure', Enemies: 'Ennemi',
    Troops: 'Troupe', States: 'État', Animations: 'Animation', Tilesets: 'Tileset', CommonEvents: 'Événement commun' };
var nomsCartes = null;
function nomDeCarte(n) {
    if (!nomsCartes) { nomsCartes = {}; try { JSON.parse(fs.readFileSync(F('data', 'MapInfos.json'), 'utf8').replace(/^﻿/, '')).forEach(function (m) { if (m) nomsCartes[m.id] = m.name; }); } catch (e) { } }
    return nomsCartes[n] || '';
}
function groupe(c) {
    if (/^(data|js|img|audio|fonts|icon|movies)\//.test(c) || /^(index\.html|package\.json|Game\.rpgproject)$/.test(c)) return 'jeu';
    if (/^(studio|bancs|tools|\.github)\//.test(c) || /\.bat$/i.test(c)) return 'outils';
    if (/^docs\//.test(c) || /\.md$/i.test(c)) return 'docs';
    return 'autre';
}
function libelle(c) {
    var m;
    if ((m = /^data\/Map(\d+)\.json$/.exec(c))) { var n = Number(m[1]), nom = nomDeCarte(n); return 'Carte ' + n + (nom ? ' « ' + nom + ' »' : ''); }
    if ((m = /^data\/(\w+)\.json$/.exec(c)) && BASE[m[1]]) return 'Base de données : ' + BASE[m[1]];
    if (c === 'js/plugins.js') return 'Le gestionnaire de plugins (la liste et les réglages)';
    if ((m = /^js\/plugins\/(.+)\.js$/.exec(c))) return 'Plugin ' + m[1];
    if ((m = /^img\/([^/]+)\/(.+)$/.exec(c))) return 'Image (' + m[1] + ') ' + m[2];
    if ((m = /^audio\/([^/]+)\/(.+)$/.exec(c))) return 'Son (' + m[1] + ') ' + m[2];
    if ((m = /^data\/rythmes\/(.+)\.json$/.exec(c))) return 'Partition ' + m[1];
    if (c === 'CLAUDE.md') return 'Le guide (CLAUDE.md)';
    if ((m = /^studio\/(.+)$/.exec(c))) return 'Le Studio : ' + m[1];
    if ((m = /^bancs\/(.+)$/.exec(c))) return 'Banc : ' + m[1];
    if ((m = /^docs\/(.+)$/.exec(c))) return 'Document : ' + m[1];
    return c;
}
var SORTES = { M: 'modifié', A: 'ajouté', D: 'retiré', R: 'renommé', C: 'copié', T: 'modifié', U: 'en conflit', '?': 'nouveau' };
function fichier(chemin, lettre, ancien) {
    return { chemin: chemin, ancien: ancien || null, sorte: SORTES[lettre] || 'modifié', lettre: lettre, libelle: libelle(chemin), groupe: groupe(chemin) };
}

// ── l'état : ce qui a changé, la branche, GitHub ────────────────────────────
function changements() {
    var t = gitOuErreur(['status', '--porcelain=v1', '-z', '-uall']).split('\0'), r = [];
    for (var i = 0; i < t.length; i++) {
        var e = t[i]; if (!e) continue;
        var xy = e.slice(0, 2), ch = e.slice(3), ancien = null;
        if (/[RC]/.test(xy[0])) ancien = t[++i];
        var l = xy === '??' ? '?' : /U/.test(xy) || xy === 'AA' || xy === 'DD' ? 'U' : (xy[1] !== ' ' ? xy[1] : xy[0]);
        r.push(fichier(ch, l, ancien));
    }
    return r.sort(function (a, b) { return a.groupe.localeCompare(b.groupe) || a.chemin.localeCompare(b.chemin); });
}
function suivi() {
    var amont = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
    if (!amont.ok) return { amont: null, enAvance: 0, enRetard: 0 };
    var c = git(['rev-list', '--left-right', '--count', '@{u}...HEAD']).sortie.trim().split(/\s+/);
    return { amont: amont.sortie.trim(), enRetard: Number(c[0]) || 0, enAvance: Number(c[1]) || 0 };
}
function etat() {
    nomsCartes = null;
    if (!estDepot()) return { depot: false };
    var tete = git(['rev-parse', '--short', 'HEAD']);
    var r = { depot: true, branche: git(['rev-parse', '--abbrev-ref', 'HEAD']).sortie.trim(), tete: tete.ok ? tete.sortie.trim() : null,
        changements: changements(), github: suivi(), enCours: enCours(), git: trouverGit() };
    return r;
}
function enCours() {
    var d = gitOuErreur(['rev-parse', '--git-dir']).trim(), dir = path.resolve(C.racine, d);
    if (fs.existsSync(path.join(dir, 'MERGE_HEAD'))) return 'fusion';
    if (fs.existsSync(path.join(dir, 'REVERT_HEAD'))) return 'défaire';
    if (fs.existsSync(path.join(dir, 'rebase-merge')) || fs.existsSync(path.join(dir, 'rebase-apply'))) return 'rebase';
    return null;
}

// ── l'historique ────────────────────────────────────────────────────────────
function historique(n, saut) {
    n = Math.max(1, Math.min(200, Number(n) || 40)); saut = Math.max(0, Number(saut) || 0);
    if (!git(['rev-parse', 'HEAD']).ok) return { versions: [], plus: false };
    var t = gitOuErreur(['log', '-n', String(n + 1), '--skip', String(saut), '--format=%x1e%H%x1f%h%x1f%an%x1f%at%x1f%s%x1f%P', '--name-only']);
    var pasEnvoyees = {};
    if (suivi().amont) git(['rev-list', '@{u}..HEAD']).sortie.split('\n').forEach(function (h) { if (h) pasEnvoyees[h.trim()] = 1; });
    var v = t.split('\x1e').slice(1).map(function (bloc) {
        var lignes = bloc.split('\n'), f = lignes[0].split('\x1f'), fichiers = lignes.slice(1).filter(Boolean), groupes = {};
        fichiers.forEach(function (c) { groupes[groupe(c)] = (groupes[groupe(c)] || 0) + 1; });
        return { sha: f[0], court: f[1], auteur: f[2], date: Number(f[3]) * 1000, message: f[4], fusion: (f[5] || '').split(' ').filter(Boolean).length > 1,
            fichiers: fichiers.length, groupes: groupes, envoyee: !pasEnvoyees[f[0]] };
    });
    return { versions: v.slice(0, n), plus: v.length > n };
}
function parentDe(sha) { var r = git(['rev-parse', '--verify', '-q', sha + '^1']); return r.ok ? r.sortie.trim() : VIDE_ARBRE; }
function version(sha) {
    sha = verifierSha(sha);
    var info = gitOuErreur(['log', '-1', '--format=%H%x1f%h%x1f%an%x1f%at%x1f%B', sha]).split('\x1f');
    var t = gitOuErreur(['diff', '--name-status', '-z', '-M', parentDe(info[0]), info[0]]).split('\0'), f = [];
    for (var i = 0; i < t.length; i++) {
        var l = t[i]; if (!l) continue;
        if (/^[RC]/.test(l)) { f.push(fichier(t[i + 2], l[0], t[i + 1])); i += 2; }
        else { f.push(fichier(t[i + 1], l[0])); i += 1; }
    }
    return { sha: info[0], court: info[1], parent: parentDe(info[0]), auteur: info[2], date: Number(info[3]) * 1000, message: (info[4] || '').trim(), fichiers: f };
}

// ── ce qui a changé dans un fichier ─────────────────────────────────────────
var TEXTE = /\.(js|json|md|txt|html|css|bat|yml|yaml|csv)$/i;
function contenu(ref, chemin) {
    if (ref === 'travail') { try { return fs.readFileSync(F(chemin)); } catch (e) { return null; } }
    var r = git(['show', ref + ':' + chemin], { brut: true });
    return r.ok ? r.sortie : null;
}
function court(v) {
    if (v === undefined) return '—';
    var s = typeof v === 'string' ? v : JSON.stringify(v);
    s = s.replace(/\s+/g, ' ');
    return s.length > 90 ? s.slice(0, 87) + '…' : s;
}
var CHAMPS = { name: 'nom', note: 'note', description: 'description', mpCost: 'coût PM', tpCost: 'coût PT', iconIndex: 'icône', animationId: 'animation',
    scope: 'portée', stypeId: 'type', occasion: 'occasion', speed: 'vitesse', successRate: 'réussite', repeats: 'répétitions', hitType: 'nature du coup',
    effects: 'effets', traits: 'traits', params: 'statistiques', actions: 'actions', learnings: 'apprentissages', price: 'prix', members: 'membres',
    pages: 'pages', list: 'commandes', battlerName: 'image', battlerHue: 'teinte', exp: 'expérience', gold: 'or', dropItems: 'butin',
    message1: 'message 1', message2: 'message 2', restriction: 'restriction', priority: 'priorité', autoRemovalTiming: 'fin automatique',
    minTurns: 'tours min', maxTurns: 'tours max', characterName: 'image', faceName: 'visage', classId: 'classe', initialLevel: 'niveau de départ',
    maxLevel: 'niveau max', equips: 'équipement', etypeId: 'emplacement', wtypeId: 'type d\'arme', atypeId: 'type d\'armure', trigger: 'déclencheur',
    switchId: 'interrupteur', expParams: 'courbe d\'expérience', profile: 'profil', nickname: 'surnom', events: 'événements', x: 'x', y: 'y' };
var PARAMS = ['PV max', 'PM max', 'ATQ', 'DÉF', 'ATQ M.', 'DÉF M.', 'AGI', 'CHA'];
function nomChamp(k) { return CHAMPS[k] || k; }
function details(a, b) {
    var r = [];
    Object.keys(Object.assign({}, a || {}, b || {})).forEach(function (k) {
        var va = a ? a[k] : undefined, vb = b ? b[k] : undefined;
        if (JSON.stringify(va) === JSON.stringify(vb)) return;
        if (k === 'damage' && va && vb) {
            Object.keys(Object.assign({}, va, vb)).forEach(function (d) {
                if (JSON.stringify(va[d]) === JSON.stringify(vb[d])) return;
                r.push({ champ: d === 'formula' ? 'formule' : d === 'elementId' ? 'élément' : d === 'type' ? 'type de dégâts' : d === 'variance' ? 'variance' : d === 'critical' ? 'critique' : 'dégâts.' + d, avant: court(va[d]), apres: court(vb[d]) });
            });
        } else if (k === 'params' && Array.isArray(va) && Array.isArray(vb) && typeof va[0] === 'number') {
            va.forEach(function (x, i) { if (x !== vb[i]) r.push({ champ: PARAMS[i] || 'stat ' + i, avant: court(x), apres: court(vb[i]) }); });
        } else if (k === 'note' || k === 'description') {
            var la = String(va || '').split(/\r?\n/), lb = String(vb || '').split(/\r?\n/);
            var moins = la.filter(function (l) { return lb.indexOf(l) < 0; }), plus = lb.filter(function (l) { return la.indexOf(l) < 0; });
            r.push({ champ: nomChamp(k), lignes: { moins: moins.slice(0, 20), plus: plus.slice(0, 20) } });
        } else if (Array.isArray(va) && Array.isArray(vb) && typeof va[0] !== 'object' && va.length === vb.length && va.length > 3) {
            va.forEach(function (x, i) { if (JSON.stringify(x) !== JSON.stringify(vb[i])) r.push({ champ: nomChamp(k) + ' [' + i + ']', avant: court(x), apres: court(vb[i]) }); });
        } else if ((Array.isArray(va) || Array.isArray(vb)) && (typeof (va || vb)[0] === 'object')) {
            r.push({ champ: nomChamp(k), avant: (va ? va.length : 0) + ' entrée(s)', apres: (vb ? vb.length : 0) + ' entrée(s)' + (va && vb && va.length === vb.length ? ' (changées)' : '') });
        } else r.push({ champ: nomChamp(k), avant: court(va), apres: court(vb) });
    });
    return r;
}
function nomDe(e) { return e && (e.name !== undefined ? String(e.name) : ''); }
function comparerListes(la, lb, etiquette, max) {
    var r = [], n = Math.max(la.length, lb.length);
    for (var i = 0; i < n && r.length < max; i++) {
        var a = la[i], b = lb[i];
        if (JSON.stringify(a) === JSON.stringify(b)) continue;
        var vide = function (e) { return !e || (!nomDe(e).trim() && !(e.note || '').trim()); };
        var sorte = vide(a) && !vide(b) ? 'ajoutée' : !vide(a) && vide(b) ? 'vidée' : 'changée';
        r.push({ id: i, etiquette: etiquette + ' n° ' + i, nom: nomDe(b) || nomDe(a), sorte: sorte, champs: sorte === 'changée' ? details(a, b) : [] });
    }
    return r;
}
function comparerData(chemin, avant, apres) {
    var m = /^data\/(\w+)\.json$/.exec(chemin), base = m && m[1];
    var A = avant === null ? null : JSON.parse(avant.toString('utf8').replace(/^﻿/, '')), B = apres === null ? null : JSON.parse(apres.toString('utf8').replace(/^﻿/, ''));
    if (A === null || B === null) return { fiches: [], tout: A === null ? 'ajouté' : 'retiré' };
    var MAX = 400, fiches = [];
    if (Array.isArray(A) && Array.isArray(B)) fiches = comparerListes(A, B, FICHE[base] || 'Entrée', MAX);
    else if (/^Map\d+$/.test(base || '')) {
        var gen = details(Object.assign({}, A, { events: 0 }), Object.assign({}, B, { events: 0 }));
        if (gen.length) fiches.push({ id: 'carte', etiquette: 'La carte', nom: B.displayName || '', sorte: 'changée', champs: gen.filter(function (c) { return c.champ !== 'data'; })
            .concat(JSON.stringify(A.data) !== JSON.stringify(B.data) ? [{ champ: 'le décor (les tuiles)', avant: '', apres: 'changé' }] : []) });
        fiches = fiches.concat(comparerListes(A.events || [], B.events || [], 'Événement', MAX));
    } else {
        var champs = details(A, B);
        if (champs.length) fiches.push({ id: 'tout', etiquette: libelle(chemin), nom: '', sorte: 'changée', champs: champs.slice(0, MAX) });
    }
    return { fiches: fiches, tronque: fiches.length >= MAX };
}
function difference(chemin, de, a) {
    chemin = verifierChemin(chemin);
    if (de !== 'HEAD') de = verifierSha(de);
    if (a !== 'travail') a = verifierSha(a);
    var ref = function (x) { return x === VIDE_ARBRE ? null : x; };
    var cAvant = ref(de) ? contenu(de, chemin) : null, cApres = contenu(a, chemin);
    var r = { chemin: chemin, libelle: libelle(chemin), de: de, a: a, existeAvant: cAvant !== null, existeApres: cApres !== null };
    if (!TEXTE.test(chemin)) {
        r.binaire = true; r.tailleAvant = cAvant ? cAvant.length : null; r.tailleApres = cApres ? cApres.length : null;
        return r;
    }
    if (/^data\/[^/]+\.json$/.test(chemin)) { try { r.data = comparerData(chemin, cAvant, cApres); return r; } catch (e) { r.dataIllisible = e.message; } }
    var args = a === 'travail' ? ['diff', '--no-color', '-U3', de, '--', chemin] : ['diff', '--no-color', '-U3', de, a, '--', chemin];
    var t = cAvant === null && a === 'travail' ? (cApres || '').toString('utf8').split('\n').map(function (l) { return '+' + l; }).join('\n') : git(args).sortie;
    var lignes = String(t).split('\n');
    r.texte = lignes.slice(0, 3000).join('\n'); r.tronque = lignes.length > 3000;
    return r;
}

// ── écrire : enregistrer, annuler, remettre, défaire, revenir ───────────────
function identite() {
    var n = git(['config', 'user.name']).sortie.trim(), e = git(['config', 'user.email']).sortie.trim();
    return n && e ? [] : ['-c', 'user.name=' + IDENTITE.nom, '-c', 'user.email=' + IDENTITE.email];
}
function enregistrer(message) {
    return seul(function () {
        if (enCours()) throw erreur('Une ' + enCours() + ' git est en cours : termine-la d\'abord.', 409);
        message = String(message || '').trim() || ('Version du ' + new Date().toLocaleString('fr-FR'));
        gitOuErreur(['add', '-A']);
        if (git(['diff', '--cached', '--quiet']).ok) throw erreur('Rien n\'a changé depuis la dernière version : rien à enregistrer.', 409);
        gitOuErreur(identite().concat(['commit', '-q', '-m', message]));
        return { enregistre: true, version: version('HEAD'), etat: etat() };
    });
}
function sauverCopie(chemin) {
    var f = F(chemin);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return null;
    return P().copieDeSecours(f, 'versions', chemin.replace(/[\/\\]/g, '__').replace(/\.[^.]+$/, ''));
}
function exigerFerme(rappel, f) {
    quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant, il réécrirait les fichiers et le retour en arrière serait perdu).', 409));
        try { rappel(null, seul(f)); } catch (e) { rappel(e); }
    });
}
function exigerPropre() {
    if (enCours()) throw erreur('Une ' + enCours() + ' git est en cours : termine-la d\'abord.', 409);
    if (changements().length) throw erreur('Il y a des changements pas encore enregistrés : enregistre une version (ou annule-les) d\'abord, pour ne rien perdre.', 409);
}
/** Annule le changement pas encore enregistré d'un fichier : il redevient comme dans la dernière version (sa copie d'avant est gardée). */
function annulerFichier(chemin, rappel) {
    exigerFerme(rappel, function () {
        chemin = verifierChemin(chemin);
        var ch = changements().filter(function (c) { return c.chemin === chemin; })[0];
        if (!ch) throw erreur('Ce fichier n\'a pas de changement à annuler : ' + chemin, 409);
        var copie = sauverCopie(chemin);
        if (ch.lettre === '?' || ch.lettre === 'A') {
            // un fichier nouveau : on ne le supprime pas, on le range dans les sauvegardes
            git(['rm', '-q', '--cached', '--', chemin]);
            if (fs.existsSync(F(chemin))) fs.unlinkSync(F(chemin));
        } else {
            if (ch.ancien) git(['restore', '--staged', '--worktree', '--', ch.ancien]);
            gitOuErreur(['restore', '--source=HEAD', '--staged', '--worktree', '--', chemin]);
        }
        return { annule: chemin, copie: copie, etat: etat() };
    });
}
/** Remet un fichier tel qu'il était dans une version (sans l'enregistrer : c'est un changement de plus, visible). */
function remettreFichier(chemin, sha, rappel) {
    exigerFerme(rappel, function () {
        chemin = verifierChemin(chemin); sha = verifierSha(sha);
        if (!git(['cat-file', '-e', sha + ':' + chemin]).ok) throw erreur('Ce fichier n\'existait pas dans cette version : rien n\'est remis.', 409);
        var copie = sauverCopie(chemin);
        gitOuErreur(['restore', '--source=' + sha, '--worktree', '--', chemin]);
        return { remis: chemin, depuis: sha, copie: copie, etat: etat() };
    });
}
/** Défait une version : une nouvelle version qui fait l'inverse (git revert). Un conflit est annulé. */
function defaire(sha, rappel) {
    exigerFerme(rappel, function () {
        sha = verifierSha(sha); exigerPropre();
        var v = version(sha), fusion = git(['rev-parse', '--verify', '-q', sha + '^2']).ok;
        var r = git(['revert', '--no-commit'].concat(fusion ? ['-m', '1'] : [], [sha]));
        if (!r.ok) {
            var conflits = git(['diff', '--name-only', '--diff-filter=U']).sortie.split('\n').filter(Boolean);
            git(['revert', '--abort']); git(['reset', '-q', '--hard', 'HEAD']);
            throw erreur('Cette version ne se défait pas toute seule : des versions plus récentes ont changé les mêmes endroits' + (conflits.length ? ' (' + conflits.map(libelle).join(', ') + ')' : '') + '. Rien n\'a changé. Tu peux remettre ses fichiers un par un.', 409);
        }
        if (git(['diff', '--cached', '--quiet']).ok) { git(['revert', '--quit']); return { defaite: v.court, rien: true, etat: etat() }; }
        gitOuErreur(identite().concat(['commit', '-q', '-m', 'Défaire la version ' + v.court + ' « ' + v.message.split('\n')[0] + ' »']));
        git(['revert', '--quit']);
        return { defaite: v.court, version: version('HEAD'), etat: etat() };
    });
}
/** Ramène tout le projet à une version, en une version de plus (l'historique ne s'efface pas). */
function revenir(sha, rappel) {
    exigerFerme(rappel, function () {
        sha = verifierSha(sha); exigerPropre();
        var v = version(sha);
        // les fichiers venus après cette version vont partir : une copie de chacun d'abord (rien ne se perd)
        var partent = gitOuErreur(['diff', '--name-only', '-z', '--diff-filter=A', v.sha, 'HEAD']).split('\0').filter(Boolean);
        partent.slice(0, 500).forEach(sauverCopie);
        gitOuErreur(['restore', '--source=' + v.sha, '--staged', '--worktree', '--', '.']);
        if (git(['diff', '--cached', '--quiet']).ok) return { revenu: v.court, rien: true, etat: etat() };
        gitOuErreur(identite().concat(['commit', '-q', '-m', 'Retour à la version ' + v.court + ' « ' + v.message.split('\n')[0] + ' »']));
        return { revenu: v.court, version: version('HEAD'), partis: partent.length, etat: etat() };
    });
}

// ── GitHub ──────────────────────────────────────────────────────────────────
function verifier() {
    return seul(function () {
        var r = git(['fetch', '-q', '--prune'], { delai: 120000 });
        var e = etat(); e.verifie = r.ok; if (!r.ok) e.erreurGithub = 'GitHub n\'a pas répondu : ' + (r.erreur.split('\n')[0] || 'pas de connexion ?');
        return e;
    });
}
function envoyer() {
    return seul(function () {
        var b = git(['rev-parse', '--abbrev-ref', 'HEAD']).sortie.trim(), s = suivi();
        var r = s.amont ? git(['push', '-q'], { delai: 600000 }) : git(['push', '-q', '-u', 'origin', b], { delai: 600000 });
        if (!r.ok) {
            if (/rejected|non-fast-forward|fetch first/i.test(r.erreur)) throw erreur('GitHub a des versions que ce PC n\'a pas encore : « ⬇ Récupérer » d\'abord, puis envoie.', 409);
            throw erreur('L\'envoi a échoué : ' + (r.erreur.split('\n')[0] || 'pas de connexion, ou pas d\'accès à GitHub') + '. Rien n\'a changé en ligne.', 502);
        }
        return { envoye: true, etat: etat() };
    });
}
function recuperer(rappel) {
    exigerFerme(rappel, function () {
        exigerPropre();
        var f = git(['fetch', '-q', '--prune'], { delai: 600000 });
        if (!f.ok) throw erreur('GitHub n\'a pas répondu : ' + (f.erreur.split('\n')[0] || 'pas de connexion ?'), 502);
        var s = suivi();
        if (!s.amont) throw erreur('Cette branche n\'est pas reliée à GitHub : rien à récupérer.', 409);
        if (!s.enRetard) return { recupere: 0, etat: etat() };
        var r = s.enAvance ? git(identite().concat(['merge', '--no-edit', '@{u}'])) : git(['merge', '-q', '--ff-only', '@{u}']);
        if (!r.ok) {
            var conflits = git(['diff', '--name-only', '--diff-filter=U']).sortie.split('\n').filter(Boolean);
            git(['merge', '--abort']);
            throw erreur('Ce PC et GitHub ont changé les mêmes endroits' + (conflits.length ? ' (' + conflits.map(libelle).join(', ') + ')' : '') + ' : rien n\'a changé ici. Demande de l\'aide (📝) avant de choisir lequel garder.', 409);
        }
        return { recupere: s.enRetard, fusion: s.enAvance > 0, etat: etat() };
    });
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); gitExe = null; return C; }, C: C,
    etat: etat, historique: historique, version: version, difference: difference, libelle: libelle, comparerData: comparerData,
    enregistrer: enregistrer, annulerFichier: annulerFichier, remettreFichier: remettreFichier, defaire: defaire, revenir: revenir,
    verifier: verifier, envoyer: envoyer, recuperer: recuperer, git: git, estDepot: estDepot
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(etat);
    if (!post && sous === '/historique') return sur(function () { return historique(q.get('n'), q.get('saut')); });
    if (!post && sous === '/version') return sur(function () { return version(q.get('sha')); });
    if (!post && sous === '/difference') return sur(function () { return difference(q.get('chemin'), q.get('de') || 'HEAD', q.get('a') || 'travail'); });
    if (post && sous === '/enregistrer') return A.corps(function (d) { sur(function () { return enregistrer(d.message); }); });
    if (post && sous === '/annuler') return A.corps(function (d) { annulerFichier(d.chemin, A.rappel); });
    if (post && sous === '/remettre') return A.corps(function (d) { remettreFichier(d.chemin, d.sha, A.rappel); });
    if (post && sous === '/defaire') return A.corps(function (d) { defaire(d.sha, A.rappel); });
    if (post && sous === '/revenir') return A.corps(function (d) { revenir(d.sha, A.rappel); });
    if (post && sous === '/verifier') return sur(verifier);
    if (post && sous === '/envoyer') return sur(envoyer);
    if (post && sous === '/recuperer') return A.corps(function () { recuperer(A.rappel); });
    A.json(404, { erreur: 'Inconnu.' });
};
