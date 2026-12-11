// ============================================================================
//  OÙ C'EST UTILISÉ — studio/references.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-11 (« Oui fais 1, 2 et 3 puis le reste »). En lecture seule :
//  pour un interrupteur, une variable, un objet, une arme, une armure, un état,
//  une compétence, un événement commun, une troupe, un ennemi, un héros, une
//  classe ou une carte, chaque endroit du jeu qui s'en sert :
//    · les cartes : conditions des pages, commandes, déplacements ;
//    · les événements communs (leur interrupteur de déclenchement, leur liste) ;
//    · les troupes (membres, conditions, pages) ;
//    · la base (apprentissages, effets, butin, actions des ennemis, traits) ;
//    · les scripts, formules, notes, textes (\V[n]) ;
//    · les plugins allumés : leurs réglages (par leur @type) et leur code.
//  Chaque référence dit OÙ cliquer dans RPG Maker (le format du médecin).
//  Et les signes : lu jamais écrit, écrit jamais lu, allumé jamais éteint,
//  nommé mais servi nulle part, servi mais sans nom, les numéros libres.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); }
function data(n) { var f = F('data', n + '.json'); return fs.existsSync(f) ? lireJ(f) : []; }
var medecin = null;
function ou(lieu) { medecin = medecin || require('./medecin.js'); return medecin.ouCorriger(lieu); }

// ── les genres ──────────────────────────────────────────────────────────────
var GENRES = {
    interrupteur: { titre: 'Interrupteurs', un: 'Interrupteur', ic: '🔘' },
    variable: { titre: 'Variables', un: 'Variable', ic: '🔢' },
    objet: { titre: 'Objets', un: 'Objet', ic: '🧪', base: 'Items' },
    arme: { titre: 'Armes', un: 'Arme', ic: '⚔', base: 'Weapons' },
    armure: { titre: 'Armures', un: 'Armure', ic: '🛡', base: 'Armors' },
    etat: { titre: 'États', un: 'État', ic: '✨', base: 'States' },
    competence: { titre: 'Compétences', un: 'Compétence', ic: '📜', base: 'Skills' },
    evenement: { titre: 'Événements communs', un: 'Événement commun', ic: '⚙', base: 'CommonEvents' },
    troupe: { titre: 'Troupes', un: 'Troupe', ic: '👥', base: 'Troops' },
    ennemi: { titre: 'Ennemis', un: 'Ennemi', ic: '👹', base: 'Enemies' },
    heros: { titre: 'Héros', un: 'Héros', ic: '🧑', base: 'Actors' },
    classe: { titre: 'Classes', un: 'Classe', ic: '🎓', base: 'Classes' },
    carte: { titre: 'Cartes', un: 'Carte', ic: '🗺' },
    animation: { titre: 'Animations', un: 'Animation', ic: '💫', base: 'Animations' }
};
// le sens d'une action, pour les signes
var ECRIT = { allume: 1, eteint: 1, ecrit: 1 }, LU = { lit: 1, condition: 1 };
var MOTS = { allume: 'allume', eteint: 'éteint', ecrit: 'écrit', lit: 'lit', condition: 'condition', donne: 'donne', retire: 'retire',
    appelle: 'appelle', combat: 'combat', transfert: 'transfert', vend: 'vend', butin: 'butin', apprend: 'apprend', oublie: 'oublie',
    pose: 'pose', ote: 'ôte', equipe: 'équipe', mentionne: 'mentionne', reglage: 'réglage d\'un plugin', code: 'code d\'un plugin',
    membre: 'membre', action: 'action', classe: 'classe', anime: 'animation', transforme: 'transforme', rejoint: 'rejoint', quitte: 'quitte' };

// ── l'index : un tableau de références, et par « genre:id » ─────────────────
var cache = null;
function signature() {
    var s = [];
    ['data', path.join('js', 'plugins')].forEach(function (d) {
        var dd = F(d); if (!fs.existsSync(dd)) return;
        fs.readdirSync(dd).forEach(function (f) { var st = fs.statSync(path.join(dd, f)); s.push(f + st.mtimeMs + ':' + st.size); });
    });
    var p = F('js', 'plugins.js'); if (fs.existsSync(p)) s.push('p' + fs.statSync(p).mtimeMs);
    return s.join('|');
}
function index() {
    var sig = signature();
    if (cache && cache.sig === sig) return cache;
    cache = construire(); cache.sig = sig;
    return cache;
}

