//=============================================================================
// FamillesDeCapacites.js — v1.2  ·  Une famille, une ligne ; un groupe, une ligne
// RPG Maker MV   ·   by JOKO
//   À charger APRÈS YEP_SkillCore et OrbeDesCapacites.
//=============================================================================
/*:
 * @plugindesc v1.2 ■ En combat, les compétences qui font la même chose ne
 * tiennent qu'une ligne : la meilleure que le héros puisse lancer.
 * @author JOKO
 *
 * @param actif
 * @text Replier les familles ?
 * @type boolean
 * @on Oui — une ligne par famille
 * @off Non — tout s'affiche
 * @default true
 *
 * @param marque
 * @text Marque affichée sur une ligne repliée
 * @type string
 * @default  ×
 * @desc Collé après le nom : «  Le Point Final ×5 ». Vide = aucune marque.
 *
 * @param dansLeMenu
 * @text Replier aussi hors combat ?
 * @type boolean
 * @on Oui
 * @off Non — l'arbre montre tout
 * @default false
 * @desc L'Orbe des Capacités montre TOUJOURS tout : c'est l'arbre, il doit être complet.
 *
 * @param groupes
 * @text Une ligne par Voie et par élément (combat)
 * @type boolean
 * @on Oui — ← → passe d'une technique à l'autre
 * @off Non — chaque technique a sa ligne
 * @default true
 * @desc JOKO, 2026-12-04 : « Par Voie et par élément ». Les arts d'une même Voie, les Paroles d'un même élément, les runes d'un même signe tiennent une ligne.
 *
 * @param nomsCourts
 * @text Ligne groupée : « Voie · nom »
 * @type boolean
 * @default true
 * @desc Sur une ligne groupée, « Troisième art de l'Éclair : Trois Fois Avant Lui » s'écrit « Éclair · Trois Fois Avant Lui » (la branche dit déjà Voies / Paroles / Runes). Les fiches ne changent pas.
 *
 * @param ordresRanges
 * @text Les ordres à seiryu rangés (combat)
 * @type boolean
 * @on Oui — les postures sur une ligne, chaque ordre avec son geste
 * @off Non — une ligne par ordre
 * @default true
 * @desc JOKO, 2026-12-04 : « Ranger comme G1 ». Les trois postures tiennent une ligne (la posture actuelle ✓, grisée) ; « Avatar — Étau » et « Étau de l'Armure » (le même geste) aussi.
 *
 * @param nomOrdres
 * @text Nom de la branche des ordres à seiryu (combat)
 * @type string
 * @default seiryu
 * @desc JOKO, 2026-12-04 : « seiryu ». À l'écran seulement : le type 21 garde son nom dans la base. Vide = le nom de la base.
 *
 * @param lignesEnCombat
 * @text Lignes visibles du menu de capacités en combat
 * @type number
 * @min 4
 * @max 13
 * @default 9
 * @desc YEP (« Lower Windows ») en montrait 4. JOKO, 2026-10-23 : « OUI A TOUT » — agrandir. 4 = comme avant.
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  UNE FAMILLE, UNE LIGNE                                              by JOKO
 * ═══════════════════════════════════════════════════════════════════════════
 *  LE PROBLÈME, MESURÉ
 *  ───────────────────
 *  Au niveau 89, un héros ouvre son menu de combat sur 73 à 95 compétences.
 *  Vesper a DOUZE attaques physiques mono-cible qui ne diffèrent que par leur
 *  multiplicateur, de ×2.9 à ×21. Douze lignes pour une seule décision.
 *  La branche « capacité » porte à elle seule 44 à 66 entrées selon le héros.
 *
 *  CE QU'ON FAIT
 *  ─────────────
 *  On ne supprime RIEN (règle 3 du projet). Les compétences restent apprises,
 *  restent dans la classe, restent dans l'arbre. On les RANGE :
 *
 *      Deux compétences sont de la même FAMILLE quand, du point de vue du
 *      joueur, choisir l'une ou l'autre revient au même —
 *      même branche · même portée · même nature (dégât/soin/drain) ·
 *      même élément · mêmes états posés · même art (le prix : PM, PT ou
 *      PV) · même verbe des trois arts. « ᛟ Activer » ne se replie jamais.
 *
 *  En combat, chaque famille ne montre qu'une ligne : LA MEILLEURE QUE LE
 *  HÉROS PEUT LANCER MAINTENANT. Pas seulement la plus forte — celle qu'il
 *  peut payer. Sans ça, un héros à court de PT verrait une ligne grisée et
 *  plus rien derrière, alors qu'il a trois versions moins chères sous la main.
 *
 *  L'ARBRE, LUI, MONTRE TOUT. L'Orbe des Capacités reste complet : c'est là
 *  qu'on regarde ce qu'on possède. Le menu de combat, c'est là qu'on joue.
 *
 *  POUR SORTIR UNE COMPÉTENCE DE SA FAMILLE
 *  ────────────────────────────────────────
 *  Sur la compétence (Note) :   <HorsFamille>
 *  Elle garde sa ligne à elle, quoi qu'il arrive. À poser sur ce qui est
 *  unique même si les chiffres se ressemblent.
 *
 *  SCRIPT :  Familles.de(acteur, skill)  → les compétences de sa famille
 *            Familles.compte(acteur)     → {avant, apres} pour un menu donné
 * ═══════════════════════════════════════════════════════════════════════════
 */
