//=============================================================================
// MahoragaBoss.js — v4.3
// Kevératus Vultric : la Proie, la Roue des trois arts, la Bête et sa Soif, le Sceau.
//=============================================================================
/*:
 * @target MV
 * @plugindesc v4.3 ■ Kevératus Vultric (<Mahoraga>) : la Roue s'adapte aux
 * trois arts — chaque art qui le touche tourne d'un cran ; adapté, il répond.
 * Au-dessus de 50 %, la Proie : chaque tour il en choisit une, qui doit se
 * garder ou être frappée. Sous 50 %, la Bête, sans prévenir : deux actions par
 * tour, la Roue plus vite, et sa Soif monte jusqu'à ce qu'on brise sa Charge.
 * Sous 20 %, le Sceau : il ne tombe plus, et il est adapté — plus à vos
 * techniques : à vous, chacun ; tenir 8 tours, et il est scellé dans son
 * Chapitre (la victoire).
 * @author pour JOKO
 *
 * @param crans
 * @text La Roue : dégâts reçus à chaque cran
 * @default 1, 0.7, 0.4, 0.1
 * @desc Le premier coup d'un art, puis le 2e, le 3e… Le dernier cran = « ADAPTÉ » : il répond.
 *
 * @param cransBete
 * @text La Roue de la Bête : dégâts reçus à chaque cran
 * @default 1, 0.5, 0.1
 * @desc Sous le seuil de la Bête, elle s'adapte plus vite.
 *
 * @param cransSceau
 * @text Le Sceau : dégâts reçus de chaque personne, coup après coup
 * @default 0.1
 * @desc Par héros, plus par art. « 0.1 » : adapté à chacun dès le Sceau. « 1, 0.1 » : le premier coup de chacun passe.
 *
 * @param seuilBete
 * @text La Bête sous (% de ses PV)
 * @type number
 * @min 1
 * @max 99
 * @default 50
 *
 * @param actionsBete
 * @text La Bête : actions par tour
 * @type number
 * @min 1
 * @default 2
 *
 * @param seuilSceau
 * @text Le Sceau sous (% de ses PV)
 * @type number
 * @min 1
 * @max 99
 * @desc La phase 3 : il ne peut plus tomber, il est adapté à chaque
 * personne (plus aux arts), et le Sceau se forme.
 * @default 20
 *
 * @param toursSceau
 * @text Le Sceau : tours à tenir
 * @type number
 * @min 1
 * @desc Tenus jusqu'au bout, il est scellé dans son Chapitre : la victoire.
 * @default 8
 *
 * @param actionsSceau
 * @text Le Sceau : actions par tour
 * @type number
 * @min 1
 * @max 9
 * @default 2
 *
 * @param sonSceau
 * @text Son — le Sceau commence
 * @type file
 * @dir audio/se/
 * @require 1
 * @default Earth5
 *
 * @param sonCoeur
 * @text Son — chaque tour du Sceau
 * @type file
 * @dir audio/se/
 * @require 1
 * @desc Le cœur de la pompe qui bat encore.
 * @default HeartBeat-1shot
 *
 * @param sonScelle
 * @text Son — scellé
 * @type file
 * @dir audio/se/
 * @require 1
 * @default Key
 *
 * @param forceProie
 * @text Sa force — phase 1, la Proie (%)
 * @type number
 * @min 1
 * @desc Ses coups sur les héros au-dessus de 50 %. 100 = la formule telle
 * quelle. JOKO (2026-12-09) : « au début 7 […] après 13-12 […] phase 3
 * complètement libre » : 70.
 * @default 70
 *
 * @param forceBete
 * @text Sa force — phase 2, la Bête (%)
 * @type number
 * @min 1
 * @desc Ses coups sur les héros sous 50 %, avant le Sceau (la Soif s'y ajoute).
 * @default 125
 *
 * @param force
 * @text Sa force — phase 3, le Sceau (%)
 * @type number
 * @min 1
 * @desc Ses coups sur les héros pendant le Sceau : « complètement libre ».
 * @default 170
 *
 * @param proie
 * @text La Proie (phase 1)
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 *
 * @param etatProie
 * @text État de la Proie
 * @type state
 * @default 284
 *
 * @param proieForce
 * @text La Proie punie : force du Croc (%)
 * @type number
 * @min 1
 * @default 150
 *
 * @param croc
 * @text Le Croc (compétence)
 * @type skill
 * @default 1322
 *
 * @param sansPrevenir
 * @text Sans prévenir (à 50 %)
 * @type boolean
 * @on Oui
 * @off Non
 * @desc À la bascule, La Faim frappe tout le groupe tout de suite, sans lui coûter son tour.
 * @default true
 *
 * @param faim
 * @text La Faim (compétence)
 * @type skill
 * @default 1324
 *
 * @param soif
 * @text La Soif : % de plus par tour (phase 2)
 * @type number
 * @min 0
 * @desc Ses coups montent de ceci à chaque fin de tour de la Bête ; briser sa Charge la fait retomber. 0 = pas de Soif.
 * @default 15
 *
 * @param soifMax
 * @text La Soif : tours comptés au plus
 * @type number
 * @min 1
 * @default 10
 *
 * @param reponse
 * @text Sa Réponse (compétence)
 * @type skill
 * @default 1325
 * @desc Ce qu'il lance sur celui qui le frappe avec un art auquel il est adapté.
 *
 * @param rupture
 * @text Briser son élan : × le seuil de rupture des boss
 * @default 3
 * @desc ScenesDeBoss : pendant sa Charge, il faut lui faire (seuil × ceci) % de ses PV max pour que Déchaîné n'ait pas lieu. 0 = insécable.
 *
 * @param traque
 * @text État de la Traque
 * @type state
 * @default 278
 * @desc Ses coups « Chasse » vont d'abord sur qui le porte.
 *
 * @param sonRoue
 * @text Son — la Roue tourne
 * @type file
 * @dir audio/se
 * @require 1
 * @default devine-wheel-adapting
 *
 * @param sonAdapte
 * @text Son — adapté
 * @type file
 * @dir audio/se
 * @require 1
 * @default mahoraga-devine-wheel-adapting-sound
 *
 * @param sonBete
 * @text Son — la Bête
 * @type file
 * @dir audio/se
 * @require 1
 * @default Monster5
 *
 * @help
 * ============================================================================
 *  KEVÉRATUS VULTRIC — l'ancien chef des chasseurs
 * ============================================================================
 * JOKO (docs/EMPIRE_DU_CORPS.md) : « il s'adapte à n'importe quoi pour en
 * réduire les effets, afin de survivre » — « Dans le jeu, cela se traduit par
 * une baisse de dégâts à chaque fois qu'il est touché. » Puis (2026-11-03) :
 * Kevératus Vultric ; la Roue s'adapte aux trois arts ; à 50 %, la Bête ; un
 * jeu d'attaques neuf.
 *
 * UNE RÈGLE : LA ROUE
 *  Chaque art qui le touche tourne d'un cran (une fois par action) :
 *    Voies (le Mouvement), Paroles, Runes (l'Écrit) — les menus du combat.
 *  ×1, puis ×0,7, ×0,4, puis ADAPTÉ (×0,1) : il RÉPOND à qui l'a frappé avec
 *  cet art (sa Réponse), à chaque fois. Un art qu'il n'a pas vu de tout un
 *  tour perd un cran. Varier les arts, c'est la clé. Un objet, un coup sans
 *  art passent sans tourner la Roue.
 *
 * PHASE 1 : LA PROIE (au-dessus de 50 %, v4.1)
 *  Son texte : « le plus fort des chasseurs ». JOKO (2026-12-09) : « Bien
 *  plus dur et Bien plus violent […] phase 1 et 2 c'e un combat ultra intense
 *  et intéressant », puis : la Proie, la Soif monte, sans prévenir.
 *  Chaque tour, il choisit sa proie (le Traqué, sinon le plus blessé ; jamais
 *  seiryu) : l'état « 🎯 Sa proie ». Si elle agit — tout sauf la Garde —, il
 *  la frappe aussitôt du Croc ×1,5, sans perdre son tour, une fois par tour.
 *  Une action forcée (une riposte) ne compte pas.
 *
 * SA FORCE MONTE D'UNE PHASE À L'AUTRE (v4.2)
 *  JOKO (2026-12-09), après l'avoir joué : « plus de 10 minutes […] j'ai
 *  même pas réussi à passer la phase 1 […] il était juste plus sauvage […]
 *  logiquement, ça va être l'inverse. Au début, il y avait 7 de base, ça va.
 *  Après, 13-12, ok. Et en phase 3, il est complètement libre ». Ses coups
 *  sur les héros : la Proie 70 % (forceProie), la Bête 125 % (forceBete, la
 *  Soif par-dessus), le Sceau 170 % (force). La Proie reste : il est sauvage,
 *  pas écrasant.
 *
 * PHASE 2 : LA BÊTE (sous 50 %)
 *  La Bible : « La Bête : l'instinct dévore la personne. » Son texte : « sans
 *  prévenir, il se transforma en monstre » : à la bascule, trois griffures
 *  traversent l'écran et La Faim frappe tout le groupe, sans lui coûter son
 *  tour. Il agit deux fois par tour, sa Roue s'adapte en deux coups (×1,
 *  ×0,5, ADAPTÉ), et SA SOIF MONTE : +15 % à ses coups à chaque fin de tour
 *  (10 tours comptés au plus), jusqu'à ce qu'on brise sa ⚡ Charge — elle
 *  retombe à zéro. Au Sceau, elle ne monte plus (la rupture la calme encore).
 *
 * UNE FIN : LE SCEAU (sous 20 %, v4.0)
 *  JOKO (2026-12-09) : « une troisième phase oui il s'adapte en continu la
 *  roue tourne constamment le seule moyen de gagné et de durer assez
 *  longtemps pour le scellé dans sont Chapitre a nouveau car si Donovano
 *  l'avait battu c'est pas car il est plus fort mais car il a annulé son
 *  pouvoir » — puis : phases par PV, puis le Sceau ; la Roue tourne seule en
 *  phase 3 seulement.
 *  Il ne tombe jamais sous 1 PV (avant le Sceau non plus : un très gros coup
 *  l'y amène, il ne le tue pas). Sous 20 % : le Sceau. Frapper
 *  sert encore à briser son élan (Déchaîné : la rupture compte les dégâts
 *  portés, pas les PV perdus). Après 8 fins de tour, il est scellé : il
 *  s'effondre, c'est la victoire.
 *
 * ADAPTÉ À LA PERSONNE (le Sceau, v4.3)
 *  JOKO (2026-12-09) : « Au début, il s'adapte petit à petit. Et deuxième
 *  phase, il commence à s'adapter encore plus vite. Et troisième phase, là,
 *  il est complètement adapté, mais cette fois pas à la technique, mais à la
 *  personne. Comme mahoraga ».
 *  Au Sceau, la Roue ne suit plus les arts : elle suit chaque héros. Tout ce
 *  qui vient de lui — un art, l'Attaque, un objet — passe par son cran à lui
 *  (réglage cransSceau, 0,1 : adapté à chacun dès le Sceau), et une fois
 *  adapté à lui, chaque coup appelle sa Réponse sur lui. Changer d'art ne sert
 *  plus à rien ; il n'oublie personne. La Roue montre un secteur par héros
 *  debout, son initiale ; sa ligne dit « ☸ ADAPTÉ À VOUS ».
 *
 * SES COUPS (la base de données) : <Chasse> sur une compétence : elle va
 * sur le héros Traqué (l'état réglé), sinon sur le plus blessé.
 *
 * À L'ÉCRAN : la Roue au-dessus du combat (trois secteurs, un par art, qui se
 * remplissent), sa ligne dans la barre du boss, et ce qui se passe au-dessus
 * de lui (« ☸ Paroles ×0,7 », « ☸ ADAPTÉ : Voies »).
 *
 * Pour un banc : window.LaRoue (cran, mult, adapte, cranP, multP, adapteP,
 * secteurs, ligne, tourner, tournerP, sceau,
 * sceauReste, sceller, choisirProie, finDeProie, soifMult, soifMonte,
 * soifRetombe, sansPrevenir…).
 */

