/*:
 * @plugindesc v1.0 ■ Le Monde Gelé de Korrah : le décor gèle puis repart au dégel, la glace éclate, un boss n'est figé que 2 tours.
 * @author JOKO (Claude)
 *
 * @param etat
 * @text L'état du Monde Gelé
 * @type state
 * @default 13
 *
 * @param fond
 * @text Le fond pendant le gel (battlebacks1, battlebacks2)
 * @desc Celui que l'événement commun du Monde Gelé demandait. Vide : le fond ne change pas.
 * @default Crystal, Crystal
 *
 * @param evenement
 * @text L'événement commun du Monde Gelé
 * @desc En combat, son « Changer le fond de combat » ne s'exécute plus (MV le montrait au combat SUIVANT, et le gardait sur la carte) : c'est ce plugin qui montre le fond, le temps du gel. 0 : rien n'est ignoré.
 * @type common_event
 * @default 6
 *
 * @param teinte
 * @text La teinte de l'événement, en combat
 * @desc MOG_TimeSystem ignorait « Teinter l'écran » en combat sur une carte à heure du jour : celle de l'événement ne jouait jamais. Oui : elle joue le temps du gel.
 * @type boolean
 * @default true
 *
 * @param eclat
 * @text Le dégel qui éclate (%)
 * @desc Au dégel, chaque ennemi éclate pour cette part des dégâts reçus pendant qu'il était figé. 0 : pas d'éclat.
 * @type number
 * @default 30
 *
 * @param toursBoss
 * @text Un boss : tours figé
 * @desc Un boss (rang S, <Boss>, <Meca…:>, <Phases:>) n'est figé que ce nombre de tours. 0 : comme les autres.
 * @type number
 * @default 2
 *
 * @param fondu
 * @text Fondu du décor (images)
 * @type number
 * @default 40
 *
 * @param sonGel
 * @text Son à l'ouverture
 * @default Ice1
 *
 * @param sonDegel
 * @text Son du dégel
 * @default Ice4
 *
 * @help
 * ============================================================================
 *  LE MONDE GELÉ
 * ============================================================================
 *  JOKO, le 2026-12-05 : « Ok maintenant le monde gelé je le veux plus
 *  intéressant et que l'arrière plans change puis part après l'effet », puis,
 *  sur la proposition : « Le dégel qui éclate » et « Boss : 2 tours ».
 *
 *  Le Monde Gelé (état 13 : Parole de glace 24, l'Ultime 799, Le Froid Rendu
 *  800) fige les ennemis 5 tours. Avant ce plugin, l'événement commun 6
 *  demandait le fond « Crystal » — MV ne le montre qu'au combat suivant, et le
 *  garde sur la carte : le fond ne changeait jamais pendant le gel, puis tous
 *  les combats d'après étaient en cristal.
 *
 *  ■ Le décor : dès qu'un combattant est gelé, le fond « Crystal » monte en
 *    fondu par-dessus celui du combat, un éclat de lumière froide, le son
 *    Ice1. Quand plus personne n'est gelé (le dégel, le dernier figé tombé,
 *    Ardélia qui le tranche), la glace se fissure, Ice4, et le vrai fond
 *    revient ; la teinte de l'écran redevient celle d'avant le gel. Le fond
 *    de la carte n'est jamais touché. Une vieille partie restée « en
 *    cristal » est réparée en arrivant sur une carte.
 *  ■ Le dégel qui éclate : ce qu'un ennemi figé reçoit (le chiffre qui
 *    s'affiche) est retenu par la glace ; au dégel, il éclate pour 30 % de
 *    ce total (« ❄ La glace éclate »). Pas s'il meurt figé, pas quand
 *    Ardélia tranche le domaine, pas à la fin du combat.
 *  ■ Les boss : figés 2 tours au lieu de 5 (« ❄ 2 tours · il résiste »,
 *    puis « ❄ Il brise la glace »).
 *
 *  ■ Sa teinte : MOG_TimeSystem ignorait « Teinter l'écran » en combat sur
 *    une carte à heure du jour — celle de l'événement 6 ne jouait jamais.
 *    Elle joue le temps du gel.
 *
 *  Aucune fiche n'est modifiée ; l'événement commun 6 reste tel quel.
 *  Pour un banc : MondeGele.actif(), MondeGele.retenu(b), MondeGele.estBoss(b),
 *  MondeGele._eteint = true coupe tout.
 */

