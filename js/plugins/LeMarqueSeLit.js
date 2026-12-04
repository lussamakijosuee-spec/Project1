//=============================================================================
// LeMarqueSeLit.js — v1.1
// ludwing lit l'ennemi qu'il a marqué : ce qu'il va faire se voit, et arrive.
// RPG Maker MV   ·   pour JOKO
//=============================================================================
/*:
 * @plugindesc v1.1 ■ 👁 Un ennemi Marqué montre, pendant la saisie, ce qu'il va faire (« 👁 Coup → Cible ») — et c'est ce qu'il fait. Ce qu'un ennemi annonce (l'élan, « Lent… ») arrive aussi.
 * @author JOKO
 *
 * @param etatMarque
 * @text État « Marqué »
 * @type state
 * @default 213
 * @desc L'état que pose ludwing (Marquer la Cible, Registre) : 213 « 👁 Marqué ».
 *
 * @param montrer
 * @text Il le montre
 * @type boolean
 * @default true
 * @desc Au-dessus de l'ennemi Marqué, pendant qu'on choisit : « 👁 Coup → Cible ».
 *
 * @param tenir
 * @text Ce qui est montré arrive
 * @type boolean
 * @default true
 * @desc Il joue ce qui a été montré : l'IA ne le choisit pas de nouveau au moment d'agir.
 *
 * @param couleur
 * @text Couleur
 * @type string
 * @default #e0b8ff
 *
 * @param lignesMax
 * @text Longueur d'un nom
 * @type number
 * @min 8
 * @default 24
 * @desc Un nom de compétence plus long ne garde que sa fin (« Parole du Feu : Braise » → « Braise »).
 *
 * @help
 * ============================================================================
 *   LE MARQUÉ SE LIT — JOKO, 2026-12-04, sur L1 : « Oui suis ton ordre »
 *   (les deux options proposées : le coup et la cible ; ce qui est montré arrive).
 * ============================================================================
 *   ludwing, le stratège : *« beaucoup plus de ruse que les autres »*. Un ennemi
 *   qu'il a marqué (👁 Marqué, l'état 213) n'a plus de secret pour lui.
 *
 *   ① Pendant la saisie, au-dessus de chaque ennemi Marqué :
 *        « 👁 Braise → Vesper »     (un coup sur un héros)
 *        « 👁 Onde → tout le groupe »
 *        « 👁 Garde → lui-même »
 *        « 👁 Il attend »          (rien ce tour-ci)
 *      une ligne par action s'il en a deux. Une cible « au hasard » est tirée
 *      dès la saisie : c'est elle qui est montrée.
 *
 *   ② Ce qui est montré arrive. L'IA de Yanfly (« Dynamic Actions ») refait le
 *      choix d'un ennemi au moment où il agit : pour un ennemi montré, elle ne
 *      le refait pas. Trois exceptions, dites au-dessus de lui :
 *        · sa cible est tombée entre-temps (ou une provocation l'attire) :
 *          « 👁 Il change de cible · ludwing » ;
 *        · il ne peut plus le faire (scellé, plus de PM) ou il est confus :
 *          « 👁 Il se ravise » — l'IA choisit, comme avant ;
 *        · un coup forcé (les mécaniques de boss) passe toujours avant.
 *      Être marqué pendant le tour ne montre rien : c'est à la saisie suivante.
 *
 *   v1.1 — CE QUI EST ANNONCÉ ARRIVE (JOKO, 2026-12-04, sur le bug trouvé en
 *   faisant L1 : « Oui, ce qui est annoncé arrive »). YEP effaçait aussi ce que
 *   d'autres systèmes décident à la saisie, de deux façons : au moment d'agir
 *   (getNextSubject → setAIPattern), et chaque fois qu'un héros commence à
 *   choisir (createActions refait les actions d'un ennemi qui n'en a pas).
 *   L'Ogre annonçait « ⚠ Il prend son élan » (il ne fait rien ce tour-ci) et
 *   frappait ×2 le tour même. Une décision marquée par LeMarqueSeLit.decide(e)
 *   tient jusqu'à la fin du tour, comme ce qui est montré au-dessus d'un
 *   Marqué : l'élan et « Il te reprend » (LesInstincts), la Veille des
 *   Pleureuses, « 🌳 Lent… » et « Il se souvient » (LesPeuples), les deux
 *   actions de la Bête et la Pluie de Météores (MahoragaBoss). Une action
 *   devenue impossible est rechoisie, sans rien dire. Les autres ennemis
 *   gardent l'IA de Yanfly, qui réagit au moment d'agir.
 *
 *   Pour un banc : LeMarqueSeLit.lu(e) (ce qui est montré), .texte(e),
 *   LeMarqueSeLit._sansTenir = true le montre sans le tenir, LeMarqueSeLit._eteint = true
 *   coupe tout.
 *
 *   Placer APRÈS LaSagesse (ordo réfléchit aussi au moment d'agir : c'est ce
 *   qui a été montré qui gagne) et avant CombatFluide (le dernier).
 */
