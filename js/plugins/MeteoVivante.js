//=============================================================================
// MeteoVivante.js — v1.3  ·  Il pleut, il neige, il fait nuit : et ça se voit
// RPG Maker MV   ·   pour JOKO
//   À charger APRÈS MOG_TimeSystem, MOG_Weather_EX, CielDAel, Interieurs,
//   VieDuVillage et Embellie ; AVANT Allegement.
//=============================================================================
/*:
 * @plugindesc v1.3 ■ Météo vivante : une seule météo partout — la pluie de JOKO (pluie1, pluie2),
 * saisons vivantes, nuits étoilées, le temps qui se prépare, et qui joue en combat.
 * @author JOKO
 *
 * @param actif
 * @text Météo vivante
 * @type boolean
 * @on oui
 * @off non
 * @default true
 *
 * @param sons
 * @text Sons d'ambiance
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc Pluie, orage, vent, grillons la nuit. Étouffés à l'intérieur. Jamais par-dessus le son d'ambiance d'une carte.
 *
 * @param volume
 * @text Volume des ambiances (%)
 * @type number
 * @min 0
 * @max 100
 * @default 60
 *
 * @param eclairs
 * @text Éclairs pendant l'orage
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc Un éclair blanc bref, puis le tonnerre une seconde plus tard. Sur la carte et en combat.
 *
 * @param pluie
 * @text Fréquence du mauvais temps (%)
 * @type number
 * @min 0
 * @max 300
 * @default 100
 * @desc 100 = normal. 0 = toujours beau. 200 = deux fois plus de pluie, de neige, de brouillard.
 *
 * @param fonduSortie
 * @text Fondu : le temps qui s'en va (images)
 * @type number
 * @min 0
 * @max 600
 * @default 90
 * @desc La pluie, la neige, le brouillard s'effacent doucement avant que le temps change. 60 images = 1 seconde. 0 = d'un coup. En combat : la moitié.
 *
 * @param fonduEntree
 * @text Fondu : le temps qui arrive (images)
 * @type number
 * @min 0
 * @max 600
 * @default 180
 * @desc Le nouveau temps monte doucement. « Changer la météo » avec une durée prend sa durée à elle. En combat : la moitié.
 *
 * @param decorEnCombat
 * @text Le décor de la carte en combat
 * @type boolean
 * @on montré
 * @off caché
 * @default false
 * @desc Caché : en combat, seuls la pluie, l'orage, la neige et le brouillard passent — pas les rayons de soleil, les feuilles, les papillons des cartes et des saisons.
 *
 * @param pluieImages
 * @text La pluie (v1.3)
 * @default pluie1, pluie2
 * @desc Les images de pluie de img/pictures, deux calques qui glissent en biais. Vide = les gouttes de MOG (Rain_02), comme en v1.2.
 *
 * @param pluieVitesse
 * @text La pluie : vitesse (pixels par image)
 * @type number
 * @min 1
 * @default 15
 * @desc La chute du premier calque ; le second, plus loin, va à 72 %. L'orage ×1,45.
 *
 * @param saisonsVivantes
 * @text Saisons vivantes (v1.2)
 * @type boolean
 * @on oui
 * @off non (les événements de saison)
 * @default true
 * @desc Pétales, papillons, lucioles, feuilles, flocons selon la saison, l'heure et le temps. Oui : les événements communs de saison ne tournent plus (rien n'y est modifié).
 *
 * @param evenementsSaisons
 * @text Événements communs de saison
 * @default 60, 61, 62, 63
 * @desc Ceux que les saisons vivantes remplacent (Spring, Summer, Fall, Winter).
 *
 * @param etoiles
 * @text Étoiles filantes
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc Quelques étoiles filantes les nuits claires.
 *
 * @param cartesEau
 * @text Cartes au bord de l'eau
 * @default 33, 49
 * @desc Une vapeur basse le matin (5 h - 10 h). 33 le Village de Pêche, 49 le Marécage.
 *
 * @param rafales
 * @text Rafales d'orage
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc Des feuilles arrachées traversent l'écran pendant l'orage.
 *
 * @param prepare
 * @text Le temps qui se prépare (minutes de jeu)
 * @type number
 * @min 0
 * @default 60
 * @desc Après un beau temps : le ciel se couvre pendant ce temps, puis la pluie (la neige) tombe fine autant, puis prend sa force. 0 = d'un coup.
 *
 * @param iconeHeure
 * @text Le temps dans l'horloge
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc « 🌧 Pluie » dans le HUD de l'heure de MOG.
 *
 * @param iconeXY
 * @text Le temps dans l'horloge : position
 * @default 20, 186
 * @desc x, y à partir du coin du HUD de l'heure.
 *
 * @param tempsAuCombat
 * @text Le temps joue en combat
 * @type boolean
 * @on oui
 * @off non
 * @default true
 * @desc Sous la pluie, l'orage, la neige, le brouillard, certains éléments frappent plus ou moins fort (pour tous). Dit au début du combat.
 *
 * @param tableCombat
 * @text Le temps en combat : la table
 * @default pluie: 9 ×1.2, 12 ×1.2, 8 ×0.8 | orage: 12 ×1.3, 9 ×1.1, 10 ×1.1, 8 ×0.8 | neige: 13 ×1.2, 8 ×0.9 | tempete: 13 ×1.3, 10 ×1.1, 8 ×0.85 | brouillard: 15 ×1.15, 14 ×0.9
 * @desc temps: élément ×n, … | … — 8 Feu, 9 Eau, 10 Vent, 11 Terre, 12 Foudre, 13 Glace, 14 Lumière, 15 Ombre.
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  MÉTÉO VIVANTE
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, 2026-10-02 : « améliore encore la beauté, l'immersion et la logique
 *  de l'environnement météo ». Constaté avant :
 *   · chaque saison affichait un décor fixe (feuilles, nuages, scintillements
 *     en hiver) : il ne pleuvait, ne neigeait, ne brumait jamais ;
 *   · les rayons de soleil des villes (note de carte « SunLight ») restaient
 *     là en pleine nuit ;
 *   · les habitants « rentrent sous la pluie » (VieDuVillage), mais lisaient
 *     la météo de MV, que personne ne met : ils ne rentraient jamais ;
 *   · aucun son : ni pluie, ni vent, ni orage.
 *
 *  LE TEMPS QU'IL FAIT
 *   Deux fois par jour (minuit, midi), le temps se tire selon la saison, et
 *   le temps d'avant a des chances de continuer (une journée de pluie ne
 *   s'arrête pas d'un coup). Il est le même partout dans le monde.
 *     printemps : beau, nuageux, pluie, parfois orage, brume au matin
 *     été       : surtout beau, orages
 *     automne   : nuageux, pluie, brouillard
 *     hiver     : neige, beau froid, tempête de neige, brouillard
 *   Les décors de saison (tes événements communs 60 à 63) restent sur leur
 *   couche ; la météo vivante utilise les couches 1 et 2 de MOG_Weather_EX
 *   (pour une météo à toi, prends la couche 3 ou 4 ; 5 à 8 sont au décor vivant, v1.2). Ses images :
 *   Rain_02 (la vraie goutte — Rain_01A/B sont des étincelles), Snow_01,
 *   Fog_01a.
 *
 *  LA LOGIQUE
 *   · Les rayons de soleil (SunLight) s'effacent la nuit et par mauvais
 *     temps, et reviennent au beau jour. Sous terre (intérieur), jamais de
 *     rayons ni d'ombres de nuages.
 *   · Les papillons ne volent pas la nuit ni sous la pluie.
 *   · Sous la pluie et l'orage, l'écran est plus gris ; dans le brouillard,
 *     plus pâle ; sous la neige, plus froid.
 *   · Les habitants rentrent chez eux sous la pluie et l'orage (sauf les
 *     gardes) : VieDuVillage voit enfin la pluie.
 *   · Les lucioles (Embellie) ne sortent que par nuit claire.
 *
 *  L'IMMERSION
 *   · Dehors : pluie, orage, vent de tempête ; grillons les nuits claires
 *     d'été et de printemps. Dedans : la pluie et l'orage s'entendent,
 *     étouffés. Une carte qui a son propre son d'ambiance le garde.
 *   · Orage : éclair bref, puis le tonnerre, avec le délai de la distance.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  v1.1 — UNE SEULE MÉTÉO (JOKO, 2026-12-01)
 * ═══════════════════════════════════════════════════════════════════════════
 *  « je veux juste une fusion des deux […] je préfère celui de Mog, parce que
 *  les designs sont mieux faits […] ça rend la météo beaucoup plus fluide ».
 *  Il y avait deux météos : celle de RPG Maker (la commande « Changer la
 *  météo », le ciel d'Aël) et celle de MOG (ce plugin, les saisons). Elles se
 *  marchaient dessus : en combat, la pluie de MV ; le ciel d'Aël qui ne
 *  s'arrêtait jamais et revenait sur la carte ; deux pluies à la fois.
 *
 *   ① TOUT EST DESSINÉ PAR MOG. La pluie de RPG Maker n'est plus jamais
 *     dessinée, ni sur la carte ni en combat. Une pluie demandée par un
 *     événement ou par Aël prend la recette de ce plugin (Rain_02, l'orage et
 *     sa brume, Snow_01).
 *   ② LE TEMPS DE LA CARTE SUIT EN COMBAT (si « Battle Weather » de MOG est
 *     allumé) : sa pluie, son orage et ses éclairs, son son, plus bas. Le
 *     décor de la carte (rayons, feuilles, papillons) reste dehors — réglage
 *     « Le décor de la carte en combat ».
 *   ③ LE CIEL D'AËL, C'EST LE VRAI TEMPS. Un combat sous la pluie commence
 *     déjà sous le ciel « pluie » (ses Paroles <Ciel: rain> partent tout de
 *     suite). Ses Appels (<Appel: rain, 5>) changent le ciel le nombre de
 *     tours qu'ils disent ; après, le temps du jour revient. Après le combat,
 *     le temps du jour reprend sur la carte.
 *   ④ « CHANGER LA MÉTÉO » ET « METEO » SONT LA MÊME CHOSE. La commande de
 *     RPG Maker impose ce temps à la météo vivante (pluie, orage, neige ; la
 *     force 1-9 la rend plus fine ou plus forte ; la durée devient le fondu) ;
 *     « Aucune » rend le temps libre. Dans un combat (événement de troupe),
 *     elle change le ciel jusqu'à la fin du combat. Les habitants, la pêche,
 *     la teinte et le ciel d'Aël suivent toujours le même temps.
 *   ⑤ LES FONDUS. Le temps qui change ne tombe plus d'un coup : l'ancien
 *     s'efface (1,5 s), le nouveau monte (3 s) ; en combat, deux fois plus vite.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  v1.2 — LA MÉTÉO, PLUS LOIN (JOKO, 2026-12-01 : « Tout dans l'ordre et oui »)
 * ═══════════════════════════════════════════════════════════════════════════
 *   ① LES SAISONS VIVANTES (couche 5) : pétales au printemps, papillons l'été
 *     et lucioles ses nuits, feuilles à l'automne, quelques flocons l'hiver ;
 *     par beau temps ou ciel couvert (moins nombreux), jamais sous la pluie.
 *     Les événements communs de saison (60-63, un décor fixe venu de la démo
 *     de MOG) ne tournent plus ; ce qu'ils avaient laissé sur la couche 0 part.
 *   ② LA NUIT CLAIRE (couche 6) : quelques étoiles filantes.
 *   ③ LE MATIN AU BORD DE L'EAU (couche 7, cartesEau) : une vapeur basse.
 *   ④ L'ORAGE (couche 8) : des feuilles arrachées traversent l'écran.
 *   ⑤ LE TEMPS QUI SE PRÉPARE : après un beau temps, le ciel se couvre, puis la
 *     pluie tombe fine, puis elle prend sa force (réglage « prepare »).
 *   ⑥ LE TEMPS À L'HEURE : « 🌧 Pluie » dans l'horloge de MOG.
 *   ⑦ LE TEMPS JOUE EN COMBAT : sous la pluie, l'Eau et la Foudre frappent
 *     +20 %, le Feu −20 % ; l'orage, la neige, la tempête, le brouillard ont les
 *     leurs (réglage « tableCombat ») ; pour tous, et le ciel d'Aël en profite.
 *     C'est dit au-dessus du héros de tête au début du combat, et quand le ciel change.
 *   ⑧ UNE CARTE QUI A SA MÉTÉO LA GARDE : une couche que la note de la carte
 *     pose (« weather : 1 : … ») n'est plus vidée (le désert, carte 22).
 *  Les couches 3 et 4 restent libres pour tes scènes.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  v1.3 — LA PLUIE DE JOKO (2026-12-01 : « pluie 1 et 2 »)
 * ═══════════════════════════════════════════════════════════════════════════
 *  Sur le comparatif des pluies (MOG, ses images, celle de RPG Maker), JOKO a
 *  choisi la sienne : img/pictures/pluie1.png et pluie2.png. Ce sont deux calques
 *  plein écran qui glissent vers le bas et la gauche (la pente de ses gouttes,
 *  mesurée : 0,3), à deux vitesses, accrochés à la carte. La pluie fine n'en
 *  garde qu'un ; l'orage tombe plus vite, avec la brume de MOG. Fondus, combat,
 *  option « Effets visuels » : comme avant. Réglage « pluieImages » vide : les
 *  gouttes de MOG (Rain_02) reviennent.
 *
 *  OPTIONS (menu Options du jeu) : « Sons d'ambiance » coupe pluie, vent,
 *  grillons et tonnerre ; « Effets visuels » (Embellie) coupe la pluie et la
 *  neige à l'écran. Le temps continue (habitants, teinte) dans les deux cas.
 *
 *  COMMANDES DE PLUGIN (pour tes scènes)
 *     METEO pluie | orage | brouillard | neige | tempete | nuageux | clair
 *     METEO auto          le temps redevient libre
 *  ou la commande d'événement « Changer la météo » (Aucune = auto).
 *  SCRIPT
 *     Meteo.type()        'clair', 'pluie'… (en combat : le ciel du combat)
 *     Meteo.est('pluie')  vrai s'il pleut (pour une condition)
 *     Meteo.ciel()        le ciel posé en combat, ou null
 */
