/*
 * LES VERSIONS (Studio → 🕓), POUR DE VRAI
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». Les
 * versions du projet (git) sans la ligne de commande. Sur un petit projet
 * d'essai, dans un dossier temporaire : un vrai dépôt git, un « GitHub » (un
 * dépôt nu) et un second PC (un clone) qui pousse de son côté.
 *
 *   ① ce qui a changé, en clair : « Base de données : les Compétences »,
 *     « Carte 1 « Ville » », une image ; la base fiche par fiche (« Compétence
 *     n° 1 « Feu » : formule a.mat*2 → a.mat*3 »), un événement de carte, une
 *     image sans texte
 *   ② annuler un fichier : il redevient comme dans la dernière version, sa
 *     copie d'avant est gardée ; un fichier nouveau part en copie, pas à la
 *     poubelle ; RPG Maker ouvert : refusé, rien ne bouge
 *   ③ enregistrer : la version dans l'historique (l'auteur : l'adresse noreply
 *     quand ce PC n'a pas d'identité git) ; rien à enregistrer : refusé
 *   ④ GitHub : envoyer ; le second PC pousse, « Vérifier » le voit,
 *     « Récupérer » le prend ; deux côtés qui avancent : envoyer refusé,
 *     récupérer les mêle ; un conflit : annulé, rien ne change
 *   ⑤ défaire une version (une version de plus qui fait l'inverse) ; un conflit
 *     annulé ; des changements pas enregistrés : refusé
 *   ⑥ remettre un fichier comme dans une version (un changement à enregistrer) ;
 *     un fichier qui n'existait pas : refusé
 *   ⑦ revenir à une version : tout le projet, en une version de plus ; les
 *     fichiers venus après partent en copie ; l'historique reste
 *   ⑧ les refus : un chemin qui sort du projet, une version qui n'en est pas une
 *   ⑨ la page : les changements, la fiche qui change, « Enregistrer », la
 *     version dans l'historique, ce qu'elle a changé, « Remettre », « Annuler »
 *   ⑩ la contre-épreuve : le vrai dépôt du projet n'a pas bougé
 *
 *   node bancs/navigateur/les_versions.js
 */
'use strict';
var fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var VRAI = path.resolve(__dirname, '..', '..');

// le vrai dépôt, pour la contre-épreuve
function vraiGit(a) { return cp.execFileSync('git', a, { cwd: VRAI, encoding: 'utf8' }); }
var vraiAvant = { tete: vraiGit(['rev-parse', 'HEAD']), etat: vraiGit(['status', '--porcelain']) };

var TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'banc_versions_'));
var PROJ = path.join(TMP, 'projet'), NU = path.join(TMP, 'github.git'), AUTRE = path.join(TMP, 'autre_pc'), SAUV = path.join(TMP, 'sauvegardes');
// aucune identité git globale : le Studio doit prendre l'adresse noreply
var VIDE = path.join(TMP, 'gitconfig_vide'); fs.writeFileSync(VIDE, '');
process.env.GIT_CONFIG_GLOBAL = VIDE; process.env.GIT_CONFIG_NOSYSTEM = '1';
var ID = ['-c', 'user.name=autre', '-c', 'user.email=autre@exemple.invalid'];
function g(dossier, args) {
    var r = cp.spawnSync('git', ['-c', 'core.quotepath=false'].concat(args), { cwd: dossier, encoding: 'utf8' });
    if (r.status !== 0) throw new Error('git ' + args.join(' ') + ' : ' + r.stderr);
    return r.stdout;
}
function P() { return path.join.apply(path, [PROJ].concat([].slice.call(arguments))); }
function lire(f) { return fs.readFileSync(P(f), 'utf8'); }
function ecrire(f, t, dossier) { var c = path.join(dossier || PROJ, f); fs.mkdirSync(path.dirname(c), { recursive: true }); fs.writeFileSync(c, t); }
function donnees(l) { return '[\n' + l.map(function (x) { return JSON.stringify(x); }).join(',\n') + '\n]'; }
function competences(formule, cout, nom2) {
    return donnees([null, { id: 1, name: 'Feu', note: '<Art: parole>', description: 'Brûle.', damage: { formula: formule, elementId: 2, type: 1, variance: 20, critical: false }, mpCost: cout, tpCost: 0 },
        { id: 2, name: nom2 || '', note: '', description: '', damage: { formula: '0', elementId: 0, type: 0, variance: 20, critical: false }, mpCost: 0, tpCost: 0 }]);
}
function carte(texte) { return JSON.stringify({ displayName: 'Ville', width: 2, height: 2, data: [0, 0, 0, 0], events: [null, { id: 1, name: 'Mado', x: 1, y: 1, pages: [{ list: [{ code: 401, parameters: [texte] }, { code: 0 }] }] }] }); }

