// ═══════════════════════════════════════════════════════════════════════════
//  L'ATELIER DES SÉQUENCES (Studio → 🎬)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-15, après VERAS (un éditeur payant, fait pour un autre moteur
//  de combat que le sien) : « Oui » à la proposition — ses séquences Yanfly
//  (<setup action>, <whole action>, <target action>, <follow action>,
//  <finish action>) en blocs sur une frise, vérifiées, essayées dans le vrai
//  combat, écrites une fiche à la fois.
//
//  Lu comme YEP_BattleEngineCore le lit (processMELODYNotetags,
//  convertSequenceLine) : une ligne « commande: arguments » (le dernier « : »
//  suivi d'une espace sépare), les balises longues ou courtes (<setup>).
//  Une note se découpe en morceaux (du texte, des blocs) qui, recollés,
//  redonnent la note à l'octet près : seule une séquence changée bouge.
//
//    GET  /api/sequences              → les fiches (compétences, objets)
//    GET  /api/sequences/fiche?genre=competence&id=n → ses blocs, vérifiés
//    GET  /api/sequences/catalogue    → les commandes connues (la palette)
//    POST /api/sequences/verifier     → { genre, id, blocs } : les constats
//    POST /api/sequences/ecrire       → { genre, id, avant, blocs, motif }
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function mod(n) { var m = require('./' + n + '.js'); if (!m.C || m.C.racine !== C.racine) m.configurer({ racine: C.racine }); return m; }
function P() { return mod('panneau'); }
var FICHIERS = { competence: 'Skills', objet: 'Items' };
function lireF(n) { var t = lireTexte(F('data', n + '.json')); return { liste: JSON.parse(t), eol: t.indexOf('\r\n') >= 0 ? '\r\n' : '\n' }; }
// en lecture seule : gardé tant que le fichier ne change pas (Animations.json pèse lourd)
var _cache = {};
function lu(n) {
    var f = F('data', n + '.json'), st = fs.statSync(f), k = st.mtimeMs + ':' + st.size, c = _cache[n];
    if (c && c.k === k && c.racine === C.racine) return c.d;
    var d = lireF(n); _cache[n] = { k: k, d: d, racine: C.racine }; return d;
}
function texte(l, eol) { return '[' + eol + l.map(function (x) { return JSON.stringify(x); }).join(',' + eol) + eol + ']'; }

// ── les cinq parties d'une séquence (l'ordre où Yanfly les joue) ───────────
var TYPES = [
    { cle: 'setup', nom: 'Préparation', ouvre: /<(?:SETUP ACTION|setup)>/i, ferme: /<\/(?:SETUP ACTION|setup)>/i, balise: 'setup action', aide: 'Avant tout : le lanceur se prépare, s\'avance, l\'animation de lancement.' },
    { cle: 'whole', nom: 'Toute l\'action', ouvre: /<(?:WHOLE ACTION|whole)>/i, ferme: /<\/(?:WHOLE ACTION|whole)>/i, balise: 'whole action', aide: 'Une seule fois, sur toutes les cibles à la fois (une zone).' },
    { cle: 'target', nom: 'Sur chaque cible', ouvre: /<(?:TARGET ACTION|target)>/i, ferme: /<\/(?:TARGET ACTION|target)>/i, balise: 'target action', aide: 'Une fois par cible, l\'une après l\'autre.' },
    { cle: 'follow', nom: 'Après', ouvre: /<(?:FOLLOW ACTION|follow)>/i, ferme: /<\/(?:FOLLOW ACTION|follow)>/i, balise: 'follow action', aide: 'Après les cibles, avant la fin.' },
    { cle: 'finish', nom: 'Fin', ouvre: /<(?:FINISH ACTION|finish)>/i, ferme: /<\/(?:FINISH ACTION|finish)>/i, balise: 'finish action', aide: 'Le retour : la caméra, la teinte, le lanceur à sa place.' }
];
var TYPE = {}; TYPES.forEach(function (t) { TYPE[t.cle] = t; });

