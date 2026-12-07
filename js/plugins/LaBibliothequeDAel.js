//=============================================================================
// LaBibliothequeDAel.js — v3.0
// Aël : le livre (court et juste), la Parole lue, et le Miracle par l'histoire.
//=============================================================================
/*:
 * @plugindesc v3.0 ■ Aël : chaque petite Parole écrit un MOT dans son livre ;
 * livre plein, son ultime est LUE — tout de suite, sans son prix, et porte ses mots (pour eux, ou pour elle).
 * Le Miracle n'arrive que par l'histoire (un interrupteur).
 * @author pour JOKO
 *
 * @param acteur
 * @text Aël (acteur)
 * @type actor
 * @default 4
 *
 * @param === LE LIVRE ===
 * @default
 *
 * @param pages
 * @text Pages du livre
 * @type number
 * @min 1
 * @default 3
 * @desc Livre plein à tant de pages : sa prochaine ultime est lue.
 *
 * @param seuilPM
 * @text Une petite Parole coûte au plus (PM)
 * @type number
 * @default 20
 * @desc Une compétence de 1 à tant de PM écrit une page (et lit l'ennemi, après le Miracle). Plus chère : elle n'écrit rien, et efface la lecture.
 *
 * @param typeUltime
 * @text Branche des ultimes
 * @type number
 * @default 3
 * @desc Le type de compétence dont la prochaine est lue quand le livre est plein (3 = « ult »).
 *
 * @param sansIncantation
 * @text Lue, elle part tout de suite
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 * @desc La Parole lue n'incante pas (CielDAel lui donne une charge de 0, comme sous le bon ciel).
 *
 * @param sansPrix
 * @text Lue, elle part sans son prix
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 * @desc Ni PV, ni les états qu'elle se pose elle-même après (voir « États du prix »).
 *
 * @param etatsPrix
 * @text États du prix
 * @default 193,218
 * @desc Ceux que la Parole lue ne lui pose pas : 193 Doute Paralysant (Éclat de Conviction), 218 Surcharge (CielDAel).
 *
 * @param === LE MIRACLE ===
 * @default
 *
 * @param interrupteurMiracle
 * @text Interrupteur du Miracle
 * @type switch
 * @default 27
 * @desc Allumé par l'événement de l'histoire. Éteint : ni Lecture, ni Miracle, branche « miracle » cachée. 0 = toujours là.
 *
 * @param typeMiracle
 * @text Branche « miracle »
 * @type number
 * @default 20
 * @desc Cachée tant que l'interrupteur est éteint (rien n'est désappris).
 *
 * @param gainLecture
 * @text Lecture gagnée par petite Parole (%)
 * @type number
 * @default 25
 * @desc « C'est lent » : 25 % = quatre petites Paroles pour un Miracle.
 *
 * @param flechesIds
 * @text Pages du Miracle (élément:compétence)
 * @default 29:1268,14:1269,3:1270,9:1271,12:1272
 * @desc Le Crépuscule d'abord : en cas d'égalité, c'est lui qu'elle trouve.
 *
 * @param === LE CONTRAT ET LES PORTES ===
 * @default
 *
 * @param etatContrat
 * @text État — Sous Contrat (l'allié)
 * @type state
 * @default 237
 *
 * @param etatContratForce
 * @text État — Lié de force (l'ennemi)
 * @type state
 * @default 238
 *
 * @param rangsImmunises
 * @text Rangs que la Porte ne ferme pas
 * @default S
 *
 * @param === CE QUI SE VOIT ET S'ENTEND ===
 * @default
 *
 * @param menuLue
 * @text Le menu le dit
 * @type boolean
 * @default true
 * @desc Livre plein : « 📖 Ultimes · lue » en or, « 📖 » devant chaque ultime, l'aide l'allume, la ligne du livre au-dessus de la liste.
 *
 * @param sonPage
 * @text Son d'une page
 * @type file
 * @dir audio/se
 * @default Book1
 * @desc Une page écrite. Vide : muet.
 *
 * @param sonPlein
 * @text Son du livre plein
 * @type file
 * @dir audio/se
 * @default Bell3
 * @desc La dernière page : le livre est plein. Vide : muet.
 *
 * @param sonLue
 * @text Son de la Parole lue
 * @type file
 * @dir audio/se
 * @default Saint3
 * @desc Son ultime est lue. Vide : muet.
 *
 * @param animationLue
 * @text Animation de la Parole lue
 * @type animation
 * @default 97
 * @desc Sur Aël quand elle lit son ultime (97 « Lumière Un 2 »). 0 : aucune.
 *
 * @param === CE QUI SE VOIT ===
 * @default
 *
 * @param cielDansLaLigne
 * @text Le ciel dans sa ligne
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 * @desc « 📖 ■■□ · ⛈ Orage 3 t. » : le ciel qui compte pour ses Paroles longues, et les tours de son Appel. Seulement si elle en connaît une.
 *
 * @param signesAel
 * @text Les signes dans sa liste
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 * @desc Un signe au plus par ligne, en combat : « ☁ tout de suite » / « 🌀 2 t. », « ✦ → Vapeur », « ✦ Double · Feu », « 📖 dernière page ». L'aide le dit en clair.
 *
 * @param === LE LIVRE QU'ELLE COMPOSE (v3.0) ===
 * @default
 *
 * @param motsDuLivre
 * @text Les mots du livre
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 * @desc Chaque page reçoit un mot (son élément, Soigne, Garde, Ordonne, le ciel, Mana) ; l'ultime lue les porte. Non : le livre d'avant.
 *
 * @param soinParMot
 * @text « Soigne » : PV de l'équipe par mot (%)
 * @type number
 * @default 10
 *
 * @param gardeParMot
 * @text « Garde » : coups encaissés à moitié par mot
 * @type number
 * @default 1
 *
 * @param manaParMot
 * @text « Mana » : force de l'ultime par mot (%)
 * @type number
 * @default 10
 *
 * @param accord
 * @text L'accord (3 fois le même mot) : effet ×
 * @type number
 * @decimals 1
 * @default 2
 *
 * @param accordElement
 * @text L'accord d'un élément : force ×
 * @type number
 * @decimals 2
 * @default 1.3
 *
 * @param pourElleParMot
 * @text « Pour elle » : force par mot (%)
 * @type number
 * @default 15
 *
 * @param pourElleAccord
 * @text « Pour elle » sur un accord : force (%)
 * @type number
 * @default 50
 *
 * @param lectureParDefaut
 * @text Sans choix (combat auto)
 * @type select
 * @option pour eux
 * @value eux
 * @option pour elle
 * @value elle
 * @default eux
 *
 * @param miracleGarde
 * @text Avec le Miracle, la composition est gardée
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 * @desc L'interrupteur du Miracle allumé : l'ultime lue reste dans sa liste jusqu'à la fin du combat, au prix de la Parole.
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  AËL — LE LIVRE                                                       JOKO
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, le 2026-10-19 : « le livre qui se remplit quand elle dit court et
 *  juste, l'ultime le plus rapide, le Miracle seulement par l'histoire,
 *  Contrats et Portes sortis de sa boucle ».
 *
 *  Son profil : « en ultime, elle est la meilleure — et la plus rapide à le
 *  sortir. » Le canon de la Parole : « dire court et juste bat presque
 *  toujours dire long et tremblant », et les Paroles écrites « agissent sans
 *  être récitées ».
 *
 *  A · LE LIVRE
 *     Chaque compétence qu'elle lance pour 1 à 20 PM écrit une page — sur un
 *     ennemi, un allié ou elle-même. L'Attaque, la Garde, ce qui est gratuit
 *     n'écrivent rien ; une Parole plus chère n'écrit rien non plus, sans
 *     rien effacer. C'est le PRIX de la Parole qui compte, pas qui le paie :
 *     le Contrat ne remplit pas le livre. Vide au début et à la fin du combat.
 *
 *  B · LA PAROLE LUE
 *     Livre plein (3 pages) : sa prochaine compétence de la branche « ult »
 *     est lue. Elle part tout de suite (pas d'incantation), sans PV et sans
 *     les états du prix (Doute Paralysant, Surcharge). Même puissance, même
 *     coût en PM, même recharge. Le livre se vide. Sans livre plein, ses
 *     ultimes marchent comme avant.
 *
 *  C · LE MIRACLE — SEULEMENT PAR L'HISTOIRE
 *     Tant que l'interrupteur 27 est éteint : ni Lecture, ni Miracle, et la
 *     branche « miracle » est cachée. Allumé par l'événement de JOKO : chaque
 *     petite Parole lit l'ennemi visé (+25 %) ; une Parole de plus de 20 PM
 *     efface la lecture (« elle perd le fil ») ; à 100 %, une page s'écrit
 *     d'elle-même — la technique de l'élément qui le blesse le plus,
 *     apprise pour toujours et lancée aussitôt, gratuitement.
 *
 *  D · LE CONTRAT ET LES PORTES — gardés, hors de la boucle
 *     Ils font ce qu'ils faisaient. Une Porte à 20 PM ou moins écrit une page
 *     comme n'importe quelle petite Parole. Le Contrat paie toujours ses PM.
 *     le Voile (précision −40 % à tous) · l'Oubli (ATQ/MAG −40 %) · le Gouffre
 *     (perce la moitié de la DÉF.M) · les Pieux de Cristal (ignorent toute
 *     défense, 30 % de cristalliser) · la Fermeture (retire un ennemi trois
 *     tours — pas un rang S, pas un boss à mécaniques, pas le dernier debout)
 *     · l'Allègement (un allié : AGI ×1,5, esquive +20 %).
 *
 *  E · CE QUI SE VOIT ET S'ENTEND (v2.1 — JOKO, 2026-12-04, sur A1 : « Dans
 *     le menu » et « Sobre ») — avant, la ligne « 📖 ■■□ » s'effaçait dès que
 *     la liste des capacités s'ouvrait : au moment de choisir l'ultime, on ne
 *     voyait pas que le livre était plein. Maintenant, livre plein :
 *       · la commande « 📖 Ultimes · lue », en or ;
 *       · dans la liste, « 📖 » devant chaque ultime (son nom garde la couleur de
 *         son élément, ManaVisuals), et la ligne de l'aide qui dit la lecture
 *         s'allume : « 📖 Livre plein — lue : part tout de suite, sans son prix. » ;
 *       · la ligne du livre monte au-dessus de la liste tant qu'elle est ouverte.
 *     Une page écrite : Book1 ; la dernière : Bell3 ; l'ultime lue : Saint3 et
 *     « Lumière Un 2 » sur elle. Tout est réglable, vide = muet.
 *
 *  F · CE QUE SA LISTE DIT (v2.2 — JOKO, 2026-12-07, sur les pistes d'Aël :
 *     « Les signes dans sa liste » et « Le ciel dans sa ligne »). Rien ne change
 *     au combat : on montre, et seulement ce qui change un choix.
 *       · sa ligne : « 📖 ■■□ · ⛈ Orage 3 t. » — le ciel que ses Paroles
 *         longues lisent, et les tours qu'il reste à son Appel (sans chiffre :
 *         le temps du jour). Seulement si elle connaît une Parole à <Ciel:> ou
 *         à <Appel:> ; ciel clair, rien ;
 *       · sa liste, un signe au plus par ligne, le plus important d'abord :
 *         une Parole longue à <Ciel:> « ☁ tout de suite » (le ciel est le bon)
 *         ou « 🌀 2 t. » (pas livre plein : là, « 📖 » devant le nom le dit) ;
 *         une Fusion qui fondrait la phrase en suspens « ✦ → Crépuscule » ;
 *         une Double « ✦ Double · Feu » ; la petite Parole qui remplirait le
 *         livre « 📖 dernière page » ;
 *       · l'aide le dit en clair, avec les chiffres (×1,5, « pour elle »
 *         ×1,2 et la phrase qui reste, les pages « 1/3 → 2/3 », l'Appel
 *         qu'elle connaît pour le bon ciel).
 *     `BibliothequeAel.signes(a, compétence)`, `BibliothequeAel.ligne()`.
 *
 *  G · LE LIVRE QU'ELLE COMPOSE (v3.0 — JOKO, 2026-12-07, sur A-A « le livre
 *     qu'elle compose » : « trouve mieux, plus développé », puis « Oui tout »).
 *     Chaque page reçoit un MOT, lu dans la Parole qui l'écrit :
 *       · son élément (Feu … Ombre) ;
 *       · un Appel : l'élément du ciel qu'elle appelle (pluie Eau, orage
 *         Foudre, neige Glace) ;
 *       · Ordonne : un ordre à l'ennemi (<Pars>, <Viens>, <Reste>, <Appat>,
 *         <Nomme>, <Sceau>, ou sur l'ennemi sans dégâts) ;
 *       · Soigne : un soin (PV ou PM) ;
 *       · Garde : sur un allié ou elle, sans dégâts ;
 *       · Mana : le reste (le mana nu).
 *     Sa ligne : « 📖 Vent · Soigne · _ ». Livre plein, au moment de choisir
 *     l'ultime : POUR EUX ou POUR ELLE.
 *       POUR EUX — l'ultime porte ses mots :
 *         · un élément : elle frappe aussi avec lui ; deux qui réagissent
 *           (entre eux ou avec l'ultime) : la réaction éclate sur chaque cible ;
 *         · Soigne : l'équipe reprend 10 % de ses PV par mot ;
 *         · Garde : chaque allié encaisse son prochain coup à moitié (par mot) ;
 *         · Ordonne : les ennemis touchés jouent en dernier au tour suivant
 *           (deux : deux tours) ; trois, ils perdent leur prochaine action
 *           (un boss joue en dernier) ;
 *         · Mana : +10 % de force par mot ;
 *         · l'ACCORD (trois fois le même mot) : l'effet ×2 (un élément : ×1,3).
 *       POUR ELLE — ses mots partent dans le coup : +15 % par mot (accord : +50 %),
 *         ses éléments aussi, et elle GARDE un mot (le plus écrit) : son livre
 *         suivant commence avec une page.
 *     Avec le MIRACLE (l'interrupteur 27) : l'ultime lue reste dans sa liste,
 *     « 📖 Vent · Soigne · Garde », jusqu'à la fin du combat — au prix de la
 *     Parole, avec ses mots ; une nouvelle lecture la remplace.
 *
 *  À charger APRÈS CielDAel (la Parole lue passe avant son incantation).
 * ═══════════════════════════════════════════════════════════════════════════
 */
