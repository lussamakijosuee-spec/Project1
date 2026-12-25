// ============================================================================
//  L'ATELIER DE PLUGINS — studio/atelier.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-25 : « un tools dans les fichiers du jeu uniquement pour moi
//  pour les plugins : créer, modifier ou améliorer », puis « Lance l'atelier ».
//  Réservé au compte chef (le portier : studio/acces.js). Le Studio n'est
//  jamais dans la version en ligne.
//
//   ■ la liste : chaque fichier de js/plugins, inscrit ou non, allumé ou non ;
//   ■ créer : un plugin neuf écrit d'après un formulaire (en-tête que RPG Maker
//     lit, réglages, balises, commandes, branchements sur le moteur qui
//     rappellent la version d'avant) — jamais par-dessus un fichier ;
//   ■ modifier : le code, vérifié à chaque frappe (il se compile ? à quelle
//     ligne ?) ; un code qui ne se compile pas ne s'enregistre pas ;
//   ■ vérifier : ce qu'il écrase chez les autres plugins (et qui écrase le
//     sien), ses erreurs notées par le mouchard, ses bancs ;
//   ■ améliorer : des signes (remplace sans rappeler, travaille à chaque image,
//     réglage jamais lu, pas d'en-tête…) ;
//   ■ expliquer : chaque partie du code dite en français (pour apprendre) ;
//   ■ essayer : le vrai jeu avec le brouillon (/api/atelier/essai/…), rien
//     n'est écrit ;
//   ■ sans risque : refusé tant que RPG Maker est ouvert, ou si le fichier a
//     changé depuis qu'on l'a ouvert ; une copie avant chaque écriture
//     (Sauvegardes du Studio\atelier) ; un lot dans studio/historique.json que
//     « ↶ Annuler » défait (ici ou dans le panneau). Annuler une création range
//     le fichier dans les sauvegardes : rien n'est effacé.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function mod(n) { var m = require('./' + n + '.js'); if (!m.C || m.C.racine !== C.racine) m.configurer({ racine: C.racine }); return m; }
function P() { return mod('panneau'); }
function version(t) { return t === null || t === undefined ? null : crypto.createHash('sha1').update(String(t)).digest('hex').slice(0, 16); }
function DOS() { return F('js', 'plugins'); }

// ── les noms ────────────────────────────────────────────────────────────────
// un plugin neuf : un nom que RPG Maker, Windows et le jeu en ligne acceptent tous
function nomNeufValide(n) { return /^[A-Za-z][A-Za-z0-9_]{1,59}$/.test(n || ''); }
// un plugin qui existe : exactement un fichier du dossier (même « DoubleX RMMV … »)
function fichierDe(nom) {
    nom = String(nom || '');
    if (!nom || /[\\\/]|\.\./.test(nom)) throw erreur('Nom de plugin invalide.');
    var f = path.join(DOS(), nom + '.js');
    if (!fs.existsSync(f)) throw erreur('Le plugin « ' + nom + ' » n\'existe pas.', 404);
    var vrai = fs.readdirSync(DOS()).find(function (x) { return x === nom + '.js'; });
    if (!vrai) throw erreur('Le plugin « ' + nom + ' » n\'existe pas (majuscules ?).', 404);
    return f;
}
function existeSansCasse(nom) { var k = (nom + '.js').toLowerCase(); return fs.readdirSync(DOS()).some(function (x) { return x.toLowerCase() === k; }); }

// ── compiler ────────────────────────────────────────────────────────────────
function compiler(code, nom) {
    try { new vm.Script(String(code), { filename: (nom || 'plugin') + '.js' }); return null; }
    catch (e) {
        var m = /\.js:(\d+)/.exec(String(e.stack || '')), ligne = m ? Number(m[1]) : null;
        var lignes = String(code).split('\n');
        return { message: String(e.message), ligne: ligne, texte: ligne ? (lignes[ligne - 1] || '').slice(0, 160) : '' };
    }
}

