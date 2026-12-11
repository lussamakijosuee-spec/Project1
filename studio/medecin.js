/*
 * LE MÉDECIN DU JEU (Studio → 🩺 Le médecin)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Ce que je
 * fais avant de toucher au jeu, en un bouton :
 *
 *   · la chasse aux bugs (bancs/23_chasse_aux_bugs.js) : fichiers manquants,
 *     majuscules, scripts qui ne se compilent pas, références vers rien,
 *     commandes de plugin inconnues, transferts impossibles… ;
 *   · ce qu'elle ne regarde pas : les compétences apprises qu'aucun menu ne
 *     montre (type jamais ouvert), les plugins allumés sans fichier, inscrits
 *     deux fois ou qui ne se compilent pas, un héros sans classe ;
 *   · chaque constat expliqué en français : pourquoi c'est un problème, où le
 *     corriger dans RPG Maker, comment ;
 *   · « C'est voulu » range un constat à part (studio/medecin.json) ;
 *   · les bancs rapides (studio/tous_les_bancs.js), comparés à la référence
 *     (studio/medecin_reference.json) : un échec déjà connu n'est pas nouveau.
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), child = require('child_process'), crypto = require('crypto'), vm = require('vm');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); }
function lireJSON(f) { return JSON.parse(lireTexte(f)); }
function lireData(n) { return lireJSON(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }

// ── ce que JOKO a dit voulu ─────────────────────────────────────────────────
function lireNotes() { var f = F('studio', 'medecin.json'); return fs.existsSync(f) ? lireJSON(f) : { voulus: {}, bancs: null }; }
function ecrireNotes(n) { fs.writeFileSync(F('studio', 'medecin.json'), JSON.stringify(n, null, 1) + '\n'); }
function marquer(id, voulu, texte) {
    var n = lireNotes(); n.voulus = n.voulus || {};
    if (voulu) n.voulus[id] = { date: new Date().toISOString().slice(0, 10), texte: String(texte || '').slice(0, 300) };
    else delete n.voulus[id];
    ecrireNotes(n);
    return { voulu: !!voulu };
}

// ── les explications ────────────────────────────────────────────────────────
var GENRES = [
    { re: /introuvable/, cat: 'Fichier manquant',
      pourquoi: 'Le jeu va chercher ce fichier à cet endroit. S\'il n\'est pas là, MV affiche « Failed to load » et la partie s\'arrête.',
      corriger: 'Remets le fichier dans son dossier (avec exactement ce nom), ou, dans RPG Maker, choisis un autre fichier à cet endroit.' },
    { re: /\(casse\)/, cat: 'Majuscules',
      pourquoi: 'Sur ton PC, Windows ne fait pas la différence entre majuscules et minuscules ; en ligne (et sur Mac, Linux, téléphone), si. Le fichier ne serait pas trouvé.',
      corriger: 'Renomme le fichier comme il est écrit dans le jeu, ou choisis-le de nouveau dans RPG Maker (il reprendra le bon nom). La version en ligne le copie sous le nom cité, mais mieux vaut corriger.' },
    { re: /ne se compile pas/, cat: 'Script cassé',
      pourquoi: 'Ce bout de JavaScript a une faute (une parenthèse, un mot) : il ne peut pas s\'exécuter. Selon l\'endroit, rien ne se passe ou le jeu s\'arrête avec une erreur.',
      corriger: 'Ouvre l\'endroit indiqué et corrige le texte du script (le message dit ce qui ne va pas). Une formule de dégâts vide s\'écrit « 0 », pas « return (); ».' },
    { re: /n'existe pas/, cat: 'Référence vers rien',
      pourquoi: 'Cet endroit vise une fiche (compétence, objet, troupe, carte, événement commun…) qui n\'existe plus ou n\'a pas de nom. Au mieux rien ne se passe, au pire le jeu plante.',
      corriger: 'Choisis une autre fiche à cet endroit, ou recrée celle qui manque à ce numéro.' },
    { re: /commande de plugin/, cat: 'Commande de plugin inconnue',
      pourquoi: 'Aucun plugin allumé ne reconnaît ce premier mot : la commande ne fait rien du tout (pas d\'erreur, juste rien).',
      corriger: 'Vérifie l\'orthographe, ou allume le plugin qui la comprend (panneau des plugins : son aide dit ses commandes). Si le plugin est éteint exprès, c\'est voulu.' },
    { re: /transfert/, cat: 'Transfert impossible',
      pourquoi: 'Le joueur arriverait hors de la carte, ou sur une case dont il ne peut pas sortir : il serait bloqué.',
      corriger: 'Ouvre la commande « Transférer le joueur » et choisis une case où il peut marcher.' },
    { re: /au-delà de son image/, cat: 'Image trop petite',
      pourquoi: 'L\'animation demande des cases que son image n\'a pas : ces images-là sont sautées (vides à l\'écran).',
      corriger: 'Base de données → Animations : choisis une image qui a assez de cases, ou retire les cellules qui pointent au-delà.' },
    { re: /icône|icone/i, cat: 'Icône hors de la planche',
      pourquoi: 'Le numéro d\'icône dépasse la planche d\'icônes (IconSet) : rien ne s\'affiche.',
      corriger: 'Choisis une autre icône dans RPG Maker.' },
    { re: /type de compétence/, cat: 'Type de compétence sans nom',
      pourquoi: 'Un type de compétence sans nom apparaît comme une ligne vide dans les menus (ou pas du tout).',
      corriger: 'Base de données → Types → Types de compétences : donne-lui un nom, ou n\'ouvre pas ce type.' },
    { re: /jamais ouvert|aucun menu/, cat: 'Compétence invisible',
      pourquoi: 'Une compétence se range dans les menus par son type. Si aucun trait (héros, classe, équipement, état) n\'ouvre ce type, la compétence est apprise mais ne se voit nulle part.',
      corriger: 'Base de données → Classes (ou Héros) → Traits → « Ajouter un type de compétence » ; ou change le type de la compétence. Si ce héros ne choisit jamais dans un menu parce qu\'un plugin le joue (seiryu, joué par Korrah.js), c\'est voulu.' },
    { re: /plugin/i, cat: 'Plugin',
      pourquoi: 'Le gestionnaire de plugins charge les plugins allumés au démarrage : un fichier absent ou qui ne se compile pas arrête le jeu avant l\'écran titre.',
      corriger: 'Studio → 🧩 Plugins : éteins-le, ou remets son fichier dans js/plugins.' },
    { re: /.*/, cat: 'Autre', pourquoi: '', corriger: '' }
];
var LIEUX = [
    [/^Compétence (\d+)/, 'Base de données (F9) → Compétences → n° $1'],
    [/^Objet (\d+)/, 'Base de données (F9) → Objets → n° $1'],
    [/^Arme (\d+)/, 'Base de données (F9) → Armes → n° $1'],
    [/^Armure (\d+)/, 'Base de données (F9) → Armures → n° $1'],
    [/^État (\d+)/, 'Base de données (F9) → États → n° $1'],
    [/^Ennemi (\d+)/, 'Base de données (F9) → Ennemis → n° $1'],
    [/^Troupe (\d+)/, 'Base de données (F9) → Troupes → n° $1 (les pages d\'événement en bas)'],
    [/^Classe (\d+)/, 'Base de données (F9) → Classes → n° $1'],
    [/^Héros (\d+)/, 'Base de données (F9) → Héros → n° $1'],
    [/^Animation (\d+)/, 'Base de données (F9) → Animations → n° $1'],
    [/^Tileset (\d+)/, 'Base de données (F9) → Tilesets → n° $1'],
    [/^Événement commun (\d+).*ligne (\d+)/, 'Base de données (F9) → Événements communs → n° $1, ligne $2'],
    [/^Événement commun (\d+)/, 'Base de données (F9) → Événements communs → n° $1'],
    [/^Carte (\d+) « ([^»]*) » év\.(\d+)(?: « ([^»]*) »)?(?: p(\d+))?(?: ligne (\d+))?/, 'Carte $1 « $2 » (liste des cartes, à gauche) → événement $3 « $4 » (double-clic) → page $5, ligne $6'],
    [/^Carte (\d+)/, 'Carte $1 (liste des cartes, à gauche) → Propriétés de la carte'],
    [/^Système/, 'Base de données (F9) → Système'],
    [/^Plugin ([\w$]+)/, 'Studio → 🧩 Plugins → $1 (ou Outils → Gestionnaire de plugins)']
];
function ouCorriger(lieu) {
    for (var i = 0; i < LIEUX.length; i++) {
        var m = LIEUX[i][0].exec(lieu);
        if (m) return LIEUX[i][1].replace(/\$(\d)/g, function (_, k) { return m[k] || '?'; }).replace(/ → page \?, ligne \?/, '').replace(/, ligne \?/, '').replace(/ « \? »/, '');
    }
    return '';
}
function idDe(lieu, quoi) { return crypto.createHash('sha1').update(lieu + '\n' + quoi).digest('hex').slice(0, 12); }
function constat(gravite, demo, lieu, quoi, source) {
    var g = GENRES.find(function (x) { return x.re.test(quoi); });
    return { id: idDe(lieu, quoi), gravite: gravite, demo: !!demo, categorie: g.cat, lieu: lieu, quoi: quoi, ou: ouCorriger(lieu), pourquoi: g.pourquoi, corriger: g.corriger, source: source };
}

