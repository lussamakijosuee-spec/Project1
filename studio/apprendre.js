// ════════════════════════════════════════════════════════════════════════════
//  📘 APPRENDRE (2026-12-14 ; la n° 9 des idées pour le Studio, JOKO : « Oui,
//  cet ordre » — et avant : « si on me posait des vraies questions, je pourrais
//  quasi rien dire. C'est ça que j'aimerais apprendre »).
//
//  Les leçons sont dans studio/apprendre_lecons.js. Ici : chaque extrait de code
//  est LU dans le vrai fichier à l'ouverture (jamais recopié : il ne ment pas),
//  la progression de chacun (studio/apprendre.json : lu, « je savais »,
//  « à revoir »), et les exercices qui se vérifient tout seuls.
// ════════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs');
var path = require('path');
var http = require('http');
var acces = require('./acces.js');

var C = { racine: path.resolve(__dirname, '..') };
function configurer(o) { if (o && o.racine) C.racine = o.racine; }
function lecons() { delete require.cache[require.resolve('./apprendre_lecons.js')]; return require('./apprendre_lecons.js'); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }

// ── un extrait, lu dans le vrai fichier ─────────────────────────────────────
function extrait(x) {
    var f = path.join(C.racine, x.fichier);
    var r = { titre: x.titre, fichier: x.fichier, note: x.note || '' };
    var texte;
    try { texte = fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); } catch (e) { r.absent = 'Le fichier ' + x.fichier + ' n\'existe plus.'; return r; }
    var lignes = texte.split(/\r?\n/), i = lignes.findIndex(function (l) { return l.indexOf(x.cherche) >= 0; });
    if (i < 0) { r.absent = 'Ce passage a changé dans ' + x.fichier + ' (je cherchais « ' + x.cherche + ' ») : la leçon est à mettre à jour.'; return r; }
    var debut = Math.max(0, i - (x.avant || 0)), fin = Math.min(lignes.length, debut + (x.lignes || 8));
    r.debut = debut + 1;
    r.lignes = lignes.slice(debut, fin).map(function (l) { return x.couper && l.length > x.couper ? l.slice(0, x.couper) + ' …' : l; });
    return r;
}
function resume(l) { return { id: l.id, titre: l.titre, niveau: l.niveau, duree: l.duree, questions: l.questions.length, exercice: !!l.exercice }; }
function lecon(id) {
    var l = lecons().filter(function (x) { return x.id === id; })[0];
    if (!l) throw erreur('Leçon inconnue.', 404);
    return Object.assign({}, l, { extraits: l.extraits.map(extrait) });
}

// ── la progression de chacun ────────────────────────────────────────────────
function qui() {
    var q = acces.courant();
    if (!q) return 'JOKO';
    return (q.nom === 'Ce PC' || q.nom === 'Appareil de la maison') ? 'JOKO' : q.nom;
}
function F() { return path.join(C.racine, 'studio', 'apprendre.json'); }
function lireTout() { try { return JSON.parse(fs.readFileSync(F(), 'utf8')); } catch (e) { return {}; } }
function progression() { var t = lireTout(); return t[qui()] || { lecons: {}, questions: {} }; }
function noter(d) {
    var t = lireTout(), moi = qui(), p = t[moi] = t[moi] || { lecons: {}, questions: {} };
    var l = lecons().filter(function (x) { return x.id === d.lecon; })[0];
    if (!l) throw erreur('Leçon inconnue.', 404);
    if (d.lu) p.lecons[l.id] = Object.assign(p.lecons[l.id] || {}, { lu: new Date().toISOString() });
    if (d.exercice) p.lecons[l.id] = Object.assign(p.lecons[l.id] || {}, { exercice: new Date().toISOString() });
    if (d.question !== undefined) {
        var n = Number(d.question);
        if (!(n >= 0 && n < l.questions.length)) throw erreur('Question inconnue.');
        if (['su', 'revoir'].indexOf(d.etat) < 0) throw erreur('« su » ou « revoir ».');
        p.questions[l.id + ':' + n] = { etat: d.etat, quand: new Date().toISOString() };
    }
    fs.writeFileSync(F(), JSON.stringify(t, null, 1) + '\n');
    return p;
}

