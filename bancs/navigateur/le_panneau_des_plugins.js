/*
 * LE PANNEAU DES PLUGINS (Studio → 🧩 Plugins), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « un panneau pour [les] plugins qui se met à jour à chaque
 * plugin ajouté et permet de gérer, organiser, modifier les plugins et paramètres
 * des perso, boss ou jeu […] pour que je sois beaucoup plus autonome ».
 *
 * Le banc monte une COPIE du projet dans un dossier temporaire : js/plugins.js,
 * data/Enemies.json, studio/fiches.json sont copiés ; tout le reste (les plugins,
 * les images, les autres données, les bancs) est relié, en lecture. Le vrai
 * projet n'est jamais écrit : à la fin, js/plugins.js et data/Enemies.json du
 * projet sont comparés octet pour octet à ce qu'ils étaient.
 *
 *   ① lire puis réécrire plugins.js redonne le même fichier, octet pour octet
 *   ② un plugin ajouté dans js/plugins apparaît dans « Nouveaux fichiers », ses
 *     réglages lus (nombre min/max, oui/non, liste, struct, tableau, base)
 *   ③ écrire : un réglage, allumer/éteindre, l'ordre, inscrire, une section —
 *     et chaque refus : la valeur d'avant fausse (le fichier a changé), un ordre
 *     qui n'est pas le même jeu de plugins, RPG Maker ouvert
 *   ④ l'historique annule chaque lot, et tout annulé, le fichier est comme au début
 *   ⑤ la note d'un ennemi (une balise ajoutée), le refus, l'annulation
 *   ⑥ « Demander » écrit docs/DEMANDES.md et rend le message à copier
 *   ⑦ le brouillon est servi au jeu d'essai, pas écrit ; sans brouillon, le disque
 *   ⑧ les bancs d'un plugin, CLAUDE.md, et « Vérifier » qui lit un échec
 *   ⑨ LA PAGE : la liste, les réglages par type, un changement gardé au rechargement,
 *     Enregistrer, l'Historique qui annule, la balise d'un boss, Demander,
 *     « Essayer en jeu » avec un plugin pas encore inscrit (le vrai jeu le charge,
 *     le disque ne l'a pas), un combat, Vérifier, Mesurer (une vraie mesure)
 *
 *   node bancs/navigateur/le_panneau_des_plugins.js
 */
'use strict';
var path = require('path');
var fs = require('fs');
var os = require('os');
var http = require('http');

