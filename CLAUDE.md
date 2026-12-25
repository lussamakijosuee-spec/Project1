# Règles de travail sur ce projet

Projet RPG Maker MV, en français. L'univers, les personnages, les compétences et l'équilibrage
appartiennent à **JOKO**. Claude est là pour exécuter et vérifier, pas pour concevoir.

**Ce jeu est personnel.** JOKO, le 2026-09-25 : *« mon jeu n'est pas pour le grand public […] il est
totalement personnel et pour mes potes, je ne cherche pas à faire ça à une commerciale — retiens ça. »*
Les références aux mangas et animés sont donc bienvenues comme inspiration de gameplay ; on ne
calibre pas pour un public, on calibre pour que ce soit fun entre amis.

**Un jeu entre potes, ni compliqué ni sombre.** JOKO, le 2026-10-14 : *« non plus de lore
complètement en gros mon jeu sera plus un jeu pour pote entre potes si possible mais pas un truc
compliqué ou sombre complètement juste une explication du mana comme le premier on garde mais les
don et couverture on enlève »*. Le lore se réduit à **l'explication du mana** (`docs/CANON_LA_GENESE.md`
— les trois sources, le Premier — et `docs/SYSTEME_DE_MANA.md`). Les **Dons Spirituels** et la
**couverture** sont retirés. Le reste des documents de lore est une archive, plus une contrainte
(`docs/INDEX.md`, « Le statut du lore »).
**Sauf le Chapitre 1** (2026-11-08) : à « c'est sombre et compliqué », JOKO a répondu que c'est voulu, on garde.
Le Chapitre 1 de sa page Notion (https://app.notion.com/p/411d7120ef1e813db6ceee8f96cc5ea6), c'est **le premier
jeu** : *« je compte faire 3 jeux »*, un par Chapitre. Son « Underground » (*« je voulais faire un Undertale »*) :
des monstres conscients, seulement là. Ce qui est tranché avec le jeu est à la fin de « Le Chapitre 1 dans le jeu ».

**Parler** (`Parler.js` v1.0, 2026-11-08 ; JOKO : *« Oui, propose Parler »*, puis *« Par carte (A) »*). Seulement sur une
carte dont la note porte `<Chapitre 1>` — **aucune n'a la balise** : les cartes sont à JOKO, c'est lui qui la pose ; aucune
fiche d'ennemi n'est touchée. Le peuple se lit dans le **nom** de l'ennemi (un mot entier : « Orc », pas « Sorcier » ; réglage
`peuples`, tiré de la ligne « Pour leur parler » de chaque peuple) ou dans `<Peuple: clé>` ; jamais un boss, ni `<SansParler>` ;
les peuples que la Bible règle par une quête (morts, Rêveurs, Rancœurs, Statues, Arbres) n'ont pas Parler. « 💬 Parler » se met
sous l'Attaque, grisée tant qu'aucun ne **baisse sa garde** (brisé, ou sous `seuilGarde` 30 %, « 🕊 Il baisse sa garde ») ; six
approches (Plaisanter, Écouter, Offrir — son or —, Avouer, Impressionner — après un coup de 15 % ce tour ou le précédent —, Le
contraire), des **compétences créées en mémoire** au chargement (rien dans Skills.json). La bonne : « 💬 Il t'écoute · 1/2 »
(D 1, C 2, B 3, A 4, S 5) ; la mauvaise : « 😠 Il refuse », +10 % à ses coups, et l'indice de son peuple. Apaisé : il s'en va
(réputation de son peuple +1, son expérience, jamais son or, un cadeau de son butin une fois sur quatre) ; sous 10 %, il
s'enfuit sans rien. Le frapper garde baissée se sait, une fois : réputation −1, éthique −1 (`Parler.reputation`,
`Parler.ethique`, dans `$gameSystem` ; `variableEthique` pour une variable). Pas encore : se rallier (le Serment), Appeler par
son nom. Banc : `navigateur/parler.js` (34 contrôles : le vrai combat saisi par les fenêtres, puis les règles et leurs
contre-épreuves).

**Le rework des ennemis du Chapitre 1 et du dehors** (2026-11-08 ; JOKO : *« Fait pour le Chapitre 1 et le monde extérieur les
ennemis un rework de tout sauf dono, kevératus et reine écarlate »*, puis *« Fait tout les ennemis même créer des troupes aussi »*,
*« Oui, noms de la Bible »*, *« Sortis de la faille »*, le troll exclu aussi, et sur le plan en 5 étapes : *« Oui plus développer et
originale »*). **Étape 1** — `LesPeuples.js` : un trait par peuple de la page Notion « Le royaume des monstres » (l'humeur et la fusion
des Gelées, la couronne et le piège des Gobelins, la colère dite des Orques, la blague des Farfadets, la rancune des Trolls, le cri et la
Veille des Pleureuses, la peur des Loups-Frisson, le doute des Murmures, le « Non ! » des Petits Refus, la jalousie des Envies, les
spores des Rêveurs, les Rancœurs, les Statues, les Arbres, les Vouivres, les morts qui refusent), un nom propre à chacun (« Nacre
(Gelée) », jamais porté deux fois, libre après le Temps du Nom), les états d'âme neufs **279-282** (Effroi, Jalousie, Superbe, Doute ;
Emporté 169, Euphorie 167, Accablement 168 du jeu) ; Parler v1.1 : **Épargner** un humain, partout (il se rend, rend ce qu'il a volé,
l'éthique monte). **v1.1 / Parler v1.2** : les **braises** (« un habitant du Chapitre 1 qui meurt pour de bon […] ne laisse que sa
braise » : objet **113**) et les **boss de la Bible** à leur façon (« comment l'arrêter sans le tuer »), par balises : `<Parler
approches / besoin / objet / texte / fin / interrupteur>`, `<Volonte: n>` (Corvina : elle revient, la Brisure fissure sa volonté,
brisée elle s'en va), `<Tenue>` (Aymeric), `<Duel>` (Brennus), `<Chants>` + `<Loyal>` (Hurle-Doux), `<CentFois>` (Vaëlle, d'un combat
à l'autre), `<Pardon>` (Ruedan), `<GardeLesBraises>` (Dame Sanglot) ; objets de quête 114 « La braise de sa mère », 115 « Le nom du
village », 116 « Un nom pour lui ». **Étape 2** — les 546 fiches (sauf Dono, son Esprit, Donovano le Second, Kevératus, la Reine et son
avatar, le troll) portent `<Monde: chapitre1 | exterieur | chapitre2 | chapitre3 | inconnu>`, et `<Peuple:>` (et `<SansParler>` pour les
héros tombés) : 102 Chapitre 1, 102 dehors, 89 Chapitre 2, 72 Chapitre 3, **181 inconnu** (aucune phrase de la Bible pour les ranger :
dieux, anges, démons, gargouilles, Minotaure, Poulet Bizarre… — à JOKO) ; rangées par des agents (une règle tirée de la Bible, un
relecteur adverse par lot), puis relues : le **bestiaire du .docx** met au dehors les bêtes ordinaires (« loups, sangliers, serpents
venimeux », « araignées géantes, chauves-souris géantes, rats des galeries », « grands loups noirs, ours géants ») — les Insectes y sont ;
une famille, un monde. **23 noms de la Bible** : Slime → Gelée, Orc → Orque, Chauve-souris → Murmure, Mimic → Envie, Wyverne → Vouivre,
Zombie → Revenant, Squelette Guerrier → Os-Têtu Guerrier, Goule Affamée → Affamé, Harpie Stridente → Pleureuse Stridente, Golem de
Pierre → Statue de Pierre, Élémentaires → Rancœurs, Spectre / Âme Errante → Errant, Dragons → Orgueils, Fées → Farfadets… ; jamais un
nom propre, un boss, un humain, un nom en minuscules de JOKO. ⚠ La Chauve-souris est un Murmure (Notion) alors que le .docx met des
« chauves-souris géantes » au dehors : à JOKO. Bancs : `navigateur/les_peuples.js` (44), `navigateur/les_boss_de_la_bible.js` (24),
`parler` (34), `les_instincts` (27). Les bancs Node `10_troupes`, `18_recharges`, `24_ultimes_et_rendements`, `7_trois_sources`,
`8_visages_ennemis`, `9_doctrines` ont les mêmes échecs avant et après (pas de ce chantier). **Étape 3** — 39 fiches neuves
(**834-872**) : les peuples qui manquaient (Gobelins Rieur / Piégeur / Neuf-Fois-Chef, Orque des Clans, Chanteur de Guerre, Troll
Rancunier, Pleureuses, Loups-Frisson, Murmure Messager, Rêveurs, Rancœur, Arbre-Mémoire, Vouivre Vantarde, Os-Têtus, Revenant Sauvage,
Affamé de Souvenirs, Braises), les humains du Chapitre 1 (Aile Noire, Soldat de la Lisière, Braisier), le dehors d'après le bestiaire
(Égaré, Araignée Géante, Serpent Venimeux, Grand Loup Noir, Ours Géant) et les **9 boss de la Bible** (864-872 : Dame Sanglot, Maître
Ruedan, Aymeric Lent-Feu, Vaëlle la Cent-Fois, La Gelée-Reine, Hurle-Doux, Brennus, Corvina, Orgueil-sans-Nom ; `<Personnage>` : ils gardent
leur nom ; pas de `<Boss>`, pour que leur peuple et Parler jouent) — images d'`img/sv_enemies` (à JOKO), compétences d'ennemis du jeu,
statistiques médianes de leur rang, `<Scale Sprite:>` pour les grandes images. Un **nom propre** ne va qu'à une créature dont la fiche porte
le nom de son peuple (« Gelée », « Gobelin Rieur ») ; une fiche rangée (`<Monde:>`) sans `<Peuple:>` n'en a plus par son nom. **Étape 4** —
39 troupes (**833-871**) : « Ch1 · Les Larmiers / La Lisière / La Forêt des Rires / Les Rougeterres / Le Val des Envies / Les Cimes Hautaines /
Le Champ de la Reine / Le Lieu-Tu · … », les 9 « Ch1 · BOSS · … », et « Aurevel · Égarés / Bois / Fond du bois / Sortis de la faille ». **Aucune
n'est posée sur une carte** : à JOKO. **Étape 5** — `lequipe_a_chaque_niveau` a un mode `LISTE=833-871` (chaque troupe au niveau de son rang :
D 6, C 20, B 36, A 52, S 70 ; `NIVEAU_LISTE=n`) : l'équipe complète gagne tout ; les troupes ordinaires en 1 à 3 tours (comme les D et C du jeu,
que JOKO garde bas : le jeu commence avec un seul héros), les Ailes Noires 3, les morts du Lieu-Tu 4 ; les boss, PV réglés : Dame Sanglot 5
tours, la Gelée-Reine 5, Aymeric 6, Vaëlle 4, Hurle-Doux 7, Brennus 8 (2 victoires sur 3), Ruedan 2 et Corvina 3 — mais le simulateur
n'appelle pas la fin d'action : la rancune de Ruedan (4 relèves) et la volonté de Corvina (3) n'y jouent pas, en jeu ils durent bien plus ;
**Orgueil-sans-Nom**, « le boss optionnel le plus dur » : 0 sur 4 au niveau 70, 2 sur 4 au niveau 89 (11 tours). Bancs :
`navigateur/les_troupes_du_chapitre1.js` (7 : les fiches, les images, chaque troupe ouverte et un tour joué, les personnages gardent leur nom,
la contre-épreuve), `les_peuples` (44), `les_boss_de_la_bible` (24), `parler` (34).

**Depuis le 2026-10-24, le monde, c'est la Bible de JOKO** : `docs/Les-Trois-Sources-la-Bible.docx`
(« Version de référence », *« en cas de contradiction, c'est lui qui fait foi »*). Il a choisi *« Ton socle, mes
systèmes dedans »* : son monde reste, et ce qui est dans le jeu y est entré. Son monde, c'est un seul Livre,
Anésidora, les failles, les trois Chapitres, l'Académie Rubis et sept royaumes. Ce qui est entré, c'est le
triangle de sa Genèse (celui du jeu), les trois arts au combat et les pages des héros. Les dons et les
manifestations y reviennent comme lore. Ses règles de jeu ne s'appliquent pas toutes seules (§2) : le prix
de l'excès, les jauges des manifestations, « tuer ne fait pas monter de niveau » — je les propose, JOKO décide
(il a dit non pour l'instant) ; **une seule affinité** est entrée le 2026-10-24 (« Les affinités », plus bas).
Le lore se cite toujours (§1), désormais dans la Bible.

**Quand JOKO dit « fais », il veut que je fasse — pas que je devine.** *« je suis un peu trop vague
dans mes propos […] je veux que tu fasses, pas que tu devines. »* Ce qu'il écrit noir sur blanc
s'exécute ; ce qu'il ne précise pas (un chiffre, une durée) devient un **paramètre réglable**, avec
un défaut raisonnable annoncé — pas une question qui bloque. Et s'il demande d'être honnête sur
la puissance : *« soit honnête si c'est trop fort, nerf »* — je mesure, je le dis, je règle.

---

## 1. Le lore ne s'interprète pas. Il se cite.

Deux fois dans ce projet, j'ai inventé du lore en croyant le compléter :

- la « **Manifestation** » — une arme spirituelle donnée en plus de leur Objet ou de leur Avatar à
  trois héros sur quatre. La règle est : **un seul Don par personne**. Je l'avais lue, et j'ai
  quand même construit le contraire ;
- « **famille / familier** » compris comme une créature de compagnie, alors que le texte disait
  explicitement *« système de stand dans JoJo ou Rika dans JJK »*. C'est un **Avatar Spirituel**.

**La règle qui en découle :**

> Si une mécanique n'est **pas écrite noir sur blanc** par JOKO, elle ne s'implémente pas sans
> demander. Une lacune dans le lore n'est pas une invitation à la combler.

Avant d'écrire une ligne qui touche à l'univers, je dois pouvoir **citer la phrase de JOKO** qui la
justifie. Si je ne peux pas la citer, je pose la question — même si ça coupe l'élan, même si la
réponse me paraît évidente.

Depuis le 2026-10-14, l'univers lui-même est réduit : je n'**ajoute** pas de lore, et rien de
sombre ni de compliqué. Les trois Codex et leurs chapitres sont gardés ; ce qui reste à trancher
(la Parole et ses cristaux) est listé dans `docs/INDEX.md`. Les habitants ne parlent plus de Dons
(fiches `bancs/outils/habitants/`, réécrites le 2026-10-14).

Et quand une phrase est ambiguë (« il a 3 niveaux » : trois paliers ou trois états ?), **je ne
tranche pas tout seul**. Je demande, ou j'expose les deux lectures.

---

## 2. On ne touche que ce qui est demandé

Un mot bref (« corrige », « ajoute ») **ne donne pas mandat pour un chantier**. Sur un simple
« corrige », j'ai un jour injecté **244 compétences** dans les quatre classes montées à la main par
JOKO, déplacé des niveaux d'apprentissage et réécrit des coûts en mana. Il a fallu tout annuler.

**Avant toute modification en masse, je propose et j'attends.** Est une modification en masse :

- toucher à **plus de 10 entrées** de `data/*.json` en une fois ;
- modifier les **apprentissages**, les **niveaux**, les **coûts** ou les **formules** de compétences
  que JOKO a réglés lui-même ;
- ouvrir, fermer ou réattribuer un **type de compétence**, une **classe**, un **trait de classe** ;
- renommer quoi que ce soit qui apparaît **à l'écran**.

Le fait qu'un défaut soit réel et mesuré ne suffit pas : **je le signale, JOKO décide.**

---

## 3. On ne supprime rien

Consigne permanente de JOKO : *« corriger de tout, juste sup rien mais rajoute améliore »*.

Rien ne se supprime — ni une compétence, ni un équipement, ni un ennemi, ni une entrée
d'apprentissage, **même en double, même sans effet**. Ce qui est mauvais se **corrige** ou se
**contourne** ; ce qui est en trop se **laisse**.

Une pièce qui n'a plus sa place dans un système est **renommée et redécrite**, jamais retirée.

---

## 4. Ce qu'on ne touche jamais sans instruction explicite

| | |
|---|---|
| **Classe 5 « familié »** | seiryu, le personnage-Stand de JOKO. Sa classe (statistiques, apprentissages) ne se touche pas sans lui (le 2026-12-10, il l'a permis une fois : « Il grandit », plus bas). Son comportement est dans `SeiryuLeFamilier.js` (depuis le 2026-12-06, dans `Korrah.js`) : depuis le 2026-10-14, tombé sous un coup il disparaît 2 tours, et **sans lui Korrah perd l'Hiver** (types 6 et 21) — `bancs/navigateur/seiryu_et_lhiver.js`. |
| **Les ennemis** | JOKO a dit de les laisser hors des passes d'équilibrage joueur. |
| **Les sprites, les images et les sons** | je n'ajoute **jamais** d'asset externe de moi-même. Le 2026-10-04, JOKO a installé lui-même ~5 600 ressources d'internet (préfixe `Z_Net_`, dans `img/` et `audio/`) : elles sont à lui, et leurs licences sont dans `ressources_internet/INSTALLES.md` et `INSTALLES_SONS.md` — les CC-BY demandent l'auteur dans les crédits. |
| **Les formules « à caractère »** | pourcentage de PV max, aléatoire, dépendant d'une variable : c'est l'identité d'une compétence, pas son équilibre. |
| **Les cartes et les événements** | on n'y pose rien. Le level design appartient à JOKO. |

---

## 5. Le jeu d'abord, les rapports ensuite

Ce projet a plus de documentation que nécessaire. Un rapport ne remplace pas une correction, et
**personne ne joue à un fichier Markdown**.

- Un rapport se justifie quand il **restitue une mesure** que JOKO ne peut pas faire à la main.
- Sinon, la réponse tient dans le message de chat.
- Le message de commit dit ce qui change ; il n'a pas besoin d'un document jumeau.

---

## 6. Vérifier pour de vrai

Les bancs d'essai sont dans **`bancs/`** (voir `bancs/LISEZ-MOI.md`). Ils se lancent avec Node
depuis la racine : `node bancs/4_un_seul_don.js`.

Trois bugs sont passés à travers des tests écrits trop vite :

1. une passe de rééquilibrage **écrite en Python** ignorait en silence toute formule contenant
   `b.def` — `def` est un mot-clé Python. **Toutes** les compétences physiques avaient été sautées.
   → Les bancs sont en **JavaScript**, comme le moteur ;
2. `ChasseAuxPrimes` plantait à l'ouverture parce que le test tournait contre un
   `Window_Selectable` nu, sans les surcharges de `MOG_Scrollbar`, `MOG_CursorBorder` et
   `YEP_X_BattleSysCTB` qui appellent `select()` pendant l'initialisation ;
3. un contrôle cherchait la chaîne `b.mhp` dans le **texte** des formules et accusait à tort deux
   compétences qui s'en servent comme condition d'achèvement. → On mesure le **symptôme**, pas le
   motif, et on vérifie **dans les deux sens** : le contrôle doit attraper le vrai coupable *et*
   innocenter les faux.

> Un banc simule le moteur assez fidèlement pour attraper le bug, ou il ne sert à rien.

**Après toute modification de `data/`, les bancs doivent passer** avant de committer.

---

## 7. Repères techniques

**Équipement** (`etypeId`) — 1 Arme · 2 Bouclier · 3 Tête · 4 Corps · **5 Accessoire** ·
6 talisement · **7 Ame**

**Les Dons Spirituels sont retirés** — du jeu le 2026-09-24 (`DonsSpirituels`, `ObjetSpirituel`,
`TraitsAme` éteints, fichiers gardés), du lore le 2026-10-14. Les 16 pièces restent dans la base,
redécrites en équipement ordinaire. Gardé : **seiryu**, l'Avatar de Korrah (acteur 6, classe 5),
cinquième combattant.

| Héros | Sa branche | Ce qui la porte |
|---|---|---|
| Vesper | trois Styles, trois kits — **Lame** (arts d'armes selon l'arme tenue, État de Flow), **Sang** (le Pacte façon Arlecchino, Berserker), **Garde** (adaptation, Arme de Sang) — sa **Colère** (la Vanne de ludwing), et **son pouvoir** (le sang versé entre au Pacte, la riposte inscrit la Dette, « 🩸 Manier le sang » : Lame, Bouclier, Fouet, Rendre le Sang sur eux) | `Vesper.js` (réunit `LePacteDeSang`, `LesStylesDeVesper`) |
| Korrah | hiver *(type 6)* + avatar *(type 21)* — **seulement tant que seiryu est là** ; deux corps : l'Hiver **confie son froid à seiryu**, et **Change** prend la place d'un allié ; **sa tête** (v1.4) : la jauge de concentration vit en combat, elle tient à 1 PV une fois, « 🧠 Prévoir » un coup d'avance, le **bras de fer** avec Vesper | `Korrah.js` (réunit `SeiryuLeFamilier`, `AvatarDeKorrah`, `LeFroidConfie`, `LeMondeGele`) |
| ludwing | l'âme et l'ombre — Royaume Impérial ; le stratège : les âmes sont sa **monnaie** (Registre) | `PorteurDAmes.js`, `RoyaumeImperial.js`, `LeRegistre.js`, `LesJeuxDeLudwing.js` (le jeu d'ombres, le Pari) |
| Aël | le **livre** : chaque petite Parole écrit une page ; livre plein, son ultime est **lue** (tout de suite, sans son prix) ; le **Miracle** n'arrive que par l'histoire (interrupteur 27) ; chaque page a son **mot**, l'ultime lue les porte, pour eux ou pour elle (v3.0) | `LaBibliothequeDAel.js`, `CielDAel.js` |

**Les interactions** (`LesInteractions.js`, 2026-10-14) : une compétence lancée sur un allié le fait
réagir. JOKO a choisi *« A2, B1, 2, 3, 4 ET C1 »* : des compétences prévues pour ça, toutes les
réactions, et **c'est lui qui remplit le tableau** dans le gestionnaire de plugins. Je n'y écris pas
de répliques ni de réactions sans lui — ce sont ses personnages.

**Les voix de la Bible** (2026-10-30 ; JOKO : *« pnj si en gros inspire toi des oc et créé en avec le lore fournir de la bible dans le jeu mais reste logique »*, et ses PNJ parlent *« pas plugin mais événements »*) : 14 habitants par l'outil des habitants, lot `bancs/outils/habitants/les_voix_de_la_bible.js` — les 11 muets (les sept « cliant » au chapeau rose, Actor3 n° 5, sont les **sœurs Brémont** : Odile, Sidonie, Prune au magasin d'armures, Agathe, Rosalie, Capucine au magasin d'objets, Bérénice à l'auberge ; Léonie la messagère et Ysaline de l'Académie Rubis à l'auberge ; Anselme et Bastien, gardes de la Forêt) et 3 nouveaux venus (Mathurin le crieur, Ville 29 év. 53 ; Fanchon, recruteuse de la Veilleuse, Marché 30 év. 26 ; Gustave, Essayeur de la Confrérie, Village de Pêche 33 év. 43). Ce qu'ils disent vient de la Bible (l'Admission, la Chancellerie, les guildes, la Confrérie, les cristaux, Rubis, le Héros) ; pas de prix (le jeu compte en G) ; depuis le 2026-10-30, on sait où l'on est (« La situation », plus bas). L'outil : `--seulement <lot>` ne pose que ce lot (les autres pages, que JOKO a pu retoucher, ne sont pas réécrites) ; une fiche `muet: true` remplit une page vide ; une carte retirée se saute ; depuis le 2026-11-01 (« FGFG », où JOKO a repris des numéros pour d'autres PNJ), un événement qui n'est plus la même personne (le nom de sa ligne « ◆ FICHE » / « ◆ HABITANT », ou de l'événement pour une page vide) n'est pas réécrit, et une scène « 🏘 » qui nomme un absent n'est pas posée (une ligne d'un « si » qui le nomme tombe seule). **Voulu** (JOKO, 2026-11-09, sur la liste montrée : *« oui, c'est voulu […] Tout est voulu, là »*) : la carte 29 telle que « FGFG » l'a laissée (9 PNJ sans leurs conversations, les 4 nouveaux et les 4 recrues de l'Admission retirés, le crieur sans les anniversaires), EvenementsUtiles éteint (46 commandes NPC, FEU, FORGE, TEMPS, CHUTE sans réponse), l'événement commun 24 « jade parle » (sa boucle sans sortie, appelé nulle part) et les troupes 555, 831, 832 jamais lancées : on ne les remet pas, on ne les rallume pas. La liste est `bancs/outils/voulu.js` (le « 🏘 » de la ville ; les 9 PNJ en sont sortis le même jour, pour la refonte — plus bas) : les deux outils ne la réécrivent jamais, même avec `--ecrire` ; la règle d'identité est dans `bancs/outils/qui_est_la.js`, lue par l'outil et par les bancs. **Les bancs du village réadaptés** (JOKO, 2026-11-09 : *« Réadapte-le. Développe-le, améliore-le »*) : ils ne demandent qu'aux gens encore là ce que l'outil y a écrit, sautent en le disant un contrôle qui nomme un absent, et vérifient autrement ce qu'un absent portait (le jeu de Petit-Louis par sa fiche, `<Veillee>` et `<Admission>` posées en mémoire sur quelqu'un d'autre) ; `les_personnages` ⑭ relance les deux outils dans un dossier à part (`--sortie`) — ce qui est voulu ne bouge pas, et sans la liste il bougerait —, ⑮ ses pages à lui se parlent jusqu'au bout. Trouvé en le faisant : la scène « Fanchon recrute » du Marché visait le n° 26, devenu sa marque « kaze » (sans image), sa phrase pouvait flotter au-dessus d'une case vide ; `VieDuVillage` v2.3 : un événement sans image n'est jamais « là » pour une scène (`une_journee_entiere` ⑨ ; relancé, l'outil des scènes retirerait les scènes de Fanchon et de Barnabé du Marché et du Village de Pêche — pas fait, à JOKO). Banc : `une_journee_en_ville` (984 conversations, la Forêt comprise).

**La situation** (2026-10-30 ; JOKO : *« Sa se passe dans le royaume de Aurevel dans les campagnes avec une faille a côté, (c'est la zone grotte modifier que j'ai fait) utilise le lore pour la situation »*). La faille est dans la **Caverne de Pierre** (28, où le jeu commence) : de la grotte, le Marécage (49), la Forêt (31), puis la Ville Forestière (29), le Marché (30), le Village de Pêche (33), le plus loin. Ce qu'en disent les habitants vient de la Bible, rien de plus : Aurevel (*« terres agricoles fertiles »*, *« très patrouillée »*, *« il exploite tout ce qu'il peut, encadré par la loi »*, Lothaire après la famine de Thibaut, la capitale Haute-Taville, loin), la faille (*« elle peut s'ouvrir dans […] une grotte »*, *« ce qui se trouve derrière n'a rien à voir avec la taille de l'entrée »*), le permis de la Chancellerie, les points de retour, les deux règles de la Chute *« que chaque garde apprend par cœur »*, ce qu'on en rapporte, l'imprégnation de *« ceux qui vivent près d'une faille »*, les Égarés, la garde royale qui forme les élèves. **Ni le niveau, ni le rang de la faille, ni d'où vient le héros** : à JOKO. Les lignes sont dans `bancs/outils/habitants/situation/aurevel_et_la_faille.js` : elles **s'ajoutent** aux fiches (« Quoi de neuf ? »), 60 habitants ; Solange et Annick ne disent plus qu'il n'y a pas de faille (la faille est à l'autre bout de la région, *« ça dépend du vent »*). Scènes « 🏘 » : la porte nord compte ceux de la grotte, Mathurin crie l'avis de la Chancellerie, les gardes de la route et le vent, Edwin et le mana qui n'est pas d'ici. Banc : `les_personnages` ⑬ (la situation dans les pages, personne ne la nie, une phrase qui la nie, plantée exprès, est attrapée). **Précisée le 2026-11-09** (JOKO : *« on est dans un village […] pas très loin de la capitale […] un donjon du chapitre 1 qui ramène dans une zone humide avec des marécages […] il y aura forcément des gardes autour et […] d'autres aventuriers […] une zone pas encore découverte, donc inexplorée »*) : c'est **le village du donjon des eaux** de la Bible (le départ de la première expédition d'Edwin, Vesper, Ludwig et Aël, *« encadrée par la garde royale »*) ; la faille, de niveau 1, s'ouvre sur l'Étang-Miroir, dans **les Larmiers** (Notion : la région de la Tristesse) — ce que personne au village ne sait encore. Le rang de menace reste à JOKO. **La base pour écrire un PNJ** (jeux, lore, qui sait quoi selon l'âge et le lieu, gabarit, exemple, contradictions, questions) : `docs/PNJ_LA_BASE.md`. **La refonte des PNJ** (JOKO, 2026-11-09 : *« beaucoup plus humains et beaucoup plus sentimentaux […] une histoire derrière par rapport au lore »*, puis, sur l'analyse : *« Oui »* — la capitale à une demi-journée de chariot, un seul village —, *« tout ou le meilleur »* — les mécaniques —, *« oui la village puis le marché puis la pêche »* — lu : les 9 de la Ville aussi). **Faite : la Ville Forestière** (15 habitants, l'épicerie comprise), `bancs/outils/habitants/refonte/ville.js`, posée PAR-DESSUS les fiches (lot, OC, situation) : ce qui y est écrit remplace, le reste (scènes d'amitié, cadeaux, boutiques, quêtes) reste. Chacun : une histoire tirée d'un fait de la Bible à la mesure de son âge (la famine du roi Thibaut, la révolution, la Marche pour Béran, la Grande Chute pour Mathurin — réfugié d'Ostrevent —, la route royale de Lothaire pour Pépin, Rubis pour Colette), ce qu'il sait et ignore, sa voix, et ses mots à lui partout : plus aucune réplique partagée entre deux PNJ (« Relève du matin. Café froid… » chez tous les gardes, la météo commune de la ville) ; le « lord » d'avant la Bible, le frère disparu, « Il est mort » et les lignes sombres sortent de leurs pages. **`Habitants` v1.5** : le **fil** (« Discuter » donne la suite, une conversation neuve par jour, à l'amitié qu'il faut, +1 comme un cadeau aimé — `affiniteFil`), **la question** (geste `retiens` : il se souvient de ta réponse et en reparle un autre jour), **les ragots** (un autre la répète, une fois ; un cadeau adoré aussi), **les étapes du village** (variable **889**, que JOKO fait avancer : 0 la faille déclarée — le défaut —, 1 la garde royale s'installe, 2 les aventuriers arrivent, 3 la première expédition est entrée, 4 elle est revenue ; personne ne dit combien sont revenus), **les jours de tristesse** (la faille donne sur les Larmiers : un tirage par habitant et par jour, réglage `tristesse` par carte, 15 % en ville), **« il a du neuf »** (la bulle « … » au-dessus de qui, parmi ceux qu'on connaît, a une conversation neuve ou la nouvelle du jour — `signeNeuf`, `bulleNeuf`).  Le crieur reste sans les anniversaires. **La plage** (le Village de Pêche, carte 33 ; JOKO : *« maintenant à la plage […] une grosse analyse […] même pour les PNJ »*, puis, sur l'analyse `docs/LA_PLAGE.md` : *« Mer plutôt, oui , le ponton c'est juste un theaseur de dono et de lore il connaît des choses qu'il devrait pas connaît tu le vois que le soir-lui, bible, tout et développe ou détail au maximum »*). **Faite.** La **mer** (la Bible la met à l'est, chez Ilmarée, et lie Aurevel à Ilmarée par le commerce : on n'y nomme pas la côte) ; les « lac » de la plage, du bar, de l'auberge et de Ninon sont passés à la mer — sauf le rêve d'Élise (l'étang derrière la faille) et **deux phrases à JOKO** (la rumeur de Colin, la quête du couteau de Tobin : *« le lac chante »*), et l'encre « Lac du matin » de Pervenche. **Les PNJ** (`refonte/peche.js`, 10, le gabarit de la Ville) : **Erwan**, le Pêcheur de JOKO (33:31, l'image « jj », le visage « jkj » ; nom réglable), devient le père de Jonas et de Sora (leurs fiches le disaient) — sa page 2 vide avait sa condition décochée (l'interrupteur 105) et le cachait **depuis toujours** : cochée ; « Pêcher » et « Voir mes prises » gardés ; `accord` dans l'outil (une page de JOKO réécrite parce qu'il l'a dit, une fois) ; Jonas, Orin, Emma, Sora, Edwin, Régis (un caboteur à grain de la côte de l'est), Annick (« Tu as mangé ? » vient de la famine), Gustave, Solange — dates de la Bible vérifiées (la révolution il y a un peu plus de vingt ans). **`LaPlage.js` v1.0** (nouveau) : la **pêche en mer** (GALV_Fishing : poissons 4-13, objets 117-125 `<Poisson>` — sardine, maquereau, hareng, rouget, dorade, bar, sole, congre, le Patriarche à l'aube d'automne-hiver sous la pluie, `<Poisson: trophée>` ; les images vert / violet / rouge de JOKO ; « Pris : », « Longueur (cm) », « Poids (kg) » ; l'étang selon l'heure, la saison de MOG et le temps, réglage `etang`) ; **le Fil du Fond** n'est plus 3 à 6 par étang (le poisson vert de JOKO) mais une caisse une partie sur dix (`caisse`) ; **Annick achète** (`prixAnnick` 100 %) ; **le concours** que le tableau annonçait (`concours` 2/15, le mois dans la saison de MOG ; Régis pèse contre Roul et Tobin, 300 / 120 / 40) ; **ce que la mer ramène** (11 endroits « 🌊 » du sable, `<Trouvaille>`, 1 à 3 choses chaque matin, l'image `sparkles` de JOKO : coquillage 126, violet 127, verre poli 128, bois flotté 129) ; **les bouteilles** d'Élise (la Ville) et de Sora : 5 lettres par la rivière (130, 131) ; **la collection de Sora** (elle nomme tes coquillages) ; **le masqué du ponton** (év. 20, l'image « dono mmasque » de JOKO) : le jour personne, **le soir** (variable 200 ≥ 18) une chose neuve par soir, 15 en tout, la première est la sienne (*« tu la vois toi aussi ? »*) — ce qu'il ne devrait pas savoir, cité de la Bible (le niveau dit le Chapitre, la pluie derrière la grotte, le groupe A et le groupe B, la règle pour tous et *« même Donovano »*, les courtiers du Marché d'Ombre, la Communion, le Quartier Noyé, la question ouverte *« pourquoi […] sous la capitale ? »*, à chaque héros la sienne) et des secrets des fiches (le coquillage « Papa », Annick qui lit la nuit) ; il ne répond jamais d'où il vient. Variables 890-899 « ◆ Plage · … ». **Les quêtes des ✎** : les lucioles à Sora, *« Le chant de la mer »* à Orin (la rive « ✎ Rive ») ; la chaîne des échanges (la Femme du pêcheur) passe par le Village Montagnard retiré : laissée à JOKO. **Les scènes** (21 « 🏘 ») : Sora montre son coquillage à papa, Erwan regarde son fils de loin, le concours, la veille du départ (étape 2), Annick qui attend (3), le retour (4), Orin sous la pluie. **`VieDuVillage` v2.5** : `repas` (« 33: 29,30 » : à midi sur le sable, plus 7 sur 12 dans 7 × 5 cases du pré) et `<Pluie: reste>` (Orin). Outils : `bancs/outils/poser_la_plage.js` (objets, poissons, carte), `poser_les_scenes.js --cartes 33,46`. ⚠ `poser_les_quetes.js` ne tourne plus (la carte 51, retirée) — pas de ce chantier. Banc : `navigateur/la_plage.js` (15 contrôles, avec leurs contre-épreuves). Reste : le Marché. Banc : `navigateur/les_gens_du_village.js` (12 contrôles, la Ville et la plage : chacun complet, aucune réplique partagée, qui sait quoi, le fil, la question, le ragot, les étapes, la tristesse, la bulle, toutes les pages à chaque étape, et les contre-épreuves).

**La vie du village, comme Stardew Valley** (2026-10-30 ; JOKO : *« H1,h2,h3,h4,h5,h6,h7 fait tout en vrai […] avant tout ça lis déjà les personnages […] et les commentaires »*, puis *« il quitte pas la carte. Il marche »*, *« aller dans la porte, sortir dehors, aller vers leur maison quand c'est l'heure »*, *« les gardes aller au bar à une certaine heure. Et après sortir dehors quand c'est soir pour aller surveiller. Ou certains gardes qui vont juste surveiller dans toute la vie »*, *« ultra immersive comme dans Stardew Valley »*, *« je préfère largement que ce soit un événement que ce soit un plugin […] je parle des interactions »*, *« des événements extrêmement longs, c'est pas vraiment grave »*). **Ses commentaires font foi** : Hilde (29:28) tient l'épicerie le matin et Kaze (29:40, son mari) l'après-midi — l'épicerie (43:3) a deux pages, Hilde, et Kaze dès 13 h (variable 200, l'heure ; sa page 2 était vide, sous son commentaire « kaze ») ; Élise et Tomas sont leurs enfants ; « maison de hilde » est l'épicerie, « maison de Mado » la Maison 1, « maison du vétéran », « fernand maison », « gaston » (33:11), « caserne de soldat » (la Maison de Village du Marché, cartes 39-40). Colette, jeck, Emma Fieldensong (33:18, l'ancienne Maëlle), Edwin Bramble (33:22, l'ancien Yvon, fils d'Annick) et Sora sont réécrits d'après ses personnalités ; le poisson d'Yvon passe chez Annick. **L'outil des habitants garde ce que JOKO écrit** : l'en-tête d'une page posée (« ◆ HABITANT · … » et ses notes) reste ligne pour ligne, ses commentaires ajoutés aussi ; `--ecarts` montre ce qui a été retouché à la main, `--fiches 29:28,43:3` ne pose que ces fiches. **Le déplacement est un plugin** (on ne traverse pas une carte en événements) : `AlleesEtVenues.js` (nouveau) — `<Va: 18-21 46>`, `<Va: 5-13 33 7,38 bas peche>`, `<Va: 6-18 49 1/3 2j>`, `<Logis: 29 15,14>` (sa maison, même ailleurs : hors de son `<Horaire:>`), `<Logis: 45 3,10>` (une chambre de l'auberge) ; une porte sans intérieur est une maison ; deux séjours qui se suivent s'enchaînent (le bar puis la caserne) ; sur chaque carte traversée, une **copie** marche de l'entrée à la sortie (elle n'est jamais sauvegardée, elle parle avec les répliques et la mémoire de l'original) ; `<Est: 29:28>` sur une page : c'est déjà lui, pas de copie. `VieDuVillage` v2.0 : tout habitant « ◆ HABITANT » vit (pas les « ✎ », ni un déplacement « Personnalisé » de JOKO) ; dedans (41-46), le marchand bouge derrière son comptoir et revient quand on approche, les clients vont au comptoir et prennent l'air (`lieux`) ; il se tourne vers toi, s'écarte quand tu le pousses, « ! » sur qui a une quête, on court sous la pluie ; `<Ronde: x,y ; …>` ; le dimanche est enfin le jour de repos (v1 comparait `day_week()` à 0, jamais vrai). Les gardes : portes de jour (Brunehaut, Rolf) → bar 18-21 → caserne ; de nuit (Oswin, Konrad) → caserne → bar 13-17 → porte ; Merle et Casimir patrouillent la ville puis boivent ; Mathis, Béran, Anselme et Bastien veillent toujours. **Les interactions sont des événements** : `bancs/outils/poser_les_scenes.js` (lots `bancs/outils/scenes/`) pose un événement « 🏘 La vie — … » par carte (processus parallèle, 74 scènes), en commandes ordinaires (déplacement, bulle, message GALV `<c:…>`, son) ; `VIE arreter/reprendre/tourner/bulle/dire` et `VieDuVillage.ensemble(…)` aident ; un « 🏘 » sans sa ligne « ◆ SCÈNES » est à JOKO et ne se réécrit plus. `Habitants` v1.3 : une quête finie, un boss battu se racontent une fois par habitant (`phrasesQuete`, `phrasesBoss`) ; l'**affinité** monte d'un par jour où l'on se parle et ouvre les confidences (moteur : `perso` sur l'affinité) ; « jours depuis » comptait les jours du mois ; l'**Admission** (7 premiers jours de chaque saison, la Bible) amène quatre recrues (Noé, Ilda, Aubin, Clémence, 29:55-58, `<Admission>`) ; la **Veillée du Retour** est un réglage (`veillee` 9/30, la Bible ne donne pas la date) : on veille sur la place jusqu'à 2 h. Sauvegarder ne garde aucune copie, et une partie chargée recense de nouveau ses PNJ (avant, VieDuVillage pilotait des copies relues de la sauvegarde : plus personne ne bougeait après un chargement). Banc : `navigateur/une_journee_entiere.js` (29 contrôles depuis le 2026-11-09).
**La marche** (`VieDuVillage` v2.1, `Habitants` v1.3, 2026-10-30 ; JOKO : *« le plus gros problème c'est la marche il font n'importe quoi presque »*). Mesuré : à 10 h en ville, **23 % des pas étaient des allers-retours** (la « flânerie » : arrivés, ils faisaient des pas au hasard ; Mathurin, qui ne quitte pas son réverbère, 13 pas en 40 s), la marche s'arrêtait entre deux cases (un pas toutes les six images), et bloqués ils faisaient un pas au hasard. Maintenant : arrivés, ils **ne bougent plus** (tournés comme JOKO les a posés, ou vers le milieu de la place ; de temps en temps ils tournent la tête) ; sur la place, **chacun sa case** (en couronne, espacées) ; le pas suit le pas ; **bloqués, ils attendent puis contournent** (un pas de côté, puis un détour, sans revenir sur leurs cinq dernières cases) ; le joueur dans une porte : ils **se faufilent** à côté de lui ; sous les yeux du joueur, personne ne **saute** jusqu'à sa place (plus de téléportation à l'écran) ; à l'arrivée sur une carte, chacun est **déjà où sa journée le met** ; un garde posé par JOKO dans un pilier de porte en sort d'un pas quand il doit partir, et reste sur sa case sinon. Le soir seulement, sur la place, il leur arrive de changer de case (`flanerie`, quelques cases). Mesure : **0 à 2 % d'allers-retours**, Mathurin 0 pas. Aucun `moveRandom` ne reste dans VieDuVillage ni Habitants. **La vitesse** (`VieDuVillage` v2.2, `Habitants` v1.4, 2026-10-31 ; JOKO : *« D'ailleurs pourquoi il sont rapide quand il marche ? »*) : les deux plugins forçaient **4** (le pas du joueur, 16 images par case) et 5 sous la pluie, par-dessus la vitesse de l'éditeur — JOKO avait mis Béran, Pépin, Mathurin et Clémence à 2 sans effet. Maintenant, c'est **la vitesse de sa page** (3 par défaut, deux fois plus lent que le joueur : 32 images par case ; Élise 6, Tomas 5, Tobias 6), un cran de plus sous l'averse (pas les gardes ni les marchands), et un marchand derrière son comptoir à 3 au moins (à 1, deux secondes par case pour revenir à sa place). La **fréquence** de l'éditeur n'est pas lue en marchant : dans MV, c'est la pause entre deux mouvements automatiques (à 3, une seconde à chaque case — la marche saccadée d'avant). Le 2026-10-31, une sauvegarde de l'éditeur resté ouvert sur une vieille carte 29 (« GY ») avait remis 14 pages à l'ancienne, ôté les 4 nouveaux et 9 scènes : remis, ses réglages gardés (vitesses, fréquences, places, l'image de Mathurin, les notes des recrues, le départ en Forêt). Banc : `navigateur/la_marche.js` (12 contrôles, avec les contre-épreuves : un PNJ qu'on fait piétiner exprès est attrapé ; un passant mis à 2 marche à 2). **Un objet ne vit pas** (`VieDuVillage` v2.4, 2026-11-09 ; JOKO : *« Il y a un gros problème avec la fiche d'affiche que j'ai mis à l'extérieur »*) : le tableau d'affichage du bar (« ◆ HABITANT », sans image : il ne marchait pas), sorti devant la ville avec l'image d'un panneau (29:10, `!$Bulletin01b_PixelScaled`, tourné à droite : la rangée aux affiches), vivait comme un villageois — il marchait jusqu'à la place à midi, rentrait le soir, tournait la tête vers le haut (une rangée vide de son image : il disparaissait), et quand on lui parlait, MV le tournait vers le joueur : sa face vide. Une image « ! » (la convention de MV pour les objets) ne vit plus, et un objet qui parle (« ◆ HABITANT », `<NPC:>`, `<Vie:>`) garde la direction de l'éditeur quand on le lance. `la_marche` ⑦ : à midi il est à sa case, tourné comme dans l'éditeur ; contre-épreuves : un habitant qui prend l'image du tableau ne vit plus, le tableau qui prend l'image d'une personne vit.
**Les personnages, comme des OC** (`Habitants` v1.4, 2026-10-30 ; JOKO : *« Développe les personnages vrai personalite mais dit se que tu va faire avant d'ailleurs personnages du lore mais nouveau inspiré du lore »*, puis, sur la proposition P1-P6 / N1-N8 : *« Comme des oc »* — lu : des personnages **inventés**, avec une vraie fiche, et le plan entier aux réglages annoncés). Les fiches sont dans `bancs/outils/habitants/oc/` (une entrée « carte:événement », « /2 » pour une page 2 ; une page `<Est: 29:28>` reçoit celle de 29:28), et l'outil les ajoute aux fiches des lots. **P1** la fiche OC (âge, allure, caractère, aime, déteste, rêve, secret, peur, manies, sa phrase, ses liens), écrite en tête de sa page (« ◆ FICHE · … », après « Généré par » : elle suit la fiche) ; **P2** ce qu'il dit selon où il est (`Habitants.ici` : travail, place, bar, repos, ailleurs — en visite —, nuit) ; **P3** ce qu'il dit des autres (dans « Discuter », une fois sur trois ; « à côté » quand l'autre est à 5 cases), et **les liens se répondent** (si A parle de B, B parle de A) ; **P4** le ton change aux paliers 3, 6, 10 (le « tu », puis `\P[1]`), et trois **scènes d'amitié** : au palier, il donne un rendez-vous (une carte, des heures où sa journée l'y met), et c'est là, quand on lui parle, que la scène se joue, une fois (des répliques, des bulles, un choix, +1) ; **P5** « Offrir… » (la commande « Sélection d'objet », pas un plugin) : adoré +2, aimé +1, autre 0, détesté rendu sans rien perdre, un cadeau par jour (`cadeauAdore`, `cadeauAime`, `cadeauNeutre`, `affiniteScene`, variable 888) ; **P6** un anniversaire (« mois/jour »), le cadeau ce jour-là compte double, et Mathurin l'annonce. Un menu de plus de six choix range les derniers dans « Autre chose… ». La mémoire suit `<Est:>` : Hilde à l'épicerie est Hilde (avant, Hilde et Kaze partageaient la mémoire de 43:3). **Le premier cercle** (P1-P6, 20) : Hilde, Kaze, Élise, Tomas, Colette, jeck, Emma, Edwin, Sora, Mado, Fernand, Béran, Margot, le vieux, Mireille, Colin, Lise, Gaudry, Annick, Roul (Gaston, repris par JOKO, n'est pas touché). **Les nouveaux** (N1-N8, lot `les_nouveaux.js`, 9 événements créés vides le 2026-10-30, une phrase de la Bible chacun, des gens ordinaires — elle trouve ses 95 personnages nommés « beaucoup trop ») : **Barthélemy** le conteur (46:52, bar 19-24, la place 14-18 ; un conte par soir, la Genèse : les trois sources, le triangle, le cercle et le livre, les quatre jours, les trois arts, la Veillée), **Petit-Louis** (29:59, petit-fils d'Hector et Maude ; son jeu de mains « Corps, Âme, Esprit » suit le triangle : le Corps bat l'Âme, l'Âme l'Esprit, l'Esprit le Corps), **Anouk** et **Timothée** (29:60, 30:28, la patrouille d'élèves de Rubis, la taxe des dégâts), **Évariste** l'alchimiste retraité (29:61, « Essence et Braise »), **Pervenche** les encres (30:29, les parchemins jumeaux), **Ninon** coursière de la Bourse (30:30, de carte en carte), **Solange** (33:45, « c'est pas moi, c'est la faille » : trois humeurs selon le jour), **Zéphyrin** le marchand de la Veillée (29:62, `<Veillee>` : là seulement cette nuit-là). **Les autres** (P1-P3, 71, `oc/les_autres_*.js`) : fiche, lieux, avis, et deux confidences pour les 16 qui n'en avaient pas ; pas touchés : l'aubergiste de JOKO, les gardes du manoir, la foule des soirs de fête. Scènes « 🏘 » ajoutées : le conte du soir, le conteur et le barde, Corps-Âme-Esprit, Anouk, Évariste, la caisse de Timothée, Pervenche et Ninon, Solange et Edwin. Le nom d'un habitant (pour « à côté ») se lit sur la ligne « ◆ FICHE · Nom », puis sur « ◆ HABITANT · Nom » : JOKO a réécrit certains en-têtes (« Hugo » pour jeck, « Yvon » pour Edwin, « Emma Fieldensong est une… », « hilde »), on ne touche pas à son texte. Un rendez-vous se place là où **sa journée** le met (mesuré : à 21 h Hilde et Annick sont rentrées, à midi Ninon livre au Village de Pêche, un soir sur trois Colette y est) ; Colin n'a sa fiche que sur sa page 2 (auto-interrupteur A), donc ses scènes attendent qu'elle s'allume. Banc : `navigateur/les_personnages.js` (23 contrôles depuis le 2026-11-09 : les fiches posées, les liens qui se répondent et un lien coupé exprès attrapé, la promesse sans rappel dans la même phrase, puis la scène, une seule fois, la même Hilde, les cadeaux, l'anniversaire, le crieur, le triangle à l'endroit et une phrase à l'envers attrapée, la Veillée, toutes les pages jusqu'au bout, et chaque rendez-vous tenable — la personne est là, visible, à l'heure dite).

**Le choix du héros** (`DebutMarques.js` v1.1, 2026-10-17) : il s'ouvre **dès la nouvelle partie**
(JOKO), les trois autres reviennent par les rencontres « Rencontre — héros N » (événements communs
201-204), et le texte de présentation est **à JOKO** (il le réécrit). Sous Playwright
(`navigator.webdriver`), il ne s'ouvre pas tout seul : les bancs partent de l'équipe complète ; un
banc qui veut le tester pose `$gameSystem._debutAFaire = true`.

**Le Studio** (`studio/`, lancé par `STUDIO.bat`, 2026-10-17) : les outils de JOKO dans le
navigateur, servis par `studio/serveur.js` (Node, sans dépendance) sur http://localhost:8765.
**Cinématiques** : une scène = un événement commun **601-699** nommé « 🎬 nom » (séparateur 600),
sa source dans `studio/scenes/<id>.json` ; aperçu dans le vrai jeu (iframe, sans rien écrire) ;
écriture refusée tant que `RPGMV.exe` tourne, copie de `CommonEvents.json` avant chaque écriture
(Documents\RPG Maker\Sauvegardes du Studio). **Ressources** : `img/` + `audio/` du jeu et
Documents\RPG Maker, « jamais cité » par le nom, copie dans le jeu sans jamais écraser. Les scènes
de `studio/scenes/` sont à JOKO : je n'en écris pas sans lui. **Planche d'expressions**
(`/planche`, 2026-10-19) : jusqu'à 8 visages 144×144 du générateur, assemblés dans le navigateur
en une planche MV 576×288 (une autre taille est refusée, jamais redimensionnée), écrite dans
`img/faces` sous le nom choisi — jamais par-dessus un fichier (un autre nom est proposé), jamais
tant que `RPGMV.exe` tourne (`STUDIO_EDITEUR` change le programme cherché, pour les bancs). Banc :
`navigateur/la_planche_dexpressions.js`.

**Le panneau des plugins** (Studio → 🧩 Plugins, `/plugins` ; `studio/panneau.js`, `studio/pages/plugins.html`, 2026-12-10 ; JOKO : *« un panneau pour
[les] plugins qui se met à jour à chaque plugin ajouté et permet de gérer, organiser, modifier les plugins et paramètres des perso, boss ou jeu […] pour
que je sois beaucoup plus autonome et si je peux pas, te demander »*, puis il a tout pris : la liste et l'édition, par héros / boss / jeu, les balises
des boss, l'historique ; Mesurer, Vérifier, Essayer en jeu ; et pour me demander, *« les deux »*). **La liste** : `js/plugins.js` lu tel quel (relu et
réécrit, octet pour octet), rangé par ses sections « ▬▬▬ » ; allumer / éteindre, glisser pour l'ordre, ▲ ▼, une section neuve ; un fichier de `js/plugins`
qui n'est pas inscrit est dans « Nouveaux fichiers » (la page se relit quand on y revient : un plugin ajouté apparaît seul) et s'inscrit avec ses valeurs
par défaut. **Les réglages** : lus dans les annotations de chaque plugin (`@param`, `@text`, `@desc`, `@type` — nombre min/max, oui/non et ses deux mots,
liste, combo, une fiche de la base par son nom, interrupteur, variable, fichier, note, struct, tableau —, `@default`, `@parent` en groupes) ; ↺ revient au
défaut ; un réglage que le plugin ne décrit plus est montré à part. Avec chaque plugin : son aide, **ce que CLAUDE.md en dit** (les paragraphes qui le
nomment), **ses bancs** (par son nom de fichier et ses API ; un plugin qui porte le nom d'un héros, par son fichier seulement) avec « 🔎 Vérifier ». **Les
fiches** (`studio/fiches.json`, que « Fiche : … » range) : chaque héros, chaque boss (Kevératus, Ardélia, ordo, le Percepteur, Dono, les boss du
Chapitre 1, tous les boss), les parties du jeu — leurs réglages ensemble, CLAUDE.md, « Mesurer » déjà réglé ; « Le reste », par section. **Les balises des
boss** (`data/Enemies.json`) : chaque balise d'une note, sa valeur, ce qu'elle fait (un texte pour ~26, sinon les plugins allumés qui la lisent),
ajouter / retirer, la note entière. **Le brouillon** : rien n'est écrit avant « 💾 Enregistrer » (gardé dans le navigateur) ; « 🎮 Essayer en jeu » lance
le vrai jeu avec le brouillon (`/essai`, la carte de départ ou une troupe à un niveau) ; « 📊 Mesurer » (le simulateur, bridé, une tâche à la fois, un
mode troupe ou niveaux, avec ou sans le brouillon ; `studio/mesures/`, deux mesures côte à côte). **Écrire** : refusé tant que `RPGMV.exe` tourne, et si
le fichier a changé depuis qu'on l'a ouvert (la valeur d'avant est envoyée) ; une copie avant chaque écriture (Sauvegardes du Studio\plugins,
\ennemis) ; chaque enregistrement est un lot de `studio/historique.json`, que « ↶ Annuler » défait. **Me demander** (« 📝 Demander à Claude », sur un
plugin, un réglage, une fiche, un ennemi) : la demande est ajoutée à **`docs/DEMANDES.md`**, avec ce qu'il regardait, et un message prêt à copier.
**Au début de chaque session, je lis `docs/DEMANDES.md`** : une case `- [ ]` est à faire (les règles d'ici valent toujours : proposer d'abord ce qui
le demande) ; faite, je la coche `- [x]` et j'écris en dessous ce qui a été fait. Banc : `navigateur/le_panneau_des_plugins.js` (83 contrôles, sur une
copie du projet dans un dossier temporaire ; le vrai `plugins.js` et `Enemies.json` comparés octet pour octet à la fin).

**Les outils pour continuer seul** (Studio, 2026-12-10 ; JOKO : *« Fait en au moins plusieurs qui couvre tout pour la création d'un jeu indépendant pour que je puisse continuer le jeu sans toi si j'ai plus l'abonnement »*, puis il a tout
pris : le médecin du jeu, les erreurs du jeu, le manuel ; la base en tableaux, les modèles, les habitants ; les versions, publier). Un outil = un module `studio/<nom>.js` dans `OUTILS` de `serveur.js` (ses routes sous `/api/<nom>`), sa
page `studio/pages/<nom>.html` (servie à `/<nom>`, avec `commun.js` : `S.api`, `S.suivreTache`, `S.demander`, `S.pastilleEditeur`), une carte sur l'accueil ; ses tâches longues passent par `panneau.lancerTache` (une à la fois, bridée).
Les bancs des outils montent leur copie du projet avec `bancs/navigateur/_copie_du_projet.js` (le dossier `studio` toujours **réel**, jamais un lien : sinon le banc écrit dans le vrai). **🩺 Le médecin du jeu** (`/medecin`,
`studio/medecin.js`) : il relance la chasse statique (`23_chasse_aux_bugs.js`, qui écrit maintenant ses constats en JSON avec `CHASSE_JSON`, et lit `CHASSE_RACINE`) et y ajoute : un plugin allumé sans fichier, qui ne se compile pas, inscrit
deux fois, une compétence apprise dont le type n'est ouvert par rien (classe, acteur, arme, armure, état), un acteur sans classe. Chaque constat : sa sorte (Fichier manquant, Script cassé, Référence vers rien, Compétence invisible…), pourquoi
le jeu ne le fait pas, **où le corriger dans RPG Maker** (« Base de données (F9) → Compétences → n° 98 », « Carte 29 « … » → événement 12 → page 1, ligne 4 ») et comment ; bloquant / silencieux / ateliers ✎ ; « ✓ C'est voulu » le range à part
(`studio/medecin.json`) ; 📝 demander à Claude. **Les bancs rapides** (`studio/tous_les_bancs.js`, tous les `bancs/*.js` sauf `la_version_web`, lent) : un échec déjà connu (`studio/medecin_reference.json`, la photo du 2026-12-10 :
12 bancs ont des échecs d'avant) n'est pas « nouveau » ; un échec qui n'y est pas l'est. **La chasse dans le vrai jeu** (`navigateur/la_chasse_aux_bugs.js`, cartes / pages / combats, contre le jeu servi par le Studio). Trouvé en le faisant :
la formule de **« Relève-toi. » (98)** est `return ();` — elle ne se compile pas (à JOKO). Les ordres de seiryu (8, 219, 297, 298, type 1 jamais ouvert pour la classe 5) sont « voulu » : Korrah.js le joue. Un fichier `_…` de `bancs/` qui
exporte (`module.exports`) est une aide, pas un banc : le panneau ne le propose pas. Banc : `navigateur/le_medecin.js` (31 contrôles : la vraie base, cinq défauts plantés trouvés puis réparés, la contre-épreuve d'un type ouvert par une arme,
« C'est voulu », les bancs rapides — connu / nouveau —, la chasse, la page ; le vrai projet intact).
**🧯 Les erreurs du jeu** (`/erreurs`, `studio/erreurs.js`, et **`LeMouchard.js` v1.3**). Le jeu note ses plantages : le message, où (carte, combat), l'événement qui tournait
(« carte 29 « Ville » · év. 12 « Mado » · page 1 · ligne 4 · Script (355) », un événement commun, une page de troupe — l'interpréteur en cours est retenu à chaque commande), l'action du combat
et la pile (« ↳ Fonction (js/plugins/X.js:12:5) ») — dans `mouchard.txt` sur PC, dans le navigateur partout ; **l'écran d'erreur ajoute le coupable** au message (« — LaSagesse.js, ligne 147 »,
ou l'événement pour un script) : une capture suffit. Le coupable = le haut de la pile, le moteur sauté (un plugin l'a appelé), LeMouchard sauté (il enveloppe), et du code sans fichier (un
script, une formule) n'accuse aucun plugin. **Les erreurs silencieuses** : Yanfly attrape les erreurs d'environ 70 endroits (`Yanfly.Util.displayError` : un script d'événement, une condition,
une variable par script, le code d'une note — `<Custom Passive Condition>`, Lunatic —, des formules) ; le jeu continue, la chose ne fait rien, la console seule le dit — comme la note de
Maladresse (24). Le mouchard les note (« SILENCIEUSE … · SCRIPT CALL ERROR », le code en « ⌨ »), une fois par session chacune. Le Studio lit `mouchard.txt` et la mémoire du navigateur (le jeu
joué par « 🎮 Jouer ici » est à la même adresse), ou une erreur collée, et explique : le message en français (les deux formes de Chrome), le code autour de la ligne, et ce qui la cause, **cherché
dans le projet** — la fonction ou le nom défini nulle part, seulement dans un plugin éteint ou pas inscrit, ou dans un plugin placé après celui qui l'appelle ; le fichier absent, présent, ou aux
majuscules différentes (et les noms proches) ; la formule ou le script de RPG Maker (`eval at …`) ; le plugin qui ne se compile pas ; la boucle sans fin et le plugin inscrit deux fois ; les pièges
déjà rencontrés (la bulle GALV sans événement, l'action vide, MOG_EventText, `clone`, une entrée de la base vide) ; pour une silencieuse, **où vit le code** (la note ou la formule d'une fiche, une
commande d'une carte, d'un événement commun, d'une troupe) — et où cliquer dans RPG Maker. Les mêmes erreurs de plusieurs sessions sont comptées ; les gels du mouchard expliqués ; « Vider »
garde une copie (Sauvegardes du Studio\mouchard). Le « 📝 Demander » de tous les outils envoie ce qu'il regardait (`details`, écrit en bloc de code dans `docs/DEMANDES.md`). Banc :
`navigateur/les_erreurs_du_jeu.js` (41 contrôles : le vrai jeu — un script qui rate, noté une seule fois, le jeu continue ; un vrai plantage, l'écran —, `mouchard.txt` relu, l'analyse et ses
contre-épreuves, la note de Maladresse retrouvée, vider, la page).
**📚 Le manuel** (`/manuel`, `studio/manuel.js`) : relu à chaque visite (le cache suit `plugins.js`, `js/plugins`, `data/`, CLAUDE.md), ~0,4 s. **Les balises** : chaque balise des notes (héros, classes,
compétences, objets, armes, armures, ennemis, états, tilesets, cartes ; « <Nom: valeur> », « <Nom> », les blocs « <Nom> … </Nom> ») — combien de fois, sur quelles fiches, les valeurs les plus écrites,
des exemples réels, **quel plugin allumé la lit** (chaque plugin est lu une fois : ses « <Nom », `meta.Nom`, `meta['Nom']` et chaînes citées), sinon « ⚠ lue par aucun plugin allumé » (mesuré le
2026-12-10 : environ 60 des 267 balises écrites — Danger, Famille, Camp, NomOrigine, Image d'arme, ButinBoss… : des mémos ou des restes), les lignes de l'aide du plugin (`@help`) qui la décrivent,
les phrases de CLAUDE.md qui la citent, le texte du panneau des boss ; et les balises **disponibles** (décrites par un plugin allumé, écrites dans aucune note : ~300). **Les commandes de plugin**
des événements (cartes, événements communs, troupes : ~150 mots) et le plugin qui les teste (`command === 'X'`, `case 'X':`) ; « FUSION » (20, FusionMana éteint) et celles d'EvenementsUtiles
(voulu) n'ont aucun lecteur allumé. **Le guide** : CLAUDE.md article par article (un titre = une ligne qui commence par « **Titre** (… » ou « : »), le sommaire, la recherche surlignée. Banc :
`navigateur/le_manuel.js` (23 contrôles : les vraies balises, une balise et une commande plantées, lues par personne puis par un plugin allumé, puis éteint, une balise disponible, un mot seulement
cité qui n'est pas un lecteur, un article ajouté à CLAUDE.md, un faux titre, la page).
**🗃 La base en tableaux** (`/base`, `studio/base.js`, 2026-12-10). Compétences, objets, armes, armures, ennemis, états, héros, classes en tableaux : trier (un clic sur un titre),
filtrer, choisir ses colonnes ; les listes (type, élément, portée, restriction…) lues dans System.json ; le rang et l'instinct d'un ennemi lus dans sa note (en lecture). **Modifier** : double-clic sur
une case (la formule vérifiée avant d'entrer au brouillon), ou cocher des fiches et « Modifier la sélection » (= remplacer, × multiplier — arrondi à l'entier si les valeurs l'étaient —, + ajouter) ;
tout va dans un **brouillon** (jaune, gardé dans le navigateur ; une fiche changée ailleurs depuis devient rouge) ; « 💾 Enregistrer » écrit comme le panneau : refusé tant que `RPGMV.exe` tourne
ou si une valeur d'avant ne correspond plus (rien n'est écrit si un seul changement est faux), une formule qui ne se compile pas refusée, une copie avant (Sauvegardes du Studio\base), le fichier
réécrit dans la forme de RPG Maker (une fiche par ligne : seules les lignes changées bougent), un lot dans `studio/historique.json` que « ↶ Annuler » défait (ici ou dans le panneau : `panneau.annulateurs`,
où chaque outil inscrit comment défaire ses changements). **Le calculateur** (🧮) : qui frappe (un héros à un niveau, ou un ennemi), avec quoi, sur qui — calculé par **le vrai moteur**, dans une page
cachée du jeu (`Math.random` fixé : le minimum, la moyenne, le maximum, le critique ; la réussite, l'esquive, l'élément, les coups pour le mettre à terre, le coût), la même chose à chaque niveau, avec
ou sans le brouillon (posé sur les fiches du jeu le temps du calcul, puis remis). Ce qui ne joue qu'en combat (postures, auras, états du moment) n'y est pas, et une note changée n'est relue qu'après
l'enregistrement. ⚠ Le héros qui frappe doit être celui de l'équipe (`$gameActors`) : un plugin lit `$gameActors.actor(1)` — un second Vesper à côté frappait ×1,65. Banc :
`navigateur/la_base_en_tableaux.js` (34 contrôles : lire, écrire deux fiches et rien d'autre, six refus, annuler à l'octet près, la page — la case, la sélection × 2, enregistrer, annuler, une formule
cassée —, le calculateur contre le moteur à la main, le brouillon qui double, sans lui comme avant, les niveaux, une formule plantée).
Trouvé en le faisant : dans le panneau, le banc d'un plugin à son nom (`la_sagesse.js` pour LaSagesse) passe d'abord (un banc qui le cite plus souvent le doublait).
**🧱 Les modèles** (`/modeles`, `studio/modeles.js`, 2026-12-10). Un formulaire pour **une compétence** (son art — Mouvement : PT, ATQ ; Parole : PM, MAG ; Rune : `<HP Cost: n%>`, l'écrit ;
Soin —, la puissance, la formule ratio du jeu `Math.floor(a.atk * K * 200 / (200 + b.def))` ou une à la main, la portée, l'élément, le type, l'icône, l'animation, `<Cooldown:>`, apprise par une
classe à un niveau — jamais la 5, seiryu), **un ennemi** (rang D-S : ses chiffres sont la **médiane des fiches de son rang**, en % ; l'image, la teinte, l'instinct, le monde, le peuple, une faiblesse
×1,6, une résistance ×0,6, ce qu'il fait, `<Desc:>`, `<Breathing>`, et sa troupe de 1 à 4) ou **un boss** (la médiane des boss, `<Rang: S>` + `<Boss>`, ses mécaniques cochées parmi les balises de boss
que le panneau décrit, une troupe « BOSS · nom »). **« 🎮 Essayer »** joue la fiche proposée dans le vrai jeu (un combat contre lui, ou le héros qui a la compétence, l'équipe au niveau dit) : le jeu
de l'essai est servi par `/api/modeles/essai/`, ses `data/` portent la fiche proposée, **rien n'est écrit**. **« ✚ Créer »** : une **place libre** (sans nom, sans note — sans description ni effet pour
une compétence —, que rien ne cite : une troupe pour un ennemi, une classe ou un ennemi pour une compétence ; la première après la dernière fiche nommée, sinon la première, sinon au bout) — jamais une
fiche existante ; refusé tant que `RPGMV.exe` tourne, ou si les places ont changé depuis l'aperçu ; une copie avant (Sauvegardes du Studio\modeles) ; un lot que « ↶ Annuler » défait (les places
redeviennent vides, la classe perd l'apprentissage). Banc : `navigateur/les_modeles.js` (29 contrôles : les médianes, une place piégée — citée par une troupe, apprise par une classe — jamais prise,
la rune, le mouvement, le boss et sa troupe, trois refus, l'essai servi sans rien écrire, créer, deux refus, une seconde création ailleurs, annuler à l'octet près, la page : un boss essayé dans le vrai
jeu puis créé, une compétence essayée).
**🕓 Les versions** (`/versions`, `studio/versions.js`, 2026-12-10). Les versions du projet (git) sans la ligne de commande : **ce qui a changé** depuis la dernière version, en clair
(« Base de données : les Compétences », « Carte 29 « Ville » », « Plugin X », une image), rangé en jeu / outils / documents, et pour la base **fiche par fiche** (« Compétence n° 98 « Relève-toi. » :
formule `…` → `…` », « Événement n° 12 « Mado » : pages », les lignes de note ôtées et ajoutées) ; **💾 Enregistrer une version** (`git add -A` + commit, tout l'arbre, comme JOKO le fait ; sans
identité git sur le PC, l'adresse noreply — jamais un e-mail) ; **l'historique** (« ⬆ pas encore sur GitHub ») et ce que chaque version a changé ; **revenir en arrière sans rien perdre** : « ↺ » annule
le changement d'un fichier (sa forme d'avant part en copie dans Sauvegardes du Studio\versions ; un fichier nouveau y part, il n'est pas jeté), « ⤺ » remet un fichier comme dans une version (un
changement à enregistrer), « ↶ Défaire » une version (`git revert` : une version de plus, « Défaire la version … » ; un conflit est annulé et dit), « ⏪ Revenir » à une version (tout le projet, en une
version de plus — l'historique ne s'efface jamais ; les fichiers venus après partent en copie) ; **GitHub** : « ⟳ Vérifier » (fetch), « ⬆ Envoyer » (push, jamais en force : si GitHub a avancé,
« Récupérer d'abord »), « ⬇ Récupérer » (ce que Claude a poussé : fusion rapide, ou mêlée aux versions du PC ; un conflit est annulé, rien ne change, il dit quels fichiers). Refusé tant que RPG Maker est
ouvert (sauf Enregistrer, qui prévient) ; défaire, revenir, récupérer refusés tant qu'il y a des changements pas enregistrés ; une opération git à la fois ; git lancé sans shell, un chemin hors du
projet, `.git/` ou une « version » qui n'est pas un identifiant : refusés. Sur PC, git est cherché dans le PATH, puis Git for Windows, puis GitHub Desktop (`STUDIO_GIT` pour un autre). Banc :
`navigateur/les_versions.js` (53 contrôles, sur un vrai dépôt d'essai, un « GitHub » nu et un second PC qui pousse ; le vrai dépôt intact).
**🚀 Publier** (`/publier`, `studio/publier.js`, 2026-12-10). **Avant** : la version en ligne (`version.txt` de Pages) contre celle du projet (« ✅ à jour » / « ⚠ plus ancienne »),
RPG Maker ouvert (« enregistre d'abord »), ce qui n'est pas enregistré en version, le médecin. **🌐 Mettre en ligne** : `tools/publier_en_ligne.js` (ce que fait `PUBLIER_EN_LIGNE.bat`) lancé comme une
tâche du Studio, sa sortie suivie dans la page. **💻 La version PC** (`tools/version_pc.js`, nouveau) : le jeu dans `dist/pc/www` par `version_web.js` (seulement ce qu'il cite, ~750 Mo ; `VERSION_PC=1` :
ni la limite de Pages ni les .m4a ; `VERSION_RACINE` : un autre projet), **le moteur de RPG Maker MV de JOKO** (son dossier `nwjs-win`, celui que le Déploiement copie — cherché par `tools/rpgmv.js` :
`RPGMV_DIR`, Steam et ses autres bibliothèques, KADOKAWA ; sinon la page demande le dossier) avec `nw.exe` → `Game.exe` et le `package.json` du jeu (`main: www/index.html`, son titre, son icône) ;
**CREDITS.txt** : RPG Maker MV, l'auteur (`@author`) de chaque plugin **allumé**, et chaque ressource d'internet du jeu (`Z_Net_…`) avec sa ligne de `ressources_internet/INSTALLES*.md` (les CC-BY
demandent l'auteur) — si une n'y est pas nommée, les listes entières sont jointes ; LISEZ-MOI.txt ; un .zip (tar sur Windows). Sans le moteur : le jeu est prêt dans `www`, sans Game.exe, et ça le dit
(code 2). Une publication à la fois ; rien n'est écrit dans le projet (tout va dans `dist/`, ignoré par git). Pas essayée ici sur le vrai projet entier (le moteur n'est que sur le PC de JOKO) : la
version web, elle, est celle qui est en ligne. Banc : `navigateur/publier.js` (25 contrôles, un faux RPG Maker, un faux Pages, un faux envoi ; le vrai `dist/pc` intact).
**🏘 Les habitants** (`/habitants`, `studio/habitants.js`, 2026-12-10). Ce que disent les gens du village, sans toucher au code des fiches : la liste (par carte, cherchée ; ceux que l'outil
laisse, avec leur raison — retiré, voulu, autre personne, repris : à JOKO dans RPG Maker), puis chaque texte d'une fiche (bonjour, discuter, les saisons, les moments, les paliers d'amitié, les
confidences…, ~60 par habitant, rien d'autre : ni la carte, ni le nom, ni les commandes). **Retoucher** : le texte est gardé à part, dans **`bancs/outils/habitants/retouches.json`** (« carte:év » →
chemin → texte), et `poser_les_habitants.js` le pose **par-dessus** la fiche (après le lot, les OC, la situation, la refonte) ; « ↺ » rend le texte d'origine ; refusé si le texte a changé depuis
qu'on l'a ouvert, une liste vide, un habitant que l'outil laisse ; une retouche qui ne mène plus à un texte (la fiche a changé) est dite (« ⚠ retouches du Studio »), jamais appliquée. « 👁 » montre
les boîtes telles que le jeu les montrera (le moteur des habitants : `|`, `~`, la coupe des lignes, le nom en tête). **🎮 Essayer** : la fiche est posée dans un dossier à part, le vrai jeu (servi par
`/api/habitants/essai/`, ses cartes et System.json venus de là) s'ouvre sur sa carte, à l'heure choisie, à côté de lui, et il parle — rien n'est écrit. **📌 Poser** : refusé tant que `RPGMV.exe`
tourne ; seule la carte de l'habitant change (et System.json s'il le faut), une copie avant (Sauvegardes du Studio\habitants), un lot que « ↶ Annuler » défait (ici ou dans le panneau). **✚ Une
personne neuve** : sur un événement que JOKO a posé dans RPG Maker (son image, une page vide), un nom, ses heures, son rôle, sa première rencontre, ses bonjours, de quoi discuter, ses au revoir —
la fiche va dans **`bancs/outils/habitants/studio_fiches.json`** (lot `habitants/studio.js`, `muet` : elle remplit la page vide la première fois), puis se retouche comme les autres ; refusé : un
événement qui parle déjà, déjà pris, voulu, sans nom, rien à dire. Elle garde **le nom de l'événement à sa création** (`evenement`) : c'est elle tant qu'il le porte (`qui_est_la`). Un numéro dont
la fiche est laissée (retiré par JOKO, autre personne) est libre ; une personne neuve du Studio y passe avant la vieille fiche (trouvé en le faisant : le numéro libre suivant de la Ville est le 59,
celui de Petit-Louis, retiré). `poser_les_habitants.js` : `--json <fichier>` (ce qu'il poserait, fiche par fiche, avec son statut et sa raison ; rien n'est écrit). Sans retouche ni fiche du
Studio, il pose exactement ce qu'il posait (vérifié : les mêmes cartes, octet pour octet). Banc : `navigateur/les_habitants_du_studio.js` (31 contrôles, sur une copie : la liste, une fiche, l'aperçu,
retoucher et trois refus, l'essai sans rien écrire, poser — RPG Maker ouvert refusé, seule la carte 29 —, annuler à l'octet près, ↺, une retouche périmée, une personne neuve et trois refus, la
vieille fiche qui lui laisse la place, la page — garder un texte, l'aperçu, Mathurin qui parle dans le vrai jeu ; le vrai projet intact).

**🔗 Où c'est utilisé ?** (`/references`, `studio/references.js`, 2026-12-11 ; JOKO, sur les idées : *« Oui fais 1, 2 et 3 puis le reste »*). En lecture seule. Pour un interrupteur, une variable,
un objet, une arme, une armure, un état, une compétence, un événement commun, une troupe, un ennemi, un héros, une classe, une carte ou une animation : chaque endroit du jeu qui s'en sert —
les conditions des pages et les commandes des cartes (allumer, lire, donner, vendre, combattre, transférer, apprendre, poser un état… ; les déplacements, les textes `\V[n]`), les événements communs (leur
interrupteur de déclenchement), les troupes, la base (classes, effets, butin, actions et conditions des ennemis, équipement de départ, traits), les scripts, formules (`v[n]`) et notes (une balise dont la
clé nomme un genre : `<… Switch: 12>`), les plugins allumés (leurs réglages par leur `@type`, ou par leur nom pour un nombre — « d'après son nom » —, et leur code : `$gameSwitches.value(27)`…) — avec
**où cliquer dans RPG Maker** (le format du médecin, `medecin.ouCorriger`). **Les signes** : « lu, jamais allumé » (rouge), « allumé, jamais lu », « allumé, jamais éteint », « écrite, jamais lue »,
« nommé, servi nulle part », « servi, sans nom », un objet sans source (ni donné, ni vendu, ni butin, ni équipement de départ), une troupe jamais combattue, un événement commun jamais appelé (un
événement en processus parallèle ou en démarrage automatique se lance seul) ; un plugin qui s'en sert éteint les signes d'un interrupteur ou d'une variable (« un plugin s'en sert ») ; et **les numéros
libres** (sans nom, servis nulle part). Mesuré au 2026-12-11 : 17 700 références, lues en ~1,3 s, puis gardées tant que `data/` et `js/plugins` ne changent pas ; 37 interrupteurs « lus, jamais allumés »
et 22 variables « lues, jamais écrites » (beaucoup sont allumés par un plugin qui ne les nomme pas dans un réglage : un signe n'est pas une certitude), 63 objets sans source, 487 troupes jamais
combattues. `References.resume(genre)`, `detail(genre, id)`, `chercher(q)` ; l'adresse `/references?genre=interrupteur&id=27` ouvre une fiche. Banc : `navigateur/ou_cest_utilise.js` (19 contrôles, sur une
copie : le vrai jeu — l'interrupteur 27 lu par le réglage de LaBibliothequeDAel, pas « jamais allumé » —, un interrupteur allumé, un lu, une variable écrite par script, un objet vendu, un événement
commun parallèle plantés et trouvés à leur ligne, puis les contre-épreuves : éteint, lu, vendu, les signes partent ; un numéro libre voisin reste vide ; la page ; le vrai projet intact).

**📓 Le carnet** (`/carnet`, `studio/carnet.js`, 2026-12-11 ; JOKO : *« l'histoire comme avec l'application Obsidian pour relier les histoires »*, puis *« juste un schéma qui ressemble à
Obsidian, pas forcément compatible »*). L'histoire en notes reliées : une note = un fichier **`carnet/<titre>.md`** (un en-tête de champs entre deux `---` — `type`, `lieu`, `chapitre`, `naissance`,
`date`, `jeu`, `alias`… —, puis le texte). `[[Titre]]` relie deux notes (`[[ludwing]]` mène à Ludwig par son `alias`) ; `[[Héros 1]]`, `[[Carte 29]]`, `[[Ennemi 21]]`, `[[Interrupteur 27]]`,
`[[Habitant 29:53]]`… relient au jeu (son nom, son visage ou son image de combat, où il sert — `🔗` —, ses répliques — `🏘`) ; le champ `jeu:` dit ce qu'une note **est** dans le jeu (un seul rond
dans le graphe). Chaque note : lire / écrire (taper `[[` propose les notes et le jeu, Ctrl+S), les rétroliens (qui parle d'elle), « la nomment sans lien », renommer (les liens des autres notes
suivent), archiver (`carnet/_archive`, rien n'est effacé), une écriture d'après une version périmée refusée. Des modèles : personnage, lieu, scène, fait d'histoire, secret, fil, quête,
organisation, chapitre, idée. **Le graphe** : chaque note, colorée par son type, ses liens, le jeu, les notes à créer (des liens vers rien), les sommaires de la Bible ; zoom, glisser, un clic
ouvre la note, « autour de la note ouverte ». **L'import** (« 📥 ») : **la Bible** (le .docx lu sans rien installer : chaque partie Heading2 / Heading3 est une note, son type d'après sa
grande partie, les personnes avec leur surnom, les noms connus reliés dans le texte la première fois ; un sommaire par grande partie), **les héros** (leur profil du jeu ajouté à leur note de la
Bible, `jeu: Héros n` ; Ludwig a l'alias ludwing), **les habitants** (leur fiche OC : allure, caractère, aime, déteste, rêve, peur, secret, manie, phrase, vécu, ce qu'il sait, liens ; la même
personne sur deux pages, une seule note) et **les cartes où ils vivent**. Une note importée garde son empreinte : retouchée, l'import ne la réécrit plus. Importé le 2026-12-11 : **311 notes**
(155 personnages, 29 lieux, 15 organisations, 9 chapitres, 11 faits d'histoire, 45 de lore, 2 mystères, 45 sommaires) ; la Bible fait toujours foi, ces notes en sont une copie à relier. Les
liens vers des habitants absents du jeu (Petit-Louis, Évariste, Zéphyrin…, retirés par JOKO) sont des notes à créer. `Carnet.lire / ecrire / creer / renommer / archiver / graphe / infoJeu /
aImporter / importer / chercher`. Banc : `navigateur/le_carnet.js` (35 contrôles, sur une copie au carnet vide : l'import et sa relance, une note retouchée gardée, créer, refus, liens, alias,
rétroliens, mentions, renommer, archiver, le jeu et un numéro introuvable, le graphe, la page — le visage dessiné, un lien, `[[` qui propose, Ctrl+S, le graphe dessiné —, le vrai projet intact).
**L'histoire** (onglets du carnet ; `studio/histoire.js`, `studio/pages/histoire.js`, 2026-12-11 ; JOKO, sur les idées : la frise et les âges, le tableau des scènes, qui sait quoi, les
fils ouverts, le script, l'arbre des liens, les arcs). Tout est **lu dans les notes** du carnet, et ce qui s'y change s'écrit dans les notes. **📅 La frise** : les années comptent depuis le jeu
(0 = aujourd'hui, -20 = il y a vingt ans) ; une personne par `naissance: -50`, sinon son âge (le champ `age`, ou « 40 ans », « né il y a vingt ans » dans son texte — jamais « la Grande Chute, il
y a douze ans ») ; un fait d'histoire (note « evenement ») par `date:` et `cles:` ; les faits connus (la Grande Chute, la révolution, la famine du roi Thibaut, la Marche, la route royale, la
guerre) et ceux des notes sont cherchés dans les phrases : « … la Grande Chute, il y a douze ans » est un **indice**, « né il y a sept ans, après la Grande Chute » une **contrainte** ; la frise
dit deux dates qui ne vont pas ensemble, un fait d'avant la naissance, un souvenir à moins de 5 ans, une naissance « avant / après » qui ne tient pas ; les 100 ou 40 dernières années ou tout (les
lignées de la Bible ont des siècles). Mesuré sur le vrai carnet : 135 personnes datées, aucune alerte. **🎬 Les scènes** : une colonne par Chapitre (un par jeu) et « sans chapitre », une carte par note
« scène » (`chapitre`, `ordre`, `etat`, ## Qui, ## Ce qui se passe) ; glisser change son Chapitre et les ordres, un clic sur l'état le fait avancer (idée → écrite → posée → essayée), « ＋ » en crée une
à la suite. **🤫 Qui sait quoi** : une note « secret » (## Qui le sait, « depuis le Chapitre n » ; ## Qui ne doit pas le savoir ; `mots:`) ; le tableau, et **les fuites** : un habitant qui ne doit pas
savoir et dont une **vraie réplique** (lue par `poser_les_habitants.js --json`) dit un de ces mots. **🧵 Les fils** : `seme:` et `paye:` (deux scènes), `chapitre:` ; ouvert sans `paye`, attrapé s'il paie
à un Chapitre d'avant celui où il est semé. **👪 Les liens** : la partie ## Ses liens de chaque personnage, la famille (père, sœur, mari…) en rouge. **🌿 Les arcs** : les héros et ceux dont six notes
parlent, leur ## Son arc (« - Chapitre 1 : … ») ; au 2026-12-11, aucun n'est écrit (35). **📖 Le script** : les répliques d'un habitant (sa fiche, partie par partie), le texte d'un événement commun
(`jeu: Événement commun n`) ou la note, en page de scénario, imprimable ; il attrape « Ludwing » / « ludwig », « lac », une réplique en double. Routes `/api/carnet/histoire`, `/script`, `/champs`
(refusé d'après une version périmée), `/creer-avec`. Banc : `navigateur/lhistoire.js` (36 contrôles : un carnet planté — deux dates de la Grande Chute, un enfant pas né, un autre de deux ans, une
naissance avant la révolution qui ne tient pas, un âge qui n'en est pas un —, les scènes déplacées, une fuite de Mathurin dans ses vraies répliques, un fil payé trop tôt, la famille, un arc, le script,
puis les contre-épreuves corrigées sans alerte, et la page : chaque vue, une scène glissée à la souris, un état cliqué ; le vrai projet intact).

**🗺 Les cartes** (`/cartes`, `studio/cartes.js`, `studio/pages/cartes.html`, `studio/pages/photo.js`, 2026-12-11 ; JOKO, sur les idées pour les images et les cartes). En lecture seule pour le jeu.
**La photo** : dessinée dans la page par **le moteur de RPG Maker lui-même** (pixi.js, pixi-tilemap, rpg_core.js du jeu, sans les plugins : son `Tilemap` peint les calques bas et haut), par morceaux de
32 × 32 cases avec la rangée du dessus (le moteur y lit les bords des tables), réduite au-delà de 4 096 px (la carte 65 fait 256 × 256) ; la Ville en ~1,3 s ; ⚠ `animationFrame` doit être posé (sinon l'eau
animée reste noire) ; les événements par l'image de leur 1re page, sous / au niveau / au-dessus des personnages comme dans le jeu ; « 💾 Image » l'enregistre en PNG (dans le navigateur). **Les calques** :
sol, dessus, événements, noms, murs (comme `Game_Map.checkPassage` : rouge, un mur ; orange, un côté bloqué), régions, sorties (« ➜ Forêt »), épingles, grille ; molette et glisser. Un clic sur une case :
sa région, son passage, ses tuiles, « 📌 Épingler ici » ; sur un événement : ses pages (conditions, image, déclencheur, ses répliques sans les codes, ses transferts — un clic ouvre la carte d'arrivée), où
cliquer dans RPG Maker. Par carte : ses sorties et par où on y arrive (même par un événement commun). **🧭 L'atlas** : chaque « Transférer le joueur » direct en flèche, chaque carte en vignette (sa photo
réduite, dessinée l'une après l'autre) ; en pointillés, aucune flèche n'y mène depuis la carte de départ (un plugin ou une variable peut y mener) ; sans les cartes de démonstration et d'atelier (hors de
l'arbre de la carte de départ, ou « ■ ★ ✎ », « MAPnnn », « (DÉMO) ») ni les cartes sans passage, sauf à les cocher ; la parenté de l'éditeur en option. **🔎 Trouver** : dans toutes les cartes, le nom, la
note, les répliques, les choix, les commandes de plugin, les scripts, les commentaires, les images ; un nombre trouve aussi les interrupteurs, les variables (conditions et commandes) et les transferts
vers cette carte ; un clic ouvre la carte sur l'événement. **📌 Les épingles** : les notes de JOKO sur ses cartes (texte, couleur, fait), dans **`studio/epingles.json`** — rien dans `data/` ; la liste de
toutes, par carte. **🕓 Avant / après** : les versions git de la carte (`versions.js` exporte `git`), comparées à la carte d'aujourd'hui — les cases redessinées (en rose), les événements ajoutés,
retirés, déplacés (une flèche), changés (nom, pages, note) ; « voir l'ancienne » montre sa photo. L'adresse `/cartes?carte=29&ev=53` (ou `&x=&y=`, `?q=`) ouvre directement. Mesuré au 2026-12-11 :
188 passages, 25 cartes du jeu reliées. Banc : `navigateur/les_cartes.js` (31 contrôles, sur une copie avec un petit dépôt git : la Ville et Mathurin, un événement planté — l'atlas et trouver le voient,
une phrase que personne ne dit —, les épingles et trois refus, l'avant / après — une case, un ajouté, un déplacé, la version remise : rien —, la page : la photo en couleurs, Mathurin à sa place, le Sol
décoché, **les murs comparés case par case à `Game_Map.checkPassage` du jeu**, épingler, l'avant / après, trouver, l'atlas et ses vignettes ; le vrai projet intact).

**🧪 Essayer** (`/essayer`, `studio/essayer.js`, `studio/pages/essayer.html`, 2026-12-11 ; JOKO, sur les idées pour les tests : le départ d'essai et les sauvegardes).
**Rien n'est écrit dans le jeu** (ni `data/`, ni `save/`). **Un départ** : la carte et la case (un clic sur sa photo, celle du moteur — `photo.js` ; une case dans un mur ou sur un événement
est signalée), la direction, l'heure (MOG, la variable 200), l'équipe (les visages), un niveau pour tous (ou chacun le sien), l'or, le sac (objets, armes, armures par nom ou numéro), et **le
moment de l'histoire** : les interrupteurs et les variables que la carte lit ou change (ses conditions de page, ses « Si », ses commandes — « lu, changé ») et n'importe quel autre par son nom ou
son numéro. « ▶ Lancer » ouvre le vrai jeu dans une fenêtre (nouvelle partie, le début de DebutMarques sauté, l'équipe, ses niveaux et ses PV pleins, tout posé, puis le transfert) : on y est
en ~10 s. « 💾 Garder » le range sous un nom dans **`studio/departs.json`** (le même nom, sans les majuscules, remplace ; « Reprendre », « ▶ », 🗑) ; refusés : sans nom, une case hors de la carte,
une équipe vide ou d'inconnus, une carte qui n'existe pas ; les nombres sont bornés (niveau 1-99, ce qui n'existe pas est laissé). **Les sauvegardes** (`save/fileN.rpgsave`, celles du test de
RPG Maker : LZString + JsonEx, lues par le serveur sans rien installer) : la carte, la case, l'équipe et ses niveaux, l'or, le temps de jeu, le sac, les interrupteurs allumés, les variables,
l'heure ; « → Un départ » en fait un départ (à retoucher), « ▶ Ouvrir » la rouvre dans le jeu de l'essai (`extractSaveContents`, sans passer par `save/`) ; une abîmée est dite (422). Une
sauvegarde faite dans l'essai reste dans le navigateur. Dans les cartes, « 🧪 Démarrer ici » mène au départ à cette case (`/essayer?carte=29&x=20&y=9`, ou `?depart=nom`, `?vue=sauvegardes`).
Mesuré au 2026-12-11 : les 7 sauvegardes de `save/` datent d'avant les héros d'aujourd'hui (thylane, lou…). Banc : `navigateur/essayer.js` (31 contrôles, sur une copie avec un `save/` à elle :
les départs, cinq refus, un départ réglé par la page et lancé — la case, l'équipe au niveau 12, l'or, le sac, l'interrupteur, la variable, 21 h —, gardé et rejoué ; une partie faite par le jeu
lui-même posée dans `save/`, lue, changée en départ, rouverte, une abîmée, une absente, `save/` intact ; le bouton des cartes ; le vrai projet intact).

**📋 Ce qui t'attend** (`/attend`, `studio/attend.js`, `studio/pages/attend.html`, 2026-12-11 ; JOKO, sur les idées : « ce qui t'attend »). Les décisions que je lui laisse, **lues
dans ce fichier** : chaque phrase de l'introduction et des parties 7 et 8 (pas les règles 1 à 6) qui dit « à JOKO », « à lui de dire / demander », « pas fait », « pas encore », « reste à
préciser », « à montrer d'abord » — pas « pas pris » (une idée qu'il a refusée), pas une marque dans une citation de JOKO (« … ») —, coupée autour de la marque (« (noms à JOKO), la
suite » s'arrête à la marque ; « à JOKO : ce qui suit » garde la suite), sous l'article où elle est, avec ses liens (le plugin `X.js`, la carte n, la troupe n, l'interrupteur, la variable,
l'événement commun, l'ennemi cités) et « 📚 l'article » (`/manuel?article=n`, le guide ouvert dessus). Quelques phrases sont des **règles**, pas des questions (« les cartes sont à JOKO »,
« le jeton et le secret sont à JOKO »…) : à part. Ce qu'il en fait (« ✓ Réglé » avec sa réponse, « 💤 Plus tard », « ≠ Pas une question », « ↺ En attente ») va dans
**`studio/attend.json`**, par l'empreinte de la phrase (une phrase réécrite revient ; une chose réglée dont la phrase a disparu reste dite à part, avec sa réponse) ; « 📝 Demander à Claude »
l'envoie dans `docs/DEMANDES.md`. À côté : ce qu'il m'a demandé et qui attend (les `- [ ]` de `docs/DEMANDES.md`), les signes du jeu (« Où c'est utilisé ? » : interrupteurs lus jamais
allumés, variables jamais écrites, objets et armes sans source, troupes jamais combattues) et du carnet (fils ouverts, fuites, dates, arcs). **Quand j'écris dans ce fichier une chose qui
attend JOKO, je l'écris avec une de ces marques** : elle apparaît alors dans sa page. Mesuré au 2026-12-11 : 27 à trancher, 6 propositions en suspens, 8 règles. Banc :
`navigateur/ce_qui_tattend.js` (30 contrôles, sur une copie : le vrai fichier — la Chauve-souris, « Relève-toi. », le rang de la faille à trancher, les cartes une règle, « pas pris : I4 » pas
une chose —, un article planté et sa citation, coupé à la marque, la même phrase dans les règles : rien, réglé / plus tard / remis, trois refus, la phrase retirée, les demandes, les
signes comme « Où c'est utilisé ? », la page — filtres, chercher, plus tard, réglé et sa réponse, les règles, l'article du guide —, le vrai projet intact).

**⚔ L'arène** (`/arene`, `studio/arene.js`, `studio/pages/arene.html`, 2026-12-11 ; JOKO, dans l'ordre des outils). **Une troupe** (la liste : chercher par nom, ennemi ou numéro ;
« combattues dans le jeu », « Chapitre 1 », « boss », « jamais combattues ») : ses ennemis dessinés à leur place (l'image de `sv_enemies`, sa teinte, posée par le bas comme MV), et pour
chacun ses chiffres **sur la fiche et en jeu** — le rang les multiplie (EquilibreDesCombats, lu dans `plugins.js` : PV, ATQ, MAG ; éteint, le jeu prend la fiche), plafonnés comme YEP_CoreEngine
(999 999 PV, 9 999 PM, 999) —, son instinct, ses balises, son butin, **ce qu'il fait et quand** (la priorité, « au tour 2 + 3n », « sous ⚡ Charge » ; une condition de PV écrite « entre 0 et 5000 % »,
au lieu d'une part de 0 à 1, est dite « toujours vraie »), où on la combat (« Où c'est utilisé ? »), et ses liens (🔗 où il sert, 🏷 ses balises : `/plugins?ennemi=n`). **▶ Combattre** : le vrai
jeu, l'équipe choisie au niveau dit (et le Style de Vesper), rien n'est écrit ; à la fin du combat (`BattleManager.endBattle` : victoire, fuite, défaite), le rapport de `RapportDeCombat`
(par héros : infligés, reçus, soignés, tombé ; le plus gros coup ; les tours, les secondes) est gardé dans **`studio/arene.json`**. **📊 Simuler** : le simulateur des bancs par le panneau
(`panneau.mesurer`, mode troupe, l'équipe entière, au niveau dit ou à celui de son rang), une tâche à la fois. **Ses combats** : les joués et les simulés (les mesures du panneau pour cette troupe,
« avec le brouillon » s'il y en avait un), côte à côte, pour comparer avant / après un réglage. `/arene?troupe=n` ouvre une troupe. Trouvé en le faisant : l'événement « Arène » de la carte 1
lance la troupe 830 (« ◈ Donovano, le Mana Parfait »), pas la 92 d'Ardélia (« Ardélia, la Souveraine Écarlate » le dit), et aucun événement ne lance la 92 — à JOKO. Banc : `navigateur/larene.js`
(23 contrôles, sur une copie : les troupes, la Gelée 120 → 420 PV, ATQ 22 → 31, la DÉF qui ne bouge pas, EquilibreDesCombats éteint en contre-épreuve, ce qu'elle fait et quand, l'historique
— un combat gardé, trois refus, une simulation —, « Simuler » qui lance une tâche, la page — la scène dessinée, le tableau, un vrai combat avec Vesper et Aël au niveau 30, sa victoire puis une
défaite gardées —, `data/` et le vrai projet intacts).

**🧵 Le fil de l'histoire** (`/fil`, `studio/fil.js`, `studio/pages/fil.html`, 2026-12-11 ; JOKO, dans l'ordre des outils). En lecture seule. Les interrupteurs (et les seuils de
variable, « v889>=2 ») que **les événements** allument et attendent, lus dans toutes les pages des cartes et les événements communs (une page appelée suit l'événement commun qu'elle
appelle) : les conditions de page (interrupteurs, variable, interrupteur local, objet, héros), « Contrôle des interrupteurs », « Contrôle des variables » (une valeur, ou « peut-être »
pour une opération), les « Si », le premier texte, le combat, le transfert. **Le fil** : une flèche A → B quand une page qui attend A pose B, ou le pose dans un « Si A » (un « Sinon »
n'en est pas un) ; rangé en étapes (la plus longue chaîne depuis le départ), dessiné de gauche à droite. **Un nœud** : qui le pose (la page, son texte, ce qu'elle demande),
qui l'attend, les « Si » qui le regardent, qui l'éteint, **ce qu'il faut d'abord** (en remontant par la page la moins exigeante qui le pose) ; « 🧪 Juste avant » (ce qu'il faut
d'abord allumé, devant la page qui le pose) et « 🧪 Juste après » (lui aussi, devant une page qui l'attend) ouvrent Essayer à ce moment-là (`/essayer?carte=&x=&y=&sw=27,30&var=889:3`,
le moment posé d'avance). **Les trous** : attendus jamais posés (la page ne se montre jamais), posés jamais attendus, les boucles ; un interrupteur qu'un plugin allume ou lit dans un
réglage (« Où c'est utilisé ? ») n'est pas un trou. Les liens mènent aux cartes (`/cartes?carte=&ev=`), aux événements communs et à « Où c'est utilisé ? » ; `/fil?id=s27` ouvre un
nœud. Mesuré au 2026-12-11 : 3 990 pages, 133 interrupteurs, 40 dans le fil, 8 liens, 2 étapes (le jeu se tient surtout en pages indépendantes) ; **40 attendus jamais posés par un
événement** (54 « ZK Vision », 116-119 les saisons, 203…) et 30 posés jamais attendus (les « ✎ » des ateliers en tête) — lesquels sont voulus : à JOKO. Banc :
`navigateur/le_fil_de_lhistoire.js` (21 contrôles, sur une copie : sept événements plantés dans la Ville — A → B, B une étape après, C jamais posé, la boucle D ⇄ E, F dans un « Si B »,
G hors du « Si » sans lien —, le nœud B, ses deux moments, trois refus, la carte remise sans rien qui reste, la page — le graphe, le détail, les trous, chercher, « Juste après » qui
ouvre Essayer avec A et B allumés —, le vrai projet intact).

**📜 Les quêtes** (`/quetes`, `studio/quetes.js`, `studio/pages/quetes.html`, 2026-12-11 ; JOKO, dans l'ordre des outils). En lecture seule. Les quêtes du jeu
s'écrivent en commandes « QUEST … » (`QuetesDuMonde.js`) éparpillées dans les cartes, les événements communs et les troupes : chacune est rassemblée, découpée comme
le plugin la découpe (les guillemets gardent les espaces, « _ » vaut un espace). **La quête** comme le journal la montrera (son type, de qui, d'où, sa description, ses
objectifs, ses récompenses), et pour chaque objectif ce qui le coche — une page (« step n », « step next »), un compteur (chasse, visite, usage, style, commande, achat :
sa cible et ses clés), ou la fin (« done » coche tout) ; où elle se donne, finit, échoue, ses autres commandes, et qui la lit par script (`questStatus`, `questDone`,
`questObjDone`, `questCompte`) — un lien vers la carte, l'événement commun ou la troupe (l'arène). **Les signes** : jamais donnée, jamais finie (ni « done », ni « fail »,
ni « auto »), « auto » sans objectif ou avec un objectif que rien ne coche, un objectif coché qui n'existe pas, un ennemi à chasser absent de la base (la chasse compare le
nom exact), une carte ou une compétence qui n'existe pas, un compteur sans nombre, un type inconnu ; à titre d'information, un objectif coché par la fin seulement et une
quête donnée à plusieurs endroits ; les ateliers (une carte ou un événement « ■ ★ ✎ », « MAPnnn », « (DÉMO) ») sont rangés à part et leurs signes ne comptent pas.
**L'essayer** : « 🧪 La recevoir » (Essayer juste sous l'événement qui la donne, tourné vers lui, ce que sa page attend déjà posé — par le fil de l'histoire) et
« 🧪 Juste avant de la finir » (devant la page qui la finit : ses commandes de définition rejouées, chaque objectif coché, son interrupteur local) ; Essayer prend
maintenant `?quete=&quand=recue|finir`, rejoue des commandes « QUEST … » au départ (`commandes`, 80 au plus, par la commande 356 elle-même : d'autres plugins lisent les
paramètres de l'interpréteur) et allume des interrupteurs locaux (`soi`, « carte,év,A »). `/quetes?id=lait` ouvre une quête, `?vue=signes` le filtre. Mesuré au 2026-12-11 :
29 quêtes, 12 du jeu, 3 avec un signe — **à JOKO** : « Ce qui vole dans la Caverne » (`chauves`, carte 30 év. 25) chasse des « Chauve-souris », or l'ennemi 1 s'appelle
Murmure depuis le rework : la chasse ne compte jamais rien ; « Les Sept Noms » (`noms`) attend qu'on visite les cartes 52 et 55, qui n'existent plus ; « rumeurs » est
cochée (33:30, 46:12, 57:6-7) mais jamais donnée. Banc : `navigateur/les_quetes.js` (23 contrôles, sur une copie : les vrais signes, trois quêtes plantées dans la Ville —
une juste, une mal faite (objectif 3 sur 2, un ennemi inconnu écrit deux fois : un seul signe, la carte 999, un objectif d'« auto » coché par rien), une jamais donnée —,
ses deux moments et trois refus, les contre-épreuves (corrigée, plus d'alerte ; la carte remise, plus rien), la page, et le vrai jeu par Essayer : la quête au journal, ses
objectifs cochés, la page 2 là, lancée elle finit la quête ; data/ et le vrai projet intacts).

**✍ Le relecteur** (`/relire`, `studio/relire.js`, `studio/pages/relire.html`, 2026-12-11 ; JOKO, dans l'ordre des outils : le relecteur, avec le script). En lecture
seule. Chaque texte que le joueur lira — messages, choix (sans leur `<si: …>`), texte qui défile, dans les cartes, les événements communs et les troupes ; descriptions,
messages des compétences et des états, profils des héros — relu (~23 400 lignes, ~0,5 s, gardé tant que `data/`, `plugins.js` et le carnet ne changent pas). **L'orthographe ?**
le jeu (et le carnet) sert de dictionnaire : un mot écrit une seule fois, à un accent ou une lettre doublée près d'un mot écrit souvent (« fenetre » → « fenêtre », 48 fois) ;
un é à la fin est une conjugaison (« casses » / « cassés »), une lettre remplacée, oubliée ou échangée n'est pas cherchée (« moisson » / « poisson », « devinent » / « devient » :
mesuré, presque que des faux — « tojours » n'est donc pas trouvé). **La ponctuation** : un petit mot répété (« le le »), deux espaces, une espace avant la virgule, un « ou une
parenthèse jamais fermés (sur la page entière : un guillemet s'ouvre souvent dans un message et se ferme au suivant). **Les noms** : « Ludwing », « ludwig », « Cora »,
« Kora », « Korah », « Ael », « Seiryû » (`variantes` dans `studio/relire.json` pour en ajouter). **Les codes** : `\C[n]` hors de 0-31, `\N[n]` sans héros, `\V[n]` sans
variable, un code jamais fermé, une macro `\m[…]` que DialoguesPlus ne connaît pas, une `\bulle[n]` sans événement n sur la carte. **La fenêtre** : plus de 4 lignes dans un
message (YEP_MessageCore jette le reste), un message vide ; la largeur, TexteQuiTient la gère déjà. **La mer** : « lac » au Village de Pêche. **Les répétitions** : une réplique
dite mot pour mot par deux habitants (« ◆ HABITANT », « ◆ FICHE » ; une page `<Est: 29:28>` est la même personne), un constat par groupe. Les ateliers (hors de l'arbre de la
carte de départ, « ■ ★ ✎ », « MAPnnn », « (DÉMO) », comme Les cartes) sont à part ; « ✓ C'est voulu » range un constat dans `studio/relire.json`. **Le script** (onglet 📖) :
les textes d'un événement page par page, en page de scénario (qui parle — le `\n<Nom>` de YEP —, la narration grise en italique, les choix), avec ses constats sous les lignes,
imprimable ; `/relire?source=carte:29:28` (ou `ce:58`, `troupe:92`) l'ouvre. **Le script du carnet** (📓 → 📖) passe maintenant par les mêmes contrôles (`Relire.verifierTexte`).
Mesuré au 2026-12-11 — **à JOKO** : l'événement commun 58 « ju » (« reussi », « prepare », « prommis », « leger », « serieuse », « recompense », « experience », et d'autres qu'il ne
cherche pas : « plien », « entraiment ») ; « boite » (jeck, 30:15 — « un gars qui boite » : voulu, sans doute) ; 36 groupes de répliques partagées entre habitants, presque tous au
Marché, au BAR, au Manoir et à l'auberge (la refonte n'y est pas encore passée) ; les 4 « lac » de Sora (la lettre d'Élise, l'exception de son rêve). Banc :
`navigateur/le_relecteur.js` (27 contrôles, sur une copie : le vrai jeu — l'événement commun 58 trouvé, de vrais mots jamais accusés —, un événement planté — une faute, « le le »,
« Ludwing », six codes, cinq lignes, un guillemet ouvert et fermé au message suivant (rien) et un jamais fermé —, deux habitants qui se répètent et la même personne sur deux
événements (rien), le script et deux refus, « lac », voulu / remis / refusé, les contre-épreuves corrigées puis la carte remise, la page — une sorte, le mot surligné, « C'est voulu »
cliqué, « 📖 Script » —, le vrai projet intact).

**💰 Le butin et les boutiques** (`/butin`, `studio/butin.js`, `studio/pages/butin.html`, 2026-12-11 ; JOKO, dans l'ordre des outils). En lecture seule. **Les boutiques** :
chaque « Ouvrir la boutique » (cartes, événements communs, troupes) — ses articles, le prix (la fiche, ou ✎ un prix écrit dans la commande), la revente (la moitié de la fiche,
comme MV ; aucun plugin ne la change ; « — » pour une boutique « achat seulement »), et **combien de combats** pour se l'offrir, d'après un **combat de référence** que la page
laisse choisir (par défaut, le combat sans boss du jeu dont l'or est la médiane — au 2026-12-11 « Vesper, l'Errant », 1 600 G ; le bandit en rapporte 6). **Les combats** :
chaque troupe que lance un événement (« Traitement du combat ») ou une rencontre de carte — l'or, l'expérience (la fiche : EquilibreDesCombats ne change que les PV et la force)
et le butin (1 fois sur n). **Un objet** : où l'acheter, qui le laisse tomber (et la troupe, vers l'arène), quel événement le donne (« Changer les objets », +), les ennemis qui le
laissent mais qu'aucun combat ne lance, qui peut le porter, la revente. **Les signes** : un objet vendu moins cher qu'il ne se revend dans une boutique qui rachète (de l'or sans
fin), vendu pour rien, deux fois dans la même boutique, une arme ou une armure d'un type qu'aucun des quatre héros ne porte (traits 51 et 52 de l'acteur et de sa classe), une
fiche vide vendue ou laissée. Les ateliers sont à part. `/butin?genre=objet&id=7` ouvre un objet, `?reference=3` choisit le combat. Mesuré au 2026-12-11 : 12 boutiques, 33
combats — **à JOKO** : « ◈ Rune gravée : Entrave » vendue 0 G au Magasin d'Objets (43:3, ses deux pages), « Live Interdit » 0 G au BAR (46:11), « Plat Douteux » deux fois
dans la boutique du BAR et dans celle de Margot. Banc : `navigateur/le_butin.js` (19 contrôles, sur une copie : les vrais signes, une boutique plantée — 1 G ✎ revendu 25, 0 G,
deux fois, une arme et une armure que personne ne porte, une fiche vide —, « achat seulement », un don, un butin vers une fiche vide, l'objet et deux refus, les contre-épreuves, la
page — les articles, « ≈ 17 » combats de bandit, un article cliqué, les signes —, le vrai projet intact).

**📈 La courbe de difficulté** (`/courbe`, `studio/courbe.js`, `studio/pages/courbe.html`, 2026-12-11 ; JOKO, dans l'ordre des outils). En lecture seule pour le jeu. Les
combats du jeu (ceux du butin : un événement qui lance une troupe, les rencontres d'une carte) dans l'ordre où le joueur les croise : **l'étape** = le nombre de passages
(« Transférer le joueur ») entre sa carte et **le départ** — la page le laisse choisir (la carte de départ du jeu est la 1, la Plaine et son arène ; l'histoire commence à la
Caverne de Pierre, 28) et « 📌 Garder » le range dans **`studio/courbe.json`** ; un combat lancé par un événement commun prend la place des cartes qui l'appellent (même par un
autre événement commun). Pour chacun : son rang (le plus haut de ses ennemis), **les PV de toute la troupe en jeu**, la plus forte ATQ et MAG (le rang les multiplie, les plafonds
de YEP : le calcul de l'arène), l'XP et l'or, **le niveau de l'équipe** avant → après s'il partait d'un niveau choisi (1 par défaut) et faisait chaque combat une fois, dans
l'ordre (la courbe d'expérience de MV, celle de chaque classe), le niveau où le simulateur le teste (D 6, C 20, B 36, A 52, S 70), et sa dernière simulation (les mesures du
panneau). Le graphe : les PV (échelle log), un point par combat coloré par son rang, les étapes, le niveau de l'équipe en pointillés ; un point cliqué choisit sa ligne. **Les
signes** : un **mur** (plus de `mur` = 3 fois les PV du plus fort combat des étapes d'avant ; alerte sauf pour un boss), un combat **sans place** (rien qu'on atteigne ne le lance ;
« un plugin peut » pour un événement commun), un combat **perdu** au niveau de son rang (moins d'une victoire sur deux, sans brouillon). « 📊 Simuler l'étape » / « Simuler la
courbe » : le simulateur par le panneau, chaque combat au niveau de son rang (40 au plus). **Le plan** : une troupe qu'aucun événement ne lance encore, « 📝 prévue » sur une
carte du jeu — dans `studio/courbe.json`, jamais dans `data/` : la courbe la compte, puis JOKO la pose dans RPG Maker (les cartes sont à lui) ; refusés : une troupe ou une
carte inconnue, un atelier. `/courbe?depart=28&niveau=1&troupe=n`. Mesuré au 2026-12-11 — **à JOKO** : depuis la Caverne de Pierre, **aucun combat sur le chemin** (la Caverne, le
Marécage 49, la Forêt, la Ville, le Marché, le Village de Pêche n'ont ni « Traitement du combat » ni rencontres ; les 39 troupes du Chapitre 1 ne sont sur aucune carte, c'était
déjà dit) ; depuis la Plaine, ses 11 boss à l'étape 0 ; 22 combats sans place (les rencontres des héros 201-205, que DebutMarques appelle ; le Gaster, les bandits de
l'événement commun 56, ceux de « ju » 58, que rien n'appelle sur une carte du jeu ; le bandit du Marécage 32 et de cartes hors du chemin). Banc : `navigateur/la_courbe.js` (27
contrôles, sur une copie : le vrai jeu depuis les deux départs, trois combats plantés sur le chemin de la Caverne — une mare au Marécage, l'événement commun 58 appelé dans la
Forêt, ses trois combats à l'étape 2, les Âmes Errantes dans la Ville, un mur ×12,9 —, l'XP refaite à la main, une mesure perdue puis gagnée, le plan et quatre refus, garder le
départ, les contre-épreuves, simuler, la page — le mur en rouge, un point cliqué, prévoir par la page ; le vrai projet intact).

**📖 Les recettes** (`/recettes`, `studio/recettes.js`, `studio/pages/recettes.html`, 2026-12-11 ; JOKO, dans l'ordre des outils : *« des pas-à-pas pour les tâches
courantes, chacun relié au bon outil »*). Six recettes : **un nouvel habitant** (« 29:53 » : son événement et son image, sa fiche, ses mots, l'essayer, le poser, le relire,
une version), **un boss avec sa phase 2** (sa troupe : la créer, la page « PV de l'ennemi » qui « Transforme » — en « Moment », attrapée —, Immortel s'il parle avant de
tomber, ses balises, l'essayer, le poser, sa place dans la courbe ; des phases tenues par un plugin — `<Meca…>`, `<Phases>`, `<Mahoraga>`, `<Chant>` — comptent), **une
région** (la carte hors atelier, une entrée, une sortie, ses combats, ses habitants, s'y promener, la courbe), **une quête** (définie, ses objectifs, donnée, finie, aucun signe,
ses deux moments), **une compétence** (créée, sa formule se compile — vide : elle fait 0 —, une classe l'apprend, son type ouvert — sinon invisible —, ses dégâts, en combat),
**mettre le jeu en ligne** (RPG Maker fermé, le médecin, une version, GitHub, publier). Chaque étape : ce qu'on fait, **où cliquer dans RPG Maker**, **le piège** déjà
rencontré ici (« Traitement du combat » en combat, la page « Moment », « Soigner » qui retire Immortel, supprimer une carte et ses filles, le type jamais ouvert, la formule
soustraction…), le bouton vers l'outil du Studio (avec ce qu'on fabrique : `/arene?troupe=n`, `/habitants?cle=29:53` — la page des habitants ouvre maintenant une fiche par son
adresse —, `/relire?source=carte:29:53`…). Ce qu'on fabrique se donne à la recette (une troupe, une carte, « 29:53 », une quête, une compétence ; la liste propose), et **chaque
étape se vérifie sur le projet** quand elle le peut (✅ fait, ⭕ à faire et pourquoi, ⏳ en attente de ce qu'on fabrique) ; une étape qu'on ne peut pas vérifier se coche à la
main (☐ / ☑, dans **`studio/recettes.json`**, par recette et par chose fabriquée ; une étape vérifiée ne se coche pas). Rien d'autre n'est écrit. `/recettes?id=boss&valeur=92`.
Vu en le faisant — **à JOKO** : « Relève-toi. » (98) a maintenant une formule **vide** (type « PV rendus » : 0, ou NaN selon le moteur) et aucune classe ne l'apprend.
Banc : `navigateur/les_recettes_du_studio.js` (27 contrôles, sur une copie : la liste et trois refus, Mathurin, un habitant planté pas à pas jusqu'à cinq lignes attrapées par
le relecteur puis corrigées, un boss planté — sans phase 2, à 50 %, en « Moment », posé dans la Ville, à l'étape 3 depuis la Caverne —, le Marécage puis un combat planté, le
Bras de fer, « Relève-toi. », la quête des chauves-souris, les coches et deux refus, la page — par son adresse, une valeur tapée, une coche cliquée ; le vrai projet intact).
(`les_recettes.js` est un autre banc : il fait tourner les événements communs ✎.)

**🔎 Chercher partout (Ctrl+K) et le nouvel accueil** (`studio/chercher.js`, `studio/pages/recherche.js`, `studio/pages/accueil.html`, 2026-12-11 ; JOKO, dans l'ordre des outils).
**Ctrl+K** (⌘K, ou « / » hors d'une case où l'on écrit) sur **n'importe quelle page du Studio** — le serveur ajoute `recherche.js` à chaque page de `studio/pages` (même celles sans
`commun.js`, et celles qui viendront) — ouvre une recherche ; ↑ ↓, Entrée (Ctrl+Entrée : un nouvel onglet), Échap. Elle trouve, sans accents ni majuscules (« keveratus » →
Kevératus ; un nombre trouve le numéro de chaque genre) : **les outils** (lus sur les cartes de l'accueil : un outil ajouté y est), **les recettes**, **le jeu** par l'index de « Où
c'est utilisé ? » — une troupe mène à l'arène, un objet / une arme / une armure au butin, une carte aux cartes, le reste (ennemis, compétences, états, interrupteurs, variables,
événements communs, héros, classes, animations) à « Où c'est utilisé ? » —, **les habitants** (la ligne « ◆ FICHE » ou « ◆ HABITANT » des cartes du jeu → leur fiche,
`/habitants?cle=`), **les quêtes**, **les notes du carnet**, **les articles du guide** (CLAUDE.md → `/manuel?article=n`) et, à partir de 4 lettres, **une phrase que dit le jeu**
(→ le script de l'événement au relecteur). `GET /api/chercher?q=` (~100 ms), `/api/chercher/outils`. « Où c'est utilisé ? » cherche aussi sans accents. Trouvé en le faisant : les
nouveaux outils (`courbe.js`, `recettes.js`, `chercher.js`) reconfiguraient les autres à chaque appel, ce qui vidait leurs caches (une recherche à 600 ms) : un module déjà réglé
sur le même projet n'est plus reconfiguré. **L'accueil** : la barre de recherche ; **le tableau du jour** (ce qui t'attend — à trancher et pas fait —, les demandes à Claude, les
fichiers pas encore dans une version, les versions pas encore sur GitHub, les erreurs et les gels notés par le jeu ; chacun mène à son outil) ; **récemment** (les derniers outils
ouverts, gardés dans le navigateur) ; puis les 25 outils **en six groupes** — Pour commencer, Le monde et ses gens, Les combats, Essayer et réparer, Images et sons, Le projet —
leur texte sur trois lignes, entier au survol. Banc : `navigateur/chercher_partout.js` (24 contrôles, sur une copie : la recherche — sans accent, un numéro de chaque genre, un
habitant, un outil, une phrase de Mathurin, un article, une recette, rien —, un habitant et une quête plantés trouvés puis retirés, chaque carte de l'accueil mène à une page et
chaque outil du serveur a sa carte, les 26 pages portent la recherche, Ctrl+K sur les plugins mène à la fiche de Mathurin, « / » et Échap sur une page sans `commun.js`, « / »
dans une case s'écrit, l'accueil — six groupes, le tableau du jour, récemment, la barre ; le vrai projet intact). **Un outil neuf** : sa carte sur l'accueil, dans un groupe (le
banc le vérifie).

**📼 Le magnétoscope** (`/magnetoscope`, `studio/magnetoscope.js`, `studio/pages/magnetoscope.html`, 2026-12-11 ; JOKO, dans l'ordre des outils, en dernier, **en version limitée** : les cartes et les dialogues, pas les combats). On joue le vrai jeu dans la page (un départ d'🧪 Essayer, ou la nouvelle partie) : il enregistre **les touches tenues à chaque pas de logique** (une mise à jour de la scène, pas une image affichée : le moteur rattrape le temps par pas fixes, le rejeu ne dépend donc pas de la vitesse de la machine), au clavier seulement (la souris est coupée pendant l'enregistrement). Pour que deux passages soient les mêmes : **le hasard a une graine** (posée avant la nouvelle partie : le temps qu'il fait se tire là), **la logique attend qu'une image soit chargée** (10 s au plus, puis elle continue et le dit), les manettes sont ignorées, et au rejeu le vrai clavier ne compte pas. Tous les 15 pas, **un repère** : la scène, la carte, la case et la direction, le message à l'écran, les interrupteurs, les variables, l'or. **⏹ Arrêter et garder** (`studio/enregistrements/<nom>.json`, avec l'empreinte de chaque fichier de `data/`, `js/plugins.js` et `js/plugins/`) ; refusés : sans nom, un nom déjà pris (sauf à remplacer), un nom avec `\ / : * ? " < > |`, rien de joué. **▶ Rejouer** (×1, ×2, ×4) : le même départ, la même graine, les touches remises pas par pas ; le premier repère qui diffère est dit (« La partie diverge à 6,8 s (repère 27) : la case (y) », le tableau à l'enregistrement / au rejeu, un lien vers la case dans 🗺 Les cartes et « 🧪 Démarrer là »), ou **le plantage** (le message de l'écran d'erreur, « Failed to load: img/pictures/… », et le haut de la pile), ou « Identique » ; puis **ce qui a changé dans le projet depuis l'enregistrement** (« Carte 29 « Ville Forestière » (changé) », « Plugin X (changé) »). Le dernier rejeu est gardé avec l'enregistrement (son verdict dans la liste). Un combat qui commence arrête l'enregistrement (« le magnétoscope ne rejoue pas les combats ») ; au rejeu, un combat qui n'y était pas est une divergence. 🗃 range un enregistrement dans `studio/enregistrements/_archive` (rien n'est effacé). Rien n'est écrit dans le jeu. Banc : `navigateur/le_magnetoscope.js` (18 contrôles, sur une copie : enregistré par la page devant Mathurin — lui parler, marcher —, quatre refus, rejoué identique à ×1 et ×4, un rocher planté sur le chemin (il diverge à la bonne case) et un loin du chemin (identique), une image introuvable sur le chemin (il plante), ranger ; le vrai projet intact).

**💬 Les dialogues en bulles** (`/dialogues`, `studio/dialogues.js`, `studio/pages/dialogues.html`, 2026-12-11 ; JOKO, dans l'ordre des outils, en dernier : *« chaque message est une bulle, chaque choix une fourche »*). Les pages qui parlent (un message ou un choix : ~1 700, cartes, événements communs, troupes ; les ateliers cachés sauf à les cocher), cherchées sans accent, mot par mot. **L'arbre** : une page est lue en commandes, leurs lignes de suite (401, 405, 408, 655…), leurs branches (402 / 403 d'un choix, 411 d'un « Si », 601-603 d'un combat ; seuls 102, 111, 112 et 301 en ont) et leur fin (404, 412, 413, 604) ; une indentation que MV n'aurait pas écrite est gardée telle quelle — **les 6 469 pages du jeu se réécrivent à l'identique**. **Le schéma** : chaque message est une bulle (son visage, son texte, une ligne par ligne), chaque choix ou « Si » une fourche en colonnes (le « Si » dit sa condition), les autres commandes une ligne grise ; ⠿ glisse une bulle n'importe où dans la page (une autre branche aussi), ＋ en ajoute une, ✕ l'ôte, le texte d'un choix se change, « ＋ un choix » en ajoute un (6 au plus, sa branche vide) ; le relecteur sous chaque bulle (`Relire.verifierTexte`, relu pendant qu'on écrit), et plus de 4 lignes dites. **La boîte** (👁, à droite) : dessinée comme le jeu — le visage (img/faces), le nom de YEP (`\n<Nom>`), les couleurs `\C[n]` lues dans Window.png, `\N`, `\P`, `\V`, `\I` (IconSet), le fond et la position ; les lignes au-delà de 4 « jetées par YEP » en rouge, une ligne trop longue « TexteQuiTient la coupera ». **Poser** : seuls les messages et les choix changent — le serveur compare la page sans ses messages (et sans les textes des choix, sans les choix neufs restés vides) avant et après : une commande touchée est refusée ; refusé aussi tant que `RPGMV.exe` tourne, si la page a changé depuis qu'on l'a ouverte, un message sans ligne, un choix sans texte, plus de 6 choix, un visage hors de 0-7 ; une copie avant (Sauvegardes du Studio\dialogues), **seule la ligne de l'événement change** dans le fichier (sinon le fichier entier dans la forme de RPG Maker), un lot que « ↶ Annuler » défait (ici ou dans le panneau, `panneau.annulateurs.dialogue`). Le brouillon reste dans le navigateur (repris au rechargement, oublié si la page a changé). « 🧪 Essayer devant lui » (`/essayer?carte=&x=&y=`, la case sous l'événement), « 📖 Le script » (le relecteur). **⚠ Une page écrite par un outil des bancs** (« Généré par bancs/outils/… », ou une « ◆ SCÈNES ») le dit en haut : ce qu'on y pose sera réécrit la prochaine fois que l'outil tourne — pour un habitant, ses mots se retouchent dans 🏘 Les habitants (gardés à part, `/habitants?cle=`). `/dialogues?source=carte:29:53:1` (ou `ce:58`, `troupe:92:1`) ouvre une page. Vu en le faisant : deux pages de la carte 57 (év. 6 et 7) ont un message mal indenté dans le « Sinon » d'un « Si » (au niveau du « Si ») — gardé tel quel. Banc : `navigateur/les_dialogues.js` (31 contrôles, sur une copie : toutes les pages réécrites à l'identique, un événement planté et posé — la liste attendue à l'indentation près, une seule ligne de la carte —, huit refus, annuler à l'octet près, la page — écrire, l'aperçu, le brouillon repris, glisser une bulle dans une autre branche, un choix de plus, poser, annuler, l'avertissement de Mathurin —, le vrai projet intact).

**👑 L'atelier de boss** (`/boss`, `studio/boss.js`, `studio/pages/boss.html`, 2026-12-11 ; JOKO, dans l'ordre des outils, en dernier : *« La vie d'un boss sur une frise »*). Les troupes de boss (un membre `<Boss>`, `<Meca…:>`, `<Phases:>`, `<Mahoraga>`, `<IA:>`, `<Chant…:>`, `<Personnage>`, rang S, ou « boss » dans son nom). **La frise**, de ses PV pleins à 0 % : 📄 chaque page de sa troupe à son seuil de PV d'ennemi (ce qu'elle fait de plus parlant : la transformation, un message), 🧩 les seuils que tient un plugin (MahoragaBoss : la Bête à `seuilBete`, le Sceau à `seuilSceau` ; LeChant : `<Chant seuil:>` ou son réglage, puis tous les n tours ; `<MecaNombre:>` dit à part), ★ les actions qui ne partent que sous un seuil (la bande de leurs bornes) ; un clic mène à la page ou à l'ennemi ; les pages au tour, à un interrupteur ou sans condition sont dites « hors de la frise ». **Les pages** : leurs conditions en clair, ce qu'elles font (Transformer — l'ennemi suivant est ajouté avec ses actions —, états, Soigner, PV, message, musique, interrupteurs, événement commun, commande de plugin, script…) et les pièges déjà rencontrés : « Traitement du combat » qui ne fait rien en combat, une page « Moment » avec un message, une page « à 0 % » sans Immortel posé par une page de la troupe. **Lui** : son image, ses PV en jeu (le rang de l'arène), ses actions (priorité, condition), ses balises avec le texte du panneau ou les plugins allumés qui les lisent. **Modifier** (le reste se fait dans RPG Maker, le panneau ou la base) : la priorité d'une action (1-9), les bornes d'une condition de PV ou de PM (en %), le seuil de PV, la portée et le tour d'une page ; un brouillon (jaune), « 💾 Enregistrer » comme la base — refusé tant que `RPGMV.exe` tourne, si une valeur a changé depuis qu'on l'a ouverte, une borne basse au-dessus de la haute, un champ que la page n'a pas (un tour sur une page sans tour) ; une copie avant (Sauvegardes du Studio\boss), Enemies.json et Troops.json réécrits dans la forme de RPG Maker (une ligne bouge par fiche), un lot que « ↶ Annuler » défait (ici ou dans le panneau, `panneau.annulateurs.boss`). « ⚔ L'essayer dans l'arène » (`/arene?troupe=n`). `/boss?troupe=92` ouvre une troupe. Vu en le faisant : ordo (559) a une page « à 0 % » sans Immortel — elle ne se joue jamais (elle ne fait que baisser la musique) : à JOKO. Banc : `navigateur/latelier_de_boss.js` (35 contrôles, sur une copie : Ardélia, Kevératus et ordo sur la frise, une troupe plantée et ses trois alertes, puis leurs contre-épreuves, écrire et sept refus, annuler à l'octet près, la page — une priorité changée, enregistrée, annulée —, le vrai projet intact).

**Le Studio sur le réseau** (`STUDIO_RESEAU.bat`, `studio/reseau.js`, 2026-12-11 ; JOKO : *« Je peux pas l'ouvrir en dehors de mon pc principale http://localhost:8765/ »*, puis *« Oui fais le lanceur réseau avec le code »*). `STUDIO.bat` ne répond toujours qu'à son PC (127.0.0.1). `STUDIO_RESEAU.bat` (`STUDIO_RESEAU=1`) écoute aussi le réseau de la maison et affiche dans sa fenêtre l'adresse (`http://192.168.…:8765/`) et un **code** (« XXXX-XXXX », sans 0/O ni 1/I/L) : son PC entre sans rien, un autre appareil tape le code une fois (cookie HttpOnly, SameSite=Strict, 30 jours) ; l'API répond 401 et le reste renvoie vers `/code` (la page du code ; `/connexion` était la sienne jusqu'au 2026-12-14, c'est maintenant celle des comptes) ; cinq codes faux en dix minutes : il attend ; le code reste d'un lancement à l'autre, `STUDIO_RESEAU.bat nouveau` en tire un autre (les appareils entrés le retapent). Code et jetons dans `studio/reseau.json`, **ignoré par git**. Pour tous les modes, un nom d'hôte qui n'est ni localhost, ni une adresse IP, ni un nom Tailscale (`.ts.net`) est refusé (un site piégé qui ferait pointer son nom sur le PC). Hors de la maison : un réseau privé comme Tailscale, sur le PC et le téléphone, à installer par JOKO s'il le veut (pas fait). Un Studio déjà lancé sans le réseau : le lanceur dit de fermer sa fenêtre. Windows demande une fois d'autoriser Node.js (« Réseaux privés »). Banc : `navigateur/le_studio_en_reseau.js` (37 contrôles, ⑨ avec les comptes).

**👥 Le Studio à plusieurs** (`/comptes`, `studio/acces.js` — le portier —, `studio/pages/comptes.html`, `connexion.html`, `jouer.html`, `acces.js`, `studio/partager.js`, 2026-12-14 ; JOKO : *« travailler avec le studio avec d'autres personnes en même temps et en plus sur d'autres ordinateurs »*, puis *« Tailscale Funnel »* — le jeu est aussi **son projet de bac** —, *« 2 PC principales, puis les PC administrateurs avec les autres du groupe, et les PC joueurs avec les joueurs »*, *« d'abord fais […] après que tu m'expliques tout »*). **Ce PC** (le navigateur du PC du Studio, `http://localhost:8765`) entre sans mot de passe, en chef, comme avant ; « ce PC » = la connexion vient de 127.0.0.1, l'adresse tapée est localhost, **aucun relais** (ni X-Forwarded-*, ni `Forwarded`, ni en-tête `Tailscale-…`) — Funnel relaie depuis la même machine mais garde l'adresse `….ts.net` et ajoute X-Forwarded-For : ce n'est pas ce PC. Tout autre chemin se connecte (`/connexion`) ; **sans aucun compte, rien n'entre de l'extérieur**. **Quatre rôles** (des comptes, pas des PC : JOKO entre en chef sur son 2ᵉ PC) : **chef** tout ; **admin** modifier dans tous les outils et enregistrer une version — pas publier (`/api/publier/…`), ni envoyer / récupérer / revenir / défaire sur GitHub (`/api/versions/…`), ni les comptes ni le partage ; **visiteur** (le jury) tout voir, aucun POST (« 👁 Lecture seule ») ; **joueur** `/jouer` (le jeu dans une page) et les fichiers du jeu seulement (`/jeu/index.html`, `js/`, `data/`, `img/`, `audio/`, `fonts/`, `icon/`, `movies/`, `css/`) — pas le Studio, pas de spoil. Le portier vérifie **à un seul endroit**, à l'entrée de `serveur.js` (`acces.qui`, `acces.autoriser`), avant tout outil ; une page refusée mène à la connexion (avec `retour`) ou à `/jouer`, une API répond 401 / 403. **Jamais servis, même au chef, même par ce PC** : un chemin dont un morceau commence par un point (`.git`, `.gitignore`), `studio/comptes.json`, `studio/sessions.json`. **Les comptes** (`studio/comptes.json`, **dans .gitignore**) : nom (2-30 caractères, sans `< >`), rôle, et l'empreinte du mot de passe (scrypt + un sel par compte ; 8 caractères au moins) ; « ⏸ Fermer » au lieu de supprimer (rouvrable), le dernier chef ne se ferme ni ne se rétrograde ; changer le mot de passe ferme ses connexions, changer le rôle les suit. **Se connecter** : un cookie `studio_session` (HttpOnly, SameSite=Lax, Secure derrière HTTPS), 12 h, 30 jours avec « se souvenir de moi » ; `studio/sessions.json` (gitignoré) garde l'empreinte des jetons, jamais le jeton, pour qu'un redémarrage du Studio ne déconnecte personne ; 5 mauvais mots de passe pour un nom depuis une adresse : une minute d'attente. **Qui a fait quoi** : chaque lot de `studio/historique.json` porte `qui` (« Ce PC » ou le nom du compte ; le panneau l'affiche « 👤 Léa ») — `AsyncLocalStorage` garde la personne avec sa requête jusque dans les rappels (`acces.lier` dans `lireCorps` : le corps d'une requête arrive par des événements, qui la perdaient). **Qui est connecté** : `acces.js` (le badge, ajouté par le serveur à chaque page comme `recherche.js`, pas à la connexion ni à `/jouer`) dit « 👤 Léa · 👥 3 », « ⚠ JOKO aussi ici » quand un autre est sur la même page, la liste (qui, sur quelle page, un lien), « Se déconnecter » ; il signale sa page toutes les 20 s (`/api/acces/presence` ; « connecté » = vu dans la minute). **Avec le lanceur réseau** (`STUDIO_RESEAU.bat`, fait le 2026-12-11 par une autre session, mêlé le 2026-12-14) : un appareil de la maison qui a tapé le code du Studio entre **en chef** (« Appareil de la maison », `reseau.appareil`), comme avant ; sans aucun compte, le code fait tout comme avant ; avec des comptes, un appareil sans rien va à `/connexion` (les comptes), qui propose « Entrer avec le code du Studio » (`/code`) ; le code ne vaut que sur le réseau de la maison (par Funnel, `/code` mène à la connexion). La vérification du nom d'hôte de `reseau.js` (un site piégé, « DNS rebinding ») passe avant le portier, dans tous les modes. **Le partage** : Tailscale Funnel — `tailscale funnel --bg 8765` (l'adresse `https://<pc>.<tailnet>.ts.net`, HTTPS, la même tant que le PC garde son nom), fermé par `tailscale funnel --bg 8765 off` (sinon `funnel reset`) ; refusé tant qu'aucun compte n'existe ; dans la page des comptes (« 🌐 Ouvrir le partage », l'adresse à copier, ce que dit Tailscale) ou `STUDIO.bat partager` / `STUDIO.bat fermer-partage`. Tailscale est cherché dans `C:\Program Files\Tailscale\tailscale.exe` puis le PATH (`STUDIO_TAILSCALE` pour un banc) ; il est installé sur le PC de JOKO depuis le 2026-12-14 (1.106.5, connecté). **À JOKO** : autoriser Funnel pour son PC dans la console de Tailscale (la première fois que le partage s'ouvre, Tailscale donne le lien), puis créer les comptes. Limites dites : le partage ne vit que tant que le PC est allumé et le Studio lancé ; le brouillon du jeu d'essai du panneau est un seul pour tout le Studio ; RPG Maker fermé pendant que d'autres enregistrent (le Studio refuse déjà). **Pas encore** : le serveur allumé en continu (JOKO : *« je vais devoir le mettre dans un serveur pour que je fasse tourner en boucle même quand mon PC est éteint »*) — un VPS, à lui de le choisir et de le payer ; le portier y sert tel quel. **JOKO veut apprendre** (*« si on me posait des vraies questions, je pourrais quasi rien dire »*) : ce chantier lui sera expliqué en entier (ou refait avec lui) — le cours a commencé par « comment le serveur répond à une page ». `acces.qui / autoriser / connexion / poserCompte / listeComptes / presence / connectes / partageEtat / partageOuvrir / partageFermer / lier / nomCourant`. Banc : `navigateur/le_studio_a_plusieurs.js` (36 contrôles à l'origine — 50 avec les deux portes, plus bas —, sur une copie, les comptes dans un dossier à part, « l'extérieur » = l'adresse ts.net et X-Forwarded-For : ce PC sans mot de passe, l'extérieur sans compte refusé, quatre refus de compte, aucun mot de passe en clair, ce PC « imité » trois fois, le blocage après 5 essais, chaque rôle et ses refus, l'historique « Léa » annulé par le chef, les secrets, qui est connecté, fermer / changer / sortir, Tailscale absent, et la page — Léa entre par « Funnel », voit qui d'autre est sur la carte, sort ; le jury en lecture seule ; un compte créé par la page ; le vrai projet intact). `chercher_partout` ne demande plus la recherche à la connexion ni à `/jouer`. Vu en le faisant, à JOKO : dans le panneau, « 🔎 Vérifier » lit un banc qui échoue comme « fini » (`start /b /wait /low /affinity 3` rend toujours le code 0 : la contre-épreuve de `le_panneau_des_plugins` ⑧ échoue — la même chose avant ce chantier).

**🔐🌐 Les deux portes et le compte de Claude** (`studio/acces.js`, `studio/serveur.js`, `studio/partager.js`, `studio/pages/comptes.html`, 2026-12-14 ; JOKO, sur Tailscale et Funnel : *« avoir les deux, bah du coup séparés, ou un truc genre vraiment fusionné mais bien trouvé […] qui peut vraiment m'aider moi et les autres. Même toi aussi »*, puis, sur la proposition : *« Oui, fais-les »*). **Un seul Studio, deux portes, les mêmes comptes.** **🔐 La porte privée** : Tailscale **Serve** (`tailscale serve --bg --https=8443 http://127.0.0.1:8766`, l'adresse `https://<pc>.<tailnet>.ts.net:8443/`), seulement les appareils du réseau Tailscale de JOKO ; le Studio y écoute sur un **second écouteur** (`PORT + 1`, 8766, `STUDIO_PORT_PRIVE`, toujours 127.0.0.1 ; `serveurPrive`), et chaque requête porte sa porte (`req.porte`). Tailscale y dit qui arrive (`Tailscale-User-Login`, `Tailscale-User-Name` — un nom à accents encodé RFC 2047, `acces.decoder`) : **relié à un compte** (le champ `tailscale` du compte, son adresse de connexion Tailscale, un compte Tailscale pour un seul compte), il entre **sans mot de passe ni cookie** (`via: 'tailscale'`) ; pas relié, il est « vu à la porte privée » (`acces.lesInconnus`, la page des comptes le relie en un clic) et peut entrer avec un mot de passe ; la connexion lui dit que Tailscale le reconnaît. **🌐 La porte publique** : Tailscale **Funnel** (`tailscale funnel --bg --https=443 http://127.0.0.1:8765`, `https://<pc>.<tailnet>.ts.net/`), internet, mot de passe ou clé ; **l'identité Tailscale n'y est jamais lue** (personne d'internet ne se fait passer pour un membre : un seul écouteur relaie chaque porte) ; elle refuse de s'ouvrir tant qu'aucun compte n'a de mot de passe. Un compte peut avoir un mot de passe, un compte Tailscale, une clé, ou plusieurs. **Ouvrir / fermer** : la page des comptes (une carte par porte : ouverte ou fermée, l'adresse, « Ouvrir », « Fermer », copier ; l'état lu dans `tailscale serve status --json` et `tailscale status --json` — le nom du PC, connecté ou non) ; quand Tailscale répond « Serve / Funnel is not enabled on your tailnet » avec un lien, la page le montre (« → Activer sur Tailscale ») et l'API rend `lien` (409) ; `STUDIO.bat partager` ouvre la privée, puis la publique s'il y a des mots de passe ; `STUDIO.bat fermer-partage` les deux ; `node studio/partager.js ouvrir|fermer|etat [privee|publique]`. Routes : `/api/acces/partage`, `/partage/ouvrir/privee`, `/partage/fermer/publique`… (sans porte : la publique). Le badge dit par où chacun est entré (🏠 ce PC, 🔐, 🌐). **Mesuré le 2026-12-14** sur le PC de JOKO : Tailscale 1.106.5, connecté (le PC `desktop-06f7hs1`), **Serve pas encore activé** sur son réseau (`serve` répond « not enabled », avec le lien) — **à JOKO** : l'activer (et Funnel) depuis la page des comptes, une fois ; rien n'a été changé dans son Tailscale. **🤖 Le compte de Claude** : le rôle **assistant** (tout voir ; lancer `/api/medecin/bancs`, `/api/medecin/chasse`, `/api/panneau/verifier`, `/api/panneau/arreter` — ils travaillent sur des copies ; rien d'autre en écriture) ; « 🔑 Une clé pour Claude » crée le compte « Claude » s'il n'existe pas et une clé `studio_` + 48 caractères, **montrée une fois** (gardée en empreinte sha256, avec son début), avec un message prêt à me donner ; « Retirer la clé » la tue tout de suite ; le chef peut le passer admin. **Pour moi, dans une session à laquelle JOKO donne la clé** : par la porte publique (l'adresse est dans son message), chaque requête avec l'en-tête `Authorization: Bearer <clé>` ; **la clé ne s'écrit dans aucun fichier, aucun commit, aucun mémoire** ; ce qui sert : `GET /api/acces/moi` (qui je suis), `/api/panneau/demandes` (les demandes du groupe, avec leur auteur), `/api/medecin`, `/api/erreurs`, `/api/attend`, `/api/chercher?q=`, `/api/references?genre=&id=`, `/api/relire`, `/api/versions` (ce qui n'est pas encore enregistré), `/api/projet` ; `POST /api/medecin/bancs` puis `GET /api/panneau/tache?id=` ; la porte et la clé ne vivent que tant que son PC est allumé et la porte ouverte. **Les demandes disent qui** : « Ce que Léa veut » (ce PC et un appareil de la maison : « JOKO »). Banc : `navigateur/le_studio_a_plusieurs.js` (**50 contrôles** : ⑬ la porte privée — un membre pas relié, relié, les mêmes en-têtes par la porte publique refusés, Zoé sans mot de passe, un Tailscale pour deux comptes refusé, un mot de passe à la porte privée —, ⑭ la clé — lire, vérifier, quatre refus, une fausse, retirée, une demande signée —, ⑮ les portes avec un faux Tailscale qui répond comme le vrai — l'état, « pas encore activé » et son lien, activé : chaque porte relaie vers son écouteur, fermer l'une laisse l'autre, un admin n'ouvre rien —, la page : la clé et son message). Vu en le faisant, à JOKO : `le_panneau_des_plugins` plante une fois sur deux au rechargement de la page des plugins (« load » au-delà de 30 s, bridé) — la même chose sur la version d'avant les deux portes.

**G Continuer avec Google** (`studio/google.js`, `studio/pages/connexion.html`, `comptes.html`, 2026-12-25 ; JOKO : *« Met une connexion rapide par mails Google au studio »*, *« Comme ça je peux y aller sur mon téléphone »*). Sur la page de connexion, **« Continuer avec Google »** : Google demande quel compte, la personne entre sans taper de mot de passe (le même cookie de session ; « se souvenir de moi » 30 jours, retenu dans le navigateur). **Seulement une adresse reliée à un compte** (le champ `google` du compte, comme `tailscale` ; le bouton **G** de chaque compte, ou à la création ; un compte peut n'avoir que Google) : une adresse inconnue **n'entre pas** — elle est notée (« Vus à la connexion Google », un clic la relie) ; rien ne crée de compte tout seul. Le chemin : OAuth 2.0 « code d'autorisation » (OpenID Connect) avec **PKCE** — `/api/acces/google/debut` (un état au hasard, 10 minutes, une seule fois, lié à ce navigateur par un cookie `studio_google` HttpOnly), Google, puis `/api/acces/google/retour` : le code échangé **directement auprès de Google**, en HTTPS, avec le secret du client ; l'identité vérifiée (pour notre client — `aud` —, de Google — `iss` —, pas périmée, le même nonce, `email_verified`). Délier une adresse ferme ses connexions par Google (pas celles par mot de passe) ; fermer le compte, toutes. **Où** : Google n'accepte que l'HTTPS ou `http://localhost` — l'adresse Tailscale du Studio (les deux portes : `https://<pc>.ts.net/…` et `…:8443/…`) et ce PC ; par une adresse de la maison (`http://192.168…`), le bouton n'est pas proposé. La porte publique peut s'ouvrir avec un compte relié à Google seulement. **Le réglage** : l'ID et le secret d'un « ID client OAuth » (Application Web) de Google Cloud, collés par le chef dans 👥 Les comptes (le secret n'est jamais rendu), gardés dans **`studio/google.json`** — ignoré par git, jamais servi (comme `comptes.json`, `sessions.json`, `reseau.json`) ; la page donne les adresses de retour à copier chez Google et les étapes. **À JOKO** : créer le client OAuth chez Google (une fois, avec son compte Google : je ne crée ni ne colle de secret), le publier (sinon seules les « adresses test » entrent), coller l'ID et le secret, relier son adresse à son compte chef ; et pour le téléphone sans Tailscale, ouvrir la porte publique (Funnel, pas encore activé sur son réseau Tailscale, plus haut). Pas essayé contre le vrai Google ici (pas de client OAuth) : le banc joue un faux Google qui répond comme lui. `Google.configure / etat / poser / debut / retour / adresseRetour / verifierIdentite / lesInconnus` ; `STUDIO_GOOGLE`, `STUDIO_GOOGLE_AUTH`, `STUDIO_GOOGLE_TOKEN` pour un banc. **La connexion directe** (JOKO, même jour : *« même connexion directe aussi »*) : un navigateur entré par Google garde `studio_google_vu` (un an, rien de secret : « déjà venu ») ; la fois d'après, la page de connexion repart seule chez Google **en silence** (`?silencieux=1` → `prompt=none`) et revient entrée, sans un clic ; si Google veut un clic (plus connecté à Google, choisir un compte : `login_required`…), la page reste avec le bouton (`?google=cliquer`, sans message, pas de boucle) ; annuler à la main ou se déconnecter du Studio retire « déjà venu ». Banc : `navigateur/la_connexion_google.js` (39 contrôles — ⑨ la connexion directe, 7 — ; un faux Google sur ce PC : pas réglée, le réglage et cinq refus, google.json ni servi ni dans git, relier et deux refus, le chemin entier de l'extérieur — l'ID, le retour en HTTPS, l'état, le nonce, PKCE, jamais le secret ; Léa entre, 30 jours, Secure, « via google », la carte d'où elle venait —, onze contre-épreuves — l'état rejoué, un autre navigateur, un état inventé, annulé, un jeton pour une autre application, d'un autre émetteur, périmé, au mauvais nonce, une adresse pas vérifiée, un mauvais PKCE, un compte fermé —, une adresse inconnue notée puis reliée, l'adresse de la maison, la porte privée, ce PC, délier, la page dans un vrai navigateur — le bouton, Léa sur la carte 29, l'inconnu, la page des comptes ; le vrai projet intact). `le_studio_a_plusieurs` (50) et `le_studio_en_reseau` (37) passent.

**🔗 Le lien du chef** (`studio/acces.js`, `studio/pages/entrer.html`, 2026-12-25 ; JOKO : *« un lien exclusif pour me connecter sans mot de passe, juste moi »*). **Un seul** lien, pour un compte **chef** ouvert : `https://<le Studio>/entrer#<secret>` fait entrer en chef, sans mot de passe, 30 jours (`via: 'lien'`), et il **resert** (un favori sur le téléphone). Le secret (43 caractères) est **après le « # »** : le navigateur ne l'envoie jamais au serveur ni à Tailscale ; la page `/entrer` (nue, comme la connexion) le lit, l'efface de la barre d'adresse, l'envoie une fois (`POST /api/acces/lien`). Gardé en empreinte (`lienEmpreinte`, sha256), **montré une fois** (👥 Les comptes → « 🔗 Créer mon lien » : celui de la porte publique, de la porte privée, de ce PC, à copier) ; l'état dit quand il a servi et combien de fois, jamais le secret. Un nouveau lien remplace l'ancien et ferme ce qu'il avait ouvert ; « Couper le lien » aussi ; un compte qui n'est plus chef, ou fermé, n'entre plus par lui (redevenu chef, il remarche). Pour qui : le chef connecté avec son compte ; depuis « Ce PC », le seul compte chef, ou la page demande lequel. Cinq liens faux d'une adresse : une minute d'attente. Un admin ne le crée ni ne le voit. ⚠ Qui a ce lien entre comme JOKO : ne le donner à personne. Routes : `/api/acces/lien` (public), `/lien/etat`, `/lien/nouveau`, `/lien/couper` (chef). Banc : `navigateur/le_lien_du_chef.js` (24 contrôles, sur une copie : pas de chef pas de lien, qui le crée, l'empreinte seule, entrer de l'extérieur, trois refus et l'attente — une autre adresse n'attend pas —, il resert, un nouveau qui tue l'ancien et ses connexions — pas celle par mot de passe —, plus chef / fermé / redevenu chef, coupé, deux chefs, la page — entré, le secret dans aucune demande au serveur ni dans la barre, un lien faux —, la page des comptes, le vrai projet intact). `chercher_partout` (24) et `la_barre_du_studio` (12) savent que `/entrer` reste nue ; `le_studio_a_plusieurs` (50), `la_connexion_google` (39) passent.

**☰ La barre du Studio** (`studio/pages/barre.js`, 2026-12-14 ; JOKO : *« améliorer au maximum [le Studio] pour déjà visuellement ce soit bien »*, puis, sur seize idées proposées (la recherche : GDevelop, Construct, LDtk, Yarn Spinner, les outils MV / MZ d'itch.io) : *« Oui, cet ordre »* — 1 la barre, 3 le changement en direct, 2 le débogueur, 9 Apprendre, puis 5, 6, 12, 11). Ajoutée par le serveur à chaque page (`BARRE`, comme `recherche.js` et `acces.js` ; pas à la connexion ni à `/jouer`). **☰ dans l'en-tête, ou Ctrl+B** : un tiroir par-dessus la page, chaque outil de l'accueil **lu sur l'accueil** (ses groupes, ses icônes : un outil neuf y est tout seul), la page où l'on est surlignée, « 🕘 Récemment » (`studio.recents`, ceux de la recherche), un filtre sans accents (Entrée ouvre le premier, Échap ferme) ; **⭐ épingler** un outil : il passe en tête du tiroir et dans l'en-tête de chaque page (Alt+1…9) ; **📌 la garder ouverte** : la page se décale de 264 px, et chaque élément fixé de la page avec elle (la barre du bas de l'atelier de boss : 280 → 544 px) — sauf ce qu'une page place elle-même (un `style.left` : une bulle à la souris) ; **⚙ la personnalisation** : huit couleurs d'accent (chacune a sa teinte claire et sombre ; `--accent-doux` mélangé au fond), le thème (comme Windows / clair / sombre : les deux palettes de `studio.css` reposées sur `:root`), la taille du texte (13-16) ; ↺ rend le violet. Tout est dans ce navigateur (`localStorage` « studio.perso ») : chacun le sien. Un `<style id="perso-studio">` posé dès que le script tourne. `BarreStudio.ouvrir / fermer / basculer / perso / outils / decaler / _regler`. Pourquoi un tiroir et pas une colonne toujours là : six pages ont des éléments fixés au bord gauche (le bas de l'atelier de boss, des dialogues, du panneau) ; les pousser tout le temps aurait cassé leur mise en page. Banc : `navigateur/la_barre_du_studio.js` (12 contrôles : les 30 pages et les deux qui n'en ont pas, le tiroir — 29 outils, 6 groupes —, le filtre et Entrée, épingler et Alt+1, la personnalisation gardée d'une page à l'autre et ↺, gardée ouverte — la barre du bas décalée, la bulle non —, aucune erreur).

**🔄 Le changement en direct** (`studio/direct.js`, `studio/pages/direct.js`, 2026-12-14 ; la n° 3 des idées pour le Studio, JOKO : *« Oui, cet ordre »* ; l'idée vient du « live preview » de GDevelop). Le jeu servi par le Studio (`/jeu/index.html`, `/essai/index.html` : le serveur y ajoute `direct.js`, `DIRECT` — jamais la version en ligne, ni le jeu lancé par RPG Maker) **se relance tout seul en gardant la partie** quand `data/` ou un plugin change : un outil du Studio qui enregistre, ou **Ctrl+S dans RPG Maker**. Le serveur surveille `data/*.json`, `js/plugins.js` et `js/plugins/*.js` (`fs.watch`, récursif, `unref` : il ne garde pas Node en vie), attend que ça se calme (0,6 s : RPG Maker réécrit tout d'un coup) et le dit par un canal (`/api/direct/flux`, Server-Sent Events : `change` avec les fichiers et leurs noms — « les compétences », « la carte 29 », « le plugin X »). Le jeu : un bandeau en haut (du HTML par-dessus le jeu) « 🔄 Changé : les compétences — le jeu se relance en gardant ta partie… » (2,5 s, « Maintenant », « Pas cette fois ») ; la partie photographiée comme une sauvegarde (`$gameSystem.onBeforeSave` — sans compter une sauvegarde de plus —, `makeSaveContents`, gardée dans `sessionStorage` 3 minutes au plus), la page rechargée (**tous les plugins relisent tout** : n'importe quel changement passe, même un réglage de plugin), puis au démarrage `Scene_Boot.start` fait le sien et la partie est reprise (`extractSaveContents`, `onAfterLoad`, un transfert sur sa case : la carte est relue). **Jamais au mauvais moment** : en combat, pendant un événement, un message, un menu, un transfert, il attend (« le jeu se relancera après le combat ») ; une partie qui ne peut pas être reprise le dit et laisse l'écran titre. Le choix (⚙ dans le bandeau, `localStorage` « studio.direct ») : **Toujours** (par défaut), **Me demander**, **Jamais**. Un compte Joueur ne l'a pas (le portier refuse `/api/direct`) ; sous Playwright (`navigator.webdriver`) il se tait, sauf `window.__directBanc` — les bancs qui jouent ne sont pas dérangés. `POST /api/direct/signaler` (faire comme si des fichiers avaient changé). `Direct.recevoir / relancer / choisir / mode / reprise`. Trouvé en le faisant : sans `onBeforeSave`, la reprise plantait sur `AudioManager.playBgm(null)` (la musique « gardée » d'une partie jamais sauvegardée). Banc : `navigateur/le_changement_en_direct.js` (12 contrôles, sur une copie : le jeu servi le porte, une page du Studio non ; une compétence renommée dans Skills.json → relancé à la même case, même direction, l'or, une variable, un interrupteur, l'équipe, le nouveau nom ; en combat il attend, la fuite faite il relance ; `toursMin` de RapportDeCombat changé dans plugins.js, relu ; « Jamais », « Pas cette fois » ; un Joueur 403 ; le vrai projet intact). `essayer` passe (31).

**🐞 Le débogueur en direct** (`studio/pages/debogueur.js`, 2026-12-14 ; la n° 2 des idées pour le Studio, JOKO : *« Oui, cet ordre »* ; l'idée vient des débogueurs de GDevelop et de Construct). Ajouté au jeu servi par le Studio avec `direct.js` (`DIRECT`), jamais à la version en ligne ; seulement pour le chef et les admins (`/api/acces/moi`) ; sous Playwright il se tait, sauf `window.__debogueurBanc`. **F10**, ou le 🐞 en bas à droite : un panneau à droite du jeu (du HTML par-dessus ; les touches tapées dedans ne vont pas au jeu). **⚑ Interrupteurs, # Variables** : les nommés et ceux qui ne sont pas à zéro, leur nom, en direct ; chercher (nom ou numéro) ; un clic change un interrupteur, Entrée une variable ; 🔴 pose un point d'arrêt. **👥 L'équipe** : PV, PM, le niveau (Entrée), l'or, « ✚ Tout soigner », donner un objet (nom ou numéro). **🗺 La carte** : ce qui tourne (l'événement, sa page, sa ligne, la commande — sans les parallèles arrivés au bout), « Y aller » (carte, x, y), chaque événement de la carte (sa page, sa case) avec ▶ (le lancer) et 📍 (s'y mettre). **🔴 Les points d'arrêt** : le jeu se met **en pause** (la scène ne se met plus à jour, l'image reste : `SceneManager.updateScene` enveloppé) quand un interrupteur change (ou prend ON / OFF), quand une variable change (ou atteint une valeur), ou **avant** une ligne d'un événement de la carte (page au choix) ou d'un événement commun — `Game_Interpreter.executeCommand` répond « pas encore » (MV rappelle la même ligne à l'image suivante) ; le bandeau rouge dit pourquoi et ce qui tournait ; **▶ Continuer**, **⏭ Pas à pas** (la ligne suivante de ce même événement ; une ligne déjà passée ne s'arrête pas deux fois : `__dbgPasse`). Rien n'est écrit dans le projet. Le panneau ne se redessine que si ce qu'il montre a changé (une case où l'on tape ne disparaît pas). Le portier laisse un Joueur charger `/pages/direct.js` et `/pages/debogueur.js` (le jeu servi les demande ; chez lui ils se taisent). `Debogueur.ouvrir / fermer / poser / retirer / continuer / pasAPas / quiTourne / pause / points`. Banc : `navigateur/le_debogueur.js` (13 contrôles, sur une copie où la Ville reçoit un événement d'essai — 950 ON, 951 = 5, attendre, 952 ON : F10, un interrupteur et une variable changés par le panneau, un arrêt avant la ligne 2 — la 1 faite, la 2 non, rien ne bouge 1,5 s, Continuer —, le pas à pas ligne par ligne, un arrêt sur le 952 ON et sur la 951 = 5, l'or, un objet, aller sur la carte 30, la contre-épreuve sans arrêt, un Joueur sans débogueur ; la Ville intacte). `le_studio_a_plusieurs` passe (50).

**📘 Apprendre** (`/apprendre`, `studio/apprendre.js`, `studio/apprendre_lecons.js`, `studio/pages/apprendre.html`, 2026-12-14 ; la n° 9 des idées pour le Studio, JOKO : *« Oui, cet ordre »* — et avant : *« si on me posait des vraies questions, je pourrais quasi rien dire. C'est ça que j'aimerais apprendre »* ; le jeu est son projet de bac). **Huit leçons** (le Studio est un serveur web, les données de RPG Maker en JSON, un plugin MV et l'alias, le moteur — la boucle, Game_ / Sprite_ / Scene_, la sauvegarde —, le portier — hachage, sel, cookie, rôles —, le temps réel — SSE, `fs.watch`, debounce —, les bancs et la contre-épreuve, git et GitHub), chacune : l'idée, **« Dans ton projet »** (des extraits de son code, **lus dans les vrais fichiers à l'ouverture** — `{ fichier, cherche, avant, lignes }` : la première ligne qui contient « cherche » ; jamais recopiés, donc jamais faux ; un passage qui n'existe plus est dit « a changé »), à retenir, **les questions du jury** (23, avec une réponse modèle à dire avec ses mots ; « 👁 Voir la réponse », « ✓ Je savais », « ↺ À revoir ») et parfois **un exercice qui se vérifie tout seul** (« ✓ Vérifier ») : les routes `/bonjour` et `/api/heure` dans `serveur.js` (le Studio s'interroge lui-même), « mon premier plugin » dans `js/plugins/MonPremierPlugin.js` (l'en-tête, l'alias de `Game_Player.prototype.increaseSteps`, l'appel à l'ancienne, la console ; lu, jamais exécuté). **🎓 La révision** : une question à la fois, « à revoir » et jamais vues d'abord, à retourner. **La progression** par personne (ce PC et un appareil de la maison = JOKO ; un compte = la sienne) dans `studio/apprendre.json` ; la barre « n questions sues sur 23 » ; la leçon ouverte se coche « lue ». La carte est dans « Pour commencer ». Une leçon de plus = une entrée dans `apprendre_lecons.js`. Les exercices de l'oral sont à JOKO : il les écrit lui-même (c'est le but). Banc : `navigateur/apprendre.js` (15 contrôles, sur une copie : chaque extrait de chaque leçon retrouvé — il échouera le jour où un passage cité change —, le premier mot pour mot, un passage absent dit, la progression et trois refus, la révision, /bonjour pas fait, un plugin juste puis un sans l'appel à l'ancienne, la page — le code et ses numéros, « Je savais », la révision —, la carte de l'accueil ; le vrai projet intact). `chercher_partout` (24) et `la_barre_du_studio` (12) passent.

**🎨 L'atelier d'images** (`/images`, `studio/images.js`, `studio/pages/images.html`, 2026-12-14 ; la n° 5 des idées pour le Studio, JOKO : *« Oui, cet ordre »*). Cinq onglets, lus dans `img/` : **Personnages** (`characters` : les huit d'une feuille — ou le seul d'un « $ » — **qui marchent**, 0-1-2-1, dans les quatre directions, plus vite ou plus lent), **Combattants** (`sv_actors` : **les 18 mouvements** de MV, 9 × 6 cases), **Ennemis** (`sv_enemies`), **Visages** (la planche et le numéro de chaque visage), **Animations** (`data/Animations.json` : **jouées comme le moteur** — une image d'animation toutes les 4 images de jeu, les cases de 192, leur place, échelle, rotation, miroir, opacité et fusion, la teinte de leurs images ; **leurs sons** au bon moment, leurs flashs ; une image d'ennemi au choix comme cible ; une image introuvable est dite — le jeu planterait en la jouant). **Les tailles que MV découperait mal** (la taille lue dans l'en-tête du PNG, sans l'ouvrir) : un « $ » qui ne se coupe pas en 3 × 4, huit personnages pas en 12 × 8 (« ou il manque « $ » »), un combattant pas en 9 × 6, une planche de visages pas en cases de 144, une animation pas en cases de 192 — « ⚠ » dans la liste, « seulement les ⚠ ». **Mesuré au 2026-12-14** : 71 personnages, 94 planches de visages et 95 images d'animation sur 6 416 ont une taille que MV ne découpe pas juste — **mais une seule sert** : `$T1` (40 × 500), sur la carte 7 « Particles », une carte de démonstration. **« Corrigé »** (JOKO, sur cette liste : *« fais et corrige »*) : rien à redécouper dans le jeu ; l'atelier dit maintenant **où chaque image sert** (`images.usages()` : lu dans les champs — l'image d'une page d'événement, d'un « changer l'image » ou d'un déplacement, le visage d'un message, les images d'un héros, le combattant d'un ennemi, les images d'une animation ; dans les cartes, les événements communs, les troupes ; gardé tant que `data/` ne change pas), jamais au nom seul (« Attack1 », « Death », « Fall », « Jump » étaient des **sons** du même nom) ; ⚠ rouge = taille inattendue **et** utilisée (« ⚠1 »), « · » gris = taille inattendue mais inutilisée (« ça ne gêne pas »), ● vert = le jeu s'en sert ; « Sert à : … » dans le détail. **Recolorer** (teinte, saturation, luminosité — un filtre du navigateur) et « 💾 Enregistrer comme nouvelle image » : **une image neuve**, jamais par-dessus (refusé si le nom existe, même aux majuscules près), la même taille que l'originale (sinon refusé), pas d'animation, un vrai PNG, un nom permis par Windows ; RPG Maker peut rester ouvert (il ne réécrit pas les images). La liste est gardée tant que le dossier ne change pas (4,4 s la première fois pour 6 416 en-têtes, 4 ms ensuite). `/images?dossier=animations&nom=6`. Banc : `navigateur/latelier_dimages.js` (11 contrôles, sur une copie : trois images plantées — un « $ » de 100 × 100 et huit personnages de 500 × 400 signalés, un « $ » juste non —, une image recolorée écrite, cinq refus et l'originale intacte, la page — Actor1_1 qui marche, recoloré et enregistré par la page, les 18 mouvements, l'animation 6 jouée et son Slash1 demandé ; le vrai projet intact). `chercher_partout` passe (24).

**🔊 Le générateur de sons** (`/sons`, `studio/sons.js`, `studio/pages/sfxr.js`, `studio/pages/sons.html`, 2026-12-14 ; la n° 6 des idées pour le Studio, JOKO : *« Oui, cet ordre »* ; l'idée vient de sfxr). **Le moteur** (`sfxr.js`, `window.Sfxr`) : l'algorithme de sfxr (DrPetter, domaine public) réécrit, aux réglages en français — l'onde (carrée, dents de scie, sinus, bruit), l'enveloppe (attaque, maintien, percussion, chute), la hauteur (plancher, glisse, glisse de la glisse), le vibrato, l'arpège, le rapport de la carrée, la répétition, le déphasage, les filtres passe-bas (résonance) et passe-haut, le volume — 44 100 Hz, 8 sous-échantillons, 6 s au plus ; huit modèles (🪙 pièce, 🔫 laser, 💥 explosion, ⭐ bonus, 👊 coup, 🦘 saut, 🔘 bip, 🎲 au hasard) et « 🎲 Muter » (un voisin) ; une graine (`Sfxr.graine`) refait le même son. **La page** : un modèle, les curseurs par groupe, l'onde dessinée, ▶ ou **Espace** pour écouter (Web Audio). **Enregistrer** : le WAV fait dans la page est converti par **ffmpeg** (cherché : `STUDIO_FFMPEG`, le PATH, puis là où winget l'a installé le 2026-10-17) en **.ogg** (Vorbis q5) et **.m4a** (AAC 160k) dans `audio/se` — `-n` : jamais par-dessus ; refusé si un .ogg ou .m4a du même nom existe (aux majuscules près), un nom hors de `A-Za-z0-9 _-` (il apparaît tel quel dans RPG Maker), un faux WAV, plus de 20 Mo ; ses réglages gardés dans `studio/sons/<nom>.json` (« Faits ici » : un clic le rouvre en variante, « _2 »). Sans ffmpeg, la pastille le dit : écouter oui, enregistrer non. Banc : `navigateur/le_generateur_de_sons.js` (11 contrôles, sur une copie : les 8 modèles font un son, la graine, les bornes, ffmpeg trouvé, un .ogg (OggS) et un .m4a (ftyp) écrits, trois refus et Slash1 intact, les réglages relus, la page — l'explosion passe au bruit et s'entend, Muter, enregistrer par la page, rouvrir en variante ; le vrai projet intact). `chercher_partout` passe (24).

**La qualité graphique** (`QualiteGraphique.js` v1.0, **éteint**, 2026-12-14 ; la n° 12 des idées pour le Studio, JOKO : *« Oui, cet ordre »* — créé éteint : c'est à JOKO de l'allumer). Une ligne « Qualité graphique » dans les Options (symbole `affichageQualite` : LesMenus la range dans « Affichage » ; OK, ← → : Auto → Haute → Moyenne → Basse ; gardée avec les options). La logique du jeu reste à 60 mises à jour par seconde (rien ne ralentit) ; **le dessin** : Haute chaque image, Moyenne deux sur trois, Basse une sur deux — par le saut d'images que MV a déjà (`Graphics._skipCount`, le `Graphics.render` de YEP gardé tel quel : rien du dessin n'est réécrit). **Auto** (le défaut, réglage `defaut`) : il compte les images vraiment dessinées les 4 premières secondes sur une carte, sous `seuilMoyenne` 45 / s → Moyenne, sous `seuilBasse` 28 → Basse. Placé après les plugins de YEP, avant LeSalon. `QualiteGraphique.niveau / effectif / regler / auto / mesureIps`. Banc : `navigateur/la_qualite_graphique.js` (10 contrôles, le plugin allumé sur une copie, le dessin rendu instantané le temps de compter : l'option dans « Affichage », OK la fait tourner, gardée et une valeur inconnue → auto ; Haute 283 / 283, Moyenne jamais trois de suite (182 / 273), Basse jamais deux (149 / 297), la logique au même pas ; Auto mesure (4 images / s dans le navigateur sans carte graphique → basse) ; le vrai plugins.js : éteint, pas d'option).

**Le préchargement** (`Prechargement.js` v1.0, **éteint**, 2026-12-14 ; la n° 11 des idées pour le Studio, JOKO : *« Oui, cet ordre »* — créé éteint : à JOKO de l'allumer). Sur une carte (`Scene_Map.start`), il lit les cartes où elle mène (les « Transférer le joueur » directs de ses événements, `voisines` 4 au plus : la Ville en a 8, les 4 premières sont 31, 30, 44, 41) et **réserve** leurs images (`ImageManager.reserve…`, la réservation « prechargement ») : leurs tuiles, leur parallaxe, leurs fonds de combat, les personnages de leurs événements (`personnages`) ; et les ennemis des rencontres de la carte (`combats`). En quittant la carte, la réservation est rendue au cache ordinaire. Rien ne change au jeu, seulement quand les images arrivent (en ligne surtout). **Mesuré au 2026-12-14** : aucune carte du jeu n'a de rencontres aléatoires (`encounterList` vide partout). AlleesEtVenues lit déjà les fichiers des cartes voisines pour ses habitants (pas leurs images). `Prechargement.voisines / reserve / derniere / voisinesVues`. Banc : `navigateur/le_prechargement.js` (6 contrôles, allumé sur une copie où la Ville reçoit une rencontre : ses 4 voisines lues, leurs 21 tuiles et leurs personnages demandés avant d'y aller, l'ennemi de la rencontre (Murmure) aussi ; sur la carte 31, la réservation de la Ville rendue et ses tuiles pas redemandées ; éteint, aucune tuile des voisines d'avance).

**Les idées pour le Studio qui restent** (proposées le 2026-12-14, pas encore faites ; le 2026-12-15, hors liste, l'atelier des séquences, plus haut — JOKO a pris « cet ordre » : 1, 3, 2, 9, 5, 6, 12, 11, tous faits) : 4 le profileur en direct (images / s, temps par plugin, mémoire — LeMouchard mesure déjà) ; 7 le graphe des dialogues (relier 💬 Dialogues et 🧵 Le fil) ; 8 les règles d'auto-tuiles façon LDtk (aperçu, appliqué par JOKO) ; 10 alléger la version en ligne (WebP, sons compressés, seulement dans la copie publiée) ; 13 la sauvegarde automatique ; 14 l'accessibilité (vitesse et taille du texte, daltonisme) ; 15 la capture d'écran (F12) ; 16 le guide du serveur loué. Le salon (le multijoueur) est en pause, éteint (JOKO : *« pour l'instant, c'est pas ce qu'il me faut »*).

**Les rencontres** (`LesRencontres.js` v1.0, **allumé**, 2026-12-14 ; JOKO, sur « aucune carte du jeu n'a de rencontres aléatoires » : *« fais et corrige »*). Les cartes sont à JOKO : **aucun fichier de carte n'est touché** ; les rencontres sont un réglage, carte par carte (`rencontres` : « carte: troupe, troupe×poids | … », poids 5 sinon ; une troupe inconnue est laissée). **Par défaut, les troupes « Aurevel » déjà dans la base, là où leur nom les met** : la Caverne de Pierre (28, la faille) — Sortis de la faille, Gelées et Murmures (870), Gobelins (871) ; le Marécage (49) — Égarés (865 ×6), Gelées (870 ×2) ; la Forêt (31) — Araignées (866), Serpents (867), plus rarement le Grand loup noir (868 ×1) et l'Ours géant (869 ×1), de rang C (le jeu commence avec un seul héros) ; les villages rien. `pas` 30 (en moyenne, comme « Pas moyens » de RPG Maker) ; `carteDAbord` : une carte qui a ses propres rencontres (posées dans RPG Maker) les garde ; `fuite` oui ; `interrupteur` (allumé : aucune rencontre d'ici). Le reste comme MV (`Game_Map.encounterList / encounterStep` complétés : pas pendant un événement, ni « Pas de rencontre »). **Ces choix sont des défauts, à JOKO** (quelles troupes où, combien de pas). ⚠ 📈 La courbe de difficulté ne lit que les rencontres écrites dans les cartes : elle ne voit pas encore celles-ci. `LesRencontres.liste / table / lire / pas`. Banc : `navigateur/les_rencontres.js` (8 contrôles, le vrai plugins.js : le réglage lu, l'écriture « 12: 1, 2×3, abc », les 7 troupes existent, 1 200 tirages dans la Forêt — Araignées 509, Serpents 489, Loup 110, Ours 92 —, une vraie rencontre dans la Caverne — le combat s'ouvre contre « Sortis de la faille · Gobelins », on peut fuir —, une carte qui a les siennes les garde, rien pendant un événement, aucune carte écrite).

**L'analyse des plugins** (2026-12-25 ; JOKO : *« analyse honnête »*, puis *« fais tout et améliore les plugins […] plus performants et utiles »*). Mesuré : 206 inscrits, 183 allumés (5,7 Mo), 23 éteints, 28 fichiers jamais inscrits ; aucun allumé sans fichier, cassé ou en double. `les_plugins_qui_se_marchent_dessus` : 10 remplacements à relire, 9 voulus (LesMenus, LesEffetsDeMOG, LeMouchard) — **Olivia_MapDisplayNameCore ne fait plus rien** (MOG_MapNameHud remplace son dessin) : laissé allumé, à JOKO. Les « doublons » supposés (ManaVisuals / ManaVisualEX, VisualMaxEX, TreasureHud / TreasurePopup) font chacun autre chose : rien d'éteint. Fragile, pas cassé : `Game_Action.apply` passe par 28 plugins, les dégâts par 22, 16 se branchent sur chaque image du combat. **Les sections** de `plugins.js` : numéros uniques (① à ㉙), la grande dernière section découpée (㉒ à ㉙) — aucun plugin n'a bougé (vérifié : les 206 identiques, dans le même ordre) ; les dix séparateurs vides d'avant s'appellent « · (section vide) · ». **Le manuel** trouvait mal les lecteurs (27 commandes « lues par personne », il en reste 5 vraies) : corrigé. **Les jauges** : VisualMaxEX2 ne redessine plus que la ligne du héros dont la jauge glisse (avant : toute la fenêtre, les cinq héros, à chaque image), et VisualOverhaul ne lisse plus une seconde fois les jauges de ces deux fenêtres (la barre traînait derrière le chiffre et redessinait tout) — une chute de PV : 749 → 103 ms de calcul, l'image finale la même au pixel près ; `VisualMaxEX2._toutRedessiner = true` rend l'ancienne façon. Banc : `navigateur/les_jauges_qui_glissent.js` (8 contrôles). Pas fait : le cache d'images (20 Mpx, Community_Basic : plus grand, moins de rechargements, mais plus de mémoire sur un téléphone — à JOKO) ; `bancs/outils/qui_ralentit.js` (il éteint les 183 un par un, des dizaines de démarrages : trop lourd ici).

**🛠 L'atelier de plugins** (`/atelier`, `studio/atelier.js`, `studio/pages/atelier.html`, 2026-12-25 ; JOKO : *« un tools dans les fichiers du jeu uniquement pour moi pour les plugins : créer, modifier ou améliorer »*, puis, sur le plan : *« Lance l'atelier »*). **Pour le chef seul** : le portier refuse `/atelier` et `/api/atelier/…` à tout autre rôle, même pour lire (le panneau 🧩 reste ouvert aux admins) ; le Studio n'est jamais dans la version en ligne. **La liste** : chaque fichier de `js/plugins` (allumés, éteints, jamais inscrits, brouillons). **Modifier** : le code dans un éditeur à numéros (Tab, l'indentation gardée, Ctrl+S), **compilé à chaque frappe** (`vm.Script` : « ⛔ ne se compile pas · ligne 147 », la ligne en rouge, Enregistrer grisé) ; le brouillon reste dans le navigateur. **💡 Améliorer** (des signes, chacun avec sa ligne et un conseil) : ne se compile pas ; pas d'en-tête / de @plugindesc ; un réglage jamais lu (un titre de groupe « ═══ … ═══ », le @parent des autres, n'est pas compté) ; **remplace sans rappeler** (seulement une fonction qui existait : celles du moteur, lues dans `js/rpg_*.js`, ou d'un plugin allumé chargé avant — une méthode neuve n'est pas un remplacement) ; **efface un autre plugin** (qui, chargé avant) et **effacé par un autre plugin** (qui, chargé après, remplace sans rappeler : le tien ne sert à rien) ; **travaille à chaque image** (une fonction update/render qui redessine une fenêtre, copie en JSON, crée une image, parcourt la base…) ; console.log oublié ; eval ; variables globales. **📖 Expliqué** : chaque partie dite en français, un clic mène à sa ligne — l'en-tête et chaque réglage, l'enveloppe, `PluginManager.parameters`, chaque alias, chaque branchement (~40 fonctions du moteur décrites : « le moment où une action touche sa cible »…), ses commandes de plugin (par le manuel, `commandesDe`), ses balises, ce qu'il montre aux autres (`window.X`). **🔎 Vérifier** : ce qu'il écrase et qui l'écrase, ses erreurs notées par le mouchard, ses bancs (« 🔎 Vérifier » les lance, une tâche du panneau). **✚ Créer** : un formulaire (nom, description, auteur ; réglages — nombre, texte, oui/non, interrupteur, variable, texte long — ; balises ; commandes ; 12 branchements au choix : à chaque image sur la carte, en arrivant sur une carte, à chaque pas, au début / à la fin d'un tour / d'un combat, les dégâts, quand une action touche, un héros qui monte de niveau, un objet gagné, une commande de menu, au démarrage) écrit un plugin **juste** : l'en-tête que RPG Maker lit, les réglages convertis (Number, === 'true'), une fonction par balise (`meta`, le `.trim()`), le `pluginCommand` avec ses mots, chaque branchement en alias (garder, remplacer, rappeler), le tout dans `(function () { 'use strict'; … })()` et `window.Nom` ; « 👁 Voir le code » le met dans l'éditeur sans l'écrire ; inscrit (éteint, ou allumé) avant CombatFluide. **🎮 Essayer** : le vrai jeu avec le brouillon (`/api/atelier/essai/…` : son code, et `plugins.js` avec lui allumé, ses réglages par défaut s'il n'est pas inscrit) — rien n'est écrit ; les erreurs du jeu s'affichent dessous (« ⚠ ton plugin, X.js:12 ») ; « ▶ Nouvelle partie ». **Écrire** : refusé tant que RPG Maker est ouvert, si le fichier a changé depuis qu'on l'a ouvert (empreinte sha1), un code qui ne se compile pas, plus de 2 Mo, un nom neuf invalide ou déjà pris (aux majuscules près) ; une copie avant et une après (Sauvegardes du Studio\atelier) ; un lot (`plugin_code`) que « ↶ Annuler » défait, ici ou dans le panneau — annuler une création **range** le fichier dans les sauvegardes, rien n'est effacé. 📘 Apprendre a sa leçon (« L'atelier de plugins : écrire sans rien casser », 3 questions du jury). `Atelier.liste / plugin / verifier / compiler / branchements / signes / explication / ecrasements / modele / creer / enregistrer / poserEssai`. Banc : `navigateur/latelier_de_plugins.js` (37 contrôles, sur une copie : la liste, LaSagesse, sept signes plantés et leurs contre-épreuves, le modèle aux 12 branchements sans un signe, trois refus, créer et trois refus, enregistrer et trois refus, annuler à l'octet près — l'inscription, la création rangée —, l'essai servi sans rien écrire et le vrai jeu qui le charge, le portier, la page — une faute tapée, le formulaire —, le vrai projet intact). `chercher_partout` (24), `la_barre_du_studio` (12), `le_studio_a_plusieurs` (50), `apprendre` (15) passent.

**Thalzon's Battlers, dans le jeu** (2026-12-14 ; JOKO, sur le topo des ressources : *« Thalzon's Battlers tout TOUT »*, puis, à « hors du jeu ou dans le jeu ? » : *« Tout dans le jeu »* — il a choisi lui-même cet asset externe). Le pack de Thalzon ([la Guilde officielle RPG Maker](https://guild.rpgmakerofficial.com/t/topic/1724)), `Z_MASTER.rar` (185 Mo, son Dropbox), téléchargé par Chrome sans compte, vérifié avant d'ouvrir (2 857 PNG, rien d'autre, un seul dossier, aucun nom en double), décompressé à part puis copié dans **`img/sv_enemies`** sous **`Thalzon_<nom>.png`** (`Thalzon_aberration_01.png`…) — le préfixe dit d'où elles viennent et évite tout conflit ; jamais par-dessus (`COPYFILE_EXCL`) : 4 112 → 6 969 images. Des monstres peints et fixes, comme les ennemis officiels de MV, à fond transparent ; 1 281 familles (aberration, alien, angel…). **La licence** : gratuit, commercial ou non, avec RPG Maker ; **à JOKO** : *« notify me via PM on how to credit me […] be sure to actually have a GAME NEAR COMPLETION before asking »* — un message privé à Thalzon quand le jeu sera presque fini. **Les crédits** : `ressources_internet/` a été retiré par JOKO le 2026-10-19 (« HBJ ») ; `tools/version_pc.js` a maintenant ses **packs** reconnus à leur préfixe (`PACKS`) : dès qu'une image `Thalzon_…` est dans le jeu publié, `CREDITS.txt` nomme Thalzon et son lien. Aucune fiche d'ennemi n'est changée : c'est JOKO qui choisit quel monstre prend quelle image (🗃 la base, ou 🧱 les modèles). La version en ligne n'emporte que les images citées. `publier` rate ses trois contrôles du .zip (l'outil de compression introuvable dans le banc) — la même chose avant ce changement.

**Le bouclier et la brisure** (`AstfglSCB.js`, 2026-10-18) : le Shield and Break d'Astfgl (façon
Octopath), **copie corrigée** pour le jeu — l'original est gardé dans Documents\RPG Maker\3 Systèmes
et plugins\Plugins du forum ; chaque correction est marquée `[JOKO]`. Un ennemi n'a de bouclier
**que** s'il a `<mSh: …>` ou si la règle par rang lui en donne un : sans ça, le plugin ne le touche
pas et son nom s'affiche comme avec Yanfly. Réglages de JOKO (2026-10-18) : *« boucliers par rang
(D 2, C 3, B 4, A 5, S 6, boss 8), l'état Brisé (perd son tour, +50 % de dégâts), l'affichage avec
icônes »* — paramètres `boucliersParRang` (boss = la règle d'EquilibreDesCombats, sans rang = aucun
bouclier) et `degatsBrise` 1.5 ; l'état **1005 « 💥 Brisé »** (immobilise, 1 tour, ne part ni aux
coups ni à l'immobilisation). **Aucune fiche d'ennemi n'est modifiée.** Crédits exigés : Astfgl
(Pierre MATEO) et Yanfly. Banc : `navigateur/le_bouclier_et_la_brise.js`.

**Les attaques combinées** (DoubleX Unison Item, 2026-10-18 : `DoubleX RMMV Unison Item Config
v103a.js`, `… Default v100g.js`, `… YEP_X_BattleSysCTB v100c.js`) : copies corrigées, originaux dans
Documents\RPG Maker\3 Systèmes et plugins\Plugins du forum, corrections `[JOKO]`. Une compétence
devient combinée avec `<unison item actors: 1, 2>` ; coûts `<unison item actor mp cost: 10, 20>` ;
statistique empruntée **une à la fois** : `<unison item atk actors: 1, 2>` (moyenne, entière),
`<unison item mat actors: 4>` (la MAG d'Aël quel que soit le lanceur), règle `<unison item atk rule:
max>` — `<unison item param actors>` mélange les huit. **Le jeu se bat en tour par tour** (`dtb`,
YEP_X_BattleSysCTB est chargé mais inactif) : le lanceur doit être **avant** son partenaire dans
l'équipe, et l'action du partenaire est prise pour le tour. En CTB (`setBattleSys CTB`), le
partenaire doit jouer juste après, ou `<async unison item>`. Le combat automatique (donc seiryu) ne
la choisit jamais ; `<Instantané>` (CombatTactique) redonne toujours la main. Le journal affiche
le **nom** de la compétence, comme pour toutes (YEP « Show Action Text » coupé). Crédits : DoubleX.
Banc : `navigateur/les_attaques_combinees.js`.

**Les six duos** (JOKO, 2026-10-18 : *« Oui, crée les 6 duos avec les réglages par défaut : menu
Combo, niveau 20, ×1,15, le premier des deux dans l'équipe lance. »*) : compétences **1303 à 1308**
(Lame de Givre, La Lame et son Ombre, Feu Attisé, Nuit d'Hiver, Ciel d'Orage, Crépuscule — noms
provisoires, à JOKO), type **25 « Combo »** ouvert sur les classes 1 à 4 (pas seiryu), apprises au
niveau 20 dans les deux classes (`<unison item actor learn: t, t>`). Puissance = somme des **coups de
référence** des deux héros (leur meilleur coup ordinaire, sans incantation ni recharge, de la même
portée) × 1,15 ; coût = ce que coûtent ces deux coups, chacun le sien. Deux éléments
(`<Multiple Elements>`, règle du jeu « Multiplier ») : −2 points de bouclier sur une double
faiblesse. Nuit d'Hiver et Crépuscule portent 2 tours de recharge (la règle de `18_recharges`).

**Les anciens duos attendent leurs héros** (`LesTroisArts` v1.4, 2026-11-02 ; JOKO : *« réglé les problèmes des note dans les
capacités ou les ennemis »*, puis sur la liste mesurée : *« Les trois »*). Fureur Spectrale, Verdict Stellaire, Aube Ardente, Trinité
d'Âmes, Communion des Quatre (413-418) portent `<Combo: 1,3>` ; ce qui les grisait sans leurs héros (`ComboLiens`, qui demande
`LiensSocial`) n'est pas dans le jeu : Vesper lançait un duo seule. Maintenant grisée tant que tous les héros listés ne sont pas au
combat et debout (hors combat : dans l'équipe), l'aide dit « ⚔ Il manque : ludwing » ; une `<Combo:>` sans numéros (les six duos de
DoubleX) n'est pas touchée. Les descriptions de 413 et 414 nomment leurs vrais héros (Vesper & ludwing, Korrah & Aël) ; trois
`<Mana:>` (36, ennemis 453 et 797) disent `negatif`. **Écartés après vérification** : les doctrines qui citent une compétence absente
de la liste d'actions (YEP les ajoute, `getPatternSkills`) ; `<Perce-Armure>` (les formules du Vide ne comptent déjà qu'une part de la
DÉF) ; `<FrappeAme>` (déjà un drain) ; `<AvatarGarde>` (l'état 208 est posé) ; `<NomOrigine>` et `<Nerf …>`, des mémos. **Laissés**,
à JOKO : les balises des héros tombés (401-425, `<DementTombe>`…) et `<TraitBoss:>`, lues par des plugins de `_ancien_projet`.
**Une capacité qui se charge le dit** (JOKO, *« Oui, affiche-le »*) : `<Charge: 14, 10, 5, Confiance>` (la variable, son maximum, le diviseur de la formule, le mot) — Yin et Yang du Mana (40) frappe ×(Confiance d'Aël ÷ 5) ; ses soins (21, 73, 104, 105) la montent, l'événement commun 14 la tient entre 1 et 10 quand l'interrupteur 1 est allumé ; l'aide dit « ✦ Confiance : 3/10 → ×0,6 ». Deuxième passe, rien de cassé : les 364 formules vues en jeu calculées par le vrai moteur (aucune ne plante), aucune capacité apprise invisible (les types manquants sont ouverts par un état ou une arme), aucune doctrine ni `<Instinct:>` / `<Voie:>` faux. Banc : `navigateur/les_duos_attendent_leurs_heros.js` (21 contrôles).

**Le Theatrhythm de la démo, adapté** (2026-11-02 ; JOKO : *« jeu a utiliser REGERDE ET LE GIT HUB CAR IL FAUT L`Adapter »*, puis *« Interrupteur + variable, Textes en français, Le nom au-dessus du PNJ »*). Ses PNJ du Theatrhythm (carte 1 : 2, 5, 30 ; carte 10 : 2) sont la copie de l'événement 2 de la carte 11 de la démo de MOG (`jeu a utiliser/MOG_Master_MV`). `MOG_Theatrhythm.js` et ses images restent **ceux de MOG, octet pour octet** (JOKO : *« le plugin de base était excellent »*). Adapté : le résultat dans l'**interrupteur 955** « Theatrhythm · gagné » et les points dans la **variable 900** « Theatrhythm · points » (la démo prenait 10, « PHASE 2 » du Noyé du Lac, et 5, « BONUS » que le Pari Mortel remet à 1) ; « Facile / Normal / Difficile », « Gagné ! / Perdu… » ; **MOG_EventText** (copie corrigée `[JOKO]`, l'original reste dans le dossier : une partie sauvegardée avant lui plantait sur le joueur ; et, trouvé par JOKO le 2026-11-03, un PNJ à texte **hors de l'écran** plantait le jeu — `Allegement` l'endort, son image n'est pas chargée, « Cannot read property 'height' of undefined » : le texte attend son image et dort avec lui ; les démos de MOG en portent 71, sur 15 cartes) écrit « Theatrhythm » au-dessus. Le fond est le décor de combat **de la carte** : la carte 1 n'en a pas, le fond y est noir. Banc : `navigateur/le_theatrhythm_adapte.js` (17 contrôles).

**Les partitions** (`LesPartitions.js` v1.0 + le Studio → 🎵 Rythmes, 2026-11-02 ; JOKO : *« le plugin de base était excellent, il était parfait comme il était, ce que je voulais c'est créer mes propres musiques. Savoir quelle musique va avancer, savoir à quel rythme, qui suit la musique […] pas que ce soit automatique »*, puis *« Dans le Studio »*). Après le retour en arrière, le Theatrhythm du jeu est **celui de MOG** (photo du jeu à côté de la démo : 4 couloirs, 4 cercles, mêmes boutons ; seul le fond de la carte 1 est noir, faute de décor de combat). `MOG_Theatrhythm.js` n'est toujours pas touché : `LesPartitions` ne remplace que **le moment, le couloir et le bouton** de chaque note, lus dans une partition et calés sur la position de la musique (l'horloge audio ; sans son, les images au bout de 3 s) ; la frappe, la critique, le raté, les dégâts, le score et la fin restent ceux de MOG. Commande : `theatrhythm : ennemi : vitesse : nom` (sans le 4e mot, MOG au hasard comme avant ; une partition introuvable aussi). Une partition = `data/rythmes/<nom>.json` (la musique, le tempo, le 1er temps, la vitesse, les notes `{t, c, b}`, les drapeaux « ça accélère » `{t, v}`) ; **c'est JOKO qui les écrit** — je n'en écris pas. Réglages : `finDeLaPartition` victoire (FNF : tenir jusqu'au bout) / boucle (MOG), `silenceSansNote` rien (une touche entre deux notes ne coûte rien) / rate (MOG). Un couloir de plus que l'équipe revient dessus (5 → 1). **L'éditeur** (`studio/pages/rythmes.html`) : la forme de la musique sous 4 couloirs, la grille du tempo (taper le tempo, le 1er temps ici), l'aimant (temps, 1/2, 1/3, 1/4, 1/8, ou libre — « ne suit pas la musique »), la palette des 8 boutons de MOG (ses images), clic pour poser, glisser, clic droit pour enlever, la bande « vitesse » pour les drapeaux, l'enregistrement au clavier en lecture (A, S, Z, X, flèches ; 1-4 le couloir), les tics, la lecture à 50-75 %, Ctrl+Z, un brouillon gardé, « 🎮 Essayer dans le jeu » (le vrai jeu, la partition telle qu'elle est), et la commande à copier. Il écrit dans `data/rythmes/` (RPG Maker ne lit pas ce dossier : il peut rester ouvert) ; l'ancienne version d'une partition part dans `Sauvegardes du Studio
ythmes`. Banc : `navigateur/les_partitions.js` (27 contrôles).

**Le chant** (`LeChant.js` v1.0, 2026-11-02 ; JOKO : *« un combat avec un de mes personnages qui sera troll presque […] il va avoir une attaque, qui va littéralement briser l'écran, et qui va te lancer un nouveau combat avec vos PV à vous et ses PV à lui, où là, lui va faire un rythme de chant. Et après, il va alterner entre les deux »*, puis *« Sous 70 % de ses PV »*, *« Tous les 3 tours (réglable) »*, *« Je le crée moi-même »*). Le personnage est **à JOKO** (il le crée) ; le système tient dans une balise : `<Chant: partition>` ou `<Chant: a, b, c>` (une par chant, dans l'ordre, puis ça reprend), et pour lui seul `<Chant seuil: 70>`, `<Chant tours: 3>`, `<Chant vitesse: n>`. Au début d'un tour (`BattleManager.startInput`), sous le seuil la 1re fois, puis après `tours` tours de combat normal (`$gameTroop.turnCount()`) : « ♪ Il brise l'écran ! » (`annonce`), il s'illumine, l'écran tremble, se fissure depuis lui, part en éclats (une photo de l'écran découpée en ~80 triangles, le son `Break` de la RTP, réglage `son`), puis le **Theatrhythm de MOG** s'ouvre contre lui (sa fiche, son nom), sur sa partition (LesPartitions), avec **les images mêmes du décor du combat** ; ses PV et ceux de l'équipe tels quels (MOG soigne l'équipe en entrant : neutralisé le temps du chant) ; les 4 premiers chantent (4 couloirs : seiryu, 5e, attend). La partition finie (sans partition : `dureeSansPartition` 60 s), retour au combat **au même tour, en saisie** : il a ses PV de la fin du chant, chaque héros garde la part de ses PV que l'équipe a gardée (MOG compte une moyenne) ; tombé dans le chant, il est vaincu ; l'équipe tombée, elle l'est aussi. **Le combat ne recommence pas** : à l'aller, `onBattleEnd` de l'équipe et de la troupe (appelé par `Scene_Battle.terminate` de YEP_X_CoreUpdatesOpt : buffs, états, PT effacés) est coupé ; au retour, `BattleManager.startBattle` et `playBattleBgm` (les débuts de combat de seiryu, du Pacte, du Registre, des instincts…) aussi, et le titre de boss que `ScenesDeBoss` remet à chaque `Scene_Battle.start` est retiré (à la première image : chargé après LeChant, il l'ajoute après nous — le troll de JOKO, ennemi 831, troupe 91, est un boss) ; la musique de la carte retenue par le combat (que MOG remplaçait) est rendue. Phase « chant » pendant l'aller-retour (YEP l'ignore). `LesPartitions` v1.0 a deux points d'accroche pour lui : `partitionEnBoucle`, `finDePartition`. **v1.1, ses coups** (JOKO, 2026-11-09 : *« Nerf les dégâts de la reine phase 2 en musique car c'est trop fort »* — lu : la phase 2, l'avatar ; en musique, son chant) : à chaque note ratée, MOG fait frapper l'ennemi pour son ATQ + sa MAG − la défense moyenne de l'équipe. Contre l'avatar d'Ardélia (999 / 999) : **1 636 par raté**, 26 % des PV moyens de l'équipe, 4 ratés et l'équipe tombe (le troll de JOKO : 238, 3,8 %, 27 ratés). `<Chant dégâts: n>` (réglage `degats`, 100 = le calcul de MOG) n'en garde que n % ; l'avatar (824) porte **`<Chant dégâts: 30>`** : ≈ 490, 7,8 %, 13 ratés. Le troll et la Reine sous 50 % (Battle-rapier, Cendreux, Fleur Écarlate) ne sont pas touchés. Banc : `navigateur/le_chant.js` (24 contrôles, l'Ogre de la troupe 1 reçoit la balise et `<Boss>` en mémoire, sur la carte 10 ; un raté à 1 000 tout rond, puis à 30 %).

**Kevératus Vultric, Mahoraga v3** (`MahoragaBoss.js` v3.0, 2026-11-03 ; JOKO : *« rework mahoraga déjà par rapport au lore et surtout sa mécanique je veux le rendre plus intéressant et plus simple aussi car au final noyé de concept c'est pas bon juste un boss extrêmement dur top 3 des meilleurs boss du jeu »* — « plunging » = plugin —, puis, sur la proposition : *« Kevératus Vultric »*, *« Aux trois arts »*, *« À 50 % : la Bête »*, *« Un jeu neuf »*). L'ennemi 21 (`<Mahoraga>`, troupe 21, l'EV001 de la carte 1) s'appelle **Kevératus Vultric** : son texte (`docs/EMPIRE_DU_CORPS.md`) — l'ancien chef des chasseurs, *« il s'adapte à n'importe quoi pour en réduire les effets, afin de survivre »*, *« Dans le jeu, cela se traduit par une baisse de dégâts à chaque fois qu'il est touché »*. La v2 empilait huit concepts (trois phases, l'adaptation par technique au seuil changeant, la prédiction, la Rage, le Berserk, l'immunité aux états, des contres qui sautaient, le Mana Pur) : retirés. **Une règle, la Roue** : chaque art qui le touche (Voies, Paroles, Runes — les menus du combat, `LesTroisArts.art`) tourne d'un cran, une fois par action : ×1, ×0,7, ×0,4, puis **ADAPTÉ** ×0,1, et à chaque coup de cet art il **répond** à qui l'a porté (La Réponse, 1325, par `Interactions.forcer`, sans lui coûter son tour) ; un art qu'il n'a pas vu de tout un tour perd un cran ; une estimation (l'IA, l'aide) ne la tourne pas, un objet ou un coup sans art non plus. **« À n'importe quoi »** : une gêne qu'un héros lui pose (immobiliser, sceller, affaiblir, viser moins bien), il ne la subit qu'une fois — pas la Brisure du bouclier, ni sa Charge / Surcharge, ni le Marqué de ludwing ; les auras des réactions et les cercles des runes ne sont pas des gênes (sans ça, les Pieux de Cristal d'Aël le tenaient immobile). **La Bête**, sous 50 % (la Bible : *« La Bête : l'instinct dévore la personne »*) : deux actions par tour, la Roue en deux coups (×1, ×0,5, ADAPTÉ), jamais deux frappes annoncées le même tour. **Ses coups** (fiches neuves ; les anciennes 134, 136, 137, 928-934 restent : d'autres ennemis s'en servent) : Croc du Chasseur 1322 (`<Chasse>` : le Traqué, sinon le plus blessé), La Traque 1323 (état **278 🎯 Traqué**, 3 tours : visé ×10, dégâts reçus ×1,3), La Faim 1324 (tout le groupe, *« une faim qui imprègne jusqu'aux pierres »*), Il Tire sur ses Chaînes 1326 (`<Telegraphe>`, tours 3 + 4n : ⚡ Charge, *« trente ans »*), Déchaîné 1327 (sur la Charge, tout le groupe, ×14 ; *« vingt-trois jours à enfermer »*) — noms et textes à JOKO. Son élan se brise plus dur (`rupture` ×3 : 18 % de ses PV pendant la Charge). **À l'écran** : la Roue en haut à gauche (trois secteurs qui se remplissent, l'initiale de l'art, elle tourne d'un huitième à chaque cran), sa ligne dans la barre du boss (« ☸ Voies ×0,7 · Paroles ADAPTÉ · Runes ×1 · LA BÊTE », par `MecaBoss.defs.roue`), au-dessus de lui « ☸ Paroles ×0,7 », le bandeau « ☸ ADAPTÉ · PAROLES ». Pas de répliques : il est muet (une Bête), son texte n'en donne pas. **Mesure** (l'équipe du banc, niveau 89) : avant, gagné en 35 tours (un sac de PV) ; après, 1 victoire sur 3 (17 tours, ludwing tombé), deux défaites en 11-12 tours (Réponses encaissées 8 à 16 : l'IA du banc relance les arts adaptés et ne se garde pas de Déchaîné). ⚠ Mesuré avec une copie corrigée de `lequipe_a_chaque_niveau.js` : le banc partagé **ne fait vieillir aucun état** (YEP `endTurn` attend des popups qui ne finissent jamais sans affichage ; `endAction` n'est pas appelé) — un boss brisé ou ⚡ chargé le reste tout le combat. Le bloc `<Radahn>` du fichier n'a plus de porteur (JOKO a retiré la balise) : il dort. Bancs : `navigateur/la_roue_de_keveratus.js` (23 contrôles), `16_mahoraga.js` (ses réglages et ses fiches, 10 contrôles et 5 sabotages), `navigateur/les_boss.js` (28 mécaniques / 26 boss reliés).
**Kevératus, le Sceau** (`MahoragaBoss.js` v4.0, 2026-12-09 ; JOKO : *« Pour kevératus fait le aussi fort que le précepteur d'ailleurs une troisième phrase oui il s'adapte en continu la roue tourne constamment le seule moyen de gagné et de durer assez longtemps pour le scellé dans sont Chapitre a nouveau […] Fait un boss ultra mémorable et fort stylé et pure instinct »*, puis, sur les questions : *« Oui, le Percepteur »* (798, troupe 529), *« Phases par PV, puis le Sceau »*, et la Roue seule *« En phase 3 seulement »*). **La phase 3, sous 20 %** (`seuilSceau`) : il **ne tombe plus** (jamais sous 1 PV, la mort d'état refusée) ; « ⛓ LE SCEAU » (la terre tremble, son cœur bat, le bandeau : *« Il ne tombe plus : on ne le bat pas, on l'enferme. La Roue tourne seule. Tenez 8 tours. »*) ; la Bête reste, **2 actions** par tour (`actionsSceau`) ; **la Roue tourne seule** : à chaque fin de tour, les trois arts montent d'un cran, et il n'oublie plus rien (au 2ᵉ tour, tout est ADAPTÉ : chaque coup d'art lui vaut une Réponse) ; frapper sert encore (briser sa ⚡ Charge : la rupture compte les dégâts, pas les PV perdus). **Tenir `toursSceau` 8 tours** (le tour où il commence ne compte pas ; « ⛓ Le Sceau · 3/8 », « ⛓ ENCORE UN TOUR ») : « ⛓ SCELLÉ », *« De retour dans son Chapitre. Personne ne l'a battu : vous avez tenu. »* — il tombe, c'est la victoire. À l'écran : en phase 3, la Roue tourne sans arrêt, de plus en plus vite, et bat comme un cœur ; sous elle, un anneau de 8 maillons qui rougissent un par un ; sa ligne dit « ⛓ LE SCEAU 3/8 ». Sons du jeu : Earth5, Monster5, HeartBeat-1shot, la roue, Key, Close3, Darkness3 (`sonSceau`, `sonCoeur`, `sonScelle`). **Corrigé en le faisant** : YEP appelle la fin de tour plusieurs fois par tour (36 fois mesurées) — la Roue de la v3 oubliait un cran **à chaque appel**, donc bien plus vite qu'un cran par tour : elle n'oublie plus qu'une fois par tour (`_roueFinTour`), le Sceau aussi ne compte qu'une fois. **La phrase de JOKO sur Donovano** (*« si Donovano l'avait battu c'est pas car il est plus fort mais car il a annulé son pouvoir »*) fait foi (JOKO, 2026-12-09, à « ta phrase ou ce texte ? » : *« ma phrase »*) : si Donovano l'a battu, c'est en annulant son pouvoir — notée dans `docs/EMPIRE_DU_CORPS.md`, à côté des vingt-trois jours, qu'elle ne contredit pas ; ni le moment ni la façon ne sont écrits (à JOKO). Dans le jeu, le bandeau du Sceau (*« Personne ne l'a battu : vous avez tenu »*) va avec. **Mesure** (simulateur, l'équipe du banc, 3 combats chacun) : le Percepteur avant « 9K9IJ », 3/3 au niveau 70 (7-9 tours) et 3/3 au niveau 89 (5 tours) — **depuis « 9K9IJ »** (JOKO, 2026-12-08 : la priorité d'IA retirée de ses deux mains), 0/2 au 70 (2 tours) et 0/2 au 89 (3 à 9 tours) : la main du pouvoir (797) lance des Paroles de zone des héros (Aiguille, Bourrasque, Banquise), 3 000 à 5 000 PV par héros à chaque tour — **pas voulu** (JOKO, 2026-12-09 : *« Non »*) : leurs fiches (796, 797, 798) reprennent leur note d'avant « 9K9IJ » (les deux priorités d'IA, la respiration, `<Boss>` sur 797, la priorité de 798 à lui et sa taille 71 % — le bloc de 796 y avait pris sa place ; `<MecaNom>`, ajouté par JOKO, reste), le reste de « 9K9IJ » ne bouge pas : de nouveau 2/2 au 70 (10-11 tours) et 2/2 au 89 (5-8) ; Kevératus v3, 3/3 (14-24 tours) et 3/3 (10-14) ; **v4, 0/3 au niveau 70** (défaites aux tours 6, 9, 12, avant la moitié de ses PV — sans doute la Roue qui n’oublie plus qu’une fois par tour, puisque le Sceau n’y a pas joué) **et 3/3 au niveau 89, en 14 à 19 tours, scellé** — plus dur que l'ancien Percepteur, moins que le nouveau, comme Orgueil-sans-Nom (0/4 au 70, 2/4 au 89). Banc : `navigateur/le_sceau_de_keveratus.js` (19 contrôles).
**Kevératus, la Proie et la Soif** (`MahoragaBoss.js` v4.1, 2026-12-09 ; JOKO : *« Bien plus dur et Bien plus violent c'est un monstre de classe A du troisième chapitre pourtant c'est un véritablement monstre de niveau royaume voire plus phase 1 et 2 c'e un combat ultra intense et intéressant »*, puis, sur la proposition : *« La Proie »*, *« La Soif monte »*, *« Sans prévenir »*, *« 1 victoire sur 3 au 89 »*). Tiré de son texte : *« le plus fort des chasseurs »*, *« sa soif de sang »*, *« sans prévenir, il se transforma en monstre »*. **Phase 1, la Proie** (au-dessus de 50 %) : chaque tour il choisit sa proie (le Traqué, sinon le plus blessé ; jamais seiryu) — l'état neuf **284 « 🎯 Sa proie »** (icône 2807, celle de la Marque du Chasseur), et la première fois le bandeau « 🎯 LA PROIE » ; si elle **agit** — tout sauf la Garde ; une riposte forcée ne compte pas —, « 🎯 Il voit le mouvement » : le Croc la frappe aussitôt ×1,5 (`proieForce`), sans lui coûter son tour (`Interactions.forcer`), une fois par tour ; la même proie quand les ennemis rechoisissent dans le tour. **La bascule, sans prévenir** (à 50 %) : trois griffures rouges traversent l'écran (`Sprite_Griffes`), l'éclair rouge, et **La Faim** frappe tout le groupe tout de suite, sans lui coûter son tour (`sansPrevenir`) ; la proie part. **Phase 2, la Soif** : à chaque fin de tour de la Bête, ses coups montent de **15 %** (`soif`, 10 tours comptés au plus, `soifMax` : ×2,5), « 🩸 La Soif ×1,3 » au-dessus de lui, « 🩸 ×1,3 » dans sa ligne ; **briser sa ⚡ Charge** (la rupture, `MecaBoss.defs.roue.rompu`) la fait retomber à zéro ; au Sceau elle ne monte plus. **Sa force** (`force`, tous ses coups sur les héros, pas ceux qu'il reçoit) : **170 %**. Mesure (simulateur, l'équipe du banc ; ⚠ elle ne se garde jamais, la Proie la punit à chaque tour) au niveau 89 : force 100, 2 victoires sur 3 ; 120, 4 sur 6 ; 145, 3 sur 6 ; **170, 2 sur 6** (gagnés en 16 et 19 tours, scellé ; perdus aux tours 6 à 8) ; au niveau 70, 1 sur 2. **Sa force monte d'une phase à l'autre** (v4.2, même jour ; JOKO, après l'avoir joué : *« plus de 10 minutes […] j'ai même pas réussi à passer la phase 1 […] il était juste plus sauvage […] logiquement, ça va être l'inverse. Au début, il y avait 7 de base, ça va. Après, 13-12, ok. Et en phase 3, il est complètement libre »* — lu : 70 %, 125 %, libre) : la Proie **70 %** (`forceProie`), la Bête **125 %** (`forceBete`, la Soif par-dessus), le Sceau **170 %** (`force`) ; la Proie, la Soif et sans prévenir restent (sauvage, pas écrasant). Mesure : niveau 89, **3 victoires sur 3** (15-17 tours ; la phase 1 dure 4 à 6 tours, la Bête 1 à 3, le Sceau 8) ; niveau 70, 1 victoire (23 tours : phase 1 10 tours) et 1 défaite au tour 6, encore en phase 1 (La Réponse sur ses arts adaptés et Déchaîné au tour 4, que l'IA du banc ne brise jamais). Bancs : `navigateur/la_proie_et_la_soif.js` (29 contrôles), `le_sceau_de_keveratus` (26), `16_mahoraga` (15).
**Kevératus, adapté à la personne** (`MahoragaBoss.js` v4.3, 2026-12-09 ; JOKO : *« c'est adapté à la personne et non aux attaques à la phase 3. Comme une aura de règle schématique. Au début, il s'adapte petit à petit. Et deuxième phase, il commence à s'adapter encore plus vite. Et troisième phase, là, il est complètement adapté, mais cette fois pas à la technique, mais à la personne. Comme mahoraga »*). Les phases 1 et 2 restent la Roue des arts (×1, ×0,7, ×0,4, ADAPTÉ ; puis ×1, ×0,5, ADAPTÉ). **Au Sceau, la Roue suit chaque héros** (seiryu compris) : tout ce qui vient de lui — un art, l'Attaque, un objet — passe par son cran à lui (`cransSceau`, défaut **0,1** : lu « complètement adapté », adapté à chacun dès le Sceau ; « 1, 0.1 » laisserait passer le premier coup de chacun), et chaque coup appelle La Réponse sur lui ; changer d'art ne sert plus à rien, il n'oublie personne, la fin de tour ne tourne plus les arts (la v4.0 les montait d'un cran). Le bandeau : *« Il est adapté à vous, chacun, plus à vos techniques : qui le frappe, il lui répond. Tenez 8 tours. »* ; « ☸ ADAPTÉ : Vesper » la première fois, puis « ☸ Vesper : il te connaît » ; sa ligne « ☸ ADAPTÉ À VOUS · ⛓ LE SCEAU 3/8 » ; la Roue, un secteur par héros debout, son initiale. Briser sa ⚡ Charge reste possible (la rupture compte les dégâts, ×0,1). Mesure (simulateur, l'équipe du banc ; ⚠ elle frappe toujours, et chaque coup au Sceau lui vaut une Réponse) : niveau 89, **3 victoires sur 3** en 18-19 tours (v4.2 : 15-17), deux héros tombés dans deux des trois ; niveau 70, comme en v4.2 : une défaite au tour 6, encore en phase 1, une victoire en 35 tours. `LaRoue.cranP / multP / adapteP / tournerP / secteurs`.

**Ardélia, la Souveraine Écarlate — le boss de fin** (`LAvatarDeLaFille.js` v1.0, 2026-11-06 ; JOKO : *« une phase une avec la reine écarlate du lore avec ses compétences et son combat et quand elle tombe a zéro elle parle un discours profond et philosophique sur eux puis une animation très stylé et le combat de l'avatar, elle représente la détermination mais surtout le dépassement des concepts, ex: le chant, brisé les domaines comme royaume impérial ou monde gelé elle brisé l'écran et affiche un fond en arrière de forêt perdu l'image ou même brisé des concepts du jeu […] fait bouger ou faussement crach ton jeu puis brisé l'écran même coup l'écran en deux dans son attaques de tranchant concepts pour brisé les domaines »*, puis *« Elle parle légèrement puis meurt et oui fait tout ai max c'est la boss de fin »*). La Bible : Ardélia, Revenante, *« elle revient quand elle meurt, tant que sa volonté tient »* ; l'Âme, *« un brasier gigantesque en forme d'aigle »* ; le Gardien du Chapitre 1, *« un aigle de feu […] peut-être n'est-ce que la Fille elle-même »*. Le combat : l'Arène de la carte 1 → **troupe 92**, la Reine (830) puis l'avatar (824). **Ce qui ne marchait pas** (joué) : « Combat » dans un combat ne fait rien (MV) — à 0 % elle tombait, victoire au tour 1, la troupe 831 jamais atteinte ; la page 1 de la 831, en « Moment » avec un texte vide, tournait en boucle (le combat ne commençait jamais) ; « COMBAT musique » et « TRANSITION » préparent le combat **suivant**, « setBattleSys » est ignoré en combat, « Changer le fond de combat » ne s'affiche qu'au combat suivant (et reste sur la carte) ; ses deux IA étaient celles de la Pondeuse et du Dernier des Petits (« ALWAYS ») ; 10 158 et 13 624 PV : l'équipe niveau 89 tuait chacune en un tour. **La troupe 92 maintenant** : tour 0, Immortel (elle ne tombe pas avant d'avoir parlé) ; à 0 % : Cendreux tombe (son −999, rendu mortel), son discours (3 messages à son visage F_Castle_02, puis la Bible en narration, *« Au Chapitre 1, l'âme refuse de mourir »* — **un brouillon, à JOKO**), `AVATAR chute` (le fond s'assombrit, des braises, l'aigle de feu se forme au-dessus d'elle et plonge en elle, éclair, l'image reste figée), « Transformer » en 824, « Soigner », Immortel de nouveau (« Soigner » retire tout), la musique xevel, l'interrupteur **318** « Ardélia · l'avatar », `AVATAR revele` (l'image figée vole en éclats, la bannière dit son nom et sa description) ; à 50 % (la phase 1 seulement : un « Si 318 OFF ») Battle-rapier et PHASE2 ; l'avatar à 20 % : l'éclair et l'Éclat · Or (repris de la 831) ; l'avatar à 0 % : deux phrases, `AVATAR fin` (elle brûle), elle tombe en boss (`collapseType` 1), Cendreux avec elle. **L'avatar brise les concepts**, quatre compétences neuves (noms à JOKO) : **Tranche-Concept** 1328 (`<TrancheConcept>` : une ligne de lumière coupe l'écran en deux, les moitiés s'écartent ; les domaines tranchés — réglage `domaines` : Monde Gelé 13, Domaine Déployé 16, Royaume Impérial 39, 198, 231 et `Royaume.fermer`), **Briser l'Écran** 1329 (`<BriseEcran>` : l'écran se fissure depuis elle et vole en éclats), **Le Jeu Plante** 1330 (`<FauxPlantage>` : l'image figée, la musique coupée, puis l'écran d'erreur de RPG Maker lui-même — `Graphics._errorPrinter` et le flou de `_applyCanvasFilter`, *« TypeError / Cannot read property 'concept' of undefined »* — `secondesPlantage` 3, puis elle le brise ; ni `SceneManager` ni `_errorShowed` ne sont touchés, un vrai plantage pendant ce temps reste affiché ; une fois par combat, sous 50 %), **La Main sur le Jeu** 1331 (`<MainSurLeJeu>` : l'image du jeu penche et tangue — CSS sur le canvas —, se déchire en bandes, et la vraie fenêtre tremble sur PC hors plein écran, `fenetreBouge`). Derrière l'écran brisé, la **Forêt Perdue** (`fondForet` : Meadow / Forest, les fonds de la carte 73) : elle reste tout le combat, et le chant la garde. `<BriseDomaines: 1328>` : un domaine qui s'ouvre — même le Monde Gelé posé sur elle, qui l'immobilise — est tranché à la fin de l'action qui l'a ouvert, sans lui coûter son tour (`Interactions.forcer`). Le **chant** : ses deux `<Chant:>` (copiées du troll, la dernière compte : *couplet_1, refrain, couplet_2*, partitions à écrire ; sans elles, MOG au hasard 60 s), sous 70 %. Pendant un effet, l'action attend (`isAnimationPlaying`) et la page aussi (`setWaitMode('avatar')` ; sans affichage, l'effet se termine seul). **IA au maximum** (niveau 100) : la Reine — Contre-Sort tant qu'elle n'est pas renforcée, La Règle du Lieu sur le plus faible (≤ 35 %), Le Compte Est Bon tous les 3 tours, Fleur Écarlate sous 50 % (25 %), Malédiction sur la meilleure magie, Trait Négatif, Venin Lent, Souffle Corrompu ; l'avatar — Tranche-Concept si un domaine est ouvert, Le Jeu Plante une fois sous 50 %, Briser l'Écran et La Main sur le Jeu en alternance (`LAvatar.depuis`), Âme Suprême sur le plus faible, Dôme Cosmique sous 30 %, Flammes d'Âme, Distribution des Rôles, Lame Maudite, Lame de Mana Sombre. Gardé tel que JOKO l'a mis : « Petits en nombre » (`<MecaNombre: 120>`, jusqu'à +120 % quand ses PV baissent ; la barre du boss le dit), les troupes 555, 831 (sa page 1 passe seulement en « Combat »), 832, les ennemis 832, 833, l'événement commun 65 « trnche monde ». **PV et mesure** (réglables) : Reine **70 000**, avatar **130 000**. Avec la copie corrigée de `lequipe_a_chaque_niveau` (les états vieillissent, `DIAG=92,89`) : à 120 000 / 200 000, deux défaites en phase 1 (tours 6 et 9) ; à 70 000 / 130 000, deux défaites — tour 6 la Reine à 5 000, tour 8 l'avatar à 75 % — : ce qui tue, c'est Fleur Écarlate et sa Pourriture, et Cendreux (rang A, 42 421 PV, Fournaise) ; l'IA du banc ne soigne presque pas. Banc : `navigateur/la_souveraine_ecarlate.js` (37 contrôles).

**Les plantages** (2026-11-03 ; JOKO : *« vérifie dans le jeu que crash. Je me saoule qu'il y ait autant de crash »*, puis *« Système de runes avec les pièges, c'est ça qui marche pas »*). Son « Cannot read property 'scope' of null » en combat : après « Garder / Piège » (une rune de zone), `LEcrit.choisirRune` **réactivait la liste des compétences**, cachée derrière la fenêtre des cibles ; une fenêtre cachée mais active répond encore aux touches et à la souris : un clic droit l'annulait, l'action se vidait, et la fenêtre des alliés relisait l'action vide. La liste reste inactive, comme après un OK ; et `YEP_BattleEngineCore` (`specialSelectionText`, marqué `[JOKO]`) ne lit plus une action vide. `GALV_TimedMessagePopups` (copie corrigée `[JOKO]`, l'original v2.0 dans l'historique git) : une bulle `<c:0>` lancée sans événement (un événement commun en processus parallèle) ou sur un événement absent plantait (« screenX of undefined ») — sur le joueur pour 0, pas de bulle sinon. Vérifié : la chasse aux bugs, 3 370 pages et événements communs joués, aucune erreur dans le jeu (les « ✎ » à part) ; le combat du troll (troupe 91) jusqu'au chant et retour, sans erreur. Banc : `navigateur/les_menus_de_combat.js` (chaque commande, ligne, rune au choix et cible de chaque héros, annulée d'un clic droit ; jamais deux fenêtres de saisie actives ; les deux contre-épreuves).

**Le Monde Gelé** (`LeMondeGele.js` v1.0, 2026-12-05 ; JOKO : *« le monde gelé je le veux plus intéressant et que l'arrière plans change
puis part après l'effet »*, puis, sur la proposition : *« Le dégel qui éclate »* et *« Boss : 2 tours »* — pas pris : le monde qui nourrit seiryu,
les figés en bleu). L'état 13 (Parole de glace 24, l'Ultime 799, Le Froid Rendu 800) fige 5 tours. **Avant** : l'événement commun 6 demandait le
fond « Crystal » — « Changer le fond de combat » ne s'affiche qu'au combat suivant et reste sur la carte : jamais pendant le gel, puis tous les
combats d'après en cristal ; sa teinte (gris 255) était ignorée par MOG_TimeSystem en combat, sur toute carte à heure du jour. **Maintenant** :
dès qu'un combattant est gelé, le fond `fond` (Crystal, Crystal) monte en fondu par-dessus celui du combat (juste au-dessus du fond, sous les
combattants — YEP retrie les calques à chaque image : `updateZCoordinates` la remet), un givre aux bords, Ice1 ; la teinte de l'événement joue
(`teinte`) ; quand plus personne n'est gelé (dégel, le dernier figé tombé, Ardélia qui tranche, la fin du combat), la glace se fissure (Ice4,
un éclair), le décor part en fondu, la teinte d'avant le gel revient. En combat, le « Changer le fond de combat » de l'événement 6 ne s'exécute
plus (`evenement`) ; une partie restée « en cristal » est réparée en arrivant sur une carte (seul cet événement posait ce fond). **Le dégel qui
éclate** : ce qu'un ennemi reçoit figé (le chiffre affiché) est retenu ; au dégel il éclate pour 30 % (`eclat`, « ❄ La glace éclate · n ») — pas
s'il meurt figé, pas quand Ardélia tranche, pas à la fin du combat. **Les boss** (rang S, `<Boss>`, `<Meca…:>`, `<Phases:>`) : figés 2 tours
(`toursBoss`), « ❄ 2 tours · il résiste », puis « ❄ Il brise la glace ». Aucune fiche, l'événement 6 intact. ⚠ En combat, YEP coupe
`Game_Action.applyGlobal` : l'événement d'une fiche est réservé par sa séquence (`actionActionCommonEvent`). Vu dans un vrai combat : le gel au
tour 1, la teinte, le dégel à la fin du tour 5, deux éclats, la teinte d'avant, la carte intacte. Banc : `navigateur/le_monde_gele.js` (28
contrôles, avec les contre-épreuves : plugin coupé, la carte passe en cristal et aucun décor).

**Le Royaume se brise** (`LeRoyaumeSeBrise.js` v1.1, 2026-12-05 ; JOKO : *« Fait un peu un truc similaire pour la royaume impérial »*, puis,
à « son texte dit « Il n'y a pas d'autre effet » : j'ajoute une mécanique ? » : *« Le décor seulement »*). La séquence d'action de JOKO sur le
Royaume Impérial (71) pose déjà le château (DemonCastle1 / 2, sa ligne `eval`) ; rien ne le rendait : les deux minutes tombées (ou Ardélia qui
tranche), il restait jusqu'à la fin du combat. Maintenant, pendant le Royaume, une ombre violette aux bords (`ombre`) ; à la fermeture, quelle
qu'elle soit (`Royaume.actif()` qui retombe), le château passe devant, le vrai fond du combat revient dessous, et **ses âmes s'envolent** (v1.1 ;
JOKO, sur les fissures de la v1.0 : *« Non pas fissuré autres chose »*, puis *« Les âmes s'envolent »*) : de la fumée d'ombre et 90 lueurs
violettes qui montent, le château qui s'efface en montant un peu, Darkness3 (`son`, `fondu`). Un décor recréé pendant le Royaume (le retour du chant) reprend le château
(`$gameTroop._royaumeFond`). Rien ne change au combat : ni la fiche 71, ni sa séquence, ni RoyaumeImperial. Banc :
`navigateur/le_royaume_se_brise.js` (14 contrôles : un vrai tour où ludwing le lance, la fermeture du temps (les âmes montent, le château s'efface), la tranche, le décor recréé, la mort
rendue comme avant, et la contre-épreuve — plugin coupé, le château reste). `le_royaume_imperial` rate toujours « le compteur descend » (le
minutage, plugin coupé aussi).

**Le froid confié** (`LeFroidConfie.js`, 2026-10-19, le rework de Korrah) : JOKO a choisi *« Piste 1,
le froid confié : Korrah joue deux corps avec seiryu, ses sorts d'Hiver chargent seiryu, et « change »
devient l'échange de place »*, puis *« Oui, écris tout comme listé »*. Chaque compétence d'Hiver confie
à seiryu **autant de froid que de PM payés** (jauge 0-100, état 243 et son compteur). Chacune de ses
actions en prend 25 : soins ×1,25 (JOKO : *« Baisse les soins chargés de seiryu à ×1,25 au lieu de
×1,5 »*), gardes +1 tour et **❄ Le froid mord** (246 : qui frappe le protégé
s'engourdit), coups de glace ×1,5 qui engourdissent — il reste un soutien, sous le plus petit Hiver de
Korrah. L'ordre **« Rends-le »** vide tout (dégâts × (1 + froid ÷ 50), Gelure dès 50). **Le Froid
Rendu** (800) coûte la jauge pleine + 100 PT, 0 PM (`<FroidConfie: 100>`). Tombé **chargé**, le froid
**revient sur elle** : Engourdissement, et dès 60 **❄ Saisie** (244) — un tour perdu, celui-ci si elle
n'a pas joué, sinon le suivant ; éteint avec elle, il se perd. **Change** (438) — son effet n'était
codé que dans `TraitsAme`, éteint — échange sa place avec l'allié (rendue en fin de combat), lui
reprend ce que **les ennemis** ont posé, et détourne sur elle les coups ennemis ciblés sur lui
pendant 3 tours (245). Tous les chiffres sont des réglages du gestionnaire. La classe 5 n'est pas
touchée. Banc : `navigateur/le_froid_confie.js`.

**Ses capacités** (`LeFroidConfie.js` v1.1, 2026-10-20) : JOKO veut des capacités de base *« beaucoup
plus intéressantes […] pas forcément bordélique »*, un héros à la fois, et a validé pour Korrah
*« seiryu suit le coup, +50 % sur l'engourdi, seiryu en profite aussi, Ralentir confie son froid,
Elle Prend Ta Place prend sa place »*. Cinq balises, sur dix fiches (noms, formules, coûts et
niveaux inchangés) : `<SeiryuSuit>` (Pas de Côté, Traverser, Trois Fois Avant Lui — quand son
action est finie, seiryu avec ≥ 25 de froid frappe la même cible de son coup chargé, sans perdre son
tour), `<SurEngourdi>` (Trait Foudroyant, Contre-Prise, Fil de Foudre — +50 % sur un ❄ engourdi,
réglage `bonusEngourdi`), `<ADeux>` (Prise de Position, Le Souffle Retenu — seiryu reçoit aussi ce
qu'elle se donne), `<ConfieFroid>` (Ralentir — confie son coût comme l'Hiver), `<APlace>` (Elle
Prend Ta Place — 🔄 À sa place `toursAPlace` = 2 tours, sans échange de rang ni d'états). La boucle :
Ralentir et les coups chargés de seiryu engourdissent, ses capacités frappent les engourdis, et
seiryu chargé suit ses coups. **Deuxième paquet** (v1.2, même jour : *« seiryu suit le coup, +50 % sur
l'engourdi, seiryu en profite aussi, et elle reprend du froid pour engourdir »*) : `<SeiryuSuit>`
Lecture du Geste, Sceller la Voix, Trois Temps ; `<SurEngourdi>` Instant Foudroyant, Vague
Équilibrée ; `<ADeux>` Contre-Sort, Prendre l'Élan, Charge Statique ; et une balise neuve,
`<ReprendFroid>` (Paume Immobile, Point Creux) — elle reprend `charge` (25) de froid à seiryu, une
fois par action, et ce que le coup touche s'engourdit à coup sûr, sans dégâts en plus. 20 fiches en
tout. Banc : `navigateur/les_capacites_de_korrah.js`.

**Ce que Korrah fait se voit** (`LeFroidConfie.js` v1.3, 2026-12-06 ; JOKO : *« le truc que t'as fait pour Vesper, fais-le pour Cora »*,
puis, sur les pistes : *« K1 La ligne de Korrah, K2 Les signes dans sa liste, K3 + K4 L'engourdi et le froid annoncés »* — pas pris : K5 —, et,
la première version vue : *« pas utiliser trop d'indications sur l'écran parce que ça peut être confusant parfois »* — lu : seulement ce qui change
une décision). Rien ne change au combat, aucune fiche : on montre, avec les chiffres des réglages. **K1, sa ligne** (au-dessus de celle de Vesper,
à droite ; effacée sous la liste et sur l'écran de victoire) : « ❄ 60 » et sa jauge en crans de `charge` (un cran plein = une action chargée de
seiryu), « Le Froid Rendu prêt » quand il part vraiment (la jauge **et** ses 100 PT, `meetsSkillConditions`), « 🎯 Concentrée » quand elle l'est,
« ◆ Onde ●●○ » — la tête en l'air (là tout le combat) n'y est pas. **K2, un signe au plus par ligne de sa liste** (en combat), le plus important :
« Rends-le » « ❄ ×2,2 · Gelure » (×(1 + froid ÷ 50), Gelure dès 50 ; « ❄ rien à rendre »), Le Froid Rendu « ❄ prêt » / « ❄ plein · PT » /
« ❄ 60/100 », l'Hiver « ❄ +12 » (le froid vraiment confié ; « ❄ plein »), « ✦ seiryu suit » (`<SeiryuSuit>`, 25 de froid, debout), « ❄ ×1,5 »
(`<SurEngourdi>`, un engourdi est là) ; ni le flux ni la tête en l'air ligne par ligne (sur la première capture, presque chaque ligne portait
« ✦ juste » ou « 💭 15 % »). L'aide de la technique sous le curseur le dit en clair, avec le flux (« ✎ Penser juste · flux 1 → 2 ») et « ◎
Concentrée » (◎ : `drawTextEx` coupe 💭 et 🎯 en deux). **K3** : au choix de la cible, « ❄ Engourdi · ×1,5 » seulement si la technique en profite
et que la cible l'est ; au coup, « ❄ Sur l'engourdi ×1,5 » flottait déjà. **K4** : quand Le Froid Rendu peut partir, « ❄ Le Froid Rendu est prêt »
flotte une fois au-dessus d'elle (de nouveau après être retombé ; vu aussi quand les PT arrivent après la jauge). `LeMouvement.tete` donne la tête en
l'air (qui, 15 %, ×1,25, l'état, `visee`). Réglages `ligneKorrah`, `signesKorrah`, `engourdiSeVoit`, `froidAnnonce` ; `FroidConfie.signes(k,
skill)` (tous ses signes ; `liste: false` = l'aide seulement), `FroidConfie.ligneKorrah()`. Banc : `navigateur/la_ligne_de_korrah.js` (45 contrôles :
chaque signe contre ce qui arrive vraiment, un seul signe écrit par ligne, et les contre-épreuves — seiryu absent, 10 de froid, pas d'engourdi, une
zone, sans posture, sans les PT, une cible pas engourdie, une technique qui n'en profite pas, Vesper, hors combat).

**La tête de Korrah** (`Korrah.js` v1.4, 2026-12-07 ; JOKO : *« Pour finir avec korrah 🥹 »*, puis, sur les pistes K-A à K-D : *« Oui a tout mais
bras de fer avec vesper juste »* et *« Oui duo et une interactions aussi »*). Son profil : *« la plus RÉSISTANTE du groupe, physiquement et mentalement — la
deuxième plus forte (un bras de fer […] a déjà cassé une table) et un GÉNIE incompris en stratégie »*, *« la tête en l'air poussée à l'extrême »*. **Trouvé en
le faisant** : sa jauge (variable 12, 1-10) et ses cinq états (25 Méditation Profonde, 24 Maladresse, 23 Distraite, 62 Normal · Korrah, 22 Éveil du Génie)
**dormaient** — aucun n'était posé sur elle, rien ne bougeait la jauge en combat (pas « Distraite en permanence » : rien du tout) ; et la note de Maladresse
(24) plantait en silence (`action` n'existe pas dans un effet de YEP, et son effet « à l'établissement » ne joue jamais sur un coup raté). **K-A, sa jauge
vit** : 5 au début de chaque combat (`concDepart`) ; Penser juste +1, Focalisation +3, le geste juste +1 ; un coup raté −1, un gros coup encaissé (15 % de ses
PV) −2 ; en fin de tour un cran vers 5 ; ses états posés **en combat** par leur propre condition (`<Custom Passive Condition>`, telle que JOKO l'a écrite :
Méditation Profonde portait la restriction 4 (elle ne pouvait pas agir, alors que sa note dit qu'une action sur trois échoue) — JOKO, 2026-12-09 : *« Comme tu veux »* : restriction **0**, sa note décide (un coup sur trois à 0, « 🌀 La tête ailleurs… rien » au-dessus d'elle) ; Distraite, −15 % de précision ; l'Éveil, un coup physique sur deux dévié) ; ce que la note de Maladresse ne
pouvait pas faire, le plugin le fait (un objet tombe une fois sur deux, `objetTombe` ; un coup physique raté fait trembler la terre, ATQ × `ondeDeChoc` %
sur les ennemis) — le reste de sa note n'est pas exécuté. La jauge **remplace les 15 % de K1** (`LeMouvement.tete.rateDe`) ; 🎯 Concentrée reste son coup
sûr. Sa ligne : « 🎯 7 », « 🎯 3 · Maladresse ». **K-C, elle tient** : un coup qui la mettrait à terre la laisse à 1 PV, une fois par combat (« 💪 Elle
tient ») ; une gêne de l'esprit (`etatsMentaux` : confusion, sommeil, charme, terreur, Effroi…) ne la tient qu'**un tour** (`toursMentaux`). **K-B, le coup
d'avance** : « 🧠 Prévoir » dans ses ordres avant la Garde — ne prend pas son tour, une fois par tour, à 6 de concentration (`prevoirSeuil`), coûte 2
(`prevoirCout`) ; un plan pour le tour qui vient : **devant** (si on frappe le plus blessé, seiryu s'interpose ; sans seiryu debout, elle), **brise** (un
ennemi qui se garde ou soigne les siens : elle le frappe ×1,5 et lui ôte ses bonus, sans perdre son tour — `Interactions.forcer`), **relève** (quelqu'un sous
30 % : 25 % de ses PV) ; pas servi à la fin du tour, il est perdu ; l'aide dit « 🎯 7 → 5 · pour le tour qui vient ». **K-D, le bras de fer** : **1334
« Bras de fer »** (Combo, type 25, `<unison item actors: 1, 2>`, 20 PT chacune, appris au niveau 1 — le premier des deux dans l'équipe le lance) : sur un
ennemi qui prend son élan (261), l'élan est brisé ; sur la ⚡ Charge d'un boss, leurs deux ATQ contre la sienne (20 à 90 %, la chance dite au choix de la
cible), gagné, la rupture (`MecaBoss.rompre`) ; **1335 « Défi : Bras de fer »** (Korrah, 10 PT, sur Vesper seulement) : debout, le sol craque, les deux ATQ +25 %
3 tours, la gagnante prend 20 PT — une ligne de LesInteractions (Korrah → 1335 → Vesper) ; ses répliques, à la demande de JOKO (*« imagine un dialogue »*, 2026-12-07) : cinq de chaque côté, chacune va avec n'importe quelle réponse réécrites sur *« plus humain et logique »* : Korrah a une raison (Vesper crispée, l'ennemi qui les prend de haut, sa tête ailleurs, *« j'ai cassé la table »* de son profil — un souvenir), elles le font debout, coude contre coude (pas de table : l'annonce dit « 💥 Le sol craque ! »), Vesper accepte en amie, à sa façon ; il les réécrit dans le gestionnaire. Les noms restent (JOKO, 2026-12-09 : *« Comme tu veux en fait c'est juste des interactions entre »* [elles deux]). Une
partie commencée les apprend au premier combat. Une jauge qui n'a pas commencé (0 : un banc sans `BattleManager.setup`) ne pose aucun état. `KorrahTete._eteint = true` rend la v1.3 ; `la_tete_en_lair` l'éteint pour tester K1 seule. ⚠ YEP appelle
`endTurn` plusieurs fois par tour : le retour vers 5 est gardé par tour (`$gameTroop._concTour`). Banc : `navigateur/la_tete_de_korrah.js` (46 contrôles, avec
les contre-épreuves).

**seiryu grandit** (`Korrah.js` v1.5, 2026-12-10 ; JOKO : *« Ok juste pour l'avatar de korrah il est inutile honnêtement ? »*, puis, sur les pistes
S1-S3 : *« Oui a tout même la classe »*, et, sur sa classe : *« Les deux »*). **Mesuré avant** (66 combats, niveaux 20-89) : ~1 % des dégâts de l'équipe,
9 347 PV soignés, 29 % des coups ennemis encaissés ; au niveau 1, 571 PV et 18 d'ATQ contre 7 360 et 245 pour Korrah (les héros ont les mêmes
statistiques à tous les niveaux, lui suivait sa classe). **Trouvé en le faisant** : le 2026-11-27 (« IUUH »), JOKO a remplacé ce que la classe 5 lui apprenait
par cinq Paroles (Guérir 8, Souffle du Nord 925, Vague Grand 219, Flux de Mana 297, Bénédiction Stellaire 298) — depuis, **chaque ordre de Korrah répondait
« Ne sait pas encore »** et son IA (`choisir`) ne trouvait rien : MV jouait pour lui en combat auto. **S2, sa classe, « les deux »** : ses cinq Paroles au niveau 1,
en tête, et ses techniques d'Avatar d'avant IUUH rendues (469, 470, 471, 1259, 1261 au niveau 1 ; 1249, 1250, 1260 au 25 ; 1251, 1252, 1262 au 50 ; 1253, 1254 au
85 — 13 entrées) ; une partie déjà commencée les apprend en entrant au combat (rien n'est oublié). Son IA s'en sert : l'urgent Ce Que Le Dragon Rend puis
Guérir (5 PM), ses coups Vague Grand (un ennemi) et Souffle du Nord (la zone, d'abord contre trois ou plus) devant ses poings, hors « Assaut » la Bénédiction
Stellaire (143) si personne ne la porte et le Flux de Mana (130) à qui a moins de la moitié de ses PM. **S1, il grandit avec elle** : chaque statistique vaut au
moins `partKorrah` **75 %** de celle de Korrah (base + équipement, sans ses bonus de combat) — un plancher, sa classe n'est pas touchée : au niveau 1, 571 → 5 520 PV,
18 → 183 d'ATQ ; au niveau 89, ses PV restent ceux de sa classe (7 067). **S3, sa garde se voit** : « 🛡 1 240 » dans la ligne de Korrah, ce qu'il a encaissé ce
combat (`encaisseDansLaLigne`), rien à 0. **Mesure** (`lequipe_a_chaque_niveau`, mêmes 60 combats, niveaux 20-89) : ses soins **7 549 → 78 562 PV**
(×10), sa part des dégâts 0,5 → 0,1 % (en « libre », il couvre, bénit et soigne avant de frapper ; « Assaut » le fait frapper), il encaisse 31 → 23 % des coups
ennemis, tombé 3 → 2 fois ; 51 → 53 victoires sur 60, 3,47 → 3,35 tours ; boss 4/6 → 4/6. Banc : `navigateur/seiryu_grandit.js` (20 contrôles).

**seiryu pense** (`Korrah.js` v1.6, 2026-12-10 ; JOKO : *« Même les odre donné. Il faut mettre beaucoup plus stratégique et intelligence »*, puis, sur
les pistes : *« I1 Il pèse, I2 Il anticipe, I3 Ordres intelligents »* — pas pris : I4, l'intelligence liée aux paliers et un mot au-dessus de lui ; Sauvage reste
comme avant). **I1, il pèse** (dès « Dressé ») : chaque technique qu'il peut payer, sur chaque cible, en vrais chiffres — le soin qui sert (jamais le surplus ;
la vie d'après le coup qu'on voit venir : sous le quart ×4, sous 55 % ×1,6, à 95 % presque rien ; Korrah ×1,4, elle tombe il tombe), les dégâts de la formule
(élément, défense), achever, l'ennemi qui fait le plus mal (sa mémoire), un bouclier qu'une faiblesse briserait, garder de quoi payer un soin d'urgence ; « Assaut » :
ses coups seuls ; « Devant moi » : jamais un coup. **I2, il anticipe** : l'élan d'un ennemi (261), la ⚡ Charge d'un boss (207), la cible qu'un Marqué montre
(LeMarqueSeLit) — il soigne avant le coup qui la mettrait au bord, la garde de groupe pèse plus, son blindage (Posture de Fer) aussi ; « Devant Vous » seulement
quand quelqu'un est sous le quart (MV ne fait prendre le coup qu'à la place de qui est au bord). **I3, les ordres** : « Vise ça » (1255) prend son meilleur coup à
une cible sur celle de Korrah (Vague Grand sur une faiblesse à l'eau ; plus toujours Poings Enchaînés) et la garde (×1,5, `focusOrdre`) jusqu'à ce qu'elle tombe ou
que le combat finisse ; « Soigne-le » (1264) : le moins cher qui rend ce qui manque (Guérir pour 300 PV), sinon le plus fort, Le Souffle Long si trois sont blessés ;
Étau, Unisson, Rends-le restent exacts (*« contrôle total »*). Réglages `ilPense` (non : la liste de la v1.5), `focusOrdre`, `ordreVise`, `ordreSoigne` ;
`Seiryu.noter / menaces / penser / meilleurSur / soinPour / focus / _sansPenser`. **Mesure** (`lequipe_a_chaque_niveau`, les mêmes 60 combats que la v1.5, niveaux 20-89) : 53 victoires sur 60, 3,35 tours ; ses soins 78 562 → 80 597 PV ; sa part des dégâts 0,1 → 0,2 % (il frappe quand personne n'a besoin de lui : le Souffle Qui Couvre, puis Souffle du Nord contre trois et plus) ; il encaisse 21 % des coups, tombé 2 fois ; boss niveau 89 3/3 en 3 tours ; niveau 70 0/3 à la première série, 1/3 (20,7 tours) à la seconde — comme la v1.5 (1/3) : du bruit. Banc : `navigateur/seiryu_pense.js` (20 contrôles).

**Un plugin par héros** (`Vesper.js` v1.0, `Korrah.js` v1.0, 2026-12-06 ; JOKO : *« il y a beaucoup de plugins uniquement pour eux deux […]
c'est plus simple de tout mettre sur un seul plugin et de tout relier »*, puis, sur les pistes : *« F1 Un plugin par héros »* et *« F2 Les doublons en
une règle »*). **F1, fait** : `Vesper.js` réunit LePacteDeSang et LesStylesDeVesper, à la place du Pacte dans la liste (ils s'y suivaient) ;
`Korrah.js` réunit SeiryuLeFamilier, AvatarDeKorrah, LeFroidConfie et LeMondeGele, **à la place de LeFroidConfie** (seiryu passe de la 166ᵉ à la
203ᵉ, le Monde Gelé de la 229ᵉ à la 203ᵉ : vérifié, aucun plugin entre les deux ne dépend de leur ordre au chargement). Le code de chacun est gardé
tel quel, section par section, dans son ordre ; un seul écran de réglages par héros (`PluginManager.parameters('Vesper' | 'Korrah')`) ; les six
anciens fichiers restent sur le disque, **éteints** (leur description le dit). Partout dans ce fichier, « `LeFroidConfie.js` », « `SeiryuLeFamilier`
», « `LesStylesDeVesper` »… désignent désormais leur section dans `Korrah.js` ou `Vesper.js` (leurs API — `FroidConfie`, `Seiryu`, `StylesVesper`,
`PacteDeSang`, `MondeGele` — ne changent pas). **Une ligne par héros** (réglage `uneLigne` de chacun) : le Pacte et le Masque (« 🩸 40 % ·
MASQUE », les mots de l'ancienne ligne, sa jauge et le trait du seuil) entrent dans la ligne du Style de Vesper, la ligne du Pacte se tait (en Lame, elle ne disait que « ⚔ sans
Masque · ⚔ Lame ») ; les PV de seiryu entrent dans la ligne de Korrah (« seiryu 840 PV · ❄ 60 », quand sa rangée de statut est hors de l'écran), la
ligne de seiryu se tait. Les fenêtres restent (l'écran de victoire, les bancs les nomment). **F2, fait** (les doublons mesurés, puis JOKO : *« La plus forte »*,
*« La plus forte reste »*, *« Rien à changer »*). **Un coup, un vol de vie** (`Vesper.js`, réglage `volUnSeul`) : quatre choses lui rendaient des PV à chaque
coup et s'additionnaient — le Style Sang (20 %), la Voie du Sang (MaitriseVoies, 45 %), le Berserker (25 %), le drain de la fiche (100 %) : un coup en Sang
rendait 66 %, la Pluie de Flèches 168 %, sous le Berserker et le Masque 193 %. Pendant un coup sur un ennemi, chacune dit ce qu'elle rendrait
(`PacteDeSang.vol`), et à la fin du coup **seule la plus forte de celles qui passent** rend (en Garde, la Voie et la fiche ne passent pas : le Berserker
rend ses 25 %) ; le Pacte brûlé sous le Masque rend **à côté** (la Dette paie). Lame Liquide en Sang 66 → 46 % (l'Attaque aussi, jusqu'au retrait de sa Voie par défaut : plus bas), Première Entaille sous le Berserker 92 → 46 %,
la Pluie 168 → 100 % ; la ligne dit « 🩸 Sang · rend 25 % » sous le Berserker (« rend 20 % +25 % » avant). Mesuré avant de choisir (simulateur, 16 combats
par niveau, 28-89, Vesper en Sang) : dans le bruit. **La riposte la plus forte reste** (`LeMouvement`) : `<Riposte>` arme `Math.max` du Reflux déjà armé —
Posture de Parade, un art de l'Onde, remettait à ×1 le Reflux ×2 qu'elle venait d'armer ; les gardes du Miroir gardent leurs deux ripostes (Reflux ×1
et Renvoi : le Renvoi part au 1er coup, le Reflux au suivant). **Korrah** : Change et `<APlace>` sont déjà une règle (l'état 245, le même
`applySubstitute`), « Protège-le » en est une autre (seiryu prend le coup) : rien ne change. Banc : `navigateur/un_coup_un_vol.js` (20 contrôles, avec les
contre-épreuves : la règle coupée rend 66 / 168 / 92 %, la ligne d'avant ; le Reflux remis à ×1). La ligne « boit le sang de la blessure » ne s'écrit
que pour la part qui rend ; `la_regle_pour_tous` compte la part offerte par la Voie (Ouvrir, un drain de fiche, la couvre) et joue Vesper dans son action ;
`les_verbes` accepte un Reflux ×2 sur Contre-Éclat (ses deux échecs d'avant restent : les balises 1145, 1117, 1179 ; Cloison). Une ligne qui ne tient plus en police 12 se resserre : l'adaptation de la Garde ne garde que le nom de la plus forte (« ⚙ Physique +1 ») ; un Pacte à 0 ne s'écrit pas. Bancs : `la_ligne_du_style` (32), `la_ligne_de_korrah` (47),
`21_le_retrait_des_dons` (27 : seiryu et sa place, allumés dans `Korrah.js`).

**Le Registre** (`LeRegistre.js`, 2026-10-19, le rework de ludwing) : JOKO a choisi *« Piste 1, le
Registre : les âmes deviennent sa monnaie, il les gagne en prenant (morts, drains) et les dépense
pour tout (invocations, copies choisies, mises, Royaume), un seul Domaine où tout est gratuit »*, et
décrit le personnage *« comme Megumi ou Shikamaru […] Orochimaru […] beaucoup plus de ruse que les
autres »* — un stratège, pas le plus fort. **Gagner** (variable 15, compteur ✦ Âmes = état 247) :
+1 par mort (PorteurDAmes ; +1 de plus quand c'est lui qui tue, LouCopySystem), +2 si le mort était
**👁 Marqué** (213), +1 par drain à lui qui touche (+1 sur un Marqué) ; la technique d'un Marqué est
copiée dès la première fois. **Dépenser** : invocations (type 8 — JOKO l'a retiré de la classe 3 le 2026-10-29, voulu : elles ne sont plus dans son menu) ; la branche
**Copies** (type 26, en combat, seulement s'il a des copies) — 2 âmes, ni PM ni PT, consommée,
et **« à sa mesure »** (JOKO : *« chaque copie frappe 50 % de son Ombre — Nuit, avec l'élément et les
effets de la technique volée »* ; réglages `puissanceCopie`, `referenceCopie` 1224 — Copie d'Âme, au
hasard, reste à moitié de ses stats) ; mises : Roulette du Destin jusqu'à 5 âmes (+1 au seuil de la variable 5,
1 chance sur 30 chacune), Arme d'Ombre jusqu'à 3 (un tirage de plus de la variable 41 par âme, le
meilleur gardé) — les événements communs 1 et 22 ne sont **pas** modifiés, la mise s'ajoute à leur
tirage. **Le Domaine** = l'état 198 (Ténèbres Impériales) : copies gratuites et gardées, mises au
maximum offertes, invocations jamais grisées (InvocationAmes les grisait faute d'âmes malgré
RoyaumeImperial) ; `LouCopySystem` pointe sur 198 (il attendait l'état 39, que rien ne pose). Le
Royaume Impérial (71) reste tel que JOKO l'a écrit. Banc : `navigateur/le_registre.js`.

**Ce que ludwing fait se voit** (`LeRegistre.js` v1.1, 2026-12-06 ; JOKO, sur les pistes de ludwing : *« La ligne de ludwing »* et *« Les signes dans sa
liste »* — pas pris : le Marqué au choix de la cible, un plugin ludwing). Rien ne change au combat, aucune compétence : on montre, avec les chiffres des
réglages. **Sa ligne** (sur la rangée de celle de Korrah, à gauche, au-dessus de celle de Vesper ; elle s'arrête avant celle de Korrah ; effacée sous la liste
et sur l'écran de victoire) : « ✦ 12 âmes ×1,2 » (le × de ses vrais dégâts, 10 âmes comptées au plus), « 😵 DÉF −21 % » seulement au-delà de 5, « 👑 tout
gratuit » dans le Domaine (le temps du Royaume est déjà en haut de l'écran : pas répété). **Sa liste** (en combat), un signe au plus par ligne : une copie
« ✦ −2 » (« ✦ 1/2 » grisée, « ✦ gratuit » dans le Domaine), une invocation pareil, la Roulette « ✦ mise 5 » et l'Arme d'Ombre « ✦ mise 3 » (« ✦ 5 offertes »
dans le Domaine ; sans âme, rien) ; l'aide le dit en clair avec ce que la dépense change (« 12 → 7 · ×1,2 → ×1,14 · DÉF −21 → −6 % ») — pour les mises, elle
remplace la 2ᵉ ligne de leur description, qui disait la même chose sans chiffres. **L'icône de l'état 259** (le poids des âmes) était « AGI ↓ » (62) : « DÉF ↓ »
(59), ce qu'il perd. Réglages `ligneLudwing`, `signesLudwing` ; `Registre.ligne()`, `Registre.signes(ludwing, compétence)` ; Korrah.js retient où commence sa
ligne (`_gaucheTexte`). Banc : `navigateur/la_ligne_de_ludwing.js` (28 contrôles : la ligne contre ses vrais dégâts et sa vraie DÉF, chaque signe contre ce qui
part vraiment, la vraie liste et l'aide, l'icône, et les contre-épreuves — sans lui, hors combat, sans âme, une Parole, Vesper).

**Les jeux de ludwing** (`LesJeuxDeLudwing.js` v1.0, 2026-12-07 ; JOKO, sur les pistes du stratège : *« Lp1 et 2 oui mais explique le 1 d'abord »*, puis,
sur le détail : *« Oui tout »* — le jeu d'ombres et le Pari ; la Mue, citée, n'est pas faite : à JOKO). **Le jeu d'ombres** (Shikamaru) : la **Rune de Lien : Le Jeu
d'Ombres** (1333, branche de l'âme — son don, elle part tout de suite —, un ennemi, apprise au niveau 1 ; un héros d'une partie commencée la reçoit au premier combat)
lie un ennemi : état **283 « 🌑 Lié »** (icône 2596, le nombre de tours). Dès le tour d'après, il joue **juste après ludwing** et l'**imite** : ludwing frappe X → il
frappe X (de sa propre attaque) ; ludwing le frappe → il se frappe lui-même ; un coup de zone → un de ses alliés au hasard ; ludwing se garde → il se garde ; un soin,
une rune, une dépense → il ne fait rien ; ludwing n'a pas joué (tombé, immobilisé) → le lien casse. **Le prix** (`<Ames: 2>`, sa monnaie, ni PM ni PT ; gratuit dans le
Domaine) : 2 âmes (le lien et son premier tour), puis 1 au début de chaque tour d'après (`coutTour`) — sans âme, « 🌑 Plus d'âme : le lien casse » ; 3 tours
(`toursMax`), puis « 🌑 L'ombre le lâche ». **Un boss** (rang S, `<Boss>`, `<Meca…:>`, `<Phases:>`) : 1 tour (`toursBoss`), et il n'imite que les coups (« 🌑 Il
résiste » : se garder ou soigner, il joue). **À l'écran** : au-dessus de lui pendant la saisie « 🌑 Il imitera ludwing » (par l'étiquette de LeMarqueSeLit, qui ne relit
pas son coup), dans la liste de ludwing « 🌑 frappe » / « 🌑 rien » (et l'aide le dit), sur la rune « ✦ −2 » / « ✦ gratuit » / « ✦ 1/2 ». **Le Pari** (*« le plus CHANCEUX du
groupe »*) : **« 🎲 Parier »** dans ses ordres, juste avant la Garde — ne prend pas son tour, une fois par tour ; une liste de paris lisibles, sur le tour qui vient :
« Ils vont me viser » (toujours), « (l'ennemi le plus entier) tombe ce tour » (s'il a encore la moitié de ses PV, `seuilEntier`), « Personne ne tombe » (seulement si un
héros est sous 35 %, `seuilDanger`) ; la mise ◂ ▸ de 1 à 5 âmes (`miseMax`), payée tout de suite ; l'ordre devient « 🎲 Me viser · 4 », grisé. Gagné : la mise ×2
(`gain`, « 🎲 Gagné · +8 », Coin) ; perdu : perdue — sauf 1 fois sur 4, « 🍀 La mise revient » (`chanceRendue`, sa chance) ; dans le Domaine, la mise (5) est offerte ;
un pari pas joué (la fin du combat avant) est rendu. **Trouvé en le faisant** : un ennemi qui attaque deux fois avec la compétence 1 (l'imitation le fait, et bien des
ennemis aussi) la faisait copier par LouCopySystem, et LeRegistre faisait alors payer **son Attaque** 2 âmes, comme une copie — l'Attaque et la Garde ne sont jamais
des copies (`LeRegistre`). `Registre.ajouter(n, pourquoi)` (une dépense ou un gain annoncé). Réglages : `ombre`, `competenceOmbre`, `etatLie`, `coutTour`, `toursMax`,
`toursBoss`, `pari`, `nomParier`, `miseMax`, `gain`, `chanceRendue`, `seuilEntier`, `seuilDanger`, `sonPari` ; `LesJeuxDeLudwing.lier / casser / imite / paris / parier /
regler / _eteint`. Après LeMarqueSeLit dans la liste (il refait le choix d'un ennemi lié au dernier moment). Banc : `navigateur/les_jeux_de_ludwing.js` (42 contrôles ; combat « Très rapide »).

**Le jackpot, un vrai pari** (`JackpotHakari.js` v2.0, 2026-12-22 ; JOKO : *« Mec le jackpot / Rework »*, *« Ou voire si on peut l'améliorer »*, puis, sur J1-J6 : *« Tout »*).
**Mesuré avant** : la Roulette du Destin (14, 100 PM) lance l'événement commun 1 (1 chance sur 30, puis « Oui » pour relancer : 50 PM et 300 PV, la chance +1) — au niveau 89 (5 406 PV), ~17 relances
dans la même action, perdre 20 tirages de suite arrive 7 fois sur 100 000 : un jackpot presque sûr en un geste ; la minute comptait chaque image, menus et messages compris (la vitesse des combats la
changeait) ; les vieilles pages de troupe « hakari » (l'interrupteur 6, le tour 15 compté depuis le début du combat ; 16 et 18 au chronomètre) la coupaient ; et pendant le jackpot, rien à décider.
**Aucune fiche, aucun événement, aucune troupe n'est touchée** : le plugin lit l'événement commun pendant qu'il tourne (`evenements` 1, 21 : sa liste, ses commandes 122, 311, 356) et ajuste ses nombres.
**J1, un vrai pari** : chaque relance du même pari coûte le double de la précédente, en part de ses PV max (`relanceCout` **5** : 5, 10, 20, 40 %… — au niveau 89, 294, 587, 1 173, 2 346 PV ; la
condition « PV > 10 » de l'événement arrête vers la 5ᵉ) à la place des 300 PV fixes ; les 50 PM restent ; la même commande hors du pari prend toujours 300 ; « 🎲 Relance 2 · −587 PV » au-dessus de lui
(en combat). **J2, la minute ne compte que quand le combat joue** : pas pendant la saisie (`BattleManager` en « input »), ni pendant un message (carte comprise) ; le décompte dit « ⏸ »
(`pauseSaisie`) — le jackpot dure donc plusieurs tours de plus qu'avant. **J3, les vieilles pages** : une page de troupe qui attend l'interrupteur « hakari » (`interrupteur` 6) ne joue pas pendant
la minute, et l'interrupteur s'éteint quand elle finit. **J4, les annonces** : à chaque tirage, un signe peut tomber — ✦ **la bordure dorée** (25 %, +2 chances) ou 🔴 **le 7 rouge** (10 %, +5) — et il
compte vraiment pour ce tirage (`signes` « doree: 25, 2 | rouge: 10, 5 ») : la chance d'un tirage passe de 1 sur 30 à **≈ 7 %** (mesuré, 10 000 tirages) ; le cadre de la machine prend la couleur du
signe et bat, son nom en haut ; le 7 rouge perdant pose son 7 rouge en premier ; **RIICHI !** : deux 7 alignés, le troisième ralentit (50 images de plus), Bell3 — toujours sur un gagnant, 35 % des
perdants (`riichi`) ; jamais deux 7 sans RIICHI. **J5, la machine chauffe** : un pari perdu (une fois par pari, quelles que soient ses relances) ajoute 1 chance au prochain, même dans un autre
combat (`chaud` 1, `chaudMax` 5, `$gameSystem._jackpotChaud`), « 🔥 La machine chauffe · +2 » ; le jackpot la refroidit. **J6, le temps gagné** : chaque ennemi que ludwing achève pendant la minute
lui rend **5 s** (`bonusVaincu`), une fois chacun, **30 s** au plus par jackpot (`bonusMax`), « ★ +5 s » ; un autre héros ne lui donne rien. **Pari Téméraire en ratio** (JOKO, même jour : *« Passe Pari Téméraire en ratio »*) : sa formule (50, `<Cooldown: 2>` gardé) était pile CHA × 12 ou face CHA × 2, **moins la DÉF** — face, 0
contre 54 % des ennemis au niveau 1, 23 % au 20, 5 % au 89 ; elle est maintenant `Math.floor(((Math.random()<0.5)?(a.luk*12):(a.luk*2)) * 1.45 * 200 / (200 + b.def))` : le pile ou face reste, la
DÉF divise au lieu de soustraire (la formule ratio du jeu), ×1,45 pour garder la même moyenne contre une DÉF de 100 (la cible des bancs : 2 903 → 2 903 au niveau 89). Mesuré (la moyenne d'un coup) :
niveau 1 contre DÉF 95, 187 → 268 ; contre 438, 15 → 124 ; niveau 20 contre 95, 717 → 798 ; niveau 89 contre 30, 2 742 → 3 495 ; contre 95, 2 677 → 2 725 ; **contre 438, 2 334 → 1 260** (un nerf contre
les grosses armures en fin de partie). `24_ultimes_et_rendements` : le même échec avant et après. **La musique** (JOKO : *« Et la musique »*) : à la fin de la minute, la v1.0 remettait **toujours**
la musique d'avant le jackpot — par-dessus une musique posée pendant la minute (un boss qui change de thème), et, si le combat finissait pendant la minute, celle **du combat** sur la carte (MV a déjà
remis celle de la carte quand l'état part avec le combat). Maintenant la chanson du jackpot est retenue (la première musique posée après son ouverture : « jackpotsong » de l'événement commun 1) et la
musique d'avant ne revient **que si elle joue encore**, et jamais à la fin d'un combat ; sans chanson (la porte de la Salle de Test, l'événement 21), rien n'y touche. Trouvé en le faisant : un
jackpot ouvert quand MV refuse l'état (un état retiré dans la même action ne se repose pas) tournait sans lui — il ne s'ouvre plus. `Jackpot.chaud / signe / tirerSigne / coutRelance / enPause / reglages`. Banc : `navigateur/le_jackpot_rework.js` (45 contrôles, son propre serveur : l'événement commun 1 joué par un interpréteur, le
hasard choisi — trois relances 5 / 10 / 20 %, 300 hors du pari, la machine qui chauffe une fois par pari, son plafond, chaude elle fait gagner un 4 qui sans elle perd, chaque signe et sa contre-épreuve
d'un point, les rouleaux, la minute en saisie, au tour, pendant un message, la page du tour 15 et sa contre-épreuve sans minute, +5 s, une fois, pas pour Vesper, 30 s ; la musique — la minute finie
en combat, le combat gagné pendant la minute, une musique de boss, sans chanson —, l'état refusé ; Pari Téméraire par le vrai moteur : pile, face, la moyenne, face contre DÉF 900). `le_pari_mortel` arrête la
porte que ses « Entrée » relancent avant de compter la minute (son texte, à l'écran, l'arrêtait maintenant) ; il rate « une seconde vaut ~60 images » (40 à 48 ici) et une fois sur trois « les
rouleaux apparaissent » — **les mêmes sur la version d'avant**. `le_registre` (39) et `les_ames_de_ludwing` (28) passent.

**Le livre** (`LaBibliothequeDAel.js` v2.0, 2026-10-19, le rework d'Aël) : JOKO a validé *« le livre
de 3 pages, la Parole lue (sans incantation, sans son prix), le Miracle derrière l'interrupteur 27,
Contrats et Portes gardés hors de la boucle, la ligne dans les 8 ultimes »*. D'après son profil
(*« en ultime, elle est la meilleure — et la plus rapide à le sortir »*) et son canon de la Parole
(*« dire court et juste bat presque toujours dire long et tremblant »* ; les Paroles écrites
*« agissent sans être récitées »*). Elle passe son test **seule** (le donjon d'entrée) : le livre ne
dépend donc pas des alliés. **Une page** par compétence de **1 à 20 PM** (le prix, pas qui paie : le
Contrat ne remplit rien ; l'Attaque, la Garde, le gratuit, les objets n'écrivent rien ; plus cher
n'écrit rien, sans effacer). **Livre plein** (3) : sa prochaine compétence de la branche « ult »
(type 3) est **lue** — elle part tout de suite (`CielDAel` lui donne une charge de 0, comme sous le
bon ciel), sans PV ni les états du prix (193 Doute Paralysant, 218 Surcharge), au plein prix en PM,
avec sa recharge. La Parole Originelle (818) garde son prix de lucidité. **Le Miracle** (son Trait,
*« développe de nouvelles techniques en temps réel »*) n'existe qu'une fois l'**interrupteur 27**
« Miracle d'Aël » allumé par l'événement de JOKO : avant, ni Lecture ni branche « miracle » (cachée,
rien de désappris) ; après, la Lecture d'avant, au prix de la Parole. Contrats et Portes : intacts.
Banc : `navigateur/le_livre_dael.js`.

**Le livre plein se voit et s'entend** (`LaBibliothequeDAel.js` v2.1, 2026-12-04 ; JOKO, sur A1 : *« Dans le menu »* et *« Sobre »*).
Avant, « 📖 ■■□ » s'effaçait dès que la liste des capacités s'ouvrait (FamillesDeCapacites l'efface sous la liste) : au moment de choisir l'ultime,
rien ne disait que le livre était plein, et rien ne s'entendait. Livre plein : la commande **« 📖 Ultimes · lue »** en or ; « 📖 » devant chaque
ultime de la liste (le nom garde la couleur de son élément, ManaVisuals ; la fiche garde son nom) ; la ligne de l'aide qui dit déjà la lecture
(« Lue dans son livre : … », écrite dans les fiches — la Parole Originelle garde son prix) s'allume : « 📖 Livre plein — lue : … » ; la ligne du
livre monte au-dessus de la liste tant qu'elle est ouverte. Une page : **Book1** ; la dernière : **Bell3** ; l'ultime lue : **Saint3** et
« Lumière Un 2 » (97) sur Aël — tout du jeu, réglable (`sonPage`, `sonPlein`, `sonLue`, `animationLue`, `menuLue`). L'aide est posée au
démarrage (`Scene_Boot`), après tous les plugins : ceux d'après réécrivaient la sienne. Banc : `navigateur/le_livre_se_voit.js` (15 contrôles,
avec les contre-épreuves : livre pas plein, les Paroles d'une autre branche, sa place d'avant sous la liste, une Parole longue muette, la même
ultime sans livre plein) ; `le_livre_dael` passe (38).

**Ce que la liste d'Aël dit** (`LaBibliothequeDAel.js` v2.2, 2026-12-07 ; JOKO, sur les pistes d'Aël : *« Les signes dans sa liste »* et *« Le ciel dans
sa ligne »* — pas pris : un plugin Aël.js). Rien ne change au combat, aucune fiche : on montre, seulement ce qui change un choix. **Sa ligne** (celle du livre) :
« 📖 ■■□ · ⛈ Orage 4 t. » — le ciel que lisent ses Paroles longues (`$gameSystem.ciel()`, celui de CielDAel) et les tours qu'il reste à son Appel (celui qu'on
choisit ou qu'on joue compris ; sans chiffre, un ciel jusqu'à la fin ou le temps du jour) ; seulement si elle connaît une Parole à `<Ciel:>` ou `<Appel:>` ;
ciel clair, rien. **Sa liste** (en combat), un signe au plus par ligne, le plus important d'abord : Le Ciel Ouvert / Plein Midi « ☁ tout de suite » (le bon
ciel) ou « 🌀 2 t. » (pas livre plein : « 📖 » devant le nom le dit ; Celle Qu'on Ne Dit Qu'une Fois, sans `<Ciel:>`, rien) ; une Fusion qui fondrait la phrase
en suspens « ✦ → Crépuscule » ; une Double « ✦ Double · Feu » ; la petite Parole qui remplirait le livre « 📖 dernière page ». L'aide le dit en clair : « 🌀 2
tours à la tenir — sous l'orage, aucun (« Que le ciel s'ouvre. »). · 📖 lue à 3 pages (2/3) » (à la place de « Lue dans son livre : … »), « ✦ Fusion : Ombre
en suspens + Lumière → Crépuscule ×1,5 · part en fin de tour · pour elle ×1,2, la phrase reste », « 📖 Une page : 1/3 → 2/3 ». Réglages `cielDansLaLigne`,
`signesAel` ; `BibliothequeAel.signes(a, compétence)`, `BibliothequeAel.ligne()`, `BibliothequeAel.ciel()` ; LaParole exporte `nomEl`, `bonusFusion`,
`bonusPourElle`, `pourElleIds`. **Trouvé en le faisant, à JOKO** : la ligne d'aide de LaParole (« ✦ Double : … en suspens », « Longue : part en fin de tour »)
ne s'affiche pas (vu sur Rafale avec le Feu en suspens : l'aide est réécrite après elle, au démarrage) ; chez Aël, ses signes la remplacent. Banc :
`navigateur/la_ligne_dael.js` (40 contrôles : trois vrais combats — l'orage appelé, compté 4, 3, 2, 1 puis refermé, Le Ciel Ouvert qui part sous l'orage et
s'incante à ciel clair, Plein Midi qui part, la Fusion qui a lieu et la phrase qui reste, la dernière page qui remplit le livre —, les contre-épreuves, la vraie
liste et l'aide).
**Relu le même jour** (JOKO : *« Vérifie si t'as pas fait une erreur »*), trois erreurs, corrigées : **le compte du ciel** disait un tour de trop en jouant à la
main — le compte des tours monte au début du tour (`startTurn`), pas avant la saisie ; le banc, en combat auto (où MV démarre le tour dans la saisie
même), ne le voyait pas : la saisie compte le tour qui vient (`tourJoue`), un contrôle le joue à la main ; et deux vues à l'écran : dans l'aide, « 📖 » et « 🌀 » sortaient en
« �� » (`drawTextEx` lit un caractère à la fois ; la ligne « 📖 Livre plein — lue » de la v2.1 aussi) — la fenêtre d'aide dessine un emoji d'un morceau ; et un
signe de la liste s'écrivait sur un nom long (« Parole : « Pars. » — la Répulsion ») — chez les quatre héros : chacun dit son signe à `FamillesDeCapacites`
(`Window_SkillList._signes`), un nom trop long se resserre pour lui laisser la place (MV le dessine plus étroit, jamais de plus de moitié), la liste
retient où le nom finit (`tailleDuSigne`) ; un signe qui ne tiendrait toujours pas ne s'écrit que dans l'aide. (Un premier essai cachait le signe à la
place : `la_ligne_de_korrah` et `la_ligne_dael` l'ont attrapé, des signes disparaissaient sur « Parole de la Lumière : Rayon Stellaire ».)

**Le livre qu'elle compose** (`LaBibliothequeDAel.js` v3.0, 2026-12-07 ; JOKO, sur A-A : *« trouve mieux plus développer »*, puis, sur le détail : *« Oui tout »*).
Chaque page reçoit le **mot** de la petite Parole qui l'écrit (« 📖 « Vent » » flotte, la ligne dit « 📖 Vent · ☁ Eau · Soigne ») : un **élément** (le sien, de Feu à
Ombre), **Soigne** (un soin), **Garde** (un soutien sur les alliés), **Ordonne** (sur l'ennemi, sans dégâts, ou `<Pars>`, `<Viens>`, `<Reste>`, `<Appat>`, `<Nomme>`, `<Sceau>`),
**☁ un ciel** (« Qu'il pleuve. » écrit ☁ Eau ; l'orage Foudre, la neige Glace), sinon **Mana**. Livre plein, l'ultime lue porte ses trois mots, et en la prenant
une fenêtre demande **📖 Pour eux** ou **✦ Pour elle** (l'aide dit ce que ça fera ; annuler la cible revient à ce choix ; le curseur sur le dernier choix ; sans choix
— combat auto, bancs — `lectureParDefaut` « eux »). **Pour eux** : un élément frappe aussi avec l'ultime — deux éléments font réagir (FusionElements : le livre est
lu comme une attaque combinée ; Vent + Eau, la Dispersion) ; **Soigne** +10 % des PV de l'équipe par mot (`soinParMot`) ; **Garde** le prochain coup ennemi encaissé
à moitié par chacun, un par mot (`gardeParMot`) ; **Ordonne** les ennemis touchés jouent en dernier au tour suivant (deux mots, deux tours) ; **Mana** ×1,1 au coup
(`manaParMot`) ; **l'accord** (trois mêmes) double l'effet (`accord` ; trois Ordonne : ils perdent leur action — jamais un boss —, trois éléments ×1,3,
`accordElement`). **Pour elle** : son coup ×1,15 par mot, ×1,5 à l'accord (`pourElleParMot`, `pourElleAccord`), et elle **garde un mot** (le plus écrit) pour le livre
suivant. **Le Miracle** (interrupteur 27, `miracleGarde`) : la composition reste, une technique de sa liste pour le reste du combat (« 📖 Vent · Soigne · Garde », une
fiche faite en mémoire au démarrage, la description dit l'ultime et ses mots), et lancée elle porte ses mots. Une vieille partie sans mots : l'ultime part sans choix.
`motsDuLivre` = non rend la v2.2. `BibliothequeAel.mots / motDe / decrire / force / lireMots / slot / compoGardee`. FusionElements : `elementDe` et `elementsDuCombo`
lisent `action._elementsDuLivre`, et `prevoir` sans aura cherche une paire qui réagit. Trouvé en le faisant : le calcul d'un coup sert aussi aux estimations des autres systèmes (l'IA, les prévisions) — la Garde ne s'use qu'au vrai coup (`executeDamage`), sinon un héros la perdait sans être frappé. Banc : `navigateur/le_livre_compose.js` (46 contrôles ; combat « Très rapide », les recharges remises à zéro entre deux lectures, la cible confirmée comme le joueur — YEP la fait confirmer même pour « tous les ennemis »).

**Un mana par art** (JOKO, 2026-10-20) : *« Pour les paroles, tu peux utiliser que le mana positif. Et
pour les mouvements, tu peux utiliser que le mana sombre. Et pour le spirituel […] que le mana
spirituel. C'est tout. »* — son ancien calculateur (mot de passe 3, 4 ou 2) est caduc (*« C'était
avant »*). Les trois arts du Premier (Genèse) : la Parole (Esprit, réciter), la Maîtrise (Corps,
mouvoir — à faire), le Symbole (Âme — à faire). JOKO veut des systèmes *« beaucoup plus approfondis
[…] plus maniables »* pour un jeu *« assez stratégique »*.

**La Parole** (`LaParole.js`, 2026-10-20) : JOKO a validé *« la phrase commune, les degrés, les longues
en fin de tour, mes 6 fusions par les Paroles de Fusion »*. **Est une Parole** : une compétence de
héros au mana positif — les 40 Paroles des échelles (1186-1225, 5 degrés par élément : simple,
double, amplifiée, fusion, dernier degré) et « Parole n°X » si X n'est pas 2, 4, 5, 6, 7 ; seiryu ne
récite pas (`acteursExclus`). **La phrase commune** : une Parole d'élément fondamental (8-15) le laisse
en suspens, affiché, jusqu'à la fin du tour suivant ; la **Double** le complète en frappant avec les
deux éléments (règle « Multiplier », boucliers compris), la **Fusion** le fond si la paire est l'une
des **6 de JOKO** (Vapeur, Lave, Plante, Givre, Métal, Crépuscule — plus aucune « collision » de la
somme), ×1,5 ; compléter referme la phrase. **Fusion et dernier degré sont longues** : annoncées au
début du tour, elles partent en dernier (`makeActionOrders`) ; un coup de 15 % des PV, un cumul de
30 % ou un état qui immobilise la brise (×0,5) ; le dernier degré ne se redit pas au tour suivant.
**Pas d'état posé** (`etatLongue` 0) : le 227 d'Aël fragilise. L'ancienne fusion de `FusionElements` (v1.0 : n'importe quels
deux sorts, par la somme des codes, avec 10 collisions) est remplacée ; depuis le 2026-10-29, FusionElements v2.0 fait les
**réactions** sur la cible (plus bas), et ne fond rien dans l'air ; `ParolesSysteme` garde son
ratage pour les **ennemis** seulement (`HerosSansRatage`). Aucune fiche n'est modifiée. Banc :
`navigateur/la_parole.js`. Les degrés, pour JOKO, sont des maths : *« la formule basique où tu
l'envoies juste […] où tu additionnes […] où tu multiplies. Et t'as la formule où tu amplifies. C'est
tout. »* ; fusionner, c'est *« une technique d'eau avec une technique de vent pour trouver une
nouvelle technique »* (Eau + Vent n'est pas dans ses 6 fusions : exemple ou ajout, à lui demander).

**La règle pour tous** (`MaitriseVoies` « reglePourTous », 2026-10-20) : JOKO — *« Les dons ne
t'écartent pas du système. Les dons te rajoutent une carte en plus avec le système »*, comme le Nen
de Hunter x Hunter, *« même Donovano […] respecte la règle »*. Le sang de Vesper est un mouvement
(une attaque de sang n'a pas de formule ; un sort sang + feu se dit), les âmes de ludwing sont du
spirituel (les runes de son collier), la glace de Korrah passe par la Parole (ses 14 sorts d'Hiver
en sont). Dans le jeu : la Voie par défaut d'un héros (`<VoieDefaut:>`) ne va plus qu'à ses
mouvements — ni à ses Paroles (`LaParole.estParole`), ni à ses techniques de l'âme (types 8, 9,
élément 2), ni aux objets ; une `<Voie:>` écrite reste la sienne ; les ennemis (215 fiches ont une
Voie par défaut) ne changent pas. Avant, ses Paroles portaient sa Voie : le Renvoi d'Aël, l'Éclat
Noir de Korrah (ses Paroles y perdent ~25 % en moyenne), les soins de ludwing et de Vesper. La
direction acceptée pour la suite (*« totalement d'accord »*) : le positif **prépare**, le sombre
**enchaîne**, le spirituel **marque** ; une monnaie par art (PM, PT, PV — changer les coûts reste
une modification en masse, §2) ; une seule chose à l'écran par art. Corrigée le 2026-10-22 : c'est
l'**âme** qui prépare (elle écrit), la Parole **calcule** (voir « Les trois arts »). Banc :
`navigateur/la_regle_pour_tous.js`.

**Ça doit se sentir** (JOKO, après avoir joué, 2026-10-20) : *« j'ai rien senti de différence […]
vraiment zéro diff »*. Cause mesurée : **le journal de combat est muet** — `SimpleMsgSideView`
(vue de côté) ne garde aucune ligne d'`addText` ; les messages de LaParole, LeFroidConfie, LeRegistre,
MaitriseVoies… ne s'affichent jamais. Ce qui doit se voir passe par **`CombatTactique.annoncer(b,
texte, couleur)`** (texte flottant au-dessus du combattant), une **icône d'état avec compteur**
(YEP_BuffsStatesCore `setStateCounter` ; un héros n'affiche que **2 icônes**, par priorité ; un ennemi
une à la fois, en boucle), ou l'ordre des tours. Autres constats : `Window_Phrase` (LaParole) est posée
exactement sur `Window_Pacte` (LePacteDeSang, 0,388) — déplacée le 2026-10-23 à droite de la Colère de Vesper, sur
sa ligne ; la 5ᵉ rangée de statut (seiryu) est hors champ — depuis le 2026-10-23, sa vie et son froid (ou « se
reforme · n t. ») s'écrivent à droite du livre d'Aël, sur la ligne du Pacte (`LeFroidConfie`, `Window_Seiryu`).
**Le 2026-10-23, les anciens systèmes des héros parlent enfin** : les ~55 lignes de journal de `SeiryuLeFamilier`,
`LeFroidConfie`, `LeRegistre`, `LaBibliothequeDAel`, `LePacteDeSang` et `LesStylesDeVesper` (le froid confié, ses
ordres refusés, il se dissipe, les âmes, le livre plein, la Porte, la Dette, la Rage, la Garde qui boit…) flottent
aussi au-dessus de qui le fait, en court (le journal reste, pour les bancs) ; de même l'incantation du ciel d'Aël
(`CielDAel` : « 🌀 « … » · n t. », le fil perdu, la Parole qui part) et **les répliques du tableau de `LesInteractions`**
(celles de JOKO, telles qu'écrites, découpées en lignes courtes au-dessus de qui parle — la Vanne de ludwing ne
s'était jamais affichée) ; une annonce au bord droit reste dans l'écran (`CombatTactique`). Un nouveau message de
système passe par une annonce, jamais par le seul journal. **Les boss, les ennemis et les dons aussi** (JOKO,
2026-10-23, à « je les fais flotter pareil ? » : *« OUI A TOUT »*) : ce que `MecaniquesDeBoss` (et `MecaBoss.dire`,
donc `MecaniquesDeBossSuite`), `DonoBoss`, `DonoKamui`, `MahoragaBoss`, `ParolesSysteme` (la Parole ratée des
ennemis), `RoyaumeImperial`, `JackpotHakari` et `LouCopySystem` écrivent au journal passe aussi dans le **bandeau**
de `ScenesDeBoss` (`MecaBoss.bandeauDuJournal`) : leur texte sans codes, la couleur de leur premier `\C[n]`, coupé
à sa première pause s'il est long (titre, puis la suite), 90 images. Pas de doublon : un bandeau que le plugin pose
au même instant remplace sa ligne de journal. `LouCopySystem` dit « Lou » (son ancien nom) : le bandeau dit le nom
du héros. Aucune fiche d'ennemi ni de don n'est touchée — seulement ce qui s'affiche.
**Le menu de combat cachait le rework** : `FamillesDeCapacites` replie en une ligne les compétences aux mêmes chiffres
(branche, portée, nature, élément, états) — 43 capacités à verbe, et « ᛟ Activer » (sur soi, sans dégâts), étaient
repliées sous une voisine. Depuis le 2026-10-23, l'**art** et le **verbe** (et « instantanée ») font partie de la
famille, et Activer ne se replie jamais. Le menu s'allonge d'autant (au niveau de départ : Korrah 76 → 92 lignes,
ludwing 61 → 72, Aël 69 → 93, Vesper 25 → 27) — presque tout vient des verbes, l'art seul n'en ajoute qu'une ou deux.
**La fenêtre des capacités en combat** (JOKO : *« OUI A TOUT »*) montre **9 lignes** au lieu de 4 (réglage
`lignesEnCombat` de `FamillesDeCapacites`, 4 = comme avant) : posée en bas, elle monte jusqu'au milieu de l'écran ;
tant qu'elle est ouverte, les lignes du Pacte, de la Colère, du livre, de la phrase et de seiryu s'effacent (elles
s'écrivaient dessus). La marque de famille « ×2 » ne chevauche plus le coût.
Banc : `navigateur/ce_qui_se_voit.js`.
Les **PT** n'étaient pas une monnaie : l'Attaque (tpGain 100 × TCR ~2,4) remplissait la jauge, la Relique 46
la gardait d'un combat à l'autre — réglé le 2026-10-22 (« Les trois arts », plus bas). **Les manas** (JOKO) : *« il n'y a plus âme et mana
originel et mana sombre, c'est que mana négatif, mana positif et mana spirituel »* — 5 = 4, 7 = 2.

**Le Mouvement** (`LeMouvement.js`, 2026-10-20 ; JOKO : *« D'abord, fais les mouvements, finis le
rework mouvement »*, sur la direction qu'il a validée : *« totalement d'accord »*). **Est un mouvement** :
une compétence de héros qui prend une Voie (`Voies.voieDe`, jamais une Parole ni l'âme) et qui est
physique, ou porte `<Voie:>`, ou est au mana négatif (4, 5) ; pas le type 21 (seiryu bouge). Après un
mouvement, le héros est dans la **posture** de sa Voie (états **248-256**, une icône chacun, priorité 98,
le flux en chiffre). **Le flux** : une autre Voie → +1 et ×1,15 ; même Voie, autre technique → rien ; la
même technique → ×0,85, flux 0 ; au flux 3, **le geste juste** ×1,5, flux 0. **Le geste faux** : un coup
de 15 % des PV max, un état qui immobilise, une Parole / l'âme / un objet → plus de posture ; la Garde (2)
et un ordre à seiryu (type 21) la gardent. **En premier** : dans le flux (dès 1), un mouvement part avant tout le monde (`makeActionOrders`,
après LaParole). Tout s'annonce au-dessus du héros ; MaitriseVoies annonce aussi le Reflux, le Renvoi,
l'Éclat Noir et le Point Final manqué. Depuis le 2026-10-22, « est un mouvement » = l'art de
LesTroisArts, et les mouvements se paient en PT. Banc : `navigateur/le_mouvement.js`.

**Le Spirituel** (`LeSpirituel.js`, 2026-10-20 ; JOKO : *« mana spirituel, c'est plus de soi, émotion de
soi, volonté »*, *« les runes, les marquages »*, *« finis le rework spirituel »*). **Est du spirituel** : une
compétence de héros d'élément 2 ou 7, ou de type 8 / 9. **La marque** (état **257** « ᛟ Marque de l'âme »,
icône 175, 3 tours, le nombre en chiffre) : chaque coup qui touche un ennemi en écrit une, qui garde
40 % des dégâts (sans dégâts : 2 × MAG) ; 3 au plus. Quand l'ennemi **agit**, toutes éclatent d'un coup —
par un vrai coup du marqueur (`executeDamage` : une mise à mort compte l'âme et le Marqué), sans drain, et sans
que le Renvoi ou le Reflux de l'ennemi ne la renvoient ; s'il **tombe** marqué, qui a écrit reprend 8 % de ses PV max par marque. **La volonté** :
ses techniques (dégâts et soins) × (1 + 0,5 × PV manquants + 0,25 par allié tombé), ×1,75 au plus. Les
ennemis n'écrivent pas. 23 des 37 techniques de l'âme se paient déjà en PV ; les 12 en PM ne sont pas
touchées. Banc : `navigateur/le_spirituel.js`. **Éteint le 2026-10-22** (gardé) : remplacé par L'Écrit.

**Les trois arts** (`LesTroisArts.js`, 2026-10-22). JOKO a voulu qu'on comprenne avant de faire (*« resete
tout et fait comme ça devait être de base mais avant ça tu dois comprendre »*), puis : *« Spirituelle c'est
plus comme les symboles le fait de écrire ou préparer des écrits le système de Full Metal Alchemist »*,
*« Oui pour les runes »*, *« Oui la volonté l'âme la détermination »*, et *« B pour l'écrit et oui pour le 2
et je t'autorise à tout même les capacités littéralement tout sauf les dons »*. La Genèse : les trois
arts du Premier — les mathématiques du mana (la **Parole**, l'Esprit), les voies d'art des mouvements (le
**Mouvement**, le Corps), l'écriture des âmes (l'**Écrit**, l'Âme) ; *« le corps attaqua l'âme, l'âme attaqua
l'esprit et l'esprit attaqua le corps »*. Trois rapports au temps : le corps **maintenant** (PT), l'esprit
**ce tour-ci** (PM), l'âme **plus tard** (PV). **L'art d'une compétence de héros**, dans l'ordre : `<Art: parole
| mouvement | ecrit | aucun>` sur la fiche ; aucun art pour les types 21, 22, 23 et 2, 6, 461, 480 ; une
rune → écrit ; les échelles 1186-1225 → Parole ; « Parole n°X » → n°2 / 7 écrit, n°4 / 5 mouvement, sinon
Parole ; types 8, 9, éléments 2, 7 → écrit ; `<Voie:>`, éléments 4, 5, coup physique, types du corps (5, 10-19,
24), frappe physique → mouvement ; `<Parole>`, sort magique, soin → Parole ; sinon aucun (le soutien).
LaParole, LeMouvement et MaitriseVoies demandent l'art ici : une seule règle. **Le triangle** : sur une
compétence de héros, les éléments de mana sont remplacés par celui de l'art (`getItemElements` : dégâts et
boucliers) — un mouvement de Feu frappe en Feu et en négatif ; ▲ / ▼ s'annoncent sur l'ennemi ; l'aide dit
`【PAROLE · FEU】`. **Le prix suit l'art** : 88 capacités réécrites (mouvement : ses PM en PT, même chiffre ;
écrit : PM → PV au tiers, ou seulement le PV qu'il avait déjà ; Parole : ses PT en PM ; un PV hors ultime
retiré). **Toute capacité a un art** : les 41 de soutien qui n'en avaient pas reçoivent `<Art:>` — ludwing
écrit d'abord (les cercles du Domaine 1114-1117 « À partir d'ici, c'est chez toi », Marquer la Cible, Faire
Douter, Ombre Prêtée, Lotus des Ténèbres, Âme d'Ombre — Tracer le Cercle, Territoire Scellé et le Lotus sont des mouvements depuis
le 2026-10-25, voir « L'écrit, c'est le mana spirituel »), Aël parle (Halo seul est écrit), Vesper bouge (ses
gardes ; L'Équilibre Tenu est écrit), Korrah bouge (prises, postures) et parle (ordres de l'esprit, Ralentir
qui confie ses PM) ; restent sans art Fuir, revelation, VUE et les pièces des dons (438, 818, 14, 111, 69).
**« Sauf les dons »** : les types ouverts par l'acteur ou par son don (4, 5, 6, 8-24, 26) et 71, 810,
438 ne changent pas ; ni 15, 18, 96, 148, 1173, dont un ennemi se sert. Recharges (règle de `18_recharges`) :
retirées sur 8 mouvements que leurs PT limitent, posée sur Annihilation des Ténèbres (68). **La barre de PT**
(JOKO : *« oui pour le 2 »*) : l'Attaque rend 20 PT (× TCR ~2,4 ≈ 47), les Reliques 44-46 ne les gardent plus.
**Éteints** : FusionMana, ElementsVivants, LeSpirituel ; ManaAffinity : recul 0 / 0, `elPur` 99 (7 est le
spirituel). Les 9 Voies de MaitriseVoies restent (les styles du corps ; le Masque de Vesper boit le drain du
Sang). Banc : `navigateur/les_trois_arts.js`.

**Les affinités** (`LesTroisArts.js` v1.1, 2026-10-24 ; JOKO : *« L'affinité unique oui c'est tout »*, *« non
change pas le nom »*). La Bible : *« Chaque personne naît avec une seule affinité »*, *« C'est le don ou le trait qui
ajoute une seconde affinité »*, *« un art hors de son affinité coûte plus et rend moins »*. Les affinités choisies par
JOKO (réglage `affinites`) : **Vesper** spirituel + négatif (son sang) — ses Paroles sont hors affinité ; **Korrah**
négatif + positif (l'Hiver de seiryu) — ses écrits ; **ludwing** négatif + spirituel (ses âmes) — ses Paroles ;
**Aël** positif seul — ses mouvements et ses écrits. Hors affinité, le coût est ×1,5 dans sa monnaie (PM, PT ou PV,
`coutHorsAffinite`), **jamais plus que la jauge pleine** (sinon Le Domaine Entier d'Aël, 70 PT → 105, ne partait
plus jamais), et les dégâts, les soins et les PM rendus ×0,75 (`forceHorsAffinite`). Hors de la règle : l'Attaque
(`horsRegle` 1), les **dons** — leurs types (4, 5, 6, 8-24, 26) et 71, 810, 438 : le don *est* la seconde affinité —
et les **attaques à plusieurs** (type 25, unisson : chacun paie le sien) ; seiryu et les ennemis ne l'ont pas. **Ce
qui se voit** : le coût affiché est le vrai, l'aide dit `【PAROLE · FEU · hors affinité】`, « ◇ Hors affinité » flotte
au-dessus du héros. Mesure (`lequipe_a_chaque_niveau`, 3 parties de chaque côté) : 2,95 → 3,05 tours en moyenne,
autant de victoires — un petit nerf. Pour un banc : `LesTroisArts.affinites(b)`, `LesTroisArts.horsAffinite(b, s)`,
`LesTroisArts._sansAffinites = true` coupe la règle (`le_registre` mesure la copie de ludwing contre sa Nuit sans
elle : la copie est un don). Banc : `navigateur/les_affinites.js`. **v1.3, après la fusion du 2026-10-26** (le commit de JOKO
« Appliquer les affinités aux trois arts » remplaçait ce bloc ; le jeu plantait à chaque technique de héros, `horsDe` perdue) :
*« Ta règle + mes exceptions »* — son code (sa lecture « 1: spirituel négatif, … », son coût, son effet) avec les exceptions
ci-dessus (dons, combos, 71, 810, 438, la jauge pleine, les PV et PM rendus par effet). La même fusion avait rallumé DonsSpirituels,
FusionElements et ElementsVivants ; à « tu le voulais ? », *« Jsp tu en penses quoi »* : éteints de nouveau, ses décisions
d'avant (les dons retirés, ses 6 fusions par LaParole, les trois arts) — un interrupteur chacun. JOKO les a éteints lui aussi le
même jour (« Désactive les anciens systèmes ») ; FusionElements revient le 2026-10-29 en v2.0, les réactions élémentaires.

**Le rework des capacités** (2026-10-25 ; JOKO : *« rework complètement tout les capacités, spéciales et ulti des
personnages pour les rendre plus intéressant et équilibré surtout leur don et utilise le lore aussi »*, puis *« Oui tout »*
sur la proposition mesurée : un paquet commun, puis un héros à la fois). **Le paquet commun** (`data/Skills.json`, 27 fiches ;
noms, coûts et niveaux inchangés) : **A** — chaque ultime frappe au moins ×1,3 la meilleure capacité de sa portée, à chaque
niveau, affinité comprise (Déflagration Spirituelle, Tranche-Néant, Instant Absolu ×7,6 → ×39, Point Zéro, Éclat de
Conviction, Syllabe de la Fin, Plein Midi, Dévoreur d'Âmes ; Instant Absolu et Point Zéro portent 3 tours de recharge,
la règle de `18_recharges`) ; **B** — chaque rendement (puissance par PT, PM ou % de PV, au niveau 60) entre ×0,5 et ×2
de la médiane de sa monnaie chez son héros : 16 fiches (Brise-Garde 8,7 → 6,4, Coup Furieux ; Fracas Sismique, Déchaînement
Négatif, Tranche des Trois Sources, Carnage des Neuf Voies, Fil de Foudre, Pluie de Lance du Styx, Chaîne d'Âmes, Pluie
d'Étoiles…) ; **C** — Tranche-Néant et Jugement de Soi disaient « ULTIME d'Aël » (elles sont à Vesper), Dévoreur d'Âmes,
Tout ou Rien et la Mue Souveraine, qui se disent ULTIME, passent en ultime, Dévoreur frappe en ratio (sa soustraction
tombait à 0). Hors de la règle : les formules à caractère, ce qu'un ennemi utilise (Moisson des Âmes, Fils de Mana Pur —
annoncés, gardés), les techniques d'un état (Rage, Flow, JACKPOT, ombres, Miracle), les combos, seiryu, les pièces des
dons, et le Verbe qui Défait (un ultime d'effet : ×9 en ferait le plus gros coup de zone d'Aël pour 32 PM). Mesure
(`lequipe_a_chaque_niveau`, 3 parties de chaque côté) : 3,05 → 3,16 tours, 172 victoires sur 176 des deux côtés, boss
45 → 41 sur 60 — dans le bruit. Banc : `24_ultimes_et_rendements.js` (il lit aussi ce que les traits
d'acteur donnent : les Styles de Vesper, Sang Perçant, Supernova ; les arts d'armes, type 24, restent hors de la règle).
**Vesper, le sang (V1)** — la Bible : *« son don le transforme en sang, et son sang se manie par les voies d'art »*. La
branche « sang » (type 10, celle que son don ouvre : Première Entaille, Lame Liquide, Deux Cercles, Elle Ne Recule Pas,
Rendre le Sang, Écarlate Montante, la Convergence, Sang Perçant, Supernova) se paie en % de PV, au tiers de son ancien coût
(comme les écrits), 5 % au moins (la bande de `7_trois_sources`), et reste des mouvements (flux, posture, négatif, dans son
affinité). Ses capacités de la Voie du Sang (Art du Sang, Sang pour Sang…) restent en PT. Comme ses PT se vident de ses
techniques de sang, la règle B a redescendu Ouvrir, Coup Furieux, Brise-Garde et Sang pour Sang, et remonté Fouet de Sang et
Cercle Écarlate. Mesure : 3,16 → 2,98 tours, boss 41 → 43 sur 60. Banc : `navigateur/le_sang_de_vesper.js`.
**Korrah, la tête en l'air (K1)** — la Bible : *« des attaques visées ratées, des objets qui tombent. Elle doit apprendre à se
concentrer »*. Dans `LeMouvement` (section « Korrah : la tête en l'air ») : ses attaques sur une seule cible ratent 15 % du
temps (`rateTeteEnLair` ; pas une `<Sur>`, pas un coup de zone), « 💭 La tête ailleurs… ». **Penser juste** (une Parole dans sa
posture) ou **Focalisation** (451, `seConcentrent`) la concentrent : état **258 « 🎯 Concentrée »** (icône 127, priorité 99) — sa
prochaine attaque visée ne rate pas, ne s'esquive pas, frappe ×1,25 (`bonusConcentree`), puis la concentration part ; ce qui la
concentre n'en profite pas soi-même. Mesure (6 parties) : les combats ordinaires ne bougent pas, les boss tombent de ~43 à
36,5 victoires sur 60 — un vrai nerf, avec une IA de banc qui ne se concentre jamais exprès. Banc : `navigateur/la_tete_en_lair.js`.
**ludwing, le poids des âmes (L1)** — la Bible : *« absorber d'autres âmes le rend plus puissant, mais leurs traumas viennent
avec »*. Dans `LeRegistre` : en combat, chaque âme gardée (variable 15) donne +2 % à ses dégâts (`bonusParAme`, **10 âmes
comptées au plus** — `bonusAmesMax`), « ✦ Âmes ×1,1 » quand il frappe ; au-delà de 5 (`seuilPoids`), chaque âme de plus lui coûte
3 % de DÉF (`defenseParAme`, 60 % au plus — `poidsMax`), état **259 « 😵 Le poids des âmes »** (icône 62, la perte en chiffre),
jusqu'à ce qu'il les dépense (« ✦ Plus léger »). **Mesuré, puis réglé** : les âmes ne retombent jamais d'elles-mêmes (50 au premier
niveau du banc, 409 à la fin) ; avec 25 âmes comptées (+50 %), les combats raccourcissaient de 16 % — trop fort, d'où 10 (+20 %) :
3,03 → 2,85 tours, boss 39 → 45 sur 60. Au-delà de 10, garder ne rapporte plus rien et coûte. `Registre._sansPoids = true` coupe la
règle (`le_registre` mesure la copie sans elle). Banc : `navigateur/le_poids_des_ames.js`.
**Aël, en ultime la meilleure (A1)** — la Bible : *« en ultime, elle est la meilleure, et la plus rapide à le sortir »*. Chacun de
ses ultimes frappe au moins ×1,2 le meilleur ultime des trois autres de la même portée, à chaque niveau (Éclat de Conviction,
le Ciel Ouvert, Syllabe de la Fin, Plein Midi : +3 à +9 % ; La Parole Tenue et Celle Qu'on Ne Dit Qu'une Fois y étaient déjà) —
contrôlé par `24_ultimes_et_rendements.js`. **A2** : ses 24 mouvements restent des mouvements (l'affinité les affaiblit déjà,
*« la plus faible physiquement »*). **N** : rien de plus pour les Paroles longues hors affinité (Nell Varga). **Bilan du rework**
(`lequipe_a_chaque_niveau`, 3 parties avant, 3 après) : 3,05 → 2,86 tours, 172 → 173 victoires sur 176, boss 45 → 43 sur 60 ;
la Bible dit le sang qui se paie en sang, la tête en l'air, le poids des âmes, et les ultimes.

**L'Écrit** (`LEcrit.js`, 2026-10-22 ; JOKO : *« B pour l'écrit »* — c'est toi qui l'actives). Un écrit
(l'art de LesTroisArts) se paie en PV tout de suite mais **ne part pas** : il s'écrit sur sa cible (ennemi,
allié, soi), état **257 « ᛟ Écrit »** (le nombre en chiffre, ne s'use pas). **« ᛟ Activer »** (compétence
**1309**, type 1, `<Instantané>`, apprise au niveau 1 par les classes 1-4 ; un héros d'une partie déjà
commencée la reçoit au premier combat) fait partir **tous** ses écrits d'un coup, dans l'ordre, **×1,25**
(`bonusEcrit`) ; grisée sans écrit. 3 écrits en attente au plus par héros (`ecritsMax`). Un ennemi tombé
emporte ses écrits. **Déjà écrits** (partent tout de suite) : les dons — types 8, 9, 26 (*« les runes sur son
collier »*, ludwing), une fiche `<DejaEcrit>` (Aspiration des Âmes Damnées, 70 : son collier) — les attaques à plusieurs (`<Combo>`, unisson) et la Parole lue d'Aël. **La volonté**
(de LeSpirituel) : tout ce qui est de l'âme × (1 + 0,5 × PV manquants + 0,25 par allié tombé), ×1,75 au plus.
Activer garde la posture du Mouvement. **La résonance** : des écrits qui partent ensemble, chacun +15 % par autre
(trois : ×1,3). **Ce qui se voit** (2026-10-23) : dès qu'un héros a des écrits, **« ᛟ Activer · n »** s'ajoute juste
sous l'Attaque dans ses ordres (elle reste aussi dans ses capacités) ; son aide dit ce qui attend, compté et sur qui
(« ᛟ En attente : Cloison → Vesper · Trait Spectral ×2 → Slime ») ; un écrit grisé dit pourquoi (« 3 écrits
attendent déjà »). Banc : `navigateur/l_ecrit.js`. **Depuis le 2026-10-26, ce sont des runes dans un cercle** (v2.0 : l'air et le sol,
l'accord, la transmutation entière ; « ᛟ Cercle », « ᛟ Dans le cercle », « ᛟ Le cercle se ferme ») — voir « Le chantier des compétences ».
**L'écrit, c'est le mana spirituel** (JOKO, 2026-10-25 : *« ça s'applique que aux techniques du mana spirituel. Pas ceux
qui coûtent les PV. Tout ce qui est mana spirituel, faut utiliser ces PV pour l'utiliser »*, sur une attaque de Vesper
*« clairement physique »* traitée en spirituel) : c'était **Saignée Continue** (élément Physique, coup physique), que le
paquet des verbes avait mise dans l'écrit — elle redevient un mouvement à 20 PT, avec sa description d'origine. `LesTroisArts`
(v1.2) refuse désormais l'écrit à toute technique d'élément Physique ou de l'attaque (`elementsJamaisEcrit` « -1, 1 »), même
avec `<Art: ecrit>`. Tout écrit d'un héros se paie en PV : Jugement des Défunts, Rappel des Âmes, Registre, Rappel et Dette
Ancienne passent de PM en PV (au tiers, 5 % au moins ; Dette Ancienne perd sa recharge, son prix la freine) ; Ce Qu'il A Gardé,
qu'un ennemi utilise, reste en PM ; Transfusion d'Âme Blanche prend ses PV par son effet. Dans le Domaine, une invocation
regarde aussi ses PV (`RoyaumeImperial`). Règle B tenue (Fouet de Sang, Cercle Écarlate, Chaîne d'Âmes +6 %). Mesure : 2,86 →
2,88 tours. **Puis JOKO a sorti cinq techniques de l'écrit** (même jour, à la question « lesquelles je sors de l'écrit pour en
faire des mouvements ? » : *« Fouet de Sang + Cercle, Lotus des Ténèbres, Tranche-Néant, Les 3 cercles »*) — toutes en
`<Art: mouvement>` : **Fouet de Sang** (branche sang de Vesper, toujours payé en PV), **Tranche-Néant**
(son ultime, ses 25 % de PV gardés), **Lotus des Ténèbres** (10 PT) et deux des cercles de ludwing, **Tracer le Cercle** et
**Territoire Scellé** (22 et 44 PT — leurs anciens PM, la règle des arts). Leurs verbes de l'écrit (Cercle, Referme) et les lignes
qui les annonçaient sont retirés, les descriptions de JOKO rendues. **Deux restent des écrits** (JOKO, 2026-10-26, en relisant
le tableau) : *« La Règle du Lieu spirituelle »* — 17 % de PV et son Sceau, quand il part l'ennemi perd sa prochaine action (pas
un boss) ; mesure : 2,79 → 2,76 tours, boss 47 → 47 sur 60 — puis *« Cercle Écarlate spirituelle »* — 10 % de PV, sa fiche d'avant
(« Parole n°2 » en fait un écrit) ; mesure : 2,76 → 2,72 tours, boss 47 → 45 sur 60 (dans le bruit). Au même message, *« Tranche-Néant art »* : lu d'abord « les voies d'art » (rien changé), puis précisé — voir « Tranche-Néant,
selon l'arme tenue ». **Plus aucune capacité ne porte
`<Cercle>`** (le verbe reste dans LEcrit ; `les_verbes` l'essaie sur Marquer la Cible le temps du contrôle) ; Referme reste sur
Déflagration Spirituelle, Onde Concentrée et Dévoreur d'Âmes, Sceau sur La Règle du Lieu, Faire Douter, Désorientation et Syllabe
de la Fin. Mesure (avec les sept sorties) : 2,88 → 2,79 tours, boss 44 → 47 sur 60. Banc : `25_lecrit_est_spirituel.js` (et `le_registre`, l'invocation sans ses PV).

**Tranche-Néant, selon l'arme tenue** (`LesStylesDeVesper.js` v1.1, 2026-10-26 ; JOKO, à « qu'elle devienne un art d'arme de
Vesper (style Lame, selon l'arme tenue) » : *« oui donc plusieurs variantes »*). Une variante par famille d'arts d'armes, tirée de ses
arts, et elle ne voit que celle de l'arme qu'elle tient : **à l'épée** (et au fouet, à l'éclat : `<ArtArme: epee, sinon>`, « sinon » =
une arme d'aucune famille) 445, toute la troupe, `<Premier>` (Iaï) ; **à la dague** 1310, un ennemi, la moitié de l'armure ignorée (Sous
la Garde) ; **à la hache** 1311, toute la troupe, 25 % d'Étourdi (Coup d'Épaule) ; **à la lance** 1312, toute la troupe, 30 % de l'armure
ignorés, AGI −2 tours (Percée, Balayage) ; **à distance** 1313, quatre traits au hasard (Tirs en Pluie) ; **aux poings** (et à mains
nues) 1314, un ennemi, 40 % de Vertige (Talon Retourné). Même fiche que 445 sauf la forme : nom, 25 % de PV, 3 tours de recharge,
l'Épuisement de l'Âme, ultime de la branche « ult », Style Lame ; apprises par les traits de Vesper, comme ses arts. Les forces tiennent
les règles A et A1 (une zone ne peut ni frapper moins que l'épée, ni passer le Ciel Ouvert d'Aël : ×29,7 la hache, ×27 la lance ; un
seul ennemi : ×33 la dague, ×38 les poings ; ×9 par trait à distance). La forme s'annonce (« ⚔ Tranche-Néant · à la dague »). Le
plancher du Mana Pur de `7_trois_sources` passe à 43. Mesure (6 parties de chaque côté) : 2,74 → 2,76 tours, boss 46 → 42 sur 60
— un écart de l'ordre du hasard du banc (un écart-type), dans le sens d'un petit nerf. Banc : `navigateur/tranche_neant.js`.

**La Lame de Vesper** (`LesStylesDeVesper.js` v1.2, 2026-10-26 ; JOKO, sur la proposition mesurée des Styles : *« L1 l2,
l4 »*, puis *« Montre-moi d'abord »* pour la Garde et le Sang). Mesuré avant : en Lame, 19 de ses 22 mouvements prenaient la
Voie du Sang (sa `<VoieDefaut: sang>`) — le Style « ni sang » drainait, et son flux ne montait presque jamais ; ses 18 arts
n'avaient aucun verbe. **L1** — en Lame, un mouvement sans Voie à lui prend celle de l'arme tenue (`voiesDesArmes` : épée
Miroir, dague Éclair, hache Forge, lance Vide, distance Flash, poings Onde ; sans famille, le fouet : le Sang — aucune depuis le 2026-12-09, plus bas), par un crochet de
MaitriseVoies (`Voies.voieDuGeste`) ; une Voie écrite reste la sienne ; changer de Style change de Voie, donc le flux monte.
**L2** — un verbe du corps par art, tiré de sa description, avec sa ligne : épée Ouvre / Entre / Premier (Iaï), dague Premier /
Ouvre / Sur, hache Ouvre / Entre / Lâche (Couperet), lance Sur / Ouvre / Finit (Saut du Héron), distance Premier / Reprise /
Immobile (Tir du Point Mort), poings Ouvre / Entre / Finit (Cent Poings) — 18 fiches, noms, formules, coûts inchangés. **L4** — la
contre-attaque du Flow est une riposte du contre-temps (`LeMouvement.riposteForcee`) : flux +1, la 3ᵉ ×1,5, elle ne compte pas
comme un geste de plus, et « après la riposte » tient jusqu'à sa vraie action suivante. Pas fait : L3 (ses arts en PT). Mesure, en Lame (2 parties de
chaque côté) : 2,00 → 1,95 tours, boss 31 → 30 sur 40, sa part des dégâts contre les boss la même (36 %), mais ses arts en font
plus (Iaï 6-7 → 10-13 %, Couperet 2 → 5-6 %, Communion des Quatre 47 → 33 %) ; l'équipe (3 parties contre 6) : 2,76 → 2,75 tours,
boss 42 → 44 sur 60. Bancs : `navigateur/la_lame_de_vesper.js` ; `les_signatures` joue le contre-temps en Garde, `la_regle_pour_tous` la Voie
par défaut en Sang (en Lame, c'est celle de l'arme).
**Vesper n'a plus de Voie par défaut** (JOKO, commit « O?O?O? », 2026-12-09 : `<VoieDefaut: sang>` retiré de sa fiche ; à « c'est voulu ? » : *« Oui »*).
Une Voie ne vient plus que d'une `<Voie:>` écrite (ses 27 techniques `<Voie: sang>` — Lame Liquide, Ouvrir… — la gardent) ou, en Lame, de l'arme tenue.
En Sang et en Garde, ses mouvements sans Voie écrite (l'Attaque, Double et Triple Attaque, Tranche-Néant et ses variantes, les duos, le Bras de fer)
n'ont plus de Voie : ni posture, ni flux, ni drain de la Voie du Sang — l'Attaque en Sang ne rend plus que les 20 % du Style (46 % avant) ; au fouet (aucune
famille), aucune Voie. Les bancs suivent : `la_regle_pour_tous` (l'Attaque de Vesper ne prend aucune Voie, Ouvrir boit toujours), `la_lame_de_vesper` (29 :
le fouet et l'Attaque en Sang / Garde sans Voie, Lame Liquide garde la sienne, le flux monte de la Lame à Lame Liquide), `un_coup_un_vol` (20 : « la plus
forte seule » sur Lame Liquide, l'Attaque en Sang 20 %).

**Son pouvoir** (`Vesper.js` v1.2, 2026-12-10 ; JOKO : *« J'aimerais que tu développer beaucoup plus son pouvoir »*, puis, sur les pistes : *« P1 Le sang
versé, P2 La riposte inscrit, P3 Manier le sang, P4 Rendre le Sang sur eux »*). La Bible : *« ce sang se manie par les voies d'art »*, *« une attaque de sang n'a
pas de formule »*, *« le sang se paie en sang »*, *« elle inscrit une Dette de sang sur l'ennemi, l'absorbe en Pacte, frappe sous le Masque Rouge »*. Aucune fiche
ne change. **P1, le sang versé** : la vie qu'elle paie pour une technique de son don (branches sang et Berserk, types 10 et 5, ou une `<Voie: sang>`) entre dans son
Pacte (`sangVerse` 100 %), « 🩸 Le sang versé · Pacte 7 % » — pas en Lame (pas de Pacte), pas une technique hors de son don. **P2, la riposte inscrit** : en Sang,
chaque riposte (Reflux, Renvoi, contre-temps : `LeMouvement.riposte`) inscrit la Dette sur l'ennemi qu'elle frappe, « 🩸 Dette inscrite » au-dessus de lui
(`riposteInscrit`) — pas en Garde ni en Lame. **P3, manier le sang** : sous le Masque (Sang ou Garde), « 🩸 Manier le sang » juste avant la Garde — ne prend pas son
tour, une fois par tour, avant sa 1re action ; coûte **20 % de ses PV max pris au Pacte** (`coutManier`, le Masque peut tomber : l'aide le dit) ; trois formes :
**🗡 Lame** (son prochain coup sur un ennemi +50 %, toute l'action, puis elle s'en va ; `manierLame`), **🛡 Bouclier** (le prochain coup d'un ennemi, tout entier ;
`manierBouclier` 0 = tout, sinon n % de ses PV max ; un allié qui la touche ne l'use pas), **〰 Fouet** (chaque porteur de la Dette prend 200 % du prix, sans
absorber la Dette ; grisé sans porteur ; `manierFouet`) ; l'ordre devient « 🩸 Sang manié », grisé ; la forme qui attend se lit dans sa ligne (« 🩸 60 % · MASQUE ·
🗡 +50 % ») ; le son Absorb1 du jeu (`sonManier`). **P4, Rendre le Sang sur eux** (1143) : chaque ennemi qui porte la Dette prend la moitié du Pacte
(`rendreSurEux` 50), sa Dette est reprise, et ce qui est pris s'ajoute au soin (`rendreSoinSurEux` 100) ; sans porteur, le soin d'avant (Pacte ÷ 2 + ATQ × 1,5).
Choix faits en le faisant (à JOKO) : la Dette reprise par P4 ne se ré-absorbe pas sur la cible de Rendre le Sang dans le même coup (avant : Pacte à 0, puis +65 %) ;
le Fouet n'absorbe pas la Dette ; le Bouclier prend tout le coup. Pas mesuré au simulateur (`lequipe_a_chaque_niveau` ne passe ni par les ordres ni par les ripostes).
`PacteDeSang.manier / peutManier / montrerManier / formes / forme / aideForme / coutManier / porteurs / duDon / riposte / reglages`. Banc :
`navigateur/le_pouvoir_de_vesper.js` (39 contrôles). Adaptés à P1 (ils faisaient payer la vraie technique : le sang versé entre maintenant au Pacte) :
`vesper_et_ael` (l'inscription ne laisse au Pacte que le sang versé, l'absorption +65 % par-dessus, Rendre le Sang compte le Pacte une fois son prix payé), `un_coup_un_vol`
(le Pacte brûlé se compte après le prix).

**Les armes de sang du Flow** (`Vesper.js` v1.3, 2026-12-14 ; JOKO : *« Il y a un problème avec l'état de Flow je pense faire un rework ça lui permet de créer avec son don des armes de
sang se qui lui permet de interchange les style et un rework des capacités beaucoup plus intéressantes »*, puis, sur la proposition : *« Oui, F1 et F2 »*, *« (b) La forme fixe le Style »*,
*« Kit Lame d'abord »*). **Le problème** : l'état 87 scellait les types 1, 2 et 3 — dans le Flow, elle perdait l'Attaque (et ses « +2 coups », donc sans effet), la Garde, ses 56 capacités,
ses 17 Spéciales et ses ultimes (Tranche-Néant compris) : il lui restait ses 3 Arts Sereins, les arts de l'arme tenue et les Combos ; et le Flow l'enfermait en Lame (`sansSortie`).
**F1** : les trois sceaux (42/1, 42/2, 42/3) sont retirés de la fiche 87 (le reste — esquive +50 %, Arts Sereins, Attaque +2, une action de plus, sa note — ne change pas) ; l'Attaque
frappe donc trois fois dans le Flow (pas mesuré au simulateur, qui ne joue pas l'état). **F2, « 🩸 Forger »** : dans le Flow, sous ses ordres juste avant la Garde (« ⚔ Changer d'arme »
s'efface), une liste de formes de sang — **la forme fixe le Style** (b) : Épée, Dague, Hache, Lance, Arc, Poings de sang → la Lame (la Voie et les arts de la famille : la dague l'Éclair…),
le Fouet de sang → le Sang, le Bouclier de sang → la Garde ; **sans perdre son tour, une fois par tour, avant sa 1re action** ; **5 % de ses PV max** (`coutForger` ; JOKO n'a pas dit de
chiffre : elle est sous 20 % dans le Flow, 10 % la mettait à moitié ; jamais sous 1 PV, grisé sans assez), le sang versé entre au Pacte en Sang et en Garde ; « 🩸 Dague de sang · Lame →
Éclair » flotte, Absorb1 (`sonForger`), l'ordre devient « 🩸 Forgée », grisé. **Aucune fiche d'arme** : l'arme tenue ne bouge pas (ni ses statistiques) ; la forme est ce que voit
`Game_Actor.weapons()` — sa famille et son nom (les arts, les Voies, l'image d'arme) ; elle se défait quand le Flow finit (la fin de ses tours, tombée, la fin du combat). Réglages
`forger`, `nomForger`, `nomForgee`, `coutForger`, `sonForger`, `armesDeSang` (« clé: Style, type d'arme, nom | … » ; type 0 : celui de l'arme tenue). `StylesVesper.formesDeSang / forgee /
peutForger / montrerForger / forger / coutForger`. **F4, ses capacités** : à mesurer d'abord, le kit Lame en premier, puis la liste à JOKO (pas encore fait). Banc :
`navigateur/les_armes_de_sang.js` (36 contrôles, avec le kit Lame). `un_menu_par_art` vérifie maintenant que ses Voies sont les mêmes dans le Flow (et, le sceau d'avant remis, qu'elles partent). Vu en le faisant, **à JOKO** : son commit « 5H » (2026-12-11) a rallumé `LePacteDeSang.js`, alors que `Vesper.js` le contient — le Pacte est chargé deux fois (ses accroches doublées, `window.PacteDeSang` remplacé par l'ancien : `le_pouvoir_de_vesper` plante sur `duDon`) ; éteint le même jour (JOKO : *« Le rééteindre »*).
**Le kit Lame** (`Vesper.js` v1.4, 2026-12-14 ; mesuré d'abord — simulateur, Vesper en Lame, 216 combats, niveaux 1-99 : ses dégâts viennent à 49 % de Communion des Quatre
(la rune d'escouade) et à 23 % de Souffle Draconique (15 % des PV de la cible), ses 18 arts d'armes ≈ 11 %, Tranche-Néant 9 %, ses enchaînements dorment, le Flow 13 fois ; puis
JOKO, sur quatre pistes : *« R1 Arts de sang, R2 La finition, R3 Les enchaînements »* — pas pris : R4, remonter les arts faibles). **R1, les arts de sang** (la Bible : *« le sang se paie
en sang »*) : dans le Flow, les arts de l'arme de sang qu'elle a forgée (une forme de la Lame) se paient en PV — le tiers de leurs PM en % de ses PV max, 5 % au moins (`artsDeSangMin`),
la règle de l'écrit — et frappent ×1,3 (`artsDeSangForce`) ; « 🩸 Art de sang ×1,3 » ; l'aide de Forger le dit. **R2, la finition** : le 3ᵉ art de chaque arme (Iaï, Sous la Garde, Couperet,
Saut du Héron, Tir du Point Mort, Cent Poings — `finitions`) frappe ×1,5 (`finitionForce`) quand son flux est à 2 ou plus avant le coup (`finitionFlux`) ; « ⚑ Finition ×1,5 ». **R3, les
enchaînements** : Attaque Consécutive +1, Double Attaque +1, Triple Attaque +2 de flux (`enchainements`), en posture seulement, jamais jusqu'au geste juste (`enchainementMax` 2), une fois
par action ; une ligne de plus à leur description (« ⛓ Enchaîne : … ») — leurs formules ne changent pas. Aucune formule ni aucun coût de fiche ne change : le prix en sang et les ×
sont dans le plugin. `StylesVesper.artDeSang / prixDeSang / finitions / enchainements / reglagesKit`. Pas mesuré au simulateur (il ne joue ni le Flow forgé ni le flux).

**Le Sang se manie, la riposte rend** (`LesStylesDeVesper.js` v1.3, 2026-12-04 ; JOKO, sur la mesure des trois Styles : *« Le sang se
manie »* et *« La riposte rend »*). Mesuré avant (64 combats par Style, les troupes du jeu, niveaux 28-89) : part de Vesper Lame 39 %, Sang
34 %, Garde 21 % ; en Sang, Sang Perçant faisait 74 % de ses dégâts et 25 de ses techniques sont dans la Voie du Sang (le flux ne montait
jamais) ; en Garde, « l'armure cède » dans un combat sur deux. **Le sang se manie** (la Bible : *« son sang se manie par les voies d'art »*) :
en Sang, une AUTRE technique de la Voie du Sang est un pas du flux (+1, ×1,15, au flux 3 le geste juste ×1,5) ; la même deux fois le casse,
comme avant ; pas en Lame ni en Garde (`sangSeManie` ; `StylesVesper.seManie`, lu par LeMouvement). **La riposte rend** (*« spécialiste de la
CONTRE-ATTAQUE »*) : en Garde, chaque riposte (Reflux, Renvoi, contre-temps, `<Riposte>` — tout ce qui passe par `LeMouvement.riposte`) fait
redescendre d'un cran ce que la Garde boit (« 🛡 La riposte rend · 20 % » ; `riposteRend` 1, `StylesVesper.riposte`) ; pas l'armure brisée.
Aucune fiche ne change. Mesure après : Sang 34 → 37 %, Garde 21 → 27 %, l'armure cède 30 → 27 fois — ⚠ **le simulateur
(`lequipe_a_chaque_niveau`) ne passe pas par `BattleManager.startAction`** : il ne joue ni la posture ni le flux du Mouvement (pour aucun héros),
donc ni le Sang qui se manie ni la plupart des ripostes (6 en 64 combats) ; c'est le banc qui le prouve. À JOKO : 15 Paroles de son kit de
Garde sont hors de son affinité (×1,5 au coût, ×0,75). Bancs : `navigateur/le_sang_et_la_garde.js` (13 contrôles) ; `la_lame_de_vesper`
fait sa contre-épreuve « rester dans la Voie du Sang » en Garde.

**Ce que Vesper fait se voit** (`LesStylesDeVesper.js` v1.4, `LeMouvement` `prevoir`, 2026-12-05 ; JOKO : *« quand j'ai joué assez longtemps, je
n'arrive pas à remarquer les changements »*, puis *« La ligne du Style »*, *« Dans sa liste »*, et *« dans le style sang on récupère a chaque attaques »*).
**La ligne du Style** (au-dessus du Pacte, 480 px ; la phrase de LaParole reste à sa droite) : « ⚔ Lame · épée → Miroir », « 🩸 Sang · rend 20 % »,
« 🛡 Garde · boit 10 % » (ou « 💔 armure brisée »), puis la posture et son flux « ◆ Sang ●●○ » (au 3ᵉ, le geste juste), puis la Colère avec sa jauge
sous son chiffre ; la police descend jusqu'à 12 si la ligne ne tient pas (`ligneDuStyle`). **Dans sa liste** (en combat), à droite du nom : « +1 flux »,
« ✦ geste juste », « ✗ casse le flux », « ◆ posture », « ⚑ tout le flux » — et l'aide le dit en clair (« ✦ GESTE JUSTE ×1,5 », « ↺ Déjà faite : le flux
retombe · ×0,85 ») ; calculé par `LeMouvement.prevoir(b, item)` (le chemin de `decider`, sans rien toucher ; la part du flux est gardée dans
`action._fluxMult`, les verbes s'y ajoutent ensuite) ; seulement Vesper (`fluxDansLaListe`). **Le Sang rendait déjà** 20 % des dégâts à chaque coup
(`LePacteDeSang` `volDeVieSaignee`, depuis le 2026-09-26) **sans rien dire** : ce que ses coups lui rendent pendant son action sur l'ennemi (le Style,
la Voie du Sang, le Pacte brûlé, le Berserker) flotte au-dessus d'elle à la fin de l'action, « 🩸 +n PV » (`sangSeVoit`) ; aucun chiffre ne change. La
Lame « un peu plus développé mais en vrai ça va » : voir « La Lame change d'arme », juste après. Banc : `navigateur/la_ligne_du_style.js` (27 contrôles : la ligne dans les
trois Styles, ce qui tient, 45 départs tirés dans les trois kits où la prévision est ce qui arrive, une prévision qui oublie « le sang se manie » attrapée,
les signes et l'aide, Korrah et hors combat sans rien, le sang rendu et ses contre-épreuves).

**La Lame change d'arme, le Flow s'annonce** (`LesStylesDeVesper.js` v1.5, 2026-12-05 ; JOKO, sur quatre pistes de la Lame — L5 changer d'arme,
L3 ses arts en PT, L6 la Colère tenue, L7 le Flow annoncé — : *« L5 Changer d'arme »* et *« L7 Le Flow annoncé »* ; pas pris : L3, L6). Mesuré avant : la Lame
fait déjà 39 % des dégâts de l'équipe — de la profondeur, pas de la force ; ses 18 arts d'armes se paient en PM (L3, toujours à JOKO). **⚔ Changer
d'arme** : en Lame, sous ses ordres juste avant la Garde (seulement si le sac a une autre arme qu'elle peut porter), une liste — l'arme tenue en tête,
cochée ✓, puis les autres par famille, chacune avec « dague → Éclair » dans la couleur de sa Voie ; l'aide dit la Voie, l'ATQ (et l'écart) et les arts
qu'elle aura. OK : l'arme est échangée avec le sac (`changeEquip`, l'arme reste en main après le combat), « ⚔ dague → Éclair » flotte, Equip1 ; **son tour
n'est pas pris**, une fois par tour (l'ordre devient « ⚔ Arme changée », grisé ; remis à chaque saisie), avant sa 1re action (dans le Flow, ses deux
actions gardent la même arme) ; annuler ne coûte rien. Comme ses arts prennent la Voie de l'arme (L1), une autre arme, une autre Voie : **le flux monte**
(sans changer, un autre art de la même arme ne fait rien monter). La liste est posée sous l'aide, 6 lignes au plus (elle défile). **☯ Le Flow annoncé**
(dans la ligne du Style, en Lame, s'il connaît le Flow) : « ☯ Flow à 20 % » sous `flowAnnonce` 40 %, « ☯ FLOW PRÊT » quand il peut partir (et « ☯ L'État
de Flow est prêt » flotte une fois), « ☯ Flow épuisé » après ; dans le Flow, la Colère dit déjà « ☯ FLOW ». Réglages `changerArme`, `nomChangerArme`,
`nomArmeChangee`, `sonArme`, `flowSeVoit`, `flowAnnonce`. ⚠ YEP_ItemCore fait de chaque arme du sac un objet à part (ids 3011…) : un banc compare
`baseItemId`. Banc : `navigateur/la_lame_change_darme.js` (32 contrôles : l'ordre et ses contre-épreuves — pas en Sang, en Garde, chez Korrah, sans autre
arme —, la liste par les vraies fenêtres, seule active, annuler, OK, le tour gardé, l'ordre grisé, la ligne et le kit qui suivent, une fois par tour, un
vrai tour où l'art de la dague part, le flux qui monte et sa contre-épreuve, le Flow à 40 %, prêt une seule fois, épuisé, la ligne qui tient, et ses
contre-épreuves).

**Le Marqué se lit** (`LeMarqueSeLit.js` v1.0, 2026-12-04 ; JOKO, sur L1 : *« Oui suis ton ordre »* — les deux options proposées : le coup
et la cible ; ce qui est montré arrive). ludwing le stratège : un ennemi **👁 Marqué** (213 : Marquer la Cible, Registre) montre, pendant
la saisie, ce qu'il va faire — « 👁 Bond Éventreur → Vesper », « → tout le groupe », « → lui-même », « 👁 Il attend », une ligne par action ;
une cible au hasard est tirée dès la saisie. **Ce qui est montré arrive** : l'IA de Yanfly (« Dynamic Actions ») refait le choix d'un ennemi
au moment où il agit (`getNextSubject` → `setAIPattern`) ; pour un ennemi montré, elle ne le refait pas (ordo non plus : LeMarqueSeLit est
après LaSagesse). Sauf : sa cible est tombée ou une provocation l'attire (« 👁 Il change de cible · Korrah ») ; il ne peut plus (scellé, PM,
confus : « 👁 Il se ravise », l'IA choisit) ; un coup forcé passe toujours. Marqué pendant le tour : rien, c'est à la saisie suivante.
⚠ YEP appelle aussi `setAIPattern` **dans `makeActions`** : le verrou ne vaut que dans `getNextSubject` (`LeMarqueSeLit._agir`). Aucune fiche.
Réglages `montrer`, `tenir` ; `_sansTenir`, `_eteint`. **v1.1, ce qui est annoncé arrive** (JOKO, sur le bug trouvé en le faisant : *« Oui, ce
qui est annoncé arrive »*). YEP effaçait ce que d'autres systèmes décident à la saisie, deux fois : au moment d'agir (`getNextSubject`), et chaque
fois qu'un héros commence à choisir (`startActorCommandSelection` → `createActions` refait les actions d'un ennemi qui n'en a pas — et rappelle
`makeActions`, qui comptait l'élan une fois de plus). Mesuré : l'Ogre (troupe 6) annonçait « ⚠ Il prend son élan » (*il ne fait rien ce
tour-ci, et frappe ×2 au suivant*) et frappait le tour même. `LeMarqueSeLit.decide(e)` fait tenir une décision jusqu'à la fin du tour ; posé
(une ligne chacun) sur l'élan et « Il te reprend » (LesInstincts), la Veille des Pleureuses, « 🌳 Lent… » et « Il se souvient » (LesPeuples),
les deux actions de la Bête et la Pluie de Météores (MahoragaBoss). Une action devenue impossible est rechoisie ; les autres ennemis gardent l'IA
de Yanfly, qui réagit au moment d'agir. Banc : `navigateur/le_marque_se_lit.js` (20 contrôles : l'étiquette, 20 tirages tenus et leurs
contre-épreuves — sans la règle, l'ennemi pas marqué —, la cible tombée, se raviser, la fin du tour, trois vrais tours joués comme montrés et
quatre où, montré sans être tenu, il joue autre chose ; l'élan de l'Ogre tenu, et la règle coupée, il frappe ; lance son propre petit serveur). Passent : `les_instincts` (27), `les_peuples` (44), `les_boss_de_la_bible` (24), `les_troupes_du_chapitre1` (7), `16_mahoraga` (15), `la_sagesse`, `le_combat_fluide` ; `la_roue_de_keveratus` rate « Paroles ×0,7 » (0,69 mesuré), **le même échec sur la version d'avant** — pas de ce chantier.

**Le chantier des compétences** (2026-10-26 ; JOKO : *« beaucoup de chose de anciennes version […] surtout dans la logique et
cohérent car il y a beaucoup trop de incohérent surtout sur les noms comme parole n° : nom de l'attaque »*, *« J'ai l'impression que tu
Larp chef »*). Ses quatre choix : les Voies *« selon ce qu'ils font, numérotés par héros »*, *« Parole du Feu : Braise »*, *« Cercle, runes,
fermer le cercle »*, *« un menu par art »*. **1** — chaque compétence de héros porte son `<Art:>` (renommer ne change plus son art).
**2, les Voies** — 56 mouvements dans la Voie de leur effet (Forge le coup lourd, Onde le contre, Miroir la garde, Vide percer, Éclair ne
pas rater, Domaine la zone, Flash le pari, Sang le drain, Source se soigner en frappant ; la Voie par défaut mettait presque tout un héros
dans une seule, le flux ne montait pas) ; 141 noms « Premier art de l'Onde : Ressac », par héros et par Voie dans l'ordre d'apprentissage,
les arts d'armes de Vesper par l'arme (« Premier art de l'épée : … ») ; gardent leur nom l'Attaque, les ultimes, le Jackpot, les branches
des dons, les Combos. Les 7 mouvements qu'un ennemi utilise : copies pour les héros (1315-1321), les ennemis gardent leur fiche. Vannes
passe à la Parole. **3, les Paroles** — 125 noms : « Parole du Feu : Braise », « Parole de la Glace : Souffle Court » (l'Hiver de Korrah
en est), « Parole : Debout ! » sans élément, « Parole du Feu » la formule de base ; plus aucun « Parole n°X » chez les héros. Un nom à
« : » trompe le lecteur de doctrines des ennemis : aucune doctrine n'en cite (vérifié). **4, les runes** (`LEcrit.js` v2.0) — le stylo
d'âme trace un cercle : **dans l'air** sur la cible d'une rune à une cible (état 257 « ᛟ Cercle », il la suit, il attend « ᛟ Activer ») ;
**au sol** pour une rune qui en vise plusieurs (état 260 « ✒ Cercle au sol », icône 289, sur tout ce côté) — elle part **toute seule**
après l'action d'un ennemi (côté héros : seulement s'il a visé un héros), ou quand on ferme le cercle. **Deux runes au choix** (v2.1,
JOKO, 2026-10-27 : *« tu mets un truc, et c'est toi qui l'actives au bon moment. C'était supra méta »*, garder le cercle et rajouter
l'ancien, puis *« Deux runes au choix »*) : en lançant une rune de zone, une fenêtre demande **ᛟ Garder** (elle attend au sol qu'on
ferme le cercle, comme l'Écrit d'avant) ou **✒ Piège** (elle part quand l'ennemi agit) ; une rune à une cible ne demande rien ; sans
choix (combat auto, bancs), `solParDefaut` « piege ». Réglages `solAuChoix`, `solParDefaut`, `nomGarder`, `nomPiege` ; l'aide dit « au
sol » ou « piège ». Banc : `les_runes` ⑦. Chaque écrit est une rune « Rune de
Sceau : … », de son **signe** `<Rune: frappe | prise | sceau | lien | rempart>` (sans balise : ce qu'elle fait). **L'accord** : deux runes du
même signe qui partent ensemble ×1,25 chacune (`bonusAccord` — ×1,5 était trop fort : trois runes préparées ~7,3 coups d'un coup contre
~4,9 avant ; ~6,1 à ×1,25), le Sceau accordé est sûr ; **la transmutation entière** : trois du même signe, la vie payée pour elles revient
(`transmutation` %). Échange équivalent : la rune se paie en PV, retenu quand elle s'inscrit. Restent : la résonance, la volonté, les verbes,
le piège et la chance de ludwing, les dons « déjà écrits » (les runes de l'âme de ludwing partent tout de suite). L'aide dit
`【RUNE · SCEAU】` et « ᛟ Dans le cercle : … → Slime · … au sol ». **Effacer, et un pas en arrière** (v2.2, JOKO, 2026-11-13 : *« Améliore le et la possibilité de annulé »*, puis, sur quatre idées : les deux
recommandées) : **« ᛟ Effacer… »** sous « ᛟ Activer » dès qu'il a une rune en attente — la liste de ses runes (« Moisson des Âmes → au sol  +439 PV »),
OK la retire sans la faire partir, la moitié de la vie payée revient (`rembourseEfface` 50), ça ne coûte pas le tour (`nomEffacer` vide : pas
d'ordre ; `LEcrit.effacer(a, i)`) ; **annuler depuis la cible revient au choix Garder / Piège**, pas à la liste ; le choix dit ce que fait chaque
option dans l'aide (`aideGarder`, `aidePiege`) et le curseur revient sur le dernier choix. Pas faites (proposées) : changer Garder ↔ Piège, choisir
quelles runes partent. Banc : `les_runes` ⑧ (33 contrôles). **5, un menu par art** (`LesTroisArts.js`) — en combat, capacité et
Spéciale se rangent en **Voies, Paroles, Runes** (Activer avec les Runes), puis les branches du héros, **Ultimes** (« ult »), Combo ;
**aucune fiche ne change de type** (le Flow, le kit des Styles, les Copies lisent toujours les types) ; l'Orbe des capacités montre les
mêmes branches. **6** — les descriptions disent les trois manas (« Mana Pur » → le mana de son art, « Mana Sombre » → négatif, « Lou » →
ludwing) ; Fils de Mana Pur garde son nom (à JOKO). Bancs : `navigateur/les_runes.js`, `navigateur/un_menu_par_art.js`, et `l_ecrit`,
`lorbe_en_raccord` à jour. **JOKO committe lui-même tout l'arbre de travail** (« zgz », 2026-10-26) : un fichier à moitié fait part avec ;
et **tant que `RPGMV.exe` est ouvert, aucun `data/` ne s'écrit** (l'éditeur réécrit tout à sa sauvegarde).

**Le rework des ennemis** (2026-10-26 ; JOKO : *« Ok on passe au ennemis maintenant refait un rework »*, puis *« Tous les 549 »*,
*« La cohérence »*, *« Une mécanique par ennemi »*, *« L'équilibrage »*, et sur la liste montrée : *« Oui, écris tout »*). Constat : 549
ennemis, dont **48 seulement rencontrés** (les 49 troupes posées sur ses cartes et ses événements) ; les ~400 des 18 familles (Titans,
Glitchs, Automates…) avaient été générés le 2026-09-06. **L'instinct** (`LesInstincts.js`, balise `<Instinct: …>`, états 261-265) : une
mécanique par ennemi, annoncée au-dessus de lui, tirée de la phrase de sa famille ou de la Bible (les Sentinelles « apprennent chaque
attaque », les Loups d'étoiles « chassent en meute », les Revenants reviennent, les Dévoreurs « ne cessent jamais de chasser ») — 24 :
meute (+20 % par membre tombé, « quand l'une tombe, les autres s'énervent »), essaim (+10 % par autre vivant), charge (l'élan tous les 3
tours puis ×2, brisé par un coup de 15 % ou la brisure du bouclier), vole (de l'or, fuit sous 30 %, rend tout en tombant), revient (une
fois, à 30 %), apprend (×0,7 par technique déjà reçue, ×0,4 au plus bas), rancœur (+10 % par coup, vise qui l'a frappé), mirage (+40 %
d'esquive jusqu'au premier coup — à +50 %, les bancs, qui fixent le hasard à 0,5, rataient tout), dévore (30 % des dégâts), épines (la chair
vive, 20 % au frappeur), chœur (alliés ×1,1, +5 % de PV par tour), répare (6 %), brûle, reprend (les Masques renvoient ta dernière technique),
corrige (les Scribes effacent ta dernière rune, sinon un renfort), arrache (les Écorchés prennent de l'attaque, la rendent en tombant),
reflet (50 %, sauf sur sa faiblesse), carapace (÷2 jusqu'à la brisure du bouclier), explose, embuscade, frénésie, venin, garde, marque.
Une épine, un reflet, une explosion ne font jamais tomber un héros. **506 fiches** l'ont (familles par leur phrase, ses ennemis par leur
nom, sinon leur courant : le Corps chasse, l'Esprit apprend, l'Âme revient) ; les **43 boss à mécanique** gardent la leur.
`LesInstincts._eteint = true` coupe tout. Banc : `navigateur/les_instincts.js` (27 contrôles). **La cohérence** : les 141 compétences
d'ennemis « Parole n°X » ont leur art figé (`<Art:>`, la règle de LesTroisArts) et le nom de leur art, comme celles des héros (93 « Parole
du Feu : … », 33 « Rune de Frappe : … », 15 mouvements sans préfixe) — les doctrines citent toutes par numéro (« Skill 12 »), rien ne casse ;
la balise `<Mana:>` (lue par rien, elle dit le courant) : sombre → negatif (147), âme et originel → spirituelle (103) ; **« pur » reste**
(30 : Donovano le Mana Parfait, les Glitchs, la Reine Oubliée… — la Bible : *« Le mana parfait réunit les trois courants »* ; ils échappent
au triangle, `7_trois_sources` le contrôle). **Les rangs** (*« un rang D à S pour ceux qui n'en ont pas (donc un bouclier) »*) :
les 104 ennemis sans rang en reçoivent un (D 36, C 22, B 31, A 9, S 6 — le plus proche de leurs PV et de leur force, d'après la
médiane des ennemis déjà rangés ; les boss à mécanique restent « boss »), donc un bouclier et le multiplicateur d'EquilibreDesCombats ;
12 sont rencontrés dans le jeu (le Slime et le Poulet Bizarre en D, la Wyverne du Fort de Kragenvar en B, l'Esprit Errant en A…).
**L'équilibrage** (`EquilibreDesCombats` v1.1, mesuré avec les instincts) : seul le **rang B** change — PV ×3,6 → ×5,8, force ×1,45 →
×1,6 ; l'équipe complète le tuait en 1,6 à 2 tours, il en dure 3,2 à 3,8 (94 % de victoires, 8 % de ses PV reçus par tour), 2,1 sur
les seules troupes posées dans le jeu. **D et C ne bougent pas** : l'équipe complète les tue en 1 tour, mais le jeu commence avec
**un seul héros** (DebutMarques) — seul au niveau 1, 80 à 100 % de victoires en D, en 1 à 3,5 tours ; seul au niveau 12 en C, Korrah
94 %, Vesper 75 %, ludwing 56 %, Aël 44 %. **A, S et boss ne bougent pas** : 3,3 tours en A (88 % : les Bêtes, en frénésie, gagnent
une fois sur deux — des Destins qu'on peut fuir), 4 à 10 en S, 7 à 11 pour les boss. Les héros partent encore du niveau 89 : les
niveaux de bêta que JOKO a dits (Vesper 40-50, ludwing et Korrah ~30, Aël ~15) ne sont pas posés. Banc : `lequipe_a_chaque_niveau`
avec `VRAIES=1` (les 49 troupes du jeu) et `SEUL=n` (un seul héros).

**Les réactions élémentaires** (`FusionElements.js` v2.0, 2026-10-29 ; JOKO : *« je voulais comme sur genshin des combo
élémentaires qui donnait un effet »*, puis sur la table proposée : *« Oui et modifier le plugin en vrai rework monstrueux »*). **L'aura** :
un coup qui blesse avec un élément fondamental (Feu 8 … Ombre 15 ; n'importe quel héros, n'importe quel art, une rune quand elle part)
laisse son élément sur la cible, états **266-273** « ◈ Feu »… (icônes 64-71), 2 fins de tour ; le même élément la rafraîchit, un
élément qui ne réagit pas la remplace. **La réaction** : un autre élément la fait réagir et l'efface — 💨 **Vapeur** (Feu + Eau) ×1,5,
Brûlure et Aveuglé ; 🔥 **Fonte** (Feu + Glace) ×1,5 ; 💥 **Surcharge** (Feu + Foudre) 50 % du coup sur les autres ; 🌋 **Lave** (Feu +
Terre) Brûlure ; 🧊 **Givre** (Eau + Glace) il perd sa prochaine action — pas un boss (rang S ou à mécanique, la règle du Sceau), état
274 ; ⚡ **Électrocharge** (Eau + Foudre) 25 % du coup à 2 fins de tour, état 276 ; 🌿 **Plante** (Eau + Terre) le lanceur reprend 15 % ;
❄ **Supraconduction** (Glace + Foudre) DÉF ×0,5 2 tours, état 275 ; ⚙ **Métal** (Terre + Foudre) Paralysie ; 💎 **Cristallisation**
(Terre + Glace) le prochain coup que reçoit le lanceur ÷2, état 277 ; 🌗 **Crépuscule** (Lumière + Ombre) Aveuglé, le lanceur reprend
10 % ; 🌪 **Dispersion** (Vent + Feu, Eau, Glace ou Foudre) l'élément passe à tous les autres ennemis. Ses 6 fusions gardent leur nom
et l'effet de sa table des esprits (ElementsVivants). **Ajouté, à lui de dire** : un ennemi qui portait déjà une aura réagit avec l'élément
dispersé, sur un souffle de 25 % du coup (`souffle`, 0 : il se pose seulement). Une Fusion de LaParole (`_paroleElements` ≥ 16) ne pose
ni ne réagit ; les ennemis ne posent pas d'aura (`ennemisPosent`). **Ce qui se voit** : l'icône de l'aura, la réaction au-dessus de la
cible (« 💨 VAPEUR · ×1,5 ») avec **son** animation (JOKO, 2026-10-29, « une par réaction » : avant, les 12 étaient la même image teintée — Bulles, Feu Un 2, Feu · Explosion, Braises, Glace Un 2, Tonnerre Un 2, Pétales, Éclats brisés, Paralyser, Cristal, la 125 (Darklight), Vent Un 2 ; toutes déjà dans le jeu, toutes jouées sur la cible, jamais au centre de l'écran), son son, un éclair d'écran, et au choix de la cible, l'aide
dit « ◈ Feu → 💨 Vapeur ». Tous les chiffres, animations et sons sont des réglages. `window.Fusion` (aura, reaction, prevoir, compte,
`_eteint`). Mesure (`lequipe_a_chaque_niveau`, 3 parties sans, 3 avec) : 3,01 → 3,05 tours, 171 → 171 victoires sur 176, boss 49 → 46 sur 60 — dans le bruit, car l'IA du banc ne cherche pas les paires : ~20 réactions sur ~200 combats (le banc les compte, « n réactions »). Les éléments des héros : Vesper Feu et Eau (la Vapeur à elle seule), Korrah Glace et Foudre (la Supraconduction), ludwing l'Ombre, Aël la Lumière (le Crépuscule à deux). **v2.1** (JOKO, 2026-10-30, « r oui » : R1-R4) : l'aura tient **3** fins de tour (`toursAura`) ; une aura neuve dit au-dessus de l'ennemi qui peut la faire réagir (« ◈ Feu · ludwing, Aël, Korrah », `quiReagit`) ; dans la liste des capacités, celle qui ferait réagir une aura déjà posée porte le signe de la réaction sur son icône (`marqueListe`) ; une **attaque combinée** (type 25 ou unisson) porte ses deux éléments et réagit seule s'ils réagissent ensemble (le Combo Crépuscule fait le Crépuscule, Feu Attisé répand son Feu ; sur une aura, celui des deux qui réagit joue). Mesure (3 parties de chaque côté) : ~21 → ~63 réactions par partie, 3,05 → 3,07 tours, boss 46 → 49 sur 60 — dans le bruit. Banc : `navigateur/les_reactions.js` (43 contrôles) ; `la_parole` accepte la v2.

**Les signatures** (2026-10-22 ; JOKO : *« Oui tout »* puis *« rendre les vraiment intéressant et original »*).
Une par héros, tirée de son **profil écrit** (`Actors.json`), branchée sur un art ; chaque chiffre est un
réglage. **Vesper, le contre-temps** (*« spécialiste de la CONTRE-ATTAQUE »*, LeMouvement `contreTemps`) : une
riposte qui part pendant le tour ennemi (Reflux, Renvoi — MaitriseVoies appelle `LeMouvement.riposte`) fait
monter son flux ; au 3, la riposte est un geste juste ×1,5 ; un coup de 15 % qui brise sa posture passe
avant. `<Riposte>` (Garde Haute, Garde Écarlate) arme une riposte qui rend ce qu'elle reçoit ;
`<ApresRiposte>` (Le Coup qu'On Garde, Contre-Courant, Ressac) ×1,5 si elle a riposté depuis sa dernière
action. **Korrah, penser juste** (*« frapper juste ET penser juste »*, `penserJuste`) : dans une posture, sa
Parole ne rompt rien — flux +1, ×1,15, le geste juste peut tomber sur elle ; le mouvement d'après compte
comme une autre Voie. `<Lecture>` (Lecture du Corps, Œil du Stratège, Analyse Tactique) : l'ennemi est lu, son
prochain mouvement sur lui ×1,5. **ludwing, le piège et la chance** (*« maître du rage-bait »*, *« le plus
CHANCEUX du groupe, littéralement »*, LEcrit `acteursPiege`, `acteursChance`) : ses écrits sur un ennemi partent
tout seuls quand cet ennemi le frappe (ᛟ Piège !) ; chaque écrit qui part a 1 chance sur 4 de rester écrit
(🍀). **Aël, pour elle** (*« oser dire et faire des choses pour ELLE »*, LaParole `pourElle`) : compléter une
phrase qu'elle a commencée ne la referme pas (Double puis Fusion sur le même élément), ×1,2 ; Double et
Fusion s'annoncent maintenant au-dessus de qui parle. Les dons ne sont pas touchés. Banc :
`navigateur/les_signatures.js`.

**Les verbes des trois arts** (2026-10-22 ; JOKO : *« Oui rework tout »*, *« Extrêmement développé et
extrêmement intéressant surtout jouable et dans les règles »*). Chaque capacité reworkée reçoit **un verbe de
SON art**, tiré du nom ou de la description que JOKO lui a donnés, et **une ligne de description** (noms,
formules, coûts, niveaux inchangés ; tous les chiffres sont des réglages). **Corps** (LeMouvement) :
`<Ouvre>` (posture avec 1 de flux), `<Finit>` (tout le flux dans le coup, ×1,3 par point), `<Reprise>`
(répétée : ×1,2 puis ×1,5 au lieu de s'user), `<Sur>` (ne rate pas, ne s'use pas), `<Entre>` (×1,5 sur un
ennemi qui a déjà agi ce tour), `<Grace>` (×1,5 sous 25 % de PV), `<Immobile>` (×1,5 si pas touchée depuis
sa dernière action), `<Accumule>` (+15 % par riposte de Vesper gardée), `<EclatNoir>` (MaitriseVoies :
sûr avec 2 de flux). **Parole** (LaParole) : `<Reste>` (la phrase tient un tour de plus), `<Assez>` (ferme la
phrase : son élément, ×1,5), `<MotJuste>` (l'élément fondamental qui marche le mieux, laissé en suspens),
`<Suspend: n>` (le ciel d'Aël prête son élément), `<Viens>` (sa Parole suivante à une cible les prend tous),
`<Pars>` (l'ennemi passe en dernier), `<Nomme>` (la prochaine Parole sur lui ×1,3). **Écrit** (LEcrit) :
`<Cercle>` (ses écrits sur la cible ne coûtent rien tant qu'il attend), `<Referme>` (il part, tout part),
`<Sceau: n>` (n % : l'ennemi perd sa prochaine action ; pas un boss), `<Pret>` (qui frappe l'allié referme
les pièges de ludwing), `<Symbole>` (compte double dans la résonance), `<Appat>` (Vannes : les ennemis
touchés frappent celui qui les a provoqués). **Premier paquet, 37 capacités** — Vesper : Le Point Final,
Exécution, Reprise du Marteau, Trempe, Cri de Fureur, Grande Marée, Enclume, Le Sang Répond, Brise-Garde, et
Saignée Continue devient **son écrit** (*« on attend que ça fasse effet »*, 7 % PV — redevenue un mouvement le 2026-10-25,
voir « L'écrit, c'est le mana spirituel ») ; Korrah : Le Creux Entre
Deux, Coup de Grâce Éclair, L'Immobile, Éclat Noir, Maîtrise, Angle Impossible, Vider le Geste, Focalisation ;
ludwing : Vannes, Tracer le Cercle, Territoire Scellé, La Règle du Lieu, Faire Douter, Ombre Prêtée, Le
Symbole, Âme d'Ombre ; Aël : « Reste. », Lumière Tenue, « Assez. », « Pars. », « Viens. », Le Mot Juste, ses
trois ciels, Volée Nommée, Pluie Nommée. **Deuxième paquet, 14** (verbes neufs du corps : `<Lache>` ×1,5 mais
elle encaisse ×1,5 jusqu'à sa prochaine action ; `<Premier>` part avant tout le monde ; `<NeufVoies>` +10 % par
Voie déjà prise dans le combat ; `<ToutOuRien>` pile ×2, face ×0,25, ludwing tire deux fois ; et `<Riposte>`
s'arme aussi en frappant) — Vesper : Marteau à Deux Mains (`Lache`), Ouvrir, Tout Ce Qui Coule, Faille
d'Armure, Garde Sereine ; Korrah : Prendre l'Élan, Plus Vite que le Geste, Carnage des Neuf Voies, Verdict de
l'Équilibre (`Assez`) ; ludwing : Tout ou Rien, Contre-Éclat, Contre Totale, Ce Qui Ne Devrait Pas Toucher
(`Sur`) ; Aël : La Parole Tenue (`Reste`). Une description déjà sur deux lignes n'est jamais écrasée.
**Troisième paquet, 11** (verbes neufs : `<Avec>` — Parole — frappe aussi avec l'élément en suspens et laisse
la phrase ouverte, *« une flèche, un mot : les deux partent ensemble »* ; `<Leurre>` — corps — esquive +30 %
jusqu'à sa prochaine action, *« il n'y a plus moyen de savoir lequel est lui »* ; ludwing esquive déjà 35 %) —
Vesper : Vague Basse, Prix du Sang (`Lache`), Coup Furieux, Onde de Rage ; Korrah : Éclat Bref, Rien de Visible ;
ludwing : Ombres Multiples, Sept Éclats (`Reprise`), Lame d'Envers (`Sur`), Porte Entrouverte (`Reste`) ; Aël :
Trait Clair. **Quatrième paquet, le soutien et le reste, 104** (JOKO : *« OUI CONTINUE TOUT »* ; verbes neufs :
`<Encourage>` — Parole — l'allié frappe ×1,2 à sa prochaine action ; `<Devant>` — Parole, posé par un soin,
une réanimation ou une purge de n'importe quel art — l'allié agit en premier au tour suivant ; `<Rythme>` —
corps — un allié en posture prend un point de flux, jamais jusqu'au geste juste ; `<Rempart>` — écrit — quand
il part sur un allié, le prochain coup qu'il reçoit ÷2) : les soins de la Source donnent du rythme, les murs
écrits (Cloison, Halo, Barrière Magique, Abri, L'Équilibre Tenu, Encouragement, Transfusion) sont des remparts,
les réanimations et les purges font passer devant, les Renvois et Parades d'Aël arment une riposte, ses
attaques du Miroir et du Domaine prennent les verbes du corps, et Fil de Vie (Vesper) appâte l'ennemi sur elle.
**Bilan** : 193 capacités portent un verbe (avec les 28 de Korrah liées à seiryu) ; les 35 Paroles des échelles
gardent leur degré ; 17 qu'un ennemi utilise et 11 attaques à plusieurs ne changent pas ; restent sans verbe,
exprès, les **formules de base** (Feu, Étincelle, Rayon Stellaire, Trait Spectral, Comète, Double Attaque —
*« la formule basique où tu l'envoies juste »*), les ultimes du livre et du ciel d'Aël, ses flèches du Miracle,
et les pièces d'autres systèmes (copie d'Âme, Pacte d'Âme, la Mue, Marquer la Cible, « Assez. » au hasard).
Banc : `navigateur/les_verbes.js`.

**Une seule météo** (`MeteoVivante.js` v1.1, `CielDAel.js` v1.1, 2026-12-01 ; JOKO : *« je veux juste une fusion des deux […] je préfère
celui de Mog, parce que les designs sont mieux faits […] ça rend la météo beaucoup plus fluide »*, puis, sur la proposition : *« Oui,
fais-la »* — les points 1 à 4 et les fondus ; il avait allumé lui-même « Battle Weather » de MOG). Il y avait deux météos : celle de MV
(« Changer la météo », le ciel d'Aël) et celle de MOG (MeteoVivante, les saisons). Mesuré avant : en combat, la pluie de MV ; le
`<Appel: rain, 5>` d'Aël lisait ses 5 tours sans s'en servir — le ciel restait tout le combat, puis sur la carte (la pluie de MV, et les
habitants rentrés pour toujours) ; « Battle Weather » allumé, deux pluies l'une sur l'autre. Maintenant : **① tout est dessiné par MOG**
— la pluie de MV n'est plus dessinée (carte : sa force à 0 ; combat : CielDAel n'ajoute la sienne que si MOG n'y dessine pas) ; une pluie
posée par script (`$gameScreen.changeWeather`) compte et MOG la dessine (la dernière demande gagne : un script passe devant une commande plus ancienne, une commande METEO ou 236
l'efface — c'est ainsi que `la_plage` simule sa pluie par-dessus un temps figé) ; **② le temps de la carte
suit en combat** (sa pluie, son orage et ses éclairs, son son ×0,7), sans le décor de la carte (couche 0, réglage `decorEnCombat`) ;
MOG, en combat, recréait toutes ses couches à chaque changement (la couche 0 deux fois) : une couche déjà là reste ; **③ le ciel d'Aël,
c'est le vrai temps** — un combat sous la pluie commence sous le ciel « pluie », un Appel passe par `Meteo.appelerCiel` et dure ses tours
(le tour posé compris, fini en fin de tour : « ☁ Le ciel se referme »), après le combat le temps du jour revient ; **④ « Changer la
météo » (236) = METEO** — force 1-9 → particules ×0,4 à ×1,6, sa durée devient le fondu, « Aucune » = auto ; dans un combat, le ciel
jusqu'à la fin ; **⑤ les fondus** — l'ancien temps s'efface (`fonduSortie` 90 images), le nouveau monte (`fonduEntree` 180), deux fois
plus vite en combat, d'un coup en arrivant sur une carte. Une vieille partie : « Battle Weather » posé une fois (`_meteoCombatPose`),
et la pluie que l'ancien Appel laissait chez MV retirée. Banc : `navigateur/une_seule_meteo.js` (18 contrôles, dont la
contre-épreuve de la couche 0 dessinée deux fois sans la garde).
**v1.2, le décor vivant** (même jour ; JOKO : *« à développer ou améliorer […] ce plugin-là a beaucoup d'intérêt »*, puis, sur A1-A6 et la
question « la pluie doit-elle jouer sur le combat ? » : *« Tout dans l'ordre et oui »*). Couches de MOG : 0 aux cartes, 1-2 au temps, **3-4
libres pour JOKO**, 5-8 au décor. **Les saisons vivantes** (5) : pétales (Sakura_01A) au printemps le jour, papillons l'été le jour et
**lucioles** ses nuits, feuilles à l'automne, quelques flocons l'hiver ; par beau temps ou couvert (×0,6), jamais sous la pluie — les
événements communs 60-63 (le décor fixe de la démo de MOG) ne tournent plus (`Game_CommonEvent.isActive`, rien n'y est modifié ;
`saisonsVivantes` = non les rend) et leur vieux décor de la couche 0 part en entrant, pas un autre ; **les étoiles filantes** (6) les nuits
claires ; **la vapeur du matin** (7) 5 h-10 h sur `cartesEau` (33, 49) ; **les rafales** (8) : des feuilles arrachées dans l'orage ; **le temps
qui se prépare** (`prepare` 60 minutes de jeu) : après un beau temps, couvert, puis pluie (neige) fine ×0,5, puis la pluie — l'orage passe par
la pluie ; s'il pleuvait déjà, ça continue ; **le temps joue en combat** (`tableCombat`, pour tous, sous le ciel du combat, dedans rien) :
pluie Eau et Foudre ×1,2, Feu ×0,8 ; orage Foudre ×1,3, Eau et Vent ×1,1, Feu ×0,8 ; neige Glace ×1,2, Feu ×0,9 ; tempête Glace ×1,3, Vent ×1,1,
Feu ×0,85 ; brouillard Ombre ×1,15, Lumière ×0,9 — deux éléments : le plus fort bonus × le plus fort malus ; dit au-dessus du héros de tête au
début du combat et quand le ciel change (« 🌧 Pluie · Eau +20 % · Foudre +20 % · Feu −20 % ») ; **une carte qui pose sa météo** (par sa note
ou un de ses événements) garde ses couches (le désert, carte 22, ne s'était jamais vu). Le signe du temps sous l'horloge est écrit par
UnSeulHud. Banc : `navigateur/le_decor_vivant.js` (18 contrôles).
**v1.3, la pluie de JOKO** (même jour ; sur le comparatif des pluies — MOG Rain_02, ses images, celle de RPG Maker — : *« pluie 1 et 2 »*). La
pluie et l'orage se dessinent avec **`img/pictures/pluie1.png` et `pluie2.png`** (816 × 624, des gouttes en « / ») : deux calques plein écran
(`TilingSprite`, au-dessus des personnages, sous les images) qui glissent vers le bas et la gauche (pente mesurée dans ses images : 0,3), le
second plus loin à 72 % (la profondeur), accrochés à la carte ; `pluieVitesse` 15 pixels par image, l'orage ×1,45 avec la brume de MOG ; la
pluie fine (force < 0,75) n'en garde qu'un, moins opaque. Fondus, combat, « Effets visuels » : comme avant. Les gouttes Rain_02 de MOG ne sont
plus posées (réglage `pluieImages` vide : elles reviennent). `Meteo.rideau()` (les calques), `Meteo.montre()` (ce qui est à l'écran pendant un
fondu). Les deux noms sont écrits en toutes lettres dans le plugin : la version web les embarque. Bancs : `une_seule_meteo` et
`le_decor_vivant` vérifient le rideau (18 et 18).

**Les effets de MOG** (`LesEffetsDeMOG.js` v1.0, 2026-12-01 ; JOKO : *« il y a tellement de plugins de Mog que t'as pas utilisé […] des
fusions de plugins aussi »*, puis *« Tout dans l'ordre »*). Neuf plugins de la démo (`Desktop\jeu a utiliser\MOG_Master_MV`), copiés octet pour
octet, **dans l'ordre de la démo** (après MOG_Weather_EX) — l'ordre compte : TrPopUp avant CollapseEffects, et le butin ne sortait jamais des
ennemis tombés en éclats : AuraEffect, CollapseEffects, ConsecutiveBattles, ComboCounter, EmergeMotion, TrPopUpBattle, DizzyEffect, Footsteps,
MapNameHud. Leurs images étaient déjà dans `img/system` (installées par JOKO). Le pont pose les balises **en mémoire** (aucune fiche) : les
boss tombent du ciel (Emerge 9) avec leur aura (leur image qui pulse), le Chapitre 1 sort du sol (6), les autres en zoom (4) ; un ennemi
ordinaire tombe en éclats, un boss garde sa chute de boss ; un héros qui prend un état à restriction 1-3 (« Enragé »…) fait tanguer l'écran
(DizzyEffect — ⚠ ce n'est pas des étoiles au-dessus d'un ennemi, comme je l'avais dit d'abord) ; le nom du lieu s'affiche en entrant sur les
cartes d'Aurevel (`cartesNommees`, leur nom de l'éditeur : elles n'ont pas de « nom affiché »). **Tomber du ciel, vite** (v1.1, JOKO, 2026-12-02 : *« Chute rapide »*) : la chute de MOG (9) avançait d'un pixel par image (1 + distance ÷ 700,
arrondi en dessous) — Donovano dans l'arène restait 12 s au-dessus de l'écran, le combat attendait ; même courbe, `chuteDuCiel` 12 (≈ 1,8 s ; 700 = MOG).
**L'aura suit la taille du boss** (v1.2, 2026-12-02 ; JOKO, sur une capture : un grand dragon pâle) : MOG dessinait l'aura à la taille de
l'image, sans lire `<Scale Sprite:>` — chao (827, 0 %) et ordo (828, 3 %) étaient invisibles et leur aura pleine taille restait seule. Elle suit
la taille du boss (cachée sous 5 %) ; leurs fiches passent à **100 %**, leur vraie taille (JOKO : *« 60 % »*, puis *« taille réel finalement »*).
**chao moins brutal** (2026-12-03 ; JOKO : *« il est beaucoup trop fort »*, puis *« Moins souvent »*) : mesuré au niveau 70, 0 victoire sur 6 en 3 tours —
Éruption Cataclysmique et Assaut Fulgurant (80 % des PV de chacun) à presque chaque tour. Leur priorité dans son IA passe de 9 à **5**, aucun chiffre
ne change : 3 sur 4 au niveau 70 (long, ~20 tours : le simulateur ne fait pas vieillir les états), 4 sur 4 au niveau 89 en 7 tours.
**ordo réfléchit** (`LaSagesse.js` v1.0, 2026-12-03 ; JOKO : ordo *« est bien trop simple alors qu'il représente la sagesse et intelligence des
dragon tandis que l'autre la destruction et peur »*, puis *« encore plus intelligent autant qu'une ia »*) : `<IA: sage>` sur sa fiche (828), aucun
chiffre changé. Avant : 6 victoires sur 6 pour l'équipe au niveau 70, sans un héros tombé — il frappait au hasard (la Pluie d'Étoiles, ×1,6) et
L'Onde (×14) dormait. Maintenant, à chaque action, il essaie chacune de ses compétences sur chaque cible : les vrais dégâts de la formule (élément,
défense ; `evalDamageFormula`, rien ne se pose), achever (plus cher sur qui le menace : les dégâts qu'il lui a faits, les soins donnés), les gênes
sur qui ne les a pas, se protéger quand ses PV baissent (Dôme Cosmique, pas s'il l'est déjà), sa seconde action compte la première ; il hésite
entre les coups à moins de 8 % du meilleur (`hesitation`), « 👁 Il voit ta faiblesse · Aël » quand il achève. ⚠ L'IA de Yanfly (« Dynamic
Actions ») refait le choix d'un ennemi **au moment où il agit** (`getNextSubject` → `setAIPattern`) : un choix posé dans `makeActions` est
remplacé — il réfléchit donc aussi là. Mesure (6 combats, deux séries) : niveau 70, 4/6 puis 2/6 ; niveau 89, 3/6 puis 5/6. Réglage `sagesse`
(100 %, la part de ses actions qu'il réfléchit). Banc : `navigateur/la_sagesse.js` (11 contrôles, avec les contre-épreuves).
**À JOKO** : ConsecutiveBattles
(`consecutive_battles : 21, 92`, pour l'arène de la carte 1) et Footsteps (les traces sur les terrains 1 et 2 des tilesets — aucun n'est marqué).
**Vu à l'écran ensuite** (JOKO : *« Prends ton temps juste fait le bien »*) : MOG tenait l'apparition pour finie quand la taille de l'ennemi
était exacte, or **590 fiches sur 595 respirent** (`<Breathing>`, YEP) — elle ne finissait jamais, MOG gardait la main sur leur place et leur
taille tout le combat ; le pont la tient pour finie à la respiration près (6 %). L'annonce du temps en combat passe par le bandeau de ScenesDeBoss
(`MecaBoss.banniere`, à la suite des autres) : au-dessus du héros de tête, elle tombait sur « Sauvage · 0/60 ». La pluie en images
`img/pictures/pluie1.png` / `pluie2.png` (816 × 624, du 2026-07-05, utilisée nulle part) a été comparée à celle de MOG à la demande de JOKO : rien
n'est décidé. Banc : `navigateur/les_effets_de_mog.js` (12 contrôles : un vrai combat jusqu'à la victoire, l'apparition qui finit et sa
contre-épreuve, Kevératus, Ardélia deux tours) ; `le_combat_fluide`
passe toujours (38). ⚠ Un banc qui quitte un combat par `SceneManager.pop()` met la phase à une valeur que BattleManager ne traite pas
(sinon il ressort une 2e fois) et vide `$gameMessage` (le discours d'Ardélia bloquait le transfert d'après).

**Un seul HUD de carte** (`UnSeulHud.js` v1.0, même jour) : sous l'horloge de MOG, le temps, l'or et les âmes (variable 15, seulement s'il en
a) ; le HUD d'or de MOG (en bas à droite) est caché (`cacherOr`), pas retiré ; le HUD des trésors reste (il ne se montre qu'un moment). Banc :
`le_decor_vivant` ⑥. **Mesuré, à JOKO** : 180 plugins actifs sur 194 inscrits (14 éteints : les dons, FusionMana, ElementsVivants, LeSpirituel,
MecaniquesDeBossSuite…) ; un doublon sur la carte — en ramassant un objet, MOG_TreasureHud (en bas à droite) et MOG_TreasurePopup (au-dessus du
joueur) disent la même chose ; l'ancien écran des éléments de VisualMaxEX reste chargé derrière LeTableauDesElements.

**Le combat fluide et son rapport** (`CombatFluide.js` v1.0, `RapportDeCombat.js` v1.0, 2026-11-10 ; JOKO : *« Améliore le jeu la fluidité des
combats et un rapport des combats que le joueur va faire »*, et pour le rapport : *« Dans le jeu, après le combat »*). **Mesuré d'abord** (le vrai
combat avancé image par image, sans horloge : l'équipe contre Kevératus, trois tours) : une action dure 221 images (3,7 s) — 45 % l'animation,
31 % des pauses où rien ne bouge, 9 % les pas. **① Les temps morts** : en vue de côté le journal n'affiche pas ses lignes (SimpleMsgSideView),
mais chacune faisait attendre 16 images (Korrah : 107 images par action sans rien à l'écran) — une ligne invisible n'attend plus (`attenteMuette`
0), la pause du journal 16 → 8 (`attenteJournal`), le geste du héros 20 → 12 (`attenteGeste`) ; un « wait: n » écrit dans une séquence d'action
n'est pas touché. **② Les images chargées d'avance** (`precharger`) : MV charge l'image d'une animation quand elle part (un arrêt la première
fois, bien plus long en ligne) — maintenant quand la technique est choisie, au début du tour pour tout ce qui est prévu, au début du combat pour
ce que les ennemis savent faire (l'arme pour l'Attaque, les « animation n » des séquences). **③ Les animations** : 3 images par dessin en combat
au lieu de 4 (`cadence` ; la carte ne change pas). **④ L'avance rapide** : Maj tenue, ou un appui long (souris, doigt), les actions défilent ×3
(`avanceRapide`, `touches`, `doigt`) — jamais pendant la saisie, un message, un chant, les effets de l'avatar d'Ardélia, la victoire ; pas « ok »
(tenue, elle validerait le menu suivant). **⑤ L'option « Vitesse des combats »** (Normale ×1 par défaut, Vive ×1,25, Rapide ×1,5, Très rapide ×2).
Mesure : les mêmes actions, 156 → 112 images (2,6 s → 1,9 s), −28 % ; les pas ne changent pas. `CombatFluide._eteint = true` rend tout comme
avant. CombatFluide est le **dernier** plugin de la liste (il rejoue `Scene_Battle.update` : un plugin chargé après lui ne serait pas accéléré).
**Le rapport** : une étape de l'écran de victoire (YEP_VictoryAftermath, entre l'expérience et le butin) — tours, durée, ennemis vaincus ; pour
chaque héros au combat (seiryu compris) ses dégâts infligés (une barre : sa part de l'équipe), reçus, ses soins (les PV vraiment rendus), combien
de fois il est tombé, son meilleur coup ; le plus gros coup du combat (« ★ Record battu » : le record de la partie, dans `$gameSystem`), les
réactions élémentaires, les boucliers brisés, qui est tombé. Compté : le chiffre qui s'affiche (après le rang, la brisure, l'instinct) ; pas le
poison ni une mort d'état (l'Ogre a « mort 20 % » sur son attaque). Réglages `toursMin` (1 = toujours), `records` ; commande `RAPPORT off / on`.
Les lignes du Pacte, de la Colère, du livre, de la phrase et de seiryu s'écrivaient sur l'écran de victoire : elles s'effacent dès qu'il s'ouvre.
Banc : `navigateur/le_combat_fluide.js` (38 contrôles ; ⚠ `Graphics.frameCount` ne monte qu'au dessin : un banc sans dessin le monte lui-même,
sinon la jauge d'expérience de la victoire ne finit jamais).
**Les gros moments de lag** (`CombatFluide.js` v1.1, `LeMouchard.js` v1.0, 2026-12-05 ; JOKO : *« des gros moments de lag où ça fait une action et que
ça bouge pas pendant plusieurs secondes […] même en ligne »*, puis *« Le mouchard »* et *« Une animation n'attend que ses images »* ; le minuteur : *« Non
c'est bon »*). Pas reproduit ici (ni attente de la logique, ni pic de calcul au-delà de 250 ms, ni fuite de mémoire). **⑥ Une animation n'attend que ses
images** : YEP_X_CoreUpdatesOpt (« Desktop_Updates ») fait attendre chaque animation que **toutes** les images en mémoire soient prêtes
(`ImageManager.isReady`) — une seule image lente ailleurs (un décor, un visage, en ligne) figeait l'action ; maintenant ses deux images à elle (`sesImages`) ;
une image en erreur donne l'erreur de MV, comme avant. **Le mouchard** (avant CombatFluide dans la liste) note seul : l'**image figée** (une image qui met
plus de `seuil` 1 500 ms : où, l'action, ce que coûtait la dernière image — logique, dessin), **rien ne bouge** (en combat, pendant une action, `seuil` sans
animation, pas, chiffre, message ni tremblement — **et** au moins 90 images, l'équivalent à 60 images/s : à 10 images/s, une pause normale du journal dure
2 s, mesuré, ce n'en est pas un — et ce que le combat attendait : l'animation qui attend ses images et leur nom, la pause du journal, la séquence de Yanfly,
un événement de la troupe, une image qui charge), **le jeu rame** (deux secondes sous `ipsMin` 25 images/s, une fois par combat, avec ce que coûte une image
en moyenne). Où : `mouchard.txt` dans le dossier du jeu sur PC, et **Maj+F7** partout (en ligne aussi ; gardé dans le navigateur) — F7 seul reste
l'atelier de test. `Mouchard.gels()`, `vider()`, `ipsMin`, `_eteint`. Mesuré en le faisant, non choisi : le cache d'images (20 Mpx) recharge 56 images en
deux combats ; redessiner la fenêtre d'état à chaque image d'une jauge qui glisse (VisualOverhaul, VisualMaxEX2) fait la moitié du calcul d'un combat.
**Une chute n'est pas un gel** (`LeMouchard.js` v1.2, 2026-12-07) : « RIEN NE BOUGE 3.4 s · troupe 21 · tour 21 · Korrah · Valse des Positions · attend « effect » » dans son
`mouchard.txt`, c'était la chute de Kevératus (MV fait durer celle d'un boss autant d'images que son image est haute : 262, 4,4 s, moins le chiffre du coup) ;
l'effet d'un combattant (chute, clignotement, apparition) compte maintenant comme ce qui bouge. Banc : `navigateur/les_gels.js` (23 contrôles, son propre serveur ; à ~10 images/s, il attend aussi les images, pas seulement les secondes ; une chute de boss pas notée, et sans compter l'effet, notée).
**Une page « Moment » ne fige plus** (`CombatFluide.js` v1.2, 2026-12-05 ; JOKO, contre ordo à 47 % : *« C'est figé et d'ailleurs c'est un fait la même que
ta fais pour les autres sur ludwing »* — lu : le même piège que la troupe 831 d'Ardélia ; « sur ludwing » reste à préciser). Dans MV, une page de troupe en portée « Moment » se relance dès qu'elle finit, tant
que sa condition tient, et le combat attend tant qu'un événement de troupe tourne : la page 2 d'ordo (troupe 559, « à 50 % », **vide**) figeait le combat dès qu'il
passait sous la moitié de ses PV. Six pages sont en « Moment » : ordo (559) et le mage (22, à 90 %), vides ; le bandit du fort (9, chaque fin de tour), le fanatique et
le MIMIC (16, 18, l'interrupteur 6 et le chronomètre), le Noyé du Lac (23, l'interrupteur 20). Plutôt que de toucher ses pages, une page « Moment » se joue **au plus
une fois par étape du combat** (le tour, la phase, qui agit) : elle se rejoue toujours tant que sa condition tient (38 fois en un tour, mesuré), le combat avance
entre deux. Réglage `momentUneFois` ; `CombatFluide._eteint` rend le comportement de MV. Banc : `navigateur/la_page_moment.js` (6 contrôles : ordo à 48 % et le mage
à 80 % arrivent à la saisie, la règle coupée ordo reste figé, une page posée en mémoire se rejoue et le combat arrive au tour 2).

**Le mouchard dit qui** (`LeMouchard.js` v1.1, 2026-12-06 ; après F2, JOKO : *« Oui continue »* — le gel de son `mouchard.txt` du 5 au soir :
« IMAGE FIGÉE 1.5 s · troupe 559 ordo · tour 2 · ludwing · Attaque #1 · logique 1459 ms », sans dire quoi). **Pas reproduit** : la réflexion d'ordo
(`LaSagesse`) ne prend pas une milliseconde par image (5 tours, niveaux 70 et 89, chaque fonction chronométrée), ni sa page à 50 % (ordo parti de 53 %, passé
sous la moitié aux coups de ludwing : aucune image au-delà de 90 ms). Une image figée dit maintenant **qui a pris le temps** : « le temps : Game_Action.apply
1810 ms » — un chrono sur chaque grand morceau (chaque fonction de BattleManager, le coup, l'IA des ennemis, chaque commande d'événement, chaque calque et
fenêtre de la scène ; le temps de chacun sans ses morceaux, les trois plus gros, « hors des morceaux » pour le reste ; 0 à 0,1 ms par image) ; et **sur PC**,
pendant un combat, le profileur de V8 (`require('inspector')`, une mesure toutes les 2 ms, relancé à chaque saisie) : « le profileur : noter (LaSagesse.js:147)
1180 ms · mémoire (ramasse-miettes) 40 ms » — la fonction la plus profonde hors du moteur de MV et des fonctions du navigateur, écrite en suite de la ligne
(`    ↳` dans `mouchard.txt`). En ligne, pas de profileur. Réglage `profileur` (**éteint par défaut depuis le 2026-12-07, ne pas le rallumer** : dans NW.js, il **fermait le jeu** dès le début de chaque combat, sans message — JOKO : *« ça me sort »*, puis, éteint : *« C'est bon ça marche »*) ; `Mouchard.chronos()`, `Mouchard.lireProfil(profil, ms)`, `Mouchard._profileur`.
⚠ Le profileur de NW.js n'a pas pu être essayé ici (le banc passe par le protocole de Chromium, le même V8) : s'il n'existe pas sur son PC, la ligne n'a que les
chronos. Banc : `navigateur/qui_a_pris_le_temps.js` (20 contrôles : un gel planté dans le coup nommé par les deux, un gel ailleurs qui ne le nomme pas, sans
profileur, un profil lu — la fonction de plugin sous rpg_objects, le ramasse-miettes, un vieil échantillon ignoré —, le coût).

**Les favoris et « Refaire »** (`LesFavoris.js` v1.0, 2026-11-10 ; JOKO : *« Si je devais améliorer un truc ? »* — les menus de capacités : Korrah 92
lignes, Aël 93, ludwing 72, neuf à l'écran — puis, aux Favoris et à « Refaire » : *« Pourquoi pas »*). **★ Favoris** : dans une liste de techniques
(en combat ou au menu), Maj — ou un appui long — épingle la technique sous le curseur (une étoile sur son icône), la même touche l'enlève ; 8 par
héros (`favorisMax`), dans la sauvegarde (`actor._favoris`) ; « ★ Favoris » sous l'Attaque les ouvre (vide, la liste dit comment épingler) ; un
favori que le héros ne voit plus dans aucun menu (désappris, un autre Style) n'est pas montré et revient. **↻ Refaire** : « ↻ Nom » sous l'Attaque,
la dernière technique choisie (`lastBattleSkill` de MV ; jamais l'Attaque, la Garde, ᛟ Activer — `pasRefaire`) : OK la relance **par le vrai
chemin** (`onSkillOk` : une rune de zone redemande Garder / Piège), le curseur déjà sur la même cible si elle est debout ; grisée si on ne peut pas
la payer. Ce sont des branches qui n'existent que dans le menu (904, 905 ; 901-903 sont les arts) : aucune fiche ni liste n'est touchée. Piège :
pendant que les branches s'ajoutent aux ordres, nos deux lignes sortent de la liste puis y reviennent (LesStylesDeVesper retire toute branche
« vide pour ce Style », et LesTroisArts range ce qui vient d'être ajouté en comptant les lignes : une ligne retirée au milieu mettait « capacité »
devant les Voies chez Vesper — attrapé par `un_menu_par_art`).
Pas fait (proposé, à montrer d'abord) : replier les degrés d'une même technique. Banc : `navigateur/les_favoris.js` (20 contrôles ; ⚠ choisir une
technique charge une image — CombatFluide — : un banc qui n'avance que « si les images sont prêtes » se fige dans un `evaluate`).

**Une ligne par Voie et par élément** (`FamillesDeCapacites` v1.1, 2026-12-04 ; JOKO, sur les idées G1-K1 : *« Oui suis ton ordre »*, puis, sur
la mesure : *« Par Voie et par élément »*). Mesuré : les échelles de Paroles (les vrais « degrés ») ne gagnaient que 4 à 6 lignes par héros ;
ce qui allongeait les listes, ce sont les techniques d'une même Voie ou d'un même élément. En combat, les arts d'une même Voie
(« … art de l'Onde : »), les Paroles d'un même élément (« Parole du Feu : ») et les runes d'un même signe tiennent **une ligne** :
« Onde · Main Ouverte ◂ 1/4 ▸ » (`nomsCourts` : la Voie ou l'élément, puis le nom court — la fiche garde son nom, l'aide aussi), ← → (ou un clic
sur la marque) passe à la suivante, le choix est retenu par héros (`actor._choixGroupe`), sinon la dernière lancée, sinon la première
qu'il peut payer ; OK lance celle qu'on voit. Jamais groupés : ᛟ Activer, `<HorsFamille>`, les ★ Favoris et ↻ Refaire (904, 905 : LesFavoris pose
sa liste sans repasser par ici — les groupes ne valent que pour la liste qui les a faits, `_groupesDe`), et hors combat (l'Orbe montre tout).
Lignes : Vesper 28 → 25, ludwing 69 → 36, Aël 91 → 65, Korrah 91 → 61. Réglage `groupes` (non : comme avant) ; `Familles._sansGroupes`,
`Familles.groupeDe`, `Familles.nomDeLigne`. Banc : `navigateur/une_ligne_par_voie.js` (15 contrôles) ; `ce_qui_se_voit` compte une
capacité derrière ◂ ▸ comme atteignable.
**Les ordres à seiryu, rangés** (`FamillesDeCapacites` v1.2, 2026-12-04 ; JOKO, sur K1 : *« Ranger comme G1 »*, puis *« seiryu »*). La branche
des ordres (type 21) ouvrait 14 lignes : trois postures, et trois gestes que Korrah avait deux fois (l'ordre « Avatar — Étau » et le geste « Étau de
l'Armure », qu'elle lance aussi : c'est seiryu qui frappe). En combat, les trois postures tiennent **une ligne** « Posture · Assaut ◂ 2/3 ▸ » —
celle qu'il tient est grisée et cochée ✓, la ligne en montre une qui change quelque chose — et chaque ordre tient une ligne avec son geste, l'ordre
d'abord (Étau 1256 + 1251, Unisson 1257 + 1253, Rends-le 1258 + 1254 : « Rends-le » seul vide toute la jauge, LeFroidConfie) : **14 → 9 lignes**.
La commande s'appelle **« seiryu »** (`nomOrdres`, à l'écran : le type 21 garde « avatar » dans la base). Rien n'est retiré ni ne change de type ;
hors combat, tout s'affiche. Réglage `ordresRanges` ; `Familles._sansOrdres`, `Familles.postureActuelle`. Banc : `navigateur/les_ordres_de_seiryu.js`
(23 contrôles, avec les contre-épreuves). Passent : `une_ligne_par_voie`, `un_menu_par_art`, `ce_qui_se_voit`, `les_menus_de_combat`, `les_favoris`,
`les_capacites_de_korrah`. `seiryu_et_lhiver` rate « il s'efface » (le minutage, déjà avant).
**Réparés le 2026-12-05** (JOKO : *« Bah réparations »*) : `le_froid_confie` (« il engourdit à coup sûr », « Gelure dès 50 ») — la troupe 1
est devenue un Murmure de 420 PV, le coup chargé sans hasard le tuait et un mort refuse l'état ; le plugin marchait, le banc donne des PV
à l'ennemi d'essai (52/52 ; sa section 7, le vrai combat, a raté une fois sur trois essais : le minutage). **860 « Mur de Boucliers »**, sans type,
apprise par Aël au niveau 1 depuis « HIUBI » : JOKO a choisi *« Copie pour Aël »* — **1332 « Parole : Mur de Boucliers »** (type capacité,
`<Art: parole>`, 12 PM, la Posture de Fer 208) ; son apprentissage pointe sur 1332, la 860 reste aux ennemis (`lorbe_en_raccord` 13/13).

**Le menu des capacités et le tableau des éléments** (`OrbeDesCapacites.js` v1.1, `LeTableauDesElements.js` v1.0, 2026-11-11 ; JOKO : *« j'aimerais que
tu retravailles le menu de compétence hors combats et le tableau des éléments »*). **L'Orbe** (il reste l'Orbe : le héros, ses branches, ses nœuds) :
la liste écrit le **nom court** (« Premier art de l'épée : Fil du Vent » → « Fil du Vent » ; les noms entiers étaient écrasés), le **coût dans sa
monnaie** et sa couleur (PM, PT, PV — le vrai, affinité comprise ; la barre de défilement mangeait « PM »), l'étoile d'un favori ; le bandeau du bas
(184 px) : le nom entier, ses **étiquettes** (VOIE / PAROLE / RUNE, l'élément, la cible, la recharge, « en combat », « ◇ hors affinité », le coût),
la description **entière** sur trois lignes (elle finissait par « … » sur deux), les touches ; le titre dit la branche et « 8 / 18 apprises ».
**Tab** épingle la technique dans les favoris du combat (Maj reste la montée de niveau de l'Orbe ; `LesFavoris` prend « shift, tab »). Pour un
banc : `OrbeDesCapacites.nomCourt / couts / etiquettes`. **Le tableau** : l'ancien (VisualMaxEX, gardé — `TableauDesElements.ancienne`) listait les
noms avec un tiret en face et disait encore « recul PV — la forme projetée » ; le nouveau prend sa place (`Scene_MvxElements`, la commande
« Éléments » du menu), trois pages, ← → : **① Les trois arts** (le triangle dessiné, la phrase de la Genèse, source / art / mana / monnaie / temps,
ce que le triangle vaut dans le jeu — la médiane des fiches d'ennemis par courant : ▲ ×1,8, ▼ ×0,55-0,6 —, les affinités de l'équipe et la règle
hors affinité) ; **② Les réactions** (la grille 8 × 8, le curseur s'y promène, le bas dit l'effet avec les chiffres des réglages de FusionElements
et qui dans l'équipe peut la faire, seul ou à deux) ; **③ L'équipe** (par héros, ses techniques apprises qui blessent par élément, et les réactions
qu'il fait seul). Tout est **lu** dans le jeu (System.json, les fiches, les réglages) : rien n'est recopié. Banc :
`navigateur/le_menu_et_le_tableau.js` (30 contrôles). **Proposer d'abord** (JOKO, 2026-11-11 : *« Propose des idées et dit ton avis avant de faire
quoique se soit »*) : six idées proposées avec un avis, il a dit *« Oui »* — lu : les deux recommandées. **Ctrl range la liste de l'Orbe** (v1.2 : par
niveau → apprises seulement → par coût → par élément ; rien n'est retiré, le curseur reste sur sa technique, le pied dit le tri). **Ctrl ouvre les
réactions en combat** (`LeTableauDesElements` v1.1) : pendant la saisie (les ordres ou la liste), la page des réactions par-dessus le combat, fond
plein, le curseur sur l'élément qu'un ennemi porte et sur une case qui réagit, « Sur le terrain » dit qui porte quoi ; Ctrl ou Échap la referme et
la même liste reprend au même endroit. Ce n'est pas une autre scène (revenir dans Scene_Battle relancerait le début du combat) ; ⚠ MV rouvre la
fenêtre des ordres dès qu'aucune fenêtre de saisie n'est active (`changeInputWindow`) : tant qu'il est ouvert, `isAnyInputWindowActive` répond oui.
Pas faites : replier les degrés (à montrer d'abord), fusionner la page « équipe », marquer les techniques nouvelles. (⚠ une fenêtre à défilement ne dessine que ses lignes visibles : un banc qui lit ce qui
s'écrit appelle `drawItem` pour chaque ligne).

**Les menus** (`LesMenus.js` v1.0, 2026-11-12 ; JOKO : *« Continue dans les menus pour les améliorer ou refaire »*, puis, sur six idées proposées avec un
avis : *« Oui tout »*). **① En français** — les mots sont changés là où ils sont : `System.json` (HP / MP / TP → **PV / PM / PT**, « PV max », « PM max »),
les réglages de YEP_ItemCore (« Soin %1 », « + État », « − Bonus »…), YEP_EquipCore (« <Vide> »), YEP_SaveCore (« Temps de jeu : », Oui / Non),
TSR_EquipSlots (PV max, ATQ, DÉF, AGI, CHA…), ItemBook (Prix, Équipement, Type) ; dans le plugin, seulement ce qui est en dur : « remove / optimize /
cancel / change / equip » de l'écran d'équipement (les symboles ne bougent pas). **② Les Carnets** : Bestiaire, Encyclopédie, Musiques, Éléments et
Statistiques sous une ligne « Carnets » après les Quêtes (`carnets`, `nomCarnets`, `apresQuoi` ; vide : rien ne bouge) — une petite liste, chaque
commande rappelle le gestionnaire que le menu lui avait donné. **③ Le Statut** : la description entière (le corps se resserre de 20 à 13 jusqu'à ce
qu'elle tienne ; ManaVisuals la coupait à 20). **④ Le Bestiaire** (`bestiaireRange`) : les rencontrés d'abord, une ligne « ?????? × n », le bas dit
« 12 / 593 créatures rencontrées » ; les deux fenêtres d'EnemyBook sont privées : on les rejoint par la scène, une fois. **⑤ Les Options**
(`optionsRangees`) : Jeu, Combat, Affichage, Son (`LesMenus.groupeDe`, par le symbole puis le nom ; inconnue → Jeu), le curseur saute les titres.
**⑥ Le menu principal** (`menuRefait`) : dix commandes sans défiler, **les cinq combattants** (seiryu était sous la flèche) — visage, nom, classe,
niveau, états, PV / PM / PT en barres et en chiffres —, et sous les commandes une fenêtre : le lieu, le jour et l'heure (MOG_TimeSystem), « ✦ Âmes »
(c'était « ✦ 0 » sans un mot, PorteurDAmes) et l'or ; les fenêtres d'avant sont cachées, pas retirées. Banc : `navigateur/les_menus.js` (18 contrôles).

**Le système : états, objets, armes, armures** (`bancs/outils/le_systeme.js`, 2026-11-12 ; JOKO : *« Maintenant pour le système surtout état, objets,
arme et armure […] tu peux changer ce qui est déjà là pour l'améliorer […] mais toujours tu proposes, on réfléchit ensemble »*, puis, sur six idées :
*« Oui tout mais reste cohérent au lore aussi »*). **États** : une icône aux 15 qui agissent et n'en avaient pas (les Résistances — Eau à Positif prennent
l'icône que le jeu donne à leur élément, comme Résistance — Feu et les auras ◈ ; les 9 marqueurs des plugins, sans effet, restent invisibles exprès :
un héros n'affiche que deux icônes) ; sur les 50 états « sans fin », 48 sont voulus (passifs `<Custom Passive Condition>`, marqueurs, armes de ludwing
tenues par un plugin) — **Domaine Déployé (16)**, posé par une compétence de héros, restait sur lui après le combat : il finit avec le combat ; noms
distincts : Normal · Korrah / Vesper / ludwing (62-64, les jauges 12, 14, 13), Provocation · garde baissée (69, la DÉF à 0 ; 152 reste « Provocation »),
Euphorie · vitesse (186 ; 167 reste « Euphorie »). **Prix** : 112 armes et 9 armures à 0 reçoivent celui de la règle (puissance = ATQ + DÉF + ATQ M. + DÉF M. +
AGI + CHA + PV/10 + PM/5, × la médiane des prix posés : 35,7 G par point pour une arme, 34,5 pour une armure) — jamais les mains nues, jamais les pièces
de l'Âme, **jamais un prix déjà posé** (51 s'écartent de plus du double de la règle, surtout les Légendaires et Runiques : listés, à JOKO). **Descriptions**
(54 armes, 4 armures, la clé de l'auberge) : ce que la pièce FAIT, lu dans ses traits (« Hache : AGI −5. », « Épée : PM max +5 · ATQ M. +36 ») — aucun
lore inventé ; le « cored » (68) reste muet. **Le tableau des pièces sans source** (`docs/EQUIPEMENT_SANS_SOURCE.md`, une mesure) : 171 armes sur 226,
63 armures sur 69, 39 objets sur 104 ne sont ni en butin, ni en boutique, ni donnés par un événement — chacune avec son **rang** de la Bible (*« une relique
a un rang selon ses performances »*, D à S selon sa puissance parmi celles de son genre) ; rien n'est posé sur les cartes. Le fichier garde la forme de
RPG Maker (une entrée par ligne). **Proposé, pas fait** : l'identité par l'équipement (quels types d'armes pour qui) — la Bible ne le dit pas, à JOKO.
**`LesMenus` v1.1** : sur l'écran d'équipement, la description se replie sur les deux lignes de sa case (corps 18 → 13) — TSR_EquipSlots l'écrivait d'une traite : 182 descriptions sortaient du cadre, les 54 neuves et celles de JOKO (« Relique du Fond… », la forge, les armes d'ombre) ; `tous_les_menus` l'a attrapé, son texte n'est pas touché. Banc : `26_le_systeme.js` (14 contrôles, dont 6 contre-épreuves : une icône retirée, un état sans fin posé par un héros, un double, un prix à 0, une
description qui ment sur l'élément ou une statistique).

**Sur le PC de JOKO** : Node 24 et Playwright (dans `node_modules/`, ignoré) sont installés depuis
le 2026-10-17. Les bancs navigateur y tournent lentement (Chromium sans carte graphique) :
`les_outils_de_scene` y fait 7 échecs de minutage, et `seiryu_et_lhiver` son contrôle « à l'écran, il
s'efface » (opacité ~200/255 au moment de la mesure), les mêmes sur la version d'avant — pas des bugs.
Les bancs qui jugent en temps réel (`jouer`, `le_combat_tactique`…) échouent aussi si un autre banc
lourd tourne en même temps : les lancer seuls.
**Ils font chauffer son PC** (JOKO, 2026-10-23 : *« il chauffe trop, il crée des moments parfois »* — Chromium
dessine le jeu au processeur) : un banc navigateur à la fois, seulement ceux que le changement touche, bridé à
2 cœurs en priorité basse — `cmd /c start "" /b /wait /low /affinity 3 node bancs/navigateur/<banc>.js`
(Chromium hérite de la bride ; `les_verbes` y prend 17 s, comme sans) — et rien qui reste tourner après.
Bridé, `le_royaume_imperial` rate « le compteur descend sans qu'aucun tour passe » (35 à 48 images en 4 s au début du
combat : le compteur reste à 120 s), la même chose sur la version d'avant — pas un bug. `les_boss` rate deux contrôles de
Dono (« Dono et son Esprit sont dans la troupe 33 ») depuis que JOKO a mis l'Arbitre de l'Ordre d'Or (37) à sa place
dans la troupe 33 : le banc attend encore Dono — à JOKO de dire où vit le duo maintenant.

**Pièges de MV rencontrés ici :**

- `Math.max(eval(formule), 0)` — une formule négative fait **0 dégât**, jamais un soin ;
- une soustraction `a.atk * k - b.def * k` tombe à **0** contre la DÉF de fin de partie. Formule
  ratio : `Math.floor(a.atk * K * 200 / (200 + b.def))` ;
- une compétence dont le **type n'est ouvert par aucun trait** est apprise mais **invisible** dans
  tous les menus ;
- MV n'applique `numRepeats()` que dans son propre enchaînement : une action jouée à la main (celle
  de l'Avatar) doit boucler elle-même ;
- les métadonnées gardent l'espace après le `:` — `<Forme: objet>` donne `" objet"`, il faut
  `trim()` ;
- un état retiré pendant une action **ne peut pas être reposé** dans la même action
  (`_result.isStateRemoved`) : `addState` refuse en silence. MV vide le résultat avant chaque coup ;
  un code qui pose un état hors de ce chemin doit faire `clearResult()` d'abord ;
- un message d'état s'affiche **collé au nom** (`nom + message1`) : pas de `%1`, il faut écrire
  `" surchauffe !"`.
- YEP_BattleEngineCore **remet `repeats` à 1** au chargement : les coups d'une compétence à
  `<target action>` sont ses lignes `action effect`. Pour frapper deux fois, doubler la liste des
  cibles (`numRepeats`) ;
- chez YEP, les états « fin de tour » **s'usent dans `regenerateAll`** : un banc qui la neutralise
  fige aussi leurs tours ;
- `BattleManager.queueForceAction` **vide les résultats de tout le monde** : lancé pendant un coup,
  il efface l'« esquive » et les popups. Le lancer à `onAllActionsEnd`.
- `Game_Battler.forceAction` **efface les actions prévues** de celui qu'on force : une riposte ou une
  contre-attaque avant son tour lui mangeait son tour. Passer par `Interactions.forcer`, qui les rend ;
- l'**Attaque** est du type 1 : l'État de Flow (état 87, qui scelle 1, 2 et 3) la scelle — dans le
  Flow, Vesper frappe avec ses arts et ses Arts Sereins.
- un `$gameMessage.add` fait **dans le rappel d'un choix** n'apparaît jamais : MV vide le message
  juste après (`terminateMessage`). Passer par l'interpréteur (`setupChild`) ;
- **YEP_MessageCore jette les lignes au-delà de 4** dans un même message : découper en messages de
  4 lignes ;
- **MOG_TimeSystem ignore « Teinter l'écran »** (commande 223) tant que `$gameMap._timesys_tintscreen`
  est vrai — sur toute carte où l'heure colore l'écran. Couper d'abord (`_timesys_tintscreen = false`,
  `$gameSystem.tint_screen(false)`), rendre la main ensuite (`startTint($gameSystem.set_tint_phase(), n)`) ;
- un tableau créé **hors du jeu** (une autre page, une iframe parente) n'a pas `Array.prototype.clone`
  de MV : GALV_TimedMessagePopups plante sur `this._params.clone`. Passer par `W.JSON.parse` du jeu ;
- un état qui **immobilise** (restriction 4) et qui a « Retirer à l'immobilisation » (`removeByRestriction`,
  comme l'état 2 du jeu) **s'enlève à l'instant où il est posé** : la brisure ne doit avoir ni ça, ni
  « Retirer aux dégâts » ;
- une compétence créée **en mémoire** n'a pas `multipleElements` : YEP_ElementCore lit
  `<Multiple Elements>` au chargement de la base seulement ;
- `SeiryuLeFamilier` pose **`Game_Actor.prototype.canInput`**, qui rappelle le `canInput` de
  Game_BattlerBase **de son moment** : un plugin chargé après qui ne réécrit que Game_BattlerBase
  n'est jamais lu chez les héros (la réservation de DoubleX Unison ne l'était pas). Le poser aussi sur
  Game_Actor ;
- YEP_BattleEngineCore donne un **tour gratuit** (`_freeStateTurn`) à un état « fin d'action »
  posé sur le combattant **en train d'agir** : il dure un tour de plus que sur un autre. Pour un
  état qui doit faire perdre exactement un tour, prendre « fin de tour » et régler la durée selon
  que la cible a déjà joué (`BattleManager._performedBattlers`) ;
- YEP_BattleEngineCore rend les cibles **immortelles pendant toute l'action** (« immortal: targets, true »
  dans sa séquence par défaut) : un ennemi tué reste à 0 PV sans `isDead()` jusqu'à la fin du coup. Un
  code qui compte une mise à mort dans `executeDamage` doit lire « 0 PV et immortel » (PorteurDAmes et
  le Marqué de LeRegistre ne comptaient jamais l'âme d'une mise à mort — corrigé le 2026-10-22) ;
- **supprimer une carte dans l'éditeur supprime toutes ses cartes filles** : le 2026-10-29, l'ancienne Forêt Perdue
  (35) a emporté ses 11 filles (le Village Montagnard et ses 3 quêtes, la Forteresse…) — voulu, d'après JOKO ;
  une carte qu'on garde se déplace d'abord sous une autre ;
- MV transforme la sauvegarde en texte dans `saveGameWithoutRescue`, **après** `makeSaveContents` : ce qu'on retire
  du contenu pour ne pas le sauvegarder doit l'être autour de `saveGameWithoutRescue` ;
- un tableau d'objets du jeu rangé sur `$gameMap` (la liste `_viePNJ` de VieDuVillage) est sauvegardé **en copie** :
  au chargement, ce ne sont plus les événements de la carte. Le refaire à chaque carte chargée (`onMapLoaded`) ;
- `Game_Event` appelle `refresh` dès sa construction : un plugin qui lit la Note à ce moment-là (Habitants) ne sait pas
  encore ce qu'on va poser sur l'événement juste après — relancer sa lecture ;
- une heure de jeu (MOG_TimeSystem) dure **25 secondes** à 60 images par seconde : un banc qui pose l'heure pose
  aussi les minutes (`set_minute(0)`), sinon elle change pendant qu'il regarde ;
- sans carte graphique, Chromium tourne parfois ici à ~10 images par seconde : un banc attend que la chose arrive
  (`waitForFunction`), jamais un nombre fixe de secondes ;
- une bulle (« Afficher une bulle », attendre la fin) ne finit que quand **son sprite** l'a jouée : MV garde `_balloonId`
  jusque-là. Un banc qui fait tourner un interpréteur à la main, sans dessin, doit la finir lui-même
  (`_balloonId = 0; endBalloon()`), sinon la page « ne finit pas » ;
- un banc qui saisit les commandes lui-même doit passer par les fenêtres (`commandAttack`,
  `onSelectAction`, `onEnemyOk`) : tant qu'une fenêtre de commande reste active, Scene_Battle
  n'appelle plus `BattleManager.update` et le combat se fige sans erreur ;
- une fenêtre **cachée** (`hide()`) mais active répond encore aux touches et à la souris
  (`isOpenAndActive` regarde l'ouverture, pas la visibilité) : jamais deux fenêtres de saisie actives
  à la fois — après un choix glissé entre la liste et la cible, ne pas réactiver la liste.
- une fenêtre de saisie **ajoutée** à Scene_Battle doit se déclarer dans `isAnyInputWindowActive` : sinon, dès que
  la liste d'en dessous est désactivée, MV rouvre les ordres derrière elle (`changeInputWindow`) et OK valide les
  deux — le choix « Garder / Piège » de `LEcrit` ne lançait plus la rune (JOKO, 2026-11-13 ; `les_runes` ⑦) ;
- « Traitement du combat » (301) **dans un combat ne fait rien** : une phase 2 se fait par « Transformer
  l'ennemi » (336), dans le même combat ; et une page « ennemi à 0 % » ne se joue que s'il ne tombe pas
  (Immortel, état 3) — sinon le combat finit avant ;
- une page de troupe en portée **« Moment »** se relance dès qu'elle finit (depuis CombatFluide v1.2, une fois par étape du combat) : avec un texte, le combat ne
  commence jamais ;
- « Soigner l'ennemi » (334) **retire aussi tous ses états** (Immortel compris) : les reposer après.
- **Yanfly attrape les erreurs** d'un script d'événement, d'une condition « Script », du code d'une note (passifs, Lunatic) et de
  certaines formules (`Yanfly.Util.displayError`, ~70 endroits) : rien ne plante, la chose ne fait rien, seule la console (F8) le dit.
  Le mouchard (v1.3) les note comme « silencieuses » ;
- deux `var` du même nom dans une même fonction n'en font qu'une : une enveloppe posée plus bas (`var _exec = …executeCommand`) prend
  la place de celle d'au-dessus, qui s'appelle alors elle-même (LeMouchard v1.3, attrapé par son banc : « Maximum call stack ») ;
- dans NW.js (le test de RPG Maker), **`require('inspector')` et une session du profileur de V8 ferment le jeu**, sans message ni
  erreur : le jeu « sort » (LeMouchard v1.1, 2026-12-07). Le navigateur ne le montre pas (il n'a pas `require`).

---

## 8. Git

**Ce qui est pour le jeu va directement sur `main`, sans pull request.** JOKO, le 2026-10-14 :
*« pas de pr (pour ce qui est pour le jeu.) Met sur le main directement »*. Je travaille sur la
branche que la session désigne, puis je pousse aussi sur `main` en avance rapide
(`git push origin HEAD:main`) — jamais en force : si `main` a bougé, je récupère d'abord ses
commits. Pas de pull request sans demande explicite.

**Le jeu en ligne** (2026-11-03 ; JOKO : *« Met le jeu possible d'accéder par URL directement et qui se
met à jour grâce à github »*, puis *« Un 2e dépôt, juste le jeu »*). Project1 reste **privé** ; à chaque
push sur `main` qui touche le jeu (data, js, img, audio, fonts, icon, index.html),
`.github/workflows/jeu-en-ligne.yml` construit la version web (`tools/version_web.js`) et la publie,
en une seule version sans historique, dans le dépôt **public** `lussamakijosuee-spec/Project1-jeu`, que
GitHub Pages sert à https://lussamakijosuee-spec.github.io/Project1-jeu/. Il lui faut le secret
`JETON_JEU` (un jeton à JOKO qui peut écrire dans Project1-jeu ; sans lui : un avertissement, rien de
publié). Le jeu pèse plus de 4 Go, Pages en prend 1 : la version web ne garde que ce que le jeu cite
(~750 Mo — les ~5 500 sons d'internet jamais cités et `audio/_originaux_mp3` restent) ; un nom cité avec
d'autres majuscules que son fichier (« Inn » / INN.ogg) y est copié sous le nom cité (en ligne, la casse
compte) ; un nom qu'un plugin fabrique (« flame_0 » pour Flame_0.png, MOG_EventIndicators, carte 16) est
corrigé dans le navigateur par `js/casse_web.js` (`tools/casse_web.js` + la liste des fichiers, chargé en
premier, sur `src` et `XMLHttpRequest` : YEP_X_CoreUpdatesOpt remplace les chargeurs de MV) ; un son sans
.m4a (Safari, iPhone) y est converti par ffmpeg. Rien de privé n'y part (ni docs,
ni bancs, ni studio, ni CLAUDE.md). Le jeton et le secret sont à JOKO : je ne crée ni ne colle de jeton.
**Sans le jeton** (JOKO, 2026-11-05 : *« Oui, fais-le »*) : `PUBLIER_EN_LIGNE.bat` (`tools/publier_en_ligne.js`)
fait la même chose depuis son PC, par son accès git — la version web des fichiers du PC tels qu'ils sont
(RPG Maker ouvert : enregistrer d'abord), envoyée dans Project1-jeu (une version, sans historique ;
`dist/web.git` garde ce qui est en ligne, seule la différence repart : 321 octets quand seul `version.txt`
change), puis l'attente de GitHub Pages. L'auteur d'une version publiée est l'adresse noreply de GitHub
(`293176437+lussamakijosuee-spec@users.noreply.github.com`), jamais l'e-mail de JOKO : le dépôt est public.
En ligne depuis le 2026-11-05 (écran titre, nouvelle partie et combat essayés sur la vraie adresse). En ligne, les sauvegardes restent dans le navigateur de chaque
joueur. Banc : `la_version_web.js` ; et la chasse aux bugs se joue contre la version web
(`ETT_URL`, un serveur qui respecte la casse).

**🎬 L'atelier des séquences** (`/sequences`, `studio/sequences.js`, `studio/pages/sequences.html`, `studio/pages/sequences_mots.js`, 2026-12-15 ; JOKO, sur VERAS — un éditeur payant (15 $, plus 10 $ pour le « GBRO Battle Core » qu'il exige) fait pour un autre moteur de combat que `YEP_BattleEngineCore`, déconseillé — : *« Oui, propose »*, puis *« OUI »* aux six points). Ses séquences Yanfly en blocs : **106 compétences ou objets** en ont une (`<setup action>` 102, `<finish action>` 96, `<whole action>` 87, `<target action>` 17). **Lues comme Yanfly** (`processMELODYNotetags`, `convertSequenceLine` : les balises longues ou courtes, « commande: arguments » coupé au **dernier** « : » suivi d'une espace, les virgules) ; une note se découpe en morceaux (texte, blocs) qui, recollés, la redonnent à l'octet près — vérifié sur chaque note de Skills et Items. **La frise** : les cinq parties en colonnes (Préparation, Toute l'action, Sur chaque cible, Après, Fin), une partie pas écrite montre en gris celle que Yanfly joue par défaut (« ✎ L'écrire » la copie) ; chaque ligne est un bloc (une couleur et une icône par famille : animation, mouvement, caméra, écran, son, attente, le coup, système, condition, commentaire, inconnue), un clic change son texte, ⠿ la glisse (dans une autre partie aussi), ✕ l'ôte, ＋ en ajoute, « ↺ défaut » retire la partie ; la durée d'après les `wait` ; la palette (les commandes du moteur, des trois packs, d'ElementCore, de SkillCooldowns, du CTB), à glisser ou cliquer ; « Prendre toute sa séquence » d'une autre compétence ; la note telle qu'elle sera écrite. **Les signes**, relus à mesure : une animation, un état, un événement commun qui n'existe pas, un son absent d'`audio/` (ou aux majuscules différentes), un geste que MV ne connaît pas, une commande que personne ne lit, un `eval` ou un `IF` qui ne se compile pas, un `IF` sans `END`, Immortel posé que la Fin écrite ne retire pas, la caméra jamais remise, une ligne coupée au mauvais « : », et **le coup qui part deux fois** : comme `DataManager.setDefaultActions` (`isWholeAction` : l'animation vise l'écran, ou une zone), une compétence jouée « en entier » dont seule « Sur chaque cible » est écrite joue aussi la « Toute l'action » par défaut, qui frappe (et l'inverse). **Mesuré au 2026-12-15 — à JOKO** : 6 séquences avec un problème — « Assaut Fulgurant » (45) et « Paon Hémorragique » (56) frappaient deux fois chaque cible (vérifié dans le vrai combat par le banc : 4 coups pour 2 cibles, 2 avec une « Toute l'action » vide) — **corrigées le 2026-12-15** (JOKO : *« Oui, corrige-les »*) : une partie « Toute l'action » vide ajoutée au bout de leur note, rien d'autre (lots 2 et 3 de l'historique) ; « Exécution de Sentence » (999), « Pinces Doubles » (1055), « Coup de Toute une Vie » (1057) l'inverse ; « Brisement de Concept » (87) : son `eval: AudioManager.playSe({ name: "Darkness5", volume: … })` est coupé au « volume: » — le son ne joue pas ; 44 sorts d'ennemis (les annonces des instincts, « Il Renifle l'Air »…) posent leur effet deux fois, sans dégâts. Le reste n'est pas corrigé : à JOKO. **🎮 Essayer** : le vrai jeu dans la page, le héros qui l'apprend (sinon Vesper) contre la troupe 1, le brouillon lu par Yanfly (`processMELODYNotetags` sur la fiche, comme au chargement) ; seul le héros agit (les autres ne font rien, l'ordre ne garde que lui), tout le monde Immortel et soigné à chaque « ▶ », le nombre de coups dit ; rien n'est écrit. **💾 Enregistrer** : une fiche à la fois, seule sa séquence change (le reste de la note à l'octet près, une partie neuve ajoutée après les autres) ; refusé tant que RPG Maker est ouvert, si la note a changé depuis qu'on l'a ouverte, une ligne avec un retour à la ligne ou qui est une balise, une partie inconnue, du code qui ne se compile pas ; une copie avant (Sauvegardes du Studio\sequences), une ligne de Skills.json (ou Items.json) change, un lot que « ↶ Annuler » défait (ici ou dans le panneau, `panneau.annulateurs.sequence`). Le brouillon reste dans le navigateur (repris, oublié si la note a changé). `/sequences?genre=competence&id=45`. **Les mots en français sont à JOKO** (son exercice, 📘 Apprendre → « Lire une séquence d'action », la 9ᵉ leçon) : `sequences_mots.js` n'en a que trois (WAIT, SE, MOTION) ; « ✓ Vérifier » essaie les siennes (zoom, tint screen, shake screen, action effect, camera focus, reset camera). Banc : `navigateur/latelier_des_sequences.js` (45 contrôles, sur une copie : toutes les notes recollées et réécrites à l'identique, 45 remise comme avant sa correction et 87 trouvés, 45 et 56 du vrai jeu sans rien à dire, une compétence plantée et ses huit signes puis corrigée, écrire et sept refus, annuler à l'octet près, la page — les parties, une ligne changée, une commande glissée, le brouillon repris dans une page neuve, enregistrer refusé tant que l'eval ne se compile pas, enregistrer, annuler —, le vrai combat — 45 deux fois puis une —, le vrai projet intact ; ⚠ sans carte graphique le jeu dessine ~1 image par seconde : le banc coupe le dessin de l'essai, la logique avance seule).
