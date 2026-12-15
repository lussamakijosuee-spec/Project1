//=============================================================================
// LesRencontres.js — les rencontres aléatoires, par réglage
//=============================================================================
/*:
 * @plugindesc v1.0 ■ Les rencontres aléatoires, réglées ici carte par carte (les troupes et leur poids), sans toucher aux cartes.
 * @author JOKO & Claude
 *
 * @param rencontres
 * @text Les rencontres, carte par carte
 * @desc « carte: troupe, troupe×poids | carte: … ». Poids 5 par défaut (plus grand = plus souvent). Une carte absente : aucune.
 * @default 28: 870, 871 | 49: 865×6, 870×2 | 31: 866, 867, 868×1, 869×1
 *
 * @param pas
 * @text Pas entre deux rencontres (en moyenne)
 * @desc Comme « Pas moyens » de RPG Maker : 30 = une rencontre tous les 30 pas environ.
 * @type number
 * @min 5
 * @default 30
 *
 * @param carteDAbord
 * @text Une carte qui a ses propres rencontres les garde
 * @desc Oui : si tu poses des rencontres dans RPG Maker sur une carte, ce sont elles qui comptent.
 * @type boolean
 * @on Oui
 * @off Non (celles d'ici s'ajoutent)
 * @default true
 *
 * @param fuite
 * @text On peut fuir
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 *
 * @param interrupteur
 * @text Interrupteur qui les coupe
 * @desc Allumé : aucune rencontre d'ici (une scène, un moment calme). 0 : aucun.
 * @type switch
 * @default 0
 *
 * @help
 * ============================================================================
 *  LES RENCONTRES (2026-12-14 ; JOKO, sur « aucune carte du jeu n'a de
 *  rencontres aléatoires » : « fais et corrige »)
 * ============================================================================
 *  Les cartes sont à JOKO : ce plugin n'écrit rien dedans. Les rencontres sont
 *  un réglage, ici. Par défaut, les troupes « Aurevel » déjà dans la base
 *  (nommées d'après la Bible), là où leur nom les met :
 *    Caverne de Pierre (28, la faille)  : Sortis de la faille — Gelées et
 *                                         Murmures (870), Gobelins (871)
 *    Marécage (49)                      : Égarés (865), quelques Gelées (870)
 *    Forêt (31)                         : Araignées (866), Serpents (867), et
 *                                         plus rarement le Grand loup noir (868)
 *                                         et l'Ours (869), de rang C
 *    les villages                       : aucune
 *  Écriture : « 31: 866, 867, 868×1 » (×n ou *n : le poids ; 5 sinon).
 *  Comme RPG Maker : les rencontres comptent les pas, pas pendant un événement,
 *  ni en dirigeable, ni quand l'objet « Pas de rencontre » est porté.
 *  Pour un banc : window.LesRencontres (liste(carte), table, pas).
 */
var Imported = Imported || {};
Imported.LesRencontres = '1.0';

(function () {
    'use strict';
    var P = PluginManager.parameters('LesRencontres');
    var TEXTE = String(P.rencontres === undefined ? '28: 870, 871 | 49: 865×6, 870×2 | 31: 866, 867, 868×1, 869×1' : P.rencontres);
    var PAS = Math.max(5, Number(P.pas) || 30);
    var CARTE_D_ABORD = String(P.carteDAbord || 'true') === 'true';
    var FUITE = String(P.fuite || 'true') === 'true';
    var INTER = Number(P.interrupteur) || 0;

    // « 28: 870, 871 | 31: 866, 868×1 » → { 28: [{ troopId, weight, regionSet }], … }
    function lire(t) {
        var table = {};
        String(t).split(/[|\n]/).forEach(function (bloc) {
            var m = /^\s*(\d+)\s*:\s*(.*)$/.exec(bloc);
            if (!m) return;
            var carte = Number(m[1]);
            m[2].split(',').forEach(function (x) {
                var r = /^\s*(\d+)\s*(?:[×x*]\s*(\d+))?\s*$/i.exec(x);
                if (!r) return;
                (table[carte] = table[carte] || []).push({ troopId: Number(r[1]), weight: r[2] ? Math.max(1, Number(r[2])) : 5, regionSet: [] });
            });
        });
        return table;
    }
    var R = window.LesRencontres = { table: lire(TEXTE), pas: PAS, lire: lire };
    R.liste = function (carte) { return (R.table[carte] || []).filter(function (e) { return !!$dataTroops[e.troopId]; }); };

    function lesNotres() {
        if (INTER && $gameSwitches.value(INTER)) return [];
        return R.liste($gameMap.mapId());
    }
    var _liste = Game_Map.prototype.encounterList;
    Game_Map.prototype.encounterList = function () {
        var siennes = _liste.call(this), notres = lesNotres();
        if (!notres.length || (CARTE_D_ABORD && siennes.length)) return siennes;
        return siennes.concat(notres);
    };
    var _pas = Game_Map.prototype.encounterStep;
    Game_Map.prototype.encounterStep = function () {
        if (CARTE_D_ABORD && _liste.call(this).length) return _pas.call(this);
        return lesNotres().length ? PAS : _pas.call(this);
    };
    // une troupe d'ici : la fuite comme réglée (MV la permet déjà pour les rencontres)
    var _executer = Game_Player.prototype.executeEncounter;
    Game_Player.prototype.executeEncounter = function () {
        var r = _executer.call(this);
        if (r && !FUITE && lesNotres().some(function (e) { return e.troopId === $gameTroop._troopId; })) BattleManager._canEscape = false;
        return r;
    };
})();