(function () {
    'use strict';
    var P = PluginManager.parameters('LeMarqueSeLit');
    var MARQUE = Number(P['etatMarque'] || 213);
    var MONTRER = String(P['montrer'] || 'true') !== 'false';
    var TENIR = String(P['tenir'] || 'true') !== 'false';
    var COULEUR = String(P['couleur'] || '#e0b8ff');
    var NOM_MAX = Number(P['lignesMax'] || 24);

    var LeMarqueSeLit = window.LeMarqueSeLit = { _eteint: false, _jeton: 0 };

    function enCombat() { return $gameParty && $gameParty.inBattle(); }
    function annonce(b, t) {
        if (window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, t, COULEUR); }
    }
    function nomCourt(item) {
        var n = item ? String(item.name || '') : '';
        if (n.length > NOM_MAX && n.indexOf(' : ') >= 0) { n = n.split(' : ').pop(); }
        return n;
    }

    /** La cible montrée d'une action : un combattant, ou un mot. */
    function cibleDe(act) {
        var it = act.item();
        if (!it) { return { mot: '' }; }
        if (act.isForUser()) { return { mot: 'lui-même' }; }
        if (act.isForRandom()) { return { mot: 'au hasard' + (act.numTargets() > 1 ? ' ×' + act.numTargets() : '') }; }
        if (act.isForOpponent()) {
            if (!act.isForOne()) { return { mot: 'tout le groupe' }; }
            var t = act.makeTargets()[0];
            return t ? { qui: t } : { mot: '' };
        }
        if (act.isForFriend()) {
            if (!act.isForOne()) { return { mot: 'ses alliés' }; }
            var f = act.makeTargets()[0];
            return f ? { qui: f } : { mot: '' };
        }
        return { mot: '' };
    }

    /** Ce qu'il va faire, lu à la saisie. Une cible au hasard est tirée maintenant. */
    function lire(e) {
        var lignes = [];
        e._actions.forEach(function (act) {
            if (!act || !act.item()) { return; }
            if (act.isForOpponent() && act.isForOne() && !act.isForRandom() && act._targetIndex < 0) {
                var t = act.makeTargets()[0];
                if (t) { act.setTarget($gameParty.members().indexOf(t)); }
            }
            var c = cibleDe(act);
            lignes.push({ skill: act.item().id, objet: DataManager.isItem(act.item()), qui: c.qui || null, mot: c.mot || '' });
        });
        e._lu = { jeton: LeMarqueSeLit._jeton, actions: lignes };
    }
    LeMarqueSeLit.lire = lire;
    function luValide(e) { return !!(e && e._lu && e._lu.jeton === LeMarqueSeLit._jeton); }
    /** v1.1 — une décision annoncée par un autre système tient jusqu'à la fin du tour. */
    LeMarqueSeLit.decide = function (e) { if (e && enCombat()) { e._decide = LeMarqueSeLit._jeton; } };
    function decideValide(e) { return !!(e && e._decide !== undefined && e._decide === LeMarqueSeLit._jeton); }
    LeMarqueSeLit.decidee = decideValide;
    LeMarqueSeLit.lu = function (e) { return luValide(e) ? e._lu : null; };
    LeMarqueSeLit.texte = function (e) {
        var lu = LeMarqueSeLit.lu(e);
        if (!lu) { return ''; }
        if (!lu.actions.length) { return '👁 Il attend'; }
        return lu.actions.map(function (l) {
            var it = l.objet ? $dataItems[l.skill] : $dataSkills[l.skill];
            var c = l.qui ? l.qui.name() : l.mot;
            return '👁 ' + nomCourt(it) + (c ? ' → ' + c : '');
        }).join('\n');
    };

    //=========================================================================
    // ① À la saisie : lire les Marqués
    //=========================================================================
    var _saisie = BattleManager.startInput;
    BattleManager.startInput = function () {
        LeMarqueSeLit._jeton++;
        _saisie.apply(this, arguments);
        if (LeMarqueSeLit._eteint || this._phase !== 'input') { return; }
        $gameTroop.aliveMembers().forEach(function (e) {
            if (e.isStateAffected(MARQUE) && !(e.isConfused && e.isConfused())) { lire(e); }
        });
    };
    // la fin du tour efface ce qui a été lu
    var _finTour = BattleManager.endTurn;
    BattleManager.endTurn = function () { LeMarqueSeLit._jeton++; _finTour.apply(this, arguments); };
    var _finCombat = BattleManager.endBattle;
    BattleManager.endBattle = function () { LeMarqueSeLit._jeton++; return _finCombat.apply(this, arguments); };

    //=========================================================================
    // ② Ce qui est montré arrive
    //=========================================================================
    function tenu(e, lu) {
        var ok = true;
        if (e.isConfused && e.isConfused()) { return false; }
        e._actions.forEach(function (act, i) {
            var l = lu.actions[i];
            if (!l || !act || !act.item() || act.item().id !== l.skill || !act.isValid()) { ok = false; }
        });
        return ok && e._actions.length === lu.actions.length;
    }
    // YEP refait le choix dans getNextSubject (au moment d'agir) — mais aussi dans makeActions : seul le
    // premier est « au moment d'agir », c'est là seulement que ce qui a été montré tient.
    var _suivant = BattleManager.getNextSubject;
    BattleManager.getNextSubject = function () {
        LeMarqueSeLit._agir = true;
        try { return _suivant.apply(this, arguments); } finally { LeMarqueSeLit._agir = false; }
    };
    /** Ce que fait l'IA au moment où il agit (pour un banc). */
    LeMarqueSeLit.agir = function (e) {
        LeMarqueSeLit._agir = true;
        try { e.setAIPattern(); } finally { LeMarqueSeLit._agir = false; }
    };
    // YEP (startActorCommandSelection → createActions) refait les actions d'un ennemi qui n'en a pas :
    // celui qui a annoncé « rien ce tour-ci » (l'élan, Lent…) se retrouvait avec un coup.
    Game_Enemy.prototype.createActions = function () {
        if (!LeMarqueSeLit._eteint && enCombat() && (decideValide(this) || (TENIR && !LeMarqueSeLit._sansTenir && luValide(this)))) { return; }
        return Game_Battler.prototype.createActions.apply(this, arguments);
    };
    var _motif = Game_Enemy.prototype.setAIPattern;
    Game_Enemy.prototype.setAIPattern = function () {
        if (!LeMarqueSeLit._eteint && LeMarqueSeLit._agir && enCombat() && decideValide(this) && !luValide(this)) {
            this._decide = undefined;
            if (!this.canMove()) { this.clearActions(); return; }
            var ok = !(this.isConfused && this.isConfused()) && this._actions.every(function (act) { return act && act.item() && act.isValid(); });
            if (!ok) { return _motif.apply(this, arguments); }
            return;
        }
        if (LeMarqueSeLit._eteint || LeMarqueSeLit._sansTenir || !TENIR || !LeMarqueSeLit._agir || !enCombat() || !luValide(this)) { return _motif.apply(this, arguments); }
        this._decide = undefined;
        var lu = this._lu;
        this._lu = null;                                         // une fois : c'est son tour
        if (!this.canMove()) { this.clearActions(); return; }
        if (!tenu(this, lu)) {
            if (lu.actions.length) { annonce(this, '👁 Il se ravise'); }
            return _motif.apply(this, arguments);
        }
        var self = this;
        this._actions.forEach(function (act, i) {
            var l = lu.actions[i];
            if (!l.qui || !act.isForOne() || act.isForRandom()) { return; }
            var t = act.makeTargets()[0];
            if (t && t !== l.qui) { annonce(self, '👁 Il change de cible · ' + t.name()); }
        });
    };

    //=========================================================================
    // ③ Ce qui se voit : une étiquette au-dessus de lui, tant qu'on choisit
    //=========================================================================
    function Sprite_Lu() { this.initialize.apply(this, arguments); }
    Sprite_Lu.prototype = Object.create(Sprite.prototype);
    Sprite_Lu.prototype.constructor = Sprite_Lu;
    Sprite_Lu.prototype.initialize = function () {
        Sprite.prototype.initialize.call(this, new Bitmap(340, 64));
        this.anchor.x = 0.5; this.anchor.y = 1;
        this.texte = '';
        this.visible = false;
    };
    Sprite_Lu.prototype.ecrire = function (t) {
        if (t === this.texte) { return; }
        this.texte = t;
        var b = this.bitmap, lignes = t ? t.split('\n') : [];
        b.clear();
        b.fontSize = 18; b.outlineWidth = 4; b.outlineColor = 'rgba(0,0,0,0.9)'; b.textColor = COULEUR;
        var y0 = 64 - lignes.length * 24;
        lignes.forEach(function (l, i) { b.drawText(l, 0, y0 + i * 24, 340, 24, 'center'); });
    };
    LeMarqueSeLit.Sprite_Lu = Sprite_Lu;

    var _maj = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _maj.call(this);
        if (!this._luSprites) { this._luSprites = []; }
        var self = this, champ = this._battleField, montre = MONTRER && !LeMarqueSeLit._eteint && BattleManager.isInputting();
        (this._enemySprites || []).forEach(function (sp, i) {
            var s = self._luSprites[i];
            if (!s) { s = self._luSprites[i] = new Sprite_Lu(); self.addChild(s); }
            var e = sp._battler, t = montre && e && e.isAlive() && sp.visible ? LeMarqueSeLit.texte(e) : '';
            s.ecrire(t);
            s.visible = !!t;
            if (!t) { return; }
            var h = sp.bitmap && sp.bitmap.height ? Math.min(sp.bitmap.height * Math.abs(sp.scale.y || 1), 220) : 64;
            var demi = 120;
            s.x = Math.max(demi, Math.min(Graphics.boxWidth - demi, sp.x + (champ ? champ.x : 0)));
            s.y = Math.max(72, sp.y + (champ ? champ.y : 0) - h - 6);
            s._qui = e;
        });
    };
})();
