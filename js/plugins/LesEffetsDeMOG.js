//=============================================================================
// LesEffetsDeMOG.js — v1.2  ·  Les plugins de MOG de la démo, reliés au jeu
// RPG Maker MV   ·   pour JOKO
//   À charger APRÈS les plugins de MOG (EmergeMotion, CollapseEffects,
//   AuraEffect, DizzyEffect…) et APRÈS YEP_BattleEngineCore ; avant CombatFluide.
//=============================================================================
/*:
 * @plugindesc v1.0 ■ Les effets de MOG reliés au jeu : les ennemis surgissent, tombent en éclats,
 * les boss ont leur aura, l'écran tangue quand un héros perd la tête — sans toucher une fiche.
 * @author JOKO
 *
 * @param emergeBoss
 * @text Apparition : les boss
 * @type number
 * @min -1
 * @max 9
 * @default 9
 * @desc MOG_EmergeMotion : 0-3 glissent, 4 zoom, 5 téléporte, 6 sort du sol, 7 danse, 8 rebondit, 9 tombe du ciel. -1 = rien.
 *
 * @param chuteDuCiel
 * @text Tomber du ciel : vitesse
 * @type number
 * @min 2
 * @default 12
 * @desc JOKO, 2026-12-02 : « Chute rapide ». MOG met 700 : 1 pixel par image, 12 s au-dessus de l'écran (Donovano dans l'arène). 12 ≈ 1 s. Plus petit = plus vite ; 700 = MOG.
 *
 * @param emergeFaille
 * @text Apparition : le Chapitre 1 (sortis de la faille)
 * @type number
 * @min -1
 * @max 9
 * @default 6
 * @desc Les ennemis <Monde: chapitre1> sortent du sol. -1 = rien.
 *
 * @param emergeAutres
 * @text Apparition : les autres
 * @type number
 * @min -1
 * @max 9
 * @default 4
 *
 * @param auraBoss
 * @text Aura des boss
 * @default 0:1:battler:90:1:0
 * @desc MOG_AuraEffect, « z:type:image:opacité:mélange:rotation ». battler = sa propre image, qui pulse derrière lui. Vide = aucune.
 *
 * @param cartesNommees
 * @text Le nom du lieu (MOG_MapNameHud)
 * @default 28, 29, 30, 31, 33, 49
 * @desc Ces cartes, sans « nom affiché » dans l'éditeur, montrent leur nom de l'éditeur en y entrant (Caverne de Pierre, Ville Forestière, Marché, Forêt, Village de Pêche, Marécage).
 *
 * @param vertige
 * @text L'écran tangue (héros qui perd la tête)
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc Quand un héros prend un état qui le rend confus ou le fait attaquer ses alliés, l'écran tangue un moment (MOG_DizzyEffect).
 *
 * @param vertigeDuree
 * @text L'écran tangue : durée (images)
 * @type number
 * @min 20
 * @default 90
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  LES EFFETS DE MOG
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, 2026-12-01 : « il y a tellement de plugins de Mog que t'as pas
 *  utilisé, alors qu'il y a beaucoup d'intérêt sur certaines choses », puis,
 *  sur la liste proposée : « Tout dans l'ordre ».
 *
 *  Les plugins de MOG (copiés de la démo, octet pour octet) se règlent par des
 *  balises dans la note des ennemis. Les 595 fiches restent telles quelles : ce
 *  plugin pose les balises EN MÉMOIRE au chargement, selon une règle, sauf sur
 *  une fiche qui a déjà la sienne.
 *
 *   · MOG_EmergeMotion : les boss tombent du ciel, les monstres du Chapitre 1
 *     sortent du sol (ils sortent de la faille), les autres apparaissent en zoom.
 *   · MOG_CollapseEffects : un ennemi ordinaire tombe en éclats (réglage de
 *     MOG : « Default Collapse »). Un boss garde la chute de boss du jeu.
 *   · MOG_AuraEffect : les boss ont leur aura (leur image qui pulse derrière eux).
 *   · MOG_DizzyEffect : un héros confus, ou qui frappe ses alliés, fait tanguer
 *     l'écran (un état à restriction 1 à 3).
 *   · MOG_TrPopUpBattle, MOG_ComboCounter, MOG_MapNameHud : tels que MOG.
 *   · MOG_ConsecutiveBattles (« consecutive_battles : 21, 92 ») et
 *     MOG_Footsteps (les traces sur les terrains 1 et 2 des tilesets) sont là :
 *     c'est toi qui t'en sers (tes cartes, tes tilesets).
 *
 *  SCRIPT : LesEffetsDeMOG.balises(enemyId) → ce qui a été posé sur une fiche.
 */