(function () {
    'use strict';

    var P = PluginManager.parameters('FamillesDeCapacites');
    // ⚠ Les booléens de PluginManager arrivent en TEXTE : String(false) vaut
    // « false », qui est truthy. On compare la chaîne, jamais la valeur.
    var ACTIF = String(P['actif'] || 'true') === 'true';
    var MARQUE = (P['marque'] === undefined ? ' ×' : String(P['marque']));
    var HORS_COMBAT = String(P['dansLeMenu'] || 'false') === 'true';
    var LIGNES = Math.max(4, Math.min(13, Number(P['lignesEnCombat'] || 9) || 9));
    var GROUPES = String(P['groupes'] || 'true') !== 'false';
    var NOMS_COURTS = String(P['nomsCourts'] || 'true') !== 'false';
    var ORDRES = String(P['ordresRanges'] || 'true') !== 'false';
    var NOM_ORDRES = P['nomOrdres'] === undefined ? 'seiryu' : String(P['nomOrdres']).trim();
    var TYPE_ORDRES = 21;                                    // les ordres à seiryu (SeiryuLeFamilier)

    /** Les états qu'une compétence pose — deux sorts qui empoisonnent et qui
     *  brûlent ne sont pas la même chose, même à dégâts égaux. */
    function etatsPoses(s) {
        return (s.effects || [])
            .filter(function (e) { return e.code === 21 || e.code === 22; })
            .map(function (e) { return e.code + ':' + e.dataId; })
            .sort().join(',');
    }

    /** Depuis les trois arts (2026-10-22/23), deux capacités aux mêmes chiffres ne reviennent plus au même :
     *  leur ART (le prix : PM, PT ou PV), leur VERBE (ce qu'elles font de plus) et « instantanée » changent
     *  la décision. Sans ça, « ᛟ Activer » se repliait sous une autre capacité sur soi, et une capacité à
     *  verbe sous sa voisine sans verbe. */
    var VERBES = ['Ouvre', 'Finit', 'Reprise', 'Sur', 'Entre', 'Grace', 'Immobile', 'Accumule', 'EclatNoir', 'Riposte',
                  'ApresRiposte', 'Lecture', 'Lache', 'Premier', 'NeufVoies', 'ToutOuRien', 'Leurre', 'Rythme',
                  'Reste', 'Assez', 'MotJuste', 'Suspend', 'Viens', 'Pars', 'Nomme', 'Avec', 'Encourage', 'Devant',
                  'Cercle', 'Referme', 'Sceau', 'Pret', 'Symbole', 'Appat', 'Rempart', 'DejaEcrit',
                  'SeiryuSuit', 'SurEngourdi', 'ADeux', 'ConfieFroid', 'APlace', 'ReprendFroid', 'Instantané'];
    function difference(s) {
        var m = s.meta || {};
        var art = window.LesTroisArts && LesTroisArts.art ? LesTroisArts.art(s) : '';
        var v = VERBES.filter(function (k) { return m[k] !== undefined; })
            .map(function (k) { return m[k] === true ? k : k + '=' + String(m[k]).trim(); });
        return art + '/' + v.join('+');
    }

    /** La clé de famille. Tout ce qui change la DÉCISION du joueur en fait partie. */
    function cle(s) {
        if (!s) { return null; }
        if (s.meta && s.meta.HorsFamille !== undefined) { return 'seul:' + s.id; }
        if (window.LEcrit && s.id === LEcrit.ACTIVER) { return 'seul:' + s.id; }
        var d = s.damage || {};
        return [s.stypeId, s.scope, d.type || 0, d.elementId || 0, etatsPoses(s), difference(s)].join('|');
    }

    /** Ce qui sert à classer les membres d'une famille : d'abord le niveau
     *  d'apprentissage voulu par JOKO, ensuite le multiplicateur de la formule. */
    var _niveaux = null;
    function niveauAppris(classId, skillId) {
        if (!_niveaux) {
            _niveaux = {};
            $dataClasses.forEach(function (c) {
                if (!c) { return; }
                _niveaux[c.id] = {};
                (c.learnings || []).forEach(function (l) {
                    var n = _niveaux[c.id][l.skillId];
                    if (n === undefined || l.level > n) { _niveaux[c.id][l.skillId] = l.level; }
                });
            });
        }
        return (_niveaux[classId] && _niveaux[classId][skillId]) || 0;
    }

    function facteur(s) {
        var f = String((s.damage || {}).formula || '');
        var m = f.match(/\*\s*([\d.]+)/g);
        if (!m) { return 0; }
        return m.reduce(function (t, x) { return t + parseFloat(x.replace('*', '')); }, 0);
    }

    function force(acteur, s) {
        return niveauAppris(acteur.currentClass().id, s.id) * 1000 + facteur(s);
    }

    var Familles = {
        /** Toutes les compétences connues du héros qui partagent la famille de s. */
        de: function (acteur, s) {
            var k = cle(s);
            return acteur.skills().filter(function (x) { return cle(x) === k; });
        },

        /** Parmi une liste, on garde un représentant par famille. */
        replier: function (acteur, liste) {
            var parFamille = {};
            liste.forEach(function (s) {
                var k = cle(s);
                (parFamille[k] = parFamille[k] || []).push(s);
            });
            var out = [];
            Object.keys(parFamille).forEach(function (k) {
                var g = parFamille[k];
                if (g.length === 1) { out.push(g[0]); return; }
                g.sort(function (a, b) { return force(acteur, b) - force(acteur, a); });
                // la meilleure QU'IL PEUT PAYER, sinon la meilleure tout court :
                // une famille ne doit jamais se refermer sur une ligne grisée.
                var choisie = g.filter(function (s) { return acteur.canUse(s); })[0] || g[0];
                choisie._familleTaille = g.length;
                out.push(choisie);
            });
            // on rend la liste dans l'ordre d'origine : le joueur a ses repères
            return liste.filter(function (s) { return out.indexOf(s) >= 0; });
        },

        compte: function (acteur) {
            var tout = acteur.skills();
            return { avant: tout.length, apres: this.replier(acteur, tout).length };
        }
    };
    window.Familles = Familles;

    //=========================================================================
    // Le menu de compétences — celui du combat, et celui du menu si demandé
    //=========================================================================
    var _makeItemList = Window_SkillList.prototype.makeItemList;
    Window_SkillList.prototype.makeItemList = function () {
        _makeItemList.call(this);
        if (!ACTIF || !this._actor || !this._data) { return; }
        // Hors combat, on ne replie que si JOKO l'a demandé : l'arbre doit
        // rester complet, c'est là qu'on regarde ce qu'on possède.
        if (!$gameParty.inBattle() && !HORS_COMBAT) { return; }
        this._data.forEach(function (s) { if (s) { s._familleTaille = 0; } });
        this._data = Familles.replier(this._actor, this._data);
    };

    // Le menu de capacités en combat : YEP le posait sur la fenêtre de statut, 4 lignes ; avec les verbes, un
    // héros y a jusqu'à 90 lignes. Il monte maintenant à `lignesEnCombat` (9), sans passer sous l'aide en haut.
    var _fenetreCapacites = Scene_Battle.prototype.createSkillWindow;
    Scene_Battle.prototype.createSkillWindow = function () {
        _fenetreCapacites.call(this);
        var w = this._skillWindow, aide = this._helpWindow;
        if (!w) { return; }
        var haut = aide ? aide.y + aide.height : 0;
        var h = Math.min(w.fittingHeight(LIGNES), Graphics.boxHeight - haut);
        if (h <= w.height) { return; }
        w.height = h;
        w.y = Graphics.boxHeight - h;
        w.createContents();
    };
    // Plus haute, elle passe sous les lignes posées au-dessus du statut (le Pacte, la Colère, le livre, la phrase,
    // seiryu) : elles s'écriraient sur la liste. Elles s'effacent tant qu'elle les couvre.
    var LIGNES_DU_BAS = ['_fenetrePacte', '_fenetreColere', '_fenetreLecture', '_fenetrePhrase', '_fenetreSeiryu'];
    var _majCombat = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function () {
        _majCombat.call(this);
        var sk = this._skillWindow, it = this._itemWindow, self = this;
        var haut = Infinity;
        [sk, it].forEach(function (f) { if (f && f.visible && f.openness > 0) { haut = Math.min(haut, f.y); } });
        LIGNES_DU_BAS.forEach(function (k) {
            var l = self[k];
            if (l) { l.visible = l.y + l.padding + 36 <= haut; }   // le bas de sa ligne de texte
        });
    };

    // La marque « ×5 » : on dit au joueur qu'il y a une famille derrière.
    var _drawItem = Window_SkillList.prototype.drawItem;
    Window_SkillList.prototype.drawItem = function (index) {
        _drawItem.call(this, index);
        if (!ACTIF || !MARQUE) { return; }
        var s = this._data && this._data[index];
        if (!s || !s._familleTaille || s._familleTaille < 2) { return; }
        var r = this.itemRect(index);
        // à gauche du coût, pour ne pas lui passer dessus — YEP_SkillCore le dessine en « 46MP » + son icône,
        // plus large que costWidth() : « 46MP×2 » se chevauchait. On réserve la place d'un coût à 4 chiffres.
        var place = Math.max(this.costWidth(), this.textWidth('0000MP')) + Window_Base._iconWidth + 10;
        var ancienne = this.contents.fontSize;
        this.contents.fontSize = 16;
        this.changeTextColor(this.textColor(8));
        this.drawText(MARQUE + s._familleTaille, r.x, r.y, r.width - place, 'right');
        this.contents.fontSize = ancienne;
        this.resetTextColor();
    };

    //=========================================================================
    // L'ARBRE dit ce qu'il fait — l'Orbe montre tout, et nomme la famille
    //=========================================================================
    // On n'y touche pas la liste : on ajoute seulement une ligne d'explication
    // sous le nœud, pour que le joueur comprenne pourquoi le combat en montre
    // moins que l'arbre.
    if (window.Window_Noeud_Info) {
        var _maj = Window_Noeud_Info.prototype.montrer;
        if (_maj) {
            Window_Noeud_Info.prototype.montrer = function (noeud) {
                _maj.call(this, noeud);
                try {
                    if (!ACTIF || !noeud || !noeud.skill || !this._acteur) { return; }
                    var g = Familles.de(this._acteur, noeud.skill);
                    if (g.length < 2) { return; }
                    var meilleure = g.slice().sort(function (a, b) {
                        return force(this._acteur, b) - force(this._acteur, a);
                    }.bind(this))[0];
                    var y = this.contentsHeight() - this.lineHeight();
                    this.contents.fontSize = 16;
                    this.changeTextColor(this.textColor(8));
                    this.drawText('famille de ' + g.length + ' — en combat, « ' +
                        meilleure.name.trim() + ' » les représente', 0, y, this.contentsWidth());
                    this.resetTextColor();
                } catch (e) { }
            };
        }
    }

    //=========================================================================
    // v1.1 — UN GROUPE, UNE LIGNE : par Voie et par élément (JOKO, 2026-12-04)
    //=========================================================================
    // Mesuré : les échelles de Paroles (les vrais « degrés ») ne gagnaient que 4 à 6 lignes ; ce qui allongeait les
    // listes, ce sont les techniques d'une même Voie ou d'un même élément (Korrah, 31 Voies ; Aël, 46 Paroles). En
    // combat, elles tiennent une ligne : « ◂ 2/12 ▸ » le dit, ← → (ou un clic sur la marque) passe à la suivante, et le
    // choix est retenu par héros. Rien ne change de type, rien n'est retiré : l'Orbe montre toujours tout.
    var RANGS = '(?:Premier|Deuxième|Troisième|Quatrième|Cinquième|Sixième|Septième|Huitième|Neuvième|Dixième|Onzième|Douzième|Treizième|Quatorzième|Quinzième)';
    var RE_VOIE = new RegExp('^' + RANGS + '\\s+art\\s+(?:de la |du |de l\'|des |de )([^:]+?)\\s*:', 'i');
    var RE_PAROLE = /^Parole (?:du|de la|de l'|des|d') ?([^:]+?)\s*:/i;
    var RE_RUNE = /^Rune de ([^:]+?)\s*:/i;
    //=========================================================================
    // v1.2 — LES ORDRES À SEIRYU, RANGÉS (JOKO, 2026-12-04 : « Ranger comme G1 », « seiryu »)
    //=========================================================================
    // Korrah ouvrait 14 lignes d'ordres : trois postures, et trois gestes qu'elle avait deux fois — « Avatar — Étau »
    // (l'ordre) et « Étau de l'Armure » (le geste, qu'elle lance aussi : c'est seiryu qui frappe). Les postures tiennent
    // une ligne (« Posture · Assaut ✓ », celle qu'il a déjà grisée) ; un ordre et son geste aussi, l'ordre d'abord.
    // Rien n'est retiré, rien ne change de type : l'Orbe montre tout, ← → montre l'autre.
    function ordresIci() { return ORDRES && !Familles._sansOrdres; }  // Familles._sansOrdres : comme avant (les bancs)
    function estPosture(s) { return !!(s && s.meta && s.meta.AvatarPosture !== undefined); }
    function estOrdre(s) { return !!(s && s.meta && s.meta.AvatarOrdre !== undefined); }
    function postureDe(s) { return estPosture(s) ? String(s.meta.AvatarPosture).trim().toLowerCase() : null; }
    /** La posture que seiryu tient maintenant (SeiryuLeFamilier), ou null. */
    function postureActuelle() {
        try { return window.Seiryu && window.Seiryu.posture ? window.Seiryu.posture() : null; } catch (e) { return null; }
    }
    function groupeOrdre(s) {
        if (!ordresIci() || !s || s.stypeId !== TYPE_ORDRES || !s.meta) { return null; }
        if (estPosture(s)) { return 'posture'; }
        if (estOrdre(s)) { return 'ordre:' + parseInt(String(s.meta.AvatarOrdre).trim(), 10); }
        if (s.meta.Avatar !== undefined) { return 'ordre:' + s.id; }
        return null;
    }
    /** « Avatar — Assaut » → « Posture · Assaut », « ✓ » si c'est la sienne. */
    function nomPosture(s) {
        var n = String(s.name), i = n.search(/\s[—–-]\s/);
        var court = i >= 0 ? n.slice(n.indexOf(' ', i + 1) + 1) : n;
        return 'Posture · ' + court + (postureDe(s) === postureActuelle() ? ' ✓' : '');
    }
    /** La posture montrée : celle choisie au ← →, sauf la sienne ; sinon la première qui change quelque chose. */
    function posturePourLigne(m, id) {
        var ici = postureActuelle();
        var choisie = id ? m.filter(function (x) { return x.id === id; })[0] : null;
        if (choisie && postureDe(choisie) !== ici) { return choisie; }
        return m.filter(function (x) { return postureDe(x) !== ici; })[0] || m[0];
    }
    Familles.postureActuelle = postureActuelle;
    // la posture qu'il tient déjà est grisée (la relancer ne change rien)
    var _permise = Window_SkillList.prototype.isEnabled;
    Window_SkillList.prototype.isEnabled = function (item) {
        if (ordresIci() && $gameParty.inBattle() && estPosture(item) && postureDe(item) === postureActuelle()) { return false; }
        return _permise.call(this, item);
    };
    // la branche des ordres s'appelle « seiryu » (à l'écran ; le type 21 garde son nom dans la base)
    if (typeof Window_ActorCommand !== 'undefined') {
        var _branches = Window_ActorCommand.prototype.addSkillCommands;
        Window_ActorCommand.prototype.addSkillCommands = function () {
            var avant = this._list.length;
            _branches.call(this);
            if (!NOM_ORDRES || !ordresIci() || !$gameParty.inBattle()) { return; }
            this._list.slice(avant).forEach(function (c) {
                if (c.symbol === 'skill' && c.ext === TYPE_ORDRES) { c.name = NOM_ORDRES; }
            });
        };
    }

    var PAS_DE_GROUPE = [904, 905];                          // ★ Favoris, ↻ Refaire (LesFavoris) : chaque ligne y est voulue
    function groupeDe(s) {
        if (!s || !s.name) { return null; }
        var o = groupeOrdre(s);
        if (o) { return o; }
        if (s.meta && s.meta.HorsFamille !== undefined) { return null; }
        if (window.LEcrit && s.id === LEcrit.ACTIVER) { return null; }
        var n = String(s.name), m;
        if ((m = n.match(RE_VOIE))) { return 'voie:' + m[1].toLowerCase(); }
        if ((m = n.match(RE_PAROLE))) { return 'parole:' + m[1].toLowerCase(); }
        if ((m = n.match(RE_RUNE))) { return 'rune:' + m[1].toLowerCase(); }
        return null;
    }
    /** « Troisième art de l'Éclair : Trois Fois Avant Lui » → « Éclair · Trois Fois Avant Lui ». */
    function nomDeLigne(s) {
        if (estPosture(s)) { return nomPosture(s); }
        var n = String(s.name), m = n.match(RE_VOIE) || n.match(RE_PAROLE) || n.match(RE_RUNE), i = n.indexOf(' : ');
        if (!m || i < 0) { return n; }
        var t = m[1].trim();
        return t.charAt(0).toUpperCase() + t.slice(1) + ' · ' + n.slice(i + 3);
    }
    Familles.nomDeLigne = nomDeLigne;
    Familles.groupeDe = groupeDe;
    function grouperIci(w) {
        if (!ACTIF || !GROUPES || Familles._sansGroupes || !w._actor || !w._data) { return false; }
        if (!$gameParty.inBattle() && !HORS_COMBAT) { return false; }
        return PAS_DE_GROUPE.indexOf(w._stypeId) < 0;
    }
    var _listeFamilles = Window_SkillList.prototype.makeItemList;
    Window_SkillList.prototype.makeItemList = function () {
        _listeFamilles.call(this);
        this._groupes = null;
        if (!grouperIci(this)) { return; }
        var a = this._actor, choix = a._choixGroupe || {}, dernier = a.lastBattleSkill ? a.lastBattleSkill() : null;
        var ordre = [], parCle = {};
        this._data.forEach(function (s) {
            var k = groupeDe(s);
            if (!k) { ordre.push({ seul: s }); return; }
            if (!parCle[k]) { parCle[k] = { cle: k, membres: [] }; ordre.push(parCle[k]); }
            parCle[k].membres.push(s);
        });
        var data = [], groupes = [];
        ordre.forEach(function (g) {
            if (g.seul !== undefined || g.membres.length < 2) {
                var s1 = g.seul !== undefined ? g.seul : g.membres[0];
                data.push(s1); groupes.push(null); return;
            }
            var m = g.membres, ici = null;
            if (g.cle.indexOf('ordre:') === 0) { m.sort(function (x, y) { return (estOrdre(y) ? 1 : 0) - (estOrdre(x) ? 1 : 0); }); }
            if (g.cle === 'posture') { ici = posturePourLigne(m, choix[g.cle]); }
            if (!ici && choix[g.cle]) { ici = m.filter(function (x) { return x.id === choix[g.cle]; })[0]; }
            if (!ici && dernier) { ici = m.filter(function (x) { return x.id === dernier.id; })[0]; }
            if (!ici) { ici = m.filter(function (x) { return a.canUse(x); })[0] || m[0]; }
            data.push(ici); groupes.push(g);
        });
        this._data = data;
        this._groupes = groupes;
        this._groupesDe = data;                              // les groupes ne valent que pour CETTE liste
    };
    Window_SkillList.prototype.groupeA = function (i) {
        // une autre liste posée sans repasser par ici (★ Favoris, ↻ Refaire de LesFavoris) n'hérite pas des groupes
        if (!this._groupes || this._groupesDe !== this._data) { return null; }
        var g = this._groupes[i];
        return g && g.membres.length > 1 && g.membres.indexOf(this._data[i]) >= 0 ? g : null;
    };
    /** Passe à la technique suivante (d = 1) ou précédente (d = -1) du groupe de la ligne i. */
    Window_SkillList.prototype.tournerGroupe = function (i, d) {
        var g = this.groupeA(i);
        if (!g) { return false; }
        var m = g.membres, j = (m.indexOf(this._data[i]) + d + m.length) % m.length;
        this._data[i] = m[j];
        this._actor._choixGroupe = this._actor._choixGroupe || {};
        this._actor._choixGroupe[g.cle] = m[j].id;
        this.redrawItem(i);
        if (i === this.index()) { this.callUpdateHelp(); }
        SoundManager.playCursor();
        return true;
    };
    var _droite = Window_SkillList.prototype.cursorRight;
    Window_SkillList.prototype.cursorRight = function (wrap) {
        if (this.maxCols() < 2 && this.tournerGroupe(this.index(), 1)) { return; }
        _droite.call(this, wrap);
    };
    var _gauche = Window_SkillList.prototype.cursorLeft;
    Window_SkillList.prototype.cursorLeft = function (wrap) {
        if (this.maxCols() < 2 && this.tournerGroupe(this.index(), -1)) { return; }
        _gauche.call(this, wrap);
    };
    // la place de la marque « ◂ 2/12 ▸ » : à gauche du coût, comme « ×5 »
    function placeMarque(w, i) {
        var r = w.itemRect(i), place = Math.max(w.costWidth(), w.textWidth('0000MP')) + Window_Base._iconWidth + 10;
        return { x: r.x + r.width - place - 96, y: r.y, w: 96, h: r.height };
    }
    // un clic (ou un doigt) sur la marque de la ligne choisie : la technique suivante, sans valider
    var _toucher = Window_SkillList.prototype.onTouch;
    Window_SkillList.prototype.onTouch = function (triggered) {
        if (triggered && this.groupeA(this.index())) {
            var x = this.canvasToLocalX(TouchInput.x) - this.padding + this._scrollX, y = this.canvasToLocalY(TouchInput.y) - this.padding + this._scrollY;
            var z = placeMarque(this, this.index());
            if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { this.tournerGroupe(this.index(), 1); return; }
        }
        _toucher.call(this, triggered);
    };
    // Les signes des héros (Vesper, Korrah, ludwing, Aël) s'écrivent entre le nom et le coût : jamais sur le nom.
    // Chaque héros dit son signe (Window_SkillList._signes) ; un nom trop long se resserre pour lui laisser la place
    // (MV le dessine plus étroit, sans le couper). La liste retient où son nom finit ; un signe qui ne tiendrait
    // toujours pas (un nom resserré de plus de moitié) ne s'écrit pas dans la liste (l'aide le dit).
    Window_SkillList._signes = Window_SkillList._signes || [];
    Window_SkillList.prototype.signeDe = function (item) {
        var l = Window_SkillList._signes;
        if (!item || !this._actor || !l.length || !($gameParty && $gameParty.inBattle())) { return ''; }
        for (var i = 0; i < l.length; i++) { try { var t = l[i](this._actor, item); if (t) { return t; } } catch (e) { } }
        return '';
    };
    Window_SkillList.prototype.drawItemName = function (item, x, y, width) {
        this._finDuNom = 0;
        var t = Window_SkillList._sansPlace ? '' : this.signeDe(item);
        if (t && width) {
            var iw0 = Window_Base._iconWidth, garde = this.contents.fontSize;
            var place = Math.max(this.costWidth(), this.textWidth('0000MP')) + iw0 + 10;
            var fin = x + width + this.costWidth() - place - 100;    // comme les héros : rect.x + rect.width - place - 100
            this.contents.fontSize = 16;
            var reste = fin - Math.min(280, this.textWidth(t)) - 8 - x;
            this.contents.fontSize = garde;
            var plein = iw0 + 4 + this.textWidth(item.name);
            if (reste < plein && reste >= iw0 + 4 + plein / 2) { arguments[3] = width = Math.min(width, reste); }
        }
        Window_Base.prototype.drawItemName.apply(this, arguments);
        if (item) {
            var iw = Window_Base._iconWidth;
            this._finDuNom = x + iw + 4 + Math.min(this.textWidth(item.name), (width || 312) - iw - 4);
        }
    };
    /** La taille (16 à 12) où le signe tient avant `fin` sans toucher le nom ; 0 : il ne tient pas. */
    Window_SkillList.prototype.tailleDuSigne = function (t, fin, max) {
        var garde = this.contents.fontSize, n = 16, ok = 0;
        for (; n >= 12 && !ok; n--) {
            this.contents.fontSize = n;
            var w = this.textWidth(t);
            if (w <= (max || 280) && fin - w >= (this._finDuNom || 0) + 8) { ok = n; }
        }
        this.contents.fontSize = garde;
        return ok;
    };
    var _dessinGroupe = Window_SkillList.prototype.drawItem;
    Window_SkillList.prototype.drawItem = function (index) {
        var g = this.groupeA(index), s = this._data && this._data[index], garde = s ? s._familleTaille : 0;
        var nom = s ? s.name : null;
        if (g && s) {
            s._familleTaille = 0;                                // la marque du groupe remplace « ×n »
            if (NOMS_COURTS) { s.name = nomDeLigne(s); }         // le temps du dessin seulement : la fiche garde son nom
        }
        try { _dessinGroupe.call(this, index); } finally { if (s) { s._familleTaille = garde; s.name = nom; } }
        if (!g || !s) { return; }
        var z = placeMarque(this, index), ancienne = this.contents.fontSize;
        this.contents.fontSize = 16;
        this.changeTextColor(this.textColor(index === this.index() ? 17 : 8));
        this.drawText('◂ ' + (g.membres.indexOf(s) + 1) + '/' + g.membres.length + ' ▸', z.x, z.y, z.w, 'right');
        this.contents.fontSize = ancienne;
        this.resetTextColor();
    };
    // la marque de la ligne choisie s'allume : on redessine l'ancienne et la nouvelle ligne
    var _choisir = Window_SkillList.prototype.select;
    Window_SkillList.prototype.select = function (index) {
        var avant = this._index;
        _choisir.call(this, index);
        if (this._groupes && avant !== index && this.contents) {
            if (avant >= 0 && this.groupeA(avant)) { this.redrawItem(avant); }
            if (index >= 0 && this.groupeA(index)) { this.redrawItem(index); }
        }
    };
})();
