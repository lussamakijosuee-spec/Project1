/*
 * L'ATELIER DE PLUGINS (studio/atelier.js, 2026-12-25)
 * ---------------------------------------------------------------------------
 * Sur une copie du projet (js/plugins.js et LaSagesse.js copiés : on peut les
 * écrire ; le reste relié, jamais écrit).
 *   ① la liste : chaque fichier de js/plugins, inscrit ou non ;
 *   ② un vrai plugin (LaSagesse) : son code, sa version, l'explication ;
 *   ③ les signes, plantés puis innocentés : ne se compile pas (à la bonne
 *     ligne), remplace sans rappeler et efface un autre plugin (puis avec
 *     l'alias : rien), une méthode neuve (rien), travaille à chaque image,
 *     réglage jamais lu (un titre de groupe : rien), pas d'en-tête ;
 *   ④ le modèle : tous les branchements, réglages, balises, commandes → il se
 *     compile, aucun signe ; trois refus ;
 *   ⑤ créer : le fichier, inscrit avant CombatFluide, éteint ; trois refus
 *     (existe, existe aux majuscules près, RPG Maker ouvert) ;
 *   ⑥ enregistrer : écrit ; trois refus (version périmée, ne se compile pas,
 *     RPG Maker ouvert), le fichier intact ;
 *   ⑦ annuler : l'enregistrement (à l'octet près), l'inscription, la création
 *     (le fichier rangé dans les sauvegardes, pas effacé) ;
 *   ⑧ l'essai : le jeu servi avec le brouillon (allumé), rien d'écrit — le vrai
 *     jeu le charge et son code tourne ;
 *   ⑨ le portier : le chef seul ;
 *   ⑩ la page : ouvrir, une faute tapée → « ne se compile pas », Enregistrer
 *     grisé ; le formulaire crée un plugin ; aucune erreur ;
 *   ⑪ le vrai projet intact.
 *
 *   node bancs/navigateur/latelier_de_plugins.js
 */
'use strict';
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;

var copie = Copie({
    nom: 'banc_atelier',
    ouvrir: ['js', 'js/plugins', 'data', 'studio'],
    copier: ['js/plugins.js', 'js/plugins/LaSagesse.js'],
    sauf: ['studio/historique.json']
});
var F = copie.F;
function hache(f) { return fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : null; }
function lire(f) { return fs.readFileSync(f, 'utf8'); }

