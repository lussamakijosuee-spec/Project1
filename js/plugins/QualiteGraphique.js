//=============================================================================
// QualiteGraphique.js — moins d'images dessinées sur un PC qui peine
//=============================================================================
/*:
 * @plugindesc v1.0 ■ Qualité graphique dans les Options (Auto, Haute, Moyenne, Basse) : un PC faible ou un téléphone dessine moins d'images, sans ralentir le jeu.
 * @author JOKO & Claude
 *
 * @param defaut
 * @text Au premier lancement
 * @type select
 * @option auto
 * @option haute
 * @option moyenne
 * @option basse
 * @default auto
 *
 * @param nom
 * @text Le nom dans les Options
 * @default Qualité graphique
 *
 * @param seuilMoyenne
 * @text Auto : sous combien d'images / s passer en Moyenne
 * @type number
 * @default 45
 *
 * @param seuilBasse
 * @text Auto : sous combien passer en Basse
 * @type number
 * @default 28
 *
 * @help
 * ============================================================================
 *  LA QUALITÉ GRAPHIQUE (2026-12-14 ; la n° 12 des idées pour le Studio, JOKO :
 *  « Oui, cet ordre » — l'idée vient des plugins de qualité pour MV)
 * ============================================================================
 *  Le jeu met sa logique à jour 60 fois par seconde et DESSINE l'image à chaque
 *  fois. Sur un PC faible, c'est le dessin qui coûte. Ce plugin garde la logique
 *  à 60 (rien ne ralentit, les combats et les déplacements gardent leur vitesse)
 *  et dessine moins souvent :
 *    Haute   : chaque image (comme avant)
 *    Moyenne : deux images sur trois
 *    Basse   : une image sur deux
 *    Auto    : il mesure les premières secondes sur la carte et choisit (sous
 *              45 images dessinées par seconde : Moyenne ; sous 28 : Basse)
 *  Il passe par le saut d'images que MV a déjà (Graphics._skipCount) : rien du
 *  dessin n'est réécrit. Le choix est gardé avec les autres options.
 *  Pour un banc : window.QualiteGraphique (niveau(), effectif(), regler(n)).
 */
var Imported = Imported || {};
Imported.QualiteGraphique = '1.0';

(function () {
    'use strict';
    var P = PluginManager.parameters('QualiteGraphique');
    var NIVEAUX = ['auto', 'haute', 'moyenne', 'basse'];
    var NOMS = { auto: 'Auto', haute: 'Haute', moyenne: 'Moyenne', basse: 'Basse' };
    var DEFAUT = NIVEAUX.indexOf(String(P.defaut || 'auto')) >= 0 ? String(P.defaut || 'auto') : 'auto';
    var NOM = String(P.nom || 'Qualité graphique');
    var S_MOY = Number(P.seuilMoyenne) || 45, S_BAS = Number(P.seuilBasse) || 28;
    var SYMBOLE = 'affichageQualite';   // « affichage… » : LesMenus le range dans « Affichage »

    var Q = window.QualiteGraphique = { auto: null, mesure: null, dessinees: 0, sautees: 0 };
    ConfigManager[SYMBOLE] = DEFAUT;
    Q.niveau = function () { return ConfigManager[SYMBOLE] || DEFAUT; };
    Q.effectif = function () { var n = Q.niveau(); return n === 'auto' ? (Q.auto || 'haute') : n; };
    Q.regler = function (n) { if (NIVEAUX.indexOf(n) >= 0) ConfigManager[SYMBOLE] = n; };

    // ── le dessin : une image sur deux (Basse), deux sur trois (Moyenne) ──
    var compte = 0;
    var _render = Graphics.render;
    Graphics.render = function (stage) {
        _render.call(this, stage);
        if (this._rendered) {
            Q.dessinees++;
            var e = Q.effectif();
            if (this._skipCount === 0) {
                compte++;
                if (e === 'basse') this._skipCount = 1;
                else if (e === 'moyenne' && compte % 2 === 0) this._skipCount = 1;
            }
        } else Q.sautees++;
        mesurer();
    };
    // ── Auto : les images vraiment dessinées par seconde, les premières secondes sur une carte ──
    function mesurer() {
        if (Q.niveau() !== 'auto' || Q.auto) return;
        var s = SceneManager._scene;
        if (!s || !(s instanceof Scene_Map) || SceneManager.isSceneChanging()) { Q.mesure = null; return; }
        var t = performance.now();
        if (!Q.mesure) { Q.mesure = { debut: t, n: 0 }; return; }
        Q.mesure.n++;
        var duree = t - Q.mesure.debut;
        if (duree >= 4000) {
            var ips = Q.mesure.n * 1000 / duree;
            Q.auto = ips < S_BAS ? 'basse' : ips < S_MOY ? 'moyenne' : 'haute';
            Q.mesureIps = Math.round(ips);
        }
    }

    // ── les Options ──
    var _make = ConfigManager.makeData;
    ConfigManager.makeData = function () { var c = _make.call(this); c[SYMBOLE] = this[SYMBOLE]; return c; };
    var _apply = ConfigManager.applyData;
    ConfigManager.applyData = function (c) { _apply.call(this, c); this[SYMBOLE] = NIVEAUX.indexOf(c[SYMBOLE]) >= 0 ? c[SYMBOLE] : DEFAUT; };
    var _general = Window_Options.prototype.addGeneralOptions;
    Window_Options.prototype.addGeneralOptions = function () { _general.call(this); this.addCommand(NOM, SYMBOLE); };
    var _statut = Window_Options.prototype.statusText;
    Window_Options.prototype.statusText = function (i) {
        if (this.commandSymbol(i) !== SYMBOLE) return _statut.call(this, i);
        var n = this.getConfigValue(SYMBOLE);
        return NOMS[n] + (n === 'auto' && Q.auto ? ' (' + NOMS[Q.auto].toLowerCase() + ')' : '');
    };
    function changer(fenetre, sens) {
        var i = fenetre.index(), n = fenetre.getConfigValue(SYMBOLE), k = (NIVEAUX.indexOf(n) + sens + NIVEAUX.length) % NIVEAUX.length;
        fenetre.changeValue(SYMBOLE, NIVEAUX[k]);
        if (NIVEAUX[k] === 'auto') { Q.auto = null; Q.mesure = null; }
        fenetre.redrawItem(i);
    }
    var _ok = Window_Options.prototype.processOk;
    Window_Options.prototype.processOk = function () { if (this.commandSymbol(this.index()) === SYMBOLE) { changer(this, 1); SoundManager.playCursor(); } else _ok.call(this); };
    var _droite = Window_Options.prototype.cursorRight;
    Window_Options.prototype.cursorRight = function (w) { if (this.commandSymbol(this.index()) === SYMBOLE) { changer(this, 1); SoundManager.playCursor(); } else _droite.call(this, w); };
    var _gauche = Window_Options.prototype.cursorLeft;
    Window_Options.prototype.cursorLeft = function (w) { if (this.commandSymbol(this.index()) === SYMBOLE) { changer(this, -1); SoundManager.playCursor(); } else _gauche.call(this, w); };
})();
