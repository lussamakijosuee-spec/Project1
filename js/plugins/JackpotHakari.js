//=============================================================================
// JackpotHakari.js — v2.0  ·  LE PARI MORTEL
// RPG Maker MV   ·   by JOKO
//   À charger APRÈS UltiCinematics (il lui emprunte StateFX.burst).
//=============================================================================
/*:
 * @plugindesc v2.0 ■ Le Pari Mortel de ludwing : les rouleaux tournent, et le
 * JACKPOT dure UNE VRAIE MINUTE — du temps, pas des tours. v2.0 : un vrai pari,
 * la minute qui ne compte que quand le combat joue, les annonces, la machine qui chauffe.
 * @author JOKO
 *
 * @param etatJackpot
 * @text État — JACKPOT
 * @type state
 * @default 11
 *
 * @param porteur
 * @text Le parieur
 * @type actor
 * @default 3
 *
 * @param secondes
 * @text Durée du JACKPOT, en SECONDES de jeu
 * @type number
 * @min 5
 * @default 60
 * @desc Du temps vécu, pas des tours. On ne compte que la carte et le combat : un menu ouvert ne grignote rien.
 *
 * @param survitAuCombat
 * @text Le JACKPOT survit-il à la fin du combat ?
 * @type boolean
 * @on Oui — la minute va jusqu'au bout
 * @off Non — il tombe avec le combat (réglage d'origine de l'état)
 * @default false
 *
 * @param compteur
 * @text Afficher le décompte à l'écran ?
 * @type boolean
 * @default true
 *
 * @param seJackpot
 * @text SE — le jackpot tombe
 * @type file
 * @dir audio/se
 * @default Coin
 *
 * @param seEchec
 * @text SE — le pari échoue
 * @type file
 * @dir audio/se
 * @default Buzzer1
 *
 * @param seRouleau
 * @text SE — un rouleau s'arrête
 * @type file
 * @dir audio/se
 * @default Machine
 *
 * @param --- v2.0 ---
 * @default
 *
 * @param evenements
 * @text Événements du pari
 * @desc Les événements communs qui font le tirage (la Roulette du Destin, la porte de la Salle de Test).
 * @default 1, 21
 *
 * @param relanceCout
 * @text J1 · La 1re relance coûte (% des PV max)
 * @type number
 * @min 0
 * @desc Puis le double à chaque relance du même pari (5, 10, 20, 40 %…). 0 = les 300 PV de l'événement, comme avant.
 * @default 5
 *
 * @param pauseSaisie
 * @text J2 · La minute s'arrête pendant les choix et les messages ?
 * @type boolean
 * @on Oui — seul le combat qui joue compte
 * @off Non — chaque image compte (v1.0)
 * @default true
 *
 * @param interrupteur
 * @text J3 · Interrupteur des anciennes pages
 * @type switch
 * @desc L'interrupteur « hakari » : les pages de troupe qui l'attendent (le tour 15, le chronomètre) ne coupent plus une minute en cours. Éteint quand la minute finit.
 * @default 6
 *
 * @param signes
 * @text J4 · Les annonces (chance %, chances en plus)
 * @desc « clé: chance, bonus | … ». doree = la bordure dorée, rouge = le 7 rouge. Un signe tombe à chaque tirage, ou aucun. Vide : pas d'annonce.
 * @default doree: 25, 2 | rouge: 10, 5
 *
 * @param riichi
 * @text J4 · RIICHI sur un pari perdu (%)
 * @type number
 * @min 0
 * @max 100
 * @desc Deux 7 alignés, le troisième qui ralentit… et rate. Sur un pari gagné, le RIICHI est toujours là.
 * @default 35
 *
 * @param chaud
 * @text J5 · La machine chauffe (chances par pari perdu)
 * @type number
 * @min 0
 * @desc Un pari perdu ajoute ces chances au prochain, même dans un autre combat, jusqu'au jackpot. 0 = rien.
 * @default 1
 *
 * @param chaudMax
 * @text J5 · Au plus
 * @type number
 * @min 0
 * @default 5
 *
 * @param bonusVaincu
 * @text J6 · Secondes par ennemi vaincu pendant le JACKPOT
 * @type number
 * @min 0
 * @default 5
 *
 * @param bonusMax
 * @text J6 · Secondes gagnées au plus, par JACKPOT
 * @type number
 * @min 0
 * @default 30
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  LE PARI MORTEL                                                     by JOKO
 * ═══════════════════════════════════════════════════════════════════════════
 *  Ce plugin répare et prolonge l'événement commun « HAKARI » (CE21).
 *
 *  CE QUI N'ALLAIT PAS
 *  ───────────────────
 *   · PERSONNE n'appelait CE21. L'événement était injoignable : du contenu
 *     écrit, réglé, et hors d'atteinte. Une porte a été posée dans la Salle
 *     de Test (Map002, ev59 « Le Pari Mortel », en 18,9) ;
 *   · sa commande « ␣JACKPOT win » commençait par une ESPACE. MV coupe la
 *     ligne sur les espaces et prend le premier morceau comme nom de
 *     commande : le nom devenait la chaîne vide, et la commande que JOKO
 *     avait posée n'a jamais été entendue par personne. Un caractère ;
 *   · le JACKPOT durait 10 à 15 TOURS. JOKO le veut en TEMPS : une minute
 *     vécue. C'est maintenant un compte à rebours de secondes de jeu, et
 *     l'état ne se retire plus tout seul à la fin d'un tour ;
 *   · l'événement mettait la musique de côté (« Sauvegarder BGM ») sans
 *     jamais la reprendre : « jackpotsong » tournait ensuite pour toujours.
 *     La musique revient quand la minute s'épuise ;
 *   · le pari se jouait sans rien montrer. Il a maintenant ses rouleaux.
 *
 *  Les ME « jackpot-hakari » et « Shock2 » de l'événement sont intacts : ils
 *  existent dans audio/me. (Je les avais crus absents en lisant la commande
 *  249 comme un SE — c'est un ME. Rien à corriger de ce côté.)
 *
 *  LES ROULEAUX
 *  ────────────
 *  Trois rouleaux dessinés à la volée (aucune image ajoutée au projet) : ils
 *  s'emballent, ralentissent, et s'arrêtent un par un. Trois « 7 » alignés =
 *  jackpot. Le résultat est DÉCIDÉ PAR L'ÉVÉNEMENT, pas par les rouleaux : on
 *  leur dit quoi montrer. Ils racontent, ils ne tranchent pas.
 *
 *  CE QUE FAIT L'ÉTAT JACKPOT (11), qui était déjà réglé par JOKO
 *  ─────────────────────────────────────────────────────────────
 *   · régénération PV/PM/PT à 1000 % — il ne meurt plus ;
 *   · immunité à la mort, à Souffre-Douleur et à Folie Totale ;
 *   · vitesse d'action +1000 — il joue toujours en premier ;
 *   · il OUVRE le type « JACKPOT » (4) et SCELLE « capacité », « Spéciale »
 *     et « ult » : pendant la minute, il ne joue QUE ses cinq compétences de
 *     jackpot. C'est pour ça que ce type reste fermé sur la classe — c'est
 *     l'état qui l'ouvre, et lui seul.
 *
 *  v2.0 (2026-12-22, JOKO : « Tout »)
 *  ────
 *   J1 · UN VRAI PARI. Chaque relance du même pari coûte le double de la
 *        précédente, en part de ses PV max (relanceCout : 5, 10, 20, 40 %…) —
 *        à la place des 300 PV fixes de l'événement. Les 50 PM restent.
 *   J2 · LA MINUTE NE COMPTE QUE QUAND LE COMBAT JOUE : pas pendant qu'on choisit
 *        (la saisie), ni pendant un message. Le décompte dit « ⏸ ».
 *   J3 · LES ANCIENNES PAGES (interrupteur « hakari », tour 15, chronomètre) ne
 *        coupent plus une minute en cours ; l'interrupteur s'éteint avec elle.
 *   J4 · LES ANNONCES. À chaque tirage, un signe peut tomber : ✦ la bordure dorée
 *        (+2 chances), 🔴 le 7 rouge (+5). Ils augmentent vraiment la chance de
 *        CE tirage. Et RIICHI : deux 7 alignés, le troisième ralentit.
 *   J5 · LA MACHINE CHAUFFE. Un pari perdu ajoute 1 chance au prochain, même dans
 *        un autre combat (5 au plus) ; le jackpot la refroidit.
 *   J6 · CHAQUE ENNEMI VAINCU par le parieur pendant le JACKPOT : +5 secondes
 *        (30 au plus par jackpot).
 *  Aucune fiche ni aucun événement n'est modifié : le plugin lit l'événement
 *  pendant qu'il tourne (sa liste, ses commandes) et ajuste ses nombres.
 *
 *  SCRIPT :  Jackpot.chaud()      → les chances que la machine a gardées
 *            Jackpot.signe()      → le signe du dernier tirage
 *            Jackpot.coutRelance(k, mhp) → ce que coûte la k-ième relance
 *            Jackpot.enPause()    → la minute est arrêtée en ce moment
 *
 *  COMMANDES DE PLUGIN
 *  ───────────────────
 *    JACKPOT rouleaux gagne      les rouleaux s'arrêtent sur 7-7-7
 *    JACKPOT rouleaux perd       ils s'arrêtent sur autre chose
 *    JACKPOT lancer              pose l'état et démarre la minute
 *    JACKPOT arreter             coupe court
 *
 *  SCRIPT :  Jackpot.actif()      → true/false
 *            Jackpot.restant()    → secondes restantes
 * ═══════════════════════════════════════════════════════════════════════════
 */
