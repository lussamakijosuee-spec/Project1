// ============================================================================
//  L'HISTOIRE — les vues du carnet (studio/pages/histoire.js)
//  La frise et les âges, le tableau des scènes, qui sait quoi, les fils
//  ouverts, l'arbre des liens, les arcs, le script. Tout est lu dans les notes
//  (studio/histoire.js) ; ce qui s'y change s'écrit dans les notes.
// ============================================================================
window.Histoire = (function () {
  var H = { donnees: null, vues: {} };
  var ONGLETS = [['frise', '📅 Frise'], ['scenes', '🎬 Scènes'], ['secrets', '🤫 Qui sait quoi'], ['fils', '🧵 Fils'], ['liens', '👪 Liens'], ['arcs', '🌿 Arcs'], ['script', '📖 Script']];
  var css = document.createElement('style');
  css.textContent = [
    '.vue-h { flex-direction: column; overflow: auto; padding: 14px 20px 60px; }',
    '.vue-h .entete { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }',
    '.vue-h h2 { margin: 0; }',
    '.aide-h { font-size: 13px; color: var(--discret); max-width: 980px; margin: 0 0 10px; }',
    '.alerte-h { border-left: 4px solid var(--alerte); background: var(--fond); padding: 6px 10px; margin: 4px 0; border-radius: 0 8px 8px 0; font-size: 13px; }',
    '.ok-h { border-left: 4px solid var(--ok); background: var(--fond); padding: 6px 10px; margin: 4px 0; border-radius: 0 8px 8px 0; font-size: 13px; }',
    '.colonnes { display: flex; gap: 12px; align-items: flex-start; }',
    '.colonne { flex: 1; min-width: 220px; background: var(--panneau); border: 1px solid var(--bord); border-radius: 10px; padding: 8px; min-height: 200px; }',
    '.colonne.survol { box-shadow: 0 0 0 2px var(--accent); }',
    '.colonne h3 { margin: 2px 4px 8px; font-size: 15px; display: flex; justify-content: space-between; align-items: center; }',
    '.scene-c { background: var(--fond); border: 1px solid var(--bord); border-radius: 8px; padding: 7px 9px; margin-bottom: 7px; cursor: grab; font-size: 13px; }',
    '.scene-c .t { font-weight: 600; cursor: pointer; }',
    '.scene-c .r { color: var(--discret); font-size: 12px; margin-top: 3px; }',
    '.etat { font-size: 11px; padding: 0 7px; border-radius: 9px; border: 1px solid var(--bord); cursor: pointer; user-select: none; }',
    '.etat.idee { background: #fff3c4; color: #7a5b00; } .etat.ecrite { background: #dbe9ff; color: #1f4d99; } .etat.posee { background: #e3d9ff; color: #4b2fb0; } .etat.essayee { background: #d7f5e3; color: #1f7a45; }',
    'table.h { border-collapse: collapse; font-size: 13px; } table.h th, table.h td { border: 1px solid var(--bord); padding: 4px 8px; text-align: left; vertical-align: top; }',
    'table.h th { background: var(--fond); position: sticky; top: 0; } table.h td.vide-h { color: var(--alerte); }',
    'table.h td.sait { background: #d7f5e3; color: #1f7a45; text-align: center; } table.h td.interdit { background: #ffe0dc; color: #a2281a; text-align: center; }',
    '.lien-h { color: var(--accent); cursor: pointer; }',
    '.fil { border: 1px solid var(--bord); border-radius: 8px; padding: 7px 10px; margin: 6px 0; background: var(--panneau); font-size: 13px; max-width: 900px; }',
    '.fil.ouvert { border-left: 4px solid #d9a400; } .fil.paye { border-left: 4px solid var(--ok); opacity: .8; }',
    '.script { max-width: 760px; font-family: "Courier New", monospace; font-size: 14px; background: var(--panneau); border: 1px solid var(--bord); border-radius: 8px; padding: 18px 26px; }',
    '.script h3 { text-align: center; text-transform: uppercase; letter-spacing: .1em; font-size: 13px; margin: 18px 0 8px; color: var(--discret); }',
    '.script .qui { text-align: center; font-weight: bold; margin-top: 10px; text-transform: uppercase; }',
    '.script .dit { margin: 2px 60px; white-space: pre-wrap; }',
    '.script .geste { margin: 6px 20px; font-style: italic; color: var(--discret); }',
    '@media print { header, .onglets, .gauche, .droite, .entete button, .aide-h, #verifsScript { display: none !important; } body { overflow: visible; } .vue { height: auto; } .script { border: none; } }',
    '#frise svg text { font-size: 11px; fill: currentColor; }'
  ].join('\n');
  document.head.appendChild(css);

  // les onglets et leurs vues
  var barre = document.getElementById('onglets');
  ONGLETS.forEach(function (o) {
    var b = S.h('button', { 'data-vue': o[0], onclick: function () { vue(o[0]); } }, o[1]);
    barre.appendChild(b);
    var d = S.h('div', { classe: 'vue vue-h', id: 'vue' + o[0].charAt(0).toUpperCase() + o[0].slice(1) });
    document.body.insertBefore(d, document.getElementById('auto'));
  });
  function charger(forcer) {
    if (H.donnees && !forcer) return Promise.resolve(H.donnees);
    return S.api('/api/carnet/histoire').then(function (d) { H.donnees = d; return d; });
  }
  function boite(id) { return S.vider(document.getElementById('vue' + id.charAt(0).toUpperCase() + id.slice(1))); }
  function lienNote(t, texte) { return S.h('span', { classe: 'lien-h', onclick: function () { ouvrir(t); } }, texte || t); }
  function nouvelle(modele, champs, question) {
    var t = prompt(question || 'Son titre ?'); if (!t) return;
    S.api('/api/carnet/creer-avec', { titre: t, modele: modele, champs: champs || null }).then(function (r) { H.donnees = null; return charger().then(function () { return window.charger ? window.charger() : null; }).then(function () { ouvrir(r.titre, true); }); }).catch(function (e) { S.toast(e.message, true); });
  }
  function relire() { H.donnees = null; }
  // le carnet relit l'histoire quand une note change
  var ecrireAvant = S.api;
  S.api = function (url, corps) { var p = ecrireAvant(url, corps); if (corps && /\/api\/carnet\/(ecrire|creer|renommer|archiver|import)/.test(url)) p.then(relire, relire); return p; };

  // ── 📅 la frise ───────────────────────────────────────────────────────────
  H.vues.frise = function () {
    var box = boite('frise');
    box.appendChild(S.h('div', { classe: 'entete' }, S.h('h2', {}, '📅 La frise et les âges'), S.h('input', { id: 'cherFrise', placeholder: 'Filtrer les personnes…', style: 'max-width:240px' }), S.h('select', { id: 'empan', style: 'max-width:220px' }, S.h('option', { valeur: '100' }, 'les 100 dernières années'), S.h('option', { valeur: '40' }, 'les 40 dernières'), S.h('option', { valeur: '0' }, 'tout')), S.h('button', { onclick: function () { nouvelle('evenement', null, 'Le nom du fait d\'histoire (la Grande Chute, la révolution…) ?'); } }, '＋ Un fait d\'histoire')));
    box.appendChild(S.h('p', { classe: 'aide-h', html: 'Les années comptent depuis le jeu : <b>0</b> = aujourd\'hui, <b>-20</b> = il y a vingt ans. Une personne se place par <code>naissance: -50</code>, sinon par son âge (« 50 ans »). Un fait d\'histoire par <code>date: -12</code> (et <code>cles: Grande Chute, la Chute</code> pour être reconnu dans les textes). La frise lit aussi les phrases des notes : « la Grande Chute, il y a douze ans » (un indice), « né il y a sept ans, après la Grande Chute » (une contrainte) — et dit quand deux dates ne vont pas ensemble, ou qu\'on se souvient d\'un fait qu\'on était trop jeune pour vivre.' }));
    var zone = S.h('div', { id: 'frise' }); box.appendChild(zone);
    charger().then(function (d) {
      var f = d.frise;
      var al = S.h('div');
      if (f.alertes.length) f.alertes.forEach(function (a) { al.appendChild(S.h('div', { classe: 'alerte-h' }, '⚠ ' + a.texte)); });
      else al.appendChild(S.h('div', { classe: 'ok-h' }, '✓ Rien ne se contredit dans ce que la frise sait lire (' + f.indices.length + ' indice(s), ' + (f.contraintes || []).length + ' contrainte(s), ' + f.personnes.length + ' personnes datées).'));
      zone.appendChild(al);
      var svgBox = S.h('div', { style: 'overflow:auto;border:1px solid var(--bord);border-radius:8px;background:var(--panneau);margin-top:8px' });
      zone.appendChild(svgBox);
      function dessiner() {
        var q = (document.getElementById('cherFrise').value || '').toLowerCase();
        var gens = f.personnes.filter(function (p) { return !q || p.titre.toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return a.naissance - b.naissance; });
        var dates = [0].concat(gens.map(function (p) { return p.naissance; }), f.evenements.map(function (e) { return e.date; }).filter(function (x) { return x !== null; }), f.indices.map(function (i) { return i.date; }));
        var empan = Number(document.getElementById('empan').value);
        var min = Math.min.apply(null, dates) - 3, max = 2, L = 1100, gauche = 170, ligne = 18, haut = 54;
        if (empan && min < -empan) min = -empan;
        var X = function (a) { return gauche + (Math.max(a, min) - min) / (max - min) * (L - gauche - 20); };
        var pasA = [5, 10, 20, 50, 100, 200, 500].filter(function (k) { return (max - min) / k <= 14; })[0] || 1000;
        var H2 = haut + gens.length * ligne + 20;
        var s = '<svg width="' + L + '" height="' + H2 + '" xmlns="http://www.w3.org/2000/svg">';
        for (var a = Math.ceil(min / pasA) * pasA; a <= max; a += pasA) s += '<line x1="' + X(a) + '" y1="30" x2="' + X(a) + '" y2="' + H2 + '" stroke="rgba(128,128,128,.25)"/><text x="' + X(a) + '" y="24" text-anchor="middle">' + (a === 0 ? 'aujourd\'hui' : a) + '</text>';
        f.evenements.forEach(function (e) { if (e.date === null) return; s += '<line x1="' + X(e.date) + '" y1="34" x2="' + X(e.date) + '" y2="' + H2 + '" stroke="#3b7dd8" stroke-width="2"/><text x="' + (X(e.date) + 3) + '" y="44" fill="#3b7dd8">' + S.echapper(e.titre) + '</text>'; });
        gens.forEach(function (p, i) {
          var y = haut + i * ligne;
          s += '<text x="' + (gauche - 6) + '" y="' + (y + 12) + '" text-anchor="end" class="nomF" data-t="' + S.echapper(p.titre) + '" style="cursor:pointer">' + S.echapper(p.titre.length > 24 ? p.titre.slice(0, 23) + '…' : p.titre) + '</text>';
          s += '<rect x="' + X(p.naissance) + '" y="' + (y + 3) + '" width="' + Math.max(2, X(p.mort !== null ? p.mort : 0) - X(p.naissance)) + '" height="11" rx="5" fill="' + (p.jeu ? '#d9822b' : '#c9a37a') + '"><title>' + S.echapper(p.titre) + ' · ' + (-p.naissance) + ' ans (' + p.source + ')</title></rect>';
          if (p.naissance < min) s += '<text x="' + (gauche + 2) + '" y="' + (y + 12) + '" fill="#fff">◂ ' + (-p.naissance) + ' ans</text>';
          f.indices.filter(function (k) { return k.qui === p.titre; }).forEach(function (k) {
            var mauvais = f.alertes.some(function (a) { return a.qui.indexOf(p.titre) >= 0; });
            s += '<circle cx="' + X(k.date) + '" cy="' + (y + 8) + '" r="5" fill="' + (mauvais ? '#c0392b' : '#3b7dd8') + '" stroke="#fff"><title>' + S.echapper(k.fait + ' : il y a ' + (-k.date) + ' ans (il avait ' + k.ageAlors + ' ans) — « ' + k.phrase + ' »') + '</title></circle>';
          });
        });
        s += '</svg>';
        svgBox.innerHTML = s;
        [].forEach.call(svgBox.querySelectorAll('.nomF'), function (t) { t.onclick = function () { ouvrir(t.getAttribute('data-t')); }; });
      }
      document.getElementById('cherFrise').oninput = dessiner; document.getElementById('empan').onchange = dessiner;
      dessiner();
      if (f.indices.length) {
        zone.appendChild(S.h('h3', {}, 'Ce que la frise a lu dans les textes'));
        f.indices.concat(f.contraintes || []).forEach(function (k) { zone.appendChild(S.h('div', { classe: 'petit', style: 'margin:3px 0' }, lienNote(k.qui), ' · ' + k.fait + (k.date !== undefined ? ' : il y a ' + (-k.date) + ' ans' : ' : né ' + (k.sens === 'avant' ? 'avant' : 'après') + ', il y a ' + (-k.naissance) + ' ans') + ' — « ' + k.phrase + ' »')); });
      }
    });
  };

  // ── 🎬 les scènes ─────────────────────────────────────────────────────────
  var ETATS = ['idée', 'écrite', 'posée', 'essayée'];
  function classeEtat(e) { return { 'idée': 'idee', 'écrite': 'ecrite', 'posée': 'posee', 'essayée': 'essayee' }[e] || 'idee'; }
  H.vues.scenes = function () {
    var box = boite('scenes');
    box.appendChild(S.h('div', { classe: 'entete' }, S.h('h2', {}, '🎬 Le tableau des scènes')));
    box.appendChild(S.h('p', { classe: 'aide-h' }, 'Une colonne par Chapitre (un par jeu), une carte par scène. Glisse une carte pour changer son Chapitre ou son ordre ; clique sur son état pour le faire avancer (idée → écrite → posée → essayée). Une scène, c\'est une note « scène » du carnet : ouvre-la pour l\'écrire.'));
    charger().then(function (d) {
      var cols = S.h('div', { classe: 'colonnes' }); box.appendChild(cols);
      [['1', 'Chapitre 1'], ['2', 'Chapitre 2'], ['3', 'Chapitre 3'], ['', 'Sans chapitre']].forEach(function (c) {
        var liste = d.scenes.filter(function (s) { return String(s.chapitre || '') === c[0]; }).sort(function (a, b) { return (a.ordre === null ? 999 : a.ordre) - (b.ordre === null ? 999 : b.ordre) || a.titre.localeCompare(b.titre, 'fr'); });
        var faites = liste.filter(function (s) { return s.etat === 'essayée'; }).length;
        var col = S.h('div', { classe: 'colonne', 'data-ch': c[0] },
          S.h('h3', {}, S.h('span', {}, c[1] + ' · ' + liste.length + (liste.length ? ' (' + faites + ' essayées)' : '')), S.h('button', { classe: 'petit', onclick: function () { nouvelle('scene', { chapitre: c[0] || null, ordre: String(liste.length + 1) }, 'Le titre de la scène ?'); } }, '＋')));
        liste.forEach(function (s) {
          var carte = S.h('div', { classe: 'scene-c', draggable: 'true', 'data-t': s.titre },
            S.h('div', { style: 'display:flex;justify-content:space-between;gap:6px' }, S.h('span', { classe: 't', onclick: function () { ouvrir(s.titre); } }, s.titre),
              S.h('span', { classe: 'etat ' + classeEtat(s.etat), title: 'Faire avancer', onclick: function (ev) { ev.stopPropagation(); var e = ETATS[(ETATS.indexOf(s.etat) + 1) % ETATS.length]; ecrireChamps(s.titre, { etat: e }); } }, s.etat)),
            s.qui.length ? S.h('div', { classe: 'r' }, '👥 ' + s.qui.join(', ')) : null,
            s.lieu ? S.h('div', { classe: 'r' }, '📍 ' + s.lieu.replace(/[\[\]]/g, '')) : null,
            s.resume ? S.h('div', { classe: 'r' }, s.resume) : null,
            s.jeu ? S.h('div', { classe: 'r' }, '🎮 ' + s.jeu) : null);
          carte.addEventListener('dragstart', function (ev) { ev.dataTransfer.setData('text/plain', s.titre); });
          col.appendChild(carte);
        });
        col.addEventListener('dragover', function (ev) { ev.preventDefault(); col.classList.add('survol'); });
        col.addEventListener('dragleave', function () { col.classList.remove('survol'); });
        col.addEventListener('drop', function (ev) {
          ev.preventDefault(); col.classList.remove('survol');
          var t = ev.dataTransfer.getData('text/plain'); if (!t) return;
          var cartes = [].slice.call(col.querySelectorAll('.scene-c')).filter(function (x) { return x.getAttribute('data-t') !== t; });
          var pos = cartes.findIndex(function (x) { var r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
          if (pos < 0) pos = cartes.length;
          var ordre = cartes.map(function (x) { return x.getAttribute('data-t'); }); ordre.splice(pos, 0, t);
          deplacer(t, c[0], ordre);
        });
        cols.appendChild(col);
      });
    });
  };
  function ecrireChamps(titre, champs) {
    return S.api('/api/carnet/champs', { titre: titre, champs: champs }).then(function () { relire(); H.vues.scenes(); }).catch(function (e) { S.toast(e.message, true); });
  }
  function deplacer(titre, chapitre, ordre) {
    // la carte prend son chapitre ; chaque carte de la colonne, son rang (seulement celles qui changent)
    var d = H.donnees, par = {}; d.scenes.forEach(function (s) { par[s.titre] = s; });
    var faire = [];
    ordre.forEach(function (t, i) {
      var s = par[t], ch = {};
      if (t === titre && String(s.chapitre || '') !== chapitre) ch.chapitre = chapitre || null;
      if (s.ordre !== i + 1) ch.ordre = String(i + 1);
      if (Object.keys(ch).length) faire.push([t, ch]);
    });
    faire.reduce(function (p, f) { return p.then(function () { return S.api('/api/carnet/champs', { titre: f[0], champs: f[1] }); }); }, Promise.resolve())
      .then(function () { relire(); H.vues.scenes(); }).catch(function (e) { S.toast(e.message, true); relire(); H.vues.scenes(); });
  }

  // ── 🤫 qui sait quoi ──────────────────────────────────────────────────────
  H.vues.secrets = function () {
    var box = boite('secrets');
    box.appendChild(S.h('div', { classe: 'entete' }, S.h('h2', {}, '🤫 Qui sait quoi'), S.h('button', { onclick: function () { nouvelle('secret', null, 'Le secret, en quelques mots (« La faille donne sur les Larmiers ») ?'); } }, '＋ Un secret')));
    box.appendChild(S.h('p', { classe: 'aide-h', html: 'Une note « secret » : <code>## Qui le sait</code> (« - [[Mado]] : depuis le Chapitre 1 »), <code>## Qui ne doit pas le savoir</code>, et <code>mots: Larmiers, étang</code> dans l\'en-tête. Le tableau lit ensuite les <b>vraies répliques</b> de chaque habitant qui ne doit pas savoir : s\'il prononce un de ces mots, c\'est une fuite.' }));
    charger().then(function (d) {
      var s = d.secrets;
      if (!s.secrets.length) { box.appendChild(S.h('div', { classe: 'vide' }, 'Aucun secret encore. « ＋ Un secret » en crée un.')); return; }
      s.fuites.forEach(function (f) { box.appendChild(S.h('div', { classe: 'alerte-h' }, '⚠ ', lienNote(f.qui), ' ne doit pas savoir « ' + f.secret + ' », mais dit « ' + f.mot + ' » (' + f.ou + ') : « ' + f.texte + ' »')); });
      if (!s.fuites.length) box.appendChild(S.h('div', { classe: 'ok-h' }, '✓ Aucune fuite dans les répliques des habitants.'));
      var gens = {};
      s.secrets.forEach(function (x) { x.savent.forEach(function (v) { gens[v.qui] = 1; }); x.interdits.forEach(function (q) { gens[q] = 1; }); });
      var t = S.h('table', { classe: 'h', style: 'margin-top:10px' });
      t.appendChild(S.h('tr', {}, S.h('th', {}, ''), s.secrets.map(function (x) { return S.h('th', { title: x.resume }, lienNote(x.titre)); })));
      Object.keys(gens).sort(function (a, b) { return a.localeCompare(b, 'fr'); }).forEach(function (g) {
        t.appendChild(S.h('tr', {}, S.h('td', {}, lienNote(g)), s.secrets.map(function (x) {
          var v = x.savent.filter(function (y) { return y.qui === g; })[0];
          if (v) return S.h('td', { classe: 'sait', title: v.note }, '✓' + (v.depuis ? ' ch. ' + v.depuis : ''));
          if (x.interdits.indexOf(g) >= 0) return S.h('td', { classe: 'interdit' }, '⛔');
          return S.h('td', {}, '');
        })));
      });
      box.appendChild(t);
    });
  };

  // ── 🧵 les fils ───────────────────────────────────────────────────────────
  H.vues.fils = function () {
    var box = boite('fils');
    box.appendChild(S.h('div', { classe: 'entete' }, S.h('h2', {}, '🧵 Les fils ouverts'), S.h('button', { onclick: function () { nouvelle('fil', null, 'L\'indice (« le masqué du ponton sait des choses ») ?'); } }, '＋ Un fil')));
    box.appendChild(S.h('p', { classe: 'aide-h', html: 'Un indice qu\'on sème, et l\'endroit où il paie. Une note « fil » : <code>seme: [[La scène où on le voit]]</code>, <code>paye: [[La scène où on comprend]]</code>, <code>chapitre: 3</code> (où il doit payer). Sans <code>paye</code>, le fil est ouvert.' }));
    charger().then(function (d) {
      var ouverts = d.fils.filter(function (f) { return f.etat !== 'payé'; }), payes = d.fils.filter(function (f) { return f.etat === 'payé'; });
      if (!d.fils.length) { box.appendChild(S.h('div', { classe: 'vide' }, 'Aucun fil encore.')); return; }
      box.appendChild(S.h('h3', {}, 'Ouverts · ' + ouverts.length));
      ouverts.concat(payes).forEach(function (f, i) {
        if (i === ouverts.length) box.appendChild(S.h('h3', {}, 'Payés · ' + payes.length));
        box.appendChild(S.h('div', { classe: 'fil ' + (f.etat === 'payé' ? 'paye' : 'ouvert') },
          S.h('div', {}, lienNote(f.titre, S.h('b', {}, f.titre)), f.chapitre ? ' · doit payer au Chapitre ' + f.chapitre : ''),
          f.resume ? S.h('div', { classe: 'petit discret' }, f.resume) : null,
          S.h('div', { classe: 'petit' }, '🌱 semé : ', f.seme ? lienNote(f.seme) : '—', f.chapitreSeme ? ' (ch. ' + f.chapitreSeme + ')' : '', '  ·  🎯 payé : ', f.paye ? lienNote(f.paye) : S.h('i', {}, 'pas encore'), f.chapitrePaye ? ' (ch. ' + f.chapitrePaye + ')' : ''),
          f.alerte ? S.h('div', { classe: 'alerte-h' }, '⚠ ' + f.alerte) : null));
      });
    });
  };

  // ── 👪 les liens ──────────────────────────────────────────────────────────
  H.vues.liens = function () {
    var box = boite('liens');
    var fam = S.h('input', { type: 'checkbox', id: 'seulFamille' });
    box.appendChild(S.h('div', { classe: 'entete' }, S.h('h2', {}, '👪 L\'arbre des liens'), S.h('label', { style: 'display:flex;gap:6px;align-items:center' }, fam, 'la famille seulement'), S.h('input', { id: 'cherLiens', placeholder: 'Trouver…', style: 'max-width:200px' })));
    box.appendChild(S.h('p', { classe: 'aide-h', html: 'Lu dans la partie <code>## Ses liens</code> de chaque personnage (« - [[Jonas]] : son fils », « - père de [[Sora]] »). Les liens de famille sont en rouge, épais. Survole un rond pour voir ses liens ; clique pour ouvrir sa note.' }));
    var cv = S.h('canvas', { style: 'width:100%;height:calc(100vh - 230px);border:1px solid var(--bord);border-radius:8px;background:var(--panneau);display:block' });
    box.appendChild(cv);
    var bulle = S.h('div', { classe: 'bulle-graphe' }); box.style.position = 'relative'; box.appendChild(bulle);
    charger().then(function (d) {
      var N = d.liens.noeuds.map(function (n, i) { var a = i * 2.39996, r = 14 * Math.sqrt(i + 1); return { titre: n.titre, existe: n.existe, x: Math.cos(a) * r, y: Math.sin(a) * r, dx: 0, dy: 0 }; });
      var par = {}; N.forEach(function (n) { par[n.titre] = n; });
      var A = d.liens.aretes.filter(function (a) { return par[a.a] && par[a.b]; });
      var ctx = cv.getContext('2d'), chaleur = 1, survol = null;
      function visibles() { var f = fam.checked; var ok = {}; A.forEach(function (a) { if (!f || a.famille) { ok[a.a] = ok[a.b] = 1; } }); return ok; }
      function pas(ok) {
        var vs = N.filter(function (n) { return ok[n.titre]; });
        for (var i = 0; i < vs.length; i++) for (var j = i + 1; j < vs.length; j++) { var a = vs[i], b = vs[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + .01; if (d2 > 160000) continue; var f = 3600 / d2 * .06; a.dx += dx * f; a.dy += dy * f; b.dx -= dx * f; b.dy -= dy * f; }
        A.forEach(function (e) { if (!ok[e.a] || !ok[e.b] || (fam.checked && !e.famille)) return; var a = par[e.a], b = par[e.b], dx = b.x - a.x, dy = b.y - a.y, dd = Math.sqrt(dx * dx + dy * dy) + .01, f = (dd - 70) * .02; a.dx += dx / dd * f * 3; a.dy += dy / dd * f * 3; b.dx -= dx / dd * f * 3; b.dy -= dy / dd * f * 3; });
        vs.forEach(function (n) { n.dx -= n.x * .003; n.dy -= n.y * .003; var m = Math.hypot(n.dx, n.dy), l = 25 * chaleur; if (m > l) { n.dx *= l / m; n.dy *= l / m; } n.x += n.dx; n.y += n.dy; n.dx *= .5; n.dy *= .5; });
        chaleur *= .985;
      }
      function dessiner(ok) {
        var r = cv.getBoundingClientRect(), W = cv.width = r.width * devicePixelRatio, Hh = cv.height = r.height * devicePixelRatio;
        ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, W / 2, Hh / 2);
        var q = (document.getElementById('cherLiens').value || '').toLowerCase();
        A.forEach(function (e) { if (!ok[e.a] || !ok[e.b] || (fam.checked && !e.famille)) return; var a = par[e.a], b = par[e.b];
          var fort = survol && (survol === a || survol === b);
          ctx.strokeStyle = e.famille ? (fort ? '#c0392b' : 'rgba(192,57,43,.6)') : (fort ? 'rgba(107,79,216,.9)' : 'rgba(128,128,128,.3)'); ctx.lineWidth = e.famille ? 2.5 : 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          if (fort) { ctx.fillStyle = getComputedStyle(document.body).color; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText((e.famille || e.texte).slice(0, 40), (a.x + b.x) / 2, (a.y + b.y) / 2 - 3); } });
        N.forEach(function (n) { if (!ok[n.titre]) return; ctx.globalAlpha = q && n.titre.toLowerCase().indexOf(q) < 0 ? .2 : 1;
          ctx.fillStyle = n.existe ? '#d9822b' : '#bbb'; ctx.beginPath(); ctx.arc(n.x, n.y, 6, 0, 7); ctx.fill();
          ctx.fillStyle = getComputedStyle(document.body).color; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(n.titre, n.x, n.y + 17); ctx.globalAlpha = 1; });
      }
      function boucle() { var ok = visibles(); pas(ok); dessiner(ok); if (chaleur > .02 && document.getElementById('vueLiens').classList.contains('active')) requestAnimationFrame(boucle); }
      boucle();
      fam.onchange = function () { chaleur = 1; boucle(); };
      document.getElementById('cherLiens').oninput = function () { dessiner(visibles()); };
      function sous(ev) { var r = cv.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2, ok = visibles(); return N.filter(function (n) { return ok[n.titre] && Math.hypot(n.x - x, n.y - y) < 9; })[0]; }
      cv.onmousemove = function (ev) { var n = sous(ev); if (n !== survol) { survol = n; dessiner(visibles()); }
        if (n) { var liens = A.filter(function (a) { return a.a === n.titre; }); bulle.style.display = 'block'; bulle.textContent = n.titre + (liens.length ? ' — ' + liens.map(function (a) { return a.b + ' (' + (a.famille || a.texte.slice(0, 30)) + ')'; }).join(', ') : ''); var r = cv.getBoundingClientRect(); bulle.style.left = (ev.clientX - box.getBoundingClientRect().left + 14) + 'px'; bulle.style.top = (ev.clientY - box.getBoundingClientRect().top + box.scrollTop + 10) + 'px'; }
        else bulle.style.display = 'none'; };
      cv.onclick = function (ev) { var n = sous(ev); if (n) ouvrir(n.titre); };
      H._liens = { noeuds: N, aretes: A };
    });
  };

  // ── 🌿 les arcs ───────────────────────────────────────────────────────────
  H.vues.arcs = function () {
    var box = boite('arcs');
    box.appendChild(S.h('div', { classe: 'entete' }, S.h('h2', {}, '🌿 Les arcs')));
    box.appendChild(S.h('p', { classe: 'aide-h', html: 'Pour chaque personnage important (les héros, et ceux dont au moins six notes parlent) : où il en est à chaque Chapitre, lu dans sa partie <code>## Son arc</code> (« - Chapitre 1 : il croit que… »). Une case rouge : rien d\'écrit.' }));
    charger().then(function (d) {
      var t = S.h('table', { classe: 'h' });
      t.appendChild(S.h('tr', {}, S.h('th', {}, 'Personnage'), S.h('th', {}, 'Chapitre 1'), S.h('th', {}, 'Chapitre 2'), S.h('th', {}, 'Chapitre 3')));
      var sans = 0;
      d.arcs.forEach(function (a) {
        if (!Object.keys(a.chapitres).length) sans++;
        t.appendChild(S.h('tr', {}, S.h('td', {}, lienNote(a.titre, (a.heros ? '⭐ ' : '') + a.titre), S.h('span', { classe: 'petit discret' }, ' ←' + a.nRetro)),
          ['1', '2', '3'].map(function (c) { return a.chapitres[c] ? S.h('td', {}, a.chapitres[c]) : S.h('td', { classe: 'vide-h' }, '—'); })));
      });
      box.appendChild(S.h('div', { classe: sans ? 'alerte-h' : 'ok-h' }, sans ? sans + ' personnage(s) important(s) sans arc écrit.' : '✓ Chaque personnage important a son arc.'));
      box.appendChild(t);
    });
  };

  // ── 📖 le script ──────────────────────────────────────────────────────────
  H.vues.script = function () {
    var box = boite('script');
    var liste = S.h('datalist', { id: 'gensScript' });
    (window.E && E.liste ? E.liste.notes : []).filter(function (n) { return /^Habitant |^Événement commun /.test(n.champs.jeu || ''); }).forEach(function (n) { liste.appendChild(S.h('option', { valeur: n.titre })); });
    var champ = S.h('input', { list: 'gensScript', placeholder: 'Un habitant, une scène…', style: 'max-width:300px', valeur: window.E && E.note ? E.note.titre : '' });
    box.appendChild(S.h('div', { classe: 'entete' }, S.h('h2', {}, '📖 Le script'), champ, liste, S.h('button', { onclick: function () { lire(champ.value); } }, 'Lire'), S.h('button', { onclick: function () { window.print(); } }, '🖨 Imprimer / PDF')));
    box.appendChild(S.h('p', { classe: 'aide-h' }, 'Toutes les répliques d\'un habitant (ou le texte d\'une scène reliée à un événement commun, ou la note elle-même), mises en page comme un scénario, à relire d\'une traite ou à imprimer. En dessous, ce qui accroche : un nom écrit autrement, un « lac » oublié, une réplique en double.'));
    var sortie = S.h('div', { id: 'sortieScript' }); box.appendChild(sortie);
    function lire(t) {
      if (!t) return;
      S.vider(sortie).appendChild(S.h('div', { classe: 'vide' }, 'Lecture…'));
      S.api('/api/carnet/script?titre=' + encodeURIComponent(t)).then(function (s) {
        S.vider(sortie);
        var v = S.h('div', { id: 'verifsScript' });
        if (s.verifs.length) s.verifs.forEach(function (x) { v.appendChild(S.h('div', { classe: 'alerte-h' }, '⚠ ' + x.texte + ' — « ' + x.ligne.slice(0, 160) + ' »')); });
        else v.appendChild(S.h('div', { classe: 'ok-h' }, '✓ Rien n\'accroche.'));
        sortie.appendChild(v);
        var sc = S.h('div', { classe: 'script', style: 'margin-top:10px' }, S.h('h3', { style: 'font-size:16px;color:inherit' }, s.titre));
        var n = 0;
        s.blocs.forEach(function (b) {
          sc.appendChild(S.h('h3', {}, b.titre));
          b.repliques.forEach(function (r) {
            String(r.texte).split('|').forEach(function (morceau) {
              morceau = morceau.trim(); if (!morceau) return; n++;
              if (/^~/.test(morceau)) sc.appendChild(S.h('div', { classe: 'geste' }, morceau.slice(1)));
              else { if (r.qui) sc.appendChild(S.h('div', { classe: 'qui' }, r.qui)); sc.appendChild(S.h('div', { classe: 'dit' }, morceau.replace(/\\P\[1\]/g, '(le joueur)').replace(/\\[A-Za-z]+\[\d+\]/g, ''))); }
            });
          });
        });
        sortie.appendChild(sc);
        H._script = { repliques: n, verifs: s.verifs.length };
      }).catch(function (e) { S.vider(sortie).appendChild(S.h('div', { classe: 'alerte-h' }, e.message)); });
    }
    if (champ.value) lire(champ.value);
  };
  return H;
})();
