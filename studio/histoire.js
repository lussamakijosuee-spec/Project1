// ============================================================================
//  L'HISTOIRE — studio/histoire.js (les vues du carnet)
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-11, sur les idées pour l'histoire : la frise et les âges, le
//  tableau des scènes, qui sait quoi, les fils ouverts, le script, l'arbre des
//  liens, les arcs. Tout est LU dans les notes du carnet (et, pour le script et
//  « qui sait quoi », dans les répliques des habitants) : rien n'est inventé.
//
//  Les années sont comptées depuis aujourd'hui dans le jeu : 0 = le jeu, -20 =
//  il y a vingt ans. Une personne : « naissance: -50 », sinon son âge (« 50 ans »).
//  Un fait d'histoire : « date: -12 », et « cles: Grande Chute, la Chute » pour
//  être reconnu dans les textes. Une phrase « … la Grande Chute, il y a douze
//  ans … » dans la note d'une personne est un indice : la frise le compare aux
//  autres (deux dates différentes : une contradiction) et à son âge (trop
//  jeune pour s'en souvenir).
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');

// ── les nombres écrits en lettres (jusqu'à cent) ───────────────────────────
var UNITES = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13,
    quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100 };
function nombre(s) {
    s = String(s || '').toLowerCase().trim();
    if (/^\d+$/.test(s)) return Number(s);
    var mots = s.replace(/-/g, ' ').replace(/\bet\b/g, ' ').split(/\s+/).filter(Boolean), total = 0, cour = 0, vu = false;
    for (var i = 0; i < mots.length; i++) {
        var m = mots[i];
        if (m === 'quatre' && (mots[i + 1] === 'vingt' || mots[i + 1] === 'vingts')) { cour += 80; i++; vu = true; continue; }
        if (!(m in UNITES)) return null;
        var v = UNITES[m]; vu = true;
        if (v === 100) { cour = (cour || 1) * 100; continue; }
        if (v === 10 && cour % 10 === 0 && cour >= 60) { cour += 10; continue; }
        if (v < 10 && cour >= 60 && cour % 20 === 10) { cour += v; continue; }
        cour += v;
    }
    return vu ? total + cour : null;
}
var NB = '(\\d+|(?:(?:vingt|trente|quarante|cinquante|soixante|quatre-vingts?|cent|dix|onze|douze|treize|quatorze|quinze|seize|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf)(?:[- ](?:et[- ])?(?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingts?))*))';
var RE_AGE = new RegExp('\\b' + NB + '\\s+ans\\b', 'i');
var RE_ILYA = new RegExp('il y a\\s+(?:un peu plus de\\s+|plus de\\s+|presque\\s+|environ\\s+|près de\\s+)?' + NB + '\\s+ans', 'gi');

// des faits connus que la frise reconnaît dans un texte (une note « fait d'histoire » ajoute les siens, par son titre et « cles: »)
var FAITS = [
    ['Grande Chute', /grande chute/i], ['révolution', /révolution/i], ['famine du roi Thibaut', /famine/i], ['Marche', /\bla marche\b/i],
    ['route royale', /route royale/i], ['guerre', /\bla guerre\b/i]
];