(function () {
    'use strict';
    var P = PluginManager.parameters('LaBibliothequeDAel');
    var AEL = parseInt(P['acteur'] || 4, 10);
    var PAGES = Math.max(1, parseInt(P['pages'] || 3, 10));
    var SEUIL_PM = parseInt(P['seuilPM'] || 20, 10);
    var TYPE_ULT = parseInt(P['typeUltime'] || 3, 10);
    var SANS_INCANTATION = String(P['sansIncantation'] || 'true') !== 'false';
    var SANS_PRIX = String(P['sansPrix'] || 'true') !== 'false';
    var ETATS_PRIX = String(P['etatsPrix'] || '193,218').split(',')
        .map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x > 0; });
    var INTER_MIRACLE = parseInt(P['interrupteurMiracle'] || 0, 10);
    var TYPE_MIRACLE = parseInt(P['typeMiracle'] || 20, 10);
    var GAIN = parseFloat(P['gainLecture'] || 25) / 100;
    var FLECHES = String(P['flechesIds'] || '29:1268,14:1269,3:1270,9:1271,12:1272').split(',')
        .map(function (x) { var t = x.split(':'); return { el: parseInt(t[0], 10), id: parseInt(t[1], 10) }; })
        .filter(function (x) { return x.el > 0 && x.id > 0; });
    var ETAT_CONTRAT = parseInt(P['etatContrat'] || 237, 10);
    var ETAT_FORCE = parseInt(P['etatContratForce'] || 238, 10);
    var MENU_LUE = String(P['menuLue'] || 'true') !== 'false';
    var SON_PAGE = P['sonPage'] === undefined ? 'Book1' : String(P['sonPage']);
    var SON_PLEIN = P['sonPlein'] === undefined ? 'Bell3' : String(P['sonPlein']);
    var SON_LUE = P['sonLue'] === undefined ? 'Saint3' : String(P['sonLue']);
    var ANIM_LUE = parseInt(P['animationLue'] === undefined ? 97 : P['animationLue'], 10) || 0;
    var OR = '#ffd54a';
    function son(nom) { if (nom) { AudioManager.playSe({ name: nom, volume: 90, pitch: 100, pan: 0 }); } }
    var IMMUNES = String(P['rangsImmunises'] || 'S').split(',').map(function (x) { return x.trim().toUpperCase(); });

    function estAel(b) { return !!(b && b.isActor && b.isActor() && b.actorId() === AEL); }
    function ael() { return $gameActors ? $gameActors.actor(AEL) : null; }
    function enCombat() { return !!($gameParty && $gameParty.inBattle()); }
    function journal(t) { var w = SceneManager._scene && SceneManager._scene._logWindow; if (w) { w.push('addText', t); } }
    // Le journal est muet en vue de côté (SimpleMsgSideView) : ce qui doit se voir flotte aussi au-dessus de qui
    // le fait (2026-10-23 ; le journal reste, pour les bancs).
    function annonce(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, texte, couleur || '#ffffff'); }
    }
    function tag(it, nom) { return !!(it && it.meta && it.meta[nom] !== undefined); }
    function miracleOuvert() { return INTER_MIRACLE <= 0 || !!($gameSwitches && $gameSwitches.value(INTER_MIRACLE)); }

    /** 'petite' (1 à 20 PM), 'longue' (plus), ou '' (gratuit, objet). Le prix, pas qui paie. */
    function taille(b, item) {
        if (!DataManager.isSkill(item)) { return ''; }
        var c = b.skillMpCost(item);
        if (c <= 0) { return ''; }
        return c <= SEUIL_PM ? 'petite' : 'longue';
    }

    // ═════════════════════════════════════════════════════════════════════
    // D · LE CONTRAT — qui paie ses PM (inchangé)
    // ═════════════════════════════════════════════════════════════════════
    function partenaire(a) {
        var c = a && a._contrat;
        if (!c || !enCombat()) { return null; }
        var b = c.acteur ? $gameActors.actor(c.acteur) : $gameTroop.members()[c.ennemi];
        if (!b || !b.isAlive()) { return null; }
        if (b.isActor() && $gameParty.battleMembers().indexOf(b) < 0) { return null; }
        return b;
    }
    function rompre(a) {
        var b = a && a._contrat ? (a._contrat.acteur ? $gameActors.actor(a._contrat.acteur) : $gameTroop.members()[a._contrat.ennemi]) : null;
        if (b) { b.removeState(ETAT_CONTRAT); b.removeState(ETAT_FORCE); }
        if (a) { a._contrat = null; }
    }

    var _peutPayer = Game_BattlerBase.prototype.canPaySkillCost;
    Game_BattlerBase.prototype.canPaySkillCost = function (skill) {
        if (estAel(this)) {
            var b = partenaire(this);
            if (b && b.mp >= this.skillMpCost(skill) && this._tp >= this.skillTpCost(skill)) { return true; }
        }
        return _peutPayer.call(this, skill);
    };
    var _payer = Game_BattlerBase.prototype.paySkillCost;
    Game_BattlerBase.prototype.paySkillCost = function (skill) {
        if (!estAel(this)) { return _payer.call(this, skill); }
        if (this._miracleGratuit) { this._miracleGratuit = false; return; }
        var cout = this.skillMpCost(skill), b = partenaire(this);
        if (b && cout > 0 && b.mp >= cout) {
            b.gainMp(-cout);
            this._tp -= this.skillTpCost(skill);
            return;
        }
        _payer.call(this, skill);
    };

    // ═════════════════════════════════════════════════════════════════════
    // A · LE LIVRE
    // ═════════════════════════════════════════════════════════════════════
    function pages(a) { return (a && a._livreAel) || 0; }
    function ecrire(a, item) {
        if (pages(a) >= PAGES) { return; }
        a._livreAel = pages(a) + 1;
        if (MOTS) {
            var m = motDeParole(a, item);
            a._motsAel = (a._motsAel || []).concat([m]).slice(0, PAGES);
            annonce(a, '📖 « ' + nomMot(m) + ' »', '#ffe9a8');
        }
        son(a._livreAel >= PAGES ? SON_PLEIN : SON_PAGE);
        if (a._livreAel >= PAGES) { journal('\\C[14]📖 Le livre de ' + a.name() + ' est plein.\\C[0]'); }
        if (a._livreAel >= PAGES) { annonce(a, '📖 Livre plein', '#ffd54a'); }
    }

    // ═════════════════════════════════════════════════════════════════════
    // B · LA PAROLE LUE
    // ═════════════════════════════════════════════════════════════════════
    // Décidée au moment où elle agit, AVANT CielDAel (chargé plus haut) :
    // c'est lui qui lit _paroleLue pour ne pas l'incanter.
    var _startAction = BattleManager.startAction;
    BattleManager.startAction = function () {
        var a = this._subject;
        if (estAel(a) && !a._incantation && !a._incantationRompue && pages(a) >= PAGES) {
            var act = a.currentAction(), it = act && act.item();
            if (act && act.isSkill() && it && it.stypeId === TYPE_ULT && it.id !== SLOT && a.canUse(it)) {
                a._paroleLue = it.id;
                composer(a, act, it);
                a._livreAel = pages(a);
                journal('\\C[14]📖 ' + a.name() + ' lit « ' + it.name + ' » dans son livre.\\C[0]');
                annonce(a, '📖 Lue : ' + it.name, '#ffd54a');
                son(SON_LUE);
                if (ANIM_LUE > 0 && $dataAnimations[ANIM_LUE]) { a.startAnimation(ANIM_LUE, false, 0); }
            }
        }
        _startAction.call(this);
    };
    Game_Battler.prototype.paroleLue = function (item) {
        return SANS_INCANTATION && !!item && this._paroleLue === item.id;
    };

    // Sans son prix : ni PV…
    var _coutPV = Game_BattlerBase.prototype.skillHpCost;
    if (_coutPV) {
        Game_BattlerBase.prototype.skillHpCost = function (skill) {
            if (SANS_PRIX && estAel(this) && skill && this._paroleLue === skill.id) { return 0; }
            return _coutPV.call(this, skill);
        };
    }
    // … ni les états qu'elle se pose elle-même après.
    var _poser = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        if (SANS_PRIX && estAel(this) && this._paroleLue && ETATS_PRIX.indexOf(stateId) >= 0) { return; }
        _poser.call(this, stateId);
    };

    var _finAction = BattleManager.endAction;
    BattleManager.endAction = function () {
        var a = this._subject;
        if (estAel(a)) { a._paroleLue = 0; }
        _finAction.call(this);
    };

    // ═════════════════════════════════════════════════════════════════════
    // C · LE MIRACLE — seulement par l'histoire
    // ═════════════════════════════════════════════════════════════════════
    function lecture(e) { return (e && e._lectureAel) || 0; }
    function toutEffacer() { $gameTroop.members().forEach(function (e) { e._lectureAel = 0; }); }

    /** La meilleure technique contre cet ennemi — ou null s'il résiste à tout. */
    function flecheContre(e) {
        var best = null, taux = -1;
        FLECHES.forEach(function (f) {
            var r = e.elementRate(f.el);
            if (r > taux + 1e-9) { taux = r; best = f; }       // l'ordre du réglage départage : Crépuscule d'abord
        });
        return taux >= 1 ? { fleche: best, taux: taux } : null;
    }

    function miracle(a, e) {
        e._lectureAel = 0;
        var t = flecheContre(e);
        if (!t) { annonce(e, '📖 Pas de faille', '#b0b0b0'); }
        if (!t) { journal('\\C[8]📖 ' + a.name() + ' lit ' + e.name() + '… et ne trouve pas la faille.\\C[0]'); return; }
        var sk = $dataSkills[t.fleche.id];
        if (!sk) { return; }
        var neuve = !a.isLearnedSkill(sk.id);
        if (neuve) { a.learnSkill(sk.id); }
        journal('\\C[14]✦ MIRACLE — ' + a.name() + (neuve ? ' développe « ' : ' retrouve « ') + sk.name + ' »\\C[0]');
        annonce(a, '✦ MIRACLE — ' + sk.name, '#ffd54a');
        a._miracleGratuit = true;
        BattleManager.queueForceAction(a, sk.id, e.index());
    }

    function lire(a, item) {
        var act = a.currentAction(), cible = null;
        if (act && act.item() === item && act.isForOpponent() && act.isForOne()) {
            cible = $gameTroop.members()[act._targetIndex];
            if (cible && !cible.isAlive()) { cible = null; }
        }
        if (!cible) { cible = $gameTroop.members()[a._focusAel]; }
        if (!cible || !cible.isAlive()) { cible = $gameTroop.aliveMembers()[0]; }
        if (!cible) { return; }
        a._focusAel = $gameTroop.members().indexOf(cible);
        cible._lectureAel = Math.min(1, lecture(cible) + GAIN);
        if (cible._lectureAel >= 1 - 1e-9) { miracle(a, cible); }
    }

    // Le livre et la Lecture se jouent quand elle agit (le coût vient d'être payé).
    var _useItem = Game_Battler.prototype.useItem;
    Game_Battler.prototype.useItem = function (item) {
        var ici = estAel(this) && enCombat();
        var gratuit = ici && this._miracleGratuit;
        var dejaPaye = ici && item && this._payeeDejaPour === item.id;   // CielDAel : la Parole qui part après l'incantation
        _useItem.call(this, item);
        if (!ici || gratuit || dejaPaye) { return; }
        var t = taille(this, item);
        if (t === 'petite' && !this._paroleLue) { ecrire(this, item); }
        if (!miracleOuvert()) { return; }
        if (t === 'longue') {
            var enCours = $gameTroop.members().some(function (e) { return lecture(e) > 0; });
            toutEffacer();
            if (enCours) { journal('\\C[8]📖 ' + this.name() + ' dit trop long — elle perd le fil.\\C[0]'); }
            if (enCours) { annonce(this, '📖 Trop long : le fil est perdu', '#b0b0b0'); }
        } else if (t === 'petite') {
            lire(this, item);
        }
    };

    // La branche « miracle » n'existe pas avant l'histoire.
    var _types = Game_Actor.prototype.addedSkillTypes;
    Game_Actor.prototype.addedSkillTypes = function () {
        var t = _types.call(this);
        if (estAel(this) && !miracleOuvert()) { t = t.filter(function (x) { return x !== TYPE_MIRACLE; }); }
        return t;
    };

    // ═════════════════════════════════════════════════════════════════════
    // D · Les effets des Portes et des Contrats (inchangés)
    // ═════════════════════════════════════════════════════════════════════
    function estBoss(e) {
        var n = (e.enemy() && e.enemy().note) || '';
        var m = /<\s*Rang\s*:\s*([^>]*)>/i.exec(n);
        if (m && IMMUNES.indexOf(String(m[1]).trim().toUpperCase()) >= 0) { return true; }
        return /<\s*(Meca\w*|Phases)\s*:/i.test(n);
    }

    var _apply = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _apply.call(this, target);
        var u = this.subject(), it = this.item();
        if (!estAel(u) || !it || !enCombat() || !target) { return; }

        if (tag(it, 'Contrat') && target.isActor()) {
            if (target === u) { annonce(u, 'Un Contrat, c\'est avec un autre', '#b0b0b0'); }
            if (target === u) { journal('\\C[8]Un Contrat se passe avec quelqu\'un d\'autre.\\C[0]'); return; }
            rompre(u);
            u._contrat = { acteur: target.actorId() };
            target.addState(ETAT_CONTRAT);
            journal('\\C[14]✦ ' + u.name() + ' passe un Contrat avec ' + target.name() + ' : c\'est lui qui paie.\\C[0]');
            annonce(target, '✦ Contrat : c\'est lui qui paie', '#ffd54a');
        }
        if (tag(it, 'ContratForce') && target.isEnemy()) {
            rompre(u);
            u._contrat = { ennemi: target.index() };
            target.addState(ETAT_FORCE);
            journal('\\C[14]✦ ' + u.name() + ' force un Contrat sur ' + target.name() + ' : elle puisera dans ses PM.\\C[0]');
            annonce(target, '✦ Contrat forcé : ses PM paient', '#ffd54a');
        }
        if (tag(it, 'PorteFermee') && target.isEnemy() && target.isAlive()) {
            if (estBoss(target)) { annonce(target, 'La Porte ne se ferme pas', '#b0b0b0'); }
            if (estBoss(target)) { journal('\\C[8]La Porte ne se ferme pas sur ' + target.name() + '.\\C[0]'); return; }
            if ($gameTroop.aliveMembers().length <= 1) { annonce(target, 'Pas sur le dernier debout', '#b0b0b0'); }
            if ($gameTroop.aliveMembers().length <= 1) { journal('\\C[8]La Porte ne se ferme pas sur le dernier debout.\\C[0]'); return; }
            var tours = parseInt(it.meta.PorteFermee, 10) || 3;
            target._porteRetour = $gameTroop.turnCount() + tours;
            target.hide();
            journal('\\C[14]✦ La Porte se referme sur ' + target.name() + ' — ' + tours + ' tours.\\C[0]');
            annonce(target, '✦ La Porte · ' + tours + ' tours', '#ffd54a');
        }
    };

    // Les exilés reviennent à la fin du tour où leur temps est écoulé.
    var _finTour = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        _finTour.call(this);
        var t = $gameTroop.turnCount();
        $gameTroop.members().forEach(function (e) {
            if (e._porteRetour && t >= e._porteRetour) {
                e._porteRetour = 0;
                e.appear();
                journal(e.name() + ' revient de l\'autre côté de la Porte.');
                annonce(e, '✦ Revient de la Porte', '#ffd54a');
            }
        });
    };

    // Début et fin de combat : le livre est vide, on rompt, on efface.
    var _debut = BattleManager.setup;
    BattleManager.setup = function (troopId, canEscape, canLose) {
        var a = ael();
        if (a) { a._livreAel = 0; a._paroleLue = 0; a._motsAel = []; a._compoGardee = null; }
        return _debut.apply(this, arguments);
    };
    var _fin = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        var a = ael();
        if (a) { rompre(a); a._focusAel = 0; a._miracleGratuit = false; a._livreAel = 0; a._paroleLue = 0; a._motsAel = []; a._compoGardee = null; }
        $gameParty.members().forEach(function (b) { b._gardeAel = 0; });
        return _fin.call(this, result);
    };

    // ═════════════════════════════════════════════════════════════════════
    // À l'écran : le livre (et la Lecture, après le Miracle ; le Contrat)
    // ═════════════════════════════════════════════════════════════════════
    function Window_Livre() { this.initialize.apply(this, arguments); }
    Window_Livre.prototype = Object.create(Window_Base.prototype);
    Window_Livre.prototype.constructor = Window_Livre;
    Window_Livre.prototype.initialize = function (x, y) {
        Window_Base.prototype.initialize.call(this, x, y, 420, this.fittingHeight(1));
        this.opacity = 0; this._cle = ''; this.refresh();
    };
    Window_Livre.prototype.texte = function () {
        var a = ael();
        if (!a || $gameParty.battleMembers().indexOf(a) < 0) { return ''; }
        var n = pages(a), t = '📖 ';
        var mots = (MOTS && a._motsAel) || [];
        if (mots.length) {
            var l = [];
            for (var k = 0; k < PAGES; k++) { l.push(k < n ? (mots[k] ? nomMot(mots[k]) : '■') : '_'); }
            t += l.join(' · ');
        } else {                                                       // sans mots (une vieille partie) : les cases d'avant
            for (var i = 0; i < PAGES; i++) { t += i < n ? '■' : '□'; }   // dans la police du jeu (mplus), ▮▯ n'y sont pas sûrs
        }
        if (miracleOuvert()) {
            var e = $gameTroop.members()[a._focusAel || 0];
            if (e && e.isAlive() && lecture(e) > 0) { t += ' · ' + e.name() + ' ' + Math.round(lecture(e) * 100) + ' %'; }
        }
        var b = partenaire(a);
        if (b) { t += ' · Contrat : ' + b.name(); }
        return t;
    };
    Window_Livre.prototype.refresh = function () {
        this.contents.clear();
        var t = this.texte();
        if (!t) { return; }
        this.contents.fontSize = 17;
        while (this.contents.fontSize > 12 && this.textWidth(t) > this.contentsWidth() - 8) { this.contents.fontSize--; }
        this.contents.outlineColor = 'rgba(0,0,0,0.9)';
        this.changeTextColor(pages(ael()) >= PAGES ? '#ffd54a' : '#ffffff');
        this.drawText(t, 4, 2, this.contentsWidth() - 8, 'left');
        this.resetTextColor();
    };
    Window_Livre.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        var t = this.texte();
        if (t !== this._cle) { this._cle = t; this.refresh(); }
        // v2.1 — la liste des capacités ouverte la couvrait (FamillesDeCapacites l'effaçait) : elle monte au-dessus
        if (this._yBase === undefined) { this._yBase = this.y; }
        var sc = SceneManager._scene, haut = Infinity;
        if (MENU_LUE && sc) {
            [sc._skillWindow, sc._itemWindow].forEach(function (f) { if (f && f.visible && f.openness > 0) { haut = Math.min(haut, f.y); } });
        }
        this.y = haut < this._yBase + this.height ? Math.max(0, haut - this.height + 12) : this._yBase;
    };

    // ═════════════════════════════════════════════════════════════════════
    // E · LIVRE PLEIN : LE MENU LE DIT (v2.1)
    // ═════════════════════════════════════════════════════════════════════
    function lueAuMenu(a) { return MENU_LUE && enCombat() && estAel(a) && pages(a) >= PAGES; }
    function estUltime(it) { return !!(it && DataManager.isSkill(it) && it.stypeId === TYPE_ULT && it.id !== SLOT); }
    /** Dessiner en or : MV remet la couleur par resetTextColor ; le temps du dessin, elle remet l'or. */
    function enOr(w, f) {
        var vraie = w.resetTextColor;
        w.resetTextColor = function () { this.changeTextColor(OR); };
        try { f(); } finally { w.resetTextColor = vraie; }
    }
    if (typeof Window_ActorCommand !== 'undefined') {   // (les bancs Node chargent ce fichier sans les fenêtres)
        var _cmd = Window_ActorCommand.prototype.drawItem;
        Window_ActorCommand.prototype.drawItem = function (index) {
            var c = this._list[index], self = this;
            if (!c || c.symbol !== 'skill' || c.ext !== TYPE_ULT || !lueAuMenu(this._actor)) { return _cmd.call(this, index); }
            var nom = c.name;
            c.name = '📖 ' + nom + ' · lue';
            try { enOr(this, function () { _cmd.call(self, index); }); } finally { c.name = nom; }
        };
        var _ligne = Window_SkillList.prototype.drawItem;
        Window_SkillList.prototype.drawItem = function (index) {
            var it = this._data && this._data[index], self = this;
            if (!estUltime(it) || !lueAuMenu(this._actor)) { return _ligne.call(this, index); }
            var nom = it.name;
            it.name = '📖 ' + nom;                                // le temps du dessin seulement : la fiche garde son nom
            try { enOr(this, function () { _ligne.call(self, index); }); } finally { it.name = nom; }
        };
        // L'aide : la 2ᵉ ligne de chaque ultime dit déjà ce que fait la lecture (« Lue dans son livre : part tout
        // de suite, sans son prix. » — la Parole Originelle garde son prix) ; livre plein, elle s'allume. Posé
        // quand tous les plugins sont chargés : ceux d'après réécrivent l'aide (ManaVisuals, LesTroisArts…).
        var _boot = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () {
            _boot.apply(this, arguments);
            if (Window_SkillList.prototype._aideDuLivre) { return; }
            var _aide = Window_SkillList.prototype.updateHelp;
            Window_SkillList.prototype.updateHelp = function () {
                _aide.call(this);
                var it = this.item(), h = this._helpWindow;
                if (!h || !estUltime(it) || !lueAuMenu(this._actor)) { return; }
                var l = String(h._text || '').split('\n'), lue = l.filter(function (x) { return /Lue dans son livre/.test(x); })[0];
                var dit = lue ? lue.replace(/^.*?Lue dans son livre\s*:\s*/, '') : 'part tout de suite.';
                var garde = l.filter(function (x) { return x !== lue; })[0] || '';
                h.setText(garde + '\n\\C[14]📖 Livre plein — lue : ' + dit + '\\C[0]');
            };
            Window_SkillList.prototype._aideDuLivre = true;
        };
    }
    var _fenetres = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetres.call(this);
        var sw = this._statusWindow;
        var y = sw ? sw.y - 56 : Graphics.boxHeight - 240;
        this._fenetreLecture = new Window_Livre(300, y);
        this.addChild(this._fenetreLecture);
    };

    // ═════════════════════════════════════════════════════════════════════
    // F · CE QUE SA LISTE DIT, ET LE CIEL DANS SA LIGNE (v2.2)
    // ═════════════════════════════════════════════════════════════════════
    var oui = function (k) { return String(P[k] === undefined || P[k] === '' ? 'true' : P[k]) !== 'false'; };
    var CIEL_LIGNE = oui('cielDansLaLigne'), SIGNES = oui('signesAel');
    var NOM_CIEL = { rain: '🌧 Pluie', storm: '⛈ Orage', snow: '❄ Neige', none: '☀ Ciel clair' };
    var LE_CIEL = { rain: 'la pluie', storm: 'l\'orage', snow: 'la neige', none: 'ciel clair' };
    function virgule(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
    function motDe(it, nom) {
        var m = it && new RegExp('<\\s*' + nom + '\\s*:\\s*([^>,]+)', 'i').exec(it.note || '');
        return m ? m[1].trim().toLowerCase() : '';
    }
    function nbDe(it, nom) {
        var m = it && new RegExp('<\\s*' + nom + '\\s*:\\s*(\\d+)', 'i').exec(it.note || '');
        return m ? Number(m[1]) : 0;
    }
    function cielMV() { return ($gameSystem && $gameSystem.ciel) ? $gameSystem.ciel() : 'none'; }
    /** Les tours qu'il reste au ciel appelé, celui qu'on choisit ou qu'on joue compris ; 0 = le temps du jour.
     *  Le compte des tours monte au début du tour (startTurn) : pendant la saisie, il vaut encore celui d'avant,
     *  le tour qu'on choisit est le suivant. (En combat auto, MV démarre le tour dans startInput même.)
     *  Le ciel se referme à la fin du tour « fin ». */
    function tourJoue() {
        var ph = BattleManager._phase, t = $gameTroop.turnCount();
        return ph === 'input' || ph === 'start' || ph === 'init' || !ph ? t + 1 : t;
    }
    function toursDuCiel() {
        var c = window.Meteo && Meteo.ciel ? Meteo.ciel() : null;
        if (!c || !isFinite(c.fin) || !$gameTroop) { return 0; }
        return Math.max(1, c.fin - tourJoue() + 1);
    }
    function connaitLeCiel(a) {
        return !!a && a.skills().some(function (s) { return /<\s*(Ciel|Appel)\s*:/i.test(s.note || ''); });
    }
    function ligneAel() {
        var a = ael();
        if (!CIEL_LIGNE || !a || !enCombat() || $gameParty.battleMembers().indexOf(a) < 0 || !connaitLeCiel(a)) { return ''; }
        var c = cielMV();
        if (c === 'none' || !NOM_CIEL[c]) { return ''; }
        var n = toursDuCiel();
        return NOM_CIEL[c] + (n ? ' ' + n + ' t.' : '');
    }
    var _texteLivre = Window_Livre.prototype.texte;
    Window_Livre.prototype.texte = function () {
        var t = _texteLivre.call(this), c = ligneAel();
        return t && c ? t + ' · ' + c : t;
    };

    /** Ce que la technique ferait maintenant : [{ t (la liste), c, ton, aide, liste, remplace }], le plus important d'abord. */
    function signesAel(a, it) {
        if (!SIGNES || !enCombat() || !estAel(a) || !it || !DataManager.isSkill(it)) { return []; }
        var r = [], n = pages(a), LP = window.LaParole;
        // ① une Parole longue que le ciel paie (pas livre plein : « 📖 » devant le nom dit déjà qu'elle part)
        var exige = motDe(it, 'Ciel'), inc = nbDe(it, 'Incantation');
        if (exige && inc > 0 && !(lueAuMenu(a) && estUltime(it))) {
            var c = cielMV(), livre = estUltime(it) && n < PAGES ? ' · 📖 lue à ' + PAGES + ' pages (' + n + '/' + PAGES + ')' : '';
            if (c === exige) {
                r.push({ t: '☁ tout de suite', c: '#9fd4ff', ton: 23, remplace: true,
                    aide: '☁ ' + (exige === 'none' ? 'Ciel clair' : 'Sous ' + LE_CIEL[exige]) + ' : pas d\'incantation, elle part tout de suite.' });
            } else {
                var appel = a.skills().filter(function (s) { return motDe(s, 'Appel') === exige; })[0];
                r.push({ t: '🌀 ' + inc + ' t.', c: '#b8b8d0', ton: 8, remplace: true,
                    aide: '🌀 ' + inc + ' tours à la tenir — ' + (exige === 'none' ? 'à ciel clair' : 'sous ' + LE_CIEL[exige]) + ', aucun' +
                        (appel ? ' (' + appel.name.replace(/^Parole\s*:\s*/, '') + ')' : '') + '.' + livre });
            }
        }
        // ② la phrase en suspens : une Fusion qui la fond, une Double qui la complète
        var p = LP && LP.phrase ? LP.phrase() : null, d = LP && LP.degre ? LP.degre(it) : '';
        var el = it.damage ? it.damage.elementId : 0;
        if (p && el >= 8 && el <= 15) {
            var nomEl = LP.nomEl || function (x) { return String($dataSystem.elements[x] || '?'); };
            var elle = p.par === a.name() && LP.pourElleIds && LP.pourElleIds.indexOf(a.actorId()) >= 0;
            var suite = elle ? ' · pour elle ×' + virgule(LP.bonusPourElle || 1.2) + ', la phrase reste' : '';
            var f = d === 'fusion' && LP.fusionDe ? LP.fusionDe(el, p.el) : 0;
            if (f) {
                r.push({ t: '✦ → ' + nomEl(f), c: '#9ad0ff', ton: 17,
                    aide: '✦ Fusion : ' + nomEl(p.el) + ' en suspens + ' + nomEl(el) + ' → ' + nomEl(f) + ' ×' + virgule(LP.bonusFusion || 1.5) + ' · part en fin de tour' + suite });
            } else if (d === 'double' && p.el !== el) {
                r.push({ t: '✦ Double · ' + nomEl(p.el), c: '#9ad0ff', ton: 17,
                    aide: '✦ Double : frappe en ' + nomEl(el) + ' et en ' + nomEl(p.el) + ' (en suspens)' + suite });
            }
        }
        // ③ le livre : la petite Parole qui le remplit se voit ; les autres, l'aide seulement
        if (taille(a, it) === 'petite' && n < PAGES) {
            var plein = n + 1 >= PAGES;
            r.push({ t: plein ? '📖 dernière page' : '', liste: plein, c: OR, ton: 14,
                aide: '📖 ' + (MOTS ? '« ' + nomMot(motDeParole(a, it)) + ' » · ' : 'Une page : ') + n + '/' + PAGES + ' → ' + (n + 1) + '/' + PAGES + (plein ? ' — livre plein, sa prochaine ultime sera lue' : '') });
        }
        return r;
    }

    if (typeof Window_SkillList !== 'undefined') {
        // le signe, dit à FamillesDeCapacites : un nom long se resserre pour lui laisser la place
        if (Window_SkillList._signes) { Window_SkillList._signes.push(function (a, it) { var g = signesAel(a, it).filter(function (x) { return x.liste !== false; })[0]; return g ? g.t : ''; }); }
        var _dessineA = Window_SkillList.prototype.drawItem;
        Window_SkillList.prototype.drawItem = function (index) {
            _dessineA.call(this, index);
            var it = this._data && this._data[index], sg = signesAel(this._actor, it).filter(function (g) { return g.liste !== false; }).slice(0, 1);
            if (!sg.length) { return; }
            // comme Vesper, Korrah et ludwing : à droite du nom, avant la marque ◂ n/m ▸ des groupes et le coût
            var rc = this.itemRect(index), fs = this.contents.fontSize, g = sg[0];
            var place = Math.max(this.costWidth(), this.textWidth('0000MP')) + Window_Base._iconWidth + 10;
            var fin = rc.x + rc.width - place - 100;
            var taille = this.tailleDuSigne ? this.tailleDuSigne(g.t, fin) : 16;   // jamais sur un nom long (FamillesDeCapacites)
            if (!taille) { return; }
            this.contents.fontSize = taille;
            this.changeTextColor(g.c);
            this.drawText(g.t, fin - this.textWidth(g.t), rc.y, this.textWidth(g.t) + 4, 'left');
            this.contents.fontSize = fs;
            this.resetTextColor();
        };
        // L'aide passe par drawTextEx, qui lit un caractère à la fois : un emoji (📖, 🌀) y tombait en deux moitiés, « �� ».
        // La fenêtre d'aide le dessine d'un morceau (le reste passe par MV et Yanfly, comme avant).
        if (typeof Window_Help !== 'undefined' && !Window_Help.prototype._emojiEntier) {
            Window_Help.prototype.processNormalCharacter = function (ts) {
                var t = ts.text, i = ts.index, h = t.charCodeAt(i), l = t.charCodeAt(i + 1);
                if (h >= 0xD800 && h <= 0xDBFF && l >= 0xDC00 && l <= 0xDFFF) {
                    var c = t.substr(i, 2), w = this.textWidth(c);
                    ts.index += 2;
                    this.contents.drawText(c, ts.x, ts.y, w * 2, ts.height);
                    ts.x += w;
                    return;
                }
                return Window_Base.prototype.processNormalCharacter.call(this, ts);
            };
            Window_Help.prototype._emojiEntier = true;
        }
        // L'aide : posée quand tous les plugins sont chargés (ceux d'après la réécrivent), après celle du livre plein.
        var _bootA = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () {
            _bootA.apply(this, arguments);
            if (Window_SkillList.prototype._aideDAel) { return; }
            var _aide = Window_SkillList.prototype.updateHelp;
            Window_SkillList.prototype.updateHelp = function () {
                _aide.call(this);
                var sg = signesAel(this._actor, this.item()), h = this._helpWindow;
                if (!sg.length || !h) { return; }
                var l = String(h._text || '').split('\n');
                var ligne = sg.map(function (g) { return '\\C[' + g.ton + ']' + g.aide + '\\C[0]'; }).join('  ');
                var brut = sg.map(function (g) { return g.aide; }).join('  ');
                var reste = l.length > 1 ? l.slice(1).join(' ') : '';
                // une Parole longue : sa 2ᵉ ligne (« Lue dans son livre : … ») dit le livre ; l'aide le redit, chiffré
                if (sg.some(function (g) { return g.remplace; })) { reste = ''; }
                if (reste) { ligne += '  ' + reste; brut += '  ' + reste.replace(/\\[A-Z]+\[\d+\]/gi, ''); }
                if (brut.length > 44) { ligne = '\\FS[' + Math.max(12, Math.floor(28 * 44 / brut.length)) + ']' + ligne + '\\FS[' + h.standardFontSize() + ']'; }
                h.setText(l[0] + '\n' + ligne);
            };
            Window_SkillList.prototype._aideDAel = true;
        };
    }


    // ═════════════════════════════════════════════════════════════════════
    // G · LE LIVRE QU'ELLE COMPOSE (v3.0)
    // ═════════════════════════════════════════════════════════════════════
    // JOKO, le 2026-12-07, sur A-A : « trouve mieux, plus développé », puis « Oui tout ». Chaque page reçoit
    // un mot ; l'ultime lue les porte — pour eux (l'équipe), ou pour elle (le coup, et un mot gardé).
    var MOTS = oui('motsDuLivre');
    function nbP(k, d) { var v = parseFloat(P[k]); return isNaN(v) ? d : v; }
    var SOIN_MOT = nbP('soinParMot', 10) / 100, GARDE_MOT = nbP('gardeParMot', 1), MANA_MOT = nbP('manaParMot', 10) / 100;
    var ACCORD = nbP('accord', 2), ACCORD_EL = nbP('accordElement', 1.3);
    var ELLE_MOT = nbP('pourElleParMot', 15) / 100, ELLE_ACCORD = nbP('pourElleAccord', 50) / 100;
    var PAR_DEFAUT = String(P['lectureParDefaut'] || 'eux') === 'elle' ? 'elle' : 'eux';
    var MIRACLE_GARDE = oui('miracleGarde');
    var SLOT;                                  // la composition gardée : une fiche faite en mémoire au démarrage
    var NOM_EL = { 8: 'Feu', 9: 'Eau', 10: 'Vent', 11: 'Terre', 12: 'Foudre', 13: 'Glace', 14: 'Lumière', 15: 'Ombre' };
    var CIEL_EL = { rain: 9, storm: 12, snow: 13 };
    var NOM_MOT = { soigne: 'Soigne', garde: 'Garde', ordonne: 'Ordonne', mana: 'Mana' };
    function fond(e) { return e >= 8 && e <= 15; }

    /** Le mot qu'une petite Parole écrit. */
    function motDeParole(a, it) {
        if (!it || !DataManager.isSkill(it)) { return { k: 'mana' }; }
        var appel = motDe(it, 'Appel');
        if (appel && CIEL_EL[appel]) { return { k: 'el', el: CIEL_EL[appel], ciel: true }; }
        var el = it.damage ? it.damage.elementId : 0, dt = it.damage ? it.damage.type : 0;
        if (fond(el)) { return { k: 'el', el: el }; }
        var contre = it.scope >= 1 && it.scope <= 6;
        if (contre && (/<\s*(Pars|Viens|Reste|Appat|Nomme|Sceau)\s*[:>]/i.test(it.note || '') || dt === 0)) { return { k: 'ordonne' }; }
        if (dt === 3 || dt === 4) { return { k: 'soigne' }; }
        if (dt === 0 && it.scope >= 7) { return { k: 'garde' }; }
        return { k: 'mana' };
    }
    function cle(m) { return m.k === 'el' ? 'el' + m.el : m.k; }
    function nomMot(m) { return m.k === 'el' ? (m.ciel ? '☁ ' : '') + NOM_EL[m.el] : NOM_MOT[m.k] || '?'; }
    /** Ce que disent les mots : { n: {cle: nombre}, accord: cle | '', els: [éléments] }. */
    function lireMots(mots) {
        var n = {}, els = [], accord = '';
        (mots || []).forEach(function (m) {
            var c = cle(m); n[c] = (n[c] || 0) + 1;
            if (m.k === 'el' && els.indexOf(m.el) < 0) { els.push(m.el); }
        });
        Object.keys(n).forEach(function (c) { if (n[c] >= 3) { accord = c; } });
        return { n: n, accord: accord, els: els, total: (mots || []).length };
    }
    function combien(lu, c) { return (lu.n[c] || 0) * (lu.accord === c ? ACCORD : 1); }
    /** La force du coup composé. */
    function forceCompo(compo) {
        var lu = lireMots(compo.mots);
        if (compo.mode === 'elle') { return 1 + (lu.accord ? ELLE_ACCORD : ELLE_MOT * lu.total); }
        var f = 1 + MANA_MOT * combien(lu, 'mana');
        if (lu.accord && lu.accord.indexOf('el') === 0) { f *= ACCORD_EL; }
        return f;
    }
    /** Le mot qu'elle garde, pour elle : le plus écrit (à égalité, le dernier). */
    function motGarde(mots) {
        var lu = lireMots(mots), best = null, nb = 0;
        (mots || []).forEach(function (m) { var c = lu.n[cle(m)]; if (c >= nb) { nb = c; best = m; } });
        return best;
    }
    /** En une phrase, ce que ferait la lecture (pour l'aide du choix). */
    function decrire(mots, mode) {
        var lu = lireMots(mots), t = [];
        if (mode === 'elle') {
            var g = motGarde(mots);
            return '✦ Pour elle : ×' + virgule(forceCompo({ mots: mots, mode: 'elle' })) + (lu.els.length ? ' · ' + lu.els.map(function (e) { return NOM_EL[e]; }).join(', ') : '') +
                (g ? ' · elle garde « ' + nomMot(g) + ' »' : '');
        }
        if (lu.els.length) { t.push(lu.els.map(function (e) { return NOM_EL[e]; }).join(' + ') + (lu.accord.indexOf('el') === 0 ? ' ×' + virgule(ACCORD_EL) : '')); }
        if (lu.n.soigne) { t.push('l\'équipe +' + Math.round(SOIN_MOT * combien(lu, 'soigne') * 100) + ' % PV'); }
        if (lu.n.garde) { t.push(combien(lu, 'garde') * GARDE_MOT + ' coup(s) à moitié'); }
        if (lu.n.ordonne) { t.push(lu.accord === 'ordonne' ? 'ils perdent leur action' : 'ils jouent en dernier' + (lu.n.ordonne > 1 ? ' 2 tours' : '')); }
        if (lu.n.mana) { t.push('×' + virgule(1 + MANA_MOT * combien(lu, 'mana'))); }
        return '📖 Pour eux : ' + (t.join(' · ') || 'l\'ultime seule');
    }

    /** La lecture : l'ultime porte ses mots ; le livre se vide (pour elle, un mot reste). */
    function composer(a, act, it) {
        if (!MOTS) { a._livreAel = 0; return; }
        var mots = (a._motsAel || []).slice(), mode = act._lectureMode === 'elle' || act._lectureMode === 'eux' ? act._lectureMode : PAR_DEFAUT;
        poserCompo(act, it, { mots: mots, mode: mode });
        var g = mode === 'elle' ? motGarde(mots) : null;
        a._motsAel = g ? [g] : [];
        a._livreAel = g ? 1 : 0;
        annonce(a, mode === 'elle' ? '✦ Pour elle · ×' + virgule(forceCompo({ mots: mots, mode: 'elle' })) : '📖 Pour eux · ' + mots.map(nomMot).join(' · '), '#ffd54a');
        if (MIRACLE_GARDE && miracleOuvert() && SLOT) { garderCompo(a, it, mots, mode); }
    }
    function poserCompo(act, it, compo) {
        var lu = lireMots(compo.mots), ult = it && it.damage ? it.damage.elementId : 0;
        act._compoAel = { mots: compo.mots, mode: compo.mode, cibles: [], fait: false };
        act._elementsDuLivre = (fond(ult) ? [ult] : []).concat(lu.els.filter(function (e) { return e !== ult; }));
        if (act._elementsDuLivre.length < 1) { act._elementsDuLivre = null; }
    }

    // Les éléments des mots s'ajoutent à ceux de l'ultime.
    var _elementsCompo = Game_Action.prototype.getItemElements;
    if (_elementsCompo) {
        Game_Action.prototype.getItemElements = function () {
            var l = _elementsCompo.call(this);
            var c = this._compoAel;
            if (c) { lireMots(c.mots).els.forEach(function (e) { if (l.indexOf(e) < 0) { l = l.concat([e]); } }); }
            return l;
        };
    }
    var _valeurCompo = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _valeurCompo.call(this, target, critical);
        if (this._compoAel && v > 0 && !this.isRecover()) { v = Math.round(v * forceCompo(this._compoAel)); }
        // « Garde » : le prochain coup encaissé à moitié
        // (le calcul sert aussi aux estimations des autres systèmes : la garde ne s'use qu'au vrai coup, executeDamage)
        if (v > 0 && target && target._gardeAel > 0 && enCombat() && !this.isRecover() && this.subject() && this.subject().isEnemy()) {
            v = Math.round(v / 2);
            this._gardeMoitie = target;
        }
        return v;
    };
    var _degatsCompo = Game_Action.prototype.executeDamage;
    Game_Action.prototype.executeDamage = function (target, value) {
        if (this._gardeMoitie === target) {
            this._gardeMoitie = null;
            if (target._gardeAel > 0) { target._gardeAel--; annonce(target, '🛡 Garde · ½', '#bfe3ff'); }
        }
        return _degatsCompo.apply(this, arguments);
    };
    var _appliqueCompo = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _appliqueCompo.call(this, target);
        var c = this._compoAel;
        if (c && target && target.isEnemy && target.isEnemy() && target.result().isHit() && c.cibles.indexOf(target) < 0) { c.cibles.push(target); }
    };
    /** Pour eux : à la fin de l'action, l'équipe reçoit ses mots. */
    function pourEux(a, c) {
        var lu = lireMots(c.mots), T = $gameTroop.turnCount();
        var soin = SOIN_MOT * combien(lu, 'soigne');
        if (soin > 0) {
            $gameParty.battleMembers().forEach(function (b) {
                if (!b.isAlive()) { return; }
                var v = Math.round(b.mhp * soin);
                b.clearResult(); b.gainHp(v); b.startDamagePopup();
            });
        }
        var garde = Math.round(combien(lu, 'garde') * GARDE_MOT);
        if (garde > 0) {
            $gameParty.battleMembers().forEach(function (b) { if (b.isAlive()) { b._gardeAel = (b._gardeAel || 0) + garde; } });
            annonce(a, '🛡 Garde · ' + garde + ' coup' + (garde > 1 ? 's' : '') + ' à moitié', '#bfe3ff');
        }
        if (lu.n.ordonne) {
            c.cibles.forEach(function (e) {
                if (!e.isAlive()) { return; }
                var perd = lu.accord === 'ordonne' && !estBoss(e);
                e._ordonneAel = { de: T + 1, a: T + (perd ? 1 : Math.min(2, lu.n.ordonne)), perd: perd };
                annonce(e, perd ? '📖 Il perdra son action' : '📖 Il jouera en dernier', '#ffe9a8');
            });
        }
    }
    var _finCompo = BattleManager.endAction;
    BattleManager.endAction = function () {
        var act = this._action, c = act && act._compoAel, s = this._subject;
        if (c && !c.fait && estAel(s)) {
            c.fait = true;
            try { if (c.mode !== 'elle') { pourEux(s, c); } } catch (e) { console.error('LaBibliothequeDAel', e); }
        }
        _finCompo.apply(this, arguments);
    };
    // « Ordonne » : ils jouent en dernier ; à l'accord, ils perdent leur action.
    var _ordresCompo = BattleManager.makeActionOrders;
    BattleManager.makeActionOrders = function () {
        _ordresCompo.apply(this, arguments);
        var T = $gameTroop.turnCount(), L = this._actionBattlers || [], fin = [];
        this._actionBattlers = L.filter(function (b) {
            var o = b && b._ordonneAel;
            if (!o || T < o.de || T > o.a || !b.isAlive()) { return true; }
            if (o.perd) { if (o._fait !== T) { o._fait = T; b.clearActions(); annonce(b, '📖 Il obéit : il perd son action', '#ffe9a8'); } return false; }
            fin.push(b); return false;
        }).concat(fin);
    };

    // Le Miracle : la composition reste, une technique de sa liste, au prix de la Parole.
    function garderCompo(a, it, mots, mode) {
        var s = JSON.parse(JSON.stringify(it));
        s.id = SLOT;
        s.name = '📖 ' + mots.map(nomMot).join(' · ');
        s.description = String(it.description || '').split('\n')[0] + '\n📖 ' + it.name + ' · ' + (mode === 'elle' ? 'pour elle' : 'pour eux') + ' · ' + decrire(mots, mode).replace(/^\S+ Pour \S+ : /, '');
        s.meta = JSON.parse(JSON.stringify(it.meta || {})); s.meta.CompoAel = true;
        s.note = String(it.note || '') + '\n<CompoAel>';
        $dataSkills[SLOT] = s;
        a._compoGardee = { mots: mots.slice(), mode: mode, ult: it.id };
        annonce(a, '✦ Miracle : « ' + s.name + ' » reste', '#ffd54a');
    }
    var _competencesCompo = Game_Actor.prototype.skills;
    Game_Actor.prototype.skills = function () {
        var l = _competencesCompo.call(this);
        if (SLOT && estAel(this) && enCombat() && this._compoGardee && $dataSkills[SLOT] && l.indexOf($dataSkills[SLOT]) < 0) { l.push($dataSkills[SLOT]); }
        return l;
    };
    // Lancée : elle porte les mots gardés.
    var _debutCompo = BattleManager.startAction;
    BattleManager.startAction = function () {
        var a = this._subject, act = a && a.currentAction(), it = act && act.item();
        if (SLOT && estAel(a) && it && it.id === SLOT && a._compoGardee) { poserCompo(act, $dataSkills[a._compoGardee.ult], a._compoGardee); }
        _debutCompo.apply(this, arguments);
    };
    function poserSlot() {
        if (SLOT || !MOTS || !window.$dataSkills) { return; }
        SLOT = $dataSkills.length;
        $dataSkills.push({ id: SLOT, name: '📖', description: '', iconIndex: 0, stypeId: TYPE_ULT, scope: 0, occasion: 3, effects: [], damage: { type: 0, elementId: 0, formula: '0', variance: 0, critical: false },
                           mpCost: 0, tpCost: 0, note: '<CompoAel>', meta: { CompoAel: true }, animationId: 0, hitType: 0, message1: '', message2: '', repeats: 1, requiredWtypeId1: 0, requiredWtypeId2: 0, speed: 0, successRate: 100, tpGain: 0 });
    }
    if (typeof Scene_Boot !== 'undefined') {
        var _bootCompo = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () { _bootCompo.apply(this, arguments); poserSlot(); };
    }

    // ── le choix, au moment de prendre l'ultime : pour eux, ou pour elle ──
    function choixLecture(a, it) { return MOTS && lueAuMenu(a) && estUltime(it) && (a._motsAel || []).length > 0; }
    function Window_Lecture() { this.initialize.apply(this, arguments); }
    if (typeof Window_Command !== 'undefined') {
    Window_Lecture.prototype = Object.create(Window_Command.prototype);
    Window_Lecture.prototype.constructor = Window_Lecture;
    Window_Lecture.prototype.windowWidth = function () { return 300; };
    Window_Lecture.prototype.standardBackOpacity = function () { return 255; };
    Window_Lecture.prototype.makeCommandList = function () {
        this.addCommand('📖 Pour eux', 'eux');
        this.addCommand('✦ Pour elle', 'elle');
    };
    Window_Lecture.prototype.updateHelp = function () {
        var a = BattleManager.actor(), h = this._helpWindow;
        if (!h || !a) { return; }
        var mots = a._motsAel || [], mode = this.currentSymbol();
        h.setText('📖 ' + mots.map(nomMot).join(' · ') + '\n' + decrire(mots, mode));
    };
    }
    var dernierChoix = '';
    if (typeof Scene_Battle !== 'undefined' && typeof Window_Command !== 'undefined') {
        var _fenetresCompo = Scene_Battle.prototype.createAllWindows;
        Scene_Battle.prototype.createAllWindows = function () {
            _fenetresCompo.call(this);
            var w = this._fenetreChoixLecture = new Window_Lecture(0, 0);
            w.x = (Graphics.boxWidth - w.width) / 2; w.y = (Graphics.boxHeight - w.height) / 2;
            w.setHandler('eux', this.choisirLecture.bind(this, 'eux'));
            w.setHandler('elle', this.choisirLecture.bind(this, 'elle'));
            w.setHandler('cancel', this.annulerLecture.bind(this));
            w.setHelpWindow(this._helpWindow);
            w.deactivate(); w.hide();
            this.addWindow(w);
        };
        var _saisieCompo = Scene_Battle.prototype.isAnyInputWindowActive;
        Scene_Battle.prototype.isAnyInputWindowActive = function () {
            return !!(this._fenetreChoixLecture && this._fenetreChoixLecture.active) || _saisieCompo.call(this);
        };
        var _okCompo = Scene_Battle.prototype.onSkillOk;
        Scene_Battle.prototype.onSkillOk = function () {
            var act = BattleManager.inputtingAction();
            if (act) { act._lectureMode = null; }
            this._lectureChoisie = false;
            if (this._fenetreChoixLecture && choixLecture(BattleManager.actor(), this._skillWindow.item())) { this.ouvrirChoixLecture(); return; }
            _okCompo.call(this);
        };
        Scene_Battle.prototype.ouvrirChoixLecture = function () {
            var w = this._fenetreChoixLecture;
            this._skillWindow.deactivate();
            w.select((dernierChoix || PAR_DEFAUT) === 'elle' ? 1 : 0);
            w.show(); w.open(); w.activate();
            if (this._helpWindow) { this._helpWindow.show(); w.updateHelp(); }
        };
        Scene_Battle.prototype.choisirLecture = function (mode) {
            var w = this._fenetreChoixLecture, act = BattleManager.inputtingAction();
            w.deactivate(); w.hide();
            dernierChoix = mode; this._lectureChoisie = true;
            if (act) { act._lectureMode = mode; }
            _okCompo.call(this);                    // la liste reste inactive, comme après un OK (CLAUDE.md §7)
            if (act) { act._lectureMode = mode; }
        };
        Scene_Battle.prototype.annulerLecture = function () {
            this._fenetreChoixLecture.deactivate(); this._fenetreChoixLecture.hide();
            this._lectureChoisie = false;
            this._skillWindow.activate();
            if (this._skillWindow.updateHelp) { this._skillWindow.updateHelp(); }
        };
        // Annuler depuis la cible revient au choix : un pas en arrière, pas deux.
        var retourLecture = function (scene) {
            if (!scene._lectureChoisie || !scene._fenetreChoixLecture || !scene._skillWindow.active) { return; }
            scene._lectureChoisie = false;
            if (!choixLecture(BattleManager.actor(), scene._skillWindow.item())) { return; }
            var act = BattleManager.inputtingAction();
            if (act) { act._lectureMode = null; }
            scene.ouvrirChoixLecture();
        };
        var _annuleEnnemiCompo = Scene_Battle.prototype.onEnemyCancel;
        Scene_Battle.prototype.onEnemyCancel = function () { _annuleEnnemiCompo.call(this); retourLecture(this); };
        var _annuleAllieCompo = Scene_Battle.prototype.onActorCancel;
        Scene_Battle.prototype.onActorCancel = function () { _annuleAllieCompo.call(this); retourLecture(this); };
    }
    var _effaceCompo = Game_Action.prototype.clear;
    Game_Action.prototype.clear = function () { _effaceCompo.call(this); this._lectureMode = null; this._compoAel = null; this._elementsDuLivre = null; };

    // ═════════════════════════════════════════════════════════════════════
    // De quoi le mesurer sans deviner
    // ═════════════════════════════════════════════════════════════════════
    window.BibliothequeAel = {
        lecture: lecture,
        pages: function () { return pages(ael()); },
        pagesMax: PAGES,
        lueAuMenu: function () { return lueAuMenu(ael()); },
        miracleOuvert: miracleOuvert,
        flecheContre: function (e) { var t = flecheContre(e); return t ? { id: t.fleche.id, el: t.fleche.el, taux: t.taux } : null; },
        partenaire: function () { return partenaire(ael()); },
        estBoss: estBoss,
        fleches: FLECHES,
        seuilPM: SEUIL_PM,
        signes: signesAel,
        ligne: function () { var w = SceneManager._scene && SceneManager._scene._fenetreLecture; return w ? w.texte() : ''; },
        ciel: ligneAel,
        mots: function () { var a = ael(); return a ? (a._motsAel || []).map(nomMot) : []; },
        motDe: function (id) { return nomMot(motDeParole(ael(), $dataSkills[id])); },
        decrire: function (noms, mode) { return decrire(noms, mode); },
        force: function (compo) { return forceCompo(compo); },
        lireMots: lireMots,
        slot: function () { return SLOT; },
        compoGardee: function () { var a = ael(); return a ? a._compoGardee : null; },
        Window_Lecture: Window_Lecture
    };
})();