(function () {
    'use strict';

    var P = PluginManager.parameters('JackpotHakari');
    var ETAT = parseInt(P['etatJackpot'] || 11);
    var PORTEUR = parseInt(P['porteur'] || 3);
    var SECONDES = parseInt(P['secondes'] || 60);
    // ⚠ Les booléens de PluginManager arrivent en TEXTE : String(false) vaut
    // « false », qui est truthy. On compare la chaîne.
    var SURVIT = String(P['survitAuCombat'] || 'false') === 'true';
    var COMPTEUR = String(P['compteur'] || 'true') === 'true';
    var SE_WIN = String(P['seJackpot'] || 'Coin');
    var SE_LOSE = String(P['seEchec'] || 'Buzzer1');
    var SE_ROUL = String(P['seRouleau'] || 'Machine');
    function nbP(k, d) { var v = P[k]; if (v === undefined || v === '') { return d; } v = Number(v); return isNaN(v) ? d : v; }
    var EVENEMENTS = String(P['evenements'] === undefined ? '1, 21' : P['evenements']).split(',').map(function (x) { return parseInt(x); }).filter(function (x) { return x > 0; });
    var RELANCE = nbP('relanceCout', 5);
    var PAUSE = String(P['pauseSaisie'] === undefined ? 'true' : P['pauseSaisie']) !== 'false';
    var INTER = nbP('interrupteur', 6);
    var SIGNES = String(P['signes'] === undefined ? 'doree: 25, 2 | rouge: 10, 5' : P['signes']).split('|').map(function (t) {
        var m = /^\s*(\w+)\s*:\s*([\d.]+)\s*,\s*([\d.]+)\s*$/.exec(t);
        return m ? { cle: m[1].toLowerCase(), chance: Number(m[2]), bonus: Number(m[3]) } : null;
    }).filter(Boolean);
    var RIICHI = nbP('riichi', 35);
    var CHAUD = nbP('chaud', 1), CHAUD_MAX = nbP('chaudMax', 5);
    var BONUS_VAINCU = nbP('bonusVaincu', 5), BONUS_MAX = nbP('bonusMax', 30);
    var NOMS_SIGNES = { doree: '✦ Bordure dorée', rouge: '🔴 Le 7 rouge' };
    var COUL_SIGNES = { doree: '#ffd700', rouge: '#ff4040' };
    function annonce(b, t, c) {
        try { if (b && window.CombatTactique && CombatTactique.annoncer && $gameParty.inBattle()) { CombatTactique.annoncer(b, t, c || '#ffd700'); } } catch (e) { }
    }

    function se(nom, volume, pitch) {
        if (!nom) { return; }
        AudioManager.playSe({ name: nom, volume: volume || 90, pitch: pitch || 100, pan: 0 });
    }
    function journal(t) {
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w) { w.push('addText', t); w.push('wait'); }
        if (typeof MecaBoss !== 'undefined' && MecaBoss.bandeauDuJournal) { MecaBoss.bandeauDuJournal(t); }   // muet en vue de côté : aussi en bandeau (JOKO, 2026-10-23)
    }

    //=========================================================================
    // ① LE TEMPS — une minute vécue, pas des tours
    //=========================================================================
    // L'état 11 était réglé sur « retrait en fin de tour, 10 à 15 tours ».
    // On coupe ce retrait automatique : à partir d'ici, c'est le décompte qui
    // décide. On le fait sur la donnée CHARGÉE, jamais dans States.json — le
    // réglage de JOKO reste intact dans son éditeur.
    var _extract = DataManager.extractMetadata;
    DataManager.extractMetadata = function (data) {
        _extract.call(this, data);
        if (data === $dataStates && $dataStates[ETAT]) {
            $dataStates[ETAT].autoRemovalTiming = 0;         // plus de retrait par tours
            if (SURVIT) { $dataStates[ETAT].removeAtBattleEnd = false; }
        }
    };
    // extractMetadata n'est pas appelé sur le tableau entier selon les versions :
    // on repasse derrière au chargement de la base, ceinture et bretelles.
    var _onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _onLoad.call(this, object);
        if (object === $dataStates && $dataStates[ETAT]) {
            $dataStates[ETAT].autoRemovalTiming = 0;
            if (SURVIT) { $dataStates[ETAT].removeAtBattleEnd = false; }
        }
    };

    function etat() {
        if (!$gameSystem) { return null; }
        return $gameSystem._jackpot || null;
    }

    var Jackpot = {
        actif: function () { var e = etat(); return !!(e && e.images > 0); },
        restant: function () { var e = etat(); return e ? Math.ceil(e.images / 60) : 0; },

        ouvrir: function (acteurId) {
            var a = $gameActors.actor(acteurId || PORTEUR);
            if (!a) { return; }
            $gameSystem._jackpot = {
                acteur: a.actorId(),
                images: SECONDES * 60,
                total: SECONDES * 60,
                bgm: AudioManager.saveBgm(),          // pour la rendre à la fin
                enCombat: !!($gameParty && $gameParty.inBattle())
            };
            a.addState(ETAT);
            if (!a.isStateAffected(ETAT)) { $gameSystem._jackpot = null; return; }   // l'état refusé : pas de minute sans lui
            if ($gameSystem) { $gameSystem._jackpotChaud = 0; }   // J5 : le jackpot refroidit la machine
            try { if (window.StateFX && StateFX.burst) { StateFX.burst('#ffd700'); } } catch (e) { }
            // la pluie de jetons : trois frappes décalées, ça sonne comme un bac qui se vide
            se(SE_WIN, 100, 100);
            [12, 24, 38].forEach(function (d) { setTimeout(function () { se(SE_WIN, 80, 120 + d); }, d * 16); });
            journal('\\C[14]★ JACKPOT — ' + a.name() + ' a ' + SECONDES + ' secondes.\\C[0]');
        },

        fermer: function (silencieux) {
            var e = etat();
            $gameSystem._jackpot = null;
            if (!e) { return; }
            var a = $gameActors.actor(e.acteur);
            if (a && a.isStateAffected(ETAT)) { a.removeState(ETAT); }
            // La musique : on ne rend la musique d'avant que si SA chanson joue encore
            // (posée par l'événement après le jackpot). Une musique posée par-dessus
            // (un boss), ou la fin du combat (MV a déjà remis celle de la carte) : on n'y touche pas.
            var cour = AudioManager._currentBgm, enFinDeCombat = e.enCombat && !$gameParty.inBattle();
            if (e.musique && cour && cour.name === e.musique && !enFinDeCombat) {
                if (e.bgm && e.bgm.name) { AudioManager.replayBgm(e.bgm); }
                else { AudioManager.stopBgm(); }
            }
            if (INTER > 0 && $gameSwitches) { $gameSwitches.setValue(INTER, false); }   // J3 : l'ancien système aussi se tait
            if (!silencieux) {
                se(SE_LOSE, 70, 80);
                journal('\\C[7]La minute est passée. Le bac est vide.\\C[0]');
            }
        },

        // Une image de jeu = 1/60 de seconde. On ne compte que la carte et le
        // combat : ouvrir un menu ne doit pas grignoter la minute du joueur.
        battre: function () {
            var e = etat();
            if (!e || e.images <= 0) { return; }
            if (this.enPause()) { return; }                 // J2 : la minute attend
            e.images--;
            if (e.images <= 0) { this.fermer(); }
        }
    };
    //=========================================================================
    // v2.0 — le pari (J1, J4, J5), la pause (J2), les vieilles pages (J3), le temps gagné (J6)
    //=========================================================================
    /** J2 : en combat, la minute ne compte que quand le combat joue. */
    Jackpot.enPause = function () {
        if (!PAUSE) { return false; }
        if ($gameMessage && $gameMessage.isBusy()) { return true; }
        var sc = SceneManager._scene;
        if (sc instanceof Scene_Battle) {
            var ph = BattleManager._phase;
            return ph === 'input' || ph === 'init' || ph === 'start' || !ph;
        }
        return false;
    };
    Jackpot.chaud = function () { return ($gameSystem && $gameSystem._jackpotChaud) || 0; };
    Jackpot.signe = function () { return ($gameTemp && $gameTemp._jpSigne) || null; };
    /** J1 : la k-ième relance d'un même pari (k = 1, 2, 3…). */
    Jackpot.coutRelance = function (k, mhp) {
        if (RELANCE <= 0) { return 300; }
        return Math.max(1, Math.ceil(mhp * RELANCE / 100 * Math.pow(2, Math.max(0, k - 1))));
    };
    Jackpot.reglages = { relance: RELANCE, pause: PAUSE, interrupteur: INTER, signes: SIGNES, riichi: RIICHI,
        chaud: CHAUD, chaudMax: CHAUD_MAX, bonusVaincu: BONUS_VAINCU, bonusMax: BONUS_MAX, evenements: EVENEMENTS };
    /** Tire le signe d'un tirage : un seul, ou aucun. */
    Jackpot.tirerSigne = function () {
        var r = Math.random() * 100, acc = 0;
        for (var i = 0; i < SIGNES.length; i++) {
            acc += SIGNES[i].chance;
            if (r < acc) { var s = SIGNES[i]; return { cle: s.cle, bonus: s.bonus, nom: NOMS_SIGNES[s.cle] || ('✦ ' + s.cle) }; }
        }
        return null;
    };
    window.Jackpot = Jackpot;

    // La chanson du jackpot : la première musique posée après son ouverture.
    var _v2Bgm = AudioManager.playBgm;
    AudioManager.playBgm = function (bgm, pos) {
        var e = window.$gameSystem && $gameSystem._jackpot;
        if (e && e.images > 0 && !e.musique && bgm && bgm.name && !(e.bgm && e.bgm.name === bgm.name)) { e.musique = bgm.name; }
        return _v2Bgm.apply(this, arguments);
    };

    function duPari(interp) {
        if (!interp || !interp._list || !window.$dataCommonEvents) { return false; }
        for (var i = 0; i < EVENEMENTS.length; i++) {
            var ce = $dataCommonEvents[EVENEMENTS[i]];
            if (ce && ce.list === interp._list) { return true; }
        }
        return false;
    }
    function parieur() { return $gameActors.actor(PORTEUR); }

    // Le pari se lit pendant qu'il tourne : ses deux variables (5 la chance, 1 le tirage).
    var _v2Var = Game_Interpreter.prototype.command122;
    Game_Interpreter.prototype.command122 = function () {
        var p = this._params, pari = duPari(this);
        var r = _v2Var.call(this);
        if (!pari || !p) { return r; }
        if (p[0] === 5 && p[1] === 5 && p[2] === 0 && p[3] === 0 && p[4] === 1) {
            // le début du pari : « BONUS = 1 »
            $gameTemp._jpRelances = 0;
            $gameTemp._jpChaudCompte = false;
            var c = Jackpot.chaud();
            if (c > 0) {
                $gameVariables.setValue(5, $gameVariables.value(5) + c);
                annonce(parieur(), '🔥 La machine chauffe · +' + c, '#ff9040');
            }
        } else if (p[0] === 1 && p[1] === 1 && p[3] === 2) {
            // le tirage : un signe peut tomber, et il compte pour CE tirage
            var s = Jackpot.tirerSigne();
            $gameTemp._jpSigne = s;
            if (s) {
                $gameVariables.setValue(1, Math.max(1, $gameVariables.value(1) - s.bonus));
                annonce(parieur(), s.nom + ' · +' + s.bonus, COUL_SIGNES[s.cle]);
            }
        }
        return r;
    };
    // J1 : la relance de l'événement (300 PV fixes) devient un vrai prix, qui double.
    var _v2Hp = Game_Interpreter.prototype.command311;
    Game_Interpreter.prototype.command311 = function () {
        var p = this._params;
        if (!duPari(this) || RELANCE <= 0 || !p || p[2] !== 1) { return _v2Hp.call(this); }
        var a = $gameActors.actor(p[0] === 0 ? p[1] : $gameVariables.value(p[1])) || parieur();
        $gameTemp._jpRelances = ($gameTemp._jpRelances || 0) + 1;
        var cout = Jackpot.coutRelance($gameTemp._jpRelances, a ? a.mhp : 1000);
        var avant = this._params;
        this._params = [p[0], p[1], p[2], 0, cout, p[5]];
        var r = _v2Hp.call(this);
        this._params = avant;
        annonce(a, '🎲 Relance ' + $gameTemp._jpRelances + ' · −' + cout + ' PV', '#ff8080');
        return r;
    };
    // J5 : un pari perdu fait chauffer la machine (une fois par pari) ; le jackpot la refroidit.
    function perdu() {
        if (CHAUD <= 0 || $gameTemp._jpChaudCompte) { return; }
        $gameTemp._jpChaudCompte = true;
        $gameSystem._jackpotChaud = Math.min(CHAUD_MAX, Jackpot.chaud() + CHAUD);
    }

    // J3 : les anciennes pages de troupe (« hakari ») attendent pendant la minute.
    var _v2Page = Game_Troop.prototype.meetsConditions;
    Game_Troop.prototype.meetsConditions = function (page) {
        var c = page && page.conditions;
        if (INTER > 0 && c && c.switchValid && c.switchId === INTER && Jackpot.actif()) { return false; }
        return _v2Page.call(this, page);
    };

    // J6 : chaque ennemi vaincu par le parieur pendant la minute rend du temps.
    var _v2Coup = Game_Action.prototype.executeDamage;
    Game_Action.prototype.executeDamage = function (target, value) {
        _v2Coup.call(this, target, value);
        var e = etat(), u = this.subject();
        if (!e || BONUS_VAINCU <= 0 || !Jackpot.actif() || !u || !u.isActor || !u.isActor() || u.actorId() !== e.acteur) { return; }
        if (!target || !target.isEnemy || !target.isEnemy() || target._jpCompte || target.hp > 0) { return; }
        target._jpCompte = true;
        e.gagne = e.gagne || 0;
        var plus = Math.min(BONUS_VAINCU, BONUS_MAX - e.gagne);
        if (plus <= 0) { return; }
        e.gagne += plus;
        e.images += plus * 60;
        e.total = Math.max(e.total, e.images);
        annonce(u, '★ +' + plus + ' s', '#ffd700');
    };

    var _majCarte = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _majCarte.call(this);
        Jackpot.battre();
    };
    var _majCombat = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _majCombat.call(this);
        Jackpot.battre();
    };

    // L'événement CE21 pose l'état directement (commande « Modifier état »).
    // On démarre la minute avec lui, pour ne pas avoir à toucher l'événement
    // sur ce point : qui reçoit l'état reçoit le temps qui va avec.
    // Jackpot.ouvrir() pose le compteur AVANT d'appeler addState, donc
    // actif() est déjà vrai et ce crochet ne se redéclenche pas sur lui-même.
    var _addState = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        var avait = this.isStateAffected(stateId);
        _addState.call(this, stateId);
        if (stateId === ETAT && !avait && this.isStateAffected(stateId) &&
            this.isActor && this.isActor() && !Jackpot.actif()) {
            $gameSystem._jackpot = {
                acteur: this.actorId(),
                images: SECONDES * 60,
                total: SECONDES * 60,
                bgm: AudioManager.saveBgm(),
                enCombat: !!($gameParty && $gameParty.inBattle())
            };
            $gameSystem._jackpotChaud = 0;                    // J5 : le jackpot refroidit la machine
            try { if (window.StateFX && StateFX.burst) { StateFX.burst('#ffd700'); } } catch (e) { }
            journal('\\C[14]★ JACKPOT — ' + this.name() + ' a ' + SECONDES + ' secondes.\\C[0]');
        }
    };

    // Si l'état part pour une autre raison (fin de combat quand survitAuCombat
    // est à Non, une purge…), le décompte s'arrête avec lui — sinon le joueur
    // garderait un compteur qui ne correspond plus à rien.
    var _removeState = Game_Battler.prototype.removeState;
    Game_Battler.prototype.removeState = function (stateId) {
        var avait = this.isStateAffected(stateId);
        _removeState.call(this, stateId);
        if (stateId === ETAT && avait && Jackpot.actif()) {
            var e = etat();
            if (e && this.isActor && this.isActor() && this.actorId() === e.acteur) {
                Jackpot.fermer(true);
            }
        }
    };

    //=========================================================================
    // ② LE DÉCOMPTE À L'ÉCRAN
    //=========================================================================
    function Window_Jackpot() { this.initialize.apply(this, arguments); }
    Window_Jackpot.prototype = Object.create(Window_Base.prototype);
    Window_Jackpot.prototype.constructor = Window_Jackpot;
    Window_Jackpot.prototype.initialize = function () {
        var l = 260, h = this.fittingHeight(1);
        Window_Base.prototype.initialize.call(this, (Graphics.boxWidth - l) / 2, 2, l, h);
        this.opacity = 0;
        this._dernier = -1;
        this.refresh();
    };
    Window_Jackpot.prototype.refresh = function () {
        this.contents.clear();
        if (!Jackpot.actif()) { return; }
        var reste = Jackpot.restant();
        var e = etat();
        var part = e.total > 0 ? e.images / e.total : 0;
        var la = this.contentsWidth();

        // le fond : une barre d'or qui se vide
        this.contents.fillRect(0, 6, la, 26, 'rgba(0,0,0,0.55)');
        this.contents.gradientFillRect(0, 6, Math.floor(la * part), 26,
            '#ffd700', '#ff8c00', false);
        // les dix dernières secondes battent en rouge
        if (reste <= 10 && (Graphics.frameCount % 30) < 15) {
            this.contents.fillRect(0, 6, Math.floor(la * part), 26, 'rgba(255,60,60,0.45)');
        }
        this.contents.fontSize = 20;
        this.changeTextColor('#ffffff');
        this.contents.outlineColor = 'rgba(0,0,0,0.9)';
        var pause = Jackpot.enPause();
        this.drawText('★ JACKPOT   ' + reste + ' s' + (pause ? '  ⏸' : ''), 0, 2, la, 'center');
        this.resetTextColor();
        this._dernier = reste;
        this._pause = pause;
    };
    Window_Jackpot.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        var reste = Jackpot.restant();
        this.visible = COMPTEUR && Jackpot.actif();
        // on redessine à chaque seconde, et en continu sur la fin (ça clignote)
        if (this.visible && (reste !== this._dernier || reste <= 10 || Jackpot.enPause() !== this._pause)) { this.refresh(); }
    };

    function poserCompteur(scene) {
        if (!COMPTEUR || scene._fenetreJackpot) { return; }
        scene._fenetreJackpot = new Window_Jackpot();
        scene.addChild(scene._fenetreJackpot);
    }
    var _creerCarte = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function () {
        _creerCarte.call(this);
        poserCompteur(this);
    };
    var _creerCombat = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _creerCombat.call(this);
        poserCompteur(this);
    };

    //=========================================================================
    // ③ LES ROULEAUX
    //=========================================================================
    // Dessinés à la volée : aucune image n'est ajoutée au projet.
    var SYMBOLES = ['7', '★', '◆', '♣', '♠', '●'];
    var OR = '#ffd700';

    function Sprite_Rouleaux() { this.initialize.apply(this, arguments); }
    Sprite_Rouleaux.prototype = Object.create(Sprite.prototype);
    Sprite_Rouleaux.prototype.constructor = Sprite_Rouleaux;

    Sprite_Rouleaux.prototype.initialize = function (gagne) {
        Sprite.prototype.initialize.call(this);
        this._gagne = !!gagne;
        this._images = 0;
        this._fini = false;
        // quand chaque rouleau s'immobilise, et sur quoi
        this._arrets = [46, 70, 96];
        this._resultat = gagne ? [0, 0, 0] : this.tirageperdant();
        // J4 : le signe du tirage, et RIICHI (deux 7, le troisième ralentit)
        this._signe = (window.$gameTemp && $gameTemp._jpSigne) || null;
        if (window.$gameTemp) { $gameTemp._jpSigne = null; }
        this._riichi = this._gagne || Math.random() * 100 < RIICHI;
        if (this._riichi) {
            this._resultat[0] = 0; this._resultat[1] = 0;
            if (!this._gagne && this._resultat[2] === 0) { this._resultat[2] = 1 + Math.floor(Math.random() * (SYMBOLES.length - 1)); }
            this._arrets[2] += 50;                       // le troisième se fait attendre
        } else if (!this._gagne && this._resultat[0] === 0 && this._resultat[1] === 0) {
            this._resultat[1] = 1 + Math.floor(Math.random() * (SYMBOLES.length - 1));   // deux 7 sans RIICHI : non
        }
        if (!this._riichi && this._signe && this._signe.cle === 'rouge' && !this._gagne) {
            this._resultat[0] = 0;                       // le 7 rouge tombe en premier
            if (this._resultat[1] === 0 && this._resultat[2] === 0) { this._resultat[2] = 1; }
        }
        this._riichiDit = false;
        this._sonne = [false, false, false];
        this._roul = [0, 0, 0];

        this.bitmap = new Bitmap(360, 150);
        this.x = Math.floor((Graphics.boxWidth - 360) / 2);
        this.y = Math.floor((Graphics.boxHeight - 150) / 2) - 20;
        this.z = 900;
    };

    /** Un perdant crédible : jamais trois fois le même symbole. */
    Sprite_Rouleaux.prototype.tirageperdant = function () {
        var r;
        do {
            r = [0, 1, 2].map(function () { return Math.floor(Math.random() * SYMBOLES.length); });
        } while (r[0] === r[1] && r[1] === r[2]);
        return r;
    };

    Sprite_Rouleaux.prototype.update = function () {
        Sprite.prototype.update.call(this);
        if (this._fini) { return; }
        this._images++;
        var self = this;

        for (var i = 0; i < 3; i++) {
            if (this._images < this._arrets[i]) {
                // il tourne : plus on approche de l'arrêt, plus il ralentit
                var reste = this._arrets[i] - this._images;
                var pas = reste > 20 ? 1 : (reste > 10 ? 2 : 4);
                if (this._images % pas === 0) {
                    this._roul[i] = (this._roul[i] + 1) % SYMBOLES.length;
                }
            } else {
                this._roul[i] = this._resultat[i];
                if (!this._sonne[i]) { this._sonne[i] = true; se(SE_ROUL, 70, 110 + i * 15); }
            }
        }
        if (this._riichi && !this._riichiDit && this._images >= this._arrets[1]) {
            this._riichiDit = true;
            se('Bell3', 90, 110);
        }
        this.dessiner();

        if (this._images > this._arrets[2] + 30) {
            this._fini = true;
            if (this.parent) { this.parent.removeChild(this); }
        }
    };

    Sprite_Rouleaux.prototype.dessiner = function () {
        var b = this.bitmap;
        b.clear();
        // le cadre de la machine
        b.fillRect(0, 0, 360, 150, 'rgba(12,6,24,0.92)');
        var bord = OR, ep = 4;
        if (this._signe) {                               // J4 : le cadre dit le signe, et il bat
            bord = COUL_SIGNES[this._signe.cle] || OR;
            ep = (Math.floor(this._images / 6) % 2) ? 7 : 5;
        }
        b.fillRect(0, 0, 360, ep, bord);
        b.fillRect(0, 150 - ep, 360, ep, bord);
        b.fillRect(0, 0, ep, 150, bord);
        b.fillRect(360 - ep, 0, ep, 150, bord);
        if (this._signe) {
            b.fontSize = 16; b.textColor = bord; b.outlineColor = 'rgba(0,0,0,0.9)'; b.outlineWidth = 4;
            b.drawText(this._signe.nom + ' · +' + this._signe.bonus, 0, 2, 360, 20, 'center');
        }

        for (var i = 0; i < 3; i++) {
            var x = 20 + i * 110;
            var immobile = this._images >= this._arrets[i];
            b.fillRect(x, 24, 100, 100, immobile ? 'rgba(255,215,0,0.16)' : 'rgba(255,255,255,0.07)');
            b.fontSize = 62;
            var rouge = this._signe && this._signe.cle === 'rouge' && i === 0 && immobile && this._roul[0] === 0;
            b.textColor = rouge ? '#ff3030' : (immobile && this._gagne ? OR : '#ffffff');
            b.outlineColor = 'rgba(0,0,0,0.9)';
            b.outlineWidth = 5;
            b.drawText(SYMBOLES[this._roul[i]], x, 34, 100, 80, 'center');
        }

        // la ligne de paiement
        b.fillRect(10, 73, 340, 2, this._gagne && this._images >= this._arrets[2]
            ? OR : 'rgba(255,255,255,0.20)');

        if (this._riichi && this._images >= this._arrets[1] && this._images < this._arrets[2]) {
            b.fontSize = 26;
            b.textColor = (Math.floor(this._images / 8) % 2) ? '#ff4040' : OR;
            b.drawText('RIICHI !', 0, 112, 360, 30, 'center');
        }
        if (this._images >= this._arrets[2] + 6) {
            b.fontSize = 24;
            b.textColor = this._gagne ? OR : '#bbbbbb';
            b.drawText(this._gagne ? 'JACKPOT' : 'RIEN', 0, 112, 360, 30, 'center');
        }
    };

    /** Pose les rouleaux sur la scène courante. Rend le nombre d'images à attendre. */
    function jouerRouleaux(gagne) {
        var scene = SceneManager._scene;
        if (!scene) { return 0; }
        var s = new Sprite_Rouleaux(gagne);
        // en combat comme sur la carte, on veut être par-dessus le décor
        scene.addChild(s);
        // la scène ne met pas à jour un enfant nu : on l'accroche à sa boucle
        var _maj = scene.update;
        if (!scene._rouleauxAccroches) {
            scene._rouleauxAccroches = true;
            scene.update = function () {
                _maj.call(this);
                if (this._rouleaux && !this._rouleaux._fini) { this._rouleaux.update(); }
            };
        }
        scene._rouleaux = s;
        return s._arrets[2] + 36;
    }

    //=========================================================================
    // ④ LES COMMANDES
    //=========================================================================
    var _pc = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (cmd, args) {
        _pc.call(this, cmd, args);
        if (String(cmd).toUpperCase() !== 'JACKPOT') { return; }
        var sub = String(args[0] || '').toLowerCase();

        // « JACKPOT win » et « JACKPOT fail » sont les commandes que JOKO avait
        // déjà posées dans CE21, en attente d'un plugin qui les écoute. On s'y
        // branche plutôt que d'en inventer d'autres : l'événement n'a pas à
        // changer pour que les rouleaux tournent.
        if (sub === 'win' || sub === 'fail') {
            if (sub === 'fail') { perdu(); }
            this.wait(jouerRouleaux(sub === 'win'));
        } else if (sub === 'rouleaux') {
            var g = String(args[1] || '').toLowerCase() === 'gagne';
            if (!g) { perdu(); }
            this.wait(jouerRouleaux(g));        // l'événement attend la fin
        } else if (sub === 'lancer') {
            Jackpot.ouvrir(parseInt(args[1]) || PORTEUR);
        } else if (sub === 'arreter') {
            Jackpot.fermer(true);
        }
    };
})();
