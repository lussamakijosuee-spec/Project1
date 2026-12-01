//=============================================================================
// UnSeulHud.js — v1.0  ·  L'heure, le temps, l'or et les âmes : au même endroit
// RPG Maker MV   ·   pour JOKO
//   À charger APRÈS MOG_TimeSystem_Hud et MOG_GoldHud.
//=============================================================================
/*:
 * @plugindesc v1.0 ■ Un seul HUD de carte : sous l'horloge de MOG, le temps qu'il fait, l'or et les âmes
 * (au lieu d'un HUD d'or à part dans l'autre coin).
 * @author JOKO
 *
 * @param actif
 * @text Un seul HUD
 * @type boolean
 * @on oui
 * @off non (comme avant)
 * @default true
 *
 * @param cacherOr
 * @text Cacher le HUD d'or de MOG
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc L'or est sous l'horloge : le HUD d'or de MOG (en bas à droite) ne se montre plus. Il n'est pas retiré.
 *
 * @param variableAmes
 * @text Variable des âmes
 * @type variable
 * @default 15
 * @desc Le stock d'âmes de ludwing (PorteurDAmes). 0 = pas de ligne d'âmes. La ligne ne s'écrit que s'il en a.
 *
 * @param position
 * @text Position (depuis le coin de l'horloge)
 * @default 14, 184
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  UN SEUL HUD DE CARTE
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, 2026-12-01 : « des fusions de plugins aussi », puis, sur la
 *  proposition « un seul HUD de carte : l'heure, le temps, l'or et les âmes » :
 *  « Tout dans l'ordre ».
 *  Sur la carte, trois choses permanentes étaient éparpillées : l'horloge de MOG
 *  (en haut à droite), l'or de MOG (en bas à droite), et les âmes nulle part (le
 *  menu seulement). Maintenant, sous l'horloge :
 *     🌧 Pluie
 *     1 240 G
 *     ✦ 3 âmes        (seulement s'il en a)
 *  Le cadre suit l'horloge : caché avec elle, effacé avec elle pendant un
 *  dialogue. Le temps est celui de MeteoVivante (dont le propre signe sous
 *  l'horloge ne s'écrit plus : il est ici). Le HUD des trésors (quand on ramasse
 *  quelque chose) reste où il est : il ne se montre qu'un moment.
 */
var UnSeulHud = window.UnSeulHud = {};
(function () {
    'use strict';
    var P = PluginManager.parameters('UnSeulHud');
    var ACTIF = String(P.actif || 'true') === 'true';
    var CACHER_OR = String(P.cacherOr || 'true') === 'true';
    var VAR_AMES = Number(P.variableAmes === undefined || P.variableAmes === '' ? 15 : P.variableAmes);
    var POS = String(P.position || '14, 184').split(',').map(function (x) { return Number(x.trim()) || 0; });
    UnSeulHud.actif = ACTIF && typeof SpriteTimeEngine === 'function';

    function milliers(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    UnSeulHud.lignes = function () {
        var l = [];
        if (window.Meteo && Meteo.type && Meteo.NOMS) l.push({ t: Meteo.NOMS[Meteo.type()] || '', c: '#ffffff' });
        l.push({ t: milliers($gameParty.gold()) + ' ' + ($dataSystem.currencyUnit || 'G'), c: '#ffe08a' });
        var a = VAR_AMES > 0 ? $gameVariables.value(VAR_AMES) : 0;
        if (a > 0) l.push({ t: '✦ ' + a + (a > 1 ? ' âmes' : ' âme'), c: '#c9b2ff' });
        return l;
    };

    if (UnSeulHud.actif) {
        var _cs = SpriteTimeEngine.prototype.create_sprites;
        SpriteTimeEngine.prototype.create_sprites = function () {
            _cs.call(this);
            this._unSeul = new Sprite(new Bitmap(170, 84));
            this._unSeul.x = this._pos_x + POS[0];
            this._unSeul.y = this._pos_y + POS[1];
            this._unSeul.bitmap.fontSize = 18;
            this._unSeulCle = null;
            this.addChild(this._unSeul);
        };
        var _up = SpriteTimeEngine.prototype.update;
        SpriteTimeEngine.prototype.update = function () {
            _up.call(this);
            if (!this._unSeul) return;
            var l = UnSeulHud.lignes(), cle = JSON.stringify(l);
            if (cle === this._unSeulCle) return;
            this._unSeulCle = cle;
            var b = this._unSeul.bitmap;
            b.clear();
            l.forEach(function (x, i) { b.textColor = x.c; b.drawText(x.t, 0, i * 26, 170, 26, 'center'); });
        };
    }
    // l'or est sous l'horloge : le HUD d'or de MOG ne se montre plus (il est toujours là, réglage « cacherOr »)
    if (UnSeulHud.actif && CACHER_OR && typeof Gold_Hud === 'function') {
        var _gu = Gold_Hud.prototype.update;
        Gold_Hud.prototype.update = function () { _gu.call(this); this.visible = false; };
    }
})();
