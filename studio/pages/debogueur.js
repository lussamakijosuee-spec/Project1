/*
 * LE DÉBOGUEUR EN DIRECT (2026-12-14 ; la n° 2 des idées pour le Studio, JOKO :
 * « Oui, cet ordre » ; l'idée vient des débogueurs de GDevelop et de Construct).
 * Ajouté par le Studio au jeu qu'il sert (/jeu/, /essai/), comme direct.js —
 * jamais la version en ligne. Pour le chef et les admins (le portier le dit).
 *
 *  F10, ou le petit 🐞 en bas à droite : un panneau à droite du jeu.
 *   ⚑ Interrupteurs, # Variables — leur nom, en direct ; chercher ; cliquer pour
 *     changer ; 🔴 pour poser un point d'arrêt dessus
 *   👥 L'équipe — les niveaux, les PV, l'or ; tout soigner ; donner un objet
 *   🗺 La carte — ses événements (leur page, leur case) : ▶ le lancer, 📍 y aller ;
 *     aller ailleurs (carte, x, y) ; ce qui tourne en ce moment, et sa ligne
 *   🔴 Les points d'arrêt — le jeu se met en PAUSE : quand un interrupteur change
 *     (ou prend une valeur), quand une variable change (ou atteint une valeur),
 *     AVANT une ligne d'un événement de la carte ou d'un événement commun ;
 *     ▶ Continuer, ⏭ Pas à pas (la ligne suivante de ce même événement)
 *  Rien n'est écrit dans le projet : tout se passe dans la partie en cours.
 */