var Meteo = window.Meteo || {};
window.Meteo = Meteo;
(function () {
    'use strict';
    var P = PluginManager.parameters('MeteoVivante');
    var ACTIF = String(P.actif || 'true') === 'true';
    var SONS = String(P.sons || 'true') === 'true';
    var VOLUME = Math.max(0, Math.min(100, Number(P.volume === undefined ? 60 : P.volume)));
    var ECLAIRS = String(P.eclairs || 'true') === 'true';
    var FREQ = Math.max(0, Number(P.pluie === undefined ? 100 : P.pluie)) / 100;
    var FONDU_SORTIE = Math.max(0, Number(P.fonduSortie === undefined || P.fonduSortie === '' ? 90 : P.fonduSortie));
    var FONDU_ENTREE = Math.max(0, Number(P.fonduEntree === undefined || P.fonduEntree === '' ? 180 : P.fonduEntree));
    var DECOR = String(P.decorEnCombat || 'false') === 'true';
    // v1.3 : la pluie de JOKO (img/pictures/pluie1.png, pluie2.png) ; vide = les gouttes de MOG (Rain_02)
    var IMAGES_PLUIE = String(P.pluieImages === undefined ? 'pluie1, pluie2' : P.pluieImages).split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    if (IMAGES_PLUIE.join() === 'pluie1,pluie2') IMAGES_PLUIE = ['pluie1', 'pluie2'];      // (les noms en toutes lettres : la version web embarque ce qui est cité)
    var RIDEAU = IMAGES_PLUIE.length > 0;
    var VITESSE_PLUIE = Math.max(1, Number(P.pluieVitesse === undefined || P.pluieVitesse === '' ? 15 : P.pluieVitesse));
    // v1.2
    function oui(v, d) { return v === undefined || v === '' ? d : String(v) === 'true'; }
    function liste(v, d) { return String(v === undefined || v === '' ? d : v).split(',').map(function (x) { return Number(x.trim()); }).filter(function (x) { return x > 0; }); }
    var VIVANTES = oui(P.saisonsVivantes, true);
    var EV_SAISONS = liste(P.evenementsSaisons, '60, 61, 62, 63');
    var ETOILES = oui(P.etoiles, true);
    var CARTES_EAU = liste(P.cartesEau, '33, 49');
    var RAFALES = oui(P.rafales, true);
    var PREPARE = Math.max(0, Number(P.prepare === undefined || P.prepare === '' ? 60 : P.prepare));
    var ICONE = oui(P.iconeHeure, true);
    var ICONE_XY = String(P.iconeXY || '20, 186').split(',').map(function (x) { return Number(x.trim()) || 0; });
    var AU_COMBAT = oui(P.tempsAuCombat, true);
    // les couches de la v1.2 (la 0 est aux cartes, 1 et 2 au temps, 3 et 4 libres pour JOKO)
    var C_SAISON = 5, C_NUIT = 6, C_EAU = 7, C_VENT = 8;
    var MOG_COMBAT = String((PluginManager.parameters('MOG_Weather_EX') || {})['Battle Weather'] || 'true') === 'true';

    /* ── les temps possibles : rendu MOG (couches 1 et 2), son, teinte ── */
    // ⚠ Réglé sur les images du projet (2026-10-02) : Rain_01A/B sont des
    //   étincelles colorées, la vraie goutte est Rain_02 ; Snow_02/03 sont des
    //   blocs de glace, le flocon est Snow_01. Modes MOG : 12 pluie, 13 pluie
    //   qui éclabousse, 9 neige, 10 tempête de neige, 15 nuages, 32 brouillard
    //   qui défile (une texture répétée : pas de carrés). Le mode 0 des
    //   anciennes recettes est « vent qui tombe », fait pour les feuilles.
    var TEMPS = {
        clair:      { couches: [], son: null },
        nuageux:    { couches: [], son: null, teinte: [-10, -10, -4, 22] },     // ciel couvert : la teinte seule (Cloud_02A est une tache verte)
        pluie:      { couches: ['weather : 1 : 12 : 140 : 110 : 0 : Rain_02 : 1 : 100'], rideau: 1, son: 'rain-1min', vol: 70, teinte: [-22, -20, -10, 34], mv: 'rain', mauvais: true },
        orage:      { couches: ['weather : 1 : 13 : 260 : 150 : 0 : Rain_02 : 1 : 100', 'weather : 2 : 32 : 1 : 60 : 0 : Fog_01a : 1 : 200'], rideau: 1.45, opacite: { 2: 60 }, son: 'Storm1', vol: 80, teinte: [-38, -38, -20, 54], mv: 'storm', mauvais: true, eclairs: true },
        brouillard: { couches: ['weather : 2 : 32 : 2 : 25 : 0 : Fog_01a : 1 : 200'], opacite: { 2: 95 }, son: null, teinte: [-4, -2, 4, 46], mauvais: true },
        neige:      { couches: ['weather : 1 : 9 : 130 : 60 : 0 : Snow_01 : 1 : 45'], son: null, teinte: [-8, 0, 14, 18], mv: 'snow', mauvais: true },
        tempete:    { couches: ['weather : 1 : 10 : 260 : 150 : 0 : Snow_01 : 1 : 40', 'weather : 2 : 32 : 1 : 80 : 0 : Fog_01a : 1 : 200'], opacite: { 2: 130 }, son: 'Wind4', vol: 75, teinte: [-18, -10, 10, 40], mv: 'storm', mauvais: true }
    };
    // poids par saison (MOG : 1 printemps · 2 été · 3 automne · 4 hiver) ;
    // le mauvais temps est multiplié par « Fréquence du mauvais temps »
    var SAISONS = {
        1: { clair: 40, nuageux: 25, pluie: 22, orage: 5, brouillard: 8 },
        2: { clair: 62, nuageux: 18, pluie: 6, orage: 12, brouillard: 2 },
        3: { clair: 24, nuageux: 30, pluie: 28, orage: 4, brouillard: 14 },
        4: { clair: 30, nuageux: 15, neige: 35, tempete: 8, brouillard: 12 }
    };
    // la météo de RPG Maker (et du ciel d'Aël) dans nos mots
    var DE_MV = { rain: 'pluie', storm: 'orage', snow: 'neige', none: 'clair' };

    function saison() { return $gameSystem && $gameSystem.season ? $gameSystem.season() : 1; }
    function heure() { return $gameSystem && $gameSystem.hour ? $gameSystem.hour() : 12; }
    function dehors() { return !(window.Interieurs && Interieurs.est && Interieurs.est()); }
    function nuit() { var h = heure(); return h >= 20 || h < 6; }
    function etat() { return $gameSystem._meteo || ($gameSystem._meteo = { cle: '', type: 'clair', force: null }); }
    function enCombat() { return !!($gameParty && $gameParty.inBattle()); }

    // le ciel du combat (un Appel d'Aël, ou « Changer la météo » dans un combat) : il ne se sauvegarde pas
    var ciel = null;        // { type, fin (tour de troupe), qui }
    // là où l'on est, voit-on le ciel ? Un ciel appelé en combat se voit même sous terre : il est appelé.
    function voitLeCiel() { return enCombat() && ciel ? true : dehors(); }

    function tirer(precedent) {
        var t = SAISONS[saison()] || SAISONS[1], poids = {}, total = 0;
        Object.keys(t).forEach(function (k) { poids[k] = t[k] * (TEMPS[k].mauvais ? FREQ : 1); });
        // le temps d'avant a une chance sur deux de continuer (s'il existe en cette saison)
        if (precedent && poids[precedent] !== undefined && Math.random() < 0.5) return precedent;
        Object.keys(poids).forEach(function (k) { total += poids[k]; });
        if (total <= 0) return 'clair';
        var r = Math.random() * total;
        var ks = Object.keys(poids);
        for (var i = 0; i < ks.length; i++) { r -= poids[ks[i]]; if (r <= 0) return ks[i]; }
        return 'clair';
    }
    // demi-journée courante : année, mois, jour, matin/après-midi
    function cleDuMoment() {
        var s = $gameSystem;
        var j = (s.year ? s.year() : 0) + '-' + (s.month ? s.month() : 0) + '-' + (s.day ? s.day() : 0);
        return j + '-' + (heure() < 12 ? 0 : 1);
    }
    // le temps du jour (imposé par une scène, sinon tiré)
    function typeActuel() {
        var e = etat();
        if (e.force) return e.force;
        var cle = cleDuMoment();
        if (e.cle !== cle) {
            e.cle = cle;
            var ancien = e.type;
            e.type = tirer(e.type);
            // la brume, c'est le matin
            if (e.type === 'brouillard' && heure() >= 12 && Math.random() < 0.6) e.type = ancien === 'brouillard' ? 'nuageux' : ancien;
            if (!TEMPS[e.type] || !(SAISONS[saison()] || {})[e.type] && e.type !== 'clair') e.type = 'clair';
            // v1.2 : d'où l'on vient, et depuis quand (le temps qui se prépare)
            if (e.type !== ancien) { e.avant = ancien; e.depuis = minutesDuMonde(); }
        }
        return e.type;
    }
    // l'horloge du monde, en minutes de jeu (MOG_TimeSystem)
    function minutesDuMonde() {
        var s = $gameSystem; if (!s || !s.hour) return 0;
        return (((s.year ? s.year() : 0) * 12 + (s.month ? s.month() : 0)) * 31 + (s.day ? s.day() : 0)) * 1440 + s.hour() * 60 + (s.minute ? s.minute() : 0);
    }
    // ⑤ v1.2 · LE TEMPS QUI SE PRÉPARE : après un beau temps, la pluie ne tombe pas d'un coup.
    //   le ciel se couvre (PREPARE minutes de jeu), puis la pluie (ou la neige) commence fine,
    //   puis elle prend sa force ; l'orage passe par la pluie, la tempête par la neige.
    Meteo._minutes = minutesDuMonde;
    var MONTEE = { pluie: ['nuageux', 'pluie'], orage: ['nuageux', 'pluie'], neige: ['nuageux', 'neige'], tempete: ['nuageux', 'neige'] };
    function etape() {
        var e = etat();
        if (e.force || !PREPARE || !MONTEE[e.type] || e.depuis === undefined) return null;
        if (TEMPS[e.avant] && TEMPS[e.avant].mauvais) return null;          // il pleuvait déjà : ça continue
        var t = minutesDuMonde() - e.depuis;
        if (t < 0) return null;
        if (t < PREPARE) return { type: MONTEE[e.type][0], k: 1 };
        if (t < PREPARE * 2) return { type: MONTEE[e.type][1], k: 0.5 };
        return null;
    }
    // une pluie posée par script chez RPG Maker ($gameScreen.changeWeather) : elle compte, et MOG la dessine.
    // La dernière demande gagne : un script passe devant une commande plus ancienne, et une commande de scène
    // (METEO, « Changer la météo ») efface ce qu'un script avait posé (oublierMV).
    function imposeParMV() {
        var s = $gameScreen, t = s && s._weatherType;
        return t && t !== 'none' && DE_MV[t] ? t : null;
    }
    function oublierMV() { if ($gameScreen && $gameScreen._weatherType && $gameScreen._weatherType !== 'none') $gameScreen.changeWeather('none', 0, 0); }
    function typeDuJour() {
        var mv = imposeParMV(); if (mv) return DE_MV[mv];
        var t = typeActuel(), et = etape();
        return et ? et.type : t;
    }
    function forceK() {
        var e = etat();
        if (imposeParMV()) return Math.max(0.4, Math.min(1.6, ($gameScreen._weatherPower || 5) / 5));
        if (e.force) return e.forceK || 1;
        var et = etape();
        return et ? et.k : 1;
    }
    Meteo.type = function () {
        if (!ACTIF) return 'clair';
        if (enCombat() && ciel) return ciel.type;
        return typeDuJour();
    };
    Meteo.est = function (t) { return Meteo.type() === t; };
    Meteo.lucioles = function () { var t = Meteo.type(); return t === 'clair' || t === 'nuageux'; };
    Meteo.ciel = function () { return ciel; };
    Meteo.TEMPS = TEMPS; Meteo.SAISONS = SAISONS;

    /* ── appliquer une commande MOG (comme le fait un événement) ── */
    function commande(texte) {
        // directement chez MOG : la chaîne des commandes de plugin n'aime pas
        // être appelée hors d'un événement (YEP_PictureSpritesheets)
        var mots = texte.split(' ');
        try { $gameSystem.commandSetupWeather(mots.slice(1)); } catch (e) { }
    }
    // la recette d'un temps, plus fine ou plus forte (« Changer la météo », force 1-9)
    function recettes(T, k) {
        return T.couches.filter(function (c) { return !(RIDEAU && T.rideau && /Rain_02/.test(c)); }).map(function (c) {
            if (k === 1) return c;
            var p = c.split(' : ');
            p[3] = String(Math.max(1, Math.round(Number(p[3]) * k)));
            return p.join(' : ');
        });
    }
    function couche(i) { return $gameSystem._weatherEX_Data && $gameSystem._weatherEX_Data[i]; }

    /* ── les couches 1 et 2, et leurs fondus ─────────────────────────────── */
    // _dessine : ce qui est écrit dans les couches 1 et 2 (« pluie|1 », ou '' : rien)
    var _dessine = null, _typeDessine = 'clair', _kDessine = 1;
    // le fondu : k est la part d'opacité des couches 1 et 2 (0 à 1) ; « ensuite » se joue à 0
    var F = { k: 1, cible: 1, pas: 1, ensuite: null };
    Meteo._fondu = F;
    Meteo.dessine = function () { return _dessine; };
    Meteo.montre = function () { return _typeDessine; };          // ce qui est à l'écran en ce moment (pendant un fondu : l'ancien temps)
    // v1.2 : une carte qui pose sa propre météo sur une couche — par sa note, ou par un de ses événements —
    // la garde (le désert, carte 22, pose les couches 1 et 2 par un événement : la météo vivante les vidait
    // deux images après, il ne s'est jamais vu)
    var _gardes = { carte: -1, couches: {} };
    function carteGarde(i) {
        if (!$dataMap || enCombat() || !$gameMap) return false;
        if (_gardes.carte !== $gameMap.mapId() || _gardes.data !== $dataMap) {
            _gardes = { carte: $gameMap.mapId(), data: $dataMap, couches: {} };
            var re = /^\s*weather\s*:\s*(\d+)\s*:/im, noter = function (t) { var m = re.exec(t || ''); if (m) _gardes.couches[Number(m[1])] = true; };
            String($dataMap.note || '').split(/[\r\n]+/).forEach(noter);
            ($dataMap.events || []).forEach(function (e) { if (e) e.pages.forEach(function (p) { p.list.forEach(function (c) { if (c.code === 356) noter(c.parameters[0]); }); }); });
        }
        return !!_gardes.couches[i];
    }
    Meteo.carteGarde = carteGarde;
    function poser(type, k, montrer) {
        if (carteGarde(1) || carteGarde(2)) { _typeDessine = 'clair'; return; }
        $gameSystem.clearWeatherEX(1, true); $gameSystem.clearWeatherEX(2, true);
        var T = TEMPS[type] || TEMPS.clair;
        if (montrer) recettes(T, k).forEach(commande);
        _typeDessine = montrer ? type : 'clair';
        _kDessine = k;
    }
    function finirFondu() {
        if (F.ensuite) { var f = F.ensuite; F.ensuite = null; f(); }
        F.k = 1; F.cible = 1;
    }
    function avancerFondu() {
        if (F.k < F.cible) F.k = Math.min(F.cible, F.k + F.pas);
        else if (F.k > F.cible) F.k = Math.max(F.cible, F.k - F.pas);
        if (F.k === F.cible && F.ensuite) { var f = F.ensuite; F.ensuite = null; f(); }
    }
    // changer ce que montrent les couches 1 et 2 : l'ancien temps s'efface, le nouveau monte.
    // mode 'entree' : d'un coup (on arrive sur la carte, rien ne se voit encore)
    function changer(type, k, montrer, mode, duree) {
        var T = TEMPS[type] || TEMPS.clair;
        var voulu = montrer && (T.couches.length || (RIDEAU && T.rideau)) ? type + '|' + k : '';
        if (mode !== 'entree' && voulu === _dessine) return;
        var avant = _dessine;
        _dessine = voulu;
        var vite = enCombat() ? 0.5 : 1;
        var entree = duree !== undefined && duree !== null ? duree : FONDU_ENTREE * vite;
        var sortie = FONDU_SORTIE * vite;
        if (mode === 'entree' || (!avant && !voulu)) { F.ensuite = null; poser(type, k, montrer); F.k = 1; F.cible = 1; return; }
        // le même temps qui prend de la force (la pluie fine devient la pluie) : pas de trou entre les deux
        if (avant && voulu && avant.split('|')[0] === type && !F.ensuite) {
            poser(type, k, montrer); F.k = Math.min(F.k, 0.6); F.cible = 1; F.pas = 1 / Math.max(1, 60 * vite); return;
        }
        var fin = function () {
            poser(type, k, montrer);
            if (voulu && entree > 0) { F.k = 0; F.cible = 1; F.pas = 1 / entree; } else { F.k = 1; F.cible = 1; }
        };
        if ((avant || F.ensuite) && sortie > 0) { F.cible = 0; F.pas = 1 / sortie; F.ensuite = fin; }
        else { F.ensuite = null; fin(); }
    }

    /* ── v1.2 · LE DÉCOR VIVANT (couches 5 à 8) ─────────────────────────────
     *  ① les saisons : pétales au printemps, papillons l'été et lucioles ses nuits,
     *     feuilles à l'automne, quelques flocons l'hiver — par beau temps ou ciel couvert,
     *     jamais sous la pluie ; ② la nuit claire : des étoiles filantes ; ③ le matin
     *     près de l'eau (cartesEau) : une vapeur basse ; ④ l'orage : des feuilles arrachées.
     *  Dehors seulement, jamais en combat (le décor de la carte reste dehors). */
    var _decor = {}, FD = {}, OPAC = {};
    Meteo._decor = _decor; Meteo._fonduDecor = FD;
    function jourClair() { var h = heure(); return h >= 6 && h < 20; }
    function recetteDecor(i, type) {
        var s = saison(), beau = type === 'clair' || type === 'nuageux', k = type === 'nuageux' ? 0.6 : 1;
        function p(n) { return String(Math.max(1, Math.round(n * k))); }
        if (i === C_SAISON) {
            if (!VIVANTES || !beau) return null;
            if (s === 1) return jourClair() ? 'weather : 5 : 0 : ' + p(25) + ' : 100 : 0 : Sakura_01A : 1' : null;
            if (s === 2) return jourClair() ? 'weather : 5 : 28 : ' + p(8) + ' : 100 : 0 : ButterFly_01A : 1'
                                            : 'weather : 5 : 5 : ' + p(30) + ' : 100 : 1 : Light_01B : 1 : 30';
            if (s === 3) return 'weather : 5 : 0 : ' + p(30) + ' : 100 : 0 : Leaf_02B : 1';
            if (s === 4) return 'weather : 5 : 9 : ' + p(25) + ' : 40 : 0 : Snow_01 : 1 : 35';
            return null;
        }
        if (i === C_NUIT) return ETOILES && type === 'clair' && nuit() ? 'weather : 6 : 25 : 3 : 100 : 1 : Star_01A : 1' : null;
        if (i === C_EAU) {
            var h = heure();
            return CARTES_EAU.indexOf($gameMap.mapId()) >= 0 && h >= 5 && h < 10 && type !== 'orage' && type !== 'tempete'
                ? 'weather : 7 : 23 : 15 : 100 : 1 : Cloud_03A : 1' : null;
        }
        if (i === C_VENT) return RAFALES && type === 'orage' ? 'weather : 8 : 1 : 30 : 150 : 0 : Leaf_01A : 1' : null;
        return null;
    }
    OPAC[C_EAU] = 150;
    Meteo.recetteDecor = recetteDecor;
    function decor(type, mode) {
        [C_SAISON, C_NUIT, C_EAU, C_VENT].forEach(function (i) {
            if (carteGarde(i)) return;
            var r = dehors() && visuelOk() && !enCombat() ? recetteDecor(i, type) : null, cle = r || '';
            var fd = FD[i] || (FD[i] = { k: 1, cible: 1, pas: 1, ensuite: null });
            if (cle === (_decor[i] || '') && mode !== 'entree') return;
            var avant = _decor[i];
            _decor[i] = cle;
            var poserI = function () { $gameSystem.clearWeatherEX(i, true); if (r) commande(r); };
            if (mode === 'entree' || !FONDU_SORTIE) { fd.ensuite = null; poserI(); fd.k = 1; fd.cible = 1; return; }
            var fin = function () { poserI(); if (r) { fd.k = 0; fd.cible = 1; fd.pas = 1 / Math.max(1, FONDU_ENTREE); } else { fd.k = 1; fd.cible = 1; } };
            if (avant) { fd.cible = 0; fd.pas = 1 / FONDU_SORTIE; fd.ensuite = fin; } else { fd.ensuite = null; fin(); }
        });
    }
    function avancerDecor() {
        Object.keys(FD).forEach(function (i) {
            var f = FD[i];
            if (f.k < f.cible) f.k = Math.min(f.cible, f.k + f.pas); else if (f.k > f.cible) f.k = Math.max(f.cible, f.k - f.pas);
            if (f.k === f.cible && f.ensuite) { var g = f.ensuite; f.ensuite = null; g(); }
        });
    }
    function finirDecor() { Object.keys(FD).forEach(function (i) { var f = FD[i]; if (f.ensuite) { var g = f.ensuite; f.ensuite = null; g(); } f.k = 1; f.cible = 1; }); }

    // les événements communs de saison (60-63, venus de la démo de MOG) posaient un décor fixe sur la couche 0 :
    // les saisons vivantes le remplacent. Ils ne tournent plus (rien n'est modifié dedans : saisonsVivantes = non les rend).
    if (ACTIF && VIVANTES) {
        var _ceActif = Game_CommonEvent.prototype.isActive;
        Game_CommonEvent.prototype.isActive = function () {
            if (EV_SAISONS.indexOf(this._commonEventId) >= 0) return false;
            return _ceActif.call(this);
        };
    }
    // ce que ces événements avaient laissé sur la couche 0 (une partie d'avant) : retiré, sauf si la carte le pose elle-même
    var _recettesSaisons = null;
    function decorDesSaisons() {
        if (_recettesSaisons) return _recettesSaisons;
        _recettesSaisons = [];
        EV_SAISONS.forEach(function (id) {
            var ce = $dataCommonEvents && $dataCommonEvents[id]; if (!ce) return;
            ce.list.forEach(function (c) {
                var m = c.code === 356 && /^weather\s*:\s*0\s*:\s*(\d+)\s*:[^:]*:[^:]*:[^:]*:\s*([^\s:]+)/i.exec(c.parameters[0]);
                if (m) _recettesSaisons.push({ mode: Number(m[1]), file: m[2] });
            });
        });
        return _recettesSaisons;
    }
    function nettoyerZero() {
        if (!VIVANTES || carteGarde(0)) return;
        var c = couche(0); if (!c || c.mode < 0) return;
        if (decorDesSaisons().some(function (r) { return r.mode === c.mode && r.file === c.fileName; })) $gameSystem.clearWeatherEX(0, true);
    }

    /* ── la logique de la couche 0 : rayons et papillons ──
     * On ne touche qu'aux rayons de soleil (SunLight) et aux papillons
     * (ButterFly) : la nuit et par mauvais temps, ils s'effacent ; on garde
     * leur réglage pour les remettre au retour du beau. */
    function coucheZero(type) {
        var c = couche(0); if (!c) return;
        var e = etat();
        var soleil = /^SunLight|^ButterFly/i.test(c.fileName || '') && c.mode >= 0;
        var cachee = !dehors() || nuit() || (TEMPS[type] && TEMPS[type].mauvais);
        // sous terre : jamais de rayons ni d'ombres de nuages
        var nuages = /^Cloud_01/i.test(c.fileName || '') && c.mode >= 0;
        if ((soleil || (nuages && !dehors())) && cachee) {
            e.zero = { mode: c.mode, power: c.power, z: c.z, blendMode: c.blendMode, fileName: c.fileName, speed: c.speed, scale: c.scale, frames: c.frames, frameSpeed: c.frameSpeed, carte: $gameMap.mapId() };
            $gameSystem.clearWeatherEX(0, true);
        } else if (!cachee && e.zero && e.zero.carte === $gameMap.mapId() && (c.mode < 0 || !c.fileName)) {
            var z = e.zero;
            commande('weather : 0 : ' + z.mode + ' : ' + z.power + ' : ' + z.speed + ' : ' + z.blendMode + ' : ' + z.fileName + ' : ' + z.z + ' : ' + z.scale + ' : ' + z.frames + ' : ' + z.frameSpeed);
            e.zero = null;
        }
    }

    /* ── l'option « Sons d'ambiance » (menu Options) ── */
    ConfigManager.ambiance = true;
    var _mk = ConfigManager.makeData;
    ConfigManager.makeData = function () { var c = _mk.call(this); c.ambiance = this.ambiance; return c; };
    var _ap = ConfigManager.applyData;
    ConfigManager.applyData = function (c) { _ap.call(this, c); this.ambiance = c.ambiance === undefined ? true : !!c.ambiance; };
    var _go = Window_Options.prototype.addGeneralOptions;
    Window_Options.prototype.addGeneralOptions = function () { _go.call(this); if (SONS) this.addCommand('Sons d\'ambiance', 'ambiance'); };
    function sonsOk() { return SONS && ConfigManager.ambiance !== false; }
    function visuelOk() { return !window.Embellie || !Embellie.actif || Embellie.actif(); }

    /* ── le son d'ambiance ── */
    function sonVoulu(type) {
        if (!sonsOk()) return null;
        var T = TEMPS[type], s = saison();
        if (T && T.son) return { name: T.son, volume: Math.round(T.vol * VOLUME / 100 * (dehors() ? 1 : 0.35)), pitch: dehors() ? 100 : 85, pan: 0 };
        // les nuits claires d'été et de printemps : les grillons
        if (dehors() && nuit() && (type === 'clair' || type === 'nuageux') && (s === 1 || s === 2)) return { name: 'Night', volume: Math.round(45 * VOLUME / 100), pitch: 100, pan: 0 };
        return null;
    }
    function ambiance(type) {
        var e = etat();
        var actuel = AudioManager._currentBgs;
        // une carte qui a son propre son d'ambiance le garde ; un son posé par
        // un événement aussi (ce n'est pas le nôtre)
        if ($dataMap && $dataMap.autoplayBgs && $dataMap.bgs && $dataMap.bgs.name) return;
        if (actuel && actuel.name && actuel.name !== e.son) return;
        var v = sonVoulu(type);
        if (!v) { if (e.son && actuel && actuel.name === e.son) AudioManager.fadeOutBgs(2); e.son = null; return; }
        if (actuel && actuel.name === v.name && actuel.volume === v.volume) return;
        AudioManager.playBgs(v);
        if (!actuel || actuel.name !== v.name) AudioManager.fadeInBgs(2);
        e.son = v.name;
    }
    // en combat : MV a coupé le son de la carte (il le rend après) ; la pluie s'entend, plus bas
    var _sonCombat = null;
    function ambianceCombat(type) {
        var actuel = AudioManager._currentBgs;
        if (actuel && actuel.name && actuel.name !== _sonCombat) return;      // le son d'un événement de troupe
        var T = TEMPS[type], v = null;
        if (sonsOk() && T && T.son && voitLeCiel()) v = { name: T.son, volume: Math.round(T.vol * VOLUME / 100 * 0.7), pitch: 100, pan: 0 };
        if (!v) { if (_sonCombat && actuel && actuel.name === _sonCombat) AudioManager.fadeOutBgs(1); _sonCombat = null; return; }
        if (actuel && actuel.name === v.name) return;
        AudioManager.playBgs(v); AudioManager.fadeInBgs(1);
        _sonCombat = v.name;
    }

    /* ── appliquer le temps sur la carte : seulement quand quelque chose change ── */
    var _dernier = '';
    function appliquer(mode, duree) {
        if (!ACTIF || !$gameMap || !$gameMap.mapId() || !$gameSystem._weatherEX_Data) return;
        if ($dataMap && /<Disable Time System>|<Atelier>/i.test($dataMap.note || '')) return;
        var type = typeDuJour();
        var cle = [type, dehors(), nuit(), $gameMap.mapId(), saison(), sonsOk(), visuelOk(), forceK(), heure()].join('|');
        if (cle === _dernier && !mode) return;
        var change = cle.split('|')[0] !== _dernier.split('|')[0];
        _dernier = cle;
        // couches 1 et 2 : la météo vivante, dehors seulement
        changer(type, forceK(), dehors() && visuelOk(), mode, duree);
        // couches 5 à 8 : le décor vivant ; la couche 0 sans le décor fixe des anciennes saisons
        if (mode === 'entree') nettoyerZero();
        decor(type, mode === 'entree' ? 'entree' : null);
        coucheZero(type);
        ambiance(type);
        // la teinte suit le temps (Embellie ou MOG la recalcule)
        if ($gameSystem.allow_tint_screen && $gameSystem.allow_tint_screen() && $gameSystem.set_tint_phase) {
            $gameScreen.startTint($gameSystem.set_tint_phase(), mode === 'entree' ? 1 : change ? 120 : 1);
        }
    }
    Meteo.appliquer = function () { appliquer('force'); };

    /* ── en combat ── */
    // MOG ne dessine en combat que si « Battle Weather » est allumé (ou « battle_weather : true »)
    function mogEnCombat() { return !!($gameSystem && $gameSystem._weatherEXScnBat); }
    Meteo.dessineEnCombat = function () { return ACTIF && mogEnCombat(); };
    function appliquerCombat(mode) {
        if (!ACTIF || !$gameSystem._weatherEX_Data) return;
        var type = Meteo.type();
        if (mogEnCombat()) changer(type, ciel ? 1 : forceK(), voitLeCiel() && visuelOk(), mode);
        ambianceCombat(type);
        if (_annonceFaite) annoncerCiel();
    }
    var _annonceFaite = false;
    // Aël (CielDAel) ou un événement de troupe appelle un ciel : « rain », « storm », « snow », « none »
    Meteo.appelerCiel = function (mv, tours, qui) {
        var t = DE_MV[String(mv || '').trim().toLowerCase()];
        if (!t || !ACTIF) return false;
        var n = Number(tours);
        ciel = { type: t, fin: isFinite(n) && n > 0 ? $gameTroop.turnCount() + Math.max(1, n) - 1 : Infinity, qui: qui || null };
        appliquerCombat();
        return true;
    };
    function cielFini() {
        if (!ciel) return;
        var qui = ciel.qui;
        ciel = null;
        appliquerCombat();
        if (!qui || !qui.isAlive || !qui.isAlive()) qui = $gameParty.aliveMembers()[0];
        if (qui && window.CombatTactique && CombatTactique.annoncer) CombatTactique.annoncer(qui, '☁ Le ciel se referme', '#9fc4ff');
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w && w.push) w.push('addText', '\\C[14]Le ciel se referme.\\C[0]');
    }
    var _setup = BattleManager.setup;
    BattleManager.setup = function () { ciel = null; _sonCombat = null; _annonceFaite = false; _dernierePhrase = ''; _setup.apply(this, arguments); };
    // un Appel dure les tours qu'il dit : compté en fin de tour, le tour où il est posé compris
    var _endTurn = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        _endTurn.apply(this, arguments);
        if (ciel && $gameTroop.turnCount() >= ciel.fin) cielFini();
    };

    // la teinte : celle de l'heure (MOG / Embellie), assombrie par le temps
    if (ACTIF && Game_System.prototype.set_tint_phase) {
        var _tint = Game_System.prototype.set_tint_phase;
        Game_System.prototype.set_tint_phase = function () {
            var t = _tint.call(this);
            var T = TEMPS[Meteo.type()];
            if (!T || !T.teinte || !dehors()) return t;
            var r = [t[0] + T.teinte[0], t[1] + T.teinte[1], t[2] + T.teinte[2], Math.min(255, t[3] + T.teinte[3])];
            if (!Graphics.isWebGL()) r[3] = t[3];      // le gris coûte cher en mode Canvas (voir Embellie)
            return r;
        };
    }

    // ① une seule météo : celle de RPG Maker, c'est la nôtre. Les habitants, la pêche, le ciel d'Aël
    //   la lisent par weatherType() ; ce qu'un vieil Appel ou un événement avait posé chez MV ne compte plus.
    if (ACTIF) {
        Game_Screen.prototype.weatherType = function () {
            var T = TEMPS[Meteo.type()];
            return T && T.mv && voitLeCiel() ? T.mv : 'none';
        };
        // la pluie de RPG Maker n'est plus dessinée sur la carte (MOG la dessine)
        var _upW = Spriteset_Map.prototype.updateWeather;
        Spriteset_Map.prototype.updateWeather = function () {
            _upW.call(this);
            if (this._weather) { this._weather.type = 'none'; this._weather.power = 0; }
        };
        // ④ « Changer la météo » (commande 236) : la même chose que METEO
        Game_Interpreter.prototype.command236 = function () {
            var p = this._params, mv = String(p[0] || 'none');
            var t = DE_MV[mv], duree = Math.max(0, Number(p[2]) || 0);
            if (enCombat()) {
                // dans un combat : le ciel du combat, jusqu'à sa fin (« Aucune » rend le temps du jour)
                if (mv === 'none') { if (ciel) { ciel = null; appliquerCombat(); } }
                else Meteo.appelerCiel(mv, Infinity, null);
                return true;
            }
            var e = etat();
            oublierMV();
            if (mv === 'none' || !t) { e.force = null; e.forceK = 1; }
            else { e.force = t; e.forceK = Math.max(0.4, Math.min(1.6, (Number(p[1]) || 5) / 5)); }
            appliquer('force', duree);
            if (p[3] && duree > 0) this.wait(duree);
            return true;
        };
    }

    /* ── l'orage : éclair, puis tonnerre ── */
    var _prochainEclair = 0, _tonnerre = 0;
    function orage() {
        if (!ECLAIRS || !Meteo.est('orage')) return;
        var f = Graphics.frameCount;
        if (!_prochainEclair) _prochainEclair = f + 300 + Math.randomInt(600);
        if (f >= _prochainEclair) {
            _prochainEclair = f + 360 + Math.randomInt(780);    // 6 à 19 s
            if (voitLeCiel()) $gameScreen.startFlash([255, 255, 255, 110 + Math.randomInt(70)], 6 + Math.randomInt(6));
            _tonnerre = f + 20 + Math.randomInt(70);            // la distance : 0,3 à 1,5 s
        }
        if (_tonnerre && f >= _tonnerre) {
            _tonnerre = 0;
            if (sonsOk()) AudioManager.playSe({ name: 'Thunder' + (1 + Math.randomInt(5)), volume: Math.round((voitLeCiel() ? 75 : 35) * VOLUME / 60), pitch: 85 + Math.randomInt(25), pan: Math.randomInt(60) - 30 });
        }
    }

    /* ── la transparence des couches (le brouillard de MOG est opaque) et le fondu ── */
    function opacites(ss) {
        if (!ss || !ss._weatherEXSprites) return;
        var T = TEMPS[_typeDessine] || TEMPS.clair, o = T.opacite || {};
        [1, 2].forEach(function (i) { var sp = ss._weatherEXSprites[i]; if (sp) sp.opacity = Math.round((o[i] !== undefined ? o[i] : 255) * F.k); });
        [C_SAISON, C_NUIT, C_EAU, C_VENT].forEach(function (i) { var sp = ss._weatherEXSprites[i], f = FD[i]; if (sp && f) sp.opacity = Math.round((OPAC[i] || 255) * f.k); });
        // ② en combat, le décor de la carte reste dehors
        if (ss instanceof Spriteset_Battle && !DECOR) {
            ss._weatherEXSprites.forEach(function (sp, i) { if (sp && i !== 1 && i !== 2) sp.visible = false; });
        }
    }
    Meteo._opacites = opacites;

    // MOG, en combat, recrée TOUTES les couches à chaque changement (canCreateWeatherEX dit oui en
    // combat) : la couche 0 se dessinait deux fois dès que le ciel changeait. Une couche déjà là reste.
    var _canCreate = Spriteset_Base.prototype.canCreateWeatherEX;
    Spriteset_Base.prototype.canCreateWeatherEX = function (i) {
        var d = $gameSystem._weatherEX_Data[i];
        if ($gameParty.inBattle() && this._weatherEXSprites[i] && d && !d.needRefresh) return false;
        return _canCreate.call(this, i);
    };

    /* ── v1.2 · LE TEMPS À L'HEURE : son signe dans l'horloge de MOG (MOG_TimeSystem_Hud) ── */
    var NOMS = { clair: '☀ Beau', nuageux: '☁ Couvert', pluie: '🌧 Pluie', orage: '⛈ Orage', neige: '❄ Neige', tempete: '🌨 Tempête', brouillard: '🌫 Brume' };
    Meteo.NOMS = NOMS;
    if (ACTIF && ICONE && typeof SpriteTimeEngine === 'function') {
        var _cs = SpriteTimeEngine.prototype.create_sprites;
        SpriteTimeEngine.prototype.create_sprites = function () {
            _cs.call(this);
            if (window.UnSeulHud && UnSeulHud.actif) return;          // le temps est écrit par UnSeulHud, avec l'or et les âmes
            this._meteoSigne = new Sprite(new Bitmap(150, 28));
            this._meteoSigne.x = this._pos_x + ICONE_XY[0];
            this._meteoSigne.y = this._pos_y + ICONE_XY[1];
            this._meteoSigne.bitmap.fontSize = 18;
            this._meteoSigneTexte = null;
            this.addChild(this._meteoSigne);
        };
        var _su = SpriteTimeEngine.prototype.update;
        SpriteTimeEngine.prototype.update = function () {
            _su.call(this);
            if (!this._meteoSigne) return;
            var t = NOMS[Meteo.type()] || '';
            if (t === this._meteoSigneTexte) return;
            this._meteoSigneTexte = t;
            this._meteoSigne.bitmap.clear();
            this._meteoSigne.bitmap.drawText(t, 0, 0, 150, 28, 'center');
        };
    }

    /* ── v1.2 · LE TEMPS JOUE EN COMBAT (JOKO, 2026-12-01 : « oui ») ─────────
     *  Sous le ciel du combat (le temps du jour dehors, ou le ciel qu'Aël appelle),
     *  certains éléments frappent plus ou moins fort — pour tous, héros et ennemis.
     *  Réglage « tableCombat » : « temps: élément ×n, … | … » (éléments de System.json). */
    function lireTable(txt) {
        var t = {};
        String(txt).split('|').forEach(function (bloc) {
            var m = /^\s*(\w+)\s*:(.*)$/.exec(bloc); if (!m) return;
            t[m[1].trim()] = {};
            m[2].split(',').forEach(function (x) { var q = /(\d+)\s*[×x*]\s*([\d.]+)/.exec(x); if (q) t[m[1].trim()][Number(q[1])] = Number(q[2]); });
        });
        return t;
    }
    var TABLE = lireTable(P.tableCombat || 'pluie: 9 ×1.2, 12 ×1.2, 8 ×0.8 | orage: 12 ×1.3, 9 ×1.1, 10 ×1.1, 8 ×0.8 | neige: 13 ×1.2, 8 ×0.9 | tempete: 13 ×1.3, 10 ×1.1, 8 ×0.85 | brouillard: 15 ×1.15, 14 ×0.9');
    Meteo.TABLE = TABLE;
    // ce que le ciel du combat fait à une liste d'éléments (le plus fort bonus et le plus fort malus, pas leur produit)
    Meteo.facteur = function (elements) {
        if (!ACTIF || !AU_COMBAT || !enCombat() || !voitLeCiel()) return 1;
        var t = TABLE[Meteo.type()]; if (!t) return 1;
        var haut = 1, bas = 1;
        (elements || []).forEach(function (e) { var f = t[e]; if (f > haut) haut = f; if (f && f < bas) bas = f; });
        return haut * bas;
    };
    var _taux = Game_Action.prototype.calcElementRate;
    Game_Action.prototype.calcElementRate = function (target) {
        var r = _taux.call(this, target);
        if (!AU_COMBAT || !enCombat()) return r;
        var els = this.getItemElements ? this.getItemElements() : [this.item().damage.elementId];
        return r * Meteo.facteur(els);
    };
    // dire au joueur ce que le ciel change (au début du combat, et quand il change)
    function nomElement(id) { return ($dataSystem.elements[id] || '').trim().toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }); }
    Meteo.phraseCombat = function () {
        var t = TABLE[Meteo.type()]; if (!t || !voitLeCiel()) return '';
        var plus = [], moins = [];
        Object.keys(t).forEach(function (id) { var f = t[id], n = nomElement(Number(id)) + ' ' + (f > 1 ? '+' : '−') + Math.round(Math.abs(f - 1) * 100) + ' %'; (f > 1 ? plus : moins).push(n); });
        return (NOMS[Meteo.type()] || '') + ' · ' + plus.concat(moins).join(' · ');
    };
    var _dernierePhrase = '';
    function annoncerCiel() {
        if (!AU_COMBAT) return;
        var ph = Meteo.phraseCombat();
        if (!ph || ph === _dernierePhrase) { _dernierePhrase = ph; return; }
        _dernierePhrase = ph;
        // le bandeau de ScenesDeBoss (grand, lisible, à la suite des autres) ; sinon, au-dessus du héros de tête
        var morceaux = ph.split(' · ');
        if (window.MecaBoss && MecaBoss.banniere) MecaBoss.banniere(morceaux[0], morceaux.slice(1).join(' · '), '#9fc4ff');
        else { var qui = $gameParty.aliveMembers()[0]; if (qui && window.CombatTactique && CombatTactique.annoncer) CombatTactique.annoncer(qui, ph, '#9fc4ff'); }
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w && w.push) w.push('addText', '\\C[14]' + ph + '\\C[0]');
    }
    Meteo._annoncerCiel = annoncerCiel;

    /* ── v1.3 · LE RIDEAU DE PLUIE : la pluie de JOKO (img/pictures/pluie1.png, pluie2.png) ─────
     *  JOKO, 2026-12-01, sur le comparatif des pluies : « pluie 1 et 2 ». Deux images plein écran de
     *  gouttes en « / » : deux calques qui glissent vers le bas et la gauche, chacun à sa vitesse (la
     *  profondeur), accrochés à la carte quand la caméra bouge. La pluie fine n'en garde qu'un, moins
     *  opaque ; l'orage tombe plus vite (avec sa brume de MOG). Les fondus, l'option « Effets visuels »,
     *  le combat : comme la pluie de MOG qu'il remplace. Réglage « pluieImages » vide : les gouttes de MOG. */
    var PENTE = 0.3;                 // mesuré dans les images : 0,3 pixel vers la gauche par pixel de chute
    function creerRideau(ss, parent) {
        if (!ACTIF || !RIDEAU || !parent) return;
        ss._rideau = IMAGES_PLUIE.slice(0, 2).map(function (n, i) {
            var t = new TilingSprite(ImageManager.loadPicture(n));
            t.move(0, 0, Graphics.boxWidth, Graphics.boxHeight);
            t.opacity = 0; t.visible = false;
            t._vit = i === 0 ? 1 : 0.72;                            // le second calque, plus loin, plus lent
            t._chute = Math.randomInt(Graphics.boxHeight);
            parent.addChild(t);
            return t;
        });
    }
    Meteo.rideau = function () {
        var ss = SceneManager._scene && SceneManager._scene._spriteset;
        return ss && ss._rideau ? ss._rideau.map(function (t) { return { image: t.bitmap && t.bitmap._url, opacite: t.visible ? t.opacity : 0, x: t.origin.x, y: t.origin.y }; }) : null;
    };
    function majRideau(ss) {
        if (!ss || !ss._rideau) return;
        var T = TEMPS[_typeDessine] || TEMPS.clair, on = !!T.rideau;
        var fine = _kDessine < 0.75, v = VITESSE_PLUIE * (T.rideau || 1) * Math.max(1, _kDessine);
        var camX = enCombat() ? 0 : $gameMap.displayX() * $gameMap.tileWidth(), camY = enCombat() ? 0 : $gameMap.displayY() * $gameMap.tileHeight();
        ss._rideau.forEach(function (t, i) {
            var op = on ? Math.round(255 * F.k * Math.min(1, _kDessine + (fine ? 0.25 : 0)) * (fine && i === 1 ? 0 : 1)) : 0;
            t.opacity = op; t.visible = op > 0;
            if (!t.visible) return;
            t._chute += v * t._vit;
            t.origin.x = camX + t._chute * PENTE;              // le contenu glisse vers la gauche…
            t.origin.y = camY - t._chute;                      // … et vers le bas
        });
    }
    var _slLower = Spriteset_Map.prototype.createLowerLayer;
    Spriteset_Map.prototype.createLowerLayer = function () {
        _slLower.call(this);
        creerRideau(this, this._baseSprite);          // au-dessus des personnages, sous les images et la teinte d'écran
    };
    var _sbLower = Spriteset_Battle.prototype.createLowerLayer;
    Spriteset_Battle.prototype.createLowerLayer = function () {
        _sbLower.call(this);
        if (mogEnCombat()) creerRideau(this, this._battleField || this._baseSprite);
    };

    /* ── branchement ── */
    var _start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _start.call(this);
        _dernier = '';
        // laisser une image aux notes de carte et aux événements de saison
        this._meteoAttente = 2;
    };
    var _upd = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _upd.call(this);
        if (!ACTIF) return;
        if (this._meteoAttente > 0) { if (--this._meteoAttente === 0) appliquer('entree'); return; }
        if (Graphics.frameCount % 30 === 0) appliquer();
        avancerFondu();
        avancerDecor();
        orage();
        opacites(this._spriteset);
        majRideau(this._spriteset);
    };
    var _term = Scene_Map.prototype.terminate;
    Scene_Map.prototype.terminate = function () { if (ACTIF) { finirFondu(); finirDecor(); } _term.call(this); };

    var _bStart = Scene_Battle.prototype.start;
    Scene_Battle.prototype.start = function () {
        _bStart.call(this);
        if (!ACTIF) return;
        finirFondu();
        appliquerCombat();
        this._meteoAnnonce = 20;
    };
    var _bUpd = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _bUpd.call(this);
        if (!ACTIF) return;
        if (this._meteoAnnonce > 0 && --this._meteoAnnonce === 0) { _annonceFaite = true; annoncerCiel(); }
        avancerFondu();
        orage();
        opacites(this._spriteset);
        majRideau(this._spriteset);
    };
    // après le combat : le temps du jour reprend, avant que la carte ne se dessine
    var _bTerm = Scene_Battle.prototype.terminate;
    Scene_Battle.prototype.terminate = function () {
        _bTerm.call(this);
        if (!ACTIF) return;
        ciel = null; _sonCombat = null;
        F.ensuite = null; F.k = 1; F.cible = 1;
        if ($gameSystem._weatherEX_Data && $gameMap && $gameMap.mapId()) {
            var type = typeDuJour();
            changer(type, forceK(), dehors() && visuelOk(), 'entree');
        }
    };

    // une partie d'avant la v1.1 : « Battle Weather » de MOG est lu à la création de la partie seulement
    // et le ciel que l'ancien CielDAel laissait chez MV après un combat (sa pluie ne s'arrêtait jamais) : retiré une fois
    function poserCombat() {
        if (!$gameSystem || $gameSystem._meteoCombatPose) return;
        $gameSystem._meteoCombatPose = true;
        if (MOG_COMBAT) $gameSystem._weatherEXScnBat = true;
        if (ACTIF && $gameScreen && $gameScreen._weatherType && $gameScreen._weatherType !== 'none') $gameScreen.changeWeather('none', 0, 0);
    }
    var _snew = DataManager.setupNewGame;
    DataManager.setupNewGame = function () { _snew.call(this); poserCombat(); };
    var _ext = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function (c) { _ext.call(this, c); poserCombat(); };

    var _cmd = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _cmd.call(this, command, args);
        if (String(command).toUpperCase() !== 'METEO') return;
        var t = String(args[0] || '').toLowerCase().replace('ê', 'e');
        // dans un combat : le ciel du combat, jusqu'à sa fin (le temps du jour n'est pas touché)
        if (enCombat()) {
            if (TEMPS[t]) ciel = { type: t, fin: Infinity, qui: null };
            else if (t === 'auto') ciel = null;
            appliquerCombat();
            return;
        }
        var e = etat();
        if (t === 'auto' || TEMPS[t]) oublierMV();
        if (t === 'auto') { e.force = null; e.forceK = 1; }
        else if (TEMPS[t]) { e.force = t; e.forceK = 1; }
        appliquer('force');
    };
})();
