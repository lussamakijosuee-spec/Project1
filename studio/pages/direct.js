/*
 * LE CHANGEMENT EN DIRECT, CÔTÉ JEU (2026-12-14 ; la n° 3 des idées pour le Studio).
 * Ajouté par le Studio au jeu qu'il sert (/jeu/index.html, /essai/index.html) —
 * jamais à la version en ligne ni au jeu lancé par RPG Maker.
 *
 *  Quand data/ ou un plugin change (un outil du Studio enregistre, ou Ctrl+S dans
 *  RPG Maker), le serveur le dit (studio/direct.js) ; le jeu se relance EN GARDANT
 *  LA PARTIE : la partie est photographiée comme une sauvegarde (makeSaveContents),
 *  gardée le temps du rechargement (sessionStorage), puis reprise au démarrage,
 *  à la même case. Tous les plugins relisent tout : n'importe quel changement passe.
 *  En combat, pendant un événement, un message, un menu : il attend la fin.
 *  Le bandeau en haut le dit, avec « Maintenant » / « Pas cette fois », et le
 *  choix : Toujours (par défaut), Me demander, Jamais (localStorage « studio.direct »).
 *  Un compte Joueur ne l'a pas (le portier refuse /api/direct).
 */
(function () {
    'use strict';
    var CLE_PARTIE = 'studio.direct.partie', CLE_MODE = 'studio.direct', DELAI = 2500;
    function mode() { try { return localStorage.getItem(CLE_MODE) || 'toujours'; } catch (e) { return 'toujours'; } }
    function choisir(m) { try { localStorage.setItem(CLE_MODE, m); } catch (e) {} }
    var D = window.Direct = { relances: 0, enAttente: null, actif: false, mode: mode, choisir: choisir };

    // ── le bandeau (du HTML par-dessus le jeu : il ne touche pas au dessin du jeu) ──
    var bandeau = null, minuteur = null;
    function dire(html, boutons) {
        if (!document.body) return;
        if (!bandeau) {
            bandeau = document.createElement('div'); bandeau.id = 'bandeauDirect';
            bandeau.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99999;max-width:92vw;background:rgba(20,18,26,.94);color:#eee;' +
                'font:13px/1.35 "Segoe UI",system-ui,sans-serif;border:1px solid #6b4fd8;border-radius:10px;padding:8px 12px;box-shadow:0 6px 24px rgba(0,0,0,.4);display:flex;gap:10px;align-items:center;flex-wrap:wrap';
            document.body.appendChild(bandeau);
        }
        bandeau.innerHTML = html;
        (boutons || []).forEach(function (b) {
            var e = document.createElement('button'); e.textContent = b[0];
            e.style.cssText = 'font:inherit;color:#eee;background:' + (b[2] ? '#6b4fd8' : 'transparent') + ';border:1px solid #6b4fd8;border-radius:6px;padding:2px 9px;cursor:pointer';
            e.onclick = function (ev) { ev.stopPropagation(); b[1](); };
            bandeau.appendChild(e);
        });
        bandeau.style.display = 'flex';
    }
    function taire(apres) { clearTimeout(minuteur); if (apres) minuteur = setTimeout(function () { if (bandeau) bandeau.style.display = 'none'; }, apres); else if (bandeau) bandeau.style.display = 'none'; }
    function reglage() {
        var m = mode();
        return [['⚙ ' + ({ toujours: 'Toujours', demander: 'Me demander', jamais: 'Jamais' })[m], function () {
            var suite = { toujours: 'demander', demander: 'jamais', jamais: 'toujours' }[m]; choisir(suite);
            if (D.enAttente) annoncer(D.enAttente); else dire('🔄 Changement en direct : <b>' + ({ toujours: 'toujours', demander: 'me demander', jamais: 'jamais' })[suite] + '</b>', reglage());
        }]];
    }

    // ── quand peut-on relancer ? Sur la carte, sans rien en cours ─────────────
    function pret() {
        var S = window.SceneManager, s = S && S._scene;
        if (!s || !window.$gameMap) return false;
        if (window.Scene_Title && s instanceof Scene_Title) return 'titre';
        if (!(s instanceof Scene_Map) || S.isSceneChanging()) return false;
        if ($gameMap.isEventRunning() || $gameMessage.isBusy() || $gamePlayer.isTransferring()) return false;
        return true;
    }
    function attente() {
        var S = window.SceneManager, s = S && S._scene;
        if (s && window.Scene_Battle && s instanceof Scene_Battle) return 'après le combat';
        if (s && window.Scene_MenuBase && s instanceof Scene_MenuBase) return 'en sortant du menu';
        return 'à la fin de la scène';
    }
    function annoncer(d) {
        var quoi = d.noms.slice(0, 4).join(', ') + (d.noms.length > 4 ? '…' : '');
        var m = mode();
        if (m === 'jamais') { dire('🔄 Changé dans le Studio : ' + quoi + '. (Relance le jeu pour le voir.)', reglage()); taire(6000); D.enAttente = null; return; }
        var p = pret();
        if (!p) { dire('🔄 Changé : <b>' + quoi + '</b> — le jeu se relancera ' + attente() + ', ta partie gardée.', [['Pas cette fois', function () { D.enAttente = null; taire(); }]].concat(reglage())); return; }
        if (m === 'demander') { dire('🔄 Changé : <b>' + quoi + '</b>.', [['Relancer en gardant ma partie', relancer, true], ['Pas cette fois', function () { D.enAttente = null; taire(); }]].concat(reglage())); return; }
        dire('🔄 Changé : <b>' + quoi + '</b> — le jeu se relance en gardant ta partie…', [['Maintenant', relancer, true], ['Pas cette fois', function () { clearTimeout(D._t); D.enAttente = null; taire(); }]].concat(reglage()));
        clearTimeout(D._t);
        D._t = setTimeout(function () { if (D.enAttente && mode() === 'toujours' && pret()) relancer(); }, DELAI);
    }
    // un changement qui attendait (un combat, une scène) : dès que c'est possible
    setInterval(function () {
        if (D.enAttente && mode() === 'toujours' && pret() && !D._t2) { D._t2 = true; annoncer(D.enAttente); setTimeout(function () { D._t2 = false; }, DELAI + 500); }
    }, 500);

    // ── relancer en gardant la partie ──────────────────────────────────────
    function relancer() {
        clearTimeout(D._t);
        var d = D.enAttente || { noms: [] };
        var p = pret();
        try {
            if (p === true) {
                // comme une vraie sauvegarde : MV retient d'abord la musique et le temps (onBeforeSave) — sans compter une sauvegarde de plus
                var n = $gameSystem._saveCount; $gameSystem.onBeforeSave(); $gameSystem._saveCount = n;
                var contenu = JsonEx.stringify(DataManager.makeSaveContents());
                sessionStorage.setItem(CLE_PARTIE, JSON.stringify({ contenu: contenu, quand: Date.now(), noms: d.noms, carte: $gameMap.mapId(), x: $gamePlayer.x, y: $gamePlayer.y, d: $gamePlayer.direction() }));
            } else if (p !== 'titre') return;   // pas maintenant (on ne photographie jamais un combat)
        } catch (e) { dire('⚠ Je n\'ai pas pu garder la partie (' + e.message + ') : rien n\'est relancé.', [['OK', function () { taire(); }]]); return; }
        D.relances++;
        dire('🔄 Relance…');
        location.reload();
    }
    D.relancer = relancer;
    D.recevoir = function (d) { D.enAttente = d; annoncer(d); };   // pour un banc : comme si le serveur l'avait dit

    // ── au démarrage : reprendre la partie gardée ───────────────────────────
    var gardee = null;
    try { gardee = JSON.parse(sessionStorage.getItem(CLE_PARTIE) || 'null'); } catch (e) {}
    if (gardee && Date.now() - gardee.quand > 3 * 60 * 1000) gardee = null;   // trop vieille : on n'y touche pas
    try { sessionStorage.removeItem(CLE_PARTIE); } catch (e) {}
    D.reprise = null;
    window.addEventListener('load', function () {
        if (!window.Scene_Boot) return;
        if (gardee) {
            var _start = Scene_Boot.prototype.start;
            Scene_Boot.prototype.start = function () {
                _start.call(this);   // tous les plugins font leur démarrage, comme d'habitude
                if (DataManager.isBattleTest() || DataManager.isEventTest()) return;
                try {
                    DataManager.createGameObjects();
                    DataManager.extractSaveContents(JsonEx.parse(gardee.contenu));
                    $gamePlayer.reserveTransfer(gardee.carte, gardee.x, gardee.y, gardee.d, 0);   // la carte relue (elle a pu changer)
                    if ($gameSystem.onAfterLoad) $gameSystem.onAfterLoad();
                    SceneManager.goto(Scene_Map);
                    D.reprise = { noms: gardee.noms, carte: gardee.carte, x: gardee.x, y: gardee.y };
                    var noms = (gardee.noms || []).join(', ');
                    setTimeout(function () { dire('✓ Relancé avec ' + (noms || 'les changements') + ' — ta partie est là.'); taire(3500); }, 300);
                } catch (e) {
                    console.warn('Changement en direct : la partie n\'a pas pu être reprise —', e);
                    setTimeout(function () { dire('⚠ La partie n\'a pas pu être reprise (' + e.message + ') : écran titre.', [['OK', function () { taire(); }]]); }, 300);
                }
            };
        }
        brancher();
    });

    // ── écouter le Studio ──────────────────────────────────────────────────
    function brancher() {
        if (typeof EventSource !== 'function' || !/^https?:$/.test(location.protocol)) return;
        if (navigator.webdriver && !window.__directBanc) return;   // les bancs qui jouent n'en veulent pas
        fetch('/api/direct', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (e) {
            if (!e || !e.actif) return;
            D.actif = true;
            var es = new EventSource('/api/direct/flux');
            D._flux = es;
            es.addEventListener('change', function (ev) { try { D.recevoir(JSON.parse(ev.data)); } catch (e) {} });
        }).catch(function () {});
    }
})();