(function () {
    'use strict';
    var D = window.Debogueur = { ouvert: false, pause: null, points: [], actif: false, historique: [] };
    var CODES = {
        101: 'Message', 102: 'Choix', 103: 'Saisir un nombre', 104: 'Choisir un objet', 105: 'Texte qui défile', 108: 'Commentaire', 111: 'Si…', 411: 'Sinon',
        112: 'Boucle', 113: 'Sortir de la boucle', 115: 'Arrêter l\'événement', 117: 'Événement commun', 118: 'Étiquette', 119: 'Aller à l\'étiquette',
        121: 'Interrupteurs', 122: 'Variables', 123: 'Interrupteur local', 124: 'Chronomètre', 125: 'Or', 126: 'Objets', 127: 'Armes', 128: 'Armures',
        129: 'Équipe', 201: 'Transférer le joueur', 203: 'Placer un événement', 205: 'Déplacement', 212: 'Animation', 213: 'Bulle', 214: 'Effacer l\'événement',
        221: 'Fondu au noir', 222: 'Fondu entrant', 223: 'Teinter l\'écran', 224: 'Flash', 225: 'Tremblement', 230: 'Attendre', 231: 'Image', 235: 'Effacer l\'image',
        236: 'Météo', 241: 'Musique', 245: 'Ambiance', 249: 'Jingle', 250: 'Son', 301: 'Combat', 302: 'Boutique', 303: 'Saisir un nom', 311: 'PV', 312: 'PM',
        313: 'État', 314: 'Tout soigner', 315: 'Expérience', 316: 'Niveau', 318: 'Compétence', 319: 'Équipement', 320: 'Nom', 355: 'Script', 655: 'Script (suite)', 356: 'Commande de plugin'
    };
    function txt(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function decrire(cmd) {
        if (!cmd) return '(fin)';
        var n = CODES[cmd.code] || ('commande ' + cmd.code), p = cmd.parameters || [];
        if (cmd.code === 101) return n + (p[0] ? ' (' + p[0] + ')' : '');
        if (cmd.code === 401 || cmd.code === 108 || cmd.code === 408) return '« ' + String(p[0]).slice(0, 60) + ' »';
        if (cmd.code === 121) return n + ' ' + p[0] + (p[1] !== p[0] ? '-' + p[1] : '') + ' = ' + (p[2] === 0 ? 'ON' : 'OFF');
        if (cmd.code === 122) return n + ' ' + p[0] + (p[1] !== p[0] ? '-' + p[1] : '');
        if (cmd.code === 117) return n + ' ' + p[0] + ($dataCommonEvents[p[0]] ? ' « ' + $dataCommonEvents[p[0]].name + ' »' : '');
        if (cmd.code === 201) return n + (p[0] === 0 ? ' → carte ' + p[1] + ' (' + p[2] + ', ' + p[3] + ')' : '');
        if (cmd.code === 301) return n + (p[0] === 0 ? ' : troupe ' + p[1] : '');
        if (cmd.code === 355 || cmd.code === 655 || cmd.code === 356) return n + ' : ' + String(p[0]).slice(0, 60);
        return n;
    }
    // d'où vient un interpréteur : un événement de la carte (et sa page), un événement commun, une troupe
    function source(it) {
        if (!it || !it._list) return null;
        var ce = $dataCommonEvents.filter(function (c) { return c && c.list === it._list; })[0];
        if (ce) return { genre: 'ce', id: ce.id, nom: ce.name, texte: 'événement commun ' + ce.id + ' « ' + ce.name + ' »' };
        if (it._eventId > 0 && it._mapId === $gameMap.mapId()) {
            var ev = $gameMap.event(it._eventId), data = ev && ev.event();
            if (data) {
                var page = data.pages.indexOf(data.pages.filter(function (p) { return p.list === it._list; })[0]);
                if (page >= 0) return { genre: 'ev', id: it._eventId, page: page + 1, nom: data.name, texte: 'év. ' + it._eventId + ' « ' + data.name + ' » · page ' + (page + 1) };
            }
        }
        return { genre: 'autre', texte: 'un événement (troupe, script)' };
    }

    // ── la pause : la scène ne se met plus à jour, l'image reste ────────────────
    function mettreEnPause(raison, it) {
        if (D.pause) return;
        D.pause = { raison: raison, it: it || null, quand: Date.now() };
        D.historique.push(raison);
        ouvrir(); dessiner('arret');
    }
    D.continuer = function () { if (!D.pause) return; if (D.pause.it) D.pause.it.__dbgPasse = D.pause.it._index; D.pause = null; D._pas = null; dessiner(); };
    D.pasAPas = function () { if (!D.pause || !D.pause.it) return D.continuer(); var it = D.pause.it; it.__dbgPasse = it._index; D._pas = it; D.pause = null; dessiner(); };
    function brancher() {
        var _scene = SceneManager.updateScene;
        SceneManager.updateScene = function () { if (D.pause) return; _scene.call(this); };
        var _sw = Game_Switches.prototype.setValue;
        Game_Switches.prototype.setValue = function (id, v) {
            var avant = this.value(id); _sw.call(this, id, v); var apres = this.value(id);
            if (avant !== apres) D.points.forEach(function (p) {
                if (p.genre === 'sw' && p.id === id && (p.valeur === null || p.valeur === apres)) mettreEnPause('⚑ L\'interrupteur ' + id + ' « ' + ($dataSystem.switches[id] || '') + ' » passe à ' + (apres ? 'ON' : 'OFF'), null);
            });
        };
        var _var = Game_Variables.prototype.setValue;
        Game_Variables.prototype.setValue = function (id, v) {
            var avant = this.value(id); _var.call(this, id, v); var apres = this.value(id);
            if (avant !== apres) D.points.forEach(function (p) {
                if (p.genre === 'var' && p.id === id && (p.valeur === null || Number(apres) === p.valeur)) mettreEnPause('# La variable ' + id + ' « ' + ($dataSystem.variables[id] || '') + ' » : ' + avant + ' → ' + apres, null);
            });
        };
        var _exec = Game_Interpreter.prototype.executeCommand;
        Game_Interpreter.prototype.executeCommand = function () {
            if (D.pause) return false;   // en pause : la ligne attend
            if (this.__dbgPasse !== undefined && this.__dbgPasse !== this._index) this.__dbgPasse = undefined;
            if (this.__dbgPasse === undefined && this._list) {
                if (D._pas === this) { D._pas = null; mettreEnPause('⏭ Pas à pas : ' + (source(this) || {}).texte + ' · ligne ' + (this._index + 1) + ' : ' + decrire(this.currentCommand()), this); return false; }
                if (D.points.length) {
                    var s = null, moi = this;
                    for (var i = 0; i < D.points.length; i++) {
                        var p = D.points[i];
                        if ((p.genre !== 'ev' && p.genre !== 'ce') || p.ligne !== this._index + 1) continue;
                        s = s || source(this);
                        if (s && s.genre === p.genre && s.id === p.id && (!p.page || p.page === s.page)) {
                            mettreEnPause('🔴 ' + s.texte + ' · ligne ' + (this._index + 1) + ' : ' + decrire(this.currentCommand()), moi);
                            return false;
                        }
                    }
                }
            }
            return _exec.call(this);
        };
    }
    D.poser = function (p) {
        p = Object.assign({ valeur: null, page: null, ligne: null }, p);
        D.points.push(p); dessiner(); return p;
    };
    D.retirer = function (i) { D.points.splice(i, 1); dessiner(); };

    // ── ce qui tourne en ce moment ──────────────────────────────────────────
    function quiTourne() {
        var l = [];
        function voir(it, ou) {
            while (it && it.isRunning && it.isRunning()) {
                var cmd = it.currentCommand();
                if (!cmd || cmd.code === 0) { it = it._childInterpreter; continue; }   // au bout de sa page : il ne fait rien
                var s = source(it);
                l.push({ texte: (s ? s.texte : ou) + ' · ligne ' + (it._index + 1) + ' : ' + decrire(it.currentCommand()) });
                it = it._childInterpreter;
            }
        }
        if (window.$gameMap) {
            voir($gameMap._interpreter, 'la carte');
            $gameMap.events().forEach(function (e) { if (e._interpreter) voir(e._interpreter, 'parallèle'); });
            ($gameMap._commonEvents || []).forEach(function (c) { if (c._interpreter) voir(c._interpreter, 'événement commun'); });
        }
        if (window.$gameTroop && $gameTroop._interpreter) voir($gameTroop._interpreter, 'la troupe');
        return l;
    }
    D.quiTourne = quiTourne;

    // ── le panneau ──────────────────────────────────────────────────────────
    var panneau, bouton, onglet = 'sw', filtre = '', majAuto = null;
    function construire() {
        if (panneau) return;
        var css = document.createElement('style');
        css.textContent =
            '#dbg{position:fixed;top:0;right:0;bottom:0;width:380px;z-index:99990;background:rgba(22,20,28,.97);color:#e8e6ef;font:12.5px/1.35 "Segoe UI",system-ui,sans-serif;display:none;flex-direction:column;border-left:2px solid #6b4fd8;box-shadow:-6px 0 24px rgba(0,0,0,.4)}' +
            '#dbg.ouvert{display:flex}#dbg .h{display:flex;gap:6px;align-items:center;padding:8px 10px;border-bottom:1px solid #3a3740}#dbg .h b{flex:1;font-size:14px}' +
            '#dbg button{font:inherit;color:inherit;background:#2c2836;border:1px solid #4a4555;border-radius:5px;padding:2px 7px;cursor:pointer}#dbg button:hover{border-color:#9d85ff}#dbg button.p{background:#6b4fd8;border-color:#6b4fd8}' +
            '#dbg .tabs{display:flex;gap:2px;padding:6px 8px 0;flex-wrap:wrap}#dbg .tabs button{border-radius:6px 6px 0 0}#dbg .tabs button.on{background:#6b4fd8;border-color:#6b4fd8}' +
            '#dbg .arret{background:#7a2b22;border-bottom:1px solid #c0392b;padding:8px 10px;display:none}#dbg .arret.on{display:block}#dbg .arret .r{margin-bottom:6px;font-weight:600}' +
            '#dbg input,#dbg select{font:inherit;color:inherit;background:#17161a;border:1px solid #4a4555;border-radius:5px;padding:3px 6px}' +
            '#dbg .f{padding:6px 10px}#dbg .f input{width:100%;box-sizing:border-box}#dbg .c{flex:1;overflow:auto;padding:0 10px 10px}' +
            '#dbg .l{display:flex;gap:6px;align-items:center;padding:3px 0;border-bottom:1px solid #2c2836}#dbg .l .n{width:36px;color:#a29dab;text-align:right}#dbg .l .t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
            '#dbg .on1{color:#4cc77f;font-weight:600}#dbg .off1{color:#a29dab}#dbg .l input.v{width:70px}#dbg .g{color:#9d85ff;font-weight:600;margin:8px 0 3px}#dbg .petit{font-size:11.5px;color:#a29dab}' +
            '#dbgBouton{position:fixed;right:10px;bottom:10px;z-index:99980;font:16px sans-serif;background:rgba(22,20,28,.85);color:#fff;border:1px solid #6b4fd8;border-radius:8px;padding:3px 8px;cursor:pointer;opacity:.6}#dbgBouton:hover{opacity:1}';
        document.head.appendChild(css);
        panneau = document.createElement('div'); panneau.id = 'dbg';
        panneau.innerHTML = '<div class="h"><b>🐞 Le débogueur</b><span class="petit">F10</span><button data-x>✕</button></div>' +
            '<div class="arret"><div class="r"></div><div class="ou petit"></div><div style="margin-top:6px;display:flex;gap:6px"><button class="p" data-cont>▶ Continuer</button><button data-pas>⏭ Pas à pas</button></div></div>' +
            '<div class="tabs"><button data-o="sw">⚑ Interrupteurs</button><button data-o="var"># Variables</button><button data-o="eq">👥 Équipe</button><button data-o="carte">🗺 Carte</button><button data-o="pts">🔴 Arrêts</button></div>' +
            '<div class="f"><input placeholder="Chercher (nom ou numéro)…"></div><div class="c"></div>';
        document.body.appendChild(panneau);
        bouton = document.createElement('button'); bouton.id = 'dbgBouton'; bouton.textContent = '🐞'; bouton.title = 'Le débogueur (F10)';
        bouton.onclick = function () { D.ouvert ? fermer() : ouvrir(); };
        document.body.appendChild(bouton);
        panneau.querySelector('[data-x]').onclick = fermer;
        panneau.querySelector('[data-cont]').onclick = function () { D.continuer(); };
        panneau.querySelector('[data-pas]').onclick = function () { D.pasAPas(); };
        panneau.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { onglet = b.getAttribute('data-o'); dessiner(); }; });
        var f = panneau.querySelector('.f input');
        f.oninput = function () { filtre = f.value.trim().toLowerCase(); dessiner(); };
        // les touches tapées dans le panneau ne vont pas au jeu
        ['keydown', 'keyup'].forEach(function (t) { panneau.addEventListener(t, function (e) { if (e.key !== 'F10') e.stopPropagation(); }); });
    }
    function ouvrir() {
        construire(); D.ouvert = true; panneau.classList.add('ouvert'); dessiner();
        clearInterval(majAuto); majAuto = setInterval(function () { if (D.ouvert && !panneau.contains(document.activeElement)) dessiner(); }, 700);
    }
    function fermer() { if (!panneau) return; D.ouvert = false; panneau.classList.remove('ouvert'); clearInterval(majAuto); }
    D.ouvrir = ouvrir; D.fermer = fermer;
    function garde(id, nom) { return !filtre || String(id) === filtre || String(nom || '').toLowerCase().indexOf(filtre) >= 0; }
    function dessiner() {
        if (!panneau || !window.$dataSystem || !window.$gameSwitches) return;
        var a = panneau.querySelector('.arret');
        a.classList.toggle('on', !!D.pause);
        if (D.pause) {
            a.querySelector('.r').textContent = '⏸ En pause — ' + D.pause.raison;
            var t = quiTourne().map(function (x) { return x.texte; });
            a.querySelector('.ou').textContent = t.length ? 'En cours : ' + t.slice(0, 4).join(' ⟶ ') + (t.length > 4 ? ' (+' + (t.length - 4) + ')' : '') : '';
            a.querySelector('[data-pas]').style.display = D.pause.it ? '' : 'none';
        }
        panneau.querySelectorAll('[data-o]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-o') === onglet); });
        panneau.querySelector('.f').style.display = (onglet === 'sw' || onglet === 'var') ? '' : 'none';
        var c = panneau.querySelector('.c'), h = '';
        if (onglet === 'sw') {
            for (var i = 1; i < $dataSystem.switches.length; i++) {
                var n = $dataSystem.switches[i]; if (!garde(i, n) || (!n && !filtre && !$gameSwitches.value(i))) continue;
                var v = $gameSwitches.value(i);
                h += '<div class="l"><span class="n">' + i + '</span><span class="t" title="' + txt(n) + '">' + txt(n || '—') + '</span><button data-sw="' + i + '" class="' + (v ? 'on1' : 'off1') + '">' + (v ? 'ON' : 'OFF') + '</button><button data-psw="' + i + '" title="Pause quand il change">🔴</button></div>';
            }
            h = '<div class="petit" style="margin:4px 0">Les interrupteurs nommés, et ceux qui sont ON. Clic : changer. 🔴 : pause quand il change.</div>' + h;
        } else if (onglet === 'var') {
            for (var j = 1; j < $dataSystem.variables.length; j++) {
                var nv = $dataSystem.variables[j], val = $gameVariables.value(j); if (!garde(j, nv) || (!nv && !filtre && !val)) continue;
                h += '<div class="l"><span class="n">' + j + '</span><span class="t" title="' + txt(nv) + '">' + txt(nv || '—') + '</span><input class="v" data-var="' + j + '" value="' + txt(val) + '"><button data-pvar="' + j + '" title="Pause quand elle change">🔴</button></div>';
            }
            h = '<div class="petit" style="margin:4px 0">Les variables nommées, et celles qui ne valent pas 0. Entrée : changer.</div>' + h;
        } else if (onglet === 'eq') {
            h += '<div class="l"><span class="t">💰 Or</span><input class="v" data-or value="' + $gameParty.gold() + '"></div>';
            $gameParty.members().forEach(function (m) {
                h += '<div class="l"><span class="t"><b>' + txt(m.name()) + '</b> · PV ' + m.hp + '/' + m.mhp + ' · PM ' + m.mp + '</span>niv. <input class="v" style="width:48px" data-niv="' + m.actorId() + '" value="' + m.level + '"></div>';
            });
            h += '<div style="margin:8px 0;display:flex;gap:6px;flex-wrap:wrap"><button data-soin>✚ Tout soigner</button></div>' +
                 '<div class="g">Donner un objet</div><div class="l"><input data-objet placeholder="nom ou numéro" style="flex:1"><input class="v" data-nb value="1" style="width:44px"><button data-donner>Donner</button></div><div class="petit" data-retour></div>';
        } else if (onglet === 'carte') {
            var tourne = quiTourne();
            h += '<div class="g">Ce qui tourne</div>' + (tourne.length ? tourne.map(function (x) { return '<div class="petit">▸ ' + txt(x.texte) + '</div>'; }).join('') : '<div class="petit">Rien.</div>');
            h += '<div class="g">Aller</div><div class="l">carte <input class="v" style="width:46px" data-tc value="' + $gameMap.mapId() + '"> x <input class="v" style="width:40px" data-tx value="' + $gamePlayer.x + '"> y <input class="v" style="width:40px" data-ty value="' + $gamePlayer.y + '"><button data-aller>Y aller</button></div>';
            h += '<div class="g">Les événements de la carte ' + $gameMap.mapId() + '</div>';
            $gameMap.events().forEach(function (e) {
                var d = e.event(); if (!d) return;
                h += '<div class="l"><span class="n">' + e.eventId() + '</span><span class="t" title="' + txt(d.name) + '">' + txt(d.name) + ' <span class="petit">· p. ' + (e._pageIndex + 1) + ' · (' + e.x + ', ' + e.y + ')</span></span><button data-lancer="' + e.eventId() + '" title="Le lancer">▶</button><button data-pres="' + e.eventId() + '" title="Y aller">📍</button></div>';
            });
        } else if (onglet === 'pts') {
            h += '<div class="petit" style="margin:4px 0">Le jeu se met en pause quand un point d\'arrêt est touché.</div>';
            D.points.forEach(function (p, i) {
                var t = p.genre === 'sw' ? '⚑ interrupteur ' + p.id + (p.valeur !== null ? ' → ' + (p.valeur ? 'ON' : 'OFF') : ' change')
                    : p.genre === 'var' ? '# variable ' + p.id + (p.valeur !== null ? ' = ' + p.valeur : ' change')
                    : p.genre === 'ev' ? '🗺 év. ' + p.id + (p.page ? ' page ' + p.page : '') + ' · ligne ' + p.ligne : '⚙ év. commun ' + p.id + ' · ligne ' + p.ligne;
                h += '<div class="l"><span class="t">' + txt(t) + '</span><button data-retirer="' + i + '">✕</button></div>';
            });
            if (!D.points.length) h += '<div class="petit">Aucun.</div>';
            h += '<div class="g">Poser un point d\'arrêt</div><div class="l"><select data-pg><option value="sw">Interrupteur</option><option value="var">Variable</option><option value="ev">Événement de la carte</option><option value="ce">Événement commun</option></select>' +
                 '<input class="v" style="width:52px" data-pid placeholder="n°"></div><div class="l"><input class="v" style="width:70px" data-pval placeholder="valeur"><input class="v" style="width:52px" data-ppage placeholder="page"><input class="v" style="width:52px" data-pligne placeholder="ligne"><button class="p" data-poser>Poser</button></div>' +
                 '<div class="petit">Valeur : vide = à chaque changement (ON / OFF, ou un nombre). Ligne : la ligne de la commande (la 1ʳᵉ = 1) ; page : vide = toutes.</div>';
        }
        // redessiné seulement si ce qu'il montre a changé : une case où l'on tape ne disparaît pas sous les doigts
        if (c._dernier === onglet + '|' + h) return;
        c._dernier = onglet + '|' + h;
        c.innerHTML = h;
        c.querySelectorAll('[data-sw]').forEach(function (b) { b.onclick = function () { var id = Number(b.getAttribute('data-sw')); $gameSwitches.setValue(id, !$gameSwitches.value(id)); dessiner(); }; });
        c.querySelectorAll('[data-psw]').forEach(function (b) { b.onclick = function () { D.poser({ genre: 'sw', id: Number(b.getAttribute('data-psw')) }); b.textContent = '✓'; }; });
        c.querySelectorAll('[data-pvar]').forEach(function (b) { b.onclick = function () { D.poser({ genre: 'var', id: Number(b.getAttribute('data-pvar')) }); b.textContent = '✓'; }; });
        c.querySelectorAll('[data-var]').forEach(function (i) { i.onkeydown = function (e) { if (e.key === 'Enter') { $gameVariables.setValue(Number(i.getAttribute('data-var')), Number(i.value) || 0); i.blur(); dessiner(); } }; });
        var or = c.querySelector('[data-or]'); if (or) or.onkeydown = function (e) { if (e.key === 'Enter') { $gameParty.gainGold((Number(or.value) || 0) - $gameParty.gold()); or.blur(); dessiner(); } };
        c.querySelectorAll('[data-niv]').forEach(function (i) { i.onkeydown = function (e) { if (e.key === 'Enter') { $gameActors.actor(Number(i.getAttribute('data-niv'))).changeLevel(Math.max(1, Math.min(99, Number(i.value) || 1)), false); i.blur(); dessiner(); } }; });
        var soin = c.querySelector('[data-soin]'); if (soin) soin.onclick = function () { $gameParty.members().forEach(function (m) { m.recoverAll(); }); dessiner(); };
        var donner = c.querySelector('[data-donner]'); if (donner) donner.onclick = function () {
            var q = c.querySelector('[data-objet]').value.trim().toLowerCase(), nb = Math.max(1, Number(c.querySelector('[data-nb]').value) || 1), trouve = null;
            [$dataItems, $dataWeapons, $dataArmors].some(function (l) { trouve = l.filter(function (x) { return x && x.name && (String(x.id) === q || x.name.toLowerCase() === q); })[0] || l.filter(function (x) { return x && x.name && x.name.toLowerCase().indexOf(q) >= 0; })[0]; return !!trouve && q; });
            var r = c.querySelector('[data-retour]');
            if (!q || !trouve) { r.textContent = 'Introuvable.'; return; }
            $gameParty.gainItem(trouve, nb); r.textContent = '✓ ' + nb + ' × ' + trouve.name;
        };
        var aller = c.querySelector('[data-aller]'); if (aller) aller.onclick = function () {
            var carte = Number(c.querySelector('[data-tc]').value), x = Number(c.querySelector('[data-tx]').value), y = Number(c.querySelector('[data-ty]').value);
            if (!$dataMapInfos[carte]) return; $gamePlayer.reserveTransfer(carte, x, y, $gamePlayer.direction(), 0); D.continuer();
        };
        c.querySelectorAll('[data-lancer]').forEach(function (b) { b.onclick = function () { var e = $gameMap.event(Number(b.getAttribute('data-lancer'))); if (e) e.start(); D.continuer(); }; });
        c.querySelectorAll('[data-pres]').forEach(function (b) { b.onclick = function () { var e = $gameMap.event(Number(b.getAttribute('data-pres'))); if (e) { $gamePlayer.locate(e.x, e.y + 1 < $gameMap.height() ? e.y + 1 : e.y - 1); $gamePlayer.setDirection(e.y + 1 < $gameMap.height() ? 8 : 2); } dessiner(); }; });
        c.querySelectorAll('[data-retirer]').forEach(function (b) { b.onclick = function () { D.retirer(Number(b.getAttribute('data-retirer'))); }; });
        var poser = c.querySelector('[data-poser]'); if (poser) poser.onclick = function () {
            var g = c.querySelector('[data-pg]').value, id = Number(c.querySelector('[data-pid]').value), v = c.querySelector('[data-pval]').value.trim();
            var page = Number(c.querySelector('[data-ppage]').value) || null, ligne = Number(c.querySelector('[data-pligne]').value) || null;
            if (!id) return;
            if ((g === 'ev' || g === 'ce') && !ligne) ligne = 1;
            var valeur = v === '' ? null : g === 'sw' ? /^(on|1|oui|vrai)$/i.test(v) : Number(v);
            D.poser({ genre: g, id: id, valeur: valeur, page: g === 'ev' ? page : null, ligne: (g === 'ev' || g === 'ce') ? ligne : null });
        };
    }

    // ── démarrer : seulement servi par le Studio, pour le chef et les admins ──
    window.addEventListener('keydown', function (e) { if (e.key === 'F10' && D.actif) { e.preventDefault(); e.stopPropagation(); D.ouvert ? fermer() : ouvrir(); } }, true);
    window.addEventListener('load', function () {
        if (!window.SceneManager || !/^https?:$/.test(location.protocol)) return;
        if (navigator.webdriver && !window.__debogueurBanc) return;
        fetch('/api/acces/moi', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (m) {
            if (!m || !m.connecte || (m.role !== 'chef' && m.role !== 'admin')) return;
            D.actif = true; brancher(); construire();
        }).catch(function () {});
    });
})();