(function () {
    'use strict';

    var P = PluginManager.parameters('MahoragaBoss');
    function nombres(s, d) {
        return String(s || d).split(',').map(function (x) { return Number(x.trim()); }).filter(function (n) { return isFinite(n) && n >= 0; });
    }
    var CRANS = nombres(P.crans, '1, 0.7, 0.4, 0.1');
    var CRANS_BETE = nombres(P.cransBete, '1, 0.5, 0.1');
    var CRANS_SCEAU = nombres(P.cransSceau, '0.1');
    if (!CRANS_SCEAU.length) CRANS_SCEAU = [0.1];
    var SEUIL_BETE = Number(P.seuilBete || 50) / 100;
    var ACTIONS_BETE = Number(P.actionsBete || 2);
    var SEUIL_SCEAU = Number(P.seuilSceau || 20) / 100;
    var TOURS_SCEAU = Math.max(1, Number(P.toursSceau || 8));
    var ACTIONS_SCEAU = Number(P.actionsSceau || 2);
    var SE_SCEAU = String(P.sonSceau || 'Earth5');
    var SE_COEUR = String(P.sonCoeur || 'HeartBeat-1shot');
    var SE_SCELLE = String(P.sonScelle || 'Key');
    var PROIE = String(P.proie || 'true') !== 'false';
    var ETAT_PROIE = Number(P.etatProie || 284);
    var PROIE_FORCE = Number(P.proieForce || 150) / 100;
    var CROC = Number(P.croc || 1322);
    var FAIM = Number(P.faim || 1324);
    var SANS_PREVENIR = String(P.sansPrevenir || 'true') !== 'false';
    var SOIF = (P.soif === undefined || P.soif === '' ? 15 : Number(P.soif)) / 100;
    var SOIF_MAX = Number(P.soifMax || 10);
    var FORCE = Number(P.force || 170) / 100;                 // phase 3, le Sceau
    var FORCE_PROIE = Number(P.forceProie || 70) / 100;       // phase 1, la Proie
    var FORCE_BETE = Number(P.forceBete || 125) / 100;        // phase 2, la Bête
    var REPONSE = Number(P.reponse || 1325);
    var TRAQUE = Number(P.traque || 278);
    var RUPTURE = P.rupture === undefined || P.rupture === '' ? 3 : Number(P.rupture);
    var SE_ROUE = String(P.sonRoue || 'devine-wheel-adapting');
    var SE_ADAPTE = String(P.sonAdapte || 'mahoraga-devine-wheel-adapting-sound');
    var SE_BETE = String(P.sonBete || 'Monster5');

    var ARTS = ['mouvement', 'parole', 'ecrit'];
    var NOMS = { mouvement: 'Voies', parole: 'Paroles', ecrit: 'Runes' };
    var COULEURS = { mouvement: '#b07cff', parole: '#5aa8ff', ecrit: '#ff7ad9' };

    var Roue = window.LaRoue = {};
    Roue.arts = ARTS;
    Roue.noms = NOMS;

    function son(nom, pitch) { if (nom) AudioManager.playSe({ name: nom, volume: 90, pitch: pitch || 100, pan: 0 }); }
    function annoncer(b, texte, couleur) { if (window.CombatTactique && CombatTactique.annoncer) CombatTactique.annoncer(b, texte, couleur); }
    function banniere(titre, sous, couleur) { if (window.MecaBoss && MecaBoss.banniere) MecaBoss.banniere(titre, sous, couleur); }
    function virgule(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }

    // ── qui il est ──────────────────────────────────────────────────────────
    Game_BattlerBase.prototype.isMahoraga = function () { return false; };
    Game_Enemy.prototype.isMahoraga = function () { return !!(this.enemy() && this.enemy().meta.Mahoraga); };

    var _setup = Game_Enemy.prototype.setup;
    Game_Enemy.prototype.setup = function (enemyId, x, y) {
        _setup.call(this, enemyId, x, y);
        if (this.isMahoraga()) {
            this._roue = { mouvement: 0, parole: 0, ecrit: 0 };
            this._roueVu = {};
            this._bete = false;
            this._sceau = null;      // la phase 3 : { fait, dernier }
            this._personnes = {};    // phase 3 : la Roue par personne (actorId → coups reçus)
            this._personnesVues = {};
            this._scelle = false;
            this._soif = 0;          // phase 2 : +15 % par tour, retombe à la rupture
            this._proie = null;      // phase 1 : la proie du tour
        }
    };

    // ── la Roue ─────────────────────────────────────────────────────────────
    Roue.crans = function (b) { return b && b._bete ? CRANS_BETE : CRANS; };
    Roue.max = function (b) { return Roue.crans(b).length - 1; };
    Roue.cran = function (b, a) { return b && b._roue ? Math.min(b._roue[a] || 0, Roue.max(b)) : 0; };
    Roue.mult = function (b, a) { return Roue.crans(b)[Roue.cran(b, a)]; };
    Roue.adapte = function (b, a) { return Roue.cran(b, a) >= Roue.max(b); };
    Roue.artDe = function (item) { return window.LesTroisArts && LesTroisArts.art ? LesTroisArts.art(item) : ''; };
    // phase 3 : la Roue ne suit plus les arts, elle suit les personnes
    Roue.maxP = function () { return CRANS_SCEAU.length - 1; };
    Roue.cranP = function (b, qui) {
        var id = qui && qui.actorId ? qui.actorId() : qui;
        return Math.min((b && b._personnes && b._personnes[id]) || 0, Roue.maxP());
    };
    Roue.multP = function (b, qui) { return CRANS_SCEAU[Roue.cranP(b, qui)]; };
    Roue.adapteP = function (b, qui) { return Roue.cranP(b, qui) >= Roue.maxP(); };
    Roue.personnes = function () { return $gameParty ? $gameParty.battleMembers().filter(function (h) { return h.isAlive(); }) : []; };
    Roue.ligne = function (b) {
        var gens = Roue.personnes();
        var roue = b._sceau
            ? (gens.every(function (h) { return Roue.adapteP(b, h); }) ? 'ADAPTÉ À VOUS' : gens.map(function (h) {
                return h.name() + ' ' + (Roue.adapteP(b, h) ? 'ADAPTÉ' : '×' + virgule(Roue.multP(b, h)));
            }).join(' · '))
            : ARTS.map(function (a) {
                return NOMS[a] + ' ' + (Roue.adapte(b, a) ? 'ADAPTÉ' : '×' + virgule(Roue.mult(b, a)));
            }).join(' · ');
        return '☸ ' + roue + (b._sceau ? ' · ⛓ LE SCEAU ' + b._sceau.fait + '/' + TOURS_SCEAU : b._bete ? ' · LA BÊTE' : '') +
            (b._soif > 0 ? ' · 🩸 ×' + virgule(Roue.soifMult(b)) : '');
    };
    Roue.boss = function () {
        return $gameTroop ? $gameTroop.members().filter(function (m) { return m.isMahoraga() && m.isAlive() && m._roue; })[0] || null : null;
    };

    // les dégâts qu'il reçoit d'un héros : × le cran de l'art
    var _degats = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _degats.call(this, target, critical);
        var s = this.subject();
        // ses coups à lui : sa force (réglage), sa Soif, et la Proie punie
        if (v > 0 && s && s.isEnemy() && s.isMahoraga() && s._roue && target && target.isActor()) {
            var m = Roue.force(s) * Roue.soifMult(s);
            if (this._forcing && s._proieCoup === target && this.item() && this.item().id === CROC) m *= PROIE_FORCE;
            return Math.max(1, Math.floor(v * m));
        }
        if (v <= 0 || !target || !target.isEnemy() || !target.isMahoraga() || !target._roue || !s || !s.isActor()) return v;
        var a = Roue.artDe(this.item());
        // le Sceau : adapté à la personne — tout ce qui vient d'elle, art ou pas, objet compris
        if (target._sceau && !target._scelle) {
            if (BattleManager._action === this) BattleManager._roueCoup = { boss: target, art: a, qui: s, action: this, personne: true };
            return Math.max(1, Math.floor(v * Roue.multP(target, s)));
        }
        if (ARTS.indexOf(a) < 0) return v;
        // une estimation (l'IA, l'aide) ne tourne pas la Roue : seule l'action qui part
        if (BattleManager._action === this) BattleManager._roueCoup = { boss: target, art: a, qui: s, action: this };
        return Math.max(1, Math.floor(v * Roue.mult(target, a)));
    };

    // une fois par action : la Roue tourne quand l'action est finie (endAction),
    // ou, si elle n'y est pas passée, au début de la suivante ou en fin de tour
    function compter() {
        var c = BattleManager._roueCoup;
        BattleManager._roueCoup = null;
        if (c && c.boss && c.boss.isAlive() && $gameTroop.members().indexOf(c.boss) >= 0) Roue.tourner(c.boss, c.art, c.qui);
    }
    var _initMembers = BattleManager.initMembers;
    BattleManager.initMembers = function () { _initMembers.call(this); this._roueCoup = null; };
    var _finAction = BattleManager.endAction;
    BattleManager.endAction = function () {
        _finAction.call(this);
        compter();
        $gameTroop.members().forEach(function (b) { if (b.isMahoraga() && b._roue) { Roue.bete(b); Roue.sceau(b); Roue.sansPrevenir(b); } });
    };
    var _preparer = Game_Action.prototype.prepare;
    Game_Action.prototype.prepare = function () {
        var c = BattleManager._roueCoup;
        if (c && c.action !== this) compter();
        _preparer.call(this);
    };

    Roue.tourner = function (b, a, qui) {
        if (b._sceau) { Roue.tournerP(b, qui); return; }
        if (ARTS.indexOf(a) < 0) return;
        b._roueVu[a] = true;
        var avant = Roue.adapte(b, a);
        b._roue[a] = Math.min(Roue.max(b), (b._roue[a] || 0) + 1);
        b._roueTour = (b._roueTour || 0) + 1;
        if (!Roue.adapte(b, a)) {
            annoncer(b, '☸ ' + NOMS[a] + ' ×' + virgule(Roue.mult(b, a)), COULEURS[a]);
            son(SE_ROUE);
            return;
        }
        if (!avant) {
            annoncer(b, '☸ ADAPTÉ : ' + NOMS[a], '#ffffff');
            banniere('☸ ADAPTÉ · ' + NOMS[a].toUpperCase(), 'Ses ' + NOMS[a].toLowerCase() + ' ne lui font presque plus rien, et il répond. Change d\'art : ce qu\'il ne voit plus, il l\'oublie.', COULEURS[a]);
            son(SE_ADAPTE);
        } else {
            annoncer(b, '☸ ' + NOMS[a] + ' : il connaît', '#ffffff');
        }
        Roue.repondre(b, qui);
    };

    // le Sceau : la Roue tourne pour la personne qui l'a frappé
    Roue.tournerP = function (b, qui) {
        if (!qui || !qui.actorId) return;
        var id = qui.actorId();
        b._personnes = b._personnes || {}; b._personnesVues = b._personnesVues || {};
        b._personnes[id] = Math.min(Roue.maxP(), (b._personnes[id] || 0) + 1);
        b._roueTour = (b._roueTour || 0) + 1;
        if (!Roue.adapteP(b, qui)) {
            annoncer(b, '☸ ' + qui.name() + ' ×' + virgule(Roue.multP(b, qui)), '#ff8080');
            son(SE_ROUE);
            return;
        }
        if (!b._personnesVues[id]) {        // la première fois qu'il est adapté à elle
            b._personnesVues[id] = true;
            annoncer(b, '☸ ADAPTÉ : ' + qui.name(), '#ffffff');
            son(SE_ADAPTE);
        } else {
            annoncer(b, '☸ ' + qui.name() + ' : il te connaît', '#ffffff');
        }
        Roue.repondre(b, qui);
    };

    // sa Réponse, sur qui l'a frappé avec un art adapté (sans lui coûter son tour)
    Roue.repondre = function (b, qui) {
        if (!b.canMove() || !qui || !qui.isAlive() || !$dataSkills[REPONSE]) return;
        var i = qui.index();
        if (window.Interactions && Interactions.forcer) Interactions.forcer(b, REPONSE, i);
        else if (BattleManager.queueForceAction) BattleManager.queueForceAction(b, REPONSE, i);
    };

    // ce qu'il n'a pas vu de tout un tour, il l'oublie (un cran)
    var _finTour = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        compter();
        _finTour.call(this);
        // YEP appelle endTurn plusieurs fois par tour : une seule fois par tour
        var t = $gameTroop.turnCount();
        $gameTroop.members().forEach(function (b) {
            if (!b.isMahoraga() || !b._roue || !b.isAlive() || b._roueFinTour === t) return;
            b._roueFinTour = t;
            Roue.finDeProie(b);
            if (b._sceau) { Roue.tourDuSceau(b); return; }
            ARTS.forEach(function (a) { if (!b._roueVu[a] && b._roue[a] > 0) b._roue[a]--; });
            b._roueVu = {};
            Roue.soifMonte(b);
        });
    };

    // ── « à n'importe quoi » : une gêne qu'on lui pose, il ne la subit qu'une fois
    // Une gêne : un état qui l'immobilise, le scelle ou l'affaiblit (restriction,
    // sceaux, paramètres ou précision en baisse). Pas la Brisure du bouclier
    // (règle de tout le jeu), ni sa Charge / Surcharge, ni ce qui n'est qu'une
    // marque (les auras des réactions, les cercles des runes, le Marqué).
    var EPARGNES = [207, 218, 1005, 213];
    Roue.gene = function (st) {
        if (!st || EPARGNES.indexOf(st.id) >= 0) return false;
        if (st.restriction > 0) return true;
        return (st.traits || []).some(function (t) {
            return (t.code === 21 && t.value < 1) || (t.code === 22 && t.value < 0) || (t.code >= 41 && t.code <= 44);
        });
    };
    var _etat = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        // il ne meurt pas : on l'enferme (une mort d'état non plus, avant le Sceau tenu)
        if (this.isEnemy() && this.isMahoraga() && this._roue && !this._scelle && stateId === this.deathStateId()) return;
        var st = $dataStates[stateId], qui = BattleManager._subject;
        if (this.isEnemy() && this.isMahoraga() && this._roue && Roue.gene(st) &&
            qui && qui.isActor && qui.isActor() && !this.isStateAffected(stateId)) {
            this._roueEtats = this._roueEtats || [];
            if (this._roueEtats.indexOf(stateId) >= 0) {
                annoncer(this, '☸ ' + st.name + ' : il connaît', '#ffffff');
                return;
            }
            this._roueEtats.push(stateId);
            annoncer(this, '☸ ' + st.name + ' : une fois', '#ffffff');
            son(SE_ROUE);
        }
        _etat.call(this, stateId);
    };

    // ── la Bête ─────────────────────────────────────────────────────────────
    Roue.bete = function (b) {
        if (b._bete || !b.isAlive() || b.hpRate() > SEUIL_BETE) return;
        b._bete = true;
        ARTS.forEach(function (a) { b._roue[a] = Math.min(b._roue[a] || 0, Roue.max(b)); });
        Roue.finDeProie(b);
        b.requestEffect('whiten');
        $gameScreen.startShake(9, 9, 50);
        $gameScreen.startFlash([255, 30, 20, 220], 40);
        son(SE_BETE, 70); son('Slash5', 70); son(SE_COEUR, 70);
        if (SANS_PREVENIR) { b._sansPrevenir = 1; Roue.griffes(); }
        annoncer(b, '☸ LA BÊTE', '#ff5a3d');
        banniere('☸ LA BÊTE', '« Sans prévenir, il se transforma en monstre. » Deux actions par tour, la Roue en deux coups, et sa Soif monte à chaque tour : brise sa ⚡ Charge pour la calmer.', '#ff5a3d');
    };
    // à 50 %, sans prévenir : La Faim sur tout le groupe, tout de suite, sans lui coûter son tour
    Roue.sansPrevenir = function (b) {
        if (b._sansPrevenir !== 1 || !b.isAlive() || !$dataSkills[FAIM]) return;
        b._sansPrevenir = 2;
        if (window.Interactions && Interactions.forcer) Interactions.forcer(b, FAIM, -1);
        else if (BattleManager.queueForceAction) BattleManager.queueForceAction(b, FAIM, -1);
    };
    Roue.griffes = function () { if ($gameTroop) $gameTroop._griffes = Graphics.frameCount || 1; };

    // ── la Soif (phase 2) ───────────────────────────────────────────────────
    /** Sa force selon la phase : la Proie, la Bête, le Sceau (« complètement libre »). */
    Roue.force = function (b) { return b && b._sceau ? FORCE : (b && b._bete ? FORCE_BETE : FORCE_PROIE); };
    Roue.soifMult = function (b) { return 1 + SOIF * Math.min(SOIF_MAX, (b && b._soif) || 0); };
    Roue.soifMonte = function (b) {
        if (!b._bete || b._sceau || SOIF <= 0 || (b._soif || 0) >= SOIF_MAX) return;
        b._soif = (b._soif || 0) + 1;
        annoncer(b, '🩸 La Soif ×' + virgule(Roue.soifMult(b)), '#ff3030');
        son(SE_COEUR, 110 - Math.min(40, b._soif * 4));
        if (b._soif === 1) banniere('🩸 LA SOIF', 'Ses coups font +' + Math.round(SOIF * 100) + ' % à chaque tour. Briser sa ⚡ Charge la fait retomber.', '#ff3030');
    };
    Roue.soifRetombe = function (b) {
        if (!b._soif) return;
        b._soif = 0;
        annoncer(b, '🩸 La Soif retombe', '#ffe066');
    };

    // ── la Proie (phase 1) ──────────────────────────────────────────────────
    // chaque tour, il choisit sa proie ; si elle agit au lieu de se garder,
    // il la frappe (le Croc ×1,5), sans perdre son tour — une fois par tour
    Roue.choisirProie = function (b) {
        if (!PROIE || b._bete || b._sceau || !b.isAlive() || !$dataStates[ETAT_PROIE]) return;
        var t = $gameTroop.turnCount();
        if (b._proieTour === t) return;
        b._proieTour = t;
        Roue.finDeProie(b);
        var vivants = $gameParty.aliveMembers().filter(function (h) { return h.actorId() !== 6; });
        if (!vivants.length) return;
        var traque = vivants.filter(function (h) { return h.isStateAffected(TRAQUE); });
        var p = traque[0] || vivants.slice().sort(function (x, y) { return x.hpRate() - y.hpRate(); })[0];
        b._proie = p; b._proieVue = false; b._proieFrappe = false;
        p.clearResult(); p.addState(ETAT_PROIE);
        annoncer(p, '🎯 Sa proie', '#ff5a3d');
        if (!b._proieDite) {
            b._proieDite = true;
            banniere('🎯 LA PROIE', 'Le plus fort des chasseurs choisit sa proie. Si elle agit au lieu de se garder, il la frappe sans perdre son tour.', '#ff5a3d');
        }
    };
    Roue.finDeProie = function (b) {
        $gameParty.members().forEach(function (h) { if (h.isStateAffected(ETAT_PROIE)) h.removeState(ETAT_PROIE); });
        b._proie = null; b._proieCoup = null; b._proieVue = false;
    };
    // la proie agit (pas la Garde, pas un coup forcé) : il l'a vue
    var _utiliser = Game_Battler.prototype.useItem;
    Game_Battler.prototype.useItem = function (item) {
        _utiliser.call(this, item);
        if (!$gameParty.inBattle() || !this.isActor()) return;
        var b = Roue.boss(), act = BattleManager._action;
        if (!b || b._proie !== this || b._proieFrappe) return;
        if (act && act._forcing) return;
        if (DataManager.isSkill(item) && item.id === this.guardSkillId()) return;
        b._proieVue = true;
    };
    var _tousFinis = Game_Battler.prototype.onAllActionsEnd;
    Game_Battler.prototype.onAllActionsEnd = function () {
        _tousFinis.call(this);
        if (!$gameParty.inBattle()) return;
        var b = Roue.boss();
        if (!b) return;
        Roue.bete(b); Roue.sceau(b); Roue.sansPrevenir(b);
        if (b._proie === this && b._proieVue && !b._proieFrappe && this.isAlive() && b.canMove() && $dataSkills[CROC]) {
            b._proieFrappe = true;
            b._proieCoup = this;
            annoncer(b, '🎯 Il voit le mouvement', '#ff5a3d');
            son(SE_BETE, 120);
            if (window.Interactions && Interactions.forcer) Interactions.forcer(b, CROC, this.index());
            else if (BattleManager.queueForceAction) BattleManager.queueForceAction(b, CROC, this.index());
        }
    };
    var _fois = Game_Battler.prototype.makeActionTimes;
    Game_Enemy.prototype.makeActionTimes = function () {
        var n = _fois.call(this);
        if (!this.isMahoraga()) return n;
        if (this._sceau) return Math.max(ACTIONS_SCEAU, n);
        return this._bete ? Math.max(ACTIONS_BETE, n) : n;
    };
    var _actions = Game_Enemy.prototype.makeActions;
    Game_Enemy.prototype.makeActions = function () {
        if (this.isMahoraga() && this._roue) { Roue.bete(this); Roue.sceau(this); Roue.choisirProie(this); }
        _actions.call(this);
        if (!this.isMahoraga() || !this._roue || this._actions.length < 2) return;
        // ses deux actions de la Bête sont choisies ensemble : une seule mise en
        // garde, une seule frappe annoncée par tour (sinon deux Déchaîné de suite)
        var vu = false, croc = this.enemy().actions.filter(function (a) { return $dataSkills[a.skillId] && $dataSkills[a.skillId].meta.Chasse; })[0];
        this._actions.forEach(function (act) {
            var it = act.item(), n = it && it.note || '';
            if (!/<\s*(Telegraphe|Apres\s*:)/i.test(n)) return;
            if (vu && croc) act.setSkill(croc.skillId);
            vu = true;
        });
        if (window.LeMarqueSeLit) { LeMarqueSeLit.decide(this); }   // ce qui est annoncé arrive (YEP ne le rechoisit pas)
    };

    // ── le Sceau (phase 3) ──────────────────────────────────────────────────
    // jamais sous 1 PV tant qu'il n'est pas scellé
    var _setHp = Game_BattlerBase.prototype.setHp;
    Game_BattlerBase.prototype.setHp = function (hp) {
        if (hp < 1 && this.isEnemy && this.isEnemy() && this.isMahoraga() && this._roue && !this._scelle) hp = 1;
        _setHp.call(this, hp);
    };
    Roue.sceauReste = function (b) { return b && b._sceau ? Math.max(0, TOURS_SCEAU - b._sceau.fait) : TOURS_SCEAU; };
    Roue.toursSceau = TOURS_SCEAU;
    Roue.sceau = function (b) {
        if (b._sceau || b._scelle || !b.isAlive() || b.hpRate() > SEUIL_SCEAU) return;
        if (!b._bete) { b._bete = true; }
        b._sceau = { fait: 0 };
        b._roueFinTour = $gameTroop.turnCount();   // le tour où il commence ne compte pas
        ARTS.forEach(function (a) { b._roue[a] = Math.min(b._roue[a] || 0, Roue.max(b)); });
        b.requestEffect('whiten');
        $gameScreen.startShake(9, 9, 60);
        $gameScreen.startFlash([255, 40, 20, 200], 50);
        son(SE_SCEAU, 60); son(SE_BETE, 50); son(SE_COEUR, 80);
        annoncer(b, '⛓ LE SCEAU', '#ff3030');
        banniere('⛓ LE SCEAU', 'Il ne tombe plus : on ne le bat pas, on l\'enferme. ' +
            (Roue.maxP() === 0 ? 'Il est adapté à vous, chacun, plus à vos techniques' : 'Il s\'adapte à vous, chacun, plus à vos techniques') +
            ' : qui le frappe, il lui répond. Tenez ' + TOURS_SCEAU + ' tours.', '#ff3030');
    };
    // à chaque fin de tour du Sceau : il n'oublie personne, le Sceau se resserre
    Roue.tourDuSceau = function (b) {
        b._roueTour = (b._roueTour || 0) + 1;
        b._roueVu = {};
        b._sceau.fait++;
        son(SE_ROUE); son(SE_COEUR, 100 - Math.min(30, b._sceau.fait * 4));
        $gameScreen.startFlash([255, 30, 30, 90 + 10 * b._sceau.fait], 30);
        $gameScreen.startShake(3 + b._sceau.fait, 6, 20);
        var reste = Roue.sceauReste(b);
        if (reste <= 0) { Roue.sceller(b); return; }
        annoncer(b, '⛓ Le Sceau · ' + b._sceau.fait + '/' + TOURS_SCEAU, '#ff6060');
        if (reste === 1) banniere('⛓ ENCORE UN TOUR', 'Le Sceau est presque fermé. Tenez.', '#ff6060');
    };
    // scellé : de retour dans son Chapitre — la victoire
    Roue.sceller = function (b) {
        if (b._scelle) return;
        b._scelle = true;
        b._sceau.fait = TOURS_SCEAU;
        b.clearActions();
        $gameScreen.startFlash([255, 255, 255, 255], 60);
        $gameScreen.startShake(9, 9, 50);
        son(SE_SCELLE, 70); son('Close3', 60); son('Darkness3', 70);
        annoncer(b, '⛓ SCELLÉ', '#ffffff');
        banniere('⛓ SCELLÉ', 'De retour dans son Chapitre. Personne ne l\'a battu : vous avez tenu.', '#ffffff');
        b.setHp(0);
        b.addState(b.deathStateId());
        b.performCollapse();
    };

    // ── la Chasse : le Traqué d'abord, sinon le plus blessé ─────────────────
    Roue.proie = function () {
        var vivants = $gameParty.aliveMembers();
        if (!vivants.length) return null;
        var traque = vivants.filter(function (h) { return h.isStateAffected(TRAQUE); });
        if (traque.length) return traque[0];
        return vivants.slice().sort(function (x, y) { return x.hpRate() - y.hpRate(); })[0];
    };
    var _cibles = Game_Action.prototype.makeTargets;
    Game_Action.prototype.makeTargets = function () {
        var s = this.subject(), item = this.item();
        if (s && s.isEnemy() && item && item.meta && item.meta.Chasse && this.isForOpponent() && this.isForOne() && !this._forcing) {
            var p = Roue.proie();
            if (p) return this.repeatTargets([p]);
        }
        return _cibles.call(this);
    };

    // ── la barre du boss (ScenesDeBoss) lit sa ligne ────────────────────────
    var MB = window.MecaBoss = window.MecaBoss || {};
    MB.defs = MB.defs || {};
    MB.table = MB.table || {};
    MB.defs.roue = {
        ligne: function (b) { return b._roue ? Roue.ligne(b) : ''; },
        // ses chaînes ont tenu trente ans : son élan est plus dur à briser
        rupture: function () { return RUPTURE > 0 ? RUPTURE : false; },
        // briser sa Charge calme sa Soif
        rompu: function (b) { Roue.soifRetombe(b); }
    };
    var _charge = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function () {
        if (!_charge.call(this)) return false;
        if (!this._roueTable && window.$dataEnemies) {
            this._roueTable = true;
            $dataEnemies.forEach(function (e) {
                if (e && e.meta && e.meta.Mahoraga && !/<\s*MecaBoss\s*:/i.test(e.note || '') && !MB.table[e.id]) MB.table[e.id] = 'roue';
            });
        }
        return true;
    };

    // ── la Roue à l'écran ───────────────────────────────────────────────────
    function Sprite_Roue() { this.initialize.apply(this, arguments); }
    Sprite_Roue.prototype = Object.create(Sprite.prototype);
    Sprite_Roue.prototype.constructor = Sprite_Roue;
    window.Sprite_Roue = Sprite_Roue;
    var R = 38;

    // en haut à gauche : la barre du boss tient le haut du milieu, et dit la Roue
    // en toutes lettres ; ici, chaque secteur porte l'initiale de son art
    Sprite_Roue.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this);
        this.x = R + 18; this.y = R + 26;
        this._disque = new Sprite(new Bitmap(R * 2 + 8, R * 2 + 8));
        this._disque.anchor.x = 0.5; this._disque.anchor.y = 0.5;
        this.addChild(this._disque);
        // le Sceau (phase 3) : un anneau de maillons qui se ferme, un par tour tenu
        this._anneau = new Sprite(new Bitmap(R * 2 + 72, R * 2 + 72));
        this._anneau.anchor.x = 0.5; this._anneau.anchor.y = 0.5;
        this.addChild(this._anneau);
        this._sigAnneau = '';
        this._sig = ''; this._tourVu = 0; this._angle = 0;
        this.opacity = 0;
    };
    Sprite_Roue.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var b = Roue.boss();
        this.visible = !!b;
        if (!b) return;
        if (this.opacity < 255) this.opacity += 17;
        // elle tourne d'un huitième à chaque cran, comme la roue de Mahoraga
        if ((b._roueTour || 0) !== this._tourVu) { this._tourVu = b._roueTour || 0; this._angle += Math.PI / 4; }
        if (b._sceau && !b._scelle) {
            // la Roue tourne constamment : de plus en plus vite à mesure que le Sceau se ferme
            this._angle += 0.03 + 0.012 * b._sceau.fait;
            this._disque.rotation = this._angle;
            var bat = Math.sin(Graphics.frameCount / 9);
            this.scale.x = this.scale.y = 1.15 + 0.04 * bat;
            this.x = R + 30; this.y = R + 36;
        } else {
            this._disque.rotation += (this._angle - this._disque.rotation) * 0.15;
        }
        var sa = b._sceau ? b._sceau.fait + (b._scelle ? 'S' : '') : '';
        if (sa !== this._sigAnneau) { this._sigAnneau = sa; this.dessinerAnneau(b); }
        var sig = Roue.secteurs(b).map(function (x) { return x.nom + x.cran; }).join() + (b._bete ? 'B' : '') + (b._sceau ? 'S' : '');
        if (sig !== this._sig) { this._sig = sig; this.dessiner(b); }
    };
    // les secteurs de la Roue : un par art ; au Sceau, un par personne debout
    var TEINTES = ['#ff6060', '#ffb060', '#ff60c0', '#c080ff', '#ff9090'];
    Roue.secteurs = function (b) {
        if (b && b._sceau) {
            var max = Roue.maxP();
            return Roue.personnes().map(function (h, i) {
                return { nom: h.name(), initiale: h.name().charAt(0).toUpperCase(), couleur: TEINTES[i % TEINTES.length],
                    cran: max === 0 ? 1 : Roue.cranP(b, h), max: Math.max(1, max), adapte: Roue.adapteP(b, h) };
            });
        }
        return ARTS.map(function (a) {
            return { nom: NOMS[a], initiale: NOMS[a][0], couleur: COULEURS[a], cran: Roue.cran(b, a), max: Roue.max(b), adapte: Roue.adapte(b, a) };
        });
    };
    Sprite_Roue.prototype.dessiner = function (b) {
        var d = this._disque.bitmap, c = d._context, o = R + 4, secteurs = Roue.secteurs(b), N = Math.max(1, secteurs.length);
        d.clear();
        c.save();
        c.beginPath(); c.arc(o, o, R, 0, Math.PI * 2); c.fillStyle = 'rgba(10,8,16,0.75)'; c.fill();
        secteurs.forEach(function (x, i) {
            var de = -Math.PI / 2 + i * Math.PI * 2 / N, a2 = de + Math.PI * 2 / N, n = x.cran, max = x.max;
            for (var k = 1; k <= max; k++) {
                if (k > n) continue;
                var r1 = 8 + (R - 10) * (k - 1) / max, r2 = 8 + (R - 10) * k / max;
                c.beginPath(); c.arc(o, o, r2, de + 0.05, a2 - 0.05); c.arc(o, o, r1, a2 - 0.05, de + 0.05, true); c.closePath();
                c.fillStyle = x.adapte ? '#ffffff' : x.couleur; c.globalAlpha = 0.5 + 0.5 * k / max; c.fill();
            }
            c.globalAlpha = 1;
            c.strokeStyle = x.couleur; c.lineWidth = 2;
            c.beginPath(); c.arc(o, o, R - 1, de + 0.05, a2 - 0.05); c.stroke();
        });
        // les huit rayons de la roue
        c.strokeStyle = 'rgba(232,192,112,0.9)'; c.lineWidth = 2;
        for (var k = 0; k < 8; k++) {
            var t = k * Math.PI / 4;
            c.beginPath(); c.moveTo(o + Math.cos(t) * 6, o + Math.sin(t) * 6); c.lineTo(o + Math.cos(t) * (R + 3), o + Math.sin(t) * (R + 3)); c.stroke();
        }
        c.beginPath(); c.arc(o, o, 6, 0, Math.PI * 2); c.fillStyle = b._sceau ? '#ff2020' : b._bete ? '#ff5a3d' : '#e8c070'; c.fill();
        // l'initiale de l'art (au Sceau : de la personne) au milieu de son secteur
        c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.9)';
        secteurs.forEach(function (s, i) {
            var m = -Math.PI / 2 + (i + 0.5) * Math.PI * 2 / N, x = o + Math.cos(m) * (R * 0.6), y = o + Math.sin(m) * (R * 0.6);
            c.strokeText(s.initiale, x, y);
            c.fillStyle = s.adapte ? '#000000' : '#ffffff'; c.fillText(s.initiale, x, y);
        });
        c.restore();
        d._setDirty();
    };

    Sprite_Roue.prototype.dessinerAnneau = function (b) {
        var d = this._anneau.bitmap, c = d._context, o = R + 36, n = TOURS_SCEAU;
        d.clear();
        if (!b._sceau) { d._setDirty(); return; }
        var fait = b._sceau.fait, ferme = b._scelle;
        c.save();
        for (var k = 0; k < n; k++) {
            var de = -Math.PI / 2 + k * Math.PI * 2 / n + 0.06, a2 = de + Math.PI * 2 / n - 0.12;
            c.beginPath(); c.arc(o, o, R + 13, de, a2); c.arc(o, o, R + 7, a2, de, true); c.closePath();
            c.fillStyle = ferme ? '#ffffff' : k < fait ? '#ff3030' : 'rgba(80,10,10,0.75)'; c.fill();
            c.strokeStyle = 'rgba(0,0,0,0.85)'; c.lineWidth = 1.5; c.stroke();
        }
        // ce qu'il reste à tenir, sous la Roue
        var reste = Roue.sceauReste(b);
        c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.95)';
        var txt = ferme ? '⛓ SCELLÉ' : '⛓ ' + reste;
        c.strokeText(txt, o, o + R + 26); c.fillStyle = ferme ? '#ffffff' : '#ff6060'; c.fillText(txt, o, o + R + 26);
        c.restore();
        d._setDirty();
    };

    // trois griffures rouges traversent l'écran (la Bête, sans prévenir)
    function Sprite_Griffes() { this.initialize.apply(this, arguments); }
    Sprite_Griffes.prototype = Object.create(Sprite.prototype);
    Sprite_Griffes.prototype.constructor = Sprite_Griffes;
    Sprite_Griffes.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this, new Bitmap(Graphics.width, Graphics.height));
        this._depart = 0;
    };
    Sprite_Griffes.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var d = $gameTroop._griffes || 0;
        if (d !== this._depart) { this._depart = d; this._t = 0; }
        if (!this._depart) { this.visible = false; return; }
        var t = this._t++, W = Graphics.width, H = Graphics.height;
        if (t > 70) { this.visible = false; $gameTroop._griffes = 0; this._depart = 0; return; }
        this.visible = true;
        var p = Math.min(1, t / 10), bm = this.bitmap, c = bm.context;
        bm.clear();
        this.opacity = t < 30 ? 255 : Math.max(0, 255 - (t - 30) * 6.4);
        for (var k = 0; k < 3; k++) {
            var x0 = W * (0.62 + 0.14 * k), y0 = -20, x1 = W * (0.12 + 0.14 * k), y1 = H + 20;
            var xe = x0 + (x1 - x0) * p, ye = y0 + (y1 - y0) * p;
            var nx = (y1 - y0), ny = -(x1 - x0), n = Math.sqrt(nx * nx + ny * ny); nx /= n; ny /= n;
            var mx = (x0 + xe) / 2, my = (y0 + ye) / 2, l = 9 - k * 1.5;
            c.save();
            c.beginPath();
            c.moveTo(x0, y0); c.lineTo(mx + nx * l, my + ny * l); c.lineTo(xe, ye); c.lineTo(mx - nx * l * 0.4, my - ny * l * 0.4); c.closePath();
            c.fillStyle = 'rgba(255,40,30,0.95)'; c.shadowColor = '#ff2010'; c.shadowBlur = 18; c.fill();
            c.beginPath();
            c.moveTo(x0, y0); c.lineTo(mx + nx * l * 0.35, my + ny * l * 0.35); c.lineTo(xe, ye); c.closePath();
            c.fillStyle = 'rgba(255,235,220,0.9)'; c.shadowBlur = 0; c.fill();
            c.restore();
        }
        bm._setDirty();
    };
    window.Sprite_Griffes = Sprite_Griffes;

    var _haut = Spriteset_Battle.prototype.createUpperLayer;
    Spriteset_Battle.prototype.createUpperLayer = function () {
        _haut.call(this);
        if ($gameTroop.members().some(function (m) { return m.isMahoraga(); })) {
            this._roue = new Sprite_Roue();
            this.addChild(this._roue);
            this._griffes = new Sprite_Griffes();
            this.addChild(this._griffes);
        }
    };
})();

