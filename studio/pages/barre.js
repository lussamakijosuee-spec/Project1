/*
 * LA BARRE DU STUDIO (2026-12-14 ; JOKO, sur les idées pour le Studio : « cet ordre »,
 * la n° 1 : une barre latérale commune et la personnalisation).
 * Ajoutée par le serveur à chaque page du Studio (comme recherche.js et acces.js).
 *
 *  ☰ (ou Ctrl+B) ouvre le tiroir : tous les outils, rangés comme sur l'accueil, la
 *  page où l'on est en surbrillance, un filtre, ⭐ pour épingler un outil (il passe
 *  en tête, et dans l'en-tête de chaque page), les derniers ouverts. « 📌 Garder
 *  ouverte » la fixe à gauche (la page se décale, ses barres fixées aussi).
 *  ⚙ La personnalisation : la couleur d'accent, clair / sombre / comme Windows,
 *  la taille du texte. Alt+1…9 ouvre les outils épinglés.
 *  Tout est gardé dans ce navigateur (localStorage « studio.perso ») : chacun le sien.
 */
(function () {
    'use strict';
    if (window.__barreStudio) return; window.__barreStudio = true;
    var CLE = 'studio.perso', LARGEUR = 264;
    var PALETTES = {
        clair: { '--fond': '#f6f5f2', '--panneau': '#ffffff', '--bord': '#dddad3', '--texte': '#1f1d1a', '--discret': '#6d6860', '--ok': '#1f8a4c', '--alerte': '#c0392b', 'color-scheme': 'light' },
        sombre: { '--fond': '#17161a', '--panneau': '#211f25', '--bord': '#3a3740', '--texte': '#ece9f1', '--discret': '#a29dab', '--ok': '#4cc77f', '--alerte': '#ff7a6b', 'color-scheme': 'dark' }
    };
    var ACCENTS = [['Violet', '#6b4fd8', '#9d85ff'], ['Bleu', '#2f6fd6', '#6fa3ff'], ['Vert', '#1f8a5a', '#4cc78f'], ['Rouge', '#c0392b', '#ff7a6b'],
                   ['Orange', '#c56a12', '#ffa94d'], ['Rose', '#c2417a', '#ff7fb5'], ['Turquoise', '#11867f', '#45d1c4'], ['Or', '#a07d0c', '#e6c04a']];
    function lire() { try { return JSON.parse(localStorage.getItem(CLE) || '{}'); } catch (e) { return {}; } }
    function garder(p) { try { localStorage.setItem(CLE, JSON.stringify(p)); } catch (e) {} }
    var P = lire();
    P.epingles = P.epingles || []; P.theme = P.theme || 'auto'; P.taille = P.taille || 14;

    // ── la personnalisation : posée tout de suite (un <style> de plus en tête) ──
    var style = document.createElement('style'); style.id = 'perso-studio';
    document.head.appendChild(style);
    function sombreMaintenant() { return P.theme === 'sombre' || (P.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
    function hex(c) { var m = /^#?([0-9a-f]{6})$/i.exec(c || ''); return m ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4), 16)] : null; }
    function melange(a, b, t) { var x = hex(a), y = hex(b); if (!x || !y) return a; return '#' + x.map(function (v, i) { return Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, '0'); }).join(''); }
    function appliquer() {
        var sombre = sombreMaintenant(), pal = P.theme === 'auto' ? null : PALETTES[P.theme], css = '';
        var vars = [];
        if (pal) Object.keys(pal).forEach(function (k) { vars.push(k + ':' + pal[k]); });
        if (P.accent) {
            var a = ACCENTS.filter(function (x) { return x[1] === P.accent || x[2] === P.accent; })[0];
            var ac = a ? (sombre ? a[2] : a[1]) : P.accent;
            vars.push('--accent:' + ac, '--accent-doux:' + melange(ac, sombre ? '#17161a' : '#ffffff', sombre ? 0.22 : 0.12));
        }
        if (vars.length) css += ':root{' + vars.join(';') + '}';
        if (P.taille && P.taille !== 14) css += 'body{font-size:' + P.taille + 'px}';
        css += PAGE_CSS;
        style.textContent = css;
        document.documentElement.classList.toggle('studio-garde', !!P.garde);
        if (document.body) document.body.classList.toggle('studio-garde', !!P.garde);
    }
    var PAGE_CSS =
        '#barreStudio{position:fixed;top:0;left:0;bottom:0;width:' + LARGEUR + 'px;z-index:9500;background:var(--panneau);border-right:1px solid var(--bord);display:flex;flex-direction:column;transform:translateX(-102%);transition:transform .18s ease;box-shadow:4px 0 24px rgba(0,0,0,.18);font:13.5px/1.35 "Segoe UI",system-ui,sans-serif;color:var(--texte)}' +
        '#barreStudio.ouverte{transform:none}html.studio-garde #barreStudio{transform:none;box-shadow:none}' +
        'body.studio-garde{margin-left:' + LARGEUR + 'px}' +
        '#barreStudio .haut{display:flex;align-items:center;gap:6px;padding:10px 10px 6px}#barreStudio .haut b{flex:1;font-size:15px}' +
        '#barreStudio button{font:inherit;background:none;border:1px solid transparent;border-radius:6px;padding:2px 6px;cursor:pointer;color:inherit}#barreStudio button:hover{border-color:var(--bord)}' +
        '#barreStudio input.filtre{margin:0 10px 6px;width:calc(100% - 20px);box-sizing:border-box;padding:5px 8px;border:1px solid var(--bord);border-radius:6px;background:var(--fond);color:inherit;font:inherit}' +
        '#barreStudio .liste{flex:1;overflow:auto;padding:0 6px 10px}' +
        '#barreStudio .g{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--discret);margin:10px 6px 3px}' +
        '#barreStudio .o{display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:7px;text-decoration:none;color:inherit}#barreStudio .o:hover{background:var(--accent-doux)}' +
        '#barreStudio .o.ici{background:var(--accent);color:#fff}#barreStudio .o .ic{width:20px;text-align:center}#barreStudio .o .t{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#barreStudio .o .e{opacity:0;font-size:12px;padding:0 3px;border:0}#barreStudio .o:hover .e,#barreStudio .o .e.oui{opacity:1}' +
        '#barreStudio .bas{border-top:1px solid var(--bord);padding:8px 10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
        '#barreStudio .perso{border-top:1px solid var(--bord);padding:8px 10px;display:none}#barreStudio .perso.ouverte{display:block}' +
        '#barreStudio .perso .ligne{display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin:5px 0}' +
        '#barreStudio .pastilleCouleur{width:20px;height:20px;border-radius:50%;border:2px solid var(--panneau);outline:1px solid var(--bord);cursor:pointer;padding:0}#barreStudio .pastilleCouleur.oui{outline:2px solid var(--texte)}' +
        '#voileStudio{position:fixed;inset:0;z-index:9400;background:rgba(0,0,0,.25);display:none}#voileStudio.ouvert{display:block}html.studio-garde #voileStudio{display:none}' +
        '.boutonBarre{font-size:18px;line-height:1;padding:4px 8px;border:1px solid var(--bord);border-radius:7px;background:var(--panneau);color:var(--texte);cursor:pointer}' +
        '.boutonBarre:hover{border-color:var(--accent)}#boutonBarreFlottant{position:fixed;top:10px;left:10px;z-index:9300}' +
        '.epinglesEntete{display:flex;gap:3px;align-items:center}.epinglesEntete a{text-decoration:none;font-size:17px;padding:2px 4px;border-radius:6px}.epinglesEntete a:hover{background:var(--accent-doux)}.epinglesEntete a.ici{outline:1px solid var(--accent)}';
    appliquer();
    if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', appliquer); } catch (e) {}

    // ── les outils : lus sur l'accueil (un outil ajouté à l'accueil y est tout seul) ──
    var OUTILS = null;
    function chargerOutils() {
        if (OUTILS) return Promise.resolve(OUTILS);
        return fetch('/', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
            var doc = new DOMParser().parseFromString(t, 'text/html'), groupes = [];
            doc.querySelectorAll('section.groupe').forEach(function (s) {
                var h = s.querySelector('h2.sec'), nom = h ? (h.childNodes[0] ? h.childNodes[0].textContent : h.textContent).trim() : '';
                var o = [];
                s.querySelectorAll('a.outil').forEach(function (a) {
                    var ic = a.querySelector('.ic'), t2 = a.querySelector('h2');
                    o.push({ href: a.getAttribute('href'), ic: ic ? ic.textContent.trim() : '•', titre: t2 ? t2.textContent.trim() : a.getAttribute('href') });
                });
                if (o.length) groupes.push({ nom: nom, outils: o });
            });
            OUTILS = groupes;
            return groupes;
        }).catch(function () { OUTILS = []; return []; });
    }
    function tous() { var l = []; (OUTILS || []).forEach(function (g) { g.outils.forEach(function (o) { l.push(o); }); }); return l; }
    function parHref(h) { return tous().filter(function (o) { return o.href === h; })[0]; }
    function ici(href) { return href === location.pathname || (href === '/' && location.pathname === '/'); }

    // ── le tiroir ───────────────────────────────────────────────────────────
    var barre, voile, liste, filtre, persoBloc;
    function txt(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function construire() {
        if (barre) return;
        voile = document.createElement('div'); voile.id = 'voileStudio'; voile.onclick = fermer;
        barre = document.createElement('nav'); barre.id = 'barreStudio'; barre.setAttribute('aria-label', 'Les outils du Studio');
        barre.innerHTML = '<div class="haut"><b>🛠 Le Studio</b><button data-garde title="Garder la barre ouverte à gauche">📌</button><button data-fermer title="Fermer (Échap)">✕</button></div>' +
            '<input class="filtre" placeholder="Filtrer les outils…" aria-label="Filtrer les outils">' +
            '<div class="liste"></div>' +
            '<div class="perso"></div>' +
            '<div class="bas"><a class="o" href="/" style="padding:2px 6px"><span class="ic">🏠</span>Accueil</a><span style="flex:1"></span>' +
            '<button data-recherche title="Chercher partout (Ctrl+K)">🔎</button><button data-perso title="Personnaliser">⚙</button></div>';
        document.body.appendChild(voile); document.body.appendChild(barre);
        liste = barre.querySelector('.liste'); filtre = barre.querySelector('.filtre'); persoBloc = barre.querySelector('.perso');
        filtre.oninput = dessiner;
        filtre.onkeydown = function (e) {
            if (e.key === 'Enter') { var a = liste.querySelector('a.o'); if (a) location.href = a.getAttribute('href'); }
            if (e.key === 'Escape') { filtre.value ? (filtre.value = '', dessiner()) : fermer(); }
        };
        barre.querySelector('[data-fermer]').onclick = function () { if (P.garde) { P.garde = false; garder(P); appliquer(); decaler(); } fermer(); };
        barre.querySelector('[data-garde]').onclick = function () { P.garde = !P.garde; garder(P); appliquer(); decaler(); if (!P.garde) fermer(); dessinerBas(); };
        barre.querySelector('[data-perso]').onclick = function () { persoBloc.classList.toggle('ouverte'); dessinerPerso(); };
        barre.querySelector('[data-recherche]').onclick = function () { if (window.Recherche) { if (!P.garde) fermer(); window.Recherche.ouvrir(); } };
        dessinerBas();
    }
    function dessinerBas() { if (barre) barre.querySelector('[data-garde]').style.color = P.garde ? 'var(--accent)' : ''; }
    function ligne(o, etoile) {
        var oui = P.epingles.indexOf(o.href) >= 0;
        return '<a class="o' + (ici(o.href) ? ' ici' : '') + '" href="' + txt(o.href) + '"><span class="ic">' + txt(o.ic) + '</span><span class="t">' + txt(o.titre) + '</span>' +
            (etoile ? '<button class="e' + (oui ? ' oui' : '') + '" data-epingle="' + txt(o.href) + '" title="' + (oui ? 'Désépingler' : 'Épingler en tête et dans l\'en-tête') + '">' + (oui ? '⭐' : '☆') + '</button>' : '') + '</a>';
    }
    function dessiner() {
        if (!barre) return;
        var f = (filtre.value || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        function garde(o) { return !f || (o.titre + ' ' + o.href).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(f) >= 0; }
        var h = '';
        var ep = P.epingles.map(parHref).filter(Boolean).filter(garde);
        if (ep.length) h += '<div class="g">⭐ Épinglés</div>' + ep.map(function (o) { return ligne(o, true); }).join('');
        if (!f) {
            var rec = []; try { rec = JSON.parse(localStorage.getItem('studio.recents') || '[]'); } catch (e) {}
            var r = rec.map(function (x) { return parHref(x.href); }).filter(function (o) { return o && P.epingles.indexOf(o.href) < 0 && !ici(o.href); }).slice(0, 4);
            if (r.length) h += '<div class="g">🕘 Récemment</div>' + r.map(function (o) { return ligne(o, true); }).join('');
        }
        (OUTILS || []).forEach(function (g) {
            var o = g.outils.filter(garde);
            if (o.length) h += '<div class="g">' + txt(g.nom) + '</div>' + o.map(function (x) { return ligne(x, true); }).join('');
        });
        if (!h) h = '<div class="g">Rien ne correspond.</div>';
        liste.innerHTML = h;
        liste.querySelectorAll('[data-epingle]').forEach(function (b) {
            b.onclick = function (e) {
                e.preventDefault(); e.stopPropagation();
                var href = b.getAttribute('data-epingle'), i = P.epingles.indexOf(href);
                if (i >= 0) P.epingles.splice(i, 1); else P.epingles.push(href);
                garder(P); dessiner(); entete();
            };
        });
        var c = liste.querySelector('.o.ici'); if (c && c.scrollIntoView && !f) c.scrollIntoView({ block: 'nearest' });
    }
    function dessinerPerso() {
        var sombre = sombreMaintenant(), h = '<div class="ligne"><b style="font-size:12px">Couleur</b></div><div class="ligne">';
        ACCENTS.forEach(function (a) {
            var c = sombre ? a[2] : a[1];
            h += '<button class="pastilleCouleur' + (P.accent === a[1] ? ' oui' : '') + '" data-accent="' + a[1] + '" title="' + a[0] + '" style="background:' + c + '"></button>';
        });
        h += '<button data-accent="" title="Celle du Studio" style="font-size:11px">↺</button></div>' +
            '<div class="ligne"><b style="font-size:12px">Thème</b> ' + [['auto', 'Comme Windows'], ['clair', 'Clair'], ['sombre', 'Sombre']].map(function (t) {
                return '<button data-theme="' + t[0] + '" style="' + (P.theme === t[0] ? 'border-color:var(--accent)' : '') + '">' + t[1] + '</button>';
            }).join('') + '</div>' +
            '<div class="ligne"><b style="font-size:12px">Texte</b> ' + [13, 14, 15, 16].map(function (n) {
                return '<button data-taille="' + n + '" style="font-size:' + n + 'px;' + (P.taille === n ? 'border-color:var(--accent)' : '') + '">A</button>';
            }).join('') + '</div>' +
            '<div class="ligne" style="font-size:11.5px;color:var(--discret)">Gardé dans ce navigateur seulement. Alt+1…9 : tes outils épinglés.</div>';
        persoBloc.innerHTML = h;
        persoBloc.querySelectorAll('[data-accent]').forEach(function (b) { b.onclick = function () { P.accent = b.getAttribute('data-accent') || null; garder(P); appliquer(); dessinerPerso(); }; });
        persoBloc.querySelectorAll('[data-theme]').forEach(function (b) { b.onclick = function () { P.theme = b.getAttribute('data-theme'); garder(P); appliquer(); dessinerPerso(); }; });
        persoBloc.querySelectorAll('[data-taille]').forEach(function (b) { b.onclick = function () { P.taille = Number(b.getAttribute('data-taille')); garder(P); appliquer(); dessinerPerso(); }; });
    }
    function ouvrir() {
        construire();
        chargerOutils().then(function () { dessiner(); });
        barre.classList.add('ouverte'); voile.classList.add('ouvert');
        setTimeout(function () { if (!P.garde) filtre.focus(); }, 30);
    }
    function fermer() { if (!barre) return; barre.classList.remove('ouverte'); voile.classList.remove('ouvert'); }
    function basculer() { if (barre && barre.classList.contains('ouverte') && !P.garde) fermer(); else ouvrir(); }

    // ── la barre gardée ouverte : les barres fixées au bord gauche se décalent aussi ──
    var decales = [];
    function decaler() {
        decales.forEach(function (d) { d.el.style.left = d.avant; }); decales = [];
        if (!P.garde) return;
        var candidats = [];
        Array.prototype.forEach.call(document.body.children, function (e) { candidats.push(e); Array.prototype.forEach.call(e.children, function (f) { candidats.push(f); }); });
        candidats.forEach(function (el) {
            if (el.id === 'barreStudio' || el.id === 'voileStudio' || el.id === 'badgeAcces' || el.id === 'boutonBarreFlottant') return;
            var cs = getComputedStyle(el);
            if (cs.position !== 'fixed' || el.style.left) return;   // placée par la page elle-même (une bulle à la souris) : laissée
            var gauche = parseFloat(cs.left);
            if (!isFinite(gauche)) return;
            decales.push({ el: el, avant: el.style.left });
            el.style.left = (gauche + LARGEUR) + 'px';
        });
        var b = document.getElementById('badgeAcces'); if (b) b.style.left = (12 + LARGEUR) + 'px';
    }

    // ── l'en-tête de chaque page : ☰, et les outils épinglés ────────────────
    function entete() {
        var h = document.querySelector('header.barre-studio');
        if (!h) {
            if (!document.getElementById('boutonBarreFlottant')) {
                var f = document.createElement('button'); f.id = 'boutonBarreFlottant'; f.className = 'boutonBarre'; f.textContent = '☰'; f.title = 'Les outils (Ctrl+B)'; f.onclick = basculer;
                document.body.appendChild(f);
            }
            return;
        }
        var b = h.querySelector('.boutonBarre');
        if (!b) { b = document.createElement('button'); b.className = 'boutonBarre'; b.textContent = '☰'; b.title = 'Les outils (Ctrl+B)'; b.onclick = basculer; h.insertBefore(b, h.firstChild); }
        var ep = h.querySelector('.epinglesEntete');
        if (!ep) { ep = document.createElement('span'); ep.className = 'epinglesEntete'; b.insertAdjacentElement('afterend', ep); }
        chargerOutils().then(function () {
            ep.innerHTML = P.epingles.map(parHref).filter(Boolean).slice(0, 9).map(function (o, i) {
                return '<a href="' + txt(o.href) + '" class="' + (ici(o.href) ? 'ici' : '') + '" title="' + txt(o.titre) + ' (Alt+' + (i + 1) + ')">' + txt(o.ic) + '</a>';
            }).join('');
        });
    }

    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); basculer(); return; }
        if (e.altKey && !e.ctrlKey && /^[1-9]$/.test(e.key)) {
            var o = P.epingles.map(parHref).filter(Boolean)[Number(e.key) - 1];
            if (o) { e.preventDefault(); location.href = o.href; }
        }
        if (e.key === 'Escape' && barre && barre.classList.contains('ouverte') && !P.garde && document.activeElement !== filtre) fermer();
    });
    function demarrer() {
        appliquer(); entete();
        if (P.garde) { ouvrir(); setTimeout(decaler, 50); setTimeout(decaler, 800); }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
    window.BarreStudio = { ouvrir: ouvrir, fermer: fermer, basculer: basculer, perso: function () { return P; }, outils: chargerOutils, decaler: decaler,
                           _regler: function (p) { Object.assign(P, p); garder(P); appliquer(); entete(); if (barre) dessiner(); } };
})();