// le projet d'essai, son « GitHub », le second PC
fs.mkdirSync(PROJ);
ecrire('data/Skills.json', competences('a.mat*2', 5));
ecrire('data/MapInfos.json', donnees([null, { id: 1, name: 'Ville' }]));
ecrire('data/Map001.json', carte('Bonjour.'));
ecrire('js/plugins/Exemple.js', 'var a = 1;\nvar b = 2;\n');
ecrire('docs/notes.md', 'Première ligne.\n');
g(PROJ, ['init', '-q', '-b', 'main']); g(PROJ, ['add', '-A']); g(PROJ, ID.concat(['commit', '-q', '-m', 'Le départ']));
g(TMP, ['init', '-q', '--bare', '-b', 'main', NU]);
g(PROJ, ['remote', 'add', 'origin', NU]); g(PROJ, ['push', '-q', '-u', 'origin', 'main']);
g(TMP, ['clone', '-q', NU, AUTRE]);
var DEPART = g(PROJ, ['rev-parse', 'HEAD']).trim();

process.env.STUDIO_RACINE = PROJ;
process.env.STUDIO_SAUVEGARDES = SAUV;
process.env.STUDIO_EDITEUR = '_aucun_editeur_du_banc.exe';
var S = require(path.join(VRAI, 'studio', 'serveur.js'));
S.panneau.C._editeurOuvert = false;
var port;
function api(m, chemin, corps) { return Copie.requete(port, m, '/api/versions' + chemin, corps); }
function copiesDe(motif) { var d = path.join(SAUV, 'versions'); return fs.existsSync(d) ? fs.readdirSync(d).filter(function (f) { return f.indexOf(motif) >= 0; }) : []; }
function tete() { return g(PROJ, ['rev-parse', 'HEAD']).trim(); }
function propre() { return g(PROJ, ['status', '--porcelain']).trim() === ''; }