// ── ce que la chasse aux bugs ne regarde pas ────────────────────────────────
function controlesEnPlus() {
    var l = [];
    // les plugins
    var texte = lireTexte(F('js', 'plugins.js')), $p = null;
    try { $p = vm.runInNewContext(texte.replace(/var\s+\$plugins\s*=/, '$plugins ='), { $plugins: null }); } catch (e) { l.push(constat('bloquant', false, 'Plugin js/plugins.js', 'js/plugins.js ne se compile pas : ' + e.message, 'medecin')); return l; }
    var vus = {};
    ($p || []).forEach(function (p) {
        if (/^▬/.test(p.name)) return;
        if (vus[p.name] && p.status) l.push(constat('bloquant', false, 'Plugin ' + p.name, 'plugin inscrit deux fois dans le gestionnaire (il se chargerait deux fois)', 'medecin'));
        vus[p.name] = 1;
        var f = F('js', 'plugins', p.name + '.js');
        if (!fs.existsSync(f)) {
            if (p.status) l.push(constat('bloquant', false, 'Plugin ' + p.name, 'plugin allumé dont le fichier js/plugins/' + p.name + '.js est introuvable', 'medecin'));
            return;
        }
        if (!p.status) return;
        try { new vm.Script(lireTexte(f), { filename: p.name + '.js' }); }
        catch (e) { l.push(constat('bloquant', false, 'Plugin ' + p.name, 'plugin allumé qui ne se compile pas : ' + e.message, 'medecin')); }
    });
    // les compétences que personne ne voit
    var acteurs = lireData('Actors'), classes = lireData('Classes'), comp = lireData('Skills');
    var ouvertAilleurs = {};
    ['Weapons', 'Armors', 'States'].forEach(function (n) { lireData(n).forEach(function (o) { if (o) (o.traits || []).forEach(function (t) { if (t.code === 41) ouvertAilleurs[t.dataId] = n; }); }); });
    var sys = lireData('System');
    classes.forEach(function (c) {
        if (!c || !c.name) return;
        var heros = acteurs.filter(function (a) { return a && a.classId === c.id; });
        if (!heros.length) return;   // une classe que personne n'a : ses compétences ne sont apprises par personne
        var ouvert = {};
        (c.traits || []).forEach(function (t) { if (t.code === 41) ouvert[t.dataId] = 1; });
        heros.forEach(function (a) { (a.traits || []).forEach(function (t) { if (t.code === 41) ouvert[t.dataId] = 1; }); });
        var deja = {};
        (c.learnings || []).forEach(function (le) {
            var s = comp[le.skillId]; if (!s || !s.stypeId || deja[s.id]) return;
            deja[s.id] = 1;
            if (ouvert[s.stypeId] || ouvertAilleurs[s.stypeId]) return;
            l.push(constat('silencieux', false, 'Compétence ' + s.id + ' « ' + s.name + ' »', 'apprise par la classe ' + c.id + ' « ' + c.name + ' » (niveau ' + le.level + '), mais son type n°' + s.stypeId + ' « ' + (sys.skillTypes[s.stypeId] || '') + ' » n\'est jamais ouvert : aucun menu ne la montre', 'medecin'));
        });
    });
    // les héros
    acteurs.forEach(function (a) { if (a && a.name && !classes[a.classId]) l.push(constat('bloquant', false, 'Héros ' + a.id + ' « ' + a.name + ' »', 'sa classe n°' + a.classId + ' n\'existe pas', 'medecin')); });
    return l;
}

