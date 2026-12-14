/*
 * LE BADGE DU PORTIER (2026-12-14) — ajouté par le serveur à chaque page du Studio
 * (comme recherche.js) : qui je suis, qui d'autre est connecté et sur quelle page,
 * « ⚠ Léa est aussi sur cette page », se déconnecter ; « 👁 Lecture seule » pour
 * un visiteur. Toutes les 20 s, il dit au serveur sur quelle page on est.
 */
(function () {
    'use strict';
    if (window.__badgeAcces) return; window.__badgeAcces = true;
    var moi = null, autres = [], ouvert = false;
    var NOMS = { chef: 'Chef', admin: 'Admin', visiteur: 'Visiteur', joueur: 'Joueur', assistant: 'Assistant' };
    // par où chacun est entré : ce PC (ou la maison), la porte privée (Tailscale), la porte publique (internet)
    var PORTES = { 'ce-pc': ['🏠', 'sur le PC du Studio'], privee: ['🔐', 'porte privée (Tailscale)'], publique: ['🌐', 'porte publique (internet)'] };
    function porte(p) { var x = PORTES[p.porte]; return x ? '<span title="' + x[1] + '">' + x[0] + '</span> ' : ''; }

    // une page que le portier refuse parce qu'on n'est plus connecté : retour à la connexion
    var fetchDuNavigateur = window.fetch;
    window.fetch = function () {
        return fetchDuNavigateur.apply(this, arguments).then(function (r) {
            if (r.status === 401) r.clone().json().then(function (d) {
                if (d && d.acces === 'connexion') location.href = '/connexion?retour=' + encodeURIComponent(location.pathname + location.search);
            }).catch(function () {});
            return r;
        });
    };

    var css = document.createElement('style');
    css.textContent =
        '#badgeAcces{position:fixed;left:12px;bottom:12px;z-index:9000;font:13px "Segoe UI",system-ui,sans-serif}' +
        '#badgeAcces .pilule{display:flex;gap:8px;align-items:center;background:var(--panneau,#fff);color:var(--texte,#222);border:1px solid var(--bord,#ccc);border-radius:16px;padding:4px 12px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.12)}' +
        '#badgeAcces .pilule:hover{border-color:var(--accent,#6b4fd8)}' +
        '#badgeAcces .alerte{color:#c0702b;font-weight:600}' +
        '#badgeAcces .lecture{background:#c0702b;color:#fff;border-radius:10px;padding:0 7px;font-size:11px}' +
        '#badgeAcces .liste{position:absolute;bottom:38px;left:0;min-width:280px;max-width:380px;background:var(--panneau,#fff);color:var(--texte,#222);border:1px solid var(--bord,#ccc);border-radius:10px;padding:8px 10px;box-shadow:0 4px 16px rgba(0,0,0,.18)}' +
        '#badgeAcces .p{padding:4px 0;border-bottom:1px solid var(--bord,#ddd)}#badgeAcces .p:last-of-type{border-bottom:0}' +
        '#badgeAcces .p small{display:block;color:var(--discret,#777)}#badgeAcces .p.ici b::after{content:" · ici";color:#c0702b;font-weight:normal}' +
        '#badgeAcces .bas{display:flex;gap:8px;margin-top:8px}#badgeAcces .bas a,#badgeAcces .bas button{font:inherit;font-size:12px;padding:2px 8px;border:1px solid var(--bord,#ccc);border-radius:6px;background:none;color:inherit;cursor:pointer;text-decoration:none}';
    document.head.appendChild(css);
    var boite = document.createElement('div'); boite.id = 'badgeAcces';
    document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(boite); });
    if (document.body) document.body.appendChild(boite);

    function txt(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function ici() { return location.pathname; }
    function memePage(p) { return String(p.page || '').split('?')[0] === ici(); }
    function dessiner() {
        if (!moi) return;
        // une même personne peut avoir deux onglets : on compte des noms, et « les autres » ne sont jamais moi
        var autresIci = autres.filter(function (p) { return p.nom !== moi.nom && memePage(p); });
        var nb = autres.map(function (p) { return p.nom; }).filter(function (n, i, a) { return a.indexOf(n) === i; }).length;
        var h = '<div class="pilule" title="Qui est connecté">' + (porte(moi) || '👤 ') + '<b>' + txt(moi.nom) + '</b>' +
            (moi.role !== 'chef' ? ' <span class="discret">' + txt(NOMS[moi.role] || moi.role) + '</span>' : '') +
            (moi.role === 'visiteur' ? ' <span class="lecture">👁 Lecture seule</span>' : '') +
            (nb > 1 ? ' · 👥 ' + nb : '') +
            (autresIci.length ? ' <span class="alerte">⚠ ' + txt(autresIci.map(function (p) { return p.nom; }).join(', ')) + ' aussi ici</span>' : '') + '</div>';
        if (ouvert) {
            h += '<div class="liste"><b>Connectés maintenant</b>';
            autres.forEach(function (p) {
                h += '<div class="p' + (memePage(p) ? ' ici' : '') + '">' + porte(p) + '<b>' + txt(p.nom) + '</b> <span class="discret">' + txt(NOMS[p.role] || p.role) + (PORTES[p.porte] ? ' · ' + PORTES[p.porte][1] : '') + '</span>' +
                    '<small>' + (p.page ? '<a href="' + txt(p.page) + '">' + txt(p.titre || p.page) + '</a>' : '—') + '</small></div>';
            });
            if (!autres.length) h += '<div class="p"><small>Personne d\'autre.</small></div>';
            h += '<div class="bas">' + (moi.role === 'chef' ? '<a href="/comptes">👥 Les comptes</a>' : '') +
                (moi.via !== 'mdp' ? '' : '<button data-sortir>Se déconnecter</button>') + '</div></div>';
        }
        boite.innerHTML = h;
        var pil = boite.querySelector('.pilule'); pil.onclick = function () { ouvert = !ouvert; dessiner(); };
        var s = boite.querySelector('[data-sortir]');
        if (s) s.onclick = function () { fetchDuNavigateur('/api/acces/deconnexion', { method: 'POST' }).then(function () { location.href = '/connexion'; }); };
    }
    function signaler() {
        if (!moi) return;
        var titre = document.title.replace(/\s*—\s*Le Studio\s*$/, '');
        var sel = document.querySelector('h1'); if (sel && sel.textContent.trim() && titre === 'Le Studio') titre = sel.textContent.trim();
        var q = new URLSearchParams(location.search), plus = [];
        q.forEach(function (v, k) { if (plus.length < 2) plus.push(k + ' ' + v); });
        fetchDuNavigateur('/api/acces/presence', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ page: location.pathname + location.search, titre: titre + (plus.length ? ' (' + plus.join(', ') + ')' : '') }) })
            .then(function (r) { return r.json(); }).then(function (d) { autres = d.connectes || []; dessiner(); }).catch(function () {});
    }
    fetchDuNavigateur('/api/acces/moi').then(function (r) { return r.json(); }).then(function (m) {
        if (!m.connecte) return;
        moi = m;
        window.Acces = { moi: m, lectureSeule: m.role === 'visiteur' };
        signaler();
        setInterval(signaler, 20000);
        var avant = location.href;
        setInterval(function () { if (location.href !== avant) { avant = location.href; signaler(); } }, 1500);
    }).catch(function () {});
})();
