//=============================================================================
// LesJeuxDeLudwing.js
//=============================================================================
/*:
 * @plugindesc v1.0 ■ ludwing : le jeu d'ombres (l'ennemi lié refait son geste) et le Pari (il mise des âmes sur ce qu'il lit).
 * @author JOKO
 *
 * @param === LE JEU D'OMBRES ===
 * @default
 *
 * @param ombre
 * @text Le jeu d'ombres
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 *
 * @param competenceOmbre
 * @text Sa technique
 * @type skill
 * @default 1333
 * @desc La technique qui lie (sa fiche porte <JeuDOmbres> et <Ames: n>, le prix en âmes).
 *
 * @param etatLie
 * @text État « Lié »
 * @type state
 * @default 283
 *
 * @param coutTour
 * @text Âmes par tour de plus
 * @type number
 * @min 0
 * @default 1
 * @desc Le prix de la fiche paie le lien et le premier tour ; chaque tour d'après coûte ceci, payé au début du tour.
 *
 * @param toursMax
 * @text Tours d'imitation
 * @type number
 * @min 1
 * @default 3
 *
 * @param toursBoss
 * @text Tours d'imitation (boss)
 * @type number
 * @min 0
 * @default 1
 * @desc Un boss (rang S, <Boss>, <Meca…:>, <Phases:>) casse le lien plus tôt, et n'imite que ses coups.
 *
 * @param === LE PARI ===
 * @default
 *
 * @param pari
 * @text Le Pari
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 *
 * @param nomParier
 * @text Nom de l'ordre
 * @default 🎲 Parier
 *
 * @param miseMax
 * @text Mise maximale (âmes)
 * @type number
 * @min 1
 * @default 5
 *
 * @param gain
 * @text Gagné : la mise ×
 * @type number
 * @decimals 1
 * @min 1
 * @default 2
 * @desc Ce qu'il reçoit s'il gagne (la mise est payée en pariant) : 2 = il double sa mise.
 *
 * @param chanceRendue
 * @text 🍀 Mise perdue rendue (%)
 * @type number
 * @min 0
 * @max 100
 * @default 25
 * @desc Le plus chanceux du groupe : une mise perdue lui revient parfois.
 *
 * @param seuilEntier
 * @text « Il tombe » : PV de l'ennemi au moins (%)
 * @type number
 * @min 0
 * @max 100
 * @default 50
 * @desc On parie sur l'ennemi le plus entier, et seulement s'il a au moins ces PV : pas de pari gagné d'avance.
 *
 * @param seuilDanger
 * @text « Personne ne tombe » : un héros sous (%)
 * @type number
 * @min 0
 * @max 100
 * @default 35
 * @desc Ce pari n'est proposé que si un héros au combat est sous ces PV.
 *
 * @param sonPari
 * @text Son du pari gagné
 * @type file
 * @dir audio/se/
 * @default Coin
 *
 * @help
 * ============================================================================
 * LES JEUX DE LUDWING (v1.0, 2026-12-07)
 * ============================================================================
 * JOKO, sur les pistes de ludwing (L-A, L-B), puis sur leur détail : « Oui tout ».
 * Le stratège, pas le plus fort : il lit, il parie, il fait jouer l'ennemi pour lui.
 *
 * ─── LE JEU D'OMBRES ─────────────────────────────────────────────────────────
 * « Rune de Lien : Le Jeu d'Ombres » (1333, sa branche de l'âme, part tout de
 * suite) lie son ombre à un ennemi : 🌑 Lié. Dès le tour suivant, et pendant
 * 3 tours, cet ennemi ne choisit plus : il joue juste après ludwing et refait
 * son geste.
 *   ludwing frappe un ennemi        → il frappe ce même ennemi (son allié), de
 *                                     sa propre attaque ;
 *   ludwing frappe l'ennemi lié     → il se frappe lui-même ;
 *   ludwing frappe tout le groupe   → il frappe un de ses alliés au hasard ;
 *   ludwing se garde                → il se garde ;
 *   ludwing soigne, écrit, dépense  → il ne fait rien ;
 *   ludwing n'a pas joué            → le lien casse : il joue comme avant.
 * Le prix : 2 âmes (la fiche, <Ames: 2>) pour le lien et le premier tour, puis
 * 1 âme (coutTour) au début de chaque tour d'après ; sans âme, le lien casse.
 * Dans le Domaine, tout est gratuit. Un seul ennemi lié à la fois.
 * Un boss casse le lien après 1 tour (toursBoss) et n'imite que ses coups :
 * s'il ne frappe pas, le boss joue comme avant (jamais une action perdue).
 * À l'écran : l'état 🌑 Lié (les tours qu'il reste), au-dessus de l'ennemi à la
 * saisie « 🌑 Il imitera ludwing », dans la liste de ludwing un signe
 * (« 🌑 frappe », « 🌑 rien ») et l'aide qui le dit en clair.
 *
 * ─── LE PARI ─────────────────────────────────────────────────────────────────
 * « 🎲 Parier », dans ses ordres avant la Garde : il ne prend pas son tour, une
 * fois par tour. Jusqu'à trois paris, sur ce qu'il peut lire :
 *   « Ils vont me viser »       un ennemi le vise, lui seul, ce tour-ci (les
 *                                Vannes, son rage-bait, l'y aident) ;
 *   « (ennemi) tombe ce tour »  l'ennemi le plus entier (au moins seuilEntier %) ;
 *   « Personne ne tombe »       proposé si un héros est sous seuilDanger %.
 * La mise (← →) : 1 à 5 âmes, payée en pariant. Gagné : il reçoit la mise × 2.
 * Perdu : 🍀 une fois sur quatre, la mise lui revient. Dans le Domaine, la mise
 * de 5 est offerte. Réglé à la fin du tour (ou à la fin du combat).
 *
 * Pour un banc : window.LesJeuxDeLudwing (lier, lie, imiter, geste, paris,
 * parier, pari, regler, reglages, _eteint).
 */