// ── découper une note (comme processMELODYNotetags, dans le même ordre) ─────
function decouper(note) {
    var lignes = String(note || '').split('\n'), morceaux = [], courant = null, ouvert = null;
    function texteM() { if (!courant || courant.sorte !== 'texte') { courant = { sorte: 'texte', lignes: [] }; morceaux.push(courant); } return courant; }
    lignes.forEach(function (l) {
        for (var i = 0; i < TYPES.length; i++) {
            var t = TYPES[i];
            if (t.ouvre.test(l)) {
                if (ouvert) ouvert.fermeture = null;   // un bloc jamais fermé : Yanfly passe au suivant
                ouvert = courant = { sorte: 'bloc', type: t.cle, ouverture: l, fermeture: null, lignes: [] }; morceaux.push(courant); return;
            }
            if (t.ferme.test(l)) {
                if (ouvert && ouvert.type === t.cle) { ouvert.fermeture = l; ouvert = null; courant = null; return; }
                // une fermeture sans son ouverture : Yanfly arrête d'écrire, la ligne reste du texte
                if (ouvert) { ouvert = null; courant = null; }
                texteM().lignes.push(l); return;
            }
        }
        if (ouvert) ouvert.lignes.push(l); else texteM().lignes.push(l);
    });
    return morceaux;
}
function recoller(morceaux) {
    var l = [];
    morceaux.forEach(function (m) {
        if (m.sorte === 'texte') { l.push.apply(l, m.lignes); return; }
        l.push(m.ouverture); l.push.apply(l, m.lignes); if (m.fermeture !== null && m.fermeture !== undefined) l.push(m.fermeture);
    });
    return l.join('\n');
}
function aDesSequences(note) { return decouper(note).some(function (m) { return m.sorte === 'bloc'; }); }

// ── une ligne : comme convertSequenceLine ───────────────────────────────────
function lireLigne(brut) {
    var s = String(brut), m = /[ ]*(.*):[ ](.*)/i.exec(s), cmd, args;
    if (m) { cmd = m[1].trim(); args = m[2].split(',').map(function (a) { return a.trim(); }); }
    else { cmd = s.trim(); args = []; }
    var c = connaitre(cmd);
    return { brut: s, cmd: cmd, args: args, famille: c ? c.famille : (cmd === '' ? 'vide' : 'inconnue'), connue: !!c || cmd === '' };
}

