//=============================================================================
// LeMouchard.js — v1.2
//=============================================================================
/*:
 * @plugindesc v1.2 ■ Le mouchard des gels : le jeu note tout seul chaque moment où l'écran reste figé, ce qu'il faisait et qui a pris le temps. Maj+F7 les montre.
 * @author JOKO (Claude)
 *
 * @param seuil
 * @text Un gel, à partir de (millisecondes)
 * @desc Une image qui met plus longtemps à venir, ou un combat où plus rien ne bouge aussi longtemps, est noté.
 * @type number
 * @min 200
 * @default 1500
 *
 * @param ipsMin
 * @text Le jeu rame, sous (images par seconde)
 * @desc En combat, deux secondes de suite sous ce nombre d'images par seconde (60 = la vitesse normale) sont notées, une fois par combat. 0 : jamais.
 * @type number
 * @min 0
 * @default 25
 *
 * @param garder
 * @text Gels gardés
 * @desc Les plus anciens partent.
 * @type number
 * @min 5
 * @default 60
 *
 * @param fichier
 * @text Fichier (sur PC)
 * @desc Dans le dossier du jeu. Vide : pas de fichier (le navigateur seulement).
 * @default mouchard.txt
 *
 * @param profileur
 * @text Le profileur (sur PC)
 * @desc ⚠ NE PAS ALLUMER : dans NW.js, il ferme le jeu au début de chaque combat (2026-12-07). En combat, le profileur de V8 écoute (une mesure toutes les 2 ms).
 * @type boolean
 * @default false
 *
 * @help
 * ============================================================================
 *  LE MOUCHARD DES GELS
 * ============================================================================
 *  JOKO, le 2026-12-05 : « il y a parfois des gros moments de lag où ça fait
 *  une action et que ça bouge pas pendant plusieurs secondes. Il y a ça même
 *  en ligne aussi », puis, à « je n'ai pas réussi à le reproduire » : « Le
 *  mouchard ».
 *
 *  Le jeu note, sans rien changer au jeu :
 *   ■ L'IMAGE FIGÉE — une image a mis plus de `seuil` à venir (le jeu a
 *     calculé, ou chargé, pendant tout ce temps) : combien de temps, où, ce que
 *     faisait le combat, et ce qui a pris le temps dans la dernière image
 *     (la logique du jeu, le dessin).
 *   ■ RIEN NE BOUGE — en combat, pendant une action, plus de `seuil` sans
 *     animation qui joue, sans personne qui marche, sans chiffre qui saute,
 *     sans message : ce que le combat attendait (une animation qui attend ses
 *     images — leur nom —, la pause du journal, la séquence de Yanfly et sa
 *     commande, un événement de la troupe, une image qui charge). Il faut
 *     aussi assez d'images (le `seuil` à 60 images par seconde) : une pause
 *     normale du jeu, qui paraît longue seulement parce que le jeu rame,
 *     n'est pas un « rien ne bouge » — c'est le relevé d'après.
 *   ■ LE JEU RAME — en combat, deux secondes sous `ipsMin` images par
 *     seconde (une fois par combat) : tout y est plus lent, les pauses aussi.
 *   Un onglet caché (le navigateur arrête le jeu) n'est pas un gel.
 *
 *  OÙ LE LIRE
 *   ■ Sur PC : le fichier mouchard.txt, dans le dossier du jeu (une ligne
 *     par gel, les plus récents en bas).
 *   ■ Partout (et en ligne) : Maj+F7 affiche les derniers gels par-dessus le
 *     jeu ; Maj+F7 de nouveau le ferme. Ils sont gardés dans le navigateur
 *     d'une partie à l'autre.
 *   Quand ça a gelé : Maj+F7, une capture d'écran, et tu me l'envoies.
 *
 *  QUI A PRIS LE TEMPS (v1.1, 2026-12-06)
 *   Une image figée de JOKO disait « logique 1459 ms » pendant l'Attaque de
 *   ludwing contre ordo, sans dire quoi : pas reproduit ici (ni la réflexion
 *   d'ordo, ni sa page à 50 %). Maintenant la ligne le dit :
 *   ■ « le temps : BattleManager.updateAction 1320 ms, Game_Action.apply… »
 *     — un chrono sur chaque grand morceau du jeu (chaque fonction de
 *     BattleManager, le coup, l'IA des ennemis, chaque commande d'événement,
 *     chaque fenêtre et chaque calque de la scène) ; le temps de chacun sans
 *     ses morceaux, les trois plus gros. Toujours là, presque sans coût.
 *   ■ « le profileur : noter (LaSagesse.js:147) 1180 ms · mémoire 40 ms » —
 *     sur PC, pendant un combat, le profileur de V8 écoute (relancé à chaque
 *     saisie) ; une image figée dit la fonction des plugins qui calculait, et
 *     le temps du ramasse-miettes (« mémoire »). En ligne, pas de profileur.
 *
 *  UNE CHUTE N'EST PAS UN GEL (v1.2, 2026-12-07)
 *   « RIEN NE BOUGE 3.4 s · troupe 21 · tour 21 · Korrah · Valse des
 *   Positions · attend « effect » » : c'était la chute de Kevératus — MV fait
 *   durer celle d'un boss autant d'images que son image est haute (262, 4,4 s,
 *   moins le chiffre du coup). Une chute, un clignotement, une apparition
 *   (l'effet d'un combattant) bougent : ce n'est plus noté.

 *  Pour un banc : Mouchard.gels() (la liste), Mouchard.vider(), Mouchard.ipsMin,
 *                 Mouchard._eteint = true coupe tout ; Mouchard.chronos() (le
 *                 temps de la dernière image, par morceau) ; Mouchard._profileur
 *                 ({ demarrer(), arreter(rappel(profil)) }) remplace celui de V8,
 *                 Mouchard.profileurEcoute() ;
 *                 Mouchard.lireProfil(profil, ms) (ce qui a pris le temps).
 */