var LesEffetsDeMOG = window.LesEffetsDeMOG = {};
(function () {
    'use strict';
    var P = PluginManager.parameters('LesEffetsDeMOG');
    function nb(v, d) { return v === undefined || v === '' ? d : Number(v); }
    var EM_BOSS = nb(P.emergeBoss, 9), EM_FAILLE = nb(P.emergeFaille, 6), EM_AUTRES = nb(P.emergeAutres, 4);
    var CHUTE = Math.max(2, nb(P.chuteDuCiel, 12));
    var AURA = P.auraBoss === undefined ? '0:1:battler:90:1:0' : String(P.auraBoss).trim();
    var VERTIGE = String(P.vertige || 'true') === 'true';
    var VERTIGE_DUREE = Math.max(20, nb(P.vertigeDuree, 90));

    function estBoss(e) { return /<Boss>/i.test(e.note) || /<Mahoraga>|<Avatar/i.test(e.note); }
    var poses = {};
    LesEffetsDeMOG.balises = function (id) { return poses[id] || []; };

    // les balises en mémoire, une fois la base chargée
    function poser() {
        if (!window.$dataEnemies) return;
        $dataEnemies.forEach(function (e) {
            if (!e || !e.name) return;
            var plus = [], n = e.note || '';
            var em = estBoss(e) ? EM_BOSS : /<Monde:\s*chapitre1\s*>/i.test(n) ? EM_FAILLE : EM_AUTRES;
            if (Imported.MOG_EmergeMotion && em >= 0 && !/^\s*Emerge Motion\s*:/im.test(n)) plus.push('Emerge Motion: ' + em);
            if (Imported.MOG_AuraEffect && AURA && estBoss(e) && !/^\s*aura effect\s*:/im.test(n)) plus.push('aura effect: ' + AURA);
            if (plus.length) { e.note = n + '\n' + plus.join('\n'); poses[e.id] = plus; }
        });
    }
    var _loaded = DataManager.isDatabaseLoaded;
    var fait = false;
    DataManager.isDatabaseLoaded = function () {
        var ok = _loaded.call(this);
        if (ok && !fait) { fait = true; poser(); }
        return ok;
    };

    // MOG_EmergeMotion tient l'apparition pour finie quand la taille de l'ennemi est EXACTEMENT la sienne. Or 590
    // fiches sur 595 respirent (<Breathing>, YEP) : leur taille bouge à chaque image, l'apparition ne finissait jamais
    // — MOG gardait la main sur leur place et leur taille tout le combat (plus de respiration, plus de vacillement de
    // CombatPlus). La place doit être atteinte ; la taille, à la respiration près.
    if (Imported.MOG_EmergeMotion) {
        Sprite_Enemy.prototype.isEmotEmerging = function () {
            var e = this._battler._emerge;
            if (Math.abs(this.x - e[1]) >= 1 || Math.abs(this.y - e[2]) >= 1) return true;
            if (Math.abs(this.scale.x - e[7]) > 0.06 || Math.abs(this.scale.y - e[8]) > 0.06) return true;
            if (e[12] > 0 || e[13]) return true;
            return false;
        };
    }

    // Tomber du ciel (9) : MOG avance de 1 + distance ÷ 700 par image, arrondi en dessous — 1 pixel par image, 745 images
    // pour Donovano (troupe 830), et le combat attend qu'il soit arrivé. La même courbe, plus vite (JOKO : « Chute rapide »).
    if (Imported.MOG_EmergeMotion) {
        var _typeEmot = Sprite_Enemy.prototype.setupEmotType;
        Sprite_Enemy.prototype.setupEmotType = function () {
            _typeEmot.call(this);
            var e = this._battler && this._battler._emerge;
            if (e && e[4] === 9) { e[6] = CHUTE; e[9] = 1.00 / CHUTE; }
        };
    }

    // L'aura (sa propre image qui pulse) suit la taille du boss : MOG la dessine à la taille de l'image, sans lire
    // <Scale Sprite: x%> (YEP) — chao (0 %) et ordo (3 %) étaient invisibles et leur aura, à pleine taille, faisait un
    // grand dragon pâle (JOKO, 2026-12-02).
    if (Imported.MOG_AuraEffect && typeof SpriteAura !== 'undefined') {
        var _majAura = SpriteAura.prototype.update;
        SpriteAura.prototype.update = function () {
            _majAura.apply(this, arguments);
            var spr = this._sprite;
            if (spr && spr._battler && spr._battler.isEnemy && spr._battler.isEnemy()) {
                this.scale.x = spr.scale.x; this.scale.y = spr.scale.y;
                this.visible = this.visible && spr.visible && Math.abs(spr.scale.x) > 0.05 && Math.abs(spr.scale.y) > 0.05;
            }
        };
    }

    // un boss garde la chute de boss du jeu (MOG ne remplace que la chute ordinaire, mais ses éclats
    // partaient aussi sur un boss dont la chute est « ordinaire » dans sa fiche)
    if (Imported.MOG_CollapseEffects) {
        var _check = Game_Battler.prototype.checkCollapseEffect;
        Game_Battler.prototype.checkCollapseEffect = function () {
            if (this.isEnemy() && estBoss(this.enemy()) && this._collpaseData && this._collpaseData[0] === -1) {
                this.performCollapseSoundMG();             // sa chute de MV, avec son son
                if (this._collpaseData[1] > 0) this.startAnimation(this._collpaseData[1], false, 0);
                return;
            }
            _check.call(this);
        };
    }

    // MOG_MapNameHud lit le « nom affiché » de la carte, que les cartes d'Aurevel n'ont pas : pour celles de la
    // liste, le nom de la carte dans l'éditeur (le même que le menu montre déjà, LesMenus)
    var NOMMEES = String(P.cartesNommees === undefined ? '28, 29, 30, 31, 33, 49' : P.cartesNommees).split(',').map(function (x) { return Number(x.trim()); }).filter(Boolean);
    var _dn = Game_Map.prototype.displayName;
    Game_Map.prototype.displayName = function () {
        var n = _dn.call(this);
        if (!n && NOMMEES.indexOf(this.mapId()) >= 0 && $dataMapInfos[this.mapId()]) n = String($dataMapInfos[this.mapId()].name || '').trim();
        return n;
    };

    // l'écran tangue : un héros prend un état qui le fait agir n'importe comment (restriction 1 à 3)
    if (Imported.MOG_DizzyEffect && VERTIGE) {
        var _add = Game_Battler.prototype.addState;
        Game_Battler.prototype.addState = function (stateId) {
            var avait = this.isStateAffected(stateId);
            _add.call(this, stateId);
            var st = $dataStates[stateId];
            if (!avait && this.isActor() && $gameParty.inBattle() && this.isStateAffected(stateId) && st && st.restriction >= 1 && st.restriction <= 3) {
                $gameSystem.dizzeEffect(1, VERTIGE_DUREE, 0, 140, false);
                LesEffetsDeMOG._dernierVertige = { qui: this.actorId(), etat: stateId };
            }
        };
    }
})();
