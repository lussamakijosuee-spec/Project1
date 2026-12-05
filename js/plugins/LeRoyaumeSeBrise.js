/*:
 * @plugindesc v1.0 ■ Le Royaume Impérial de ludwing : son château reste le temps du domaine, puis se brise, et le vrai fond revient.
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
 *  ■ Quand il se referme (le temps, la tranche, n'importe comment) : le
 *    château se fissure (des lignes violettes), un éclair sombre, Darkness3,
 *    puis il s'efface et le vrai fond du combat revient.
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
    var FISSURE = 18;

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
    function lignes(w, h) {
        var out = [], cx = w / 2, cy = h * 0.45;
        for (var i = 0; i < 12; i++) {
            var a = (i / 12) * Math.PI * 2 + Math.random() * 0.5, x = cx, y = cy, pts = [[x, y]];
            var pas = 5 + Math.floor(Math.random() * 4), lg = Math.max(w, h) / pas * 0.9;
            for (var k = 0; k < pas; k++) { a += (Math.random() - 0.5) * 0.9; x += Math.cos(a) * lg; y += Math.sin(a) * lg; pts.push([x, y]); }
            out.push(pts);
        }
        return out;
    }
    function dessiner(sp, t) {
        var bmp = sp.bitmap, ctx = bmp._context;
        bmp.clear();
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        sp._lignes.forEach(function (pts) {
            var nb = Math.max(1, Math.floor((pts.length - 1) * t));
            [[6, 'rgba(120,40,200,0.4)'], [2, 'rgba(235,200,255,0.95)']].forEach(function (st) {
                ctx.lineWidth = st[0]; ctx.strokeStyle = st[1]; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
                for (var k = 1; k <= nb; k++) ctx.lineTo(pts[k][0], pts[k][1]);
                ctx.stroke();
            });
        });
        ctx.restore();
        bmp._setDirty();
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
        d.fissure = new Sprite(new Bitmap(Graphics.boxWidth, Graphics.boxHeight));
        d.fissure._lignes = lignes(Graphics.boxWidth, Graphics.boxHeight);
        inserer(this, d.fissure);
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
        if (d.fin <= FISSURE) {
            dessiner(d.fissure, d.fin / FISSURE);
            if (d.fin === FISSURE) $gameScreen.startFlash([150, 80, 220, 180], 24);
            return;
        }
        var reste = false;
        d.sprites.forEach(function (s) { s.opacity = Math.max(0, s.opacity - 255 / FONDU); if (s.opacity > 0) reste = true; });
        if (!reste) this.royaumeRetirer();
    };

    var _troopSetup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function () {
        this._royaumeFond = null;
        return _troopSetup.apply(this, arguments);
    };
})();
