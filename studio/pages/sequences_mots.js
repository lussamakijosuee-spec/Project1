/*
 * Les mots de l'atelier des séquences : une ligne de Yanfly → une phrase en français.
 *
 *   ⚠ CE FICHIER EST À TOI, JOKO (📘 Apprendre → « Lire une séquence d'action »).
 *
 * L'atelier appelle traduire(commande, args) pour chaque ligne :
 *   · commande : ce qui est avant le dernier « : » suivi d'une espace, en MAJUSCULES
 *                (« WAIT », « MOTION ATTACK », « ANIMATION 12 ») ;
 *   · args     : la liste de ce qui suit, coupé aux virgules (« 30 » → ['30']).
 * Elle rend une phrase, ou null : la ligne s'affiche alors telle quelle.
 *
 * Trois exemples sont faits. À toi d'en ajouter (zoom, tint screen, move,
 * camera focus, action effect…). « ✓ Vérifier » dans Apprendre essaie tes phrases.
 */
'use strict';
var SequencesMots = (function () {
    function images(n) {
        n = Number(n);
        if (!(n >= 0)) return n + ' images';
        return n + ' images (' + (Math.round(n / 60 * 10) / 10).toString().replace('.', ',') + ' s)';
    }

    function traduire(commande, args) {
        // ── exemple 1 : une attente ──────────────────────────────────────────
        if (commande === 'WAIT') return 'Attendre ' + images(args[0]);

        // ── exemple 2 : un son ───────────────────────────────────────────────
        if (commande === 'SE') return 'Jouer le son « ' + args[0] + ' »';

        // ── exemple 3 : un geste (« MOTION ATTACK » : le mot après MOTION) ──
        var m = /^MOTION (\w+)$/.exec(commande);
        if (m && m[1] !== 'WAIT') return 'Geste « ' + m[1].toLowerCase() + ' » pour ' + (args[0] || 'user');

        // ── à toi ────────────────────────────────────────────────────────────

        return null;
    }

    return { traduire: traduire, images: images };
})();
if (typeof module !== 'undefined') module.exports = SequencesMots;