(async function () {
    var srv = null, navigateur = null;
    var avant = { plugins: hache(copie.vrai('js', 'plugins.js')), sagesse: hache(copie.vrai('js', 'plugins', 'LaSagesse.js')) };
    try {
        srv = await copie.serveur();
        var R = function (m, c, b) { return Copie.requete(srv.port, m, c, b); };
        var A = require(path.join(copie.vrai('studio'), 'atelier.js'));

        titre('① la liste');
        var l = (await R('GET', '/api/atelier')).json;
        var nbFichiers = fs.readdirSync(F('js', 'plugins')).filter(function (n) { return /\.js$/.test(n); }).length;
        var sg = l.plugins.find(function (p) { return p.nom === 'LaSagesse'; });
        verifier(l.plugins.length === nbFichiers && sg && sg.inscrit && sg.actif && sg.compile, 'chaque fichier de js/plugins (' + nbFichiers + '), LaSagesse inscrit, allumé, se compile', sg);
        verifier(l.plugins.some(function (p) { return !p.inscrit; }) && l.branchements.length >= 10, 'des fichiers jamais inscrits sont là aussi ; ' + l.branchements.length + ' branchements proposés');

        titre('② un vrai plugin');
        var p = (await R('GET', '/api/atelier/plugin?nom=LaSagesse')).json;
        verifier(p.code === lire(F('js', 'plugins', 'LaSagesse.js')) && /^[0-9a-f]{16}$/.test(p.version), 'son code, mot pour mot, et sa version');
        verifier(p.explication.some(function (x) { return x.sorte === 'en-tête'; }) && p.explication.some(function (x) { return x.sorte === 'branchement'; }) && p.explication.some(function (x) { return x.sorte === 'alias'; }), 'expliqué : l\'en-tête, ses alias, ses branchements', p.explication.map(function (x) { return x.sorte; }));
        verifier((await R('GET', '/api/atelier/plugin?nom=..%2F..%2Fstudio%2Fserveur')).code === 400 && (await R('GET', '/api/atelier/plugin?nom=Inexistant')).code === 404, 'refus : un chemin qui sort du dossier, un plugin qui n\'existe pas');

        titre('③ les signes, plantés puis innocentés');
        async function sig(code, nom) { return (await R('POST', '/api/atelier/verifier', { nom: nom || 'ZZSigne', code: code })).json; }
        var tete = '/*:\n * @plugindesc essai\n * @param bonus\n * @default 3\n */\n';
        var v = await sig(tete + '(function () {\nvar a = 1;\nvar b = (2;\n})();\n');
        verifier(v.compile && v.compile.ligne === 8 && v.signes.some(function (s) { return s.sorte === 'ne se compile pas' && s.grave && s.ligne === 8; }), 'une parenthèse jamais fermée : « ne se compile pas », ligne 8', v.compile);
        v = await sig(tete + '(function () {\nvar x = PluginManager.parameters("ZZSigne").bonus;\nGame_Action.prototype.apply = function (target) { };\n})();\n');
        var sortes = v.signes.map(function (s) { return s.sorte; });
        verifier(sortes.indexOf('remplace sans rappeler') >= 0 && sortes.indexOf('efface un autre plugin') >= 0, 'Game_Action.apply remplacée sans l\'ancienne : « remplace sans rappeler » et « efface un autre plugin »', v.signes.filter(function (s) { return /efface/.test(s.sorte); }).slice(0, 2));
        v = await sig(tete + '(function () {\nvar x = PluginManager.parameters("ZZSigne").bonus;\nvar _a = Game_Action.prototype.apply;\nGame_Action.prototype.apply = function (target) { _a.apply(this, arguments); };\n})();\n');
        verifier(!v.signes.some(function (s) { return /remplace|efface/.test(s.sorte); }), 'contre-épreuve : avec l\'alias, ni « remplace » ni « efface »', v.signes);
        v = await sig(tete + '(function () {\nvar x = PluginManager.parameters("ZZSigne").bonus;\nGame_Action.prototype.monCalculNeuf = function () { return 1; };\n})();\n');
        verifier(!v.signes.length, 'contre-épreuve : une méthode neuve n\'est pas un remplacement', v.signes);
        v = await sig(tete + '(function () {\nvar x = PluginManager.parameters("ZZSigne").bonus;\nvar _u = Window_Gold.prototype.update;\nWindow_Gold.prototype.update = function () { _u.call(this); this.refresh(); };\n})();\n');
        verifier(v.signes.some(function (s) { return s.sorte === 'travaille à chaque image' && /refresh/.test(s.texte); }), 'une fenêtre redessinée dans update : « travaille à chaque image »', v.signes);
        v = await sig('/*:\n * @plugindesc essai\n * @param ═══ Le groupe ═══\n * @param oublie\n * @parent ═══ Le groupe ═══\n */\n(function () { var P = PluginManager.parameters("ZZSigne"); })();\n');
        var jl = v.signes.filter(function (s) { return s.sorte === 'réglage jamais lu'; });
        verifier(jl.length === 1 && /oublie/.test(jl[0].texte), '« oublie » jamais lu ; le titre de groupe « ═══ Le groupe ═══ » n\'est pas compté', jl);
        v = await sig('var a = 1;\n');
        verifier(v.signes.some(function (s) { return s.sorte === 'pas d\'en-tête'; }) && v.signes.some(function (s) { return s.sorte === 'variables globales'; }), 'sans en-tête ni enveloppe : « pas d\'en-tête », « variables globales »', v.signes.map(function (s) { return s.sorte; }));

        titre('④ le modèle');
        var tous = l.branchements.map(function (b) { return b.cle; });
        var form = { nom: 'ZZAtelierBanc', description: 'Le plugin du banc', auteur: 'Le banc', branchements: tous,
            parametres: [{ nom: 'bonus', type: 'nombre', defaut: '10', texte: 'Le bonus' }, { nom: 'actif', type: 'ouinon' }, { nom: 'mot', type: 'texte', defaut: 'il dit "salut" */ fin' }, { nom: 'inter', type: 'interrupteur', defaut: '5' }],
            balises: [{ nom: 'Force', aide: 'sa force' }, { nom: 'Vol rapide', aide: 'deux mots' }], commandes: [{ mot: 'BANCATELIER', aide: 'la commande' }, { mot: 'AUTRE' }] };
        var mo = (await R('POST', '/api/atelier/modele', form)).json;
        v = await sig(mo.code, 'ZZAtelierBanc');
        verifier(mo.code && !v.compile && !v.signes.length, 'tous les branchements (' + tous.length + '), 4 réglages, 2 balises, 2 commandes : il se compile, aucun signe', v.signes);
        var en = v.explication.map(function (x) { return x.sorte; });
        verifier(['en-tête', 'réglage', 'enveloppe', 'réglages', 'alias', 'branchement', 'commandes', 'balise', 'api'].every(function (s) { return en.indexOf(s) >= 0; }), 'son explication a chaque partie', en);
        var a0 = A.compiler(mo.code) === null && /'BANCATELIER'/.test(mo.code) && /meta\["Vol rapide"\]/.test(mo.code);
        verifier(a0, 'la commande et la balise à deux mots sont lues dans le code');
        var refus = await Promise.all([R('POST', '/api/atelier/modele', { nom: 'mon plugin' }), R('POST', '/api/atelier/modele', { nom: 'Bon', parametres: [{ nom: 'mal nom' }] }), R('POST', '/api/atelier/modele', { nom: 'Bon', commandes: [{ mot: 'deux mots' }] })]);
        verifier(refus.every(function (r) { return r.code === 400; }), 'trois refus : un nom avec une espace, un réglage mal nommé, une commande de deux mots', refus.map(function (r) { return r.json.erreur; }));

        titre('⑤ créer');
        var cr = await R('POST', '/api/atelier/creer', Object.assign({ inscrire: true }, form));
        var f1 = F('js', 'plugins', 'ZZAtelierBanc.js');
        var pj = lire(F('js', 'plugins.js')), ent = pj.split('\n').filter(function (x) { return x.indexOf('"name":"ZZAtelierBanc"') >= 0; });
        var iZ = pj.indexOf('"name":"ZZAtelierBanc"'), iC = pj.indexOf('"name":"CombatFluide"');
        verifier(cr.code === 200 && fs.existsSync(f1) && lire(f1) === cr.json.code && !A.compiler(lire(f1)), 'le fichier est écrit, celui du modèle, il se compile', cr.json);
        verifier(ent.length === 1 && /"status":false/.test(ent[0]) && iZ < iC && /"bonus":"10"/.test(ent[0]), 'inscrit une fois, éteint, avant CombatFluide, ses réglages par défaut', ent[0]);
        var lotCreation = cr.json.lot, lotInscription = cr.json.inscription && cr.json.inscription.lot;
        var r1 = await R('POST', '/api/atelier/creer', form), r2 = await R('POST', '/api/atelier/creer', Object.assign({}, form, { nom: 'zzatelierbanc' }));
        srv.S.panneau.C._editeurOuvert = true;
        var r3 = await R('POST', '/api/atelier/creer', Object.assign({}, form, { nom: 'ZZAutre' }));
        srv.S.panneau.C._editeurOuvert = false;
        verifier(r1.code === 409 && r2.code === 409 && r3.code === 409 && /RPG Maker est ouvert/.test(r3.json.erreur) && !fs.existsSync(F('js', 'plugins', 'ZZAutre.js')), 'trois refus : il existe, il existe aux majuscules près, RPG Maker ouvert (rien d\'écrit)', [r1.json.erreur, r2.json.erreur, r3.json.erreur]);

        titre('⑥ enregistrer');
        var o = (await R('GET', '/api/atelier/plugin?nom=LaSagesse')).json, original = o.code;
        var neuf = original + '\n// une ligne du banc\n';
        var e1 = await R('POST', '/api/atelier/enregistrer', { nom: 'LaSagesse', version: o.version, code: neuf });
        verifier(e1.code === 200 && e1.json.ecrit && lire(F('js', 'plugins', 'LaSagesse.js')) === neuf && fs.existsSync(e1.json.copie) && fs.readFileSync(e1.json.copie, 'utf8') === original, 'écrit ; la copie de l\'ancien dans les sauvegardes', e1.json);
        var k1 = await R('POST', '/api/atelier/enregistrer', { nom: 'LaSagesse', version: o.version, code: neuf + '// encore' });
        var k2 = await R('POST', '/api/atelier/enregistrer', { nom: 'LaSagesse', version: e1.json.version, code: neuf + '\nvar = ;' });
        srv.S.panneau.C._editeurOuvert = true;
        var k3 = await R('POST', '/api/atelier/enregistrer', { nom: 'LaSagesse', version: e1.json.version, code: neuf + '// x' });
        srv.S.panneau.C._editeurOuvert = false;
        verifier(k1.code === 409 && k2.code === 400 && /compile/.test(k2.json.erreur) && k3.code === 409 && lire(F('js', 'plugins', 'LaSagesse.js')) === neuf, 'trois refus : version périmée, ne se compile pas, RPG Maker ouvert — le fichier intact', [k1.json.erreur, k2.json.erreur, k3.json.erreur]);
        var h = JSON.parse(lire(F('studio', 'historique.json'))), lot = h.lots.find(function (x) { return x.id === e1.json.lot; });
        verifier(lot && lot.changements[0].type === 'plugin_code' && lot.changements[0].plugin === 'LaSagesse', 'un lot dans l\'historique', lot);

        titre('⑦ annuler');
        var u1 = await R('POST', '/api/panneau/annuler', { lot: e1.json.lot });
        verifier(u1.code === 200 && lire(F('js', 'plugins', 'LaSagesse.js')) === original, 'l\'enregistrement annulé : LaSagesse à l\'octet près', u1.json);
        var u2 = await R('POST', '/api/panneau/annuler', { lot: lotInscription });
        verifier(u2.code === 200 && lire(F('js', 'plugins.js')).indexOf('"name":"ZZAtelierBanc"') < 0, 'l\'inscription annulée : plus dans la liste', u2.json);
        var u3 = await R('POST', '/api/panneau/annuler', { lot: lotCreation });
        var range = fs.readdirSync(F('_sauvegardes', 'atelier')).filter(function (n) { return /^ZZAtelierBanc_\d/.test(n); });
        verifier(u3.code === 200 && !fs.existsSync(f1) && range.length >= 1, 'la création annulée : le fichier n\'est plus dans js/plugins, il est rangé dans les sauvegardes (' + range[0] + ')', u3.json);

        titre('⑧ l\'essai');
        var codeEssai = '/*:\n * @plugindesc essai du banc\n * @param valeur\n * @default 42\n */\n(function () { window.__atelierBanc = Number(PluginManager.parameters("ZZEssaiBanc").valeur); })();\n';
        var pe = await R('POST', '/api/atelier/essai', { nom: 'ZZEssaiBanc', code: codeEssai, allumer: true });
        var pjE = (await R('GET', '/api/atelier/essai/js/plugins.js')).texte || '';
        var fE = await R('GET', '/api/atelier/essai/js/plugins/ZZEssaiBanc.js');
        verifier(pe.code === 200 && /"name":"ZZEssaiBanc","status":true[^\n]*"valeur":"42"/.test(pjE) && (fE.texte === codeEssai), 'servi : la liste avec lui allumé (son réglage par défaut), et son code', pjE.slice(pjE.indexOf('ZZEssai') - 10, pjE.indexOf('ZZEssai') + 120));
        verifier(!fs.existsSync(F('js', 'plugins', 'ZZEssaiBanc.js')) && lire(F('js', 'plugins.js')).indexOf('ZZEssaiBanc') < 0, 'rien n\'est écrit sur le disque');
        var pc = await R('POST', '/api/atelier/essai', { nom: 'ZZEssaiBanc', code: 'var = ;' });
        verifier(pc.code === 400, 'refus : un brouillon qui ne se compile pas');
        var { chromium } = require('playwright');
        navigateur = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await navigateur.newPage({ viewport: { width: 1400, height: 900 } });
        var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
        var U = 'http://127.0.0.1:' + srv.port;
        await R('POST', '/api/atelier/essai', { nom: 'ZZEssaiBanc', code: codeEssai, allumer: true });
        await page.goto(U + '/api/atelier/essai/index.html');
        await page.waitForFunction(function () { return window.SceneManager && SceneManager._scene && SceneManager._scene.constructor.name === 'Scene_Title'; }, null, { timeout: 180000 });
        verifier(await page.evaluate(function () { return window.__atelierBanc; }) === 42, 'le vrai jeu charge le brouillon : son code a tourné (42, son réglage)');

        titre('⑨ le portier');
        var acces = require(path.join(copie.vrai('studio'), 'acces.js'));
        function ok(role, m, c) { return acces.autoriser({ method: m, headers: {} }, c, { role: role, nom: role }); }
        var chef = [ok('chef', 'GET', '/atelier'), ok('chef', 'POST', '/api/atelier/enregistrer')].every(function (x) { return x === null; });
        var autres = [ok('admin', 'GET', '/atelier'), ok('admin', 'POST', '/api/atelier/creer'), ok('visiteur', 'GET', '/api/atelier'), ok('assistant', 'GET', '/api/atelier/plugin'), ok('admin', 'GET', '/api/atelier/essai/index.html')].every(function (x) { return x && x.code === 403; });
        verifier(chef && autres, 'le chef entre ; un admin, le jury, Claude : 403, même pour lire');
        verifier(ok('admin', 'GET', '/plugins') === null, 'contre-épreuve : le panneau des plugins reste ouvert à un admin');

        titre('⑩ la page');
        await page.goto(U + '/atelier?nom=LaSagesse');
        await page.waitForFunction(function () { return document.getElementById('code').value.length > 1000; }, null, { timeout: 30000 });
        await page.waitForFunction(function () { return /se compile/.test(document.getElementById('etatCode').textContent); }, null, { timeout: 30000 });
        verifier(await page.evaluate(function () { return document.querySelector('.pl.choisi') && /LaSagesse/.test(document.querySelector('.pl.choisi').textContent) && !document.getElementById('btnEssayer').disabled; }), 'LaSagesse ouvert : le code, « ✓ se compile », Essayer possible');
        await page.click('#code'); await page.keyboard.press('Control+End'); await page.keyboard.type('\nvar = ;');
        await page.waitForFunction(function () { return /ne se compile pas/.test(document.getElementById('etatCode').textContent); }, null, { timeout: 30000 });
        verifier(await page.evaluate(function () { return document.getElementById('btnEnregistrer').disabled && !!document.querySelector('#numeros .err'); }), 'une faute tapée : « ne se compile pas », sa ligne en rouge, Enregistrer grisé');
        await page.click('#btnDefaire');
        await page.click('[data-o="expl"]');
        verifier(await page.evaluate(function () { return document.querySelectorAll('#panneau .item').length > 3; }), 'l\'onglet « Expliqué » montre ses parties');
        await page.click('#btnCreer');
        await page.fill('#cNom', 'ZZDeLaPage'); await page.fill('#cDesc', 'Créé par la page du banc');
        await page.check('#cBranches input[value="pas"]');
        await page.uncheck('#cInscrire');
        await page.click('#cCreer');
        await Copie.attendre(function () { return fs.existsSync(F('js', 'plugins', 'ZZDeLaPage.js')); }, 20000);
        var cree = lire(F('js', 'plugins', 'ZZDeLaPage.js'));
        verifier(/@plugindesc v1\.0 Créé par la page du banc/.test(cree) && /Game_Player\.prototype\.increaseSteps/.test(cree) && !A.compiler(cree) && lire(F('js', 'plugins.js')).indexOf('ZZDeLaPage') < 0, 'le formulaire crée un plugin juste (son en-tête, le branchement « à chaque pas »), pas inscrit');
        verifier(!erreursPage.length, 'aucune erreur dans la page', erreursPage.slice(0, 3));
    } catch (e) { verifier(false, 'le banc a planté', e && e.stack || String(e)); }
    finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        titre('⑪ le vrai projet');
        var reste = fs.readdirSync(copie.vrai('js', 'plugins')).filter(function (n) { return /^ZZ/.test(n); });
        verifier(hache(copie.vrai('js', 'plugins.js')) === avant.plugins && hache(copie.vrai('js', 'plugins', 'LaSagesse.js')) === avant.sagesse && !reste.length, 'intact : plugins.js, LaSagesse.js, aucun fichier ZZ', reste);
        copie.nettoyer();
        console.log('\n' + '='.repeat(70) + '\n  ' + T.ok + ' contrôles passés · ' + T.ko + ' échec(s)\n' + '='.repeat(70));
        T.echecs.forEach(function (x) { console.log('  ' + x); });
        process.exit(T.ko ? 1 : 0);
    }
})();