function an(v) { var n = Number(String(v || '').replace(/[^\d-]/g, '')); return String(v || '').trim() === '' || isNaN(n) ? null : n; }
function section(texte, titre) {
    var re = new RegExp('^##\\s+' + titre + '[^\\n]*\\n([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))', 'im');
    var m = re.exec(texte || '');
    return m ? m[1] : '';
}
function items(bloc) { return String(bloc || '').split('\n').map(function (l) { var m = /^\s*[-*\d.)]+\s+(.*)$/.exec(l); return m ? m[1].trim() : null; }).filter(Boolean); }
var RE_L = /\[\[([^\[\]|#\n]+)(?:#[^\[\]|\n]*)?(?:\|([^\[\]\n]+))?\]\]/g;
function liensDans(t) { var o = [], m; RE_L.lastIndex = 0; while ((m = RE_L.exec(t || ''))) { var x = m[1].trim(); if (x && !/^[….\s]+$/.test(x)) o.push(x); } return o; }
function sansLiens(t) { return String(t || '').replace(RE_L, function (_, a, b) { return b || a; }); }
function phrases(t) { return sansLiens(t).split('\n').filter(function (l) { return !/^\s*#/.test(l); }).join(' ').split(/(?<=[.!?…])\s+/); }

// ── les répliques des habitants (pour le script et « qui sait quoi ») ─────
var cacheHab = null;
function habitants(C) {
    var outil = path.join(C.racine, 'bancs', 'outils', 'poser_les_habitants.js');
    if (!fs.existsSync(outil)) return {};
    var sig = ['data', path.join('bancs', 'outils', 'habitants')].map(function (d) {
        var dd = path.join(C.racine, d); if (!fs.existsSync(dd)) return ''; return fs.readdirSync(dd).map(function (f) { try { var s = fs.statSync(path.join(dd, f)); return f + s.mtimeMs; } catch (e) { return f; } }).join(',');
    }).join('|');
    if (cacheHab && cacheHab.sig === sig) return cacheHab.par;
    var f = path.join(os.tmpdir(), 'histoire_hab_' + process.pid + '_' + Date.now() + '.json');
    cp.spawnSync(process.execPath, [outil, '--json', f], { cwd: C.racine, encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
    var j = {}; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); fs.unlinkSync(f); } catch (e) { j = { habitants: [] }; }
    var par = {};
    (j.habitants || []).forEach(function (h) {
        if (h.statut !== 'posé' || !h.fiche) return;
        var lignes = [];
        (function marcher(x, ch) {
            if (typeof x === 'string') { if (x.trim() && !/^(oc|tags|horaire|carte|ev|page|_lot|role|voix|nom|anniversaire|cadeaux)\b/.test(ch[0] || '')) lignes.push({ ou: ch.join(' › '), texte: x }); return; }
            if (Array.isArray(x)) return x.forEach(function (y, i) { marcher(y, ch.concat(String(i + 1))); });
            if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { if (k === 'oc' || k === 'cadeaux' && false) return; marcher(x[k], ch.concat(k)); });
        })(h.fiche, []);
        par[h.carte + ':' + h.ev] = { nom: h.nom, lignes: lignes };
    });
    cacheHab = { sig: sig, par: par };
    return par;
}

// un âge lu dans un texte : « 40 ans », « né il y a vingt ans » — jamais « la Grande Chute, il y a douze ans »
function ageDuTexte(t) {
    var re = new RegExp(RE_AGE.source, 'gi'), m;
    while ((m = re.exec(t))) {
        var avant = t.slice(Math.max(0, m.index - 40), m.index);
        if (/il y a\s+(?:[\wÀ-ÿ]+\s+){0,3}$/i.test(avant) && !/(^|[^\wÀ-ÿ])n[ée]e?s?\s+il y a\s+(?:[\wÀ-ÿ]+\s+){0,3}$/i.test(avant)) continue;
        return m;
    }
    return null;
}

// ── tout ──────────────────────────────────────────────────────────────────
function tout(K) {
    var ix = K.toutes(), C = K.C;
    var notes = ix.notes;
    function type(n) { return n.champs.type || ''; }
    function nomDe(cible) { var r = K.resoudre(cible, ix); return r.note || r.manque || cible; }
    var persos = notes.filter(function (n) { return type(n) === 'personnage'; });

    // ── la frise ──
    var faits = FAITS.slice();
    var evenements = notes.filter(function (n) { return type(n) === 'evenement'; }).map(function (n) {
        var cles = (n.champs.cles || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        var re = new RegExp([n.titre].concat(cles).filter(function (s) { return s.length >= 4; }).map(function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') || '$^', 'i');
        faits.push([n.titre, re]);
        return { titre: n.titre, date: an(n.champs.date), fin: an(n.champs.fin), chapitre: n.champs.chapitre || '' };
    });
    var personnes = persos.map(function (n) {
        var age = null, src = '';
        var nais = an(n.champs.naissance);
        if (nais === null) {
            var a = RE_AGE.exec(n.champs.age || '') || ageDuTexte(sansLiens(n.texte).slice(0, 600));
            if (a) { age = nombre(a[1]); src = n.champs.age ? 'son âge' : 'son texte'; }
            if (age !== null) nais = -age;
        } else src = 'naissance';
        return { titre: n.titre, naissance: nais, mort: an(n.champs.mort), source: src, jeu: n.champs.jeu || '' };
    });
    var parNom = {}; personnes.forEach(function (p) { parNom[p.titre] = p; });
    var indices = [], contraintes = [];
    persos.forEach(function (n) {
        phrases(n.texte).forEach(function (ph) {
            RE_ILYA.lastIndex = 0; var m;
            while ((m = RE_ILYA.exec(ph))) {
                var nb = nombre(m[1]); if (nb === null) continue;
                var avantIlya = ph.slice(Math.max(0, ph.lastIndexOf(',', m.index) + 1), m.index);
                if (/(^|[^\wÀ-ÿ])n[ée]e?s?(?![\wÀ-ÿ])|naissance|naqu/i.test(avantIlya)) {
                    // « Né il y a vingt ans, juste avant la révolution » : sa naissance, et un fait AVANT ou APRÈS elle
                    faits.forEach(function (f) {
                        var r = new RegExp('(avant|après|apres)\\s+(?:[\\wÀ-ÿ\'’-]+\\s+){0,3}?(?:' + f[1].source + ')', 'i').exec(ph);
                        if (r) contraintes.push({ fait: f[0], qui: n.titre, naissance: -nb, sens: /avant/i.test(r[1]) ? 'avant' : 'apres', phrase: ph.trim().slice(0, 300) });
                    });
                    continue;
                }
                faits.forEach(function (f) { if (f[1].test(ph)) indices.push({ fait: f[0], date: -nb, qui: n.titre, phrase: ph.trim().slice(0, 300), souvenir: /souvien|rappelle|j'ai vu|il a vu|elle a vu|il était là|elle était là|l'a vécu/i.test(ph) }); });
            }
        });
    });
    var alertes = [];
    var parFait = {};
    indices.forEach(function (i) { (parFait[i.fait] = parFait[i.fait] || []).push(i); });
    Object.keys(parFait).forEach(function (f) {
        var dates = {}; parFait[f].forEach(function (i) { (dates[i.date] = dates[i.date] || []).push(i.qui); });
        var ev = evenements.filter(function (e) { return e.titre === f; })[0];
        if (ev && ev.date !== null) parFait[f].forEach(function (i) { if (i.date !== ev.date) alertes.push({ sorte: 'date', texte: f + ' : « il y a ' + (-i.date) + ' ans » selon ' + i.qui + ', mais sa note dit l\'an ' + ev.date + ' (il y a ' + (-ev.date) + ' ans).', qui: [i.qui, f] }); });
        else if (Object.keys(dates).length > 1) alertes.push({ sorte: 'date', texte: f + ' : ' + Object.keys(dates).map(function (d) { return 'il y a ' + (-d) + ' ans selon ' + dates[d].join(', '); }).join(' ; ') + '.', qui: parFait[f].map(function (i) { return i.qui; }) });
    });
    // une naissance « avant / après » un fait, contre les dates connues de ce fait
    contraintes.forEach(function (c) {
        var ev = evenements.filter(function (e) { return e.titre === c.fait && e.date !== null; })[0];
        var dates = (ev ? [{ date: ev.date, qui: 'sa note' }] : []).concat((parFait[c.fait] || []).map(function (i) { return { date: i.date, qui: i.qui }; }));
        dates.forEach(function (d) {
            var faux = c.sens === 'avant' ? d.date < c.naissance : d.date > c.naissance;
            if (faux) alertes.push({ sorte: 'date', texte: c.qui + ' est né il y a ' + (-c.naissance) + ' ans, ' + (c.sens === 'avant' ? 'avant' : 'après') + ' « ' + c.fait + ' » — mais ' + c.fait + ' date d\'il y a ' + (-d.date) + ' ans selon ' + d.qui + '.', qui: [c.qui, d.qui] });
        });
    });
    indices.forEach(function (i) {
        var p = parNom[i.qui]; if (!p || p.naissance === null) return;
        var ageAlors = i.date - p.naissance;
        i.ageAlors = ageAlors;
        if (ageAlors < 0) alertes.push({ sorte: 'age', texte: i.qui + ' n\'était pas né lors de « ' + i.fait + ' » (il y a ' + (-i.date) + ' ans ; il a ' + (-p.naissance) + ' ans).', qui: [i.qui] });
        else if (i.souvenir && ageAlors < 5) alertes.push({ sorte: 'age', texte: i.qui + ' avait ' + ageAlors + ' an' + (ageAlors > 1 ? 's' : '') + ' lors de « ' + i.fait + ' » et dit s\'en souvenir.', qui: [i.qui] });
    });

    // ── les scènes ──
    var scenes = notes.filter(function (n) { return type(n) === 'scene'; }).map(function (n) {
        return { titre: n.titre, chapitre: n.champs.chapitre || '', ordre: an(n.champs.ordre), etat: n.champs.etat || 'idée', lieu: n.champs.lieu || '', jeu: n.champs.jeu || '',
            qui: liensDans(section(n.texte, 'Qui')).map(nomDe), resume: sansLiens(section(n.texte, 'Ce qui se passe')).trim().slice(0, 220), empreinte: n.empreinte };
    });

    // ── qui sait quoi ──
    var hab = null;
    var secrets = notes.filter(function (n) { return type(n) === 'secret'; }).map(function (n) {
        var savent = items(section(n.texte, 'Qui le sait')).map(function (l) {
            var ls = liensDans(l), ch = /chapitre\s*(\d)/i.exec(l);
            return ls.length ? { qui: nomDe(ls[0]), depuis: ch ? ch[1] : '', note: sansLiens(l) } : null;
        }).filter(Boolean);
        var interdits = items(section(n.texte, 'Qui ne doit pas')).map(function (l) { var ls = liensDans(l); return ls.length ? nomDe(ls[0]) : null; }).filter(Boolean);
        var mots = (n.champs.mots || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        return { titre: n.titre, revele: n.champs.revele || '', savent: savent, interdits: interdits, mots: mots, resume: sansLiens(section(n.texte, 'Le secret')).trim().slice(0, 200) };
    });
    var fuites = [];
    secrets.forEach(function (s) {
        if (!s.mots.length || !s.interdits.length) return;
        s.interdits.forEach(function (q) {
            var n = ix.parNom[q.toLowerCase()]; var j = n && n.champs.jeu && K.lienJeu(n.champs.jeu);
            if (!j || j.genre !== 'habitant') return;
            hab = hab || habitants(C);
            var h = hab[String(j.id).split('/')[0]]; if (!h) return;
            h.lignes.forEach(function (l) {
                s.mots.forEach(function (m) { if (l.texte.toLowerCase().indexOf(m.toLowerCase()) >= 0) fuites.push({ secret: s.titre, qui: q, mot: m, ou: l.ou, texte: l.texte.slice(0, 240) }); });
            });
        });
    });

    // ── les fils ──
    var fils = notes.filter(function (n) { return type(n) === 'fil'; }).map(function (n) {
        var seme = liensDans(n.champs.seme || '').map(nomDe)[0] || (n.champs.seme || '').replace(/[\[\]]/g, '');
        var paye = liensDans(n.champs.paye || '').map(nomDe)[0] || (n.champs.paye || '').replace(/[\[\]]/g, '');
        var chS = '', chP = '';
        var ns = seme && ix.parNom[seme.toLowerCase()], np = paye && ix.parNom[paye.toLowerCase()];
        if (ns) chS = ns.champs.chapitre || ''; if (np) chP = np.champs.chapitre || '';
        var etat = n.champs.etat || (paye ? 'payé' : 'ouvert');
        var alerte = chS && chP && Number(chP) < Number(chS) ? 'il paie au Chapitre ' + chP + ', avant d\'être semé (Chapitre ' + chS + ')' : '';
        return { titre: n.titre, seme: seme, paye: paye, chapitre: n.champs.chapitre || chP || '', chapitreSeme: chS, chapitrePaye: chP, etat: etat, alerte: alerte, resume: sansLiens(section(n.texte, 'L\'indice')).trim().slice(0, 200) };
    });

    // ── l'arbre des liens ──
    var FAMILLE = /\b(père|mère|papa|maman|fils|fille|frère|sœur|soeur|mari|femme|épouse|époux|grand-père|grand-mère|petit-fils|petite-fille|oncle|tante|neveu|nièce|cousin|cousine|jumeau|jumelle|enfant|parent)\b/i;
    var noeuds = {}, aretes = [];
    persos.forEach(function (n) {
        items(section(n.texte, 'Ses liens')).forEach(function (l) {
            var ls = liensDans(l); if (!ls.length) return;
            var b = nomDe(ls[0]); if (b === n.titre) return;
            var lib = sansLiens(l).replace(/^[^:]*:\s*/, l.indexOf(':') >= 0 ? '' : '$&').trim();
            var avant = sansLiens(l.split('[[')[0]).trim().replace(/\s*(de|d'|du)$/i, '');
            var fam = FAMILLE.exec(avant) || FAMILLE.exec(sansLiens(l));
            noeuds[n.titre] = 1; noeuds[b] = 1;
            aretes.push({ a: n.titre, b: b, texte: (avant ? avant + ' : ' : '') + lib.slice(0, 120), famille: fam ? fam[1].toLowerCase() : '' });
        });
    });
    var existe = function (t) { return !!ix.parNom[t.toLowerCase()]; };

    // ── les arcs ──
    var arcs = persos.map(function (n) {
        var it = items(section(n.texte, 'Son arc')), parCh = {};
        it.forEach(function (l) { var m = /chapitre\s*(\d)\s*[:—-]\s*(.*)$/i.exec(sansLiens(l)); if (m && m[2].trim()) parCh[m[1]] = m[2].trim(); });
        var retro = notes.filter(function (o) { return o.titre !== n.titre && o.liens.some(function (l) { return nomDe(l) === n.titre; }); }).length;
        return { titre: n.titre, chapitres: parCh, nRetro: retro, heros: /^Héros /.test(n.champs.jeu || ''), important: /^Héros /.test(n.champs.jeu || '') || retro >= 6 };
    }).filter(function (a) { return a.important || Object.keys(a.chapitres).length; })
        .sort(function (a, b) { return (b.heros - a.heros) || (b.nRetro - a.nRetro); });

    return {
        frise: { evenements: evenements, personnes: personnes.filter(function (p) { return p.naissance !== null; }), indices: indices, contraintes: contraintes, alertes: alertes, faits: faits.map(function (f) { return f[0]; }) },
        scenes: scenes, secrets: { secrets: secrets, fuites: fuites }, fils: fils,
        liens: { noeuds: Object.keys(noeuds).map(function (t) { return { titre: t, existe: existe(t) }; }), aretes: aretes },
        arcs: arcs
    };
}

/** Le script d'une note : les répliques de l'habitant qu'elle est, ou le texte d'une scène. */
function script(K, titre) {
    var ix = K.toutes(), n = ix.notes.filter(function (x) { return x.titre === titre; })[0];
    if (!n) { var e = new Error('Pas de note « ' + titre + ' ».'); e.code = 404; throw e; }
    var j = n.champs.jeu && K.lienJeu(n.champs.jeu), sortie = { titre: titre, blocs: [], verifs: [] };
    if (j && j.genre === 'habitant') {
        var h = habitants(K.C)[String(j.id).split('/')[0]];
        if (h) {
            var groupe = null;
            h.lignes.forEach(function (l) {
                var g = l.ou.split(' › ')[0];
                if (!groupe || groupe.titre !== g) { groupe = { titre: g, repliques: [] }; sortie.blocs.push(groupe); }
                groupe.repliques.push({ qui: h.nom, ou: l.ou, texte: l.texte });
            });
        }
    } else if (j && (j.genre === 'evenement')) {
        var ces = JSON.parse(fs.readFileSync(path.join(K.C.racine, 'data', 'CommonEvents.json'), 'utf8'));
        var ce = ces[Number(j.id)];
        if (ce) {
            var g2 = { titre: ce.name, repliques: [] }, qui = '';
            ce.list.forEach(function (c) {
                if (c.code === 101) qui = c.parameters[4] || c.parameters[0] || '';
                if (c.code === 401) g2.repliques.push({ qui: qui, texte: c.parameters[0] });
            });
            sortie.blocs.push(g2);
        }
    } else {
        sortie.blocs.push({ titre: 'La note', repliques: sansLiens(n.texte).split('\n').filter(function (l) { return l.trim() && !/^#/.test(l); }).map(function (l) { return { qui: '', texte: l }; }) });
    }
    // des vérifications : celles du relecteur, « lac », une réplique en double
    var Relire = require('./relire.js');
    if (Relire.C.racine !== K.C.racine) Relire.configurer({ racine: K.C.racine });
    var ctx = Relire.contexte();
    var toutes = []; sortie.blocs.forEach(function (b) { b.repliques.forEach(function (r) { toutes.push(r); }); });
    var vus = {};
    toutes.forEach(function (r) {
        var t = r.texte;
        // les contrôles du relecteur (✍ Relire) : les noms, les codes, la ponctuation, l'orthographe
        Relire.verifierTexte(t, ctx).forEach(function (k) { if (k.cat !== 'lac') sortie.verifs.push({ texte: k.quoi, ligne: t, cat: k.cat }); });
        if (/\blacs?\b/i.test(t)) sortie.verifs.push({ texte: '« lac » : la plage est au bord de la mer depuis le 2026-11-09 (sauf le rêve d\'Élise et deux phrases laissées à JOKO).', ligne: t });
        var k = t.trim().toLowerCase(); if (k.length > 25) { if (vus[k]) sortie.verifs.push({ texte: 'La même réplique deux fois.', ligne: t }); vus[k] = 1; }
    });
    return sortie;
}

/** Changer quelques champs d'une note (le tableau des scènes : chapitre, ordre, état). */
function champs(K, titre, nouveaux, avant) {
    var ix = K.toutes(), n = ix.notes.filter(function (x) { return x.titre === titre; })[0];
    if (!n) { var e = new Error('Pas de note « ' + titre + ' ».'); e.code = 404; throw e; }
    var ch = Object.assign({}, n.champs);
    Object.keys(nouveaux || {}).forEach(function (k) {
        if (!/^[\wÀ-ÿ-]+$/.test(k)) return;
        if (nouveaux[k] === null || nouveaux[k] === '') delete ch[k]; else ch[k] = String(nouveaux[k]).replace(/\n/g, ' ');
    });
    return K.ecrire(titre, K.assembler(ch, n.texte), avant === undefined ? n.empreinte : avant);
}

module.exports = { tout: tout, script: script, champs: champs, nombre: nombre, _vider: function () { cacheHab = null; } };
