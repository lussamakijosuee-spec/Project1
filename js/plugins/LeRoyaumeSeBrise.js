/*:
 * @plugindesc v1.1 ■ Le Royaume Impérial de ludwing : son château reste le temps du domaine, puis ses âmes s'envolent, et le vrai fond revient.
 * @author JOKO (Claude)
 *
 * @param ombre
 * @text Ombre aux bords pendant le Royaume
 * @type boolean
 * @default true
 *
 * @param fondu
 * @text Fondu du décor (images)
 * @type number
 * @default 40
 *
 * @param son
 * @text Son de la fermeture
 * @default Darkness3
 *
 * @help
 * ============================================================================
 *  LE ROYAUME SE BRISE
 * ============================================================================
 *  JOKO, le 2026-12-05 : « Fait un peu un truc similaire pour la royaume
 *  impérial » (comme le Monde Gelé : le décor change puis part après
 *  l'effet), puis « Le décor seulement » — son texte du Royaume dit « Il n'y
 *  a pas d'autre effet » : rien ne change au combat.
 *
 *  La séquence d'action de JOKO sur le Royaume Impérial (71) change déjà le
 *  fond en DemonCastle ; rien ne le rendait : quand les deux minutes
 *  tombaient (ou qu'Ardélia le tranchait), le château restait jusqu'à la fin
 *  du combat.
 *
 *  ■ Pendant le Royaume : une ombre violette monte aux bords de l'écran.
 *  ■ Quand il se referme (le temps, la tranche, n'importe comment) : les
 *    âmes s'envolent — le château se défait en fumée d'ombre et en lueurs
 *    violettes qui montent, Darkness3, et le vrai fond du combat apparaît
 *    dessous. (v1.1, JOKO : « Non pas fissuré autres chose », puis « Les âmes
 *    s'envolent » : les fissures de la v1.0 sont retirées.)
 *  ■ Un décor de combat recréé pendant le Royaume (le retour du chant)
 *    reprend le château.
 *
 *  Rien d'autre : ni la fiche 71, ni sa séquence, ni RoyaumeImperial.js.
 *  Pour un banc : RoyaumeSeBrise._eteint = true coupe tout.
 */

