/*
 * Ctrl+K — chercher partout dans le Studio (2026-12-11).
 * Le serveur ajoute ce script à chaque page du Studio. Ctrl+K (⌘K sur Mac) ou « / »
 * (hors d'une case où l'on écrit) ouvre la recherche ; ↑ ↓ choisissent, Entrée ouvre,
 * Ctrl+Entrée ouvre dans un nouvel onglet, Échap ferme. Tout seul : il n'a besoin
 * de rien d'autre sur la page.
 */
(function () {
    'use strict';
    if (window.Recherche) return;
    var NOMS = { outil: 'Outils du Studio', recette: 'Recettes', troupe: 'Troupes', ennemi: 'Ennemis', heros: 'Héros', competence: 'Compétences', objet: 'Objets', arme: 'Armes', armure: 'Armures',
        etat: 'États', carte: 'Cartes', habitant: 'Habitants', quete: 'Quêtes', interrupteur: 'Interrupteurs', variable: 'Variables', evenement: 'Événements communs', classe: 'Classes',
        animation: 'Animations', note: 'Le carnet', article: 'Le guide (CLAUDE.md)', texte: 'Ce que dit le jeu' };
    var css = '#rechercheK{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;display:none;align-items:flex-start;justify-content:center;padding-top:9vh;font-family:inherit}' +
        '#rechercheK.ouvert{display:flex}' +
        '#rechercheK .k-cadre{width:min(720px,94vw);max-height:76vh;display:flex;flex-direction:column;background:var(--fond,#fff);color:var(--texte,#222);border:1px solid var(--bord,#ccc);border-radius:12px;box-shadow:0 18px 50px rgba(0,0,0,.35);overflow:hidden}' +
        '#rechercheK input{font:inherit;font-size:17px;padding:14px 16px;border:0;border-bottom:1px solid var(--bord,#ddd);outline:none;background:transparent;color:inherit}' +
        '#rechercheK .k-liste{overflow:auto;padding:4px 0}' +
        '#rechercheK .k-groupe{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--discret,#888);padding:8px 16px 2px}' +
        '#rechercheK .k-r{display:flex;gap:10px;align-items:baseline;padding:6px 16px;cursor:pointer;text-decoration:none;color:inherit}' +
        '#rechercheK .k-r.actif{background:var(--accent-doux,#e8e4ff)}' +
        '#rechercheK .k-ic{width:22px;text-align:center;flex:none}' +
        '#rechercheK .k-t{flex:none;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
        '#rechercheK .k-s{font-size:12px;color:var(--discret,#888);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}' +
        '#rechercheK .k-pied{font-size:11px;color:var(--discret,#888);padding:6px 16px;border-top:1px solid var(--bord,#ddd)}' +
        '#rechercheK .k-vide{padding:14px 16px;color:var(--discret,#888);font-size:13px}';
    var boite, champ, liste, pied, resultats = [], actif = 0, minuterie = null, demande = 0;
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
    function monter() {
        if (boite) return;
        var st = el('style'); st.textContent = css; document.head.appendChild(st);
        boite = el('div'); boite.id = 'rechercheK';
        var cadre = el('div', 'k-cadre');
        champ = el('input'); champ.type = 'search'; champ.placeholder = 'Chercher : un outil, une troupe, un ennemi, un habitant, une quête, une phrase…'; champ.setAttribute('aria-label', 'Chercher dans le Studio');
        liste = el('div', 'k-liste'); pied = el('div', 'k-pied', '↑ ↓ choisir · Entrée ouvrir · Ctrl+Entrée nouvel onglet · Échap fermer');
        cadre.appendChild(champ); cadre.appendChild(liste); cadre.appendChild(pied); boite.appendChild(cadre); document.body.appendChild(boite);
        boite.addEventListener('mousedown', function (e) { if (e.target === boite) fermer(); });
        champ.addEventListener('input', function () { clearTimeout(minuterie); minuterie = setTimeout(chercher, 120); });
        champ.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { e.preventDefault(); choisir(actif + 1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); choisir(actif - 1); }
            else if (e.key === 'Enter') { e.preventDefault(); aller(resultats[actif], e.ctrlKey || e.metaKey); }
            else if (e.key === 'Escape') { e.preventDefault(); fermer(); }
        });
    }
    function chercher() {
        var q = champ.value.trim(), n = ++demande;
        if (!q) { resultats = []; dessiner(''); return; }
        fetch('/api/chercher?q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (j) {
            if (n !== demande) return;
            resultats = j.resultats || []; actif = 0; dessiner(q);
        }).catch(function () { if (n === demande) { liste.innerHTML = ''; liste.appendChild(el('div', 'k-vide', 'Le Studio ne répond pas.')); } });
    }
    function dessiner(q) {
        liste.innerHTML = '';
        if (!q) { liste.appendChild(el('div', 'k-vide', 'Tape un nom, un numéro (« 92 »), un mot (« boss »), une phrase que dit un habitant…')); return; }
        if (!resultats.length) { liste.appendChild(el('div', 'k-vide', 'Rien pour « ' + q + ' ».')); return; }
        // rangés par genre, dans l'ordre du premier résultat de chacun
        var ordre = [], par = {};
        resultats.forEach(function (r) { if (!par[r.genre]) { par[r.genre] = []; ordre.push(r.genre); } par[r.genre].push(r); });
        var rangs = [];
        ordre.forEach(function (g) {
            liste.appendChild(el('div', 'k-groupe', NOMS[g] || g));
            par[g].forEach(function (r) {
                var i = rangs.length; rangs.push(r);
                var a = el('a', 'k-r'); a.href = r.href; a.setAttribute('data-genre', r.genre); a.setAttribute('data-href', r.href);
                a.appendChild(el('span', 'k-ic', r.ic || '·')); a.appendChild(el('span', 'k-t', r.titre)); a.appendChild(el('span', 'k-s', r.sous || ''));
                a.addEventListener('mousemove', function () { if (actif !== i) choisir(i); });
                a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.button === 1) return; e.preventDefault(); aller(r, false); });
                liste.appendChild(a);
            });
        });
        resultats = rangs; choisir(0);
    }
    function choisir(i) {
        var l = liste.querySelectorAll('.k-r'); if (!l.length) return;
        actif = (i + l.length) % l.length;
        [].forEach.call(l, function (a, k) { a.classList.toggle('actif', k === actif); });
        l[actif].scrollIntoView({ block: 'nearest' });
    }
    function aller(r, onglet) { if (!r) return; if (onglet) window.open(r.href, '_blank'); else { fermer(); location.href = r.href; } }
    function ouvrir(texte) {
        monter(); boite.classList.add('ouvert');
        if (texte !== undefined) champ.value = texte;
        champ.focus(); champ.select();
        chercher();
    }
    function fermer() { if (boite) boite.classList.remove('ouvert'); }
    function ecrit(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if (boite && boite.classList.contains('ouvert')) fermer(); else ouvrir(); return; }
        if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !ecrit(e.target) && !(boite && boite.classList.contains('ouvert'))) { e.preventDefault(); ouvrir(); }
    }, true);
    // les derniers outils ouverts : l'accueil les montre (« Récemment »), dans ce navigateur seulement
    try {
        if (/^\/[a-z]+$/.test(location.pathname)) {
            var l = JSON.parse(localStorage.getItem('studio.recents') || '[]').filter(function (r) { return r.href !== location.pathname; });
            l.unshift({ href: location.pathname }); localStorage.setItem('studio.recents', JSON.stringify(l.slice(0, 8)));
        }
    } catch (e) {}
    window.Recherche = { ouvrir: ouvrir, fermer: fermer };
})();