// ── le diagnostic ───────────────────────────────────────────────────────────
function diagnostic(rappel) {
    var script = F('bancs', '23_chasse_aux_bugs.js');
    var sortie = path.join(os.tmpdir(), 'medecin_' + process.pid + '_' + Date.now() + '.json');
    var t0 = Date.now();
    function fini(chasse, probleme) {
        var l = [];
        (chasse || []).forEach(function (x) { l.push(constat(x.grave ? 'bloquant' : 'silencieux', x.demo, x.lieu, x.quoi, 'chasse')); });
        try { l = l.concat(controlesEnPlus()); } catch (e) { probleme = (probleme ? probleme + ' · ' : '') + e.message; }
        var vus = {}; l = l.filter(function (x) { if (vus[x.id]) return false; vus[x.id] = 1; return true; });
        var notes = lireNotes(), voulus = notes.voulus || {};
        l.forEach(function (x) { if (voulus[x.id]) x.voulu = voulus[x.id].date; });
        var compte = { bloquant: 0, silencieux: 0, ateliers: 0, voulus: 0 };
        l.forEach(function (x) { if (x.voulu) compte.voulus++; else if (x.demo) compte.ateliers++; else compte[x.gravite]++; });
        rappel(null, { date: new Date().toISOString(), duree: Date.now() - t0, constats: l, compte: compte, probleme: probleme || null, bancs: notes.bancs || null });
    }
    if (!fs.existsSync(script)) return fini([], 'bancs/23_chasse_aux_bugs.js est introuvable : seuls les contrôles du médecin ont tourné.');
    child.execFile(process.execPath, [script], { cwd: C.racine, env: Object.assign({}, process.env, { CHASSE_RACINE: C.racine, CHASSE_JSON: sortie }), maxBuffer: 64 * 1024 * 1024, timeout: 120000 }, function (err, so, se) {
        var j = null;
        try { j = lireJSON(sortie); fs.unlinkSync(sortie); } catch (e) {}
        if (!j) return fini([], 'La chasse aux bugs n\'a pas rendu de bilan : ' + String(se || (err && err.message) || '').split('\n').slice(0, 3).join(' '));
        fini(j.detail);
    });
}