//=============================================================================
// ▼ AMÉLIORATION ADDITIVE : KEV = RADAHN (armure gravitationnelle + météores)
//   Bloc autonome — ne modifie PAS la logique au-dessus. Cible <Radahn>.
//=============================================================================
(function () {
    'use strict';
    function isRadahn(b) {
        return b && b.isEnemy && b.isEnemy() && b.enemy() && b.enemy().meta && b.enemy().meta.Radahn;
    }
    // Armure gravitationnelle : il encaisse mieux tant qu'il est au-dessus de 50% PV.
    var _mdv = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, crit) {
        var v = _mdv.call(this, target, crit);
        if (v > 0 && isRadahn(target) && target.hpRate() > 0.5) v = Math.floor(v * 0.75);
        return v;
    };
    // Phase météores : annonce quand il passe sous 30% PV.
    // Avant, l'annonce était tout : la pluie ne tombait jamais, sauf si le
    // hasard de son IA tirait la compétence. Désormais ce qui s'annonce
    // tombe — au tour suivant, puis tous les METEORES_TOUS tours.
    var METEORES = 436;           // « Parole n°8 Pluie de Météores », déjà dans ses actions
    var METEORES_TOUS = 3;
    function connait(e, id) {
        return e.enemy().actions.some(function (a) { return a.skillId === id; }) && $dataSkills[id];
    }
    var _ma = Game_Enemy.prototype.makeActions;
    Game_Enemy.prototype.makeActions = function () {
        var t = $gameTroop ? $gameTroop.turnCount() : 0;
        // l'annonce ne promet que ce qu'il sait faire : sans la Pluie de Météores dans ses actions
        // (JOKO lui a donné un autre jeu le 2026-10-29), le ciel ne s'annonce pas
        if (isRadahn(this) && !this._radahnMeteor && this.hpRate() <= 0.30 && connait(this, METEORES)) {
            this._radahnMeteor = true;
            this._radahnProchain = t + 1;
            var sc = SceneManager._scene;
            if (sc && sc._logWindow) sc._logWindow.push('addText', "\\C[2]Kev s'élève dans le ciel… une PLUIE DE MÉTÉORES s'annonce !\\C[0]");
            if (window.MecaBoss) MecaBoss.banniere('☄ PLUIE DE MÉTÉORES', "Kev s'élève dans le ciel. Au prochain tour, le ciel tombe.", '#ff7040');
        }
        _ma.call(this);
        if (isRadahn(this) && this._radahnMeteor && t >= (this._radahnProchain || 0) &&
            connait(this, METEORES) && this._actions.length && this.canMove()) {
            this._actions[0].setSkill(METEORES);
            if (window.LeMarqueSeLit) { LeMarqueSeLit.decide(this); }   // ce qui est annoncé arrive (YEP ne le rechoisit pas)
            this._radahnProchain = t + METEORES_TOUS;
        }
    };
})();
