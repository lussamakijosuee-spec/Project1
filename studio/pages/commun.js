/*
 * Ce qui sert à toutes les pages « pour continuer seul » du Studio (2026-12-10) :
 * fabriquer des éléments, appeler le serveur, un message en bas, suivre une tâche
 * (une mesure, un banc), et « 📝 Demander à Claude » (docs/DEMANDES.md).
 */
'use strict';
var S = (function () {
    function $(id) { return document.getElementById(id); }
    function h(tag, attrs) {
        var e = document.createElement(tag);
        if (attrs) Object.keys(attrs).forEach(function (k) {
            var v = attrs[k];
            if (v === null || v === undefined || v === false) return;
            if (k === 'texte') e.textContent = v;
            else if (k === 'html') e.innerHTML = v;
            else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
            else if (k === 'classe') e.className = v;
            else if (k === 'valeur') e.value = v;
            else if (k === 'coche') e.checked = !!v;
            else e.setAttribute(k, v === true ? '' : v);
        });
        for (var i = 2; i < arguments.length; i++) ajouter(e, arguments[i]);
        return e;
    }
    function ajouter(e, c) {
        if (c === null || c === undefined || c === false) return;
        if (Array.isArray(c)) return c.forEach(function (x) { ajouter(e, x); });
        e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    function vider(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
    function echapper(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function md(s) { return echapper(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g, '<i>$1</i>'); }
    function toast(t, erreur) {
        var e = $('toast'); if (!e) { e = h('div', { id: 'toast', classe: 'toast' }); document.body.appendChild(e); }
        e.textContent = t; e.className = 'toast visible' + (erreur ? ' erreur' : '');
        clearTimeout(toast._t); toast._t = setTimeout(function () { e.className = 'toast'; }, erreur ? 9000 : 4500);
    }
    function api(chemin, corps) {
        var o = corps === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) };
        return fetch(chemin, o).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.erreur || ('Erreur ' + r.status)); e.code = r.status; throw e; } return d; });
        });
    }
    // RPG Maker ouvert ? (une pastille ; rappel(ouvert) à chaque changement)
    function pastilleEditeur(el, rappel) {
        var avant = null;
        function voir() {
            fetch('/api/editeur').then(function (r) { return r.json(); }).then(function (o) {
                el.textContent = o.ouvert ? 'RPG Maker ouvert : lecture seule' : 'RPG Maker fermé : tu peux enregistrer';
                el.className = 'pastille ' + (o.ouvert ? 'alerte' : 'ok');
                if (o.ouvert !== avant) { avant = o.ouvert; if (rappel) rappel(!!o.ouvert); }
            }).catch(function () {});
        }
        voir(); setInterval(voir, 5000); window.addEventListener('focus', voir);
    }
    // suivre une tâche du Studio (une mesure, un banc…) dans un conteneur
    function suivreTache(id, conteneur, quandFini) {
        var depuis = 0, pre = h('div', { classe: 'console' }), titre = h('b'), etat = h('span', { classe: 'etiq' }), res = h('div');
        var arreter = h('button', { texte: '■ Arrêter', onclick: function () { api('/api/panneau/arreter', { id: id }).catch(function (e) { toast(e.message, true); }); } });
        vider(conteneur).appendChild(h('div', { classe: 'bloc' }, h('div', { classe: 'rangee' }, titre, etat, h('span', { style: 'margin-left:auto' }), arreter), pre, res));
        (function tour() {
            api('/api/panneau/tache?id=' + id + '&depuis=' + depuis).then(function (t) {
                titre.textContent = t.titre;
                etat.textContent = t.etat + (t.position > 0 ? ' (' + t.position + ' avant)' : '') + (t.debut ? ' · ' + Math.round(((t.fin || Date.now()) - t.debut) / 1000) + ' s' : '');
                etat.className = 'etiq' + (t.etat === 'fini' ? ' ok' : t.etat === 'échec' ? ' alerte' : '');
                t.sortie.forEach(function (l) { pre.appendChild(h('div', { classe: /✗|KO\b|échec|Error|❌/i.test(l) ? 'ko' : /✓|OK\b|✅/.test(l) ? 'ok' : '', texte: l })); });
                if (t.sortie.length) pre.scrollTop = pre.scrollHeight;
                depuis = t.lignes;
                var fini = t.etat === 'fini' || t.etat === 'échec' || t.etat === 'arrêté';
                arreter.style.display = fini ? 'none' : '';
                if (fini) { if (quandFini) quandFini(t, res); return; }
                setTimeout(tour, 1200);
            }).catch(function (e) { etat.textContent = e.message; });
        })();
    }
    // 📝 Demander à Claude
    function demander(contexte, titreAide) {
        var m = $('modaleDemandeCommune');
        if (!m) {
            m = h('div', { id: 'modaleDemandeCommune', classe: 'modale' }, h('div', { classe: 'cadre' },
                h('h2', { style: 'margin:0', texte: '📝 Demander à Claude' }),
                h('div', { classe: 'discret petit', id: 'dcContexte' }),
                h('textarea', { id: 'dcTexte', rows: 6, placeholder: 'Ce que tu veux, avec tes mots.' }),
                h('div', { classe: 'rangee' }, h('button', { classe: 'principal', id: 'dcEnvoyer', texte: 'Écrire la demande' }), h('button', { texte: 'Fermer', onclick: function () { m.className = 'modale'; } })),
                h('div', { id: 'dcResultat', style: 'display:none' },
                    h('p', { classe: 'petit', html: 'C\'est écrit dans <code>docs/DEMANDES.md</code> : Claude le lit au début de chaque session. Pour le dire tout de suite, copie ce message :' }),
                    h('textarea', { id: 'dcMessage', rows: 7, readonly: true }),
                    h('button', { texte: '📋 Copier', onclick: function () {
                        var ta = $('dcMessage'); ta.select();
                        (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(function () { toast('Copié.'); })
                            .catch(function () { try { document.execCommand('copy'); toast('Copié.'); } catch (e) { toast('Sélectionné : Ctrl+C.'); } });
                    } }))));
            document.body.appendChild(m);
        }
        $('dcContexte').textContent = titreAide || 'Une demande sur le jeu.';
        $('dcTexte').value = ''; $('dcResultat').style.display = 'none';
        $('dcEnvoyer').onclick = function () {
            var t = $('dcTexte').value.trim(); if (!t) { toast('Écris ce que tu veux.', true); return; }
            api('/api/panneau/demander', { texte: t, contexte: contexte || {} }).then(function (r) { $('dcMessage').value = r.message; $('dcResultat').style.display = ''; })
                .catch(function (e) { toast(e.message, true); });
        };
        m.className = 'modale ouverte';
        setTimeout(function () { $('dcTexte').focus(); }, 30);
    }
    return { $: $, h: h, vider: vider, echapper: echapper, md: md, toast: toast, api: api, pastilleEditeur: pastilleEditeur, suivreTache: suivreTache, demander: demander };
})();