// ── les branchements : « A.prototype.b = function », et l'ancienne gardée ? ─
var MOTEUR = /^(Game_\w+|Scene_\w+|Window_\w+|Sprite\w*|Spriteset_\w+|BattleManager|SceneManager|DataManager|ImageManager|AudioManager|SoundManager|TextManager|ConfigManager|StorageManager|PluginManager|Bitmap|Graphics|Input|TouchInput|WindowLayer|Tilemap|ShaderTilemap|Weather|ImageCache|JsonEx|Utils)\b/;
function sansCommentaires(code) {
    // garde la place (les numéros de ligne) : chaque caractère d'un commentaire devient un espace
    return String(code).replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ' '); })
        .replace(/(^|[^:\\'"])\/\/[^\n]*/g, function (m, a) { return a + m.slice(a.length).replace(/[^\n]/g, ' '); });
}
function ligneDe(texte, i) { var n = 1; for (var k = 0; k < i; k++) if (texte.charCodeAt(k) === 10) n++; return n; }
function corpsDe(texte, i) {
    // le corps de la fonction qui commence à i (la 1re accolade, puis l'accolade qui la ferme)
    var a = texte.indexOf('{', i); if (a < 0) return '';
    var n = 0;
    for (var k = a; k < texte.length && k < a + 200000; k++) {
        var ch = texte[k];
        if (ch === '{') n++; else if (ch === '}') { n--; if (!n) return texte.slice(a, k + 1); }
    }
    return texte.slice(a);
}
// les fonctions que le moteur de MV définit (js/rpg_*.js) : remplacer l'une d'elles sans la rappeler perd ce qu'elle faisait
var cacheMoteur = null;
function duMoteur() {
    if (cacheMoteur) return cacheMoteur;
    var s = {}, re = /(^|[^\w$.])((?:[A-Z][\w$]*)(?:\.prototype)?\.[\w$]+)\s*=\s*function\b/g, m;
    try { fs.readdirSync(F('js')).filter(function (n) { return /^rpg_\w+\.js$/.test(n); }).forEach(function (n) {
        var x = sansCommentaires(lireTexte(F('js', n))); while ((m = re.exec(x))) s[m[2]] = 1; }); } catch (e) { }
    return (cacheMoteur = s);
}
function branchements(code) {
    var t = sansCommentaires(code), res = [], m;
    var re = /(^|[^\w$.])((?:[A-Z][\w$]*)(?:\.prototype)?\.[\w$]+)\s*=\s*function\b/g;
    while ((m = re.exec(t))) {
        var cible = m[2], i = m.index + m[1].length;
        if (!MOTEUR.test(cible)) continue;
        // l'ancienne est-elle gardée ? « var _x = Cible; » ou « Cible.call / .apply » plus haut dans le fichier
        var esc = cible.replace(/[.$]/g, function (c) { return '\\' + c; });
        var avant = t.slice(0, i);
        var garde = new RegExp('=\\s*' + esc + '\\s*[;,\\n)]').test(avant) || new RegExp(esc + '\\.(call|apply)\\(').test(corpsDe(t, i));
        res.push({ cible: cible, ligne: ligneDe(t, i), garde: garde, corps: corpsDe(t, i) });
    }
    return res;
}

// ── la carte des branchements de tous les plugins allumés (pour « qui écrase qui ») ──
var cacheCarte = null;
function signatureDossier() {
    var parts = [];
    try { parts.push(fs.statSync(F('js', 'plugins.js')).mtimeMs); } catch (e) { }
    fs.readdirSync(DOS()).forEach(function (n) { if (/\.js$/i.test(n)) { var s = fs.statSync(path.join(DOS(), n)); parts.push(n + s.mtimeMs + ':' + s.size); } });
    return parts.join('|');
}
function carte() {
    var sig = signatureDossier();
    if (cacheCarte && cacheCarte.sig === sig) return cacheCarte;
    var liste = P().lirePlugins().liste, par = {}, ordre = {};
    liste.forEach(function (p, i) {
        if (!p || !p.name || /^▬/.test(p.name) || p.name in ordre) return;
        ordre[p.name] = { i: i, actif: !!p.status };
        var f = path.join(DOS(), p.name + '.js'); if (!fs.existsSync(f)) return;
        branchements(lireTexte(f)).forEach(function (b) { (par[b.cible] = par[b.cible] || []).push({ plugin: p.name, i: i, actif: !!p.status, garde: b.garde, ligne: b.ligne }); });
    });
    cacheCarte = { sig: sig, par: par, ordre: ordre, liste: liste };
    return cacheCarte;
}
// ce que ce plugin (à sa place dans la liste, ou au bout s'il n'est pas inscrit) écrase, et qui écrase le sien
function ecrasements(nom, code) {
    var k = carte(), moi = k.ordre[nom] ? k.ordre[nom].i : 1e9, efface = [], effacePar = [];
    branchements(code).forEach(function (b) {
        var autres = (k.par[b.cible] || []).filter(function (x) { return x.plugin !== nom && x.actif; });
        if (!b.garde) autres.filter(function (x) { return x.i < moi; }).forEach(function (x) { efface.push({ cible: b.cible, ligne: b.ligne, plugin: x.plugin }); });
        // plus bas dans la liste, un plugin qui remplace sans rappeler : le tien disparaît
        var apres = autres.filter(function (x) { return x.i > moi && !x.garde; });
        if (apres.length) effacePar.push({ cible: b.cible, ligne: b.ligne, plugin: apres[0].plugin, saLigne: apres[0].ligne });
    });
    return { efface: efface, effacePar: effacePar };
}

// ── les signes : ce qui pourrait être mieux ─────────────────────────────────
var PAR_IMAGE = /(^|\.)(update\w*|render\w*|_update\w*)$/;
var LOURD = [
    [/\.refresh\(\)/, 'redessine une fenêtre entière (refresh)'],
    [/JSON\.(parse|stringify)\(/, 'copie des données en JSON'],
    [/new Bitmap\(/, 'crée une image (new Bitmap)'],
    [/\$data\w+\.(forEach|filter|map|find|some|every)\(/, 'parcourt toute une partie de la base ($data…)'],
    [/ImageManager\.load\w*\(/, 'demande une image (ImageManager.load…)'],
    [/document\.(getElement|querySelector)/, 'cherche dans la page (document…)']
];
function entete(code) {
    var b = P().blocsDe(String(code)), a = P().analyser(b.principal || '');
    return { desc: a.desc || '', auteur: a.auteur || '', aide: a.aide || '', params: a.params || [], aUnBloc: /\/\*:/.test(code) };
}
function existaitAvant(nom, cible) {
    if (duMoteur()[cible]) return true;
    var k = carte(), moi = k.ordre[nom] ? k.ordre[nom].i : 1e9;
    return (k.par[cible] || []).some(function (x) { return x.plugin !== nom && x.actif && x.i < moi; });
}
function signes(nom, code) {
    var s = [];
    function dire(sorte, grave, ligne, texte, conseil) { s.push({ sorte: sorte, grave: !!grave, ligne: ligne || null, texte: texte, conseil: conseil || '' }); }
    var c = compiler(code, nom);
    if (c) dire('ne se compile pas', true, c.ligne, c.message + (c.texte ? ' — « ' + c.texte.trim() + ' »' : ''), 'Le jeu s\'arrêterait au chargement de ce plugin. Regarde la ligne indiquée (souvent une parenthèse, une accolade ou une virgule).');
    var e = entete(code);
    if (!e.aUnBloc) dire('pas d\'en-tête', false, 1, 'Aucun bloc « /*: … */ » : RPG Maker ne montrera ni description, ni réglages, ni aide.', 'Ajoute un en-tête (le modèle de « ✚ Créer » en écrit un).');
    else if (!e.desc) dire('pas de description', false, 1, 'L\'en-tête n\'a pas de @plugindesc : le gestionnaire de plugins n\'affichera rien.', 'Ajoute « * @plugindesc … » au début de l\'en-tête.');
    var corps = sansCommentaires(code), apresEntete = String(code).replace(/\/\*:[\s\S]*?\*\//g, '');
    var parents = {}; e.params.forEach(function (p) { if (p.parent) parents[p.parent] = 1; });
    e.params.forEach(function (p) {
        // un titre de groupe (« ═══ L'HIVER ═══ », le @parent des autres) n'est pas un réglage à lire
        if (!p.nom || parents[p.nom] || /[═=─▬]{2}|^\s*[-=═─▬]/.test(p.nom)) return;
        var esc = p.nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (!new RegExp('[\'"]' + esc + '[\'"]|\\.' + esc + '\\b').test(apresEntete))
            dire('réglage jamais lu', false, null, 'Le réglage « ' + p.nom + ' » est dans l\'en-tête, mais le code ne le lit nulle part.', 'Lis-le avec PluginManager.parameters(\'' + nom + '\')[\'' + p.nom + '\'], ou retire-le de l\'en-tête.');
    });
    branchements(code).forEach(function (b) {
        if (!b.garde && existaitAvant(nom, b.cible)) dire('remplace sans rappeler', false, b.ligne, b.cible + ' est remplacée sans garder la version d\'avant : ce que les plugins chargés avant y avaient mis est perdu.', 'Garde l\'ancienne (« var _ancienne = ' + b.cible + '; ») et rappelle-la dans la tienne (« _ancienne.apply(this, arguments); »). Si c\'est voulu, laisse.');
        if (PAR_IMAGE.test(b.cible)) LOURD.forEach(function (l) {
            if (l[0].test(b.corps)) dire('travaille à chaque image', false, b.ligne, b.cible + ' tourne à chaque image (60 fois par seconde) et ' + l[1] + '.', 'Ne le fais que quand quelque chose a changé (garde la dernière valeur et compare), ou une fois de temps en temps.');
        });
    });
    var lignes = corps.split('\n');
    lignes.forEach(function (l, i) {
        if (/\bconsole\.log\(/.test(l)) dire('trace oubliée', false, i + 1, 'Un console.log reste dans le code.', 'Utile pour chercher un bug ; à retirer ensuite (il ralentit un peu et encombre la console).');
        if (/(^|[^\w.$])eval\(/.test(l)) dire('eval', false, i + 1, 'eval() exécute un texte comme du code.', 'Ça marche, mais une faute dans le texte ne se voit qu\'en jeu. Préfère une fonction quand c\'est possible.');
    });
    if (!/\(\s*function\s*\(|\(\s*\(\s*\)\s*=>/.test(corps) && /^var\s+[\w$]+/m.test(corps) && !/^\s*var\s+Imported\b/m.test(corps))
        dire('variables globales', false, null, 'Le code n\'est pas fermé dans « (function () { … })(); » : ses variables se mêlent à celles des autres plugins.', 'Entoure le code d\'une fonction, comme le modèle de « ✚ Créer ».');
    try {
        var x = ecrasements(nom, code);
        x.efface.forEach(function (y) { dire('efface un autre plugin', false, y.ligne, 'Ta version de ' + y.cible + ' efface celle de ' + y.plugin + ' (chargé avant toi) : son ajout ne fait plus rien.', 'Rappelle la version d\'avant dans la tienne, ou vérifie que c\'est voulu.'); });
        x.effacePar.forEach(function (y) { dire('effacé par un autre plugin', true, y.ligne, y.plugin + ' (chargé après toi) remplace ' + y.cible + ' sans rappeler la version d\'avant : la tienne ne sert à rien.', 'Place ton plugin après ' + y.plugin + ' dans la liste (🧩 Plugins), ou change l\'autre pour qu\'il rappelle la version d\'avant.'); });
    } catch (err) { }
    return s;
}

// ── expliquer : chaque partie du code en français ───────────────────────────
var CONNUES = {
    'Game_Action.prototype.apply': 'le moment où une action touche sa cible (dégâts, états, effets)',
    'Game_Action.prototype.makeDamageValue': 'le calcul des dégâts d\'une action',
    'Game_Action.prototype.executeDamage': 'le moment où les dégâts sont retirés des PV',
    'Game_Action.prototype.evalDamageFormula': 'la formule de dégâts de la base de données',
    'BattleManager.startBattle': 'le début d\'un combat',
    'BattleManager.startInput': 'le moment où le joueur choisit les actions du tour',
    'BattleManager.startAction': 'le début de l\'action d\'un combattant',
    'BattleManager.endAction': 'la fin de l\'action d\'un combattant',
    'BattleManager.endTurn': 'la fin d\'un tour de combat',
    'BattleManager.endBattle': 'la fin d\'un combat (victoire, fuite, défaite)',
    'BattleManager.makeActionOrders': 'l\'ordre dans lequel les combattants agissent',
    'Scene_Map.prototype.update': 'chaque image sur la carte (60 fois par seconde)',
    'Scene_Map.prototype.start': 'l\'arrivée sur une carte',
    'Scene_Battle.prototype.update': 'chaque image en combat (60 fois par seconde)',
    'Scene_Battle.prototype.start': 'l\'ouverture de l\'écran de combat',
    'Scene_Boot.prototype.start': 'le démarrage du jeu, juste avant l\'écran titre',
    'Scene_Title.prototype.start': 'l\'écran titre',
    'Game_Interpreter.prototype.pluginCommand': 'les « Commande de plugin » des événements',
    'DataManager.isDatabaseLoaded': 'la base de données chargée (l\'endroit classique pour lire les notes)',
    'DataManager.makeSaveContents': 'ce qui part dans une sauvegarde',
    'DataManager.extractSaveContents': 'le chargement d\'une sauvegarde',
    'Game_Player.prototype.increaseSteps': 'chaque pas du joueur',
    'Game_Party.prototype.gainItem': 'gagner ou perdre un objet, une arme, une armure',
    'Game_Party.prototype.gainGold': 'gagner ou perdre de l\'or',
    'Game_Actor.prototype.levelUp': 'un héros qui monte de niveau',
    'Game_Actor.prototype.paramPlus': 'les bonus de statistiques d\'un héros',
    'Game_BattlerBase.prototype.param': 'la valeur d\'une statistique (PV max, ATQ…)',
    'Game_BattlerBase.prototype.canPaySkillCost': 'peut-il payer une compétence ?',
    'Game_BattlerBase.prototype.paySkillCost': 'payer le coût d\'une compétence',
    'Game_BattlerBase.prototype.skillMpCost': 'le coût en PM d\'une compétence',
    'Game_Battler.prototype.addState': 'poser un état',
    'Game_Battler.prototype.removeState': 'retirer un état',
    'Game_Battler.prototype.onTurnEnd': 'la fin de tour d\'un combattant',
    'Game_Event.prototype.refresh': 'le choix de la page d\'un événement',
    'Game_Event.prototype.start': 'le lancement d\'un événement',
    'Window_Base.prototype.drawText': 'écrire un texte dans une fenêtre',
    'Window_SkillList.prototype.drawItem': 'dessiner une ligne de la liste des compétences',
    'Window_ActorCommand.prototype.makeCommandList': 'les ordres d\'un héros en combat (Attaque, Capacités…)',
    'Window_MenuCommand.prototype.addOriginalCommands': 'ajouter des commandes au menu principal',
    'Sprite_Battler.prototype.update': 'chaque image d\'un combattant à l\'écran'
};
function explication(nom, code) {
    var t = String(code), parts = [], m, sc = sansCommentaires(t);
    function dire(ligne, sorte, titre, texte) { parts.push({ ligne: ligne, sorte: sorte, titre: titre, texte: texte }); }
    var h = /\/\*:[\s\S]*?\*\//.exec(t);
    if (h) {
        var e = entete(t), l0 = ligneDe(t, h.index), l1 = ligneDe(t, h.index + h[0].length);
        dire(l0, 'en-tête', 'L\'en-tête (lignes ' + l0 + ' à ' + l1 + ')', 'RPG Maker lit ce commentaire spécial « /*: … */ » pour le gestionnaire de plugins : @plugindesc est la description' + (e.desc ? ' (« ' + e.desc.slice(0, 80) + ' »)' : '') + ', @author l\'auteur, @param chaque réglage, @help l\'aide. Ce n\'est pas du code : le jeu ne l\'exécute pas.');
        e.params.forEach(function (p) { dire(l0, 'réglage', 'Le réglage « ' + p.nom + ' »', (p.texte ? '« ' + p.texte + ' » · ' : '') + 'type ' + (p.type || 'texte') + (p.defaut !== '' ? ', par défaut ' + p.defaut : '') + '. Dans RPG Maker, il se change dans le gestionnaire de plugins ; ici, dans 🧩 Plugins.'); });
    }
    var re = /\(\s*function\s*\(\s*\)\s*\{/g;
    if ((m = re.exec(sc))) dire(ligneDe(t, m.index), 'enveloppe', '« (function () { … })(); »', 'Le code est fermé dans une fonction qui s\'exécute tout de suite : ses variables restent à lui et ne se mêlent pas à celles des 180 autres plugins.');
    if ((m = /['"]use strict['"]/.exec(sc))) dire(ligneDe(t, m.index), 'enveloppe', '« \'use strict\' »', 'Le mode strict : JavaScript refuse certaines fautes silencieuses (une variable jamais déclarée, par exemple) au lieu de les laisser passer.');
    re = /PluginManager\.parameters\(/g;
    while ((m = re.exec(sc))) dire(ligneDe(t, m.index), 'réglages', 'Il lit ses réglages', 'PluginManager.parameters(\'Nom\') rend les valeurs choisies dans le gestionnaire de plugins, toujours en texte : Number(…) pour un nombre, === \'true\' pour oui / non.');
    re = /(?:var|let|const)\s+([\w$]+)\s*=\s*((?:[A-Z][\w$]*)(?:\.prototype)?\.[\w$]+)\s*;/g;
    while ((m = re.exec(sc))) if (MOTEUR.test(m[2])) dire(ligneDe(t, m.index), 'alias', 'Il garde l\'ancienne version de ' + m[2], 'Avant de la remplacer, il range la version d\'avant dans « ' + m[1] + ' ». C\'est « l\'alias » : la sienne pourra la rappeler (' + m[1] + '.apply(this, arguments)), et les plugins chargés avant gardent ce qu\'ils y avaient mis.');
    branchements(t).forEach(function (b) {
        var connue = CONNUES[b.cible];
        dire(b.ligne, 'branchement', 'Il se branche sur ' + b.cible, (connue ? 'C\'est ' + connue + '. ' : '') + (b.garde ? 'Sa version rappelle celle d\'avant : il ajoute quelque chose sans rien retirer.' : 'Sa version ne rappelle pas celle d\'avant : elle la remplace entièrement.') + (PAR_IMAGE.test(b.cible) ? ' Elle tourne à chaque image : tout ce qu\'elle fait est répété 60 fois par seconde.' : ''));
    });
    var cmds = Object.keys(mod('manuel').commandesDe(t));
    if (cmds.length) dire(null, 'commandes', 'Les commandes de plugin qu\'il comprend', cmds.map(function (x) { return x.toUpperCase(); }).join(', ') + ' — dans un événement : « Commande de plugin », le mot puis ses arguments séparés par des espaces.');
    var bal = {}; re = /meta(?:\.([A-Za-zÀ-ÿ_$][\w$À-ÿ]*)|\[\s*['"]([^'"\n]{1,40})['"]\s*\])/g;
    while ((m = re.exec(sc))) bal[m[1] || m[2]] = bal[m[1] || m[2]] || ligneDe(t, m.index);
    Object.keys(bal).forEach(function (b) { dire(bal[b], 'balise', 'Il lit la balise <' + b + '>', 'MV range chaque balise d\'une note dans « meta » : <' + b + ': 5> devient meta.' + b + ' = " 5" (avec l\'espace : un .trim() le retire), <' + b + '> seul devient true.'); });
    re = /window\.([A-Z][\w$]*)\s*=/g;
    while ((m = re.exec(sc))) dire(ligneDe(t, m.index), 'api', 'Il se montre aux autres sous « ' + m[1] + ' »', 'window.' + m[1] + ' : les autres plugins, les scripts des événements et les bancs peuvent l\'appeler (' + m[1] + '.quelqueChose()).');
    parts.sort(function (a, b) { return (a.ligne || 1e9) - (b.ligne || 1e9); });
    return parts;
}

// ── la liste ────────────────────────────────────────────────────────────────
var cacheListe = null;
function liste() {
    var sig = signatureDossier();
    if (cacheListe && cacheListe.sig === sig) return cacheListe.r;
    var k = carte(), r = [];
    fs.readdirSync(DOS()).filter(function (n) { return /\.js$/.test(n); }).forEach(function (n) {
        var nom = n.slice(0, -3), code = lireTexte(path.join(DOS(), n)), o = k.ordre[nom], e = entete(code);
        r.push({ nom: nom, inscrit: !!o, actif: !!(o && o.actif), place: o ? o.i : null, taille: code.length, lignes: code.split('\n').length,
            desc: e.desc.slice(0, 160), auteur: e.auteur, compile: !compiler(code, nom), ecrit: /createur|Claude|JOKO|Studio/i.test(e.auteur) || !e.auteur });
    });
    r.sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); });
    cacheListe = { sig: sig, r: r };
    return r;
}
function erreursDe(nom) {
    try {
        var m = mod('erreurs').lireMouchard(), k = nom + '.js';
        return (m.erreurs || []).filter(function (e) { return JSON.stringify(e).indexOf(k) >= 0; }).slice(0, 20);
    } catch (e) { return []; }
}
function plugin(nom) {
    var f = fichierDe(nom), code = lireTexte(f), k = carte(), o = k.ordre[nom];
    var b = []; try { b = P().bancsDe(nom).slice(0, 12); } catch (e) { }
    return { nom: nom, code: code, version: version(code), inscrit: !!o, actif: !!(o && o.actif), place: o ? o.i : null,
        entete: entete(code), signes: signes(nom, code), explication: explication(nom, code), erreurs: erreursDe(nom), bancs: b };
}
function verifier(nom, code) {
    code = String(code == null ? '' : code);
    return { compile: compiler(code, nom), entete: entete(code), signes: signes(nom, code), explication: explication(nom, code) };
}

// ── créer : le modèle ───────────────────────────────────────────────────────
var BRANCHES = {
    carte: { cible: 'Scene_Map.prototype.update', titre: 'à chaque image sur la carte', sig: '', ret: false, corps: '// ce qui se fait à chaque image sur la carte (60 fois par seconde : reste léger)' },
    arrivee: { cible: 'Scene_Map.prototype.start', titre: 'en arrivant sur une carte', sig: '', ret: false, corps: '// $gameMap.mapId() : le numéro de la carte' },
    pas: { cible: 'Game_Player.prototype.increaseSteps', titre: 'à chaque pas du joueur', sig: '', ret: false, corps: '// $gameParty.steps() : le nombre de pas depuis le début' },
    debutCombat: { cible: 'BattleManager.startBattle', titre: 'au début d\'un combat', sig: '', ret: false, corps: '// $gameTroop.members() : les ennemis, $gameParty.battleMembers() : l\'équipe' },
    finTour: { cible: 'BattleManager.endTurn', titre: 'à la fin de chaque tour de combat', sig: '', ret: false, corps: '// $gameTroop.turnCount() : le numéro du tour' },
    finCombat: { cible: 'BattleManager.endBattle', titre: 'à la fin d\'un combat', sig: 'result', ret: false, corps: '// result : 0 victoire, 1 fuite, 2 défaite' },
    degats: { cible: 'Game_Action.prototype.makeDamageValue', titre: 'sur les dégâts d\'une action', sig: 'target, critical', ret: true, corps: '// this.subject() : qui frappe, this.item() : la compétence ou l\'objet, target : la cible\n        // resultat = Math.floor(resultat * 1.1);   // par exemple : +10 %' },
    touche: { cible: 'Game_Action.prototype.apply', titre: 'quand une action touche sa cible', sig: 'target', ret: false, corps: '// target.result() : ce qui vient de lui arriver (dégâts, esquive, états)' },
    niveau: { cible: 'Game_Actor.prototype.levelUp', titre: 'quand un héros monte de niveau', sig: '', ret: false, corps: '// this : le héros, this.level : son nouveau niveau' },
    objet: { cible: 'Game_Party.prototype.gainItem', titre: 'quand l\'équipe gagne ou perd un objet', sig: 'item, amount, includeEquip', ret: false, corps: '// item : l\'objet (item.name, item.id), amount : combien (négatif : perdu)' },
    menu: { cible: 'Window_MenuCommand.prototype.addOriginalCommands', titre: 'une commande de plus dans le menu', sig: '', ret: false, corps: '// this.addCommand(\'Mon écran\', \'monEcran\', true);   // puis Scene_Menu : setHandler(\'monEcran\', …)' },
    demarrage: { cible: 'Scene_Boot.prototype.start', titre: 'au démarrage du jeu', sig: '', ret: false, corps: '// la base est chargée : $dataSkills, $dataItems… — l\'endroit pour lire les notes une fois' }
};
var TYPES_PARAM = { nombre: 'number', texte: 'string', ouinon: 'boolean', interrupteur: 'switch', variable: 'variable', note: 'note' };
function echapperCommentaire(s) { return String(s == null ? '' : s).replace(/\*\//g, '* /').replace(/[\r\n]+/g, ' ').trim(); }
function identifiant(s) { return /^[A-Za-z_$][\w$]*$/.test(s); }
function modele(d) {
    d = d || {};
    var nom = String(d.nom || '').trim();
    if (!nomNeufValide(nom)) throw erreur('Le nom : une lettre, puis des lettres, des chiffres ou « _ » (2 à 60), sans espace ni accent — « MonPlugin ». Il devient le nom du fichier et ce que RPG Maker affiche.');
    var desc = echapperCommentaire(d.description) || 'Mon plugin';
    var auteur = echapperCommentaire(d.auteur) || 'JOKO';
    var params = (d.parametres || []).filter(function (p) { return p && String(p.nom || '').trim(); });
    var balises = (d.balises || []).filter(function (b) { return b && String(b.nom || '').trim(); });
    var commandes = (d.commandes || []).filter(function (c) { return c && String(c.mot || '').trim(); });
    var br = (d.branchements || []).filter(function (k) { return BRANCHES[k]; });
    params.forEach(function (p) { if (!identifiant(String(p.nom).trim())) throw erreur('Le réglage « ' + p.nom + ' » : un nom sans espace ni accent (lettres, chiffres, _).'); if (p.type && !TYPES_PARAM[p.type]) throw erreur('Type de réglage inconnu : ' + p.type); });
    balises.forEach(function (b) { if (!/^[A-Za-zÀ-ÿ][\wÀ-ÿ ]{0,30}$/.test(String(b.nom).trim()) || /\s$/.test(b.nom)) throw erreur('La balise « ' + b.nom + ' » : des lettres, des chiffres, des espaces (31 au plus).'); });
    commandes.forEach(function (c) { if (!/^[A-Za-z][A-Za-z0-9_]{1,30}$/.test(String(c.mot).trim())) throw erreur('La commande « ' + c.mot + ' » : un seul mot (lettres, chiffres, _).'); });
    var date = new Date().toISOString().slice(0, 10), L = [];
    L.push('//=============================================================================');
    L.push('// ' + nom + '.js — v1.0 (' + date + ', créé avec l\'atelier de plugins du Studio)');
    L.push('//=============================================================================');
    L.push('/*:');
    L.push(' * @plugindesc v1.0 ' + desc);
    L.push(' * @author ' + auteur);
    params.forEach(function (p) {
        var t = TYPES_PARAM[p.type || 'texte'], def = p.defaut == null ? '' : String(p.defaut);
        if (t === 'number' && def === '') def = '0';
        if (t === 'boolean' && def === '') def = 'true';
        L.push(' *');
        L.push(' * @param ' + String(p.nom).trim());
        L.push(' * @text ' + (echapperCommentaire(p.texte) || String(p.nom).trim()));
        if (p.desc) L.push(' * @desc ' + echapperCommentaire(p.desc));
        L.push(' * @type ' + t);
        if (t === 'boolean') { L.push(' * @on Oui'); L.push(' * @off Non'); }
        L.push(' * @default ' + echapperCommentaire(def));
    });
    L.push(' *');
    L.push(' * @help');
    L.push(' * ' + desc);
    if (balises.length) { L.push(' *'); L.push(' * Balises (dans la note d\'une fiche de la base) :'); balises.forEach(function (b) { L.push(' *   <' + String(b.nom).trim() + ': valeur>   ' + echapperCommentaire(b.aide)); }); }
    if (commandes.length) { L.push(' *'); L.push(' * Commandes de plugin (dans un événement) :'); commandes.forEach(function (c) { L.push(' *   ' + String(c.mot).trim().toUpperCase() + ' …   ' + echapperCommentaire(c.aide)); }); }
    L.push(' */');
    L.push('(function () {');
    L.push('    \'use strict\';');
    L.push('    // ce que les autres plugins, les scripts et les bancs peuvent appeler : ' + nom + '.…');
    L.push('    var ' + nom + ' = window.' + nom + ' = window.' + nom + ' || {};');
    if (params.length) {
        L.push('');
        L.push('    // ── les réglages (le gestionnaire de plugins les donne en texte) ──');
        L.push('    var P = PluginManager.parameters(\'' + nom + '\');');
        L.push('    ' + nom + '.reglages = {');
        params.forEach(function (p, i) {
            var t = TYPES_PARAM[p.type || 'texte'], n = String(p.nom).trim(), def = p.defaut == null ? '' : String(p.defaut), v;
            if (t === 'number' || t === 'switch' || t === 'variable') v = 'Number(P[\'' + n + '\'] || ' + (Number(def) || 0) + ')';
            else if (t === 'boolean') v = 'String(P[\'' + n + '\'] || \'' + (def === 'false' ? 'false' : 'true') + '\') === \'true\'';
            else v = 'String(P[\'' + n + '\'] == null ? ' + JSON.stringify(def) + ' : P[\'' + n + '\'])';
            L.push('        ' + n + ': ' + v + (i < params.length - 1 ? ',' : ''));
        });
        L.push('    };');
    }
    balises.forEach(function (b) {
        var n = String(b.nom).trim(), fn = 'lire' + n.replace(/[^\wÀ-ÿ]/g, '');
        L.push('');
        L.push('    // ── la balise <' + n + ': valeur> : MV la range dans meta (le texte après « : », avec l\'espace) ──');
        L.push('    ' + nom + '.' + fn + ' = function (fiche) {');
        L.push('        var v = fiche && fiche.meta ? fiche.meta[' + JSON.stringify(n) + '] : undefined;');
        L.push('        if (v === undefined) return null;          // pas de balise');
        L.push('        if (v === true) return true;               // <' + n + '> sans valeur');
        L.push('        return String(v).trim();');
        L.push('    };');
    });
    br.forEach(function (k) {
        var b = BRANCHES[k], ancienne = '_' + k;
        L.push('');
        L.push('    // ── ' + b.titre + ' (' + b.cible + ') ──');
        L.push('    // on garde la version d\'avant, et la nôtre la rappelle : les autres plugins gardent la leur');
        L.push('    var ' + ancienne + ' = ' + b.cible + ';');
        L.push('    ' + b.cible + ' = function (' + b.sig + ') {');
        if (b.ret) {
            L.push('        var resultat = ' + ancienne + '.apply(this, arguments);');
            L.push('        ' + b.corps);
            L.push('        return resultat;');
        } else {
            L.push('        ' + ancienne + '.apply(this, arguments);');
            L.push('        ' + b.corps);
        }
        L.push('    };');
    });
    if (commandes.length) {
        L.push('');
        L.push('    // ── les commandes de plugin : « MOT arguments » dans un événement ──');
        L.push('    var _pluginCommand = Game_Interpreter.prototype.pluginCommand;');
        L.push('    Game_Interpreter.prototype.pluginCommand = function (command, args) {');
        L.push('        _pluginCommand.apply(this, arguments);');
        L.push('        var c = String(command).toUpperCase();');
        commandes.forEach(function (cm, i) {
            var mot = String(cm.mot).trim().toUpperCase();
            L.push('        ' + (i ? '} else if' : 'if') + ' (c === \'' + mot + '\') {');
            L.push('            // args[0], args[1]… : les mots après « ' + mot + ' » (du texte : Number(args[0]) pour un nombre)');
        });
        L.push('        }');
        L.push('    };');
    }
    L.push('})();');
    L.push('');
    var code = L.join('\n'), c = compiler(code, nom);
    if (c) throw erreur('Le modèle ne se compile pas (' + c.message + ', ligne ' + c.ligne + ') : un texte du formulaire le casse.', 500);
    return code;
}

// ── écrire ──────────────────────────────────────────────────────────────────
// un seul chemin pour tout ce qui touche un fichier : enregistrer, créer, annuler
//   attendu : la version qu'on croit sur le disque (null : le fichier ne doit pas exister)
//   contenu : le nouveau code (null : ranger le fichier dans les sauvegardes)
function ecrireCode(nom, attendu, contenu, motif, rappel) {
    P().quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant le projet, il pourrait réécrire js/plugins.js). « 🎮 Essayer » marche quand même.', 409));
        try {
            var f = path.join(DOS(), nom + '.js'), existe = fs.existsSync(f);
            var actuel = existe ? lireTexte(f) : null, va = version(actuel);
            if (attendu === null && (existe || existeSansCasse(nom))) throw erreur('Un plugin « ' + nom + ' » existe déjà (aux majuscules près) : rien n\'est écrit. Choisis un autre nom.', 409);
            if (attendu !== null && va !== attendu) throw erreur('« ' + nom + '.js » a changé depuis que tu l\'as ouvert (RPG Maker, un éditeur, une autre page) : rien n\'est écrit. Recharge-le.', 409);
            if (contenu !== null) {
                if (String(contenu).length > 2 * 1024 * 1024) throw erreur('Plus de 2 Mo : refusé.');
                var c = compiler(contenu, nom);
                if (c) throw erreur('Le code ne se compile pas (ligne ' + c.ligne + ' : ' + c.message + ') : rien n\'est écrit. Le jeu s\'arrêterait au chargement.');
                if (actuel === contenu) return rappel(null, { ecrit: false, version: va });
            }
            var copie = existe ? P().copieDeSecours(f, 'atelier', nom) : null;
            if (contenu === null) { if (existe) fs.unlinkSync(f); }   // la copie vient d'être faite : rien n'est perdu
            else fs.writeFileSync(f, contenu);
            var apresCopie = contenu !== null ? P().copieDeSecours(f, 'atelier', nom + '_apres') : null;
            var lot = P().noterHistorique([{ type: 'plugin_code', plugin: nom, avant: va, avantCopie: copie, apres: version(contenu), apresCopie: apresCopie }], motif || ('🛠 ' + nom + '.js'));
            cacheListe = null; cacheCarte = null;
            rappel(null, { ecrit: true, lot: lot, copie: copie, version: version(contenu) });
        } catch (x) { rappel(x); }
    });
}
function enregistrer(d, rappel) {
    try { fichierDe(d.nom); if (typeof d.version !== 'string') throw erreur('La version d\'avant manque (pour vérifier que personne n\'a changé le fichier).'); }
    catch (x) { return rappel(x); }
    ecrireCode(String(d.nom), d.version, String(d.code == null ? '' : d.code), d.motif || ('🛠 ' + d.nom + '.js modifié'), rappel);
}
function creer(d, rappel) {
    var code, nom = String(d && d.nom || '').trim();
    try { code = typeof d.code === 'string' ? d.code : modele(d); if (!nomNeufValide(nom)) throw erreur('Nom invalide : ' + nom); }
    catch (x) { return rappel(x); }
    ecrireCode(nom, null, code, '🛠 Nouveau plugin ' + nom + '.js', function (e, r) {
        if (e) return rappel(e);
        r.code = code; r.nom = nom;
        if (!d.inscrire) return rappel(null, r);
        // inscrit (éteint par défaut) à la fin de la liste — avant CombatFluide, qui doit rester le dernier
        var l = P().lirePlugins().liste, i = l.findIndex(function (p) { return p.name === 'CombatFluide'; });
        var apres = i > 0 ? l[i - 1].name : null;
        P().ecrirePlugins([{ type: 'inscrire', plugin: nom, actif: !!d.allumer, apres: apres }], '🛠 ' + nom + ' inscrit', function (e2, r2) {
            if (e2) { r.inscription = { erreur: e2.message }; return rappel(null, r); }
            r.inscription = { lot: r2.lot }; rappel(null, r);
        });
    });
}
function inscrireAnnulation() {
    P().annulateurs.plugin_code = {
        inverse: function (c) { return { type: 'plugin_code', plugin: c.plugin, avant: c.apres, avantCopie: c.apresCopie, apres: c.avant, apresCopie: c.avantCopie }; },
        ecrire: function (liste, motif, rappel) {
            var c = liste[0]; if (!c) return rappel(null, { ecrit: false });
            var contenu = null;
            if (c.apres !== null) {
                if (!c.apresCopie || !fs.existsSync(c.apresCopie)) return rappel(erreur('La copie de cette version a disparu (Sauvegardes du Studio\\atelier) : impossible d\'annuler.', 409));
                contenu = lireTexte(c.apresCopie);
            }
            ecrireCode(c.plugin, c.avant, contenu, motif, function (e, r) {
                if (e || liste.length < 2) return rappel(e, r);
                inscrireAnnulation(); P().annulateurs.plugin_code.ecrire(liste.slice(1), motif, rappel);
            });
        }
    };
}

// ── l'essai : le jeu avec le brouillon, rien n'est écrit ────────────────────
var essai = null;   // { nom, code, allumer }
function poserEssai(d) {
    var nom = String(d && d.nom || '');
    if (!nomNeufValide(nom) && !fs.existsSync(path.join(DOS(), nom + '.js'))) throw erreur('Nom de plugin invalide.');
    var c = compiler(d.code, nom);
    if (c) throw erreur('Le brouillon ne se compile pas (ligne ' + c.ligne + ' : ' + c.message + ') : le jeu s\'arrêterait au chargement.');
    essai = { nom: nom, code: String(d.code), allumer: d.allumer !== false };
    return { essai: true, adresse: '/api/atelier/essai/index.html' };
}
function pluginsDeLEssai() {
    var t = P().pluginsDeLEssai();   // le brouillon du panneau, s'il y en a un, sinon le vrai plugins.js
    if (!essai || !essai.allumer) return t;
    var a = t.indexOf('['), b = t.lastIndexOf(']'), l = JSON.parse(t.slice(a, b + 1));
    var p = l.find(function (x) { return x.name === essai.nom; });
    if (p) p.status = true;
    else {
        var e = entete(essai.code), params = {}; e.params.forEach(function (x) { params[x.nom] = x.defaut; });
        var i = l.findIndex(function (x) { return x.name === 'CombatFluide'; });
        l.splice(i >= 0 ? i : l.length, 0, { name: essai.nom, status: true, description: e.desc, parameters: params });
    }
    return P().texteDesPlugins(l, '\n');
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); cacheListe = null; cacheCarte = null; inscrireAnnulation(); return C; }, C: C,
    liste: liste, plugin: plugin, verifier: verifier, compiler: compiler, branchements: branchements, signes: signes, explication: explication,
    ecrasements: ecrasements, modele: modele, BRANCHES: BRANCHES, enregistrer: enregistrer, creer: creer, poserEssai: poserEssai,
    pluginsDeLEssai: pluginsDeLEssai, essai: function () { return essai; }, version: version
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(function () { return { plugins: liste(), branchements: Object.keys(BRANCHES).map(function (k) { return { cle: k, titre: BRANCHES[k].titre, cible: BRANCHES[k].cible }; }), types: Object.keys(TYPES_PARAM), essai: essai ? { nom: essai.nom } : null }; });
    if (!post && sous === '/plugin') return sur(function () { return plugin(String(q.get('nom') || '')); });
    if (post && sous === '/verifier') return A.corps(function (d) { A.json(200, verifier(String(d.nom || 'plugin'), d.code)); });
    if (post && sous === '/modele') return A.corps(function (d) { A.json(200, { code: modele(d) }); });
    if (post && sous === '/creer') return A.corps(function (d) { creer(d, A.rappel); });
    if (post && sous === '/enregistrer') return A.corps(function (d) { enregistrer(d, A.rappel); });
    if (post && sous === '/essai') return A.corps(function (d) { A.json(200, poserEssai(d)); });
    var m = /^\/essai\/(.*)$/.exec(sous);
    if (!post && m) {
        var rel = decodeURIComponent(m[1] || 'index.html');
        if (rel === 'js/plugins.js' || (essai && rel === 'js/plugins/' + essai.nom + '.js')) {
            var corps = Buffer.from(rel === 'js/plugins.js' ? pluginsDeLEssai() : essai.code);
            res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Content-Length': corps.length, 'Cache-Control': 'no-store' });
            return res.end(corps);
        }
        return A.servir(C.racine, rel);
    }
    A.json(404, { erreur: 'Inconnu.' });
};
