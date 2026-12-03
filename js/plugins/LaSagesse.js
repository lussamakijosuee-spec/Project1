//=============================================================================
// LaSagesse.js — v1.0
// Un ennemi qui réfléchit : <IA: sage> sur sa fiche.
// RPG Maker MV   ·   pour JOKO
//=============================================================================
/*:
 * @plugindesc v1.0 ■ <IA: sage> : l'ennemi pèse chacun de ses coups sur chaque cible (vrais dégâts, mises à mort, menace, gênes, se protéger) et joue le meilleur.
 * @author JOKO
 *
 * @param sagesse
 * @text Sagesse (%)
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @desc La part de ses actions qu'il réfléchit. Le reste suit sa fiche, comme avant. 0 = éteint.
 *
 * @param hesitation
 * @text Hésitation (%)
 * @type number
 * @min 0
 * @max 50
 * @default 8
 * @desc Il choisit au hasard parmi les coups à moins de n % du meilleur : on ne lit pas son jeu à l'avance.
 *
 * @param annonces
 * @text Il le montre
 * @type boolean
 * @default true
 * @desc « 👁 Il voit ta faiblesse · Aël » au-dessus de lui quand il achève ou vise la menace.
 *
 * @help
 * ============================================================================
 *   LA SAGESSE — JOKO, 2026-12-03, sur ordo (828), « la sagesse et
 *   l'intelligence des dragons » : « encore plus intelligent autant qu'une ia ».
 * ============================================================================
 *   <IA: sage> sur la fiche d'un ennemi. À chaque action, il essaie chacune de
 *   ses compétences (celles de sa fiche qu'il peut payer) sur chaque cible :
 *     · les dégâts que sa formule ferait vraiment (élément, défense), jamais
 *       plus que les PV qui restent ;
 *     · achever un héros vaut cher, d'autant plus cher que ce héros le menace
 *       (les dégâts qu'il lui a faits depuis le début du combat, et les soins
 *       qu'il a donnés à l'équipe) ;
 *     · une gêne (confusion, vertige, aveuglement…) vaut sur un héros qui ne
 *       l'a pas déjà, et plus sur celui qui le menace ;
 *     · se protéger vaut quand ses PV baissent et qu'il n'est pas déjà protégé ;
 *     · s'il agit deux fois, il compte la première avant de choisir la seconde
 *       (il ne frappe pas un héros qu'il vient d'achever).
 *   Les priorités et conditions de sa fiche ne comptent plus pour lui : il juge.
 *   Ses chiffres ne changent pas. Une estimation ne pose rien et n'annonce rien :
 *   la formule seule est lue (evalDamageFormula), pas le chemin des dégâts.
 *
 *   Pour un banc : LaSagesse.choisir(ennemi) → [{ skill, cible, score }],
 *   LaSagesse.menace(heros), LaSagesse._eteint = true.
 */
var Imported = Imported || {};
Imported.LaSagesse = true;
var LaSagesse = window.LaSagesse = {};