// ── les bancs rapides, contre la référence ──────────────────────────────────
function cleDuControle(l) { return l.replace(/^\s*(✗|KO|❌)\s*/, '').split(/\s+—\s+/)[0].replace(/\d+/g, '#').trim(); }
function lireReference() { var f = F('studio', 'medecin_reference.json'); return fs.existsSync(f) ? lireJSON(f) : { bancs: {} }; }
function comparer(bilan) {
    var ref = lireReference().bancs || {};
    bilan.bancs.forEach(function (b) {
        var connus = (ref[b.banc] || []).reduce(function (o, k) { o[k] = 1; return o; }, {});
        b.nouveaux = b.reussi ? [] : b.lignes.filter(function (l) { return !connus[cleDuControle(l)]; });
        b.connus = b.reussi ? 0 : b.lignes.length - b.nouveaux.length;
        if (!b.reussi && !b.lignes.length) b.nouveaux = [b.plante || 'le banc a échoué sans dire quoi'];
    });
    return bilan;
}
function referenceDe(bilan) {   // pour écrire studio/medecin_reference.json depuis un bilan
    var o = {}; bilan.bancs.forEach(function (b) { if (!b.reussi) o[b.banc] = b.lignes.map(cleDuControle); });
    return { date: bilan.date, aide: 'Les échecs des bancs rapides déjà connus le jour où le médecin est arrivé (le 2026-12-10). Un échec qui est ici n\'est pas nouveau ; un échec qui n\'y est pas, si.', bancs: o };
}
function lancerBancs(lancerTache) {
    var sortie = path.join(os.tmpdir(), 'bancs_' + process.pid + '_' + Date.now() + '.json');
    return lancerTache({
        genre: 'bancs', titre: '🩺 Les bancs rapides', env: { STUDIO_RACINE: C.racine, SORTIE: sortie }, script: path.join(__dirname, 'tous_les_bancs.js'),
        apres: function (t) {
            if (!fs.existsSync(sortie)) return;
            var b = comparer(lireJSON(sortie)); try { fs.unlinkSync(sortie); } catch (e) {}
            var n = lireNotes(); n.bancs = b; ecrireNotes(n);
            t.resultat = b;
        }
    });
}
function lancerChasse(lancerTache, parties, base) {
    var p = (Array.isArray(parties) ? parties : ['cartes', 'pages']).filter(function (x) { return /^(cartes|pages|combats)$/.test(x); });
    if (!p.length) throw erreur('Choisis au moins une partie : cartes, pages ou combats.');
    var script = F('bancs', 'navigateur', 'la_chasse_aux_bugs.js');
    if (!fs.existsSync(script)) throw erreur('bancs/navigateur/la_chasse_aux_bugs.js est introuvable.', 404);
    return lancerTache({ genre: 'chasse', titre: '🐞 La chasse aux bugs dans le vrai jeu (' + p.join(', ') + ')', env: { ETT_URL: base }, script: script, args: p });
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); return C; }, C: C,
    diagnostic: diagnostic, controlesEnPlus: controlesEnPlus, marquer: marquer, lireNotes: lireNotes,
    lancerBancs: lancerBancs, lancerChasse: lancerChasse, comparer: comparer, referenceDe: referenceDe, cleDuControle: cleDuControle,
    ouCorriger: ouCorriger, GENRES: GENRES
};

// ── ses routes (/api/medecin…), appelées par studio/serveur.js ──────────────
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST';
    if (!post && sous === '') return module.exports.diagnostic(function (e, r) { if (e) return A.ko(e); A.json(200, r); });
    if (post && sous === '/voulu') return A.corps(function (d) { A.json(200, marquer(String(d.id || ''), !!d.voulu, d.texte)); });
    if (post && sous === '/bancs') return A.json(200, lancerBancs(A.panneau.lancerTache));
    if (post && sous === '/chasse') return A.corps(function (d) { A.json(200, lancerChasse(A.panneau.lancerTache, d.parties, 'http://127.0.0.1:' + A.port() + '/jeu')); });
    A.json(404, { erreur: 'Inconnu.' });
};