var Mouchard = window.Mouchard || {};
window.Mouchard = Mouchard;
(function () {
    'use strict';
    var P = PluginManager.parameters('LeMouchard');
    var SEUIL = Math.max(200, Number(P.seuil) || 1500);
    var GARDER = Math.max(5, Number(P.garder) || 60);
    Mouchard.ipsMin = P.ipsMin === undefined || P.ipsMin === '' ? 25 : Math.max(0, Number(P.ipsMin) || 0);   // lu à chaque image (un banc le change)
    var IMAGES_MIN = Math.round(SEUIL * 60 / 1000);   // « rien ne bouge » : aussi long à pleine vitesse
    var FICHIER = String(P.fichier === undefined ? 'mouchard.txt' : P.fichier).trim();
    var PROFILEUR = String(P.profileur === undefined ? 'false' : P.profileur) === 'true';   // éteint par défaut (2026-12-07 : pas essayé dans NW.js)
    var CLE = 'Project1-mouchard';
    Mouchard._eteint = false;

    // ── la liste, gardée dans le navigateur (et le fichier sur PC) ─────────────
    var liste = null;
    function lire() {
        if (liste) return liste;
        liste = [];
        try { var t = window.localStorage && localStorage.getItem(CLE); if (t) liste = JSON.parse(t) || []; } catch (e) { liste = []; }
        return liste;
    }
    function ligne(g) {
        var nom = g.genre === 'image' ? 'IMAGE FIGÉE' : g.genre === 'lent' ? 'LE JEU RAME (' + g.ips + ' images/s)' : 'RIEN NE BOUGE';
        return g.quand + ' · ' + nom + ' ' + (g.ms / 1000).toFixed(1) + ' s · ' + g.ou
            + (g.action ? ' · ' + g.action : '') + (g.attend ? ' · attend : ' + g.attend : '') + (g.calcul ? ' · ' + g.calcul : '');
    }
    function ecrireFichier(g) {
        if (!FICHIER || !Utils.isNwjs()) return;
        try {
            var fs = require('fs'), path = require('path');
            var base = path.dirname(process.mainModule.filename);
            var f = path.join(base, FICHIER);
            var t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(function (l) { return l; }) : [];
            t.push(ligne(g));
            if (t.length > GARDER * 4) t = t.slice(t.length - GARDER * 4);
            fs.writeFileSync(f, t.join('\n') + '\n');
        } catch (e) { /* un disque en lecture seule n'arrête pas le jeu */ }
    }
    function noter(g) {
        var l = lire();
        var d = new Date();
        function z(n) { return (n < 10 ? '0' : '') + n; }
        g.quand = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds());
        g.ms = Math.round(g.ms);
        l.push(g);
        if (l.length > GARDER) l.splice(0, l.length - GARDER);
        try { if (window.localStorage) localStorage.setItem(CLE, JSON.stringify(l)); } catch (e) { }
        ecrireFichier(g);
        if (fenetre) fenetre._cle = '';
        return g;
    }
    /** Une ligne déjà notée qui reçoit la suite (le profileur répond après coup). */
    function completer(g, ajout) {
        g.calcul = (g.calcul ? g.calcul + ' · ' : '') + ajout;
        try { if (window.localStorage) localStorage.setItem(CLE, JSON.stringify(lire())); } catch (e) { }
        if (FICHIER && Utils.isNwjs()) {
            try {
                var fs = require('fs'), path = require('path');
                fs.appendFileSync(path.join(path.dirname(process.mainModule.filename), FICHIER), '    ↳ ' + ajout + '\n');
            } catch (e) { }
        }
        if (fenetre) fenetre._cle = '';
    }
    Mouchard.gels = function () { return lire().slice(); };
    Mouchard.vider = function () { liste = []; try { if (window.localStorage) localStorage.removeItem(CLE); } catch (e) { } };
    Mouchard.ligne = ligne;

    // ── où l'on est, ce que fait le combat ───────────────────────────────────
    function enCombat() { return SceneManager._scene instanceof Scene_Battle && $gameParty && $gameParty.inBattle(); }
    function ou() {
        var s = SceneManager._scene;
        if (!s) return '—';
        if (enCombat()) {
            var t = $gameTroop && $gameTroop._troopId, tr = t && $dataTroops[t];
            return 'combat · troupe ' + t + (tr ? ' « ' + tr.name + ' »' : '') + ' · tour ' + $gameTroop.turnCount() + ' · ' + (BattleManager._phase || '?');
        }
        if (s instanceof Scene_Map && $gameMap) {
            var info = $dataMapInfos && $dataMapInfos[$gameMap.mapId()];
            return 'carte ' + $gameMap.mapId() + (info ? ' « ' + info.name + ' »' : '');
        }
        return s.constructor.name;
    }
    function action() {
        if (!enCombat()) return '';
        var s = BattleManager._subject, a = BattleManager._action, it = a && a.item && a.item();
        var t = (s ? s.name() : '') + (it ? ' · ' + it.name + (it.id ? ' #' + it.id : '') : '');
        var q = BattleManager._actSeq;
        if (q && q[0]) t += ' · séquence « ' + String(q[0]).toLowerCase() + (q[1] && q[1].length ? ': ' + q[1].join(', ') : '') + ' »';
        return t;
    }
    function nom(b) { return b && b._url ? decodeURIComponent(String(b._url).split('/').pop()) : '?'; }
    function animationsQuiAttendent(sp) {
        var n = [];
        var tous = (sp._actorSprites || []).concat(sp._enemySprites || []);
        tous.forEach(function (bs) {
            (bs._animationSprites || []).forEach(function (a) {
                if (a.isPlaying() && !a.isReady()) {
                    [a._bitmap1, a._bitmap2].forEach(function (b) { if (b && !b.isReady() && n.indexOf(nom(b)) < 0) n.push(nom(b)); });
                    if (!n.length) n.push('(toutes les images en mémoire)');
                }
            });
        });
        return n;
    }
    function imagesEnChargement() {
        var n = [];
        try {
            var c = ImageManager.cache && ImageManager.cache._inner;        // le cache des « Desktop_Updates » de YEP (celui du jeu)
            if (c) { for (var k in c) { var b = c[k].item; if (b && !b.isReady()) n.push(nom(b)); } }
            else {
                var it = ImageManager._imageCache && ImageManager._imageCache._items;
                for (var j in it) { var d = it[j].bitmap; if (d && !d.isReady() && !(d.isRequestOnly && d.isRequestOnly())) n.push(nom(d)); }
            }
        } catch (e) { }
        return n;
    }
    /** Ce que le combat attend, en mots. */
    function attend() {
        var s = SceneManager._scene, sp = s && s._spriteset, L = BattleManager._logWindow, r = [];
        if (sp) { var a = animationsQuiAttendent(sp); if (a.length) r.push('une animation attend ses images (' + a.slice(0, 3).join(', ') + ')'); }
        if (L && L._waitCount > 0) r.push('la pause du journal (' + L._waitCount + ' images)');
        if (L && L._waitMode) r.push('le journal attend « ' + L._waitMode + ' »');
        if ($gameTroop && $gameTroop.isEventRunning && $gameTroop.isEventRunning()) {
            var it = $gameTroop._interpreter, c = it && it._list && it._list[it._index];
            r.push('un événement de la troupe' + (c ? ' (commande ' + c.code + (it._waitMode ? ', attend « ' + it._waitMode + ' »' : '') + (it._waitCount ? ', attente ' + it._waitCount : '') + ')' : ''));
        }
        if ($gameTemp && $gameTemp.isCommonEventReserved && $gameTemp.isCommonEventReserved()) r.push('un événement commun réservé');
        var ch = imagesEnChargement();
        if (ch.length) r.push('images en chargement : ' + ch.slice(0, 4).join(', ') + (ch.length > 4 ? '…' : ''));
        if (!r.length) r.push('rien de connu (la séquence elle-même)');
        return r.join(' ; ');
    }

    // ── qui a pris le temps : un chrono par grand morceau (v1.1) ──────────────
    // Chaque morceau compte son temps sans celui des morceaux qu'il appelle (une pile).
    var pile = [], soi = {}, soiDernier = {};
    function chrono(nom, f, ctx, args) {
        if (Mouchard._eteint) return f.apply(ctx, args);
        var t0 = performance.now();
        pile.push(0);
        try { return f.apply(ctx, args); }
        finally {
            var d = performance.now() - t0, enfants = pile.pop();
            soi[nom] = (soi[nom] || 0) + d - enfants;
            if (pile.length) pile[pile.length - 1] += d;
        }
    }
    function envelopper(obj, cle, nom) {
        var f = obj[cle];
        if (typeof f !== 'function' || f._mouchard) return;
        var g = function () { return chrono(nom, f, this, arguments); };
        g._mouchard = f;
        obj[cle] = g;
    }
    function nomDe(o) { return o && o.constructor && o.constructor.name || '?'; }
    // les calques de la scène et les fenêtres : par leur nom
    // (comme les versions de YEP_X_CoreUpdatesOpt, qu'elles remplacent : la longueur prise d'avance)
    function majEnfants(o) {
        var c = o.children, n = c.length;
        for (var i = 0; i < n; ++i) { var child = c[i]; if (child && child.update) chrono(nomDe(child), child.update, child, []); }
    }
    Scene_Base.prototype.updateChildren = function () { majEnfants(this); };
    WindowLayer.prototype.update = function () { majEnfants(this); };
    // une commande d'événement : laquelle, et de qui
    var _exec = Game_Interpreter.prototype.executeCommand;
    Game_Interpreter.prototype.executeCommand = function () {
        var c = this._list && this._list[this._index];
        if (!c) return _exec.apply(this, arguments);
        var qui = this._eventId ? 'év. ' + this._mapId + ':' + this._eventId : $gameParty.inBattle() ? 'troupe' : 'commun';
        return chrono(qui + ' · commande ' + c.code + (c.code === 355 || c.code === 655 ? ' (script)' : c.code === 117 ? ' (commun ' + c.parameters[0] + ')' : ''), _exec, this, arguments);
    };
    // le reste, une fois tous les plugins chargés : BattleManager entier, le coup, l'IA, les événements de la carte
    var _boot = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function () {
        _boot.apply(this, arguments);
        Object.keys(BattleManager).forEach(function (k) { envelopper(BattleManager, k, 'BattleManager.' + k); });
        envelopper(Game_Action.prototype, 'apply', 'Game_Action.apply');
        envelopper(Game_Enemy.prototype, 'makeActions', 'Game_Enemy.makeActions');
        envelopper(Game_Enemy.prototype, 'setAIPattern', 'Game_Enemy.setAIPattern');
        envelopper(Game_Actor.prototype, 'makeActions', 'Game_Actor.makeActions');
        envelopper(Game_Map.prototype, 'updateEvents', 'Game_Map.updateEvents');
        envelopper(Game_Map.prototype, 'updateInterpreter', 'Game_Map.updateInterpreter');
        envelopper(Game_Troop.prototype, 'updateInterpreter', 'Game_Troop.updateInterpreter');
        envelopper(Game_Screen.prototype, 'update', 'Game_Screen.update');
        envelopper(Game_Party.prototype, 'requestMotionRefresh', 'Game_Party.requestMotionRefresh');
        envelopper(Game_Battler.prototype, 'refresh', 'Game_Battler.refresh');
        envelopper(Window_BattleStatus.prototype, 'refresh', 'Window_BattleStatus.refresh');
    };
    /** Les trois plus gros morceaux d'une image, en mots. */
    function quiDe(t, total) {
        var l = Object.keys(t).map(function (k) { return [k, t[k]]; }).filter(function (x) { return x[1] >= 20; })
            .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
        var compte = 0;
        for (var k in t) compte += t[k];
        var r = l.map(function (x) { return x[0] + ' ' + Math.round(x[1]) + ' ms'; });
        if (total - compte >= 50) r.push('hors des morceaux ' + Math.round(total - compte) + ' ms');
        return r.length ? 'le temps : ' + r.join(', ') : '';
    }
    Mouchard.chronos = function () { var r = {}; for (var k in soiDernier) r[k] = Math.round(soiDernier[k] * 10) / 10; return r; };

    // ── le profileur de V8, en combat, sur PC (v1.1) ──────────────────────────
    var CORE = /^(rpg_[a-z]+|main|pixi[^/]*|fpsmeter|lz-string|iphone-inline-video[^/]*|casse_web)\.js$/i;
    function fichierDe(url) { var f = String(url || '').split(/[\\/]/).pop().split('?')[0]; try { return decodeURIComponent(f); } catch (e) { return f; } }
    // une fonction du navigateur (performance.now, Array.forEach…) : pas de fichier, pas de ligne
    function natif(f) { return !f.url && (f.lineNumber < 0 || /^\(/.test(f.functionName)); }
    /** Ce qui a pris le temps dans les `ms` dernières millisecondes d'un profil de V8. */
    function lireProfil(profil, ms) {
        if (!profil || !profil.nodes || !profil.samples) return '';
        var parent = {}, noeud = {};
        profil.nodes.forEach(function (n) { noeud[n.id] = n; (n.children || []).forEach(function (c) { parent[c] = n.id; }); });
        var deltas = profil.timeDeltas || [], n = profil.samples.length, fin = 0, temps = [];
        for (var i = 0; i < n; i++) { fin += deltas[i] || 0; temps.push(fin); }
        var depuis = fin - ms * 1000, par = {}, memoire = 0, total = 0;
        for (var j = 0; j < n; j++) {
            if (temps[j] < depuis) continue;
            var dt = j + 1 < n ? (deltas[j + 1] || 0) : 0, nd = noeud[profil.samples[j]];
            total += dt;
            if (!nd) continue;
            var nomF = nd.callFrame.functionName;
            if (nomF === '(garbage collector)') { memoire += dt; continue; }
            if (nomF === '(idle)' || nomF === '(program)' || nomF === '(root)') continue;
            // la fonction la plus profonde qui n'est pas du moteur de MV
            var x = nd;
            while (x && x.callFrame && (CORE.test(fichierDe(x.callFrame.url)) || natif(x.callFrame))) x = noeud[parent[x.id]];
            if (!x || !x.callFrame || x.callFrame.functionName === '(root)') x = nd;
            var f = x.callFrame, fich = fichierDe(f.url);
            var cle = (f.functionName || '(anonyme)') + (fich ? ' (' + fich + ':' + (f.lineNumber + 1) + ')' : '');
            par[cle] = (par[cle] || 0) + dt;
        }
        var l = Object.keys(par).map(function (k) { return [k, par[k] / 1000]; }).filter(function (x) { return x[1] >= 20; })
            .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
        var r = l.map(function (x) { return x[0] + ' ' + Math.round(x[1]) + ' ms'; });
        if (memoire / 1000 >= 20) r.push('mémoire (ramasse-miettes) ' + Math.round(memoire / 1000) + ' ms');
        return r.length ? 'le profileur : ' + r.join(', ') : '';
    }
    Mouchard.lireProfil = lireProfil;
    function profileurDeV8() {
        if (!PROFILEUR || !Utils.isNwjs()) return null;
        try {
            var inspector = require('inspector'), session = new inspector.Session();
            session.connect();
            session.post('Profiler.enable');
            session.post('Profiler.setSamplingInterval', { interval: 2000 });
            return {
                demarrer: function () { session.post('Profiler.start'); },
                arreter: function (rappel) { session.post('Profiler.stop', function (err, r) { rappel(err ? null : r && r.profile); }); }
            };
        } catch (e) { return null; }
    }
    var prof = { etat: 'eteint', attente: null };
    function profileur() {
        if (Mouchard._profileur === undefined) Mouchard._profileur = profileurDeV8();
        return Mouchard._profileur;
    }
    /** (Re)part de zéro : à chaque saisie, le profil d'avant est jeté (sa taille reste petite). */
    function relancer() {
        var p = profileur();
        if (!p || Mouchard._eteint || prof.etat === 'arret') return;
        try {
            if (prof.etat === 'marche') { prof.etat = 'arret'; p.arreter(function () { prof.etat = 'eteint'; relancer(); }); return; }
            p.demarrer(); prof.etat = 'marche';
        } catch (e) { prof.etat = 'eteint'; }
    }
    function arreterSans() {
        var p = profileur();
        if (!p || prof.etat !== 'marche') return;
        prof.etat = 'arret';
        try { p.arreter(function () { prof.etat = 'eteint'; }); } catch (e) { prof.etat = 'eteint'; }
    }
    /** Une image figée : le profil dit qui, puis il repart. */
    function interroger(g, ms) {
        var p = profileur();
        if (!p || prof.etat !== 'marche') return;
        prof.etat = 'arret';
        try {
            p.arreter(function (profil) {
                prof.etat = 'eteint';
                var t = '';
                try { t = lireProfil(profil, ms + 50); } catch (e) { }
                if (t) completer(g, t);
                if (enCombat()) relancer();
            });
        } catch (e) { prof.etat = 'eteint'; }
    }
    Mouchard.profileurEcoute = function () { return prof.etat === 'marche'; };
    var _startInput = BattleManager.startInput;
    BattleManager.startInput = function () { _startInput.apply(this, arguments); if (enCombat()) relancer(); };
    var _sbStart = Scene_Battle.prototype.start;
    Scene_Battle.prototype.start = function () { _sbStart.apply(this, arguments); relancer(); };
    var _sbStop = Scene_Battle.prototype.terminate;
    Scene_Battle.prototype.terminate = function () { arreterSans(); return _sbStop.apply(this, arguments); };

    // ── ① l'image figée : le temps entre deux images ─────────────────────────
    var cache = false;                 // l'onglet a été caché depuis la dernière image
    try { document.addEventListener('visibilitychange', function () { cache = true; }); } catch (e) { }
    var dernier = 0, tLogique = 0, tDessin = 0;     // le temps passé dans la dernière image
    var figee = false;
    var cumulL = 0, cumulD = 0, cumulN = 0;         // depuis le début : de quoi faire la moyenne d'une fenêtre « le jeu rame »                              // une image figée depuis le début de la fenêtre « le jeu rame »
    var _updScene = SceneManager.updateScene;
    SceneManager.updateScene = function () {
        var t = performance.now();
        _updScene.apply(this, arguments);
        tLogique += performance.now() - t;
    };
    var _render = SceneManager.renderScene;
    SceneManager.renderScene = function () {
        var t = performance.now();
        _render.apply(this, arguments);
        tDessin += performance.now() - t;
    };
    var _main = SceneManager.updateMain;
    SceneManager.updateMain = function () {
        var t = performance.now();
        if (!Mouchard._eteint && dernier && !cache && !document.hidden && t - dernier >= SEUIL && SceneManager._scene && SceneManager.isCurrentSceneStarted()) {
            figee = true;
            var qui = quiDe(soi, tLogique);
            var g = noter({ genre: 'image', ms: t - dernier, ou: ou(), action: action(), attend: enCombat() ? attend() : '',
                    calcul: 'la dernière image : logique ' + Math.round(tLogique) + ' ms, dessin ' + Math.round(tDessin) + ' ms' + (qui ? ' · ' + qui : '') });
            interroger(g, t - dernier);
        }
        cache = false;
        cumulL += tLogique; cumulD += tDessin; cumulN++;
        tLogique = 0; tDessin = 0;
        var vu = soiDernier; soiDernier = soi; soi = vu;
        for (var k in soi) delete soi[k];
        dernier = t;
        _main.apply(this, arguments);
    };

    // ── ② rien ne bouge : un combat qui attend sans que rien ne bouge ────────
    var PHASES = { turn: 1, action: 1, phaseChange: 1, actionList: 1, actionTargetList: 1, turnEnd: 1 };
    var episode = null;
    /** Ce qui bouge à l'écran, en un mot ('' : rien ne bouge). */
    function bouge(s) {
        var sp = s._spriteset;
        if (!sp) return 'scène';
        if ($gameMessage.isBusy()) return 'message';
        if (sp.isAnyoneMoving && sp.isAnyoneMoving()) return 'pas';
        if (sp.isPopupPlaying && sp.isPopupPlaying()) return 'chiffres';
        if (sp.isAnimationPlaying && sp.isAnimationPlaying() && !animationsQuiAttendent(sp).length) return 'animation';
        if ($gameScreen && ($gameScreen._shakeDuration > 0 || $gameScreen._flashDuration > 0)) return 'écran';
        if (sp.isEffecting && sp.isEffecting()) return 'effet';   // une chute (celle d'un boss : 4 s), un clignotement (v1.2)
        return '';
    }
    function fermer(t) {
        if (episode && t - episode.t0 >= SEUIL && episode.n >= IMAGES_MIN) {
            noter({ genre: 'immobile', ms: t - episode.t0, ou: episode.ou, action: episode.action, attend: episode.attend,
                    calcul: Math.round(episode.n * 1000 / (t - episode.t0)) + ' images/s' });
        }
        episode = null;
    }
    // ③ le jeu rame : deux secondes sous IPS_MIN images par seconde, une fois par combat
    var fenetreIps = null;
    function compterIps(scene, t) {
        var IPS_MIN = Mouchard.ipsMin;
        if (!IPS_MIN || scene._mouchardLent) { fenetreIps = null; return; }
        function neuve() { fenetreIps = { scene: scene, t0: t, n: 0, l: cumulL, d: cumulD, i: cumulN }; figee = false; }
        if (!fenetreIps || fenetreIps.scene !== scene || cache || document.hidden) { neuve(); return; }
        fenetreIps.n++;
        if (t - fenetreIps.t0 < 2000) { return; }
        var ips = fenetreIps.n * 1000 / (t - fenetreIps.t0);
        if (ips < IPS_MIN && !figee) {
            scene._mouchardLent = true;
            var k = Math.max(1, cumulN - fenetreIps.i);
            noter({ genre: 'lent', ips: Math.round(ips), ms: t - fenetreIps.t0, ou: ou(), action: action(),
                    calcul: 'par image, en moyenne : logique ' + Math.round((cumulL - fenetreIps.l) / k) + ' ms, dessin ' + Math.round((cumulD - fenetreIps.d) / k) + ' ms' });
        }
        neuve();
    }
    var _upd = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _upd.apply(this, arguments);
        if (Mouchard._eteint) { episode = null; return; }
        var t = performance.now();
        compterIps(this, t);
        var b = !SceneManager.isCurrentSceneStarted() ? 'scène' : !PHASES[BattleManager._phase] ? 'phase' : BattleManager._victoryPhase ? 'victoire' : bouge(this);
        if (b) { fermer(t); return; }
        if (!episode) episode = { t0: t, n: 0, ou: ou(), action: action(), attend: attend() };
        else if (t - episode.t0 >= SEUIL * 0.5 && !episode.vu) { episode.vu = true; episode.attend = attend(); episode.action = action() || episode.action; }
        episode.n++;
    };
    var _term = Scene_Battle.prototype.terminate;
    Scene_Battle.prototype.terminate = function () { fermer(performance.now()); return _term.apply(this, arguments); };

    // ── Maj+F7 : les derniers gels, par-dessus le jeu ────────────────────────
    var fenetre = null, ouvert = false;
    function Sprite_Mouchard() { this.initialize.apply(this, arguments); }
    Sprite_Mouchard.prototype = Object.create(Sprite.prototype);
    Sprite_Mouchard.prototype.constructor = Sprite_Mouchard;
    Sprite_Mouchard.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this, new Bitmap(Graphics.boxWidth, Graphics.boxHeight));
        this._cle = '';
    };
    Sprite_Mouchard.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var l = lire(), cle = l.length + '/' + (l.length ? l[l.length - 1].quand : '');
        if (cle === this._cle) return;
        this._cle = cle;
        var b = this.bitmap, w = b.width, h = b.height, y = 12;
        b.clear();
        b.fillRect(0, 0, w, h, 'rgba(0,0,0,0.85)');
        b.fontSize = 18; b.textColor = '#ffd84a';
        b.drawText('Le mouchard — ' + l.length + ' gel' + (l.length > 1 ? 's' : '') + ' noté' + (l.length > 1 ? 's' : '') + ' (Maj+F7 pour fermer)', 12, y, w - 24, 24);
        y += 30; b.fontSize = 14;
        if (!l.length) { b.textColor = '#ffffff'; b.drawText('Aucun gel noté pour l\'instant.', 12, y, w - 24, 20); return; }
        var ctx = b._context;
        for (var i = l.length - 1; i >= 0 && y < h - 20; i--) {
            var g = l[i];
            b.textColor = g.genre === 'image' ? '#ff9a7a' : '#9ad0ff';
            b.drawText(g.quand + ' · ' + (g.genre === 'image' ? 'IMAGE FIGÉE' : g.genre === 'lent' ? 'LE JEU RAME (' + g.ips + ' images/s)' : 'RIEN NE BOUGE') + ' ' + (g.ms / 1000).toFixed(1) + ' s', 12, y, w - 24, 18);
            y += 18; b.textColor = '#ffffff';
            var texte = g.ou + (g.action ? ' · ' + g.action : '') + (g.attend ? ' · attend : ' + g.attend : '') + (g.calcul ? ' · ' + g.calcul : '');
            ctx.font = b._makeFontNameText();
            var mots = texte.split(' '), cur = '';
            for (var k = 0; k < mots.length && y < h - 20; k++) {
                var essai = cur ? cur + ' ' + mots[k] : mots[k];
                if (ctx.measureText(essai).width > w - 40 && cur) { b.drawText(cur, 24, y, w - 36, 18); y += 17; cur = mots[k]; }
                else cur = essai;
            }
            if (cur && y < h - 20) { b.drawText(cur, 24, y, w - 36, 18); y += 17; }
            y += 6;
        }
    };
    function basculer() {
        var s = SceneManager._scene;
        if (!s) return;
        if (fenetre && fenetre.parent) fenetre.parent.removeChild(fenetre);
        ouvert = !ouvert;
        if (ouvert) { fenetre = fenetre || new Sprite_Mouchard(); fenetre._cle = ''; s.addChild(fenetre); }
    }
    Mouchard.basculer = basculer;
    document.addEventListener('keydown', function (e) {
        if (e.keyCode === 118 && e.shiftKey && !Mouchard._eteint) { basculer(); e.preventDefault(); }
    });
    // la fenêtre suit d'une scène à l'autre tant qu'elle est ouverte
    var _start = Scene_Base.prototype.start;
    Scene_Base.prototype.start = function () {
        _start.apply(this, arguments);
        if (ouvert && fenetre) { if (fenetre.parent) fenetre.parent.removeChild(fenetre); this.addChild(fenetre); }
    };
})();
