// ════════════════════════════════════════════════════════════════════════════
//  LES LEÇONS DE « 📘 APPRENDRE » (2026-12-14) — pour le bac de JOKO
//  JOKO : « si on me posait des vraies questions, je pourrais quasi rien dire.
//  C'est ça que j'aimerais apprendre. »
//
//  Chaque extrait de code est LU dans le vrai fichier quand la leçon s'ouvre
//  (studio/apprendre.js) : { fichier, cherche, avant, lignes } — la première
//  ligne qui contient « cherche », « avant » lignes au-dessus, « lignes » en tout.
//  Si le passage n'existe plus, la leçon le dit (au lieu de montrer du faux).
//  Une question : { q, r } (la réponse modèle, à dire avec ses mots).
//  Un exercice peut se vérifier tout seul : { verifier: 'nom' } (apprendre.js).
// ════════════════════════════════════════════════════════════════════════════
'use strict';
module.exports = [
{
    id: 'serveur', titre: 'Le Studio est un serveur web', niveau: 1, duree: '20 min',
    idee: [
        'Quand tu ouvres http://localhost:8765/cartes, ton **navigateur** (le client) envoie une **requête** : « donne-moi /cartes ». Le **Studio** (le serveur, le programme Node.js lancé par STUDIO.bat — la fenêtre noire) la reçoit, regarde le **chemin** et renvoie une **réponse** : un **code** (200 = ça va, 404 = introuvable, 403 = interdit), un **type** (une page HTML, des données JSON, une image) et le **contenu**.',
        '**localhost** veut dire « cette machine-ci » ; **8765** est le **port**, la porte où le Studio attend. Un ordinateur a des milliers de ports : un programme en écoute un.',
        'Une page du Studio est faite de deux parties : le HTML (ce qui s\'affiche) et des **appels à l\'API** (`/api/…`) qui renvoient des données en **JSON** — le format texte des objets JavaScript — que la page affiche.'
    ],
    extraits: [
        { titre: 'Le serveur se met à l\'écoute', fichier: 'studio/serveur.js', cherche: 'serveur.listen(PORT', avant: 0, lignes: 4,
          note: '`listen(PORT, adresse)` : « j\'attends sur ce port ». `127.0.0.1` = seulement cette machine (c\'est pour ça que les autres ne pouvaient pas entrer).' },
        { titre: 'Une requête arrive', fichier: 'studio/serveur.js', cherche: 'function recevoir(req, res)', avant: 0, lignes: 5,
          note: '`req` (la requête : le chemin, la méthode GET ou POST, les en-têtes) et `res` (la réponse qu\'on va écrire).' },
        { titre: 'L\'aiguillage : un chemin, une réponse', fichier: 'studio/serveur.js', cherche: "if (chemin === '/') return servirFichier", avant: 0, lignes: 6,
          note: 'Une suite de « si ». Le `return` arrête la fonction : la réponse est partie. Si aucun « si » ne répond, le serveur finit par un 404.' },
        { titre: 'Répondre en JSON', fichier: 'studio/serveur.js', cherche: 'function envoyerJSON(res, code, objet)', avant: 0, lignes: 5,
          note: '`writeHead` écrit l\'en-tête (le code, le type), `end` envoie le contenu et ferme la réponse.' }
    ],
    retenir: [
        'Client = navigateur, serveur = le programme qui répond. Une page = une requête et sa réponse.',
        'Une réponse a un code (200, 404, 403…), un type et un contenu.',
        'GET demande, POST envoie quelque chose (un formulaire, un enregistrement).',
        'Le serveur ne relit son code qu\'au démarrage : après une modification, on le relance.'
    ],
    questions: [
        { q: 'Que se passe-t-il quand tu tapes l\'adresse du Studio dans ton navigateur ?', r: 'Le navigateur envoie une requête HTTP au serveur (le Studio, un programme Node.js) ; le serveur lit le chemin demandé, choisit quoi renvoyer (une page HTML ou des données JSON) et répond avec un code (200 si tout va bien) et le contenu, que le navigateur affiche.' },
        { q: 'C\'est quoi un port ?', r: 'Un numéro qui identifie un programme qui attend des connexions sur une machine. L\'adresse dit quelle machine, le port dit quel programme : le Studio écoute le port 8765.' },
        { q: 'Pourquoi le Studio n\'était accessible que depuis ton PC ?', r: 'Parce qu\'il écoutait sur 127.0.0.1, l\'adresse « locale » : seules les connexions venant de la machine elle-même arrivent. Pour l\'ouvrir aux autres, on passe par Tailscale, qui relaie les connexions jusqu\'à lui.' },
        { q: 'Différence entre une page HTML et une réponse JSON ?', r: 'Le HTML est fait pour être affiché (la structure de la page) ; le JSON est fait pour transporter des données (des objets, des listes, des nombres) que le code de la page lit et affiche comme il veut.' }
    ],
    exercice: { texte: 'Dans studio/serveur.js, juste après la ligne `if (chemin === \'/\') return servirFichier(…accueil.html…)`, ajoute deux routes : `/bonjour` répond le texte « Bonjour JOKO ! » (`res.writeHead(200, { \'Content-Type\': \'text/plain; charset=utf-8\' }); return res.end(\'…\');`), et `/api/heure` répond `{ heure: \'14:32\' }` avec `envoyerJSON` (l\'heure : `new Date().toLocaleTimeString(\'fr-FR\')`). Relance le Studio, puis clique « Vérifier ».', verifier: 'bonjour' }
},
{
    id: 'json', titre: 'Les données de RPG Maker : du JSON', niveau: 1, duree: '15 min',
    idee: [
        'Tout ce que tu règles dans la base de données de RPG Maker (F9) est enregistré dans `data/` : `Skills.json` (les compétences), `Enemies.json`, `Items.json`, une carte par fichier (`Map029.json`)…',
        'Chaque fichier est un **tableau** de **fiches** ; la fiche n° 1 est à la place 1 (la place 0 est vide : `null`). Une fiche est un **objet** : des noms de champs et leurs valeurs (`"name": "Attaque"`, `"mpCost": 0`).',
        'La **note** d\'une fiche peut contenir des **balises** (`<Boss>`, `<Rang: S>`) : RPG Maker ne les lit pas lui-même ; c\'est un **plugin** qui les lit (`meta`).'
    ],
    extraits: [
        { titre: 'Une compétence, telle qu\'elle est enregistrée', fichier: 'data/Skills.json', cherche: '{"id":1,', avant: 0, lignes: 1, couper: 600,
          note: 'Une seule ligne par fiche (c\'est la forme que RPG Maker écrit). `damage.formula` est la formule des dégâts : du JavaScript, `a` = celui qui frappe, `b` = la cible.' },
        { titre: 'Les balises : MV lit la note au chargement', fichier: 'js/rpg_managers.js', cherche: 'DataManager.extractMetadata = function', avant: 0, lignes: 16,
          note: 'Une expression régulière cherche `<Nom: valeur>` et `<Nom>` dans la note, et les range dans `meta` : `<Rang: S>` donne `meta.Rang = " S"` (avec l\'espace : d\'où les `trim()` dans les plugins).' }
    ],
    retenir: [
        'data/ = la base de données, en JSON : des tableaux de fiches.',
        'Dans le jeu, chaque fichier devient une variable : $dataSkills, $dataEnemies…',
        'Une balise dans une note ne fait rien seule : un plugin doit la lire (meta).',
        'Le Studio lit et écrit ces fichiers ; RPG Maker aussi : ne pas enregistrer dans les deux en même temps.'
    ],
    questions: [
        { q: 'Où sont stockées les compétences de ton jeu ?', r: 'Dans data/Skills.json, un fichier JSON : un tableau d\'objets, un par compétence, avec son nom, son coût, sa formule de dégâts, sa note… Le jeu le charge au démarrage dans la variable $dataSkills.' },
        { q: 'C\'est quoi une balise dans une note, et à quoi ça sert ?', r: 'Un texte comme <Boss> ou <Rang: S> écrit dans la note d\'une fiche. RPG Maker le range dans « meta » au chargement, et un plugin s\'en sert pour changer le comportement (par exemple un boss qui a des mécaniques spéciales). C\'est ce qui permet d\'ajouter des règles sans toucher au moteur.' },
        { q: 'Pourquoi une formule de dégâts est-elle du code ?', r: 'Parce que RPG Maker l\'évalue en JavaScript au moment du coup : a est l\'attaquant, b la cible. Ça permet n\'importe quel calcul (un rapport attaque / défense, un pourcentage des PV…).' }
    ]
},
{
    id: 'plugin', titre: 'Un plugin RPG Maker MV', niveau: 2, duree: '25 min',
    idee: [
        'Le jeu, c\'est le moteur de RPG Maker (`js/rpg_*.js`, en JavaScript) **plus des plugins** (`js/plugins/`). La liste des plugins allumés et leurs réglages est dans `js/plugins.js` (le gestionnaire de plugins écrit ce fichier).',
        'Un plugin commence par un commentaire spécial (`/*: … */`) que RPG Maker lit pour afficher sa description et ses **paramètres** (`@param`). Dans le code, `PluginManager.parameters(\'Nom\')` donne les valeurs choisies.',
        'Le cœur d\'un plugin, c\'est l\'**alias** (on dit aussi « monkey patch ») : on garde la fonction d\'origine du moteur dans une variable, on la remplace par la nôtre, et la nôtre **rappelle l\'ancienne** puis ajoute ce qu\'elle veut. Comme ça, plusieurs plugins peuvent modifier la même fonction, chacun à son tour.'
    ],
    extraits: [
        { titre: 'L\'en-tête lu par RPG Maker', fichier: 'js/plugins/CombatFluide.js', cherche: '/*:', avant: 0, lignes: 12, note: '`@plugindesc` : la description ; `@param` / `@text` / `@desc` / `@default` : un réglage du gestionnaire de plugins.' },
        { titre: 'Un alias : le rapport de combat se branche sur le début du combat', fichier: 'js/plugins/RapportDeCombat.js', cherche: 'var _setup = BattleManager.setup;', avant: 0, lignes: 6,
          note: '`_setup` garde la fonction d\'origine ; la nouvelle l\'appelle avec `.call(this, …)` (le même « this », les mêmes arguments), puis prépare ses chiffres.' },
        { titre: 'Les réglages lus', fichier: 'js/plugins/RapportDeCombat.js', cherche: "PluginManager.parameters('RapportDeCombat')", avant: 0, lignes: 4, note: 'Les valeurs arrivent toujours en **texte** : il faut les convertir (`Number(…)`, `=== \'true\'`).' }
    ],
    retenir: [
        'Moteur (rpg_*.js) + plugins (js/plugins/) + leur liste et réglages (js/plugins.js).',
        'L\'en-tête /*: … */ décrit le plugin et ses paramètres pour l\'éditeur.',
        'L\'alias : garder l\'ancienne fonction, la remplacer, la rappeler. L\'ordre des plugins compte.',
        'Les paramètres sont du texte : on les convertit.'
    ],
    questions: [
        { q: 'C\'est quoi un plugin dans RPG Maker MV ?', r: 'Un fichier JavaScript chargé après le moteur, qui modifie ou ajoute des comportements : il remplace certaines fonctions du moteur par les siennes (en gardant les anciennes), lit des balises dans les notes, ajoute des fenêtres ou des règles. Ses réglages sont modifiables dans le gestionnaire de plugins.' },
        { q: 'Explique le principe de l\'alias.', r: 'On garde la fonction originale dans une variable (var _setup = BattleManager.setup), on écrit une nouvelle fonction à sa place qui appelle d\'abord l\'ancienne (_setup.call(this, …)) puis fait autre chose. Ça étend le moteur sans réécrire son code, et plusieurs plugins peuvent s\'empiler sur la même fonction.' },
        { q: 'Pourquoi l\'ordre des plugins compte-t-il ?', r: 'Parce que chaque plugin enveloppe ce que les précédents ont déjà fait : le dernier chargé est l\'enveloppe extérieure. Si un plugin remplace une fonction sans rappeler l\'ancienne, il efface le travail de ceux d\'avant.' }
    ],
    exercice: { texte: 'Crée `js/plugins/MonPremierPlugin.js` : un en-tête `/*: @plugindesc Mon premier plugin */`, et un alias de `Game_Player.prototype.increaseSteps` qui rappelle l\'ancienne fonction puis écrit `console.log(\'un pas\')`. Clique « Vérifier » (il regarde le fichier, rien d\'autre).', verifier: 'plugin' }
},
{
    id: 'atelier', titre: 'L\'atelier de plugins : écrire sans rien casser', niveau: 2, duree: '20 min',
    idee: [
        'L\'atelier (🛠, dans le Studio) écrit et modifie les plugins. Avant d\'écrire quoi que ce soit, il **compile** le code : il demande à Node de le lire comme le jeu le lirait (`vm.Script`). Une faute de syntaxe (une parenthèse oubliée) est trouvée là, avec sa ligne, et le fichier n\'est jamais écrit cassé.',
        'Il **lit** le code pour y trouver les branchements (`Game_Action.prototype.apply = function …`) et regarde si l\'ancienne version est gardée (l\'alias). Il compare avec les autres plugins allumés : celui qui remplace une fonction **sans rappeler l\'ancienne** efface le travail de ceux d\'avant. C\'est de l\'**analyse statique** : on lit le code sans le lancer.',
        'Écrire sans risque, c\'est trois règles : refuser si le fichier a changé depuis qu\'on l\'a ouvert (on compare une **empreinte**, un résumé du contenu), garder une **copie** avant d\'écrire, et noter chaque écriture dans un **historique** qu\'on peut défaire.'
    ],
    extraits: [
        { titre: 'Compiler sans lancer', fichier: 'studio/atelier.js', cherche: 'function compiler(code, nom)', avant: 0, lignes: 8, note: '`new vm.Script(code)` lit le code comme le moteur JavaScript, sans l\'exécuter : une erreur de syntaxe est levée tout de suite, avec sa ligne dans la pile.' },
        { titre: 'L\'ancienne est-elle gardée ?', fichier: 'studio/atelier.js', cherche: "var garde = new RegExp('=\\\\s*' + esc", avant: 2, lignes: 3, note: 'Deux façons de garder l\'ancienne : la ranger dans une variable plus haut (`var _x = Cible;`), ou l\'appeler directement (`Cible.call(…)`).' },
        { titre: 'Le modèle écrit un alias', fichier: 'studio/atelier.js', cherche: "L.push('    var ' + ancienne + ' = ' + b.cible + ';');", avant: 1, lignes: 5, note: 'Le formulaire « ✚ Créer » écrit toujours la même forme : garder, remplacer, rappeler.' },
        { titre: 'Refuser si le fichier a changé', fichier: 'studio/atelier.js', cherche: 'if (attendu !== null && va !== attendu)', avant: 0, lignes: 1, note: '`va` est l\'empreinte (sha1) du fichier sur le disque, `attendu` celle qu\'avait la page en l\'ouvrant. Différentes : quelqu\'un d\'autre l\'a changé, on n\'écrase pas son travail.' }
    ],
    retenir: [
        'Compiler = lire le code sans l\'exécuter : les fautes de syntaxe sont trouvées avant le jeu.',
        'Analyse statique : lire le code pour y trouver des motifs (un remplacement sans alias).',
        'Écrire sans risque : empreinte (personne n\'a changé le fichier), copie avant, historique pour défaire.'
    ],
    questions: [
        { q: 'Comment l\'atelier sait-il qu\'un code ne marchera pas avant de lancer le jeu ?', r: 'Il le compile avec vm.Script de Node : le moteur JavaScript lit le texte et lève une erreur de syntaxe s\'il y en a une, avec la ligne. Il ne l\'exécute pas. Les erreurs qui n\'arrivent qu\'en jouant (une variable vide) ne se voient qu\'à l\'essai, d\'où le bouton « Essayer en jeu ».' },
        { q: 'Pourquoi comparer une empreinte avant d\'écrire ?', r: 'Pour ne pas écraser un changement fait ailleurs pendant qu\'on modifiait (RPG Maker, un autre éditeur, quelqu\'un d\'autre). La page garde l\'empreinte du fichier qu\'elle a ouvert ; si celle du disque est différente, le serveur refuse et demande de recharger.' },
        { q: 'Qu\'est-ce que l\'analyse statique ?', r: 'Examiner un programme en lisant son code, sans l\'exécuter : chercher des motifs connus pour poser problème (ici, une fonction du moteur remplacée sans rappeler l\'ancienne, du travail lourd à chaque image). C\'est un repérage, pas une preuve : chaque signe se relit.' }
    ]
},
{
    id: 'moteur', titre: 'Le moteur : scènes, objets, images', niveau: 2, duree: '25 min',
    idee: [
        'Le jeu tourne en **boucle** : environ 60 fois par seconde, le moteur **met à jour** la scène (la logique : bouger, compter, décider) puis la **dessine**. Une **scène** = un écran : le titre (`Scene_Title`), la carte (`Scene_Map`), le combat (`Scene_Battle`), le menu… `SceneManager` passe de l\'une à l\'autre.',
        'Trois familles de classes : `Game_…` (les **données** de la partie : la carte, l\'équipe, les interrupteurs — ce qu\'on sauvegarde), `Sprite_…` et `Window_…` (ce qui **s\'affiche**), `Scene_…` (qui réunit les deux pour un écran).',
        'Sauvegarder, c\'est transformer les objets `$game…` en texte (`makeSaveContents`, puis JSON) ; charger, c\'est l\'inverse. Le **changement en direct** du Studio utilise exactement ça pour relancer le jeu en gardant ta partie.'
    ],
    extraits: [
        { titre: 'La boucle', fichier: 'js/rpg_managers.js', cherche: 'SceneManager.updateMain = function', avant: 0, lignes: 18, note: 'Elle met à jour par **pas fixes** (1/60 s) et rattrape le retard si une image a pris du temps, puis dessine (`renderScene`).' },
        { titre: 'Ce qu\'une sauvegarde contient', fichier: 'js/rpg_managers.js', cherche: 'DataManager.makeSaveContents = function', avant: 0, lignes: 14, note: 'Les objets de la partie : le système, les interrupteurs, les variables, l\'équipe, la carte, le joueur…' },
        { titre: 'Le Studio s\'en sert : garder la partie pendant une relance', fichier: 'studio/pages/direct.js', cherche: 'var contenu = JsonEx.stringify(DataManager.makeSaveContents());', avant: 2, lignes: 4, note: 'La même chose qu\'une sauvegarde, gardée le temps de recharger la page.' }
    ],
    retenir: [
        'Une boucle de jeu : mettre à jour, puis dessiner, ~60 fois par seconde.',
        'Game_ = les données (sauvegardées), Sprite_/Window_ = l\'affichage, Scene_ = un écran.',
        'Sauvegarder = transformer les objets en texte (sérialiser).'
    ],
    questions: [
        { q: 'C\'est quoi une boucle de jeu ?', r: 'Le cœur de tout jeu : en continu, environ 60 fois par seconde, on met à jour l\'état du jeu (les entrées du joueur, les déplacements, la logique) puis on redessine l\'écran. MV met à jour par pas fixes pour que le jeu aille à la même vitesse sur tous les PC.' },
        { q: 'Pourquoi séparer les données (Game_) et l\'affichage (Sprite_, Window_) ?', r: 'Parce qu\'on ne sauvegarde que les données : l\'affichage se reconstruit à partir d\'elles. Ça permet aussi de changer l\'apparence sans toucher à la logique, et inversement.' },
        { q: 'Comment fonctionne une sauvegarde ?', r: 'Le jeu rassemble les objets de la partie (makeSaveContents), les transforme en texte JSON (sérialisation), le compresse et l\'écrit (un fichier, ou le stockage du navigateur). Charger fait l\'inverse : lire, décompresser, reconstruire les objets.' }
    ]
},
{
    id: 'portier', titre: 'Le portier : mots de passe, cookies, rôles', niveau: 3, duree: '30 min',
    idee: [
        'On ne garde **jamais** un mot de passe tel quel. On garde son **empreinte** (un « hachage ») : une fonction à sens unique transforme le mot de passe en une suite de caractères ; on ne peut pas revenir en arrière. Pour vérifier, on recalcule l\'empreinte de ce que la personne tape et on compare.',
        'Le **sel** : un nombre au hasard, différent pour chaque compte, mélangé au mot de passe avant le hachage. Deux personnes avec le même mot de passe n\'ont pas la même empreinte, et les listes d\'empreintes toutes faites ne servent à rien. **scrypt** est lent exprès : essayer des milliards de mots de passe devient impossible.',
        'Une fois connecté, le navigateur garde un **cookie** : un jeton au hasard, que le serveur reconnaît (une **session**). `HttpOnly` : le JavaScript de la page ne peut pas le lire ; `Secure` : seulement en HTTPS. Le serveur ne garde que l\'empreinte du jeton.',
        'Les **rôles** (chef, admin, visiteur, joueur) sont vérifiés **à un seul endroit**, à l\'entrée du serveur, avant tout outil : un seul endroit à relire pour être sûr.'
    ],
    extraits: [
        { titre: 'L\'empreinte d\'un mot de passe', fichier: 'studio/acces.js', cherche: 'function empreinte(mdp, sel)', avant: 0, lignes: 9 },
        { titre: '« Ce PC », ou quelqu\'un d\'ailleurs ?', fichier: 'studio/acces.js', cherche: 'function estCePC(req)', avant: 0, lignes: 10, note: 'Tailscale relaie depuis la même machine : on regarde aussi l\'adresse tapée et les en-têtes de relais, pour ne jamais confondre un visiteur d\'internet avec toi.' },
        { titre: 'Le portier : une seule fonction décide', fichier: 'studio/acces.js', cherche: 'function autoriser(req, chemin, q)', avant: 0, lignes: 14 },
        { titre: 'Le cookie', fichier: 'studio/acces.js', cherche: 'function cookie(req, jeton, duree)', avant: 0, lignes: 5 }
    ],
    retenir: [
        'Hacher (sens unique) n\'est pas chiffrer (réversible avec une clé).',
        'Un sel par compte, une fonction lente (scrypt).',
        'Session = un jeton au hasard dans un cookie HttpOnly ; le serveur n\'en garde que l\'empreinte.',
        'Les droits se vérifient côté serveur, à un seul endroit — jamais seulement dans la page.'
    ],
    questions: [
        { q: 'Comment stockes-tu les mots de passe ?', r: 'Je ne les stocke pas : je stocke une empreinte calculée par scrypt, avec un sel aléatoire propre à chaque compte. À la connexion, je recalcule l\'empreinte du mot de passe tapé avec le même sel et je compare (avec une comparaison à temps constant).' },
        { q: 'Pourquoi un sel ?', r: 'Pour que deux comptes avec le même mot de passe aient des empreintes différentes, et que des tables d\'empreintes précalculées ne servent à rien : l\'attaquant devrait tout recalculer pour chaque compte.' },
        { q: 'Pourquoi vérifier les droits sur le serveur et pas seulement cacher les boutons ?', r: 'Parce que la page est chez l\'utilisateur : il peut l\'ignorer et envoyer des requêtes directement. Seul le serveur est sous mon contrôle ; c\'est lui qui doit refuser (403) ce que le rôle n\'a pas le droit de faire.' },
        { q: 'Comment empêches-tu quelqu\'un d\'essayer tous les mots de passe ?', r: 'Après 5 essais faux pour un nom depuis une adresse, il doit attendre une minute ; et scrypt rend chaque essai lent.' }
    ]
},
{
    id: 'temps-reel', titre: 'Le temps réel : quand le serveur prévient', niveau: 3, duree: '20 min',
    idee: [
        'Normalement, c\'est le client qui demande et le serveur qui répond. Mais parfois le serveur doit **prévenir** : « un fichier a changé ». On garde alors une connexion **ouverte**, et le serveur écrit dedans quand il a quelque chose à dire : ce sont les **Server-Sent Events** (le navigateur les écoute avec `EventSource`).',
        'Le changement en direct du Studio : le serveur **surveille** `data/` (`fs.watch`), attend que les écritures se calment (RPG Maker réécrit tout d\'un coup), puis envoie un message à chaque jeu ouvert, qui se relance en gardant la partie.'
    ],
    extraits: [
        { titre: 'Surveiller les fichiers', fichier: 'studio/direct.js', cherche: 'var w = fs.watch(dossier', avant: 0, lignes: 8 },
        { titre: 'Attendre que ça se calme', fichier: 'studio/direct.js', cherche: 'function noter(rel)', avant: 0, lignes: 5, note: 'Chaque changement relance un minuteur de 0,6 s : un seul message pour cent fichiers écrits d\'un coup (on appelle ça un « debounce »).' },
        { titre: 'Le canal ouvert', fichier: 'studio/direct.js', cherche: "if (req.method === 'GET' && sous === '/flux')", avant: 0, lignes: 8, note: 'La réponse ne se termine jamais : le serveur y écrit « event: change » quand il le faut, et un battement toutes les 20 s pour que les relais ne la ferment pas.' }
    ],
    retenir: [
        'Requête / réponse : le client demande. Temps réel : une connexion qui reste ouverte.',
        'SSE (serveur → client, simple) ; WebSocket (dans les deux sens).',
        'Debounce : attendre que les événements se calment avant d\'agir.'
    ],
    questions: [
        { q: 'Comment le jeu sait-il qu\'une donnée a changé dans le Studio ?', r: 'Le serveur surveille les fichiers ; le jeu garde une connexion ouverte avec lui (Server-Sent Events). Quand un fichier change, le serveur envoie un message ; le jeu photographie la partie comme une sauvegarde, se recharge et la reprend.' },
        { q: 'Pourquoi attendre 0,6 seconde avant de prévenir ?', r: 'Parce que RPG Maker réécrit beaucoup de fichiers d\'un coup quand on enregistre : sans attendre, le jeu se relancerait des dizaines de fois. On regroupe tout en un seul message (debounce).' }
    ]
},
{
    id: 'tests', titre: 'Tester pour de vrai : les bancs', niveau: 2, duree: '15 min',
    idee: [
        'Un **banc** (dans `bancs/`) est un programme qui vérifie une chose automatiquement : il lance le vrai Studio ou le vrai jeu dans un navigateur piloté (**Playwright**), fait ce qu\'un joueur ferait, et contrôle le résultat. Il travaille sur une **copie** du projet, pour ne jamais abîmer le vrai.',
        'La **contre-épreuve** : un test qui passe ne prouve rien s\'il passerait aussi quand c\'est cassé. On vérifie donc aussi que le banc **attrape** l\'erreur quand on la plante exprès (par exemple : sans le plugin, le défaut revient).'
    ],
    extraits: [
        { titre: 'Une copie du projet pour les bancs', fichier: 'bancs/navigateur/_copie_du_projet.js', cherche: 'UNE COPIE DU PROJET', avant: 1, lignes: 14 },
        { titre: 'Un contrôle', fichier: 'bancs/navigateur/le_changement_en_direct.js', cherche: "verifier(apres.x === 20", avant: 0, lignes: 2 }
    ],
    retenir: [
        'Un test automatique rejoue un scénario et vérifie le résultat.',
        'Tester sur une copie, jamais sur le vrai projet.',
        'Contre-épreuve : le test doit échouer quand on casse exprès.'
    ],
    questions: [
        { q: 'Comment tu sais que ton code marche ?', r: 'Par des tests automatiques (les bancs) qui lancent le vrai jeu dans un navigateur piloté, rejouent une situation et vérifient le résultat — sur une copie du projet. Et par des contre-épreuves : je vérifie que le test échoue bien quand je casse la chose exprès.' },
        { q: 'C\'est quoi une contre-épreuve ?', r: 'Un essai où l\'on retire la correction (ou on plante le défaut) pour vérifier que le test le détecte. Sinon, un test qui passe toujours ne prouve rien.' }
    ]
},
{
    id: 'git', titre: 'Les versions : git et GitHub', niveau: 1, duree: '15 min',
    idee: [
        '**git** garde l\'historique du projet : chaque **version** (un « commit ») est une photo de tous les fichiers, avec un message (« Nouveau boss : la Gelée-Reine »). On peut voir ce qui a changé, et revenir en arrière.',
        '**GitHub** garde une copie du dépôt en ligne : « envoyer » (push) y met tes versions, « récupérer » (pull) prend celles d\'un autre PC. La branche `main` est la version principale du jeu.',
        'Le Studio le fait sans ligne de commande (🕓 Les versions) ; et à chaque envoi sur `main`, un robot de GitHub (une « action ») construit la version web et la met en ligne.'
    ],
    extraits: [
        { titre: 'Le Studio lance git, sans shell', fichier: 'studio/versions.js', cherche: 'function git(', avant: 0, lignes: 10, note: 'Le programme git est lancé avec une liste d\'arguments (`execFile`), jamais une ligne de commande tapée : impossible d\'y glisser une commande en plus.' }
    ],
    retenir: [
        'Un commit = une version, avec un message.',
        'push = envoyer sur GitHub, pull = récupérer.',
        'L\'historique ne s\'efface pas : revenir en arrière crée une version de plus.'
    ],
    questions: [
        { q: 'À quoi sert git dans ton projet ?', r: 'À garder chaque version du jeu : je peux voir ce qui a changé, revenir en arrière sans rien perdre, et synchroniser mes deux PC par GitHub. À chaque envoi, GitHub reconstruit aussi la version jouable en ligne.' },
        { q: 'Que se passe-t-il si deux personnes modifient le même fichier ?', r: 'git essaie de fusionner les deux ; si les mêmes lignes ont changé des deux côtés, c\'est un conflit, qu\'il faut régler à la main. Le Studio annule une fusion en conflit plutôt que de casser le projet.' }
    ]
},
{
    id: 'sequences', titre: 'Lire une séquence d\'action', niveau: 2, duree: '30 min',
    idee: [
        'Quand un héros lance une compétence, **Yanfly** (YEP_BattleEngineCore) ne fait pas tout d\'un coup : il suit une **liste d\'instructions**, une par ligne — s\'avancer, jouer l\'animation, attendre, frapper, revenir. Cette liste, c\'est la **séquence d\'action**, écrite dans la **note** de la compétence.',
        'Elle a cinq parties, jouées dans l\'ordre : `<setup action>` (la préparation), `<whole action>` (une fois, sur toutes les cibles), `<target action>` (une fois par cible), `<follow action>`, `<finish action>` (le retour). Une partie **pas écrite** garde celle **par défaut** de Yanfly.',
        'Chaque ligne se **découpe** de la même façon : ce qui est avant le dernier « `: ` » est la **commande** (`WAIT`, `MOTION ATTACK`), ce qui suit, coupé aux virgules, ses **arguments**. Lire du texte pour en tirer une structure, c\'est du **parsing** (de l\'analyse de texte) : le Studio le fait comme Yanfly, pour montrer les blocs.'
    ],
    extraits: [
        { titre: 'Comment Yanfly coupe une ligne', fichier: 'js/plugins/YEP_BattleEngineCore.js', cherche: 'DataManager.convertSequenceLine = function', avant: 0, lignes: 16, note: '`/[ ]*(.*):[ ](.*)/` : le `(.*)` du début prend le plus possible, donc c\'est le **dernier** « : » suivi d\'une espace qui coupe. Une ligne `eval: …({ name: "X", volume: 90 })` est coupée au mauvais endroit : Yanfly ne la joue pas (l\'atelier le dit).' },
        { titre: 'Le même découpage dans l\'atelier', fichier: 'studio/sequences.js', cherche: 'function lireLigne(brut)', avant: 0, lignes: 7 },
        { titre: 'Les mots en français (ton fichier)', fichier: 'studio/pages/sequences_mots.js', cherche: 'function traduire(commande, args)', avant: 0, lignes: 14 }
    ],
    retenir: [
        'Une séquence d\'action = une liste d\'instructions dans la note, lue ligne par ligne.',
        'Cinq parties : préparation, toute l\'action, chaque cible, après, fin. Une partie absente = celle par défaut.',
        '« commande: arguments » : le dernier « : » suivi d\'une espace coupe ; les virgules séparent.',
        'wait compte en images : 60 images = 1 seconde.'
    ],
    questions: [
        { q: 'C\'est quoi une séquence d\'action ?', r: 'La liste des étapes que le moteur de combat (le plugin de Yanfly) suit quand une compétence est lancée : bouger le combattant, jouer une animation, attendre, appliquer les dégâts, remettre la caméra. Elle est écrite en texte dans la note de la compétence, une instruction par ligne.' },
        { q: 'Comment le programme comprend-il une ligne comme « zoom: 150%, 30 » ?', r: 'Il la découpe avec une expression régulière : avant le « : » c\'est la commande (ZOOM), après, les arguments séparés par des virgules (150 %, 30 images). Puis il cherche la commande dans sa liste et l\'exécute avec ces arguments. C\'est de l\'analyse de texte, du parsing.' },
        { q: 'Pourquoi un coup peut-il partir deux fois ?', r: 'Parce qu\'une partie non écrite garde celle par défaut, qui contient aussi « action effect ». Si j\'écris la partie « toute l\'action » mais que Yanfly joue la compétence cible par cible, il joue aussi la partie « chaque cible » par défaut : deux fois l\'effet. L\'atelier le détecte en refaisant le même calcul que Yanfly.' }
    ],
    exercice: { texte: 'Ouvre `studio/pages/sequences_mots.js` : la fonction `traduire(commande, args)` change une ligne de Yanfly en phrase. Trois exemples sont faits (WAIT, SE, MOTION). Ajoute au moins : `ZOOM` (« Zoomer à 150 % en 30 images »), `TINT SCREEN`, `SHAKE SCREEN`, `ACTION EFFECT`, `CAMERA FOCUS`, `RESET CAMERA`. Recharge 🎬 L\'atelier des séquences : tes phrases apparaissent sur les blocs. Puis « Vérifier ».', verifier: 'mots' }
}
];