function construire() {
    var refs = [];
    var par = {};
    function ref(genre, id, lieu, action, texte, extra) {
        id = Number(id);
        if (!(id > 0) || !GENRES[genre]) return;
        var r = { g: genre, id: id, lieu: lieu, action: action, texte: texte ? String(texte).slice(0, 180) : '' };
        if (extra) Object.keys(extra).forEach(function (k) { r[k] = extra[k]; });
        refs.push(r);
        (par[genre + ':' + id] = par[genre + ':' + id] || []).push(r);
    }
    var sys = data('System');
    var infos = data('MapInfos');

    // ── les scripts, formules, notes, textes ────────────────────────────────
    var SCRIPT = [
        [/\$gameSwitches\.setValue\(\s*(\d+)\s*,\s*(true|false)/g, 'interrupteur', function (m) { return m[2] === 'true' ? 'allume' : 'eteint'; }],
        [/\$gameSwitches\.setValue\(\s*(\d+)\s*,\s*(?!true|false)/g, 'interrupteur', 'ecrit'],
        [/\$gameSwitches\.value\(\s*(\d+)/g, 'interrupteur', 'lit'],
        [/\$gameVariables\.setValue\(\s*(\d+)/g, 'variable', 'ecrit'],
        [/\$gameVariables\.value\(\s*(\d+)/g, 'variable', 'lit'],
        [/\$gameVariables\._data\[\s*(\d+)\s*\]\s*(?:[-+*\/%]?=(?!=)|\+\+|--)/g, 'variable', 'ecrit'],
        [/\$gameVariables\._data\[\s*(\d+)\s*\](?!\s*(?:[-+*\/%]?=(?!=)|\+\+|--))/g, 'variable', 'lit'],
        [/\$dataItems\[\s*(\d+)\s*\]/g, 'objet', 'mentionne'],
        [/\$dataWeapons\[\s*(\d+)\s*\]/g, 'arme', 'mentionne'],
        [/\$dataArmors\[\s*(\d+)\s*\]/g, 'armure', 'mentionne'],
        [/\$dataSkills\[\s*(\d+)\s*\]/g, 'competence', 'mentionne'],
        [/\$dataStates\[\s*(\d+)\s*\]/g, 'etat', 'mentionne'],
        [/\$dataEnemies\[\s*(\d+)\s*\]/g, 'ennemi', 'mentionne'],
        [/\$dataTroops\[\s*(\d+)\s*\]/g, 'troupe', 'mentionne'],
        [/\$dataClasses\[\s*(\d+)\s*\]/g, 'classe', 'mentionne'],
        [/\$dataCommonEvents\[\s*(\d+)\s*\]/g, 'evenement', 'mentionne'],
        [/\$gameActors\.actor\(\s*(\d+)\s*\)/g, 'heros', 'mentionne'],
        [/\.addState\(\s*(\d+)\s*\)/g, 'etat', 'pose'],
        [/\.removeState\(\s*(\d+)\s*\)/g, 'etat', 'ote'],
        [/\.isStateAffected\(\s*(\d+)\s*\)/g, 'etat', 'lit'],
        [/\.(?:learnSkill)\(\s*(\d+)\s*\)/g, 'competence', 'apprend'],
        [/\.(?:hasSkill|isLearnedSkill)\(\s*(\d+)\s*\)/g, 'competence', 'lit'],
        [/reserveCommonEvent\(\s*(\d+)\s*\)/g, 'evenement', 'appelle'],
        [/\.reserveTransfer\(\s*(\d+)\s*,/g, 'carte', 'transfert'],
        [/\.addActor\(\s*(\d+)\s*\)/g, 'heros', 'rejoint'],
        [/\.removeActor\(\s*(\d+)\s*\)/g, 'heros', 'quitte']
    ];
    var FORMULE = [[/\bv\[\s*(\d+)\s*\]/g, 'variable', 'lit']];
    var TEXTE = [[/\\[Vv]\[(\d+)\]/g, 'variable', 'lit'], [/\\[Nn]\[(\d+)\]/g, 'heros', 'mentionne']];
    function scanner(texte, lieu, regles, quoi) {
        if (!texte || typeof texte !== 'string') return;
        regles.forEach(function (r) {
            r[0].lastIndex = 0; var m;
            while ((m = r[0].exec(texte))) {
                var act = typeof r[2] === 'function' ? r[2](m) : r[2];
                var debut = Math.max(0, m.index - 40);
                ref(r[1], m[1], lieu, act, (quoi ? quoi + ' : ' : '') + texte.slice(debut, m.index + m[0].length + 40).replace(/\s+/g, ' ').trim());
            }
        });
    }
    function toutScript(t, lieu, quoi) { scanner(t, lieu, SCRIPT, quoi); }
    // les notes : une balise dont la clé nomme un genre, avec des numéros
    var CLES = [[/switch|interrupteur/i, 'interrupteur'], [/variable/i, 'variable'], [/state|[ée]tat/i, 'etat'],
        [/skill|comp[ée]tence/i, 'competence'], [/common ?event|[ée]v[ée]nement commun/i, 'evenement'], [/troop|troupe/i, 'troupe'],
        [/enemy|ennemi/i, 'ennemi'], [/\bitem\b|objet/i, 'objet'], [/weapon|\barme\b/i, 'arme'], [/armor|armure/i, 'armure']];
    function note(texte, lieu) {
        if (!texte) return;
        toutScript(texte, lieu, 'note');
        scanner(texte, lieu, FORMULE, 'note');
        var re = /<([^<>:\n]{1,40}):\s*([^<>\n]{1,80})>/g, m;
        while ((m = re.exec(texte))) {
            var cle = m[1], val = m[2];
            if (!/^\s*\d+(\s*[,\s]\s*\d+)*\s*$/.test(val) && !/^\s*\d+\s*(?:to|à|-)\s*\d+\s*$/i.test(val)) continue;
            for (var i = 0; i < CLES.length; i++) if (CLES[i][0].test(cle)) {
                nombres(val).forEach(function (n) { ref(CLES[i][1], n, lieu, 'mentionne', 'note : ' + m[0]); });
                break;
            }
        }
    }
    function nombres(v) {
        var r = /^\s*(\d+)\s*(?:to|à|-)\s*(\d+)\s*$/i.exec(v);
        if (r) { var a = +r[1], b = +r[2], o = []; for (var k = a; k <= b && o.length < 200; k++) o.push(k); return o; }
        return String(v).match(/\d+/g).map(Number);
    }

    // ── une liste de commandes ──────────────────────────────────────────────
    function liste(list, lieuDe) {
        (list || []).forEach(function (c, li) {
            var p = c.parameters || [], L = lieuDe(li);
            switch (c.code) {
            case 401: case 405: scanner(p[0], L, TEXTE, 'texte'); break;
            case 102: (p[0] || []).forEach(function (t) { scanner(t, L, TEXTE, 'choix'); }); break;
            case 111:
                switch (p[0]) {
                case 0: ref('interrupteur', p[1], L, 'condition', 'Si l\'interrupteur est ' + (p[2] === 0 ? 'ON' : 'OFF')); break;
                case 1: ref('variable', p[1], L, 'condition', 'Si la variable…'); if (p[2] === 1) ref('variable', p[3], L, 'condition', 'comparée à cette variable'); break;
                case 4: ref('heros', p[1], L, 'condition', 'Si le héros…');
                    if (p[2] === 2) ref('classe', p[3], L, 'condition', 'Si le héros est de cette classe');
                    if (p[2] === 3) ref('competence', p[3], L, 'condition', 'Si le héros connaît la compétence');
                    if (p[2] === 4) ref('arme', p[3], L, 'condition', 'Si le héros porte l\'arme');
                    if (p[2] === 5) ref('armure', p[3], L, 'condition', 'Si le héros porte l\'armure');
                    if (p[2] === 6) ref('etat', p[3], L, 'condition', 'Si le héros a l\'état'); break;
                case 5: if (p[2] === 1) ref('etat', p[3], L, 'condition', 'Si l\'ennemi a l\'état'); break;
                case 8: ref('objet', p[1], L, 'condition', 'Si l\'équipe a l\'objet'); break;
                case 9: ref('arme', p[1], L, 'condition', 'Si l\'équipe a l\'arme'); break;
                case 10: ref('armure', p[1], L, 'condition', 'Si l\'équipe a l\'armure'); break;
                case 12: toutScript(p[1], L, 'condition script'); scanner(p[1], L, FORMULE); break;
                }
                break;
            case 117: ref('evenement', p[0], L, 'appelle', 'Appeler l\'événement commun'); break;
            case 121:
                for (var s = p[0]; s <= p[1] && s - p[0] < 1000; s++) ref('interrupteur', s, L, p[2] === 0 ? 'allume' : 'eteint', (p[2] === 0 ? 'ON' : 'OFF') + (p[0] !== p[1] ? ' (de ' + p[0] + ' à ' + p[1] + ')' : ''));
                break;
            case 122:
                for (var v = p[0]; v <= p[1] && v - p[0] < 1000; v++) ref('variable', v, L, 'ecrit', ['=', '+=', '-=', '×=', '÷=', '%='][p[2]] + ' ' + ['constante ' + p[4], 'variable ' + p[4], 'hasard', 'donnée du jeu', 'script'][p[3]] + (p[0] !== p[1] ? ' (de ' + p[0] + ' à ' + p[1] + ')' : ''));
                if (p[3] === 1) ref('variable', p[4], L, 'lit', 'lue pour la variable ' + p[0]);
                if (p[3] === 3) {
                    var gt = ['objet', 'arme', 'armure', 'heros', null, null, null, null][p[4]];
                    if (gt) ref(gt, p[5], L, 'lit', 'nombre / donnée lu dans une variable');
                }
                if (p[3] === 4) { toutScript(p[4], L, 'variable par script'); scanner(p[4], L, FORMULE); }
                break;
            case 103: case 104: ref('variable', p[0], L, 'ecrit', c.code === 103 ? 'Saisie d\'un nombre' : 'Sélection d\'objet'); break;
            case 285: ref('variable', p[0], L, 'ecrit', 'Lire une info de la case'); if (p[2] === 1) { ref('variable', p[3], L, 'lit', 'x'); ref('variable', p[4], L, 'lit', 'y'); } break;
            case 125: if (p[1] === 1) ref('variable', p[2], L, 'lit', 'or : la quantité'); break;
            case 126: case 127: case 128:
                ref(c.code === 126 ? 'objet' : c.code === 127 ? 'arme' : 'armure', p[0], L, p[1] === 0 ? 'donne' : 'retire', (p[1] === 0 ? '+ ' : '− ') + (p[2] === 0 ? p[3] : 'variable ' + p[3]));
                if (p[2] === 1) ref('variable', p[3], L, 'lit', 'la quantité');
                break;
            case 129: ref('heros', p[0], L, p[1] === 0 ? 'rejoint' : 'quitte', p[1] === 0 ? 'Rejoint l\'équipe' : 'Quitte l\'équipe'); break;
            case 201:
                if (p[0] === 0) ref('carte', p[1], L, 'transfert', 'Transfert vers (' + p[2] + ', ' + p[3] + ')', { x: p[2], y: p[3] });
                else { ref('variable', p[1], L, 'lit', 'Transfert : la carte'); ref('variable', p[2], L, 'lit', 'Transfert : x'); ref('variable', p[3], L, 'lit', 'Transfert : y'); }
                break;
            case 202: if (p[1] === 0) ref('carte', p[2], L, 'transfert', 'Véhicule placé'); else [p[2], p[3], p[4]].forEach(function (x) { ref('variable', x, L, 'lit', 'Véhicule placé'); }); break;
            case 203: if (p[1] === 1) { ref('variable', p[2], L, 'lit', 'Placer un événement : x'); ref('variable', p[3], L, 'lit', 'Placer un événement : y'); } break;
            case 231: case 232: if (p[3] === 1) { ref('variable', p[4], L, 'lit', 'Image : x'); ref('variable', p[5], L, 'lit', 'Image : y'); } break;
            case 212: case 337: ref('animation', p[1], L, 'anime', 'Montrer l\'animation'); break;
            case 301:
                if (p[0] === 0) ref('troupe', p[1], L, 'combat', 'Combat');
                else if (p[0] === 1) ref('variable', p[1], L, 'lit', 'Combat : la troupe');
                break;
            case 302: case 605:
                ref(['objet', 'arme', 'armure'][p[0]], p[1], L, 'vend', 'Boutique' + (p[2] === 1 ? ' · prix ' + p[3] : ''));
                break;
            case 311: case 312: case 326: case 315: case 316:
                if (p[0] === 0) ref('heros', p[1], L, 'mentionne', 'Changer ' + ({ 311: 'les PV', 312: 'les PM', 326: 'les PT', 315: 'l\'expérience', 316: 'le niveau' })[c.code]); else ref('variable', p[1], L, 'lit', 'le héros');
                if (p[3] === 1) ref('variable', p[4], L, 'lit', 'la quantité');
                break;
            case 313:
                if (p[0] === 0) ref('heros', p[1], L, 'mentionne', 'Changer un état'); else ref('variable', p[1], L, 'lit', 'le héros');
                ref('etat', p[3], L, p[2] === 0 ? 'pose' : 'ote', p[2] === 0 ? 'Ajouter l\'état' : 'Retirer l\'état');
                break;
            case 314: if (p[0] === 0) ref('heros', p[1], L, 'mentionne', 'Tout soigner'); else ref('variable', p[1], L, 'lit', 'le héros'); break;
            case 317: if (p[0] === 0) ref('heros', p[1], L, 'mentionne', 'Changer un paramètre'); else ref('variable', p[1], L, 'lit', 'le héros'); if (p[4] === 1) ref('variable', p[5], L, 'lit', 'la quantité'); break;
            case 318:
                if (p[0] === 0) ref('heros', p[1], L, 'mentionne', 'Changer une compétence'); else ref('variable', p[1], L, 'lit', 'le héros');
                ref('competence', p[3], L, p[2] === 0 ? 'apprend' : 'oublie', p[2] === 0 ? 'Apprendre' : 'Oublier');
                break;
            case 319: ref('heros', p[0], L, 'mentionne', 'Changer l\'équipement'); if (p[2]) ref(p[1] === 1 ? 'arme' : 'armure', p[2], L, 'equipe', 'Équiper'); break;
            case 320: case 322: case 324: case 325: ref('heros', p[0], L, 'mentionne', ({ 320: 'Changer le nom', 322: 'Changer l\'image', 324: 'Changer le surnom', 325: 'Changer le profil' })[c.code]); scanner(p[1], L, TEXTE); break;
            case 321: ref('heros', p[0], L, 'mentionne', 'Changer la classe'); ref('classe', p[1], L, 'classe', 'Changer la classe'); break;
            case 331: case 332: case 342: if (p[2] === 1) ref('variable', p[3], L, 'lit', 'la quantité'); break;
            case 333: ref('etat', p[2], L, p[1] === 0 ? 'pose' : 'ote', (p[1] === 0 ? 'Ajouter' : 'Retirer') + ' l\'état à l\'ennemi'); break;
            case 336: ref('ennemi', p[1], L, 'transforme', 'Transformer l\'ennemi'); break;
            case 339: ref('competence', p[2], L, 'action', 'Forcer l\'action'); if (p[0] === 1) ref('heros', p[1], L, 'mentionne', 'Forcer l\'action'); break;
            case 355: case 655: toutScript(p[0], L, 'script'); scanner(p[0], L, FORMULE); break;
            case 205: route(p[1], L); break;
            }
        });
    }
    function route(r, L) {
        (r && r.list || []).forEach(function (mc) {
            var q = mc.parameters || [];
            if (mc.code === 27) ref('interrupteur', q[0], L, 'allume', 'Déplacement : interrupteur ON');
            if (mc.code === 28) ref('interrupteur', q[0], L, 'eteint', 'Déplacement : interrupteur OFF');
            if (mc.code === 45) toutScript(q[0], L, 'déplacement script');
        });
    }

    // ── les cartes ─────────────────────────────────────────────────────────
    var cartes = [];
    infos.forEach(function (mi) {
        if (!mi) return;
        var f = F('data', 'Map' + String(mi.id).padStart(3, '0') + '.json');
        if (!fs.existsSync(f)) return;
        var m; try { m = lireJ(f); } catch (e) { return; }
        cartes.push({ id: mi.id, nom: mi.name });
        var LC = 'Carte ' + mi.id + ' « ' + mi.name + ' »';
        note(m.note, LC);
        (m.encounterList || []).forEach(function (en) { ref('troupe', en.troopId, LC, 'combat', 'Rencontre aléatoire'); });
        (m.events || []).forEach(function (e) {
            if (!e) return;
            note(e.note, LC + ' év.' + e.id + ' « ' + e.name + ' »');
            (e.pages || []).forEach(function (pg, pi) {
                var base = LC + ' év.' + e.id + ' « ' + e.name + ' » p' + (pi + 1);
                var co = pg.conditions || {};
                if (co.switch1Valid) ref('interrupteur', co.switch1Id, base, 'condition', 'Condition de la page');
                if (co.switch2Valid) ref('interrupteur', co.switch2Id, base, 'condition', 'Condition de la page');
                if (co.variableValid) ref('variable', co.variableId, base, 'condition', 'Condition de la page : ≥ ' + co.variableValue);
                if (co.itemValid) ref('objet', co.itemId, base, 'condition', 'Condition de la page');
                if (co.actorValid) ref('heros', co.actorId, base, 'condition', 'Condition de la page');
                if (pg.moveType === 3) route(pg.moveRoute, base);
                liste(pg.list, function (li) { return base + ' ligne ' + (li + 1); });
            });
        });
    });
    var LS = 'Système';
    if (sys.startMapId) ref('carte', sys.startMapId, LS, 'transfert', 'Départ du jeu');
    (sys.partyMembers || []).forEach(function (a) { ref('heros', a, LS, 'rejoint', 'Équipe de départ'); });
    infos.forEach(function (mi) { if (mi && mi.parentId) ref('carte', mi.parentId, 'Carte ' + mi.id + ' « ' + mi.name + ' »', 'mentionne', 'Carte fille'); });

    // ── les événements communs ─────────────────────────────────────────────
    data('CommonEvents').forEach(function (ce) {
        if (!ce) return;
        var L = 'Événement commun ' + ce.id + ' « ' + ce.name + ' »';
        if (ce.trigger > 0) { ref('interrupteur', ce.switchId, L, 'condition', ce.trigger === 1 ? 'Démarrage automatique tant qu\'il est ON' : 'Processus parallèle tant qu\'il est ON');
            ref('evenement', ce.id, L, 'appelle', 'Il se lance seul (' + (ce.trigger === 1 ? 'démarrage automatique' : 'processus parallèle') + ') quand l\'interrupteur ' + ce.switchId + ' est ON'); }
        liste(ce.list, function (li) { return 'Événement commun ' + ce.id + ' « ' + ce.name + ' » ligne ' + (li + 1); });
    });
    // ── les troupes ────────────────────────────────────────────────────────
    data('Troops').forEach(function (t) {
        if (!t) return;
        var L = 'Troupe ' + t.id + ' « ' + t.name + ' »';
        (t.members || []).forEach(function (mb) { ref('ennemi', mb.enemyId, L, 'membre', 'Dans la troupe'); });
        (t.pages || []).forEach(function (pg, pi) {
            var co = pg.conditions || {}, b = L + ' p' + (pi + 1);
            if (co.switchValid) ref('interrupteur', co.switchId, b, 'condition', 'Condition de la page');
            if (co.actorValid) ref('heros', co.actorId, b, 'condition', 'Condition de la page');
            liste(pg.list, function (li) { return b + ' ligne ' + (li + 1); });
        });
    });

    // ── la base ────────────────────────────────────────────────────────────
    function traits(ts, L) {
        (ts || []).forEach(function (t) {
            if (t.code === 13 || t.code === 14) ref('etat', t.dataId, L, 'mentionne', t.code === 13 ? 'Trait : taux d\'état' : 'Trait : résiste à l\'état');
            if (t.code === 32) ref('etat', t.dataId, L, 'pose', 'Trait : état à l\'attaque');
            if (t.code === 35) ref('competence', t.dataId, L, 'mentionne', 'Trait : compétence d\'attaque');
            if (t.code === 43) ref('competence', t.dataId, L, 'apprend', 'Trait : ajoute la compétence');
            if (t.code === 44) ref('competence', t.dataId, L, 'mentionne', 'Trait : scelle la compétence');
        });
    }
    function effets(es, L) {
        (es || []).forEach(function (e) {
            if (e.code === 21) ref('etat', e.dataId, L, 'pose', 'Effet : ajoute l\'état');
            if (e.code === 22) ref('etat', e.dataId, L, 'ote', 'Effet : retire l\'état');
            if (e.code === 43) ref('competence', e.dataId, L, 'apprend', 'Effet : apprend');
            if (e.code === 44) ref('evenement', e.dataId, L, 'appelle', 'Effet : événement commun');
        });
    }
    var etypes = sys.equipTypes || [];
    data('Actors').forEach(function (a) {
        if (!a) return;
        var L = 'Héros ' + a.id + ' « ' + a.name + ' »';
        ref('classe', a.classId, L, 'classe', 'Sa classe');
        (a.equips || []).forEach(function (id, i) { if (id) ref(i === 0 ? 'arme' : 'armure', id, L, 'equipe', 'Équipement de départ (' + (etypes[i + 1] || 'emplacement ' + (i + 1)) + ')'); });
        traits(a.traits, L); note(a.note, L); scanner(a.profile, L, TEXTE);
    });
    data('Classes').forEach(function (c) {
        if (!c) return;
        var L = 'Classe ' + c.id + ' « ' + c.name + ' »';
        (c.learnings || []).forEach(function (l) { ref('competence', l.skillId, L, 'apprend', 'Apprise au niveau ' + l.level); });
        traits(c.traits, L); note(c.note, L);
    });
    [['Skills', 'Compétence'], ['Items', 'Objet']].forEach(function (k) {
        data(k[0]).forEach(function (s) {
            if (!s) return;
            var L = k[1] + ' ' + s.id + ' « ' + s.name + ' »';
            effets(s.effects, L); note(s.note, L);
            if (s.animationId > 0) ref('animation', s.animationId, L, 'anime', 'Son animation');
            if (s.damage && s.damage.formula) { scanner(s.damage.formula, L, FORMULE, 'formule'); toutScript(s.damage.formula, L, 'formule'); }
            scanner(s.description, L, TEXTE);
        });
    });
    [['Weapons', 'Arme'], ['Armors', 'Armure']].forEach(function (k) {
        data(k[0]).forEach(function (w) {
            if (!w) return;
            var L = k[1] + ' ' + w.id + ' « ' + w.name + ' »';
            traits(w.traits, L); note(w.note, L);
            if (w.animationId > 0) ref('animation', w.animationId, L, 'anime', 'Son animation');
        });
    });
    data('Enemies').forEach(function (e) {
        if (!e) return;
        var L = 'Ennemi ' + e.id + ' « ' + e.name + ' »';
        (e.actions || []).forEach(function (a) {
            ref('competence', a.skillId, L, 'action', 'Action (priorité ' + a.rating + ')');
            if (a.conditionType === 4) ref('etat', a.conditionParam1, L, 'condition', 'Action : si l\'état');
            if (a.conditionType === 6) ref('interrupteur', a.conditionParam1, L, 'condition', 'Action : si l\'interrupteur');
        });
        (e.dropItems || []).forEach(function (d) { if (d.kind) ref(['', 'objet', 'arme', 'armure'][d.kind], d.dataId, L, 'butin', 'Butin, 1 sur ' + d.denominator); });
        traits(e.traits, L); note(e.note, L);
    });
    data('States').forEach(function (s) {
        if (!s) return;
        var L = 'État ' + s.id + ' « ' + s.name + ' »';
        traits(s.traits, L); note(s.note, L);
    });

    // ── les plugins allumés : réglages et code ─────────────────────────────
    var TYPE_GENRE = { 'switch': 'interrupteur', variable: 'variable', item: 'objet', weapon: 'arme', armor: 'armure', state: 'etat',
        skill: 'competence', common_event: 'evenement', troop: 'troupe', enemy: 'ennemi', actor: 'heros', 'class': 'classe', animation: 'animation' };
    var panneau = require('./panneau.js');
    if (panneau.C && !panneau.C.racine) panneau.configurer({ racine: C.racine });
    var plug = []; try { plug = panneau.lirePlugins().liste; } catch (e) {}
    plug.forEach(function (pl) {
        if (!pl.status || !pl.name) return;
        var LP = 'Plugin ' + pl.name;
        var an = null; try { an = panneau.annotations(pl.name); } catch (e) {}
        var params = pl.parameters || {};
        if (an) {
            var parNom = {}; an.params.forEach(function (x) { parNom[x.nom] = x; });
            Object.keys(params).forEach(function (k) {
                var d = parNom[k], val = params[k];
                var t = d && d.type ? String(d.type).replace(/\[\]$/, '') : '';
                var g = TYPE_GENRE[t], probable = false;
                if (!g && (!t || t === 'number') && /^\s*\d+\s*$/.test(val || '')) {
                    var nom = k + ' ' + (d ? (d.texte || '') + ' ' + (d.desc || '') : '');
                    if (/interrupteur|switch/i.test(nom)) { g = 'interrupteur'; probable = true; }
                    else if (/\bvariable/i.test(nom) && !/variables? de|nom/i.test(k)) { g = 'variable'; probable = true; }
                }
                if (!g) return;
                var nbs = String(val || '').match(/\d+/g) || [];
                if (nbs.length > 50) return;
                nbs.forEach(function (n) { ref(g, n, LP, 'reglage', 'réglage « ' + ((d && d.texte) || k) + ' »' + (probable ? ' (d\'après son nom)' : '')); });
            });
        }
        var f = F('js', 'plugins', pl.name + '.js');
        if (!fs.existsSync(f)) return;
        var src = fs.readFileSync(f, 'utf8');
        if (src.length > 3e6) return;
        var lignes = src.split('\n');
        lignes.forEach(function (ln, i) {
            if (ln.length > 2000 || !/\$game(Switches|Variables|Actors)|\$data|addState|removeState|isStateAffected|reserveCommonEvent|reserveTransfer|learnSkill|hasSkill/.test(ln)) return;
            var avant = refs.length;
            toutScript(ln, LP + ' ligne ' + (i + 1), 'code');
            for (var k = avant; k < refs.length; k++) refs[k].action = refs[k].action === 'mentionne' ? 'code' : refs[k].action, refs[k].plugin = 1;
        });
    });
    return { refs: refs, par: par, cartes: cartes, sys: sys };
}

// ── les noms ────────────────────────────────────────────────────────────────
function noms(genre, ix) {
    var G = GENRES[genre];
    if (genre === 'interrupteur') return ix.sys.switches || [];
    if (genre === 'variable') return ix.sys.variables || [];
    if (genre === 'carte') { var o = []; ix.cartes.forEach(function (c) { o[c.id] = c.nom; }); return o; }
    return data(G.base).map(function (x) { return x ? x.name || '' : null; });
}

// ── les signes d'un numéro ─────────────────────────────────────────────────
function signes(genre, rs, nom) {
    var s = [];
    var ecrit = rs.some(function (r) { return ECRIT[r.action]; });
    var lu = rs.some(function (r) { return LU[r.action]; });
    var plugin = rs.some(function (r) { return r.action === 'reglage' || r.plugin; });
    if (genre === 'interrupteur' || genre === 'variable') {
        if (!rs.length && nom) s.push({ cle: 'nomme', texte: 'nommé, servi nulle part' });
        if (rs.length && !nom) s.push({ cle: 'sansnom', texte: 'servi, sans nom' });
        if (lu && !ecrit && !plugin) s.push({ cle: 'jamaisecrit', texte: genre === 'interrupteur' ? 'lu, jamais allumé' : 'lue, jamais écrite', alerte: 1 });
        if (ecrit && !lu && !plugin) s.push({ cle: 'jamaislu', texte: genre === 'interrupteur' ? 'allumé, jamais lu' : 'écrite, jamais lue' });
        if (genre === 'interrupteur' && rs.some(function (r) { return r.action === 'allume'; }) && !rs.some(function (r) { return r.action === 'eteint' || r.action === 'ecrit'; }) && !plugin)
            s.push({ cle: 'jamaiseteint', texte: 'allumé, jamais éteint' });
        if (plugin) s.push({ cle: 'plugin', texte: 'un plugin s\'en sert' });
    } else if (genre === 'objet' || genre === 'arme' || genre === 'armure') {
        var source = rs.some(function (r) { return r.action === 'donne' || r.action === 'vend' || r.action === 'butin' || r.action === 'equipe'; });
        if (nom && !source) s.push({ cle: 'sanssource', texte: 'aucune source (ni donné, ni vendu, ni butin)' });
    } else if (genre === 'evenement' || genre === 'troupe') {
        if (nom && !rs.length) s.push({ cle: 'nomme', texte: genre === 'troupe' ? 'jamais combattue' : 'jamais appelé' });
    }
    return s;
}

function resume(genre) {
    var ix = index(), n = noms(genre, ix), out = [];
    var max = n.length - 1;
    Object.keys(ix.par).forEach(function (k) { var p = k.split(':'); if (p[0] === genre) max = Math.max(max, +p[1]); });
    for (var id = 1; id <= max; id++) {
        var rs = ix.par[genre + ':' + id] || [], nom = n[id] || '';
        if (!rs.length && !nom) continue;
        var parAction = {};
        rs.forEach(function (r) { parAction[r.action] = (parAction[r.action] || 0) + 1; });
        out.push({ id: id, nom: nom, n: rs.length, actions: parAction, signes: signes(genre, rs, nom), hors: id >= n.length });
    }
    var libres = [];
    if (genre === 'interrupteur' || genre === 'variable') {
        var deb = 0;
        for (var i = 1; i <= n.length; i++) {
            var libre = i < n.length && !n[i] && !(ix.par[genre + ':' + i] || []).length;
            if (libre && !deb) deb = i;
            if (!libre && deb) { libres.push(deb === i - 1 ? String(deb) : deb + '-' + (i - 1)); deb = 0; }
        }
    }
    return { genre: genre, titre: GENRES[genre].titre, total: n.length - 1, liste: out, libres: libres };
}
function detail(genre, id) {
    var ix = index(), rs = ix.par[genre + ':' + id] || [], n = noms(genre, ix);
    return { genre: genre, id: id, nom: n[id] || '', un: GENRES[genre].un,
        signes: signes(genre, rs, n[id] || ''),
        refs: rs.map(function (r) { return { lieu: r.lieu, ou: ou(r.lieu), action: r.action, mot: MOTS[r.action] || r.action, texte: r.texte, plugin: !!r.plugin || r.action === 'reglage', x: r.x, y: r.y }; }) };
}
function plat(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function chercher(q) {
    var ix = index(); q = plat(q).trim();   // sans accents ni majuscules : « keveratus » trouve Kevératus
    if (!q) return [];
    var out = [];
    Object.keys(GENRES).forEach(function (g) {
        var n = noms(g, ix);
        n.forEach(function (nom, id) {
            if (!id || !nom) return;
            if (plat(nom).indexOf(q) >= 0 || String(id) === q) out.push({ genre: g, id: id, nom: nom, ic: GENRES[g].ic, un: GENRES[g].un, n: (ix.par[g + ':' + id] || []).length });
        });
    });
    return out.slice(0, 200);
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); cache = null; return C; }, C: C,
    index: index, resume: resume, detail: detail, chercher: chercher, GENRES: GENRES,
    vider: function () { cache = null; }
};
module.exports.route = function (req, res, sous, url, A) {
    try {
        var q = url.searchParams || new URLSearchParams(String(url.search || ''));
        if (sous === '/genres') return A.json(200, Object.keys(GENRES).map(function (g) { return { genre: g, titre: GENRES[g].titre, ic: GENRES[g].ic }; }));
        if (sous === '/chercher') return A.json(200, chercher(q.get('q')));
        var g = q.get('genre');
        if (!GENRES[g]) return A.json(400, { erreur: 'Genre inconnu.' });
        if (q.get('id')) return A.json(200, detail(g, Number(q.get('id'))));
        return A.json(200, resume(g));
    } catch (e) { A.ko(e); }
};