(function () {
    'use strict';
    var P = PluginManager.parameters('LeMondeGele');
    var n = function (k, d) { var v = Number(P[k]); return isNaN(v) || P[k] === '' || P[k] === undefined ? d : v; };
    var ETAT = n('etat', 13);
    var FOND = String(P.fond === undefined ? 'Crystal, Crystal' : P.fond).split(',').map(function (s) { return s.trim(); });
    var EVENEMENT = n('evenement', 6);
    var TEINTE = String(P.teinte === undefined ? 'true' : P.teinte) !== 'false';
    var ECLAT = n('eclat', 30) / 100;
    var TOURS_BOSS = n('toursBoss', 2);
    var FONDU = Math.max(1, n('fondu', 40));
    var SON_GEL = String(P.sonGel === undefined ? 'Ice1' : P.sonGel).trim();
    var SON_DEGEL = String(P.sonDegel === undefined ? 'Ice4' : P.sonDegel).trim();

    var MondeGele = window.MondeGele = { etat: ETAT, fond: FOND, eclat: ECLAT, toursBoss: TOURS_BOSS, _eteint: false };
    var on = function () { return !MondeGele._eteint; };
    var enCombat = function () { return $gameParty && $gameParty.inBattle(); };

    function annoncer(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) CombatTactique.annoncer(b, texte, couleur || '#bfe8ff');
    }
    function son(nom) { if (nom) AudioManager.playSe({ name: nom, volume: 90, pitch: 100, pan: 0 }); }

    MondeGele.estBoss = function (b) {
        if (!b || !b.isEnemy || !b.isEnemy()) return false;
        var note = (b.enemy() && b.enemy().note) || '';
        return /<\s*Rang\s*:\s*S\s*>/i.test(note) || /<\s*Boss\s*>/i.test(note) || /<\s*(Meca\w*|Phases)\s*:/i.test(note);
    };
    MondeGele.retenu = function (b) { return (b && b._gelRetenu) || 0; };
    function combattants() { return $gameParty.battleMembers().concat($gameTroop.members()); }
    MondeGele.actif = function () {
        return enCombat() && combattants().some(function (b) { return b.isAlive() && b.isStateAffected(ETAT); });
    };

    // ── le gel s'ouvre, le gel finit ─────────────────────────────────────────
    function ouvrir() {
        if ($gameTroop._mondeGele) return;
        $gameTroop._mondeGele = { ton: $gameScreen.tone().slice() };
    }
    MondeGele._fin = function () {
        var mg = $gameTroop && $gameTroop._mondeGele;
        if (!mg) return;
        $gameTroop._mondeGele = null;
        $gameTroop._mondeGeleFini = ($gameTroop._mondeGeleFini || 0) + 1;   // le décor se fissure
        $gameScreen.startTint(mg.ton, 60);
    };
    function verifier() {
        if (!on() || !enCombat() || !$gameTroop._mondeGele) return;
        if (!MondeGele.actif()) MondeGele._fin();
    }

    var _addState = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        var avant = stateId === ETAT && this.isStateAffected(ETAT);
        _addState.apply(this, arguments);
        if (stateId !== ETAT || !on() || !enCombat() || !this.isStateAffected(ETAT)) return;
        if (!avant) {
            this._gelRetenu = 0;
            ouvrir();
            if (TOURS_BOSS > 0 && MondeGele.estBoss(this)) annoncer(this, '❄ ' + TOURS_BOSS + ' tours · il résiste', '#bfe8ff');
        }
    };

    var _resetStateCounts = Game_BattlerBase.prototype.resetStateCounts;
    Game_BattlerBase.prototype.resetStateCounts = function (stateId) {
        _resetStateCounts.apply(this, arguments);
        if (stateId === ETAT && on() && TOURS_BOSS > 0 && MondeGele.estBoss(this) && this._stateTurns[stateId] > TOURS_BOSS) {
            this._stateTurns[stateId] = TOURS_BOSS;
        }
    };

    // ── la glace retient les coups ───────────────────────────────────────────
    var _executeHpDamage = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        if (on() && enCombat() && value > 0 && target.isEnemy() && target.isStateAffected(ETAT)) {
            target._gelRetenu = (target._gelRetenu || 0) + value;
        }
        return _executeHpDamage.apply(this, arguments);
    };

    function degel(b) {
        var retenu = b._gelRetenu || 0;
        b._gelRetenu = 0;
        if (MondeGele._tranche || !b.isAlive()) return;
        if (TOURS_BOSS > 0 && MondeGele.estBoss(b)) annoncer(b, '❄ Il brise la glace', '#bfe8ff');
        var v = Math.floor(retenu * ECLAT);
        if (v <= 0 || !b.isEnemy()) return;
        b.clearResult(); b.gainHp(-v); b.startDamagePopup();
        annoncer(b, '❄ La glace éclate · ' + v, '#9fdcff');
        if (b.isDead()) b.performCollapse();
        // en fin de tour, MV montre la « régénération » de chacun depuis ce même résultat : l'éclat sortait deux fois
        b.clearResult();
    }

    var _removeState = Game_Battler.prototype.removeState;
    Game_Battler.prototype.removeState = function (stateId) {
        var gele = stateId === ETAT && this.isStateAffected(ETAT);
        _removeState.apply(this, arguments);
        if (!gele || !on() || !enCombat() || this.isStateAffected(ETAT)) return;
        if (BattleManager._phase === 'battleEnd') return;
        degel(this);
        verifier();
    };

    var _clearStates = Game_Battler.prototype.clearStates;
    Game_Battler.prototype.clearStates = function () {
        var gele = this._states && this._states.indexOf(ETAT) >= 0;
        _clearStates.apply(this, arguments);
        if (gele) { this._gelRetenu = 0; verifier(); }
    };

    // Ardélia tranche le domaine : il part, sans éclat
    var _boot = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function () {
        _boot.apply(this, arguments);
        if (window.LAvatar && LAvatar.trancherDomaines && !LAvatar.trancherDomaines._mondeGele) {
            var t = LAvatar.trancherDomaines;
            LAvatar.trancherDomaines = function () {
                MondeGele._tranche = true;
                try { return t.apply(this, arguments); } finally { MondeGele._tranche = false; }
            };
            LAvatar.trancherDomaines._mondeGele = true;
        }
    };

    // ── la fin du combat ─────────────────────────────────────────────────────
    var _endBattle = BattleManager.endBattle;
    BattleManager.endBattle = function () {
        if ($gameTroop._mondeGele) MondeGele._fin();
        return _endBattle.apply(this, arguments);
    };
    var _troopSetup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function () {
        this._mondeGele = null; this._mondeGeleFini = 0;
        return _troopSetup.apply(this, arguments);
    };

    // ── l'événement commun : son fond ne s'exécute plus en combat ────────────
    var _setupReserved = Game_Interpreter.prototype.setupReservedCommonEvent;
    Game_Interpreter.prototype.setupReservedCommonEvent = function () {
        var id = $gameTemp._forceActionQueue ? 0 : $gameTemp._commonEventId;
        var r = _setupReserved.apply(this, arguments);
        if (r) this._mondeGeleCE = !!(EVENEMENT && id === EVENEMENT);
        return r;
    };
    var _setup = Game_Interpreter.prototype.setup;
    Game_Interpreter.prototype.setup = function () {
        this._mondeGeleCE = false;
        return _setup.apply(this, arguments);
    };
    var _c283 = Game_Interpreter.prototype.command283;
    Game_Interpreter.prototype.command283 = function () {
        if (on() && this._mondeGeleCE && enCombat()) return true;
        return _c283.apply(this, arguments);
    };

    // sa teinte : MOG_TimeSystem ignore « Teinter l'écran » sur une carte à heure du jour, même en combat —
    // celle de l'événement n'avait jamais joué. Elle joue le temps du gel ; la teinte d'avant revient au dégel.
    var _c223 = Game_Interpreter.prototype.command223;
    Game_Interpreter.prototype.command223 = function () {
        if (TEINTE && on() && this._mondeGeleCE && enCombat() && $gameTroop._mondeGele) {
            $gameScreen.startTint(this._params[0], this._params[1]);
            if (this._params[2]) this.wait(this._params[1]);
            return true;
        }
        return _c223.apply(this, arguments);
    };

    // une vieille partie restée « en cristal » (seul cet événement posait ce fond)
    var _onMapLoaded = Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded = function () {
        if (FOND[0] && $gameMap._battleback1Name === FOND[0] && $gameMap._battleback2Name === (FOND[1] || FOND[0])) {
            $gameMap.setupBattleback();
        }
        return _onMapLoaded.apply(this, arguments);
    };

    // ── le décor ─────────────────────────────────────────────────────────────
    function givre(w, h) {
        var bmp = new Bitmap(w, h), ctx = bmp._context;
        var g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.7);
        g.addColorStop(0, 'rgba(200,235,255,0)');
        g.addColorStop(0.7, 'rgba(200,235,255,0.18)');
        g.addColorStop(1, 'rgba(235,250,255,0.55)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        bmp._setDirty ? bmp._setDirty() : bmp._baseTexture.update();
        return bmp;
    }
    function fissures(w, h) {
        var lignes = [], cx = w / 2, cy = h * 0.45;
        for (var i = 0; i < 14; i++) {
            var a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, x = cx, y = cy, pts = [[x, y]];
            var pas = 6 + Math.floor(Math.random() * 4), lg = Math.max(w, h) / pas * 0.9;
            for (var k = 0; k < pas; k++) {
                a += (Math.random() - 0.5) * 0.7;
                x += Math.cos(a) * lg; y += Math.sin(a) * lg; pts.push([x, y]);
            }
            lignes.push(pts);
        }
        return lignes;
    }
    function dessinerFissures(sp, t) {
        var bmp = sp.bitmap, ctx = bmp._context, w = bmp.width, h = bmp.height;
        bmp.clear();
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        sp._lignes.forEach(function (pts) {
            var nb = Math.max(1, Math.floor((pts.length - 1) * t));
            [[5, 'rgba(160,215,255,0.35)'], [2, 'rgba(255,255,255,0.95)']].forEach(function (st) {
                ctx.lineWidth = st[0]; ctx.strokeStyle = st[1]; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
                for (var k = 1; k <= nb; k++) ctx.lineTo(pts[k][0], pts[k][1]);
                ctx.stroke();
            });
        });
        ctx.restore();
        bmp._setDirty ? bmp._setDirty() : bmp._baseTexture.update();
    }

    Spriteset_Battle.prototype.mondeGeleCreer = function (instant) {
        var bf = this._battleField;
        var i = bf.children.indexOf(this._back2Sprite) + 1;
        var mk = (typeof Sprite_Battleback === 'function')
            ? function (nom, t) { return new Sprite_Battleback(nom, t); }
            : function (nom, t) { var s = new Sprite(t === 1 ? ImageManager.loadBattleback1(nom) : ImageManager.loadBattleback2(nom)); s.anchor.x = 0.5; s.x = Graphics.boxWidth / 2; s.anchor.y = 1; s.y = Graphics.boxHeight; return s; };
        var c = { sprites: [] };
        if (FOND[0]) c.sprites.push(mk(FOND[0], 1));
        if (FOND[1]) c.sprites.push(mk(FOND[1], 2));
        c.givre = new Sprite(givre(Graphics.boxWidth, Graphics.boxHeight));
        c.sprites.push(c.givre);
        c.sprites.forEach(function (s, k) { s.opacity = instant ? 255 : 0; bf.addChildAt(s, i + k); });
        c.fin = 0;
        this._mondeGeleDecor = c;
        if (!instant) { $gameScreen.startFlash([190, 225, 255, 170], 30); son(SON_GEL); }
    };
    Spriteset_Battle.prototype.mondeGeleDegeler = function () {
        var c = this._mondeGeleDecor;
        if (!c || c.fin) return;
        c.fin = 1;
        c.fissure = new Sprite(new Bitmap(Graphics.boxWidth, Graphics.boxHeight));
        c.fissure._lignes = fissures(Graphics.boxWidth, Graphics.boxHeight);
        this._battleField.addChildAt(c.fissure, this._battleField.children.indexOf(c.givre) + 1);
        c.sprites.push(c.fissure);
        son(SON_DEGEL);
    };
    Spriteset_Battle.prototype.mondeGeleRetirer = function () {
        var c = this._mondeGeleDecor, bf = this._battleField;
        if (!c) return;
        c.sprites.forEach(function (s) { bf.removeChild(s); });
        this._mondeGeleDecor = null;
    };

    // YEP retrie les calques du combat à chaque image (et remet les deux fonds tout en bas) : la glace reprend
    // sa place juste au-dessus du fond, sous les combattants.
    var _uz = Spriteset_Battle.prototype.updateZCoordinates;
    if (_uz) {
        Spriteset_Battle.prototype.updateZCoordinates = function () {
            var c = this._mondeGeleDecor, bf = this._battleField;
            if (c) c.sprites.forEach(function (s) { bf.removeChild(s); });
            _uz.apply(this, arguments);
            if (c) { var i = bf.children.indexOf(this._back2Sprite) + 1; c.sprites.forEach(function (s, k) { bf.addChildAt(s, i + k); }); }
        };
    }

    var _update = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _update.apply(this, arguments);
        if (!this._battleField) return;
        var mg = on() && $gameTroop && $gameTroop._mondeGele;
        var c = this._mondeGeleDecor;
        var fini = $gameTroop ? ($gameTroop._mondeGeleFini || 0) : 0;
        if (!this._mgInit) {
            // un décor recréé en plein gel (le retour du chant) : la glace est déjà là
            this._mgInit = true; this._mgFini = fini;
            if (mg) this.mondeGeleCreer(true);
        } else if (mg && (!c || c.fin)) {
            if (c) this.mondeGeleRetirer();
            this.mondeGeleCreer(false);
        }
        c = this._mondeGeleDecor;
        if (c && !c.fin && (!mg || fini !== this._mgFini)) this.mondeGeleDegeler();
        this._mgFini = fini;
        if (!c) return;
        if (!c.fin) {
            c.sprites.forEach(function (s) { s.opacity = Math.min(255, s.opacity + 255 / FONDU); });
            return;
        }
        c.fin++;
        var FISSURE = 18;
        if (c.fin <= FISSURE) { dessinerFissures(c.fissure, c.fin / FISSURE); if (c.fin === FISSURE) $gameScreen.startFlash([230, 245, 255, 200], 20); return; }
        var reste = false;
        c.sprites.forEach(function (s) { s.opacity = Math.max(0, s.opacity - 255 / FONDU); if (s.opacity > 0) reste = true; });
        if (!reste) this.mondeGeleRetirer();
    };
})();