var RACINE = path.resolve(__dirname, '..', '..');
var TMP = path.join(os.tmpdir(), 'banc_panneau_' + process.pid);
var NOM = '_BancPanneau';
var ok = 0, ko = 0, echecs = [];
function verifier(cond, texte, detail) {
    if (cond) { ok++; console.log('  ✓ ' + texte); }
    else { ko++; echecs.push(texte); console.log('  ✗ ' + texte + (detail !== undefined ? '  — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 300) : '')); }
}
function titre(t) { console.log('\n' + t); }
function lire(f) { return fs.readFileSync(f, 'utf8'); }

// ── la copie du projet ──────────────────────────────────────────────────────
function relier(src, dst) { try { fs.symlinkSync(src, dst, fs.statSync(src).isDirectory() ? 'junction' : 'file'); } catch (e) { fs.cpSync(src, dst, { recursive: true }); } }
function monter() {
    fs.mkdirSync(TMP, { recursive: true });
    var copier = { 'js': ['plugins.js'], 'data': ['Enemies.json'], 'studio': ['fiches.json'] };
    fs.readdirSync(RACINE).forEach(function (n) {
        if (/^(\.git|node_modules|dist|docs)$/.test(n)) return;
        var src = path.join(RACINE, n), dst = path.join(TMP, n);
        if (n === 'bancs' || n === 'js' || n === 'data' || n === 'studio') {
            fs.mkdirSync(dst);
            fs.readdirSync(src).forEach(function (m) {
                var s = path.join(src, m), d = path.join(dst, m);
                if ((copier[n] || []).indexOf(m) >= 0) fs.copyFileSync(s, d);
                else if (n === 'js' && m === 'plugins') { fs.mkdirSync(d); fs.readdirSync(s).forEach(function (p) { relier(path.join(s, p), path.join(d, p)); }); }
                else if (n === 'studio' && /^(historique\.json|mesures)$/.test(m)) return;
                else relier(s, d);
            });
            return;
        }
        relier(src, dst);
    });
    fs.mkdirSync(path.join(TMP, 'docs'));
    fs.mkdirSync(path.join(TMP, '_sauvegardes'));
}
var PLANTE = [
    '/*:',
    ' * @plugindesc v1.0 Banc du panneau (planté par le banc, effacé après).',
    ' * @author Banc',
    ' * @help Une aide de banc.',
    ' * @param Nombre', ' * @text Un nombre', ' * @desc Entre 1 et 99.', ' * @type number', ' * @min 1', ' * @max 99', ' * @default 7',
    ' * @param Oui', ' * @type boolean', ' * @on Allumé', ' * @off Éteint', ' * @default true',
    ' * @param Choix', ' * @type select', ' * @option Premier', ' * @value un', ' * @option Second', ' * @value deux', ' * @default un',
    ' * @param Paire', ' * @type struct<Paire>', ' * @default {"a":"1","b":"x"}',
    ' * @param Liste', ' * @type number[]', ' * @default ["1","2"]',
    ' * @param Etat', ' * @type state', ' * @default 1',
    ' */',
    '/*~struct~Paire:', ' * @param a', ' * @type number', ' * @default 1', ' * @param b', ' * @default x', ' */',
    "(function () { var p = PluginManager.parameters('" + NOM + "'); window._bancPanneau = Number(p['Nombre']); })();", ''
].join('\n');
var ECHOUE = "console.log('  ✓ une chose');\nconsole.log('  ✗ planté exprès');\nconsole.log('3 passé(s), 1 échec(s)');\nprocess.exit(1);\n";

function requete(port, methode, chemin, corps) {
    return new Promise(function (ok, ko) {
        var d = corps === undefined ? null : Buffer.from(JSON.stringify(corps));
        var r = http.request({ host: '127.0.0.1', port: port, path: chemin, method: methode, agent: false, headers: d ? { 'Content-Type': 'application/json', 'Content-Length': d.length } : {} }, function (res) {
            var b = []; res.on('data', function (c) { b.push(c); }); res.on('end', function () {
                var t = Buffer.concat(b).toString('utf8'), j = null; try { j = JSON.parse(t); } catch (e) {}
                ok({ code: res.statusCode, json: j, texte: t });
            });
        });
        r.on('error', ko); if (d) r.write(d); r.end();
    });
}
function attendre(f, ms, pas) {
    return new Promise(function (ok, ko) {
        var t0 = Date.now();
        (function v() { Promise.resolve().then(f).then(function (r) { if (r) return ok(r); if (Date.now() - t0 > ms) return ko(new Error('délai dépassé')); setTimeout(v, pas || 300); }, function (e) { if (Date.now() - t0 > ms) return ko(e); setTimeout(v, pas || 300); }); })();
    });
}

(async function () {
    var avantPlugins = fs.readFileSync(path.join(RACINE, 'js', 'plugins.js'));
    var avantEnnemis = fs.readFileSync(path.join(RACINE, 'data', 'Enemies.json'));
    monter();
    fs.writeFileSync(path.join(TMP, 'js', 'plugins', NOM + '.js'), PLANTE);
    fs.writeFileSync(path.join(TMP, 'bancs', '_banc_qui_echoue.js'), ECHOUE);
    process.env.STUDIO_RACINE = TMP;
    process.env.STUDIO_SAUVEGARDES = path.join(TMP, '_sauvegardes');
    process.env.STUDIO_EDITEUR = '_aucun_editeur_du_banc.exe';
    var S = require(path.join(RACINE, 'studio', 'serveur.js')), P = S.panneau;
    P.C._editeurOuvert = false;
    await new Promise(function (r) { S.serveur.listen(0, '127.0.0.1', r); });
    var port = S.serveur.address().port;
    P.configurer({ port: port });
    var F = function () { return path.join.apply(path, [TMP].concat([].slice.call(arguments))); };
    var PJS = F('js', 'plugins.js'), ENN = F('data', 'Enemies.json');
    var origine = lire(PJS), origineEnn = lire(ENN);
    var get = function (c) { return requete(port, 'GET', c); }, post = function (c, d) { return requete(port, 'POST', c, d); };
    var navigateur = null;
    try {
        // ① ─────────────────────────────────────────────────────────────────
        titre('① plugins.js, lu puis réécrit');
        var lp = P.lirePlugins();
        verifier(P.texteDesPlugins(lp.liste, lp.eol) === lp.texte, 'relu et réécrit : le même fichier, octet pour octet (' + lp.liste.length + ' entrées, fins de ligne ' + JSON.stringify(lp.eol) + ')');
        var l2 = JSON.parse(JSON.stringify(lp.liste)); l2[1].status = !l2[1].status;
        verifier(P.texteDesPlugins(l2, lp.eol) !== lp.texte, 'contre-épreuve : un plugin basculé donne un autre fichier');

        // ② ─────────────────────────────────────────────────────────────────
        titre('② un plugin ajouté dans js/plugins');
        var e = (await get('/api/panneau')).json;
        verifier(e.plugins.length === lp.liste.length, 'la liste a toutes les entrées de plugins.js (' + e.plugins.length + ')');
        verifier(e.nouveaux.some(function (n) { return n.nom === NOM && /Banc du panneau/.test(n.description); }), 'il est dans « Nouveaux fichiers », avec sa description');
        verifier(!e.nouveaux.some(function (n) { return n.nom === 'MahoragaBoss'; }), 'contre-épreuve : un plugin inscrit n\'y est pas');
        var d = (await get('/api/panneau/plugin?nom=' + NOM)).json, a = d.annotations, pr = {};
        a.params.forEach(function (x) { pr[x.nom] = x; });
        verifier(pr.Nombre && pr.Nombre.type === 'number' && pr.Nombre.min === 1 && pr.Nombre.max === 99 && pr.Nombre.texte === 'Un nombre' && pr.Nombre.defaut === '7', 'nombre : son texte, min 1, max 99, défaut 7', pr.Nombre);
        verifier(pr.Oui && pr.Oui.type === 'boolean' && pr.Oui.oui === 'Allumé' && pr.Oui.non === 'Éteint', 'oui/non : ses deux mots', pr.Oui);
        verifier(pr.Choix && pr.Choix.options.length === 2 && pr.Choix.options[1].valeur === 'deux' && pr.Choix.options[1].texte === 'Second', 'liste : le texte et la valeur de chaque choix', pr.Choix && pr.Choix.options);
        verifier(pr.Paire && pr.Paire.type === 'struct' && pr.Paire.struct === 'Paire' && a.structs.Paire && a.structs.Paire.length === 2, 'struct : son modèle lu', pr.Paire);
        verifier(pr.Liste && pr.Liste.tableau && pr.Liste.type === 'number', 'tableau de nombres', pr.Liste);
        verifier(pr.Etat && pr.Etat.type === 'state', 'un état de la base', pr.Etat);
        verifier(a.aide === 'Une aide de banc.' && a.version === '1.0' && a.auteur === 'Banc', 'son aide, sa version, son auteur');

        // ③ ─────────────────────────────────────────────────────────────────
        titre('③ écrire, et les refus');
        var r = await post('/api/panneau/enregistrer', { changements: [{ type: 'inscrire', plugin: NOM, apres: 'MahoragaBoss', actif: true }], motif: 'banc : inscrire' });
        var lpa = P.lirePlugins(), iM = lpa.liste.findIndex(function (p) { return p.name === 'MahoragaBoss'; });
        verifier(r.code === 200 && lpa.liste[iM + 1].name === NOM && lpa.liste[iM + 1].status === true, 'inscrit, allumé, juste après MahoragaBoss', r.json);
        verifier(lpa.liste[iM + 1] && lpa.liste[iM + 1].parameters.Nombre === '7' && lpa.liste[iM + 1].parameters.Paire === '{"a":"1","b":"x"}', 'avec les valeurs par défaut de son fichier');
        verifier(lire(PJS).split(lp.eol).length === origine.split(lp.eol).length + 1, 'une ligne de plus dans plugins.js, le format de RPG Maker gardé');
        var lotInscrire = r.json && r.json.lot;
        r = await post('/api/panneau/enregistrer', { changements: [{ type: 'param', plugin: NOM, param: 'Nombre', avant: '7', valeur: '42' }] });
        verifier(r.code === 200 && P.lirePlugins().liste.find(function (p) { return p.name === NOM; }).parameters.Nombre === '42', 'un réglage : 7 → 42');
        var lotParam = r.json && r.json.lot;
        var avantRefus = lire(PJS);
        r = await post('/api/panneau/enregistrer', { changements: [{ type: 'param', plugin: NOM, param: 'Nombre', avant: '7', valeur: '50' }] });
        verifier(r.code === 409 && lire(PJS) === avantRefus, 'refus : la valeur d\'avant n\'est plus la bonne (le fichier a changé), rien d\'écrit', r.json);
        r = await post('/api/panneau/enregistrer', { changements: [{ type: 'statut', plugin: 'LaSagesse', valeur: false }] });
        var sag = P.lirePlugins().liste.find(function (p) { return p.name === 'LaSagesse'; });
        verifier(r.code === 200 && sag.status === false, 'éteindre LaSagesse');
        var lotStatut = r.json && r.json.lot;
        var noms = P.lirePlugins().liste.map(function (p) { return p.name; }), ordre = noms.slice();
        var i1 = ordre.indexOf('LaSagesse'), i2 = ordre.indexOf('MahoragaBoss'); ordre[i1] = 'MahoragaBoss'; ordre[i2] = 'LaSagesse';
        r = await post('/api/panneau/enregistrer', { changements: [{ type: 'ordre', ordre: ordre }] });
        var apres = P.lirePlugins().liste.map(function (p) { return p.name; });
        verifier(r.code === 200 && apres.indexOf('LaSagesse') === i2 && apres.indexOf('MahoragaBoss') === i1, 'l\'ordre : LaSagesse et MahoragaBoss échangés');
        var lotOrdre = r.json && r.json.lot;
        avantRefus = lire(PJS);
        r = await post('/api/panneau/enregistrer', { changements: [{ type: 'ordre', ordre: ordre.slice(1) }] });
        verifier(r.code === 409 && lire(PJS) === avantRefus, 'refus : un ordre auquel il manque un plugin', r.json);
        r = await post('/api/panneau/enregistrer', { changements: [{ type: 'section', nom: 'Banc', apres: NOM }] });
        verifier(r.code === 200 && P.lirePlugins().liste.some(function (p) { return p.name === '▬▬▬ Banc ▬▬▬'; }), 'une section « ▬▬▬ Banc ▬▬▬ »');
        var lotSection = r.json && r.json.lot;
        P.C._editeurOuvert = true;
        avantRefus = lire(PJS);
        r = await post('/api/panneau/enregistrer', { changements: [{ type: 'statut', plugin: 'LaSagesse', valeur: true }] });
        verifier(r.code === 409 && /RPG Maker est ouvert/.test(r.json.erreur) && lire(PJS) === avantRefus, 'refus : RPG Maker ouvert, rien d\'écrit', r.json);
        r = await post('/api/panneau/note', { ennemi: 21, note: 'x', motif: 'banc' });
        verifier(r.code === 409 && lire(ENN) === origineEnn, 'refus aussi pour la note d\'un ennemi');
        P.C._editeurOuvert = false;
        verifier(fs.readdirSync(F('_sauvegardes', 'plugins')).length >= 5, 'une copie de plugins.js avant chaque écriture (' + fs.readdirSync(F('_sauvegardes', 'plugins')).length + ')');

        // ④ ─────────────────────────────────────────────────────────────────
        titre('④ l\'historique, et annuler');
        var hs = (await get('/api/panneau/historique')).json;
        verifier(hs.lots.length === 5 && hs.lots[0].motif === 'banc : inscrire', '5 lots, le premier avec son motif', hs.lots.map(function (l) { return l.id + ' ' + l.motif; }));
        var avantAnnul = lire(PJS);
        r = await post('/api/panneau/annuler', { lot: lotParam });
        verifier(r.code === 200 && P.lirePlugins().liste.find(function (p) { return p.name === NOM; }).parameters.Nombre === '7', 'annuler le lot du réglage : 42 → 7');
        r = await post('/api/panneau/annuler', { lot: lotParam });
        verifier(r.code === 400, 'contre-épreuve : un lot déjà annulé ne s\'annule pas deux fois', r.json);
        verifier(lire(PJS) !== origine, 'contre-épreuve : avant de tout annuler, le fichier n\'est pas comme au début');
        for (var lot of [lotSection, lotOrdre, lotStatut, lotInscrire]) { r = await post('/api/panneau/annuler', { lot: lot }); if (r.code !== 200) verifier(false, 'annuler le lot ' + lot, r.json); }
        verifier(lire(PJS) === origine, 'tout annulé : plugins.js est comme au début, octet pour octet');
        verifier(avantAnnul !== origine, '(et il avait bien changé)');

        // ⑤ ─────────────────────────────────────────────────────────────────
        titre('⑤ la note d\'un ennemi');
        var en = (await get('/api/panneau/ennemis')).json;
        var k = en.find(function (x) { return x.id === 21; });
        verifier(k && k.boss && /Mahoraga/.test(k.note) && k.troupes.indexOf(21) >= 0, 'Kevératus (21) est parmi les boss, sa note, sa troupe');
        verifier(!en.some(function (x) { return x.id === 1; }) || /Boss|Rang\s*:\s*S/i.test(en.find(function (x) { return x.id === 1; }).note), 'contre-épreuve : un ennemi ordinaire n\'est pas dans la liste des boss');
        var cat = (await get('/api/panneau/balises')).json;
        var cd = cat.find(function (c) { return c.balise === 'Chant dégâts'; });
        verifier(cd && cd.desc && cd.ennemis >= 1 && cd.plugins.indexOf('LeChant') >= 0, 'le catalogue : « Chant dégâts » décrite, lue par LeChant, portée par ' + (cd && cd.ennemis) + ' ennemi(s)', cd);
        var noteAv = k.note, noteAp = noteAv + '\n<BancPanneau: 3>';
        r = await post('/api/panneau/note', { ennemi: 21, note: noteAp, avant: noteAv, motif: 'banc : note' });
        var e21 = JSON.parse(lire(ENN))[21];
        verifier(r.code === 200 && e21.note === noteAp, 'une balise ajoutée à sa note');
        var lA = lire(ENN).split('\n'), lO = origineEnn.split('\n');
        verifier(lA.length === lO.length && lA.every(function (x, i) { return x === lO[i] || /^\{"id":21,/.test(x); }), 'les autres ennemis intacts, ligne pour ligne (une fiche par ligne gardée)');
        r = await post('/api/panneau/note', { ennemi: 21, note: 'perdu', avant: noteAv });
        verifier(r.code === 409 && JSON.parse(lire(ENN))[21].note === noteAp, 'refus : la note a changé depuis qu\'on l\'a ouverte', r.json);
        r = await post('/api/panneau/annuler', { lot: (await get('/api/panneau/historique')).json.lots.slice(-1)[0].id });
        verifier(r.code === 200 && lire(ENN) === origineEnn, 'annulée : Enemies.json comme au début, octet pour octet');

        // ⑥ ─────────────────────────────────────────────────────────────────
        titre('⑥ demander à Claude');
        r = await post('/api/panneau/demander', { texte: 'Baisse sa force en phase 1', contexte: { plugin: 'MahoragaBoss', version: '4.3', param: 'forceProie', texteParam: 'Force (la Proie)', valeur: '70', fiche: 'Kevératus Vultric' } });
        var dm = lire(F('docs', 'DEMANDES.md'));
        verifier(r.code === 200 && /- \[ \] \*\*Ce que JOKO veut\*\* : Baisse sa force en phase 1/.test(dm) && /`MahoragaBoss\.js` v4\.3/.test(dm) && /forceProie/.test(dm), 'écrite dans docs/DEMANDES.md, avec le plugin et le réglage');
        verifier(/Baisse sa force/.test(r.json.message) && /MahoragaBoss\.js/.test(r.json.message), 'le message à copier dit la demande et le plugin');
        r = await post('/api/panneau/demander', { texte: '   ' });
        verifier(r.code === 400 && lire(F('docs', 'DEMANDES.md')) === dm, 'contre-épreuve : une demande vide est refusée, rien d\'écrit');
        var ld = (await get('/api/panneau/demandes')).json;
        verifier(ld.length === 1 && !ld[0].fait && /Kevératus Vultric · MahoragaBoss · forceProie/.test(ld[0].titre), 'relue : une demande, à faire', ld);

        // ⑦ ─────────────────────────────────────────────────────────────────
        titre('⑦ le brouillon du jeu d\'essai');
        var br = P.lirePlugins().liste; br.find(function (p) { return p.name === 'LaSagesse'; }).parameters.sagesse = '37';
        r = await post('/api/panneau/brouillon', { plugins: br });
        var servi = (await get('/essai/js/plugins.js')).texte;
        verifier(r.code === 200 && /"sagesse":"37"/.test(servi) && !/"sagesse":"37"/.test(lire(PJS)), 'le brouillon est servi à /essai, le disque ne l\'a pas');
        r = await post('/api/panneau/brouillon', {});
        verifier((await get('/essai/js/plugins.js')).texte === lire(PJS), 'sans brouillon : /essai sert le fichier du disque');
        verifier((await get('/essai/index.html')).code === 200 && (await get('/essai/js/rpg_core.js')).code === 200, 'le jeu est servi sous /essai');

        // ⑧ ─────────────────────────────────────────────────────────────────
        titre('⑧ les bancs et CLAUDE.md d\'un plugin');
        var ds = (await get('/api/panneau/plugin?nom=LaSagesse')).json;
        verifier(ds.bancs.slice(0, 3).some(function (b) { return b.nom === 'navigateur/la_sagesse.js'; }), 'LaSagesse : son banc parmi les trois premiers (' + ds.bancs.map(function (b) { return b.nom; }).slice(0, 3).join(', ') + ')');
        verifier(ds.extraits.some(function (x) { return /ordo réfléchit/.test(x); }), 'ce que CLAUDE.md dit de lui');
        var dk = (await get('/api/panneau/plugin?nom=Korrah')).json;
        verifier(dk.bancs.length < 30 && dk.bancs.slice(0, 5).some(function (b) { return /korrah|seiryu|froid/i.test(b.nom); }), 'Korrah (un nom de héros partout) : ses bancs à lui seulement (' + dk.bancs.length + ')');
        var t = (await post('/api/panneau/verifier', { banc: 'bancs/16_mahoraga.js' })).json;
        var fin = await attendre(async function () { var x = (await get('/api/panneau/tache?id=' + t.id)).json; return /fini|échec/.test(x.etat) && x; }, 60000);
        verifier(fin.etat === 'fini' && fin.resultat.ok >= 10 && fin.resultat.ko === 0, 'Vérifier 16_mahoraga : ' + fin.resultat.ok + ' passés, 0 échec', fin.resultat);
        t = (await post('/api/panneau/verifier', { banc: 'bancs/_banc_qui_echoue.js' })).json;
        fin = await attendre(async function () { var x = (await get('/api/panneau/tache?id=' + t.id)).json; return /fini|échec/.test(x.etat) && x; }, 30000);
        verifier(fin.etat === 'échec' && fin.resultat.ko === 1 && /planté exprès/.test(fin.resultat.echecs[0]), 'contre-épreuve : un banc qui échoue est lu en échec, avec sa ligne', fin.resultat);
        r = await post('/api/panneau/verifier', { banc: '../../etc/passwd' });
        verifier(r.code === 404, 'refus : un « banc » qui n\'est pas dans bancs/');

        // ⑨ ─────────────────────────────────────────────────────────────────
        titre('⑨ la page');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        var page = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreursPage = [];
        page.on('pageerror', function (er) { erreursPage.push(er.message); });
        page.on('dialog', function (dl) { dl.accept(); });
        var U = 'http://127.0.0.1:' + port;
        await page.goto(U + '/');
        verifier(await page.locator('a[href="/plugins"]').count() === 1, 'l\'accueil du Studio a la carte « Plugins et réglages »');
        await page.goto(U + '/plugins');
        await page.waitForSelector('#listePlugins .ligne-plugin');
        var nbLignes = await page.locator('#listePlugins .ligne-plugin').count();
        var nbPlugins = e.plugins.filter(function (p) { return !p.separateur; }).length;
        var fermees = await page.evaluate(function () { return document.querySelectorAll('#listePlugins .section-titre').length; });
        verifier(nbLignes === nbPlugins && fermees === e.sections.length + 1, 'la liste : ' + nbLignes + ' plugins sous ' + fermees + ' titres de section', nbLignes + ' / ' + nbPlugins);
        await page.fill('#recherche', 'Sagesse');
        verifier(await page.locator('#listePlugins .ligne-plugin').count() === 1, 'chercher « Sagesse » : une ligne');
        await page.fill('#recherche', '');
        // le plugin planté : on l'inscrit depuis la page (pas encore enregistré)
        await page.click('#nouveaux summary');
        await page.locator('#listeNouveaux .ligne-plugin', { hasText: NOM }).locator('button').click();
        await page.waitForSelector('#detailPlugin .param');
        var widgets = await page.evaluate(function () {
            var o = {};
            [].forEach.call(document.querySelectorAll('#detailPlugin .param'), function (row) {
                var c = row.querySelector('.libelle code'); if (!c) return;
                var w = row.children[1];
                o[c.textContent] = { tag: w.tagName, type: w.type || '', min: w.min, max: w.max, options: w.options ? [].map.call(w.options, function (x) { return x.text; }) : null, sous: w.querySelectorAll ? w.querySelectorAll('.param').length : 0, items: w.querySelectorAll ? w.querySelectorAll('.tableau-item').length : 0 };
            });
            return o;
        });
        verifier(widgets.Nombre && widgets.Nombre.type === 'number' && widgets.Nombre.min === '1' && widgets.Nombre.max === '99', 'un nombre : un champ nombre de 1 à 99', widgets.Nombre);
        verifier(widgets.Oui && widgets.Oui.options && widgets.Oui.options.join() === 'Allumé,Éteint', 'oui/non : ses deux mots', widgets.Oui);
        verifier(widgets.Choix && widgets.Choix.options.join() === 'Premier,Second', 'une liste : ses choix', widgets.Choix);
        verifier(widgets.Paire && widgets.Paire.sous === 2, 'un struct : ses deux champs', widgets.Paire);
        verifier(widgets.Liste && widgets.Liste.items === 2, 'un tableau : ses deux éléments', widgets.Liste);
        verifier(widgets.Etat && widgets.Etat.options && widgets.Etat.options.length > 100 && /^1 · /.test(widgets.Etat.options[1]), 'un état : choisi par son nom dans la base (' + (widgets.Etat && widgets.Etat.options.length) + ')', widgets.Etat && widgets.Etat.options.slice(0, 3));
        var champ = page.locator('#detailPlugin .param', { has: page.locator('code', { hasText: /^Nombre$/ }) }).locator('input');
        await champ.fill('42');
        await page.waitForFunction(function () { return /2 changements/.test(document.getElementById('nbChangements').textContent); });
        verifier(true, 'la barre : 2 changements pas encore enregistrés (l\'inscription, le réglage)');
        verifier(lire(PJS) === origine, 'rien n\'est écrit tant qu\'on n\'enregistre pas');
        await page.reload();
        await page.waitForSelector('#listePlugins .ligne-plugin');
        verifier(/2 changements/.test(await page.textContent('#nbChangements')), 'rechargée : le brouillon est toujours là');
        // essayer en jeu, avec le plugin pas encore inscrit
        await page.click('#btnEssayer');
        await page.selectOption('#essaiOu', 'carte');
        await page.click('#btnLancerEssai');
        var cadre = page.frameLocator('#jeu');
        var vu = await attendre(async function () {
            return page.evaluate(function () { try { var W = document.getElementById('jeu').contentWindow; var s = W.SceneManager._scene; return s && s.constructor === W.Scene_Map && s.isActive() ? String(W._bancPanneau) : false; } catch (e) { return false; } });
        }, 180000, 500).catch(function () { return null; });
        verifier(vu === '42', '🎮 Essayer : le vrai jeu charge le plugin pas encore inscrit, avec 42', vu);
        verifier(!/_BancPanneau/.test(lire(PJS)), '… et plugins.js ne l\'a toujours pas');
        await page.fill('#essaiTroupe', '1'); await page.fill('#essaiNiveau', '12'); await page.selectOption('#essaiOu', 'combat');
        await page.click('#btnLancerEssai');
        var combat = await attendre(async function () {
            return page.evaluate(function () { try { var W = document.getElementById('jeu').contentWindow; var s = W.SceneManager._scene; return s && s.constructor === W.Scene_Battle && W.$gameTroop._troopId === 1 ? W.$gameParty.members()[0].level : false; } catch (e) { return false; } });
        }, 180000, 500).catch(function () { return null; });
        verifier(combat === 12, '🎮 Essayer un combat : la troupe 1, l\'équipe au niveau 12', combat);
        await page.click('#btnFermerEssai');
        // enregistrer
        await page.fill('#motif', 'banc : depuis la page');
        await page.click('#btnEnregistrer');
        await attendre(function () { return /_BancPanneau/.test(lire(PJS)); }, 15000).catch(function () {});
        var ent = P.lirePlugins().liste.find(function (p) { return p.name === NOM; });
        verifier(ent && ent.parameters.Nombre === '42' && ent.status === true, '💾 Enregistrer : inscrit, allumé, Nombre 42');
        await page.waitForFunction(function () { return !document.getElementById('barreBrouillon').classList.contains('visible'); });
        verifier(true, 'la barre disparaît : plus rien à enregistrer');
        // l'historique de la page annule
        await page.click('#onglets button[data-vue=historique]');
        await page.waitForSelector('#detailHistorique .bloc');
        verifier(/banc : depuis la page/.test(await page.textContent('#detailHistorique .bloc')), 'l\'Historique montre le lot, avec le motif');
        await page.locator('#detailHistorique .bloc').first().locator('button', { hasText: 'Annuler' }).click();
        await attendre(function () { return lire(PJS) === origine; }, 15000).catch(function () {});
        verifier(lire(PJS) === origine, '↶ Annuler depuis la page : plugins.js comme au début');
        // un interrupteur, puis tout défaire
        await page.click('#onglets button[data-vue=plugins]');
        await page.waitForSelector('#listePlugins .ligne-plugin[data-nom="LaSagesse"]');
        await page.locator('#listePlugins .ligne-plugin[data-nom="LaSagesse"] .interrupteur span').click();
        await page.waitForFunction(function () { return /1 changement/.test(document.getElementById('nbChangements').textContent); });
        verifier(await page.locator('#listePlugins .ligne-plugin[data-nom="LaSagesse"].eteint').count() === 1, 'l\'interrupteur : LaSagesse éteinte dans la liste (pas encore enregistré)');
        await page.click('#btnToutAnnuler');
        await page.waitForFunction(function () { return !document.getElementById('barreBrouillon').classList.contains('visible'); });
        verifier(lire(PJS) === origine, '« Tout défaire » : rien de changé');
        // les fiches
        await page.click('#onglets button[data-vue=fiches]');
        await page.locator('#detailFiches .carte', { hasText: 'Kevératus' }).click();
        await page.waitForSelector('#detailFiches [data-plugin="MahoragaBoss"]');
        verifier(await page.locator('#detailFiches [data-plugin="MahoragaBoss"] .param').count() > 20, 'la fiche de Kevératus : les réglages de MahoragaBoss');
        // les balises
        await page.click('#onglets button[data-vue=balises]');
        await page.waitForSelector('#listeEnnemis .ligne-plugin[data-id="21"]');
        await page.click('#listeEnnemis .ligne-plugin[data-id="21"]');
        await page.waitForSelector('#detailEnnemi .balise');
        var balises = await page.locator('#detailEnnemi .balise .nom').allTextContents();
        verifier(balises.indexOf('Mahoraga') >= 0, 'Kevératus : ses balises lues (' + balises.slice(0, 6).join(', ') + '…)');
        await page.locator('#detailEnnemi input[list]').fill('BancPanneau');
        await page.locator('#detailEnnemi input[placeholder^="Valeur"]').fill('5');
        await page.locator('#detailEnnemi button', { hasText: '+ Ajouter' }).click();
        await page.locator('#detailEnnemi button', { hasText: 'Enregistrer la note' }).click();
        await attendre(function () { return /<BancPanneau: 5>/.test(JSON.parse(lire(ENN))[21].note); }, 15000).catch(function () {});
        verifier(/\n<BancPanneau: 5>$/.test(JSON.parse(lire(ENN))[21].note), 'une balise ajoutée depuis la page, enregistrée dans sa note');
        r = await post('/api/panneau/annuler', { lot: (await get('/api/panneau/historique')).json.lots.slice(-1)[0].id });
        verifier(lire(ENN) === origineEnn, 'et annulée');
        // demander
        await page.click('#btnDemander');
        await page.fill('#demandeTexte', 'Un essai de demande depuis la page');
        await page.click('#btnEnvoyerDemande');
        await page.waitForSelector('#demandeResultat', { state: 'visible' });
        verifier(/Un essai de demande/.test(await page.inputValue('#demandeMessage')) && /Un essai de demande/.test(lire(F('docs', 'DEMANDES.md'))), '📝 Demander : écrit dans DEMANDES.md, le message prêt à copier');
        await page.click('#btnFermerDemande');
        // vérifier depuis la page
        await page.click('#onglets button[data-vue=plugins]');
        await page.goto(U + '/plugins?plugin=MahoragaBoss');
        await page.waitForSelector('#detailPlugin .rangee code');
        await page.locator('#detailPlugin .rangee', { hasText: '16_mahoraga.js' }).locator('button').click();
        await page.waitForFunction(function () { return /contrôles passés|échec/.test(document.getElementById('detailPlugin').textContent); }, null, { timeout: 60000 });
        verifier(/✓ \d+ contrôles passés/.test(await page.textContent('#detailPlugin')), '🔎 Vérifier depuis la page : le banc tourne, « ✓ n contrôles passés »');
        // mesurer : une vraie mesure, petite
        await page.click('#onglets button[data-vue=mesurer]');
        await page.check('input[name=mMode][value=troupe]');
        await page.fill('#mListe', '1'); await page.fill('#mNiveau', '12'); await page.fill('#mCombats', '1'); await page.fill('#mEtiquette', 'banc');
        await page.uncheck('#mBrouillon');
        await page.click('#detailMesurer button.principal');
        await page.waitForFunction(function () { var t = document.getElementById('suiviTache').textContent; return /fini|échec|arrêté/.test(t) && /Victoires|Pas de résultat/.test(t); }, null, { timeout: 300000 }).catch(function () {});
        var m1 = fs.existsSync(F('studio', 'mesures', 'm1.json')) ? JSON.parse(lire(F('studio', 'mesures', 'm1.json'))) : null;
        verifier(m1 && m1.resume.genre === 'troupes' && m1.resume.lignes[0].id === 1 && m1.resume.lignes[0].combats === 1 && m1.resume.lignes[0].niveau === 12, '📊 Mesurer : la troupe 1, un combat au niveau 12, gardé dans studio/mesures', m1 && m1.resume);
        verifier(/Victoires/.test(await page.textContent('#suiviTache')), 'le résultat s\'affiche sous la mesure');
        r = await post('/api/panneau/mesurer', { mode: 'troupe', troupes: 'abc' });
        verifier(r.code === 400, 'contre-épreuve : des troupes illisibles sont refusées', r.json);
        verifier(erreursPage.length === 0, 'aucune erreur dans la page', erreursPage);
    } catch (er) {
        verifier(false, 'le banc a planté', er.stack);
    } finally {
        if (navigateur) await navigateur.close();
        S.serveur.close();
        try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
        verifier(fs.readFileSync(path.join(RACINE, 'js', 'plugins.js')).equals(avantPlugins) && fs.readFileSync(path.join(RACINE, 'data', 'Enemies.json')).equals(avantEnnemis), 'le vrai projet : js/plugins.js et data/Enemies.json intacts');
        verifier(!fs.existsSync(path.join(RACINE, 'js', 'plugins', NOM + '.js')), 'le plugin planté n\'a jamais été dans le vrai js/plugins');
        console.log('\n' + '='.repeat(70) + '\n  ' + ok + ' contrôles passés · ' + ko + ' échec(s)\n' + '='.repeat(70));
        if (echecs.length) console.log('  ' + echecs.join('\n  '));
        process.exit(ko ? 1 : 0);
    }
})();
