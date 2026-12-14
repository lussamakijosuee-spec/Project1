//=============================================================================
// Prechargement.js — les cartes voisines et les combats de la carte, chargés d'avance
//=============================================================================
/*:
 * @plugindesc v1.0 ■ Le préchargement : sur une carte, les images des cartes où elle mène et des ennemis qu'on y croise se chargent d'avance — moins d'attente en changeant de carte ou en entrant en combat.
 * @author JOKO & Claude
 *
 * @param voisines
 * @text Cartes voisines (au plus)
 * @desc Combien de cartes où mènent les transferts de la carte se chargent d'avance. 0 : aucune.
 * @type number
 * @min 0
 * @max 12
 * @default 4
 *
 * @param personnages
 * @text Les personnages des voisines
 * @type boolean
 * @on Oui
 * @off Non (les tuiles et le décor seulement)
 * @default true
 *
 * @param combats
 * @text Les ennemis des rencontres de la carte
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 *
 * @help
 * ============================================================================
 *  LE PRÉCHARGEMENT (2026-12-14 ; la n° 11 des idées pour le Studio, JOKO :
 *  « Oui, cet ordre » — l'idée vient des plugins « preload » de MV et de MZ)
 * ============================================================================
 *  MV charge une image la première fois qu'il la dessine : en arrivant sur une
 *  carte, ou en entrant en combat, il attend ses images (en ligne, c'est long).
 *  Ce plugin, dès qu'on est sur une carte, regarde où elle mène (les « Transférer
 *  le joueur » de ses événements, vers une carte donnée) et charge d'avance les
 *  images de ces cartes : leurs tuiles, leur décor (parallaxe), leurs fonds de
 *  combat, les personnages de leurs événements ; et les ennemis des rencontres
 *  de la carte où l'on est. Il passe par les « réservations » de MV
 *  (ImageManager.reserve…) : ces images restent en mémoire tant qu'on est sur la
 *  carte, et sont rendues au cache ordinaire en la quittant.
 *  Rien ne change au jeu : seulement quand les images arrivent.
 *  Pour un banc : window.Prechargement (voisines(), reserve, derniere).
 */
var Imported = Imported || {};
Imported.Prechargement = '1.0';

(function () {
    'use strict';
    var P = PluginManager.parameters('Prechargement');
    var MAX = Math.max(0, Math.min(12, Number(P.voisines === undefined ? 4 : P.voisines) || 0));
    var PERSONNAGES = String(P.personnages || 'true') === 'true';
    var COMBATS = String(P.combats || 'true') === 'true';
    var RES = 'prechargement';
    var Pre = window.Prechargement = { derniere: null, reserve: [] };

    // les cartes où mènent les transferts directs des événements de la carte (pas ceux par variables)
    function voisines(carte) {
        var vues = [];
        (carte && carte.events || []).forEach(function (e) {
            if (!e) return;
            e.pages.forEach(function (p) {
                (p.list || []).forEach(function (c) {
                    if (c.code === 201 && c.parameters[0] === 0) {
                        var id = c.parameters[1];
                        if (id !== $gameMap.mapId() && $dataMapInfos[id] && vues.indexOf(id) < 0) vues.push(id);
                    }
                });
            });
        });
        return vues.slice(0, MAX);
    }
    Pre.voisines = function () { return voisines($dataMap); };
    function reserver(genre, nom) {
        if (!nom) return;
        var cle = genre + '/' + nom;
        if (Pre.reserve.indexOf(cle) >= 0) return;
        Pre.reserve.push(cle);
        try { ImageManager['reserve' + genre](nom, 0, RES); } catch (e) {}
    }
    function lireCarte(id, rappel) {
        var x = new XMLHttpRequest();
        x.open('GET', 'data/Map' + String(id).padStart(3, '0') + '.json');
        x.overrideMimeType('application/json');
        x.onload = function () { if (x.status < 400) { try { rappel(JSON.parse(x.responseText)); } catch (e) {} } };
        x.onerror = function () {};
        x.send();
    }
    function prechargerCarte(m) {
        var ts = $dataTilesets[m.tilesetId];
        if (ts) ts.tilesetNames.forEach(function (n) { reserver('Tileset', n); });
        reserver('Parallax', m.parallaxName);
        if (m.specifyBattleback) { try { ImageManager.reserveBitmap('img/battlebacks1/', m.battleback1Name, 0, true, RES); ImageManager.reserveBitmap('img/battlebacks2/', m.battleback2Name, 0, true, RES); } catch (e) {} }
        if (PERSONNAGES) (m.events || []).forEach(function (e) { if (e) e.pages.forEach(function (p) { if (p.image && p.image.characterName) reserver('Character', p.image.characterName); }); });
    }
    function prechargerCombats() {
        if (!COMBATS || !$dataMap) return;
        ($dataMap.encounterList || []).forEach(function (r) {
            var t = $dataTroops[r.troopId];
            if (t) t.members.forEach(function (m) { var e = $dataEnemies[m.enemyId]; if (e && e.battlerName) reserver($gameSystem.isSideView() ? 'SvEnemy' : 'Enemy', e.battlerName); });
        });
    }
    function demarrer() {
        var id = $gameMap.mapId();
        if (Pre.derniere === id) return;
        ImageManager.releaseReservation(RES);   // la carte d'avant : ses images retournent au cache ordinaire
        Pre.reserve = []; Pre.derniere = id; Pre.voisinesVues = [];
        prechargerCombats();
        voisines($dataMap).forEach(function (v) {
            lireCarte(v, function (m) { if ($gameMap.mapId() === id) { Pre.voisinesVues.push(v); prechargerCarte(m); } });
        });
    }
    var _start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _start.call(this);
        try { demarrer(); } catch (e) { console.warn('Prechargement :', e); }
    };
})();