(function () {
    'use strict';
    var P = PluginManager.parameters('LaSagesse');
    function nb(v, d) { return v === undefined || v === '' ? d : Number(v); }
    var SAGESSE = nb(P.sagesse, 100) / 100, HESITE = nb(P.hesitation, 8) / 100;
    var ANNONCES = String(P.annonces || 'true') !== 'false';

    function sage(e) { return !!(e && e.isEnemy && e.isEnemy() && /<IA:\s*sage\s*>/i.test(e.enemy().note)); }
    LaSagesse.sage = sage;
    function annonce(b, t) { if (ANNONCES && window.CombatTactique && CombatTactique.annoncer) CombatTactique.annoncer(b, t, '#c8b4ff'); }

    // ---- la mémoire du combat : qui l'a frappé, qui a soigné ----
    var _debut = BattleManager.setup;
    BattleManager.setup = function () { _debut.apply(this, arguments); this._sagesse = { coups: {}, soins: {} }; };
    function memoire() { return BattleManager._sagesse || (BattleManager._sagesse = { coups: {}, soins: {} }); }
    var _degats = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        _degats.call(this, target, value);
        var s = this.subject();
        if (!s || !s.isActor || !s.isActor() || !$gameParty.inBattle()) return;
        var m = memoire(), id = s.actorId();
        if (value > 0 && sage(target)) m.coups[id] = (m.coups[id] || 0) + value;
        if (value < 0 && target.isActor && target.isActor()) m.soins[id] = (m.soins[id] || 0) - value;
    };
    /** La menace d'un héros : sa part des coups reçus et des soins donnés, entre 0 et 1. */
    function menace(h) {
        var m = memoire(), tc = 0, ts = 0;
        for (var k in m.coups) tc += m.coups[k];
        for (var j in m.soins) ts += m.soins[j];
        var id = h.actorId();
        var c = tc ? (m.coups[id] || 0) / tc : 0, s = ts ? (m.soins[id] || 0) / ts : 0;
        // au début, rien n'est su : on lit ce qu'il porte (sa meilleure force)
        if (!tc && !ts) { var all = $gameParty.aliveMembers(), mx = 1; all.forEach(function (a) { mx = Math.max(mx, a.atk, a.mat); }); return 0.5 * Math.max(h.atk, h.mat) / mx; }
        return Math.min(1, c * 0.75 + s * 0.5);
    }
    LaSagesse.menace = menace;

    // ---- l'estimation : la formule, l'élément, la défense — rien d'autre ne bouge ----
    function estime(act, t) {
        var it = act.item();
        if (!it || !it.damage || !it.damage.type) return 0;
        var v;
        try { v = act.evalDamageFormula(t); } catch (e) { return 0; }
        if (!isFinite(v)) return 0;
        v *= act.calcElementRate(t);
        if (act.isPhysical()) v *= t.pdr;
        if (act.isMagical()) v *= t.mdr;
        if (it.damage.type === 1 || it.damage.type === 5) return Math.max(0, v);   // PV
        return 0;
    }
    function valeurEtats(act, t, poids) {
        var it = act.item(), v = 0;
        (it.effects || []).forEach(function (ef) {
            if (ef.code !== 21 || !ef.dataId) return;
            var st = $dataStates[ef.dataId];
            if (!st || t.isStateAffected(ef.dataId) || t.isStateResist(ef.dataId)) return;
            var chance = ef.value1 * t.stateRate(ef.dataId);
            if (act.isForOpponent()) {
                var gene = st.restriction > 0 ? 0.55 : (st.traits || []).length ? 0.2 : 0.05;
                v += chance * gene * (0.4 + poids);
            }
        });
        return v;
    }
    function soiProtege(e, act) {
        var it = act.item(), etats = (it.effects || []).filter(function (ef) { return ef.code === 21 || ef.code === 31; });
        if (!etats.length) return 0;
        var etatNeuf = etats.some(function (ef) { return ef.code === 21 && !e.isStateAffected(ef.dataId); });
        var bonusNeuf = etats.some(function (ef) { return ef.code === 31 && !e.isBuffAffected(ef.dataId); });
        if (!etatNeuf && !bonusNeuf) return 0;
        var pv = e.hp / e.mhp, v = pv < 0.35 ? 3.2 : pv < 0.6 ? 1.3 : 0.08;   // bas, se protéger passe avant presque tout coup
        return etatNeuf ? v : v * 0.15;                                      // déjà protégé : le bonus seul ne vaut presque rien
    }

    /** Toutes les actions possibles, notées. pvSim : les PV des héros après ses actions déjà choisies ce tour. */
    function noter(e, pvSim, dernier) {
        var choix = [], actors = $gameParty.aliveMembers().filter(function (a) { return (pvSim[a.actorId()] === undefined ? a.hp : pvSim[a.actorId()]) > 0; });
        if (!actors.length) return choix;
        var vus = {};
        e.enemy().actions.forEach(function (a) {
            var sk = $dataSkills[a.skillId];
            if (!sk || vus[sk.id] || !e.canUse(sk)) return;
            vus[sk.id] = true;
            var act = new Game_Action(e); act.setSkill(sk.id);
            var pvDe = function (h) { return pvSim[h.actorId()] === undefined ? h.hp : pvSim[h.actorId()]; };
            var noterCibles = function (cibles, index) {
                var score = 0, tue = null, qui = null, mx = -1;
                cibles.forEach(function (h) {
                    var pv = pvDe(h), d = Math.min(pv, estime(act, h)), poids = menace(h);
                    score += d / h.mhp * (0.8 + poids);
                    if (d >= pv && pv > 0) { score += 1.4 + 1.6 * poids; tue = h; }
                    score += valeurEtats(act, h, poids);
                    if (poids > mx) { mx = poids; qui = h; }
                });
                if (act.isForRandom()) score *= 0.85;
                if (dernier === sk.id) score -= 0.12;                     // il ne répète pas sans raison
                choix.push({ skill: sk.id, cible: index, score: score, tue: tue, vise: index >= 0 ? cibles[0] : qui });
            };
            if (act.isForOpponent()) {
                if (act.isForOne()) actors.forEach(function (h) { noterCibles([h], $gameParty.members().indexOf(h)); });
                else noterCibles(actors, -1);
            } else if (act.isForUser() || act.isForFriend()) {
                choix.push({ skill: sk.id, cible: -1, score: soiProtege(e, act) + (sk.damage.type === 3 ? (1 - e.hp / e.mhp) * 0.9 : 0), soi: true });
            }
        });
        return choix;
    }

    function choisir(e) {
        var pvSim = {}, plan = [], dernier = e._sagesseDernier;
        for (var i = 0; i < Math.max(1, e.numActions()); i++) {
            var c = noter(e, pvSim, dernier).sort(function (x, y) { return y.score - x.score; });
            if (!c.length) break;
            var seuil = c[0].score * (1 - HESITE), proches = c.filter(function (x) { return x.score >= seuil; });
            var p = proches[Math.floor(Math.random() * proches.length)];
            plan.push(p);
            dernier = p.skill;
            // la suite du tour compte ce coup-ci
            var act = new Game_Action(e); act.setSkill(p.skill);
            if (act.isForOpponent()) {
                var cibles = p.cible >= 0 ? [$gameParty.members()[p.cible]] : $gameParty.aliveMembers();
                cibles.forEach(function (h) { if (!h) return; var pv = pvSim[h.actorId()] === undefined ? h.hp : pvSim[h.actorId()]; pvSim[h.actorId()] = Math.max(0, pv - estime(act, h)); });
            }
        }
        return plan;
    }
    LaSagesse.choisir = choisir;
    LaSagesse.noter = function (e) { return noter(e, {}, null); };

    /** Il pose ses actions réfléchies sur celles que sa fiche a choisies. */
    function reflechir(e, montrer) {
        if (LaSagesse._eteint || !sage(e) || !$gameParty.inBattle() || e.numActions() <= 0) return;
        if (Math.random() >= SAGESSE) return;
        if (e.isConfused && e.isConfused()) return;
        var plan = choisir(e);
        for (var i = 0; i < plan.length && i < e.numActions(); i++) {
            var act = e.action(i);
            if (!act) continue;
            act.setSkill(plan[i].skill);
            act.setTarget(plan[i].cible);
            e._sagesseDernier = plan[i].skill;
            if (!montrer || i > 0) continue;
            if (plan[i].tue) annonce(e, '👁 Il voit ta faiblesse · ' + plan[i].tue.name());
            else if (plan[i].vise && menace(plan[i].vise) > 0.45) annonce(e, '👁 Il te connaît · ' + plan[i].vise.name());
        }
    }
    LaSagesse.reflechir = reflechir;
    var _faire = Game_Enemy.prototype.makeActions;
    Game_Enemy.prototype.makeActions = function () { _faire.call(this); reflechir(this, false); };
    // L'IA de Yanfly (« Dynamic Actions ») refait le choix d'un ennemi au moment où il agit (getNextSubject →
    // setAIPattern) : sans ce crochet, sa réflexion était remplacée juste avant de jouer. Il réfléchit donc là
    // aussi, avec les PV de cet instant — c'est ce choix-là qui part, et qui s'annonce.
    var _motif = Game_Enemy.prototype.setAIPattern;
    Game_Enemy.prototype.setAIPattern = function () { _motif.apply(this, arguments); reflechir(this, true); };
})();