// ── les exercices qui se vérifient ──────────────────────────────────────────
function demander(port, chemin) {
    return new Promise(function (ok) {
        http.get({ host: '127.0.0.1', port: port, path: chemin, headers: { Host: 'localhost:' + port } }, function (res) {
            var b = []; res.on('data', function (c) { b.push(c); }); res.on('end', function () { ok({ code: res.statusCode, type: String(res.headers['content-type'] || ''), texte: Buffer.concat(b).toString('utf8') }); });
        }).on('error', function (e) { ok({ code: 0, texte: e.message }); });
    });
}
function verifier(nom, port, rappel) {
    if (nom === 'bonjour') {
        return Promise.all([demander(port, '/bonjour'), demander(port, '/api/heure')]).then(function (r) {
            var a = r[0], b = r[1], j = null; try { j = JSON.parse(b.texte); } catch (e) {}
            var points = [
                { ok: a.code === 200, texte: '/bonjour répond 200 (il répond ' + a.code + (a.code === 404 ? ' : la route n\'existe pas encore — as-tu relancé le Studio ?' : '') + ')' },
                { ok: /bonjour/i.test(a.texte), texte: 'son texte dit « Bonjour… »' + (a.code === 200 ? ' (il dit « ' + a.texte.slice(0, 40) + ' »)' : '') },
                { ok: b.code === 200 && /json/.test(b.type), texte: '/api/heure répond du JSON' },
                { ok: !!(j && j.heure && /\d{1,2}:\d{2}/.test(j.heure)), texte: 'avec une heure (« ' + (j && j.heure || '—') + ' »)' }
            ];
            rappel(null, { reussi: points.every(function (p) { return p.ok; }), points: points });
        });
    }
    if (nom === 'plugin') {
        var f = path.join(C.racine, 'js', 'plugins', 'MonPremierPlugin.js'), t = '';
        try { t = fs.readFileSync(f, 'utf8'); } catch (e) {}
        var points = [
            { ok: !!t, texte: 'le fichier js/plugins/MonPremierPlugin.js existe' },
            { ok: /\/\*:[\s\S]*@plugindesc/.test(t), texte: 'un en-tête /*: avec @plugindesc' },
            { ok: /var\s+(\w+)\s*=\s*Game_Player\.prototype\.increaseSteps\s*;/.test(t), texte: 'l\'ancienne fonction gardée dans une variable (var _x = Game_Player.prototype.increaseSteps;)' },
            { ok: /Game_Player\.prototype\.increaseSteps\s*=\s*function/.test(t), texte: 'une nouvelle fonction à sa place' },
            { ok: /(\w+)\.call\(\s*this/.test(t), texte: 'elle rappelle l\'ancienne (….call(this))' },
            { ok: /console\.log\(/.test(t), texte: 'elle écrit dans la console' }
        ];
        try { if (t) new Function(t); } catch (e) { points.push({ ok: false, texte: 'le code se lit sans erreur : ' + e.message }); }
        return rappel(null, { reussi: points.every(function (p) { return p.ok; }), points: points });
    }
    if (nom === 'mots') {
        var fm = path.join(C.racine, 'studio', 'pages', 'sequences_mots.js'), SM = null, err = '';
        try { delete require.cache[require.resolve(fm)]; SM = require(fm); } catch (e) { err = e.message; }
        function essai(cmd, args) { try { var r = SM.traduire(cmd, args); return typeof r === 'string' && r.trim() ? r : null; } catch (e) { return null; } }
        var cas = [['ZOOM', ['150%', '30']], ['TINT SCREEN', ['dark', '30']], ['SHAKE SCREEN', ['5', '5', '20']], ['ACTION EFFECT', ['targets']], ['CAMERA FOCUS', ['targets', 'front base', '30']], ['RESET CAMERA', ['30']]];
        var points = [{ ok: !!SM && !err, texte: 'le fichier se lit sans erreur' + (err ? ' : ' + err : '') }];
        cas.forEach(function (c) { var r = SM ? essai(c[0], c[1]) : null; points.push({ ok: !!r, texte: c[0].toLowerCase() + ': ' + c[1].join(', ') + ' → ' + (r ? '« ' + r + ' »' : 'pas encore traduit') }); });
        var z = SM ? essai('ZOOM', ['150%', '30']) || '' : '';
        points.push({ ok: /150/.test(z) && /30/.test(z), texte: 'la phrase du zoom reprend ses chiffres (150 %, 30 images)' });
        points.push({ ok: !!SM && essai('WAIT', ['60']) !== null, texte: 'les exemples marchent toujours (wait: 60)' });
        return rappel(null, { reussi: points.every(function (x) { return x.ok; }), points: points });
    }
    rappel(erreur('Exercice inconnu.', 404));
}

function route(req, res, sous, url, A) {
    var post = req.method === 'POST', q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (!post && sous === '') return sur(function () { return { lecons: lecons().map(resume), progression: progression(), qui: qui() }; });
    if (!post && sous === '/lecon') return sur(function () { return lecon(q.get('id')); });
    if (!post && sous === '/revision') return sur(function () {
        // toutes les questions, « à revoir » et jamais vues d'abord
        var p = progression(), l = [];
        lecons().forEach(function (x) { x.questions.forEach(function (qq, i) { var e = p.questions[x.id + ':' + i]; l.push({ lecon: x.id, titre: x.titre, i: i, q: qq.q, r: qq.r, etat: e ? e.etat : null }); }); });
        var rang = { revoir: 0, null: 1, su: 2 };
        return { questions: l.sort(function (a, b) { return rang[a.etat] - rang[b.etat]; }) };
    });
    if (post && sous === '/noter') return A.corps(function (d) { A.json(200, noter(d)); });
    if (post && sous === '/verifier') return A.corps(function (d) {
        verifier(String(d.nom || ''), A.port(), function (e, r) {
            if (e) return A.ko(e);
            if (r.reussi && d.lecon) try { noter({ lecon: d.lecon, exercice: true }); } catch (x) {}
            A.json(200, r);
        });
    });
    A.json(404, { erreur: 'Inconnu.' });
}
module.exports = { configurer: configurer, route: route, lecon: lecon, lecons: lecons, extrait: extrait, verifier: verifier };