(function () {
    'use strict';
    var P = PluginManager.parameters('LeRoyaumeSeBrise');
    var OMBRE = String(P.ombre === undefined ? 'true' : P.ombre) !== 'false';
    var FONDU = Math.max(1, Number(P.fondu) || 40);
    var SON = String(P.son === undefined ? 'Darkness3' : P.son).trim();
    var AMES = 90;          // le nombre de lueurs

    var RSB = window.RoyaumeSeBrise = { _eteint: false };
    function actif() { return !!(window.Royaume && Royaume.actif && Royaume.actif()); }

    function noms(sp) {
        return [sp._back1Sprite && (sp._back1Sprite._bitmapName || ''), sp._back2Sprite && (sp._back2Sprite._bitmapName || '')];
    }
    // le fond d'un sprite de fond, comme la séquence de JOKO le change (YEP : Sprite_Battleback)
    function poser(s, nom, type) {
        if (!s) return;
        if (s.createBitmap) { s._bitmapName = nom; s._battlebackType = type; s.createBitmap(); }
        else s.bitmap = type === 1 ? ImageManager.loadBattleback1(nom) : ImageManager.loadBattleback2(nom);
    }
    function copie(nom, type) {
        if (typeof Sprite_Battleback === 'function') return new Sprite_Battleback(nom, type);
        var s = new Sprite(type === 1 ? ImageManager.loadBattleback1(nom) : ImageManager.loadBattleback2(nom));
        s.anchor.x = 0.5; s.x = Graphics.boxWidth / 2; s.anchor.y = 1; s.y = Graphics.boxHeight; return s;
    }
    function ombre(w, h) {
        var bmp = new Bitmap(w, h), ctx = bmp._context;
        var g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
        g.addColorStop(0, 'rgba(40,0,60,0)');
        g.addColorStop(0.7, 'rgba(50,0,80,0.25)');
        g.addColorStop(1, 'rgba(20,0,35,0.7)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        bmp._setDirty();
        return bmp;
    }
    // ── les âmes qui s'envolent : de la fumée d'ombre et des lueurs, qui montent depuis le château ──
    function envol(w, h) {
        var p = [], i;
        for (i = 0; i < 16; i++) p.push({ fumee: true, x: Math.random() * w, y: h * (0.35 + Math.random() * 0.5), r: 30 + Math.random() * 45,
                                         vx: (Math.random() - 0.5) * 0.6, vy: -(0.6 + Math.random() * 0.8), age: -Math.floor(Math.random() * 12), vie: 60 + Math.floor(Math.random() * 30) });
        for (i = 0; i < AMES; i++) p.push({ x: Math.random() * w, y: h * (0.25 + Math.random() * 0.65), r: 2 + Math.random() * 3.5,
                                           vx: (Math.random() - 0.5) * 0.8, vy: -(1.2 + Math.random() * 2.4), phase: Math.random() * 6.28,
                                           age: -Math.floor(Math.random() * 30), vie: 45 + Math.floor(Math.random() * 40) });
        return p;
    }
    /** Une image de l'envol. Rend vrai tant qu'une âme est encore là. */
    function envoler(sp) {
        var bmp = sp.bitmap, ctx = bmp._context, vivant = false;
        bmp.clear();
        ctx.save();
        sp._ames.forEach(function (a) {
            a.age++;
            if (a.age < 0) { vivant = true; return; }
            if (a.age > a.vie) return;
            vivant = true;
            var t = a.age / a.vie, al = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
            a.y += a.vy; a.x += a.vx + (a.fumee ? 0 : Math.sin(a.phase + a.age * 0.12) * 0.6);
            if (a.fumee) {
                var r = a.r * (1 + t * 0.8), g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, r);
                g.addColorStop(0, 'rgba(45,10,70,' + (0.55 * al) + ')'); g.addColorStop(1, 'rgba(45,10,70,0)');
                ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(a.x, a.y, r, 0, Math.PI * 2); ctx.fill();
            } else {
                var h = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r * 4);
                h.addColorStop(0, 'rgba(240,215,255,' + al + ')'); h.addColorStop(0.35, 'rgba(170,90,255,' + (0.6 * al) + ')'); h.addColorStop(1, 'rgba(120,40,220,0)');
                ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = h;
                ctx.beginPath(); ctx.arc(a.x, a.y, a.r * 4, 0, Math.PI * 2); ctx.fill();
            }
        });
        ctx.restore();
        bmp._setDirty();
        return vivant;
    }

    function inserer(sp, s) {
        var bf = sp._battleField, d = sp._royaumeDecor;
        var apres = d && d.sprites.length ? d.sprites[d.sprites.length - 1] : sp._back2Sprite;
        bf.addChildAt(s, bf.children.indexOf(apres) + 1);
        d.sprites.push(s);
    }

    Spriteset_Battle.prototype.royaumeOuvrir = function (instant) {
        $gameTroop._royaumeFond = noms(this);                // le château que la séquence a posé
        this._royaumeDecor = { sprites: [], fin: 0 };
        if (OMBRE) {
            var o = new Sprite(ombre(Graphics.boxWidth, Graphics.boxHeight));
            o.opacity = instant ? 255 : 0;
            inserer(this, o);
        }
    };
    Spriteset_Battle.prototype.royaumeFermer = function () {
        var d = this._royaumeDecor;
        if (!d) { d = this._royaumeDecor = { sprites: [], fin: 0 }; }
        d.fin = 1;
        // le château passe devant, à pleine opacité ; dessous, le vrai fond revient
        var n = noms(this), vrai = [this.battleback1Name(), this.battleback2Name()];
        var bf = this._battleField, i = bf.children.indexOf(this._back2Sprite) + 1;
        var devant = [];
        if (n[0] !== vrai[0] || n[1] !== vrai[1]) {
            devant = [copie(n[0], 1), copie(n[1], 2)];
            devant.forEach(function (s, k) { bf.addChildAt(s, i + k); });
            poser(this._back1Sprite, vrai[0], 1); poser(this._back2Sprite, vrai[1], 2);
        }
        d.sprites = devant.concat(d.sprites);
        d.ames = new Sprite(new Bitmap(Graphics.boxWidth, Graphics.boxHeight));
        d.ames._ames = envol(Graphics.boxWidth, Graphics.boxHeight);
        inserer(this, d.ames);
        $gameScreen.startFlash([120, 60, 180, 90], 30);
        $gameTroop._royaumeFond = null;
        if (SON) AudioManager.playSe({ name: SON, volume: 90, pitch: 100, pan: 0 });
    };
    Spriteset_Battle.prototype.royaumeRetirer = function () {
        var d = this._royaumeDecor, bf = this._battleField;
        if (d) d.sprites.forEach(function (s) { bf.removeChild(s); });
        this._royaumeDecor = null;
    };

    // YEP retrie les calques à chaque image : le décor reprend sa place au-dessus du fond
    var _uz = Spriteset_Battle.prototype.updateZCoordinates;
    if (_uz) {
        Spriteset_Battle.prototype.updateZCoordinates = function () {
            var d = this._royaumeDecor, bf = this._battleField;
            if (d) d.sprites.forEach(function (s) { bf.removeChild(s); });
            _uz.apply(this, arguments);
            if (d) { var i = bf.children.indexOf(this._back2Sprite) + 1; d.sprites.forEach(function (s, k) { bf.addChildAt(s, i + k); }); }
        };
    }

    var _update = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _update.apply(this, arguments);
        if (RSB._eteint || !this._battleField || !this._back1Sprite) return;
        var a = actif(), d = this._royaumeDecor;
        if (!this._rsbInit) {
            this._rsbInit = true;
            // un décor recréé en plein Royaume : il reprend le château
            if (a && $gameTroop._royaumeFond) {
                poser(this._back1Sprite, $gameTroop._royaumeFond[0], 1); poser(this._back2Sprite, $gameTroop._royaumeFond[1], 2);
                this.royaumeOuvrir(true);
            }
            this._rsbActif = a;
            return;
        }
        if (a && !this._rsbActif) { if (d) this.royaumeRetirer(); this.royaumeOuvrir(false); d = this._royaumeDecor; }
        else if (!a && this._rsbActif) { this.royaumeFermer(); d = this._royaumeDecor; }
        this._rsbActif = a;
        if (!d) return;
        if (!d.fin) { d.sprites.forEach(function (s) { s.opacity = Math.min(255, s.opacity + 255 / FONDU); }); return; }
        d.fin++;
        // le château se dissout en montant un peu ; les âmes partent de lui
        var encore = envoler(d.ames), reste = encore;
        d.sprites.forEach(function (s) {
            if (s === d.ames) return;
            s.opacity = Math.max(0, s.opacity - 255 / (FONDU * 1.5));
            if (s._battlebackType) s.y -= 0.35;
            if (s.opacity > 0) reste = true;
        });
        if (!reste) this.royaumeRetirer();
    };

    var _troopSetup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function () {
        this._royaumeFond = null;
        return _troopSetup.apply(this, arguments);
    };
})();