(function () {
    'use strict';
    var P = PluginManager.parameters('LesJeuxDeLudwing');
    var R = PluginManager.parameters('LeRegistre') || {};
    function nb(k, d) { var v = parseFloat(P[k]); return isNaN(v) ? d : v; }
    function oui(k) { return String(P[k] === undefined || P[k] === '' ? 'true' : P[k]) !== 'false'; }

    var PORTEUR = parseInt(R.porteur, 10) || 3, VAR = parseInt(R.varAmes, 10) || 15, DOMAINE = parseInt(R.etatDomaine, 10) || 198;
    var OMBRE = oui('ombre'), SKILL = nb('competenceOmbre', 1333), ETAT = nb('etatLie', 283);
    var COUT_TOUR = nb('coutTour', 1), TOURS = nb('toursMax', 3), TOURS_BOSS = nb('toursBoss', 1);
    var PARI = oui('pari'), NOM_PARIER = String(P.nomParier || '🎲 Parier'), MISE_MAX = nb('miseMax', 5), GAIN = nb('gain', 2);
    var CHANCE = nb('chanceRendue', 25), SEUIL_ENTIER = nb('seuilEntier', 50) / 100, SEUIL_DANGER = nb('seuilDanger', 35) / 100;
    var SON_PARI = String(P.sonPari === undefined ? 'Coin' : P.sonPari);
    var NOIR = '#b090e0', VIOLET = '#c8a0ff', GRIS = '#a0a0a0', OR = '#ffd870';

    //=========================================================================
    // OUTILS
    //=========================================================================
    function lui() { return $gameActors ? $gameActors.actor(PORTEUR) : null; }
    function estLui(b) { return !!(b && b.isActor && b.isActor() && b.actorId() === PORTEUR); }
    function enCombat() { return !!($gameParty && $gameParty.inBattle()); }
    function ames() { return $gameVariables ? $gameVariables.value(VAR) : 0; }
    function enDomaine() { var l = lui(); return !!(l && l.isStateAffected(DOMAINE)); }
    function tour() { return $gameTroop ? $gameTroop.turnCount() : 0; }
    function eteint() { return !!window.LesJeuxDeLudwing._eteint; }
    function ajouter(n, pourquoi) {
        if (!n) { return; }
        if (window.Registre && Registre.ajouter) { Registre.ajouter(n, pourquoi); }
        else { $gameVariables.setValue(VAR, Math.max(0, ames() + n)); }
    }
    function journal(txt) {
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w) { w.push('addText', txt); w.push('wait'); }
    }
    function annonce(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, texte, couleur || '#ffffff'); }
    }
    function son(nom, vol) { if (nom) { AudioManager.playSe({ name: nom, volume: vol || 90, pitch: 100, pan: 0 }); } }
    function estBoss(e) {
        var n = (e && e.enemy && e.enemy() && e.enemy().note) || '';
        return /<\s*Rang\s*:\s*S\s*>/i.test(n) || /<\s*(Meca\w*|Phases)\s*:/i.test(n) || /<\s*Boss\s*>/i.test(n);
    }
    function prixAmes(it) { return it && it.meta && it.meta.Ames !== undefined ? (parseInt(String(it.meta.Ames).trim(), 10) || 0) : 0; }
    function nomCourt(it) { var n = it ? String(it.name) : ''; var i = n.lastIndexOf(' : '); return i >= 0 ? n.slice(i + 3) : n; }
    function nomAmes(n) { return n + ' âme' + (n > 1 ? 's' : ''); }
    function frappe(action) {
        var it = action && action.item();
        return !!(it && action.isForOpponent() && [1, 2, 5, 6].indexOf(it.damage.type) >= 0);
    }

    window.LesJeuxDeLudwing = { _eteint: false };

    //=========================================================================
    // LE PRIX EN ÂMES (<Ames: n>) — dans le Domaine, tout est gratuit
    //=========================================================================
    var _conditions = Game_BattlerBase.prototype.meetsSkillConditions;
    Game_BattlerBase.prototype.meetsSkillConditions = function (skill) {
        if (!_conditions.call(this, skill)) { return false; }
        var p = prixAmes(skill);
        if (p > 0 && estLui(this)) { return enCombat() && (enDomaine() || ames() >= p); }
        return true;
    };
    var _paie = Game_BattlerBase.prototype.paySkillCost;
    Game_BattlerBase.prototype.paySkillCost = function (skill) {
        _paie.call(this, skill);
        var p = prixAmes(skill);
        if (p > 0 && estLui(this) && !enDomaine()) { ajouter(-p, nomCourt(skill)); }
    };

    //=========================================================================
    // LE JEU D'OMBRES
    //=========================================================================
    function lie(e) { return !!(OMBRE && !eteint() && e && e._ombre && e.isAlive && e.isAlive()); }
    /** Ce tour-ci (ou celui qu'on prépare à la saisie), il imite. */
    function imiteCeTour(e, t) { return lie(e) && (t === undefined ? tour() : t) > e._ombre.depuis; }
    function compteur(e) {
        if (e && e.setStateCounter && e.isStateAffected(ETAT)) { e.setStateCounter(ETAT, e._ombre ? e._ombre.reste : 0); }
    }
    function lier(e) {
        if (!e || !e.isEnemy || !e.isEnemy() || !e.isAlive()) { return false; }
        $gameTroop.members().forEach(function (x) { if (x !== e && x._ombre) { casser(x, null); } });
        var boss = estBoss(e);
        e._ombre = { depuis: tour(), reste: boss ? TOURS_BOSS : TOURS, boss: boss };
        if (e._ombre.reste <= 0) { e._ombre = null; annonce(e, '🌑 Il ne se laisse pas lier', GRIS); return false; }
        if (!e.isStateAffected(ETAT)) { e.addNewState(ETAT); }
        compteur(e);
        annonce(e, '🌑 Lié · ' + e._ombre.reste + ' t.', NOIR);
        journal('\\C[27]🌑 L\'ombre de ludwing se lie à ' + e.name() + '.\\C[0]');
        son('Darkness1', 80);
        return true;
    }
    function casser(e, pourquoi) {
        if (!e) { return; }
        e._ombre = null;
        if (e.isStateAffected(ETAT)) { e.removeState(ETAT); }
        if (pourquoi && e.isAlive()) { annonce(e, pourquoi, GRIS); journal('\\C[8]' + pourquoi + ' (' + e.name() + ').\\C[0]'); }
    }
    function lies() { return $gameTroop ? $gameTroop.members().filter(lie) : []; }

    // La rune touche : le lien.
    var _appliquer = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _appliquer.call(this, target);
        var it = this.item();
        if (OMBRE && !eteint() && it && it.meta && it.meta.JeuDOmbres && target && target.isEnemy && target.isEnemy() && target.result().isHit()) {
            lier(target);
        }
    };

    // Son geste : ce que ludwing fait ce tour-ci, retenu quand il agit. Et le Pari « Ils vont me viser ».
    var _debutAction = BattleManager.startAction;
    BattleManager.startAction = function () {
        _debutAction.apply(this, arguments);
        var s = this._subject, a = this._action, cibles = this._allTargets || this._targets || [];
        if (!s || !a || !a.item()) { return; }
        if (estLui(s)) {
            var g = { tour: tour(), k: 'rien', cible: null };
            if (a.isGuard()) { g.k = 'garde'; }
            else if (frappe(a)) {
                if (a.isForOne() && !a.isForRandom()) { g.k = 'frappe'; g.cible = cibles[0] || null; } else { g.k = 'tous'; }
            }
            $gameTroop._ombreGeste = g;
        }
        var p = $gameTroop._pari;
        if (p && p.tour === tour() && p.k === 'vise' && s.isEnemy && s.isEnemy() && a.isForOne() && cibles.some(estLui)) { p.vise = true; }
    };

    /** L'ennemi frappé par l'ombre : la cible de ludwing (lui-même compris), sinon un de ses alliés, sinon lui. */
    function cibleOmbre(e, g) {
        if (g.k === 'frappe' && g.cible && g.cible.isEnemy && g.cible.isEnemy() && g.cible.isAlive()) { return g.cible; }
        var autres = $gameTroop.aliveMembers().filter(function (x) { return x !== e; });
        return autres.length ? autres[Math.randomInt(autres.length)] : e;
    }
    /** Au moment où il agit : il refait le geste de ludwing. */
    function imiter(e) {
        if (!imiteCeTour(e)) { return; }
        var g = $gameTroop._ombreGeste;
        if (!g || g.tour !== tour()) { casser(e, '🌑 Le lien casse'); return; }
        var coup = g.k === 'frappe' || g.k === 'tous';
        if (e._ombre.boss && !coup) { annonce(e, '🌑 Il résiste', GRIS); return; }
        if (!e.canMove()) { return; }
        e.clearActions();
        var act;
        if (g.k === 'garde') {
            act = new Game_Action(e); act.setGuard(); e._actions = [act];
            annonce(e, '🌑 Il imite ludwing · garde', NOIR);
        } else if (coup) {
            var c = cibleOmbre(e, g);
            act = new Game_Action(e); act.setAttack(); act._ombreCible = c; e._actions = [act];
            annonce(e, '🌑 Il imite ludwing · → ' + (c === e ? 'lui-même' : c.name()), NOIR);
        } else {
            annonce(e, '🌑 Il imite ludwing · rien', NOIR);
        }
        e._ombreImite = tour();
    }
    // Le dernier mot au moment d'agir (après l'IA de Yanfly et LeMarqueSeLit : ce plugin est chargé après eux).
    var _suivant = BattleManager.getNextSubject;
    BattleManager.getNextSubject = function () {
        var b = _suivant.apply(this, arguments);
        if (b && b.isEnemy && b.isEnemy() && OMBRE && !eteint()) { try { imiter(b); } catch (err) { console.error(err); } }
        return b;
    };
    // Le coup de l'ombre vise un ennemi.
    var _cibles = Game_Action.prototype.makeTargets;
    Game_Action.prototype.makeTargets = function () {
        var c = this._ombreCible;
        if (c) {
            var s = this.subject();
            if (!c.isAlive()) { c = cibleOmbre(s, { k: 'tous' }); }
            return [c];
        }
        return _cibles.call(this);
    };
    // Il joue juste après ludwing.
    var _ordres = BattleManager.makeActionOrders;
    BattleManager.makeActionOrders = function () {
        _ordres.apply(this, arguments);
        if (!OMBRE || eteint()) { return; }
        var L = this._actionBattlers || [], l = lui();
        lies().forEach(function (e) {
            if (!imiteCeTour(e)) { return; }
            var i = L.indexOf(e);
            if (i < 0 || L.indexOf(l) < 0) { return; }
            L.splice(i, 1);
            L.splice(L.indexOf(l) + 1, 0, e);
        });
    };
    // Au début d'un tour d'imitation (après le premier) : 1 âme, ou le lien casse.
    var _tourPlus = Game_Troop.prototype.increaseTurn;
    Game_Troop.prototype.increaseTurn = function () {
        _tourPlus.apply(this, arguments);
        if (!OMBRE || eteint() || !enCombat()) { return; }
        var t = tour();
        lies().forEach(function (e) {
            if (t <= e._ombre.depuis + 1 || COUT_TOUR <= 0 || enDomaine()) { return; }
            if (ames() >= COUT_TOUR) { ajouter(-COUT_TOUR, 'le jeu d\'ombres'); }
            else { casser(e, '🌑 Plus d\'âme : le lien casse'); }
        });
    };
    // À la fin d'un tour d'imitation : un tour de moins.
    var _finTour = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        var t = tour();
        if (OMBRE && !eteint() && $gameTroop._ombreFin !== t) {
            $gameTroop._ombreFin = t;
            lies().forEach(function (e) {
                if (t <= e._ombre.depuis) { return; }
                e._ombre.reste--;
                if (e._ombre.reste <= 0) { casser(e, '🌑 L\'ombre le lâche'); } else { compteur(e); }
            });
        }
        regler(false);
        return _finTour.apply(this, arguments);
    };
    // À la saisie : au-dessus de lui, ce qu'il fera (à la place de ce que LeMarqueSeLit lirait).
    var _saisie = BattleManager.startInput;
    BattleManager.startInput = function () {
        _saisie.apply(this, arguments);
        var l = lui();
        if (l) { l._pariPose = false; }
        lies().forEach(function (e) { if (imiteCeTour(e, tour() + 1)) { e._lu = null; } });
    };
    if (window.LeMarqueSeLit && LeMarqueSeLit.texte) {
        var _texte = LeMarqueSeLit.texte;
        LeMarqueSeLit.texte = function (e) {
            if (OMBRE && !eteint() && imiteCeTour(e, tour() + 1)) { return e._ombre.boss ? '🌑 Il imitera ses coups' : '🌑 Il imitera ludwing'; }
            return _texte.apply(this, arguments);
        };
    }
    // Une partie déjà commencée : il l'apprend au premier combat, s'il a le niveau.
    var _debutCombat = BattleManager.setup;
    BattleManager.setup = function () {
        _debutCombat.apply(this, arguments);
        var l = lui(), cl = l && l.currentClass();
        if (!OMBRE || !l || !cl || l.isLearnedSkill(SKILL)) { return; }
        if (cl.learnings.some(function (x) { return x.skillId === SKILL && x.level <= l.level; })) { l.learnSkill(SKILL); }
    };

    /** Ce que l'ennemi lié fera si ludwing lance ceci : [{ t, c, ton, aide }]. */
    function signesOmbre(a, it) {
        if (!OMBRE || eteint() || !enCombat() || !estLui(a) || !it || !DataManager.isSkill(it)) { return []; }
        var r = [], p = prixAmes(it);
        if (p > 0) {
            if (enDomaine()) { r.push({ t: '✦ gratuit', c: '#e8c8ff', ton: 27, aide: '👑 Domaine : le lien est offert, et ses tours aussi.' }); }
            else if (ames() >= p) { r.push({ t: '✦ −' + p, c: VIOLET, ton: 27, aide: '✦ ' + nomAmes(p) + ' (le lien et son premier tour), puis ' + nomAmes(COUT_TOUR) + ' par tour · ' + TOURS + ' tours · un boss : ' + TOURS_BOSS }); }
            else { r.push({ t: '✦ ' + ames() + '/' + p, c: GRIS, ton: 8, aide: '✦ Il faut ' + nomAmes(p) + ' (' + ames() + ').' }); }
            return r;
        }
        var e = lies().filter(function (x) { return imiteCeTour(x, tour() + 1); })[0];
        if (!e) { return r; }
        var act = new Game_Action(a); act.setSkill(it.id);
        if (frappe(act)) {
            var seul = act.isForOne() && !act.isForRandom();
            r.push({ t: '🌑 frappe', c: NOIR, ton: 27, aide: '🌑 ' + e.name() + ' frappera ' + (seul ? 'ta cible (lui-même, si c\'est lui)' : 'un de ses alliés') + ', de sa propre attaque.' });
        } else if (e._ombre.boss) {
            r.push({ t: '🌑 il joue', c: GRIS, ton: 8, aide: '🌑 Un boss n\'imite que tes coups : ' + e.name() + ' jouera comme avant.' });
        } else {
            r.push({ t: '🌑 rien', c: NOIR, ton: 27, aide: '🌑 ' + e.name() + ' ne fera rien (il mime dans le vide).' });
        }
        return r;
    }

    if (typeof Window_SkillList !== 'undefined') {
        var avecRegistre = function (a, it) {
            return !!(window.Registre && Registre.signes && Registre.signes(a, it).filter(function (x) { return x.liste !== false; }).length);
        };
        if (Window_SkillList._signes) {
            Window_SkillList._signes.push(function (a, it) { var g = signesOmbre(a, it)[0]; return g ? g.t : ''; });
        }
        var _dessine = Window_SkillList.prototype.drawItem;
        Window_SkillList.prototype.drawItem = function (index) {
            _dessine.call(this, index);
            var it = this._data && this._data[index], g = signesOmbre(this._actor, it)[0];
            if (!g || avecRegistre(this._actor, it)) { return; }
            var rc = this.itemRect(index), fs = this.contents.fontSize;
            var place = Math.max(this.costWidth(), this.textWidth('0000MP')) + Window_Base._iconWidth + 10;
            var fin = rc.x + rc.width - place - 100;
            var taille = this.tailleDuSigne ? this.tailleDuSigne(g.t, fin) : 16;
            if (!taille) { return; }
            this.contents.fontSize = taille;
            this.changeTextColor(g.c);
            this.drawText(g.t, fin - this.textWidth(g.t), rc.y, this.textWidth(g.t) + 4, 'left');
            this.contents.fontSize = fs;
            this.resetTextColor();
        };
        var _boot = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () {
            _boot.apply(this, arguments);
            if (Window_SkillList.prototype._aideDesJeux) { return; }
            var _aide = Window_SkillList.prototype.updateHelp;
            Window_SkillList.prototype.updateHelp = function () {
                _aide.call(this);
                var sg = signesOmbre(this._actor, this.item()), h = this._helpWindow;
                if (!sg.length || !h || avecRegistre(this._actor, this.item())) { return; }
                var l = String(h._text || '').split('\n'), g = sg[0];
                var ligne = '\\C[' + g.ton + ']' + g.aide + '\\C[0]';
                if (g.aide.length > 44) { ligne = '\\FS[' + Math.max(12, Math.floor(28 * 44 / g.aide.length)) + ']' + ligne + '\\FS[' + h.standardFontSize() + ']'; }
                h.setText(l[0] + '\n' + ligne);
            };
            Window_SkillList.prototype._aideDesJeux = true;
        };
    }

    //=========================================================================
    // LE PARI
    //=========================================================================
    /** L'ennemi le plus entier (au moins seuilEntier de ses PV). */
    function plusEntier() {
        var l = $gameTroop.aliveMembers().filter(function (e) { return e.hpRate() >= SEUIL_ENTIER; });
        l.sort(function (x, y) { return (y.hpRate() - x.hpRate()) || (y.hp - x.hp); });
        return l[0] || null;
    }
    function enDanger() {
        return $gameParty.battleMembers().some(function (a) { return a.isAlive() && a.hpRate() <= SEUIL_DANGER; });
    }
    /** Les paris qu'il peut lire maintenant. */
    function paris() {
        var r = [{ k: 'vise', nom: 'Ils vont me viser', aide: 'Gagné si un ennemi le vise, lui seul, ce tour-ci. Ses Vannes l\'y aident.' }];
        var x = plusEntier();
        if (x) { r.push({ k: 'tombe', cible: x, nom: x.name() + ' tombe ce tour', aide: 'Gagné si ' + x.name() + ' (' + Math.round(x.hpRate() * 100) + ' % de ses PV) tombe avant la fin du tour.' }); }
        if (enDanger()) { r.push({ k: 'debout', nom: 'Personne ne tombe', aide: 'Gagné si aucun héros ne tombe ce tour-ci.' }); }
        return r;
    }
    function misePossible() { return enDomaine() ? MISE_MAX : Math.min(MISE_MAX, ames()); }
    function pariDuTour() { var p = $gameTroop && $gameTroop._pari; return p && p.tour === tour() + 1 && !p.regle ? p : null; }
    function montrerPari(a) { return PARI && !eteint() && enCombat() && estLui(a); }
    function peutParier(a) { return montrerPari(a) && !pariDuTour() && a.canMove() && misePossible() > 0; }
    function nomOrdre() {
        var p = pariDuTour();
        return p ? '🎲 ' + (p.k === 'vise' ? 'Me viser' : p.k === 'tombe' ? 'Il tombe' : 'Debout') + ' · ' + p.mise : NOM_PARIER;
    }
    function parier(k, mise) {
        var l = lui(), b = paris().filter(function (x) { return x.k === k; })[0], max = misePossible();
        if (!l || !b || pariDuTour() || max <= 0) { return false; }
        var offert = enDomaine();
        mise = offert ? MISE_MAX : Math.max(1, Math.min(max, mise || 1));
        if (!offert) { ajouter(-mise, 'le Pari'); }
        $gameTroop._pari = {
            tour: tour() + 1, k: k, cible: b.cible || null, nom: b.nom, mise: mise, offert: offert,
            vise: false, mort: false, regle: false,
            vivants: $gameParty.battleMembers().filter(function (x) { return x.isAlive(); })
        };
        annonce(l, '🎲 ' + b.nom + ' · ' + (offert ? nomAmes(mise) + ' offertes' : nomAmes(mise)), OR);
        journal('\\C[17]🎲 ludwing parie ' + nomAmes(mise) + ' : « ' + b.nom + ' ».\\C[0]');
        son('Coin', 60);
        return true;
    }
    function gagne(p) {
        if (p.k === 'vise') { return !!p.vise; }
        if (p.k === 'tombe') { return !!(p.cible && !p.cible.isAlive()); }
        return !p.mort && p.vivants.every(function (x) { return x.isAlive(); });
    }
    /** Réglé à la fin de son tour (fin = la fin du combat : un tour qui n'a pas fini). */
    function regler(fin) {
        var p = $gameTroop && $gameTroop._pari, l = lui();
        if (!p || p.regle || (!fin && p.tour !== tour())) { return null; }
        if (fin && p.tour > tour()) { p.regle = true; if (!p.offert) { ajouter(p.mise, 'le Pari, pas joué'); } return 'rendu'; }
        p.regle = true;
        if (gagne(p)) {
            var g = Math.round(p.mise * GAIN);
            ajouter(g, 'le Pari gagné');
            annonce(l, '🎲 Gagné · +' + g, OR);
            son(SON_PARI, 90);
            return 'gagne';
        }
        if (!p.offert && Math.random() * 100 < CHANCE) {
            ajouter(p.mise, '🍀 la mise revient');
            annonce(l, '🍀 La mise revient', '#a0ffa0');
            return 'rendu';
        }
        annonce(l, '🎲 Perdu · ' + (p.offert ? 'rien' : nomAmes(p.mise)), GRIS);
        return 'perdu';
    }
    var _mort = Game_BattlerBase.prototype.die;
    Game_BattlerBase.prototype.die = function () {
        _mort.apply(this, arguments);
        var p = enCombat() && this.isActor && this.isActor() && $gameTroop._pari;
        if (p && !p.regle && p.tour === tour()) { p.mort = true; }
    };
    ['processVictory', 'processDefeat', 'processAbort'].forEach(function (f) {
        var avant = BattleManager[f];
        if (!avant) { return; }
        BattleManager[f] = function () { try { regler(true); } catch (e) { console.error(e); } return avant.apply(this, arguments); };
    });

    var _ordreGarde = Window_ActorCommand.prototype.addGuardCommand;
    Window_ActorCommand.prototype.addGuardCommand = function () {
        var a = this._actor;
        if (a && montrerPari(a)) { this.addCommand(nomOrdre(), 'pariLudwing', peutParier(a)); }
        _ordreGarde.call(this);
    };
    var _ordres2 = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function () {
        _ordres2.call(this);
        this._actorCommandWindow.setHandler('pariLudwing', this.commandePari.bind(this));
    };

    function Window_Pari() { this.initialize.apply(this, arguments); }
    Window_Pari.prototype = Object.create(Window_Command.prototype);
    Window_Pari.prototype.constructor = Window_Pari;
    Window_Pari.prototype.windowWidth = function () { return 520; };
    Window_Pari.prototype.numVisibleRows = function () { return Math.max(1, Math.min(3, this.maxItems())); };
    Window_Pari.prototype.standardBackOpacity = function () { return 255; };
    Window_Pari.prototype.makeCommandList = function () {
        var moi = this;
        paris().forEach(function (b) { moi.addCommand(b.nom, 'pari', true, b); });
    };
    Window_Pari.prototype.drawItem = function (index) {
        var r = this.itemRectForText(index), droite = '×' + String(GAIN).replace('.', ',');
        this.resetTextColor();
        this.drawText('🎲 ' + this.commandName(index), r.x, r.y, r.width - 60);
        this.changeTextColor(OR);
        this.drawText(droite, r.x + r.width - 60, r.y, 60, 'right');
        this.resetTextColor();
    };
    Window_Pari.prototype.ouvrir = function () {
        var max = misePossible();
        this._mise = enDomaine() ? MISE_MAX : Math.max(1, Math.min(max, 3));
        this.refresh();
        this.height = this.fittingHeight(this.numVisibleRows());
        this.createContents(); this.refresh();
        var h = this._helpWindow;
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = h ? h.y + h.height + 8 : (Graphics.boxHeight - this.height) / 2;
        this.select(0); this.show(); this.open(); this.activate();
    };
    Window_Pari.prototype.changerMise = function (d) {
        var max = misePossible(), m = enDomaine() ? MISE_MAX : Math.max(1, Math.min(max, (this._mise || 1) + d));
        if (m !== this._mise) { this._mise = m; SoundManager.playCursor(); this.updateHelp(); }
    };
    Window_Pari.prototype.cursorRight = function () { this.changerMise(1); };
    Window_Pari.prototype.cursorLeft = function () { this.changerMise(-1); };
    Window_Pari.prototype.updateHelp = function () {
        var h = this._helpWindow, b = this.currentExt();
        if (!h || !b) { return; }
        var m = this._mise || 1, dom = enDomaine();
        h.setText(b.aide + '\n' + (dom ? '👑 Domaine : ' + nomAmes(m) + ' offertes' : 'Mise : ◂ ' + m + ' ▸ ' + (m > 1 ? 'âmes' : 'âme') + ' (← →)') +
            ' · gagné +' + Math.round(m * GAIN) + (dom ? '' : ' · perdu −' + m + ' (🍀 ' + CHANCE + ' %)') + ' · ne prend pas son tour');
    };
    Scene_Battle.prototype.commandePari = function () {
        var a = BattleManager.actor(), w = this._fenetrePari;
        if (!a || !w || !peutParier(a)) { this._actorCommandWindow.activate(); return; }
        this._actorCommandWindow.deactivate();
        w.ouvrir();
        this._helpWindow.show(); w.updateHelp();
    };
    Scene_Battle.prototype.pariOk = function () {
        var w = this._fenetrePari, b = w.currentExt();
        if (b) { parier(b.k, w._mise); }
        this.pariFin();
    };
    Scene_Battle.prototype.pariFin = function () {
        var w = this._fenetrePari, c = this._actorCommandWindow, i = c.index();
        w.deactivate(); w.hide(); w.close(); this._helpWindow.hide();
        c.refresh(); c.select(Math.max(0, Math.min(i, c.maxItems() - 1))); c.activate();
        if (!BattleManager.actor()) { c.deactivate(); }
    };
    var _fenetres = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetres.call(this);
        var w = this._fenetrePari = new Window_Pari(0, 0);
        w.setHandler('pari', this.pariOk.bind(this));
        w.setHandler('cancel', this.pariFin.bind(this));
        w.setHelpWindow(this._helpWindow);
        w.deactivate(); w.hide();
        this.addWindow(w);
    };
    // Tant qu'on parie, c'est elle la fenêtre de saisie (sinon MV rouvre les ordres derrière : CLAUDE.md §7).
    var _saisieActive = Scene_Battle.prototype.isAnyInputWindowActive;
    Scene_Battle.prototype.isAnyInputWindowActive = function () {
        return !!(this._fenetrePari && this._fenetrePari.active) || _saisieActive.call(this);
    };

    //=========================================================================
    // Pour les bancs
    //=========================================================================
    var J = window.LesJeuxDeLudwing;
    J.lier = lier;
    J.lie = lie;
    J.casser = function (e) { casser(e, null); };
    J.imite = imiteCeTour;
    J.imiter = imiter;
    J.geste = function () { return $gameTroop._ombreGeste || null; };
    J.signes = signesOmbre;
    J.paris = function () { return paris().map(function (b) { return { k: b.k, nom: b.nom, cible: b.cible ? b.cible.index() : -1 }; }); };
    J.parier = parier;
    J.pari = function () { return $gameTroop._pari || null; };
    J.regler = regler;
    J.peutParier = function () { var l = lui(); return l ? peutParier(l) : false; };
    J.Window_Pari = Window_Pari;
    J.reglages = function () {
        return { competence: SKILL, etat: ETAT, coutTour: COUT_TOUR, tours: TOURS, toursBoss: TOURS_BOSS,
                 miseMax: MISE_MAX, gain: GAIN, chance: CHANCE, seuilEntier: SEUIL_ENTIER, seuilDanger: SEUIL_DANGER };
    };
})();