(async function () {
    await new Promise(function (ok) { S.serveur.listen(0, '127.0.0.1', function () { port = S.serveur.address().port; S.panneau.configurer({ port: port }); ok(); }); });

    titre('① Ce qui a changé, en clair');
    var r = await api('GET', '');
    verifier(r.json && r.json.depot && r.json.branche === 'main' && r.json.changements.length === 0, 'un dépôt, la branche main, rien de changé', r.json);
    verifier(r.json.github.amont === 'origin/main' && r.json.github.enAvance === 0 && r.json.github.enRetard === 0, 'relié à « GitHub », à jour', r.json.github);
    ecrire('data/Skills.json', competences('a.mat*3', 8, 'Glace'));
    ecrire('data/Map001.json', carte('Bonsoir.'));
    ecrire('img/pictures/ciel.png', Buffer.from([137, 80, 78, 71, 1, 2, 3]));
    r = await api('GET', '');
    var lib = {}; r.json.changements.forEach(function (c) { lib[c.chemin] = c; });
    verifier(lib['data/Skills.json'] && lib['data/Skills.json'].libelle === 'Base de données : les Compétences' && lib['data/Skills.json'].sorte === 'modifié', 'Skills.json : « Base de données : les Compétences », modifié', lib['data/Skills.json']);
    verifier(lib['data/Map001.json'] && lib['data/Map001.json'].libelle === 'Carte 1 « Ville »', 'Map001.json : « Carte 1 « Ville » »', lib['data/Map001.json']);
    verifier(lib['img/pictures/ciel.png'] && lib['img/pictures/ciel.png'].sorte === 'nouveau' && lib['img/pictures/ciel.png'].groupe === 'jeu', 'l\'image nouvelle, rangée dans « le jeu »', lib['img/pictures/ciel.png']);
    r = await api('GET', '/difference?chemin=data%2FSkills.json&de=HEAD&a=travail');
    var f1 = r.json.data && r.json.data.fiches.filter(function (f) { return f.id === 1; })[0], f2 = r.json.data && r.json.data.fiches.filter(function (f) { return f.id === 2; })[0];
    var formule = f1 && f1.champs.filter(function (c) { return c.champ === 'formule'; })[0], cout = f1 && f1.champs.filter(function (c) { return c.champ === 'coût PM'; })[0];
    verifier(f1 && f1.etiquette === 'Compétence n° 1' && f1.nom === 'Feu' && formule && formule.avant === 'a.mat*2' && formule.apres === 'a.mat*3' && cout && cout.avant === '5' && cout.apres === '8',
        'la base fiche par fiche : « Compétence n° 1 « Feu » : formule a.mat*2 → a.mat*3, coût PM 5 → 8 »', f1);
    verifier(f2 && f2.sorte === 'ajoutée' && f2.nom === 'Glace' && r.json.data.fiches.length === 2, 'la place 2 remplie : « ajoutée « Glace » », et rien d\'autre', r.json.data);
    r = await api('GET', '/difference?chemin=data%2FMap001.json&de=HEAD&a=travail');
    var ev = r.json.data && r.json.data.fiches[0];
    verifier(ev && ev.etiquette === 'Événement n° 1' && ev.nom === 'Mado' && ev.champs.some(function (c) { return c.champ === 'pages'; }), 'la carte : « Événement n° 1 « Mado » : pages »', r.json.data);
    r = await api('GET', '/difference?chemin=img%2Fpictures%2Fciel.png&de=HEAD&a=travail');
    verifier(r.json.binaire && r.json.tailleApres === 7 && !r.json.existeAvant, 'l\'image : pas de texte, sa taille, « nouveau »', r.json);

    titre('② Annuler un fichier');
    S.panneau.C._editeurOuvert = true;
    r = await api('POST', '/annuler', { chemin: 'data/Skills.json' });
    verifier(r.code === 409 && lire('data/Skills.json').indexOf('a.mat*3') >= 0, 'RPG Maker ouvert : refusé (409), le fichier ne bouge pas', r.json);
    S.panneau.C._editeurOuvert = false;
    r = await api('POST', '/annuler', { chemin: 'data/Map001.json' });
    verifier(r.code === 200 && lire('data/Map001.json') === carte('Bonjour.'), 'la carte redevient comme dans la dernière version', r.json);
    var copie = r.json && r.json.copie && fs.existsSync(r.json.copie) && fs.readFileSync(r.json.copie, 'utf8');
    verifier(copie === carte('Bonsoir.'), 'sa forme d\'avant est gardée en copie (Sauvegardes du Studio\\versions)', r.json);
    r = await api('POST', '/annuler', { chemin: 'img/pictures/ciel.png' });
    verifier(r.code === 200 && !fs.existsSync(P('img/pictures/ciel.png')) && copiesDe('ciel').length === 1, 'l\'image nouvelle : retirée du projet, mais gardée en copie', copiesDe('ciel'));
    r = await api('POST', '/annuler', { chemin: 'docs/notes.md' });
    verifier(r.code === 409, 'un fichier sans changement : rien à annuler (409)', r.json);

    titre('③ Enregistrer une version');
    r = await api('POST', '/enregistrer', { message: 'Le Feu plus fort, et la Glace' });
    var v2 = r.json && r.json.version;
    verifier(r.code === 200 && v2 && v2.message === 'Le Feu plus fort, et la Glace' && v2.fichiers.length === 1 && propre(), 'enregistrée : une version, un fichier, plus rien à enregistrer', r.json);
    verifier(v2 && v2.auteur === 'lussamakijosuee-spec' && g(PROJ, ['log', '-1', '--format=%ae']).trim() === '293176437+lussamakijosuee-spec@users.noreply.github.com', 'sans identité git sur ce PC : l\'adresse noreply de GitHub, jamais une vraie', g(PROJ, ['log', '-1', '--format=%an %ae']));
    r = await api('POST', '/enregistrer', { message: 'rien' });
    verifier(r.code === 409, 'rien n\'a changé : refusé (409)', r.json);
    r = await api('GET', '/historique');
    verifier(r.json.versions.length === 2 && r.json.versions[0].message === 'Le Feu plus fort, et la Glace' && !r.json.versions[0].envoyee && r.json.versions[1].envoyee, 'l\'historique : la nouvelle en tête, « pas encore sur GitHub »', r.json.versions);

    titre('④ GitHub : envoyer, récupérer');
    r = await api('POST', '/envoyer', {});
    verifier(r.code === 200 && g(NU, ['rev-parse', 'main']).trim() === tete() && r.json.etat.github.enAvance === 0, 'envoyée : GitHub a la version', r.json);
    g(AUTRE, ['pull', '-q']); ecrire('js/plugins/Exemple.js', 'var a = 1;\nvar b = 3;\n', AUTRE); g(AUTRE, ['add', '-A']); g(AUTRE, ID.concat(['commit', '-q', '-m', 'Claude : b vaut 3'])); g(AUTRE, ['push', '-q']);
    r = await api('GET', '');
    verifier(r.json.github.enRetard === 0, 'avant « Vérifier », ce PC ne le sait pas', r.json.github);
    r = await api('POST', '/verifier', {});
    verifier(r.json.verifie && r.json.github.enRetard === 1, '« Vérifier GitHub » : 1 version à récupérer', r.json.github);
    ecrire('docs/notes.md', 'Pas fini.\n');
    r = await api('POST', '/recuperer', {});
    verifier(r.code === 409 && lire('js/plugins/Exemple.js').indexOf('b = 2') >= 0, 'des changements pas enregistrés : récupérer refusé (409), rien ne bouge', r.json);
    await api('POST', '/annuler', { chemin: 'docs/notes.md' });
    r = await api('POST', '/recuperer', {});
    verifier(r.code === 200 && r.json.recupere === 1 && lire('js/plugins/Exemple.js').indexOf('b = 3') >= 0 && !r.json.fusion, 'récupérée : le plugin du second PC est là', r.json);
    // les deux côtés avancent
    ecrire('js/plugins/Exemple.js', 'var a = 1;\nvar b = 3;\nvar c = 4;\n', AUTRE); g(AUTRE, ['add', '-A']); g(AUTRE, ID.concat(['commit', '-q', '-m', 'Claude : c'])); g(AUTRE, ['push', '-q']);
    ecrire('docs/notes.md', 'Première ligne.\nDeuxième.\n'); await api('POST', '/enregistrer', { message: 'Mes notes' });
    await api('POST', '/verifier', {});
    r = await api('POST', '/envoyer', {});
    verifier(r.code === 409 && /Récupérer/.test(r.json.erreur), 'les deux ont avancé : envoyer refusé, « Récupérer d\'abord »', r.json);
    r = await api('POST', '/recuperer', {});
    verifier(r.code === 200 && r.json.fusion && lire('js/plugins/Exemple.js').indexOf('c = 4') >= 0 && lire('docs/notes.md').indexOf('Deuxième') >= 0, 'récupérer les mêle : les deux changements sont là', r.json);
    r = await api('POST', '/envoyer', {});
    verifier(r.code === 200 && g(NU, ['rev-parse', 'main']).trim() === tete(), 'puis l\'envoi passe', r.json);
    // un conflit : les deux changent la même ligne
    g(AUTRE, ['pull', '-q']); ecrire('docs/notes.md', 'Première ligne, chez Claude.\nDeuxième.\n', AUTRE); g(AUTRE, ['add', '-A']); g(AUTRE, ID.concat(['commit', '-q', '-m', 'Claude : notes'])); g(AUTRE, ['push', '-q']);
    ecrire('docs/notes.md', 'Première ligne, chez JOKO.\nDeuxième.\n'); await api('POST', '/enregistrer', { message: 'Mes notes 2' });
    var avantConflit = tete();
    r = await api('POST', '/recuperer', {});
    verifier(r.code === 409 && /mêmes endroits/.test(r.json.erreur) && /notes\.md/.test(r.json.erreur), 'un conflit : refusé, il dit lequel (« Document : notes.md »)', r.json);
    verifier(tete() === avantConflit && propre() && !fs.existsSync(P('.git', 'MERGE_HEAD')) && lire('docs/notes.md').indexOf('chez JOKO') >= 0, 'et rien n\'a changé : ni version, ni fichier, ni fusion en suspens', g(PROJ, ['status', '--porcelain']));
    g(AUTRE, ['reset', '-q', '--hard', 'HEAD~1']); g(AUTRE, ['push', '-q', '-f']); await api('POST', '/verifier', {}); await api('POST', '/envoyer', {});

    titre('⑤ Défaire une version');
    var h = (await api('GET', '/historique')).json.versions;
    var vFeu = h.filter(function (v) { return v.message === 'Le Feu plus fort, et la Glace'; })[0];
    r = await api('GET', '/version?sha=' + vFeu.sha);
    verifier(r.json.fichiers.length === 1 && r.json.fichiers[0].libelle === 'Base de données : les Compétences' && r.json.parent, 'ce que la version a changé, et son parent', r.json);
    r = await api('GET', '/difference?chemin=data%2FSkills.json&de=' + r.json.parent + '&a=' + vFeu.sha);
    verifier(r.json.data && r.json.data.fiches.length === 2, 'ce qu\'elle a changé dans la base : 2 fiches', r.json.data);
    ecrire('docs/notes.md', 'en cours\n');
    r = await api('POST', '/defaire', { sha: vFeu.sha });
    verifier(r.code === 409 && lire('data/Skills.json').indexOf('a.mat*3') >= 0, 'des changements pas enregistrés : défaire refusé', r.json);
    await api('POST', '/annuler', { chemin: 'docs/notes.md' });
    var n0 = (await api('GET', '/historique?n=100')).json.versions.length;
    r = await api('POST', '/defaire', { sha: vFeu.sha });
    verifier(r.code === 200 && lire('data/Skills.json') === competences('a.mat*2', 5) && r.json.version.message === 'Défaire la version ' + vFeu.court + ' « Le Feu plus fort, et la Glace »', 'défaite : une version de plus, « Défaire la version … », la base comme avant', r.json && r.json.version);
    verifier((await api('GET', '/historique?n=100')).json.versions.length === n0 + 1, 'l\'historique garde la version défaite');
    // un conflit : défaire « Mes notes » alors que « Mes notes 2 » a changé la même ligne
    var vNotes = h.filter(function (v) { return v.message === 'Mes notes'; })[0], avantD = tete();
    r = await api('POST', '/defaire', { sha: vNotes.sha });
    verifier(r.code === 409 && tete() === avantD && propre(), 'un conflit : refusé, rien n\'a changé', r.json);

    titre('⑥ Remettre un fichier comme dans une version');
    r = await api('POST', '/remettre', { chemin: 'data/Skills.json', sha: vFeu.sha });
    verifier(r.code === 200 && lire('data/Skills.json') === competences('a.mat*3', 8, 'Glace') && r.json.etat.changements.length === 1 && tete() === avantD, 'remis : le fichier de cette version, à enregistrer (pas de version faite)', r.json && r.json.etat.changements);
    await api('POST', '/annuler', { chemin: 'data/Skills.json' });
    r = await api('POST', '/remettre', { chemin: 'img/pictures/rien.png', sha: DEPART });
    verifier(r.code === 409 && /n'existait pas/.test(r.json.erreur), 'un fichier qui n\'existait pas : refusé', r.json);

    titre('⑦ Revenir à une version');
    ecrire('img/pictures/tard.png', 'x'); await api('POST', '/enregistrer', { message: 'Une image de plus' });
    n0 = (await api('GET', '/historique?n=100')).json.versions.length;
    var avantR = tete();
    r = await api('POST', '/revenir', { sha: DEPART });
    verifier(r.code === 200 && lire('data/Skills.json') === competences('a.mat*2', 5) && lire('js/plugins/Exemple.js') === 'var a = 1;\nvar b = 2;\n' && lire('docs/notes.md') === 'Première ligne.\n', 'tout le projet comme au départ', r.json);
    verifier(!fs.existsSync(P('img/pictures/tard.png')) && copiesDe('tard').length === 1 && r.json.partis === 1, 'le fichier venu après : parti du projet, gardé en copie', r.json && r.json.partis);
    verifier((await api('GET', '/historique?n=100')).json.versions.length === n0 + 1 && /^Retour à la version/.test(r.json.version.message), 'une version de plus, « Retour à la version … » : l\'historique reste');
    r = await api('POST', '/revenir', { sha: avantR });
    verifier(r.code === 200 && fs.existsSync(P('img/pictures/tard.png')) && lire('docs/notes.md').indexOf('chez JOKO') >= 0, 'et on revient à ce qu\'on avait juste avant', r.json);

    titre('⑧ Les refus');
    r = await api('GET', '/difference?chemin=..%2F..%2Fsecret&de=HEAD&a=travail');
    verifier(r.code === 400, 'un chemin qui sort du projet : refusé', r.json);
    r = await api('POST', '/remettre', { chemin: '.git/config', sha: DEPART });
    verifier(r.code === 400, 'un fichier de git : refusé', r.json);
    r = await api('POST', '/defaire', { sha: 'HEAD; rm -rf /' });
    verifier(r.code === 400, 'une version qui n\'en est pas une : refusée', r.json);

    titre('⑨ La page');
    var chromium = require('playwright').chromium, nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: 1300, height: 900 } });
    var erreursPage = []; page.on('pageerror', function (e) { erreursPage.push(e.message); });
    page.on('dialog', function (d) { d.accept(); });
    ecrire('data/Skills.json', competences('a.mat*4', 5));
    await page.goto('http://127.0.0.1:' + port + '/versions');
    await page.waitForSelector('.fichier');
    var lignes = await page.$$eval('#changements .fichier .lib', function (l) { return l.map(function (x) { return x.textContent; }); });
    verifier(lignes.length === 1 && /les Compétences/.test(lignes[0]), 'les changements, en clair', lignes);
    await page.click('#changements .fichier');
    await page.waitForSelector('#detail .fiche');
    var fiche = await page.$eval('#detail .fiche', function (e) { return e.textContent; });
    verifier(/Compétence n° 1/.test(fiche) && /a\.mat\*2/.test(fiche) && /a\.mat\*4/.test(fiche), 'un clic : la fiche qui change, avant → après', fiche);
    await page.fill('#message', 'Le Feu, depuis la page');
    await page.click('#btnEnregistrer');
    await Copie.attendre(function () { return page.$$eval('#historique .version .msg', function (l) { return l.length && l[0].textContent; }).then(function (t) { return t === 'Le Feu, depuis la page'; }); }, 10000);
    verifier(propre() && g(PROJ, ['log', '-1', '--format=%s']).trim() === 'Le Feu, depuis la page', '« Enregistrer » : la version est faite, en tête de l\'historique');
    var pasEnvoyee = await page.$eval('#historique .version', function (e) { return /pas encore sur GitHub/.test(e.textContent); });
    verifier(pasEnvoyee, 'elle dit « pas encore sur GitHub »');
    await page.click('#historique .version');
    await page.waitForSelector('#detail .liste .fichier');
    await page.click('#detail .liste .fichier');
    await page.waitForSelector('#diffVersion .fiche');
    verifier(/a\.mat\*4/.test(await page.$eval('#diffVersion', function (e) { return e.textContent; })), 'la version choisie : ses fichiers, et ce qu\'elle a changé');
    // « ⤺ Remettre » le fichier de la version d'avant, puis « ↺ Annuler » depuis la page
    await page.evaluate(function () { [].slice.call(document.querySelectorAll('#historique .version')).filter(function (e) { return e.querySelector('.msg').textContent === 'Le Feu plus fort, et la Glace'; })[0].click(); });
    await page.waitForFunction(function () { var t = document.querySelector('#detail h2'); return t && t.textContent === 'Le Feu plus fort, et la Glace'; });
    await page.waitForSelector('#detail .liste .fichier');
    var avantPage = tete(), contenuAvant = lire('data/Skills.json');
    var remettre = await page.$('#detail .liste .fichier button');
    if (remettre) { await remettre.click(); await Copie.attendre(function () { return page.$$('#changements .fichier').then(function (l) { return l.length === 1; }); }, 10000).catch(function () {}); }
    verifier(remettre && tete() === avantPage && lire('data/Skills.json') === competences('a.mat*3', 8, 'Glace'), '« ⤺ » remet le fichier, sans faire de version', lire('data/Skills.json').slice(0, 80));
    await page.click('#changements .fichier button');
    await Copie.attendre(function () { return page.$$('#changements .fichier').then(function (l) { return l.length === 0; }); }, 10000).catch(function () {});
    verifier(lire('data/Skills.json') === contenuAvant && propre(), '« ↺ » l\'annule : le fichier comme dans la dernière version');
    var github = await page.$eval('#github', function (e) { return e.textContent; });
    var aEnvoyer = g(PROJ, ['rev-list', '--count', 'origin/main..HEAD']).trim();
    verifier(github.indexOf('⬆ ' + aEnvoyer + ' version(s) à envoyer') >= 0 && Number(aEnvoyer) > 0, 'le bandeau GitHub : « ⬆ ' + aEnvoyer + ' version(s) à envoyer » (ce que git compte)', github);
    verifier(!erreursPage.length, 'aucune erreur dans la page', erreursPage);
    await nav.close();

    titre('⑩ La contre-épreuve : le vrai dépôt');
    verifier(vraiGit(['rev-parse', 'HEAD']) === vraiAvant.tete && vraiGit(['status', '--porcelain']) === vraiAvant.etat, 'le vrai projet : même version, mêmes changements qu\'avant le banc');

    S.serveur.close();
    try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
    T.fin();
})().catch(function (e) { console.error(e); try { S.serveur.close(); } catch (x) { } try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { } process.exit(1); });