// ── les commandes connues (Yanfly : le moteur, les trois packs, et ce que
//    d'autres plugins du jeu ajoutent) ───────────────────────────────────────
var FAMILLES = {
    animation: { icone: '🎞', nom: 'Animation' }, mouvement: { icone: '🏃', nom: 'Mouvement' }, camera: { icone: '🎥', nom: 'Caméra' },
    ecran: { icone: '🎨', nom: 'Écran' }, son: { icone: '🔊', nom: 'Son' }, attente: { icone: '⏱', nom: 'Attente' },
    coup: { icone: '⚔', nom: 'Le coup' }, systeme: { icone: '⚙', nom: 'Système' }, condition: { icone: '❓', nom: 'Condition' },
    commentaire: { icone: '✎', nom: 'Commentaire' }, inconnue: { icone: '❔', nom: 'Inconnue' }, vide: { icone: '·', nom: 'Ligne vide' }
};
// [motif, famille, modèle pour la palette (ou null), aide]
var CATALOGUE = [
    [/^\/\//, 'commentaire', '// une note pour toi', 'Une ligne qui commence par // : Yanfly ne la joue pas.'],
    [/^ACTION ANIMATION$/, 'animation', 'action animation: targets', 'L\'animation de la compétence, sur les cibles.'],
    [/^ATTACK ANIMATION$/, 'animation', 'attack animation: targets', 'L\'animation de l\'arme du lanceur.'],
    [/^CAST ANIMATION$/, 'animation', 'cast animation', 'L\'animation de lancement (sur le lanceur).'],
    [/^ANIMATION \d+$/, 'animation', 'animation 1: targets', 'Une animation de la base par son numéro.'],
    [/^ENEMY EFFECT$/, 'animation', 'enemy effect: targets, whiten', 'Un effet sur un ennemi (whiten, blink).'],
    [/^MOTION (WALK|STANDBY|CHANT|GUARD|DAMAGE|EVADE|ATTACK|THRUST|SWING|MISSILE|SKILL|SPELL|ITEM|ESCAPE|VICTORY|DYING|ABNORMAL|SLEEP|DEAD)$/, 'mouvement', 'motion attack: user', 'Le geste du combattant (attack, thrust, swing, chant, spell…).'],
    [/^MOTION WAIT$/, 'attente', 'motion wait: user', 'Attendre que son geste finisse.'],
    [/^MOTION \S+$/, 'mouvement', null, 'Un geste que MV ne connaît pas (l\'atelier le dit).'],
    [/^MOVE .+$/, 'mouvement', 'move user: targets, front base, 20', 'Déplacer un combattant (vers une cible, home, forward…).'],
    [/^JUMP .+$/, 'mouvement', 'jump user: 100, 20', 'Un saut (hauteur, images).'],
    [/^FLOAT .+$/, 'mouvement', 'float user: 50, 20', 'Flotter (hauteur, images).'],
    [/^FACE .+$/, 'mouvement', 'face user: targets', 'Se tourner (vers une cible, forward, backward…).'],
    [/^OPACITY .+$/, 'mouvement', 'opacity user: 0%, 20', 'Rendre transparent (0 %) ou visible (100 %).'],
    [/^CAMERA FOCUS$/, 'camera', 'camera focus: targets, front base, 30', 'La caméra sur une cible.'],
    [/^CAMERA (OFFSET|PAN|SCREEN|CLAMP ON|CLAMP OFF)$/, 'camera', 'camera pan: left, 100, 30', 'Décaler, panoramique, un point de l\'écran.'],
    [/^ZOOM$/, 'camera', 'zoom: 150%, 30', 'Zoomer (150 %, en images).'],
    [/^RESET CAMERA$/, 'camera', 'reset camera: 30', 'Remettre la caméra.'],
    [/^RESET ZOOM$/, 'camera', 'reset zoom: 30', 'Remettre le zoom.'],
    [/^TINT SCREEN$/, 'ecran', 'tint screen: dark, 30', 'Teinter l\'écran (normal, dark, sepia, sunset, night, ou r, v, b, gris).'],
    [/^FLASH SCREEN$/, 'ecran', 'flash screen: white, 20', 'Un éclair (white, red, orange…, ou r, v, b, force).'],
    [/^SHAKE SCREEN$/, 'ecran', 'shake screen: 5, 5, 20', 'Faire trembler (force, vitesse, images).'],
    [/^FADE (IN|OUT)$/, 'ecran', 'fade out: 30', 'Fondu au noir, ou retour.'],
    [/^(HIDE|SHOW) BATTLE HUD$/, 'ecran', 'hide battle hud', 'Cacher ou montrer la fenêtre d\'état.'],
    [/^SE$/, 'son', 'se: Attack1, 90, 100, 0', 'Un son (nom, volume, hauteur, balance).'],
    [/^(BGM|BGS|ME)$/, 'son', 'bgm: memorize', 'La musique (stop, memorize, memory, ou un nom).'],
    [/^WAIT$/, 'attente', 'wait: 30', 'Attendre (en images : 60 = 1 seconde).'],
    [/^WAIT FOR (ANIMATION|EFFECT|MOVEMENT|NEW LINE|POPUPS|CAMERA|ZOOM|FLOAT|JUMP|OPACITY)$/, 'attente', 'wait for animation', 'Attendre qu\'une chose finisse.'],
    [/^ANIMATION WAIT$/, 'attente', 'animation wait: 2', 'Attendre la moitié d\'une animation, etc.'],
    [/^ACTION EFFECT$/, 'coup', 'action effect: targets', 'Le coup : dégâts, soins, états de la compétence.'],
    [/^DEATH BREAK$/, 'coup', 'death break', 'Arrêter si la cible est morte.'],
    [/^IMMORTAL$/, 'coup', 'immortal: targets, true', 'Les cibles ne peuvent pas tomber (true), puis de nouveau (false).'],
    [/^(HP|MP|TP) .+$/, 'coup', 'hp +100: user', 'Changer des PV, PM, PT directement.'],
    [/^(ADD|REMOVE)[ _]STATE [\d, ]+$/, 'coup', 'add state 4: targets', 'Poser ou retirer un état.'],
    [/^(ADD|REMOVE) .+ (BUFF|DEBUFF)$/, 'coup', 'add atk buff: targets, 3', 'Un bonus ou un malus.'],
    [/^COLLAPSE$/, 'coup', 'collapse: targets', 'Faire tomber les morts maintenant.'],
    [/^(ADD|CLEAR|FORCE|NULL) ELEMENT$/, 'coup', 'add element: 2', 'Changer l\'élément du coup (YEP_ElementCore).'],
    [/^(DISPLAY ACTION|CLEAR BATTLE LOG|PERFORM START|PERFORM ACTION|PERFORM FINISH|REFRESH STATUS|BREAK ACTION|ACTION COMMON EVENT)$/, 'systeme', 'display action', 'Une étape du moteur (le nom affiché, le journal, les gestes de début et de fin…).'],
    [/^COMMON EVENT$/, 'systeme', 'common event: 1', 'Lancer un événement commun.'],
    [/^EVAL$/, 'systeme', 'eval: user.gainHp(10)', 'Du code JavaScript.'],
    [/^(CHANGE SWITCH|CHANGE VARIABLE|SWITCH) .+$/, 'systeme', 'change switch 1: on', 'Un interrupteur, une variable.'],
    [/^(GAIN|LOSE) .+ \d+$|^GOLD [+-]\d+$/, 'systeme', null, 'Donner ou retirer des objets, de l\'or.'],
    [/^(GLOBAL COOLDOWN|SKILL \d+ COOLDOWN|SKILL TYPE \d+ COOLDOWN|STYPE \d+ COOLDOWN|CTB ORDER|CTB SPEED)$/, 'systeme', null, 'Recharges (SkillCooldowns), ordre du CTB.'],
    [/^(IF .+|ELSE IF .+|ELSE.*|END)$/, 'condition', 'if user.hpRate() < 0.5', 'Une condition : IF …, ELSE, END.']
];
var MOUVEMENTS = ['WALK', 'WAIT', 'STANDBY', 'CHANT', 'GUARD', 'DAMAGE', 'EVADE', 'ATTACK', 'THRUST', 'SWING', 'MISSILE', 'SKILL', 'SPELL', 'ITEM', 'ESCAPE', 'VICTORY', 'DYING', 'ABNORMAL', 'SLEEP', 'DEAD'];
function connaitre(cmd) {
    var u = String(cmd).toUpperCase();
    if (/^\/\//.test(cmd)) return { famille: 'commentaire' };
    for (var i = 0; i < CATALOGUE.length; i++) if (CATALOGUE[i][0].test(u)) return { famille: CATALOGUE[i][1], i: i };
    return null;
}
function catalogue() {
    return {
        types: TYPES.map(function (t) { return { cle: t.cle, nom: t.nom, balise: t.balise, aide: t.aide }; }),
        familles: FAMILLES,
        commandes: CATALOGUE.filter(function (c) { return c[2]; }).map(function (c) { return { famille: c[1], modele: c[2], aide: c[3] }; }),
        motifs: CATALOGUE.map(function (c) { return { re: c[0].source, famille: c[1] }; }),
        mouvements: MOUVEMENTS.map(function (m) { return m.toLowerCase(); }),
        // la séquence que Yanfly joue quand une partie n'est pas écrite (Yanfly.BEC.Default…)
        defaut: {
            setup: ['clear battle log', 'display action', 'immortal: targets, true', 'perform start', 'wait for movement', 'cast animation', 'wait for animation'],
            whole: ['perform action', 'motion wait: user', 'action animation', 'wait for animation', 'action effect', 'death break'],
            target: ['perform action', 'motion wait: user', 'action animation', 'wait for animation', 'action effect', 'death break'],
            follow: [],
            finish: ['immortal: targets, false', 'wait for new line', 'clear battle log', 'perform finish', 'wait for movement', 'wait for effect', 'action common event']
        }
    };
}

// ── les fiches ──────────────────────────────────────────────────────────────
function qui() {
    // qui apprend quoi (par sa classe), pour l'essai
    var A = lu('Actors').liste, Cl = lu('Classes').liste, r = {};
    A.forEach(function (a) {
        if (!a || !a.name) return;
        var c = Cl[a.classId]; if (!c) return;
        c.learnings.forEach(function (l) { (r[l.skillId] = r[l.skillId] || []).push(a.id); });
    });
    return r;
}
function fiches() {
    var qs = qui(), l = [];
    Object.keys(FICHIERS).forEach(function (genre) {
        lireF(FICHIERS[genre]).liste.forEach(function (s) {
            if (!s || !s.name) return;
            var m = decouper(s.note), blocs = m.filter(function (x) { return x.sorte === 'bloc'; });
            var alerte = false; if (blocs.length) { var bb = {}; blocs.forEach(function (b) { if (!bb[b.type]) bb[b.type] = b.lignes; }); alerte = blocs.some(function (b) { return b.fermeture === null; }) || verifier(bb, s).some(function (c) { return c.grave; }); }
            l.push({ genre: genre, id: s.id, nom: s.name, icone: s.iconIndex, sequence: blocs.length > 0, alerte: alerte, parties: blocs.map(function (b) { return b.type; }),
                lignes: blocs.reduce(function (n, b) { return n + b.lignes.length; }, 0), heros: genre === 'competence' ? (qs[s.id] || []) : [], stype: s.stypeId || 0 });
        });
    });
    return l;
}
function entree(genre, id) {
    var n = FICHIERS[genre]; if (!n) throw erreur('Genre inconnu : ' + genre);
    var f = lireF(n), s = f.liste[Number(id)];
    if (!s || !s.name) throw erreur('Pas de ' + (genre === 'objet' ? 'objet' : 'compétence') + ' n° ' + id + '.', 404);
    return { f: f, s: s, fichier: n };
}
function fiche(genre, id) {
    var e = entree(genre, id), s = e.s, morceaux = decouper(s.note), blocs = {};
    morceaux.forEach(function (m) { if (m.sorte === 'bloc' && !blocs[m.type]) blocs[m.type] = m.lignes.slice(); });
    var anim = (lu('Animations').liste[s.animationId] || {});
    return {
        genre: genre, id: s.id, nom: s.name, icone: s.iconIndex, description: s.description, note: s.note, portee: s.scope,
        animation: s.animationId, animationNom: s.animationId < 0 ? 'celle de l\'arme' : (anim.name || ''), repetitions: s.repeats,
        zone: [2, 8, 10].indexOf(s.scope) >= 0, animEntiere: entiere(s),
        blocs: blocs, lignes: Object.keys(blocs).reduce(function (o, k) { o[k] = blocs[k].map(lireLigne); return o; }, {}),
        constats: verifier(blocs, s), heros: genre === 'competence' ? (qui()[s.id] || []) : [],
        nonFermes: morceaux.filter(function (m) { return m.sorte === 'bloc' && m.fermeture === null; }).map(function (m) { return m.type; })
    };
}

// comme DataManager.isWholeAction de Yanfly
function entiere(s) { var A = lu('Animations').liste, an = s.animationId > 0 ? A[s.animationId] : null; return !!an && (an.position === 3 || [2, 8, 10].indexOf(s.scope) >= 0); }

// ── vérifier ────────────────────────────────────────────────────────────────
var _sons = null, _sonsT = 0;
function sons() {
    if (_sons && Date.now() - _sonsT < 10000) return _sons;
    var r = {};
    ['se', 'bgm', 'bgs', 'me'].forEach(function (d) {
        var s = {}; try { fs.readdirSync(F('audio', d)).forEach(function (n) { var m = /^(.*)\.(ogg|m4a)$/i.exec(n); if (m) s[m[1]] = 1; }); } catch (e) {}
        r[d] = s;
    });
    _sons = r; _sonsT = Date.now(); return r;
}
function verifier(blocs, s) {
    var A = lu('Animations').liste, ST = lu('States').liste, CE = lu('CommonEvents').liste, so = sons(), c = [];
    function dire(type, i, grave, t) { c.push({ type: type, ligne: i, grave: grave, texte: t }); }
    var immortelVrai = null, immortelFaux = false, camera = null, remise = false, si = 0;
    TYPES.forEach(function (T) {
        var l = blocs[T.cle]; if (!l) return;
        var siBloc = 0;
        l.forEach(function (brut, i) {
            var x = lireLigne(brut), u = x.cmd.toUpperCase(), a0 = (x.args[0] || '').trim(), m;
            if (x.famille === 'commentaire' || x.famille === 'vide') return;
            if (!x.connue && /:/.test(x.cmd) && connaitre(x.cmd.split(':')[0].trim())) return dire(T.cle, i, true, 'La ligne contient un autre « : » suivi d\'une espace : Yanfly coupe au dernier, lit la commande « ' + x.cmd.slice(0, 40) + '… » et ne fait rien. Enlève l\'espace après les « : » du milieu (« name:\"X\" »).');
            if (!x.connue) return dire(T.cle, i, false, '« ' + x.cmd + ' » : une commande que ni Yanfly ni un plugin du jeu ne connaît — elle ne fera rien.');
            if ((m = /^ANIMATION (\d+)$/.exec(u)) && !A[Number(m[1])]) dire(T.cle, i, true, 'L\'animation n° ' + m[1] + ' n\'existe pas.');
            if ((m = /^ANIMATION (\d+)$/.exec(u)) && A[Number(m[1])] && !A[Number(m[1])].name) dire(T.cle, i, false, 'L\'animation n° ' + m[1] + ' est vide (sans nom).');
            if ((m = /^(?:ADD|REMOVE)[ _]STATE ([\d, ]+)$/.exec(u))) m[1].split(',').forEach(function (n) { n = Number(n.trim()); if (n && !ST[n]) dire(T.cle, i, true, 'L\'état n° ' + n + ' n\'existe pas.'); });
            if (u === 'COMMON EVENT' && !CE[Number(a0)]) dire(T.cle, i, true, 'L\'événement commun n° ' + a0 + ' n\'existe pas.');
            if (/^(SE|BGM|BGS|ME)$/.test(u) && a0 && !/^(STOP|MEMORIZE|MEMORY|PLAY .*)$/i.test(a0)) {
                var dos = u.toLowerCase();
                if (!so[dos][a0]) {
                    var proche = Object.keys(so[dos]).find(function (n) { return n.toLowerCase() === a0.toLowerCase(); });
                    dire(T.cle, i, true, proche ? 'Le son « ' + a0 + ' » s\'écrit « ' + proche + ' » (en ligne, les majuscules comptent).' : 'Le son « ' + a0 + ' » n\'est pas dans audio/' + dos + '.');
                }
            }
            if ((m = /^MOTION (.+)$/.exec(u)) && u !== 'MOTION WAIT' && MOUVEMENTS.indexOf(m[1]) < 0) dire(T.cle, i, false, '« ' + m[1].toLowerCase() + ' » n\'est pas un geste de MV : ' + MOUVEMENTS.join(', ').toLowerCase() + '.');
            if (u === 'IMMORTAL') { if (/true/i.test(x.args[1] || '')) immortelVrai = immortelVrai || { type: T.cle, i: i }; else if (/false/i.test(x.args[1] || '')) immortelFaux = true; }
            if (/^(CAMERA (FOCUS|OFFSET|PAN|SCREEN)|ZOOM)$/.test(u)) camera = camera || { type: T.cle, i: i };
            if (/^(RESET CAMERA|RESET ZOOM)$/.test(u)) remise = true;
            if (u === 'EVAL') { var code = x.brut.slice(x.brut.indexOf(':') + 1); try { new Function('user', 'target', 'targets', 'item', 'skill', code); } catch (e) { dire(T.cle, i, true, 'Le code ne se compile pas : ' + e.message); } }
            if (/^IF /.test(u)) { siBloc++; var cond = x.brut.trim().slice(3); try { new Function('return (' + cond + ');'); } catch (e) { dire(T.cle, i, true, 'La condition ne se compile pas : ' + e.message); } }
            if (u === 'END') siBloc--;
            if (/^WAIT$/.test(u) && !(Number(a0) >= 0)) dire(T.cle, i, true, '« wait » attend un nombre d\'images.');
        });
        if (siBloc > 0) dire(T.cle, l.length - 1, true, siBloc + ' « IF » sans son « END » dans cette partie.');
        if (siBloc < 0) dire(T.cle, l.length - 1, true, 'Un « END » de trop dans cette partie.');
    });
    // immortel : la Fin par défaut le retire ; une Fin écrite doit le faire
    if (immortelVrai && blocs.finish && !immortelFaux)
        dire(immortelVrai.type, immortelVrai.i, true, '« immortal: targets, true » sans « immortal: targets, false » : la Fin est écrite et ne le retire pas — la cible ne pourra plus tomber pendant ce coup.');
    if (camera && !remise)
        dire(camera.type, camera.i, false, 'La caméra bouge (ou zoome) et n\'est jamais remise : ajoute « reset camera » et « reset zoom » dans la Fin.');
    // comme DataManager.setDefaultActions : la partie non écrite garde son défaut, et le défaut frappe
    if (s && (blocs.target || blocs.whole) && !(blocs.target && blocs.whole)) {
        var enEntier = entiere(s);
        var frappe = function (l) { return (l || []).some(function (x) { return /^\s*action effect\b/i.test(x); }); };
        var degats = s.damage && s.damage.type > 0, suite = degats ? ' — ses dégâts (ou son soin) comptent deux fois.' : ' — ici sans dégâts : seuls ses effets sont posés deux fois.';
        if (blocs.target && enEntier && frappe(blocs.target)) dire('target', 0, degats, 'Pour Yanfly, cette compétence se joue « en entier » (son animation vise l\'écran, ou c\'est une zone) : sans partie « Toute l\'action » écrite, il joue aussi la sienne par défaut, qui frappe — le coup part deux fois' + suite + ' Ajoute une partie « Toute l\'action » vide.');
        if (blocs.whole && !enEntier && frappe(blocs.whole)) dire('whole', 0, degats, 'Pour Yanfly, cette compétence se joue « cible par cible » : sans partie « Sur chaque cible » écrite, il joue aussi la sienne par défaut, qui frappe — le coup part deux fois' + suite + ' Ajoute une partie « Sur chaque cible » vide.');
    }
    return c;
}

// ── écrire ──────────────────────────────────────────────────────────────────
//  blocs : { setup: [lignes] | null, … } — null (ou absent) : la partie n'est
//  pas écrite (Yanfly joue son défaut) ; [] : une partie vide (rien du tout).
function noteAvec(note, blocs) {
    var morceaux = decouper(note), vus = {};
    morceaux = morceaux.filter(function (m) {
        if (m.sorte !== 'bloc') return true;
        var b = blocs[m.type];
        if (b === null || b === undefined || vus[m.type]) return false;   // retiré (ou un second bloc du même nom)
        vus[m.type] = 1; m.lignes = b.slice(); if (m.fermeture === null) m.fermeture = '</' + TYPE[m.type].balise + '>';
        return true;
    });
    // les parties neuves, à la suite, dans l'ordre de Yanfly
    var neufs = TYPES.filter(function (t) { return Array.isArray(blocs[t.cle]) && !vus[t.cle]; });
    if (neufs.length) {
        var dernier = morceaux[morceaux.length - 1];
        // une note qui finit par une ligne vide la garde à la fin
        if (dernier && dernier.sorte === 'texte' && dernier.lignes.length && dernier.lignes[dernier.lignes.length - 1] === '' && morceaux.length) {
            var vide = dernier.lignes.pop(); if (!dernier.lignes.length) morceaux.pop();
            neufs.forEach(function (t) { morceaux.push({ sorte: 'bloc', type: t.cle, ouverture: '<' + t.balise + '>', fermeture: '</' + t.balise + '>', lignes: blocs[t.cle].slice() }); });
            morceaux.push({ sorte: 'texte', lignes: [vide] });
        } else {
            if (!morceaux.length) morceaux.push({ sorte: 'texte', lignes: [] });
            neufs.forEach(function (t) { morceaux.push({ sorte: 'bloc', type: t.cle, ouverture: '<' + t.balise + '>', fermeture: '</' + t.balise + '>', lignes: blocs[t.cle].slice() }); });
            if (morceaux[0].sorte === 'texte' && !morceaux[0].lignes.length) morceaux.shift();
        }
    }
    return recoller(morceaux);
}
function blocsValides(blocs) {
    if (!blocs || typeof blocs !== 'object') throw erreur('Les blocs manquent.');
    Object.keys(blocs).forEach(function (k) {
        if (!TYPE[k]) throw erreur('Partie inconnue : « ' + k + ' ».');
        var b = blocs[k]; if (b === null) return;
        if (!Array.isArray(b)) throw erreur('La partie « ' + TYPE[k].nom + ' » doit être une liste de lignes.');
        if (b.length > 400) throw erreur('La partie « ' + TYPE[k].nom + ' » a plus de 400 lignes.');
        b.forEach(function (l) {
            if (typeof l !== 'string') throw erreur('Une ligne doit être du texte.');
            if (/[\r\n]/.test(l)) throw erreur('Une ligne ne peut pas contenir de retour à la ligne.');
            TYPES.forEach(function (t) { if (t.ouvre.test(l) || t.ferme.test(l)) throw erreur('Une ligne ne peut pas être une balise de séquence (« ' + l.trim() + ' »).'); });
        });
    });
}
function ecrireNote(genre, id, avant, apres, motif, rappel, sansVerif) {
    P().quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant le projet, il réécrirait ' + FICHIERS[genre] + '.json et ta séquence serait perdue). « 🎮 Essayer » marche quand même.', 409));
        try {
            var e = entree(genre, id), s = e.s;
            if (typeof avant === 'string' && s.note !== avant) throw erreur('La note de « ' + s.name + ' » a changé depuis que tu l\'as ouverte (RPG Maker, ou une autre page) : rien n\'est écrit. Recharge.', 409);
            if (s.note === apres) return rappel(null, { ecrit: false });
            var f0 = F('data', e.fichier + '.json'), copie = P().copieDeSecours(f0, 'sequences', e.fichier);
            var ancienne = s.note; s.note = apres;
            fs.writeFileSync(f0, texte(e.f.liste, e.f.eol));
            var lot = P().noterHistorique([{ type: 'sequence', genre: genre, id: s.id, nom: s.name, avant: ancienne, apres: apres }], motif || ('🎬 La séquence de « ' + s.name + ' »'));
            rappel(null, { ecrit: true, lot: lot, copie: copie, note: apres });
        } catch (x) { rappel(x); }
    });
}
function ecrire(d, rappel) {
    try {
        var genre = String(d.genre || ''), e = entree(genre, d.id);
        if (typeof d.avant !== 'string') throw erreur('La note d\'avant manque (pour vérifier que personne ne l\'a changée).');
        blocsValides(d.blocs);
        var apres = noteAvec(e.s.note, d.blocs);
        var graves = verifier(blocsDe(apres), e.s).filter(function (x) { return x.grave && /compile/.test(x.texte); });
        if (graves.length) throw erreur('Du code ne se compile pas : ' + graves[0].texte + ' Corrige avant d\'enregistrer.');
    } catch (x) { return rappel(x); }
    ecrireNote(genre, d.id, d.avant, apres, d.motif, rappel);
}
function blocsDe(note) { var b = {}; decouper(note).forEach(function (m) { if (m.sorte === 'bloc' && !b[m.type]) b[m.type] = m.lignes; }); return b; }
function inscrireAnnulation() {
    P().annulateurs.sequence = {
        inverse: function (c) { return { type: 'sequence', genre: c.genre, id: c.id, nom: c.nom, avant: c.apres, apres: c.avant }; },
        ecrire: function (liste, motif, rappel) {
            var c = liste[0]; if (!c) return rappel(null, { ecrit: false });
            ecrireNote(c.genre, c.id, c.avant, c.apres, motif, function (e, r) {
                if (e || liste.length < 2) return rappel(e, r);
                inscrireAnnulation(); P().annulateurs.sequence.ecrire(liste.slice(1), motif, rappel);
            });
        }
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); inscrireAnnulation(); return C; }, C: C,
    TYPES: TYPES, decouper: decouper, recoller: recoller, lireLigne: lireLigne, connaitre: connaitre, catalogue: catalogue,
    fiches: fiches, fiche: fiche, verifier: verifier, noteAvec: noteAvec, blocsDe: blocsDe, ecrire: ecrire, aDesSequences: aDesSequences
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(fiches);
    if (!post && sous === '/catalogue') return sur(catalogue);
    if (!post && sous === '/fiche') return sur(function () { return fiche(String(q.get('genre') || 'competence'), Number(q.get('id'))); });
    if (post && sous === '/verifier') return A.corps(function (d) {
        try { blocsValides(d.blocs); var e = entree(String(d.genre || ''), d.id); var b = {}; Object.keys(d.blocs).forEach(function (k) { if (d.blocs[k]) b[k] = d.blocs[k]; });
            A.json(200, { constats: verifier(b, e.s), note: noteAvec(e.s.note, d.blocs) }); } catch (x) { A.ko(x); }
    });
    if (post && sous === '/ecrire') return A.corps(function (d) { ecrire(d, A.rappel); });
    A.json(404, { erreur: 'Inconnu.' });
};
