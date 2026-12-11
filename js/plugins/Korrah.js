//=============================================================================
// Korrah.js
//=============================================================================
/*:
 * @plugindesc v1.6 ■ Korrah, tout au même endroit : seiryu, son cinquième combattant (ordres, postures, lien ; il grandit avec elle, il pèse ses choix et anticipe, ce qu’il encaisse se voit), sa place derrière elle, le froid confié (Rends-le, Le Froid Rendu, Change), ses capacités, sa ligne et sa liste, le Monde Gelé ; sa tête (la jauge de concentration, elle tient, le coup d'avance, le bras de fer avec Vesper). Réunit SeiryuLeFamilier, AvatarDeKorrah, LeFroidConfie et LeMondeGele (éteints, gardés).
 * @author pour JOKO
 *
 * @param ════ SeiryuLeFamilier ════
 * @text ════ SeiryuLeFamilier ════
 * @default
 *
 * @param acteurPorteuse
 * @text La porteuse
 * @desc Korrah = 2. Sans elle au combat, seiryu n'entre pas.
 * @type actor
 * @default 2
 *
 * @param acteurFamilier
 * @text Le familier
 * @desc seiryu = 6, classe 5 « familié ».
 * @type actor
 * @default 6
 *
 * @param postureDefaut
 * @text Sa posture par défaut
 * @desc Ce qu'il fait quand Korrah ne lui a rien dit.
 * @type select
 * @option libre
 * @option agressif
 * @option garde
 * @default libre
 *
 * @param seuilSoin
 * @text Sous quel pourcentage de PV il soigne
 * @desc En posture LIBRE. 0,55 = il soigne un allié tombé sous 55 % de sa vie.
 * @default 0.55
 *
 * @param seuilUrgence
 * @text Le seuil d'urgence
 * @desc Même en posture AGRESSIVE, sous ce seuil il lâche son coup pour soigner.
 * @default 0.25
 *
 * @param tombeAvecElle
 * @text Il tombe avec elle ?
 * @desc Korrah à terre, seiryu s'éteint. Recommandé : sans ça, le groupe peut
 * être entièrement à terre sans que le combat se termine.
 * @type boolean
 * @default true
 *
 * @param === LE LIEN (v2) ===
 * @default
 *
 * @param palierDresse
 * @text Expérience pour passer « Dressé »
 * @type number
 * @default 60
 * @desc +1 par tour de combat où il agit, +1 par ordre suivi, +3 par victoire.
 * ≈ une dizaine de combats.
 *
 * @param palierLie
 * @text Expérience pour passer « Lié »
 * @type number
 * @default 200
 * @desc ≈ une trentaine de combats ensemble.
 *
 * @param obeissanceSauvage
 * @text Obéissance quand il est Sauvage (0 à 1)
 * @default 0.25
 * @desc Au début il est incontrôlable : un ordre sur quatre, pas plus.
 *
 * @param etatAile
 * @text État — « Sous l'aile » (protection ciblée)
 * @type state
 * @default 232
 *
 * @param toursAile
 * @text Tours de protection ciblée
 * @type number
 * @default 3
 *
 * @param === L'HIVER (v3) ===
 * @default
 *
 * @param toursAbsence
 * @text Tours pour se reformer
 * @type number
 * @min 0
 * @default 2
 * @desc Tombé sous un coup, seiryu disparaît pendant ce nombre de tours de
 * combat, puis revient tout seul. 0 = il revient à la fin du tour.
 *
 * @param pvRetour
 * @text PV à son retour (0 à 1)
 * @default 0.5
 * @desc 0,5 = il se reforme avec la moitié de sa vie.
 *
 * @param typesLies
 * @text Types que Korrah perd sans lui
 * @default 6, 21
 * @desc Numéros des types de compétence, séparés par des virgules.
 * 6 = hiver · 21 = avatar (ses ordres : sans lui, personne pour obéir).
 *
 * @param === IL GRANDIT (v1.5) ===
 * @default
 *
 * @param partKorrah
 * @text Sa part de Korrah (%)
 * @type number
 * @min 0
 * @max 200
 * @default 75
 * @desc Chaque statistique de seiryu vaut au moins ce % de celle de Korrah (sa base et son équipement). 0 = sa classe seule, comme avant.
 *
 * @param === IL PENSE (v1.6) ===
 * @default
 *
 * @param ilPense
 * @text Il pèse ses choix
 * @type boolean
 * @default true
 * @desc Chaque technique sur chaque cible, avec les vrais chiffres, et ce qui arrive ce tour (élan, ⚡ Charge, cible d'un Marqué). Non : la liste de la v1.5.
 *
 * @param focusOrdre
 * @text « Vise ça » : la cible gardée (×)
 * @default 1.5
 * @desc Après « Vise ça », cette cible compte ce multiple dans ses choix, jusqu'à ce qu'elle tombe ou que le combat finisse.
 *
 * @param ordreVise
 * @text L'ordre « Vise ça »
 * @type skill
 * @default 1255
 * @desc Son meilleur coup à une cible, sur celle de Korrah (plus toujours Poings Enchaînés).
 *
 * @param ordreSoigne
 * @text L'ordre « Soigne-le »
 * @type skill
 * @default 1264
 * @desc Le soin qui sert sur cet allié (ni trop, ni trop peu) ; le souffle long si trois sont blessés.
 *
 * @param encaisseDansLaLigne
 * @text Ce qu'il encaisse, dans la ligne de Korrah
 * @type boolean
 * @default true
 * @desc « 🛡 1 240 » : les dégâts qu'il a pris pour l'équipe ce combat (tous les coups qui l'ont touché).
 *
 * @param ════ AvatarDeKorrah ════
 * @text ════ AvatarDeKorrah ════
 * @default
 *
 * @param decalageX
 * @text Décalage horizontal
 * @desc Vers l'arrière de la porteuse. En vue de côté les héros regardent à
 * gauche : un nombre POSITIF le place derrière elle.
 * @default 78
 *
 * @param decalageY
 * @text Décalage vertical
 * @desc Négatif = plus haut. Il flotte, il ne marche pas.
 * @default -46
 *
 * @param echelle
 * @text Taille
 * @desc 1.0 = la taille de l'image. seiryu est dessiné en 192×192 par case.
 * @default 0.85
 *
 * @param flottement
 * @text Amplitude du flottement
 * @desc En pixels. 0 pour l'immobiliser.
 * @default 5
 *
 * @param vitesseFondu
 * @text Vitesse à laquelle il s'efface
 * @desc Opacité perdue (ou regagnée) par image, sur 255. 8 ≈ une demi-seconde.
 * @default 8
 *
 * @param ════ LeFroidConfie ════
 * @text ════ LeFroidConfie ════
 * @default
 *
 * @param typeHiver
 * @text Type de compétence de l'Hiver
 * @type number
 * @default 6
 *
 * @param === LA JAUGE ===
 * @default
 *
 * @param froidParPM
 * @text Froid confié par PM payé
 * @desc 1 = Glace — Givre (10 PM) confie 10, Glace — Hiver (62 PM) confie 62.
 * @default 1
 *
 * @param plafond
 * @text Plafond de la jauge
 * @type number
 * @default 100
 *
 * @param charge
 * @text Froid pris par chaque action de seiryu
 * @desc Il ne charge une action que s'il a au moins ça.
 * @type number
 * @default 25
 *
 * @param === CE QU'IL EN FAIT ===
 * @default
 *
 * @param bonusSoin
 * @text Soins chargés (multiplicateur)
 * @desc JOKO, 2026-10-19 : ×1,25 (au lieu de ×1,5).
 * @default 1.25
 *
 * @param bonusCoup
 * @text Coups chargés (multiplicateur)
 * @desc Ils deviennent aussi de glace et engourdissent à coup sûr.
 * @default 1.5
 *
 * @param gardes
 * @text Ses gardes
 * @desc Les compétences de garde de seiryu, séparées par des virgules.
 * Chargées : +toursGarde tours, et le froid mord qui frappe le protégé.
 * @default 1261, 1262, 1252, 471
 *
 * @param toursGarde
 * @text Tours de garde en plus
 * @type number
 * @default 1
 *
 * @param rendsLe
 * @text « Ce Que Le Froid Garde » (ce que seiryu rend)
 * @type skill
 * @default 1254
 *
 * @param ordreRendsLe
 * @text L'ordre « Avatar — Rends-le »
 * @desc Sur cet ordre, seiryu vide TOUTE la jauge.
 * @type skill
 * @default 1258
 *
 * @param diviseurRendsLe
 * @text Rends-le : dégâts × (1 + froid ÷ ce nombre)
 * @desc 50 = jusqu'à ×3 avec la jauge pleine.
 * @default 50
 *
 * @param seuilGelure
 * @text Rends-le : Gelure à coup sûr dès ce froid
 * @type number
 * @default 50
 *
 * @param === LE FROID QUI REVIENT ===
 * @default
 *
 * @param seuilSaisie
 * @text Froid perdu à partir duquel elle perd un tour
 * @desc En dessous, elle s'engourdit seulement.
 * @type number
 * @default 60
 *
 * @param === CHANGE ===
 * @default
 *
 * @param competenceChange
 * @text La compétence « Change »
 * @type skill
 * @default 438
 *
 * @param toursPlace
 * @text Tours où elle prend les coups à sa place
 * @type number
 * @default 3
 *
 * @param === SES CAPACITÉS (v1.1) ===
 * @default
 *
 * @param bonusEngourdi
 * @text <SurEngourdi> : dégâts en plus sur un engourdi (%)
 * @type number
 * @default 50
 *
 * @param toursAPlace
 * @text <APlace> : tours où elle prend sa place
 * @desc 2 = jusqu'à la fin du tour suivant (Change en donne toursPlace).
 * @type number
 * @default 2
 *
 * @param === CE QUI SE VOIT (v1.3) ===
 * @default
 *
 * @param ligneKorrah
 * @text Sa ligne au combat
 * @type boolean
 * @desc Au-dessus de la ligne de Vesper, à droite : le froid de seiryu en crans, Concentrée, sa posture.
 * @default true
 *
 * @param uneLigne
 * @text Une seule ligne (seiryu dedans)
 * @type boolean
 * @default true
 * @desc Les PV de seiryu s'écrivent dans la ligne de Korrah (quand sa rangée de statut est hors de l'écran) ; la ligne de seiryu, sur celle du livre d'Aël, se tait. Non : deux lignes, comme avant.
 *
 * @param signesKorrah
 * @text Les signes de sa liste
 * @type boolean
 * @desc Un signe au plus par ligne de sa liste (❄ +12, ✦ seiryu suit, ❄ ×1,5, Rends-le ×2,2) ; l'aide dit aussi le flux.
 * @default true
 *
 * @param engourdiSeVoit
 * @text L'engourdi au choix de la cible
 * @type boolean
 * @desc Quand Korrah vise un engourdi avec une technique qui en profite, l'aide dit « ❄ Engourdi · ×1,5 ».
 * @default true
 *
 * @param froidAnnonce
 * @text Le Froid Rendu annoncé
 * @type boolean
 * @desc Quand la jauge suffit au Froid Rendu, « ❄ Le Froid Rendu est prêt » flotte une fois au-dessus d'elle.
 * @default true
 *
 * @param === LES ÉTATS ===
 * @default
 *
 * @param etatJauge
 * @text ❄ Froid confié (sur seiryu)
 * @type state
 * @default 243
 *
 * @param etatSaisie
 * @text ❄ Saisie par le froid
 * @type state
 * @default 244
 *
 * @param etatPlace
 * @text 🔄 À sa place
 * @type state
 * @default 245
 *
 * @param etatMord
 * @text ❄ Le froid mord
 * @type state
 * @default 246
 *
 * @param etatEngourdi
 * @text ❄ Engourdissement
 * @type state
 * @default 211
 *
 * @param etatGelure
 * @text Gelure
 * @type state
 * @default 94
 *
 * @param elementGlace
 * @text Élément de glace
 * @type number
 * @default 13
 *
 * @param ════ LeMondeGele ════
 * @text ════ LeMondeGele ════
 * @default
 *
 * @param etat
 * @text L'état du Monde Gelé
 * @type state
 * @default 13
 *
 * @param fond
 * @text Le fond pendant le gel (battlebacks1, battlebacks2)
 * @desc Celui que l'événement commun du Monde Gelé demandait. Vide : le fond ne change pas.
 * @default Crystal, Crystal
 *
 * @param evenement
 * @text L'événement commun du Monde Gelé
 * @desc En combat, son « Changer le fond de combat » ne s'exécute plus (MV le montrait au combat SUIVANT, et le gardait sur la carte) : c'est ce plugin qui montre le fond, le temps du gel. 0 : rien n'est ignoré.
 * @type common_event
 * @default 6
 *
 * @param teinte
 * @text La teinte de l'événement, en combat
 * @desc MOG_TimeSystem ignorait « Teinter l'écran » en combat sur une carte à heure du jour : celle de l'événement ne jouait jamais. Oui : elle joue le temps du gel.
 * @type boolean
 * @default true
 *
 * @param eclat
 * @text Le dégel qui éclate (%)
 * @desc Au dégel, chaque ennemi éclate pour cette part des dégâts reçus pendant qu'il était figé. 0 : pas d'éclat.
 * @type number
 * @default 30
 *
 * @param toursBoss
 * @text Un boss : tours figé
 * @desc Un boss (rang S, <Boss>, <Meca…:>, <Phases:>) n'est figé que ce nombre de tours. 0 : comme les autres.
 * @type number
 * @default 2
 *
 * @param fondu
 * @text Fondu du décor (images)
 * @type number
 * @default 40
 *
 * @param sonGel
 * @text Son à l'ouverture
 * @default Ice1
 *
 * @param sonDegel
 * @text Son du dégel
 * @default Ice4
 *
 * @param ════ Sa tête (v1.4) ════
 * @text ════ Sa tête (v1.4) ════
 * @default
 *
 * @param concentration
 * @text Sa jauge de concentration vit en combat
 * @desc La variable 12 de JOKO (1 à 10) et ses états : 1 Méditation Profonde (25), 2-3 Maladresse (24), 4-5 Distraite (23), 6-8 Normal (62), 9-10 Éveil du Génie (22). Non : comme avant (la jauge dort, la tête en l'air rate 15 %).
 * @type boolean
 * @default true
 *
 * @param concVariable
 * @text La variable de la jauge
 * @type variable
 * @default 12
 *
 * @param concDepart
 * @text Au début de chaque combat
 * @desc La jauge part de là. -1 : elle garde celle d'avant.
 * @default 5
 *
 * @param concEtats
 * @text Ses états, du plus bas au plus haut
 * @desc Posés sur elle en combat ; chacun décide par sa propre condition (sa note). Normal (62) est déjà à elle.
 * @default 25, 24, 23, 22
 *
 * @param concPense
 * @text Penser juste : +
 * @type number
 * @default 1
 *
 * @param concFocalise
 * @text Focalisation : +
 * @type number
 * @default 3
 *
 * @param concGeste
 * @text Le geste juste : +
 * @type number
 * @default 1
 *
 * @param concRate
 * @text Un coup raté : −
 * @type number
 * @default 1
 *
 * @param concCoup
 * @text Un gros coup encaissé : −
 * @type number
 * @default 2
 *
 * @param concCoupSeuil
 * @text Un gros coup, c'est (% de ses PV max)
 * @type number
 * @default 15
 *
 * @param concVers
 * @text En fin de tour, elle revient vers
 * @desc D'un cran par tour (concRetour) : la tête en l'air revient d'elle-même.
 * @type number
 * @default 5
 *
 * @param concRetour
 * @text De combien par tour
 * @type number
 * @default 1
 *
 * @param objetTombe
 * @text Maladresse : un objet tombe (%)
 * @desc Son état 24 le voulait (sa note ne pouvait pas le faire : « action » n'y existe pas). L'objet tombe et ne fait rien.
 * @type number
 * @default 50
 *
 * @param ondeDeChoc
 * @text Maladresse : un coup raté fait trembler la terre (% de son ATQ)
 * @desc Son état 24 le voulait (sa note ne le voyait jamais : elle ne tourne que sur un coup qui touche). Sur tous les ennemis. 0 : rien.
 * @type number
 * @default 10
 *
 * @param tient
 * @text Elle tient
 * @desc Un coup qui devrait la mettre à terre la laisse à 1 PV, une fois par combat ; une gêne de l'esprit ne la tient qu'un tour.
 * @type boolean
 * @default true
 *
 * @param etatsMentaux
 * @text Les gênes de l'esprit (un tour sur elle)
 * @default 7, 8, 9, 19, 60, 76, 135, 138, 139, 148, 279
 *
 * @param toursMentaux
 * @text Combien de tours
 * @type number
 * @default 1
 *
 * @param prevoir
 * @text Le coup d'avance
 * @desc « 🧠 Prévoir » dans ses ordres : un plan pour le tour qui vient, qui part tout seul quand ce qu'elle a prévu arrive. Ne prend pas son tour.
 * @type boolean
 * @default true
 *
 * @param nomPrevoir
 * @text Le nom de l'ordre
 * @default 🧠 Prévoir
 *
 * @param prevoirSeuil
 * @text Il faut une concentration d'au moins
 * @type number
 * @default 6
 *
 * @param prevoirCout
 * @text Ce qu'un plan coûte (concentration)
 * @type number
 * @default 2
 *
 * @param prevoirForce
 * @text « Elle le brise » : son coup ×
 * @default 1.5
 *
 * @param prevoirSoin
 * @text « Elle le relève » : PV rendus (% de ses PV max)
 * @type number
 * @default 25
 *
 * @param prevoirSeuilSoin
 * @text « Elle le relève » : sous (% de PV)
 * @type number
 * @default 30
 *
 * @param brasDeFer
 * @text Le bras de fer (le duo)
 * @desc La compétence du duo Korrah + Vesper contre un élan. 0 : pas de bras de fer.
 * @type skill
 * @default 1334
 *
 * @param brasDeFerDefi
 * @text Le défi (l'interaction)
 * @desc Korrah défie Vesper : debout, coude contre coude ; le sol craque, les deux s'échauffent. Ses répliques se mettent dans LesInteractions.
 * @type skill
 * @default 1335
 *
 * @param brasDeFerPartenaire
 * @text Avec qui
 * @type actor
 * @default 1
 *
 * @param brasDeFerChanceMin
 * @text Contre un boss : chance au moins (%)
 * @type number
 * @default 20
 *
 * @param brasDeFerChanceMax
 * @text Contre un boss : chance au plus (%)
 * @type number
 * @default 90
 *
 * @param defiTours
 * @text Le défi : tours échauffées (ATQ +25 %)
 * @type number
 * @default 3
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  KORRAH — tout ce qui est à elle, au même endroit
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, le 2026-12-06 : « il y a beaucoup de plugins uniquement pour eux deux […]
 *  c'est plus simple de tout mettre sur un seul plugin et de tout relier », puis
 *  « F1 Un plugin par héros ». Ce fichier réunit, dans leur ordre :
 *    · SeiryuLeFamilier — seiryu entre au combat comme CINQUIÈME COMBATTANT : ses propres …
 *    · AvatarDeKorrah — La PLACE de seiryu au combat : derrière Korrah, un peu plus haut…
 *    · LeFroidConfie — Korrah joue deux corps : l'Hiver qu'elle lance, elle le CONFIE à…
 *    · LeMondeGele — Le Monde Gelé de Korrah : le décor gèle puis repart au dégel, la…
 *  Le code de chacun est gardé tel quel, section par section ; seuls les réglages
 *  sont lus sous le nom « Korrah ». Les anciens fichiers restent sur le disque,
 *  éteints dans le gestionnaire.
 *
 *  Une chose change à l'écran (réglage « uneLigne », oui par défaut) : UNE ligne.
 *  Les PV de seiryu (« seiryu 840 PV · ❄ 60 », en rouge sous le quart) entrent
 *  dans la ligne de Korrah quand sa rangée de statut est hors de l'écran ; la
 *  ligne de seiryu, à droite du livre d'Aël, se tait (son froid et son retour y
 *  étaient déjà). Rien ne change au combat.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  SeiryuLeFamilier
 * ═══════════════════════════════════════════════════════════════════════════
 * ───────────────────────────────────────────────────────────────────────────
 * DEUX PERSONNES QUI ATTAQUENT
 * ───────────────────────────────────────────────────────────────────────────
 *
 * JOKO : « Korrah, elle a deux personnes qui attaquent. L'esprit qui fait pas
 * beaucoup de dégâts, mais qui est utile pour la protection et pour les soins,
 * pour protéger ses alliés ou elle-même. »
 *
 * Avant ce greffon, l'Avatar n'était pas quelqu'un : c'était une action de
 * plus, jouée depuis Korrah, avec une image posée derrière elle. Il n'avait ni
 * PV, ni tour, ni existence. On ne pouvait pas le viser, et il ne pouvait pas
 * tomber.
 *
 * Maintenant seiryu entre pour de bon :
 *
 *   · il a ses propres statistiques — celles de la classe 5 « familié », que
 *     JOKO avait déjà écrites : 70 % des PV de Korrah, 54 % de sa défense, et
 *     exactement sa vitesse. Fragile, et rapide ;
 *   · il a son propre tour dans l'ordre ;
 *   · on peut le viser, et il peut tomber ;
 *   · il n'est JAMAIS piloté à la main : il décide seul, selon sa posture.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * LES TROIS ORDRES
 * ───────────────────────────────────────────────────────────────────────────
 *
 * Korrah les lance depuis sa branche « avatar ». Ils ne coûtent rien.
 *
 *   « Laisse-le faire »  <AvatarPosture: libre>     il juge tout seul
 *   « Assaut »           <AvatarPosture: agressif>  il frappe, sauf urgence
 *   « Devant moi »       <AvatarPosture: garde>     il ne frappe plus du tout
 *
 * ───────────────────────────────────────────────────────────────────────────
 * v2 — LES ORDRES QUI MARCHENT, ET LE LIEN QUI GRANDIT
 * ───────────────────────────────────────────────────────────────────────────
 *
 * JOKO : « les ordres que je donne à Avatar, eh ben, il n'y a pas d'ordre.
 * Si je veux donner un ordre pour qu'il protège quelqu'un, il va protéger
 * personne. […] Au début, il est incontrôlable, voire complètement stupide.
 * Et plus le niveau augmente, plus il va évoluer avec nous […] se souvenir de
 * comment jouer, comment bien jouer, comment s'adapter, comme une IA
 * assistante. »
 *
 * LES ORDRES — Korrah dépense son tour, seiryu agit AUSSITÔT :
 *
 *   <AvatarOrdre: X>   seiryu lance la compétence X sur la cible de Korrah
 *                      (« Vise ça », « Étau », « Unisson », « Rends-le »,
 *                      « Soigne-le »).
 *   <Avatar>           une technique de l'Avatar lancée PAR KORRAH n'est plus
 *                      frappée par elle : c'est un ordre, et c'est seiryu qui
 *                      frappe (« Saisie », « Étau », « Déferlante »…).
 *   <AvatarProtege>    « Protège-le » : seiryu prend pour lui tous les coups
 *                      ciblés sur CET allié, pendant `toursAile` tours.
 *   <AvatarPosture: …> les trois postures, inchangées.
 *
 * LE LIEN — trois paliers, portés par l'expérience de combat ENSEMBLE (pas
 * par le niveau : les héros commencent au niveau 89, il n'y aurait pas de
 * « début ») :
 *
 *   ① SAUVAGE   il obéit une fois sur quatre, et fait n'importe quoi seul :
 *               une technique au hasard, une cible au hasard.
 *   ② DRESSÉ    contrôle total : chaque ordre est suivi, tout de suite. Seul,
 *               il suit sa posture, simplement.
 *   ③ LIÉ       il pense. Seul, il joue avec ce qu'il a RETENU ; et il peut
 *               désobéir pour de bonnes raisons (« pas maintenant — Aël tombe »).
 *
 * CE QU'IL RETIENT (sauvegardé avec la partie, d'un combat à l'autre) :
 *   · quel type d'ennemi a fait le plus mal au groupe  → il le vise d'abord ;
 *   · quelle de ses techniques frappe le mieux chaque type d'ennemi → il la
 *     choisit ;
 *   · quel allié Korrah lui demande le plus souvent de protéger ou de soigner
 *     → à blessure égale, c'est lui qu'il soigne en premier.
 *
 * Ce n'est pas un réseau de neurones : ce sont trois mémoires, et des règles
 * qui s'en servent. Mais elles se remplissent en jouant, et elles changent
 * vraiment ce qu'il fait.
 *
 * Commandes :  SEIRYU experience <n>  ·  SEIRYU palier <1|2|3>  ·  SEIRYU oublier
 *
 * ───────────────────────────────────────────────────────────────────────────
 * v3 — L'HIVER PASSE PAR LUI
 * ───────────────────────────────────────────────────────────────────────────
 *
 * JOKO, le 2026-10-14 : « Seiryu doit être plus utile et un soutien réel avec
 * qui hiver est vraiment lié. Seiryu, quand il meurt d'une attaque, il prend
 * 2 tours pour réapparaître ; pendant sa disparition Korrah ne peut plus
 * utiliser ses capacités hiver. »
 *
 *   · TOMBÉ SOUS UN COUP — il se dissipe (son image s'efface) et se reforme
 *     à la fin du 2e tour qui suit, avec `pvRetour` de sa vie. Avant la v3 il
 *     revenait dès l'action suivante : il était presque immortel.
 *   · RIEN NE LE RAMÈNE PLUS TÔT — ni objet, ni sort de résurrection.
 *   · PENDANT SON ABSENCE — les compétences de Korrah des types `typesLies`
 *     (hiver, et ses ordres d'Avatar) sont grisées : MV les refuse.
 *   · S'IL S'ÉTEINT AVEC ELLE — rien ne change : il revient quand elle se
 *     relève. Et si son absence finit pendant qu'elle est à terre, il attend
 *     qu'elle se relève.
 *
 * Un tour, c'est un tour de combat (tout le monde a joué). Tombé au tour 3,
 * il manque les tours 4 et 5 et revient pour le tour 6.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * CE QU'IL SAIT FAIRE
 * ───────────────────────────────────────────────────────────────────────────
 *
 * Son répertoire est celui de la classe 5, qui s'ouvre à ses niveaux 25, 50
 * et 85 — les paliers qu'AvatarSpirituel avait fixés. Comme son niveau suit
 * celui de Korrah, il grandit avec elle.
 *
 * v1.5 (2026-12-10 ; JOKO, à « il est inutile honnêtement ? » et aux pistes
 * S1-S3 : « Oui a tout même la classe », puis « Les deux ») :
 *   · SA CLASSE — le 2026-11-27 (« IUUH »), JOKO lui a donné cinq Paroles
 *     (Guérir, Souffle du Nord, Vague Grand, Flux de Mana, Bénédiction
 *     Stellaire) à la place de ses techniques d'Avatar : depuis, chaque ordre
 *     de Korrah répondait « Ne sait pas encore » et son IA ne trouvait rien
 *     (MV jouait pour lui). Les deux : ses Paroles au niveau 1, ses techniques
 *     d'Avatar rendues (1, 25, 50, 85). Une partie déjà commencée les apprend
 *     en entrant au combat. Son IA se sert des Paroles : Guérir après Ce Que
 *     Le Dragon Rend, Vague Grand et Souffle du Nord en tête de ses coups
 *     (la zone d'abord contre trois ennemis ou plus), la Bénédiction Stellaire
 *     si personne ne la porte, le Flux de Mana à qui a moins de la moitié de
 *     ses PM — sauf en « Assaut ».
 *   · IL GRANDIT AVEC ELLE — chaque statistique vaut au moins `partKorrah`
 *     (75 %) de celle de Korrah (base + équipement) : un plancher, sa classe
 *     n'est pas touchée. Au niveau 1, 571 PV → 5 520.
 *   · SA GARDE SE VOIT — « 🛡 1 240 » dans la ligne de Korrah : les dégâts
 *     qu'il a pris ce combat (`encaisseDansLaLigne`).
 *
 * v1.6 — IL PENSE (JOKO, 2026-12-10 : « Même les ordres donnés. Il faut
 * mettre beaucoup plus stratégique et intelligence » ; « I1, I2, I3 ») :
 *   · IL PÈSE — dès « Dressé », chaque technique qu'il peut payer sur chaque
 *     cible, en vrais chiffres : le soin qui sert (pas le surplus ; l'urgent
 *     ×3, Korrah ×1,4 : elle tombe, il tombe), les dégâts de la formule
 *     (élément, défense), achever, l'ennemi qui fait le plus mal (sa mémoire),
 *     garder de quoi payer un soin d'urgence. « Assaut » : ses coups seuls ;
 *     « Devant moi » : jamais un coup.
 *   · IL ANTICIPE — l'élan d'un ennemi, la ⚡ Charge d'un boss, la cible qu'un
 *     Marqué montre : il soigne avant le coup qui ferait tomber, met la garde
 *     de groupe, se met devant ; il vise une faiblesse qui briserait un
 *     bouclier, ou casse un élan.
 *   · LES ORDRES — « Vise ça » : son meilleur coup à une cible sur celle de
 *     Korrah, et il la garde (×1,5) jusqu'à ce qu'elle tombe ; « Soigne-le » :
 *     le moins cher qui rend ce qui manque, sinon le plus fort, le souffle long
 *     si trois sont blessés. Étau, Unisson, Rends-le : exacts.
 *   `Seiryu.noter(posture)`, `Seiryu.menaces()`, `Seiryu.penser()`,
 *   `Seiryu.meilleurSur(e)`, `Seiryu.soinPour(h)`, `Seiryu.focus()`,
 *   `Seiryu._sansPenser = true` rend la liste de la v1.5.
 *
 * Mesuré : ses coups les plus forts font ~110 dégâts là où les héros en font
 * 2 000 à 3 200. Il ne tuera rien. Ce n'est pas un défaut — c'est ce que JOKO
 * a demandé. Sa valeur est ailleurs : il soigne, il couvre, et il encaisse à
 * la place de qui faiblit. Ses soins comptent la vie de qui les reçoit (v3) :
 * ils pèsent autant au niveau 89 qu'au niveau 10.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * TROIS PIÈGES DE MV RENCONTRÉS ICI
 * ───────────────────────────────────────────────────────────────────────────
 *
 * 1. `maxBattleMembers()` vaut 4. Un cinquième combattant n'entre pas sans
 *    qu'on l'élargisse — et seulement tant que seiryu est là, pour ne pas
 *    changer le groupe du joueur.
 *
 * 2. Un acteur ajouté à `$gameParty` reste dans le MENU. seiryu n'y a rien à
 *    faire : on l'ajoute à l'ouverture du combat et on le retire à sa
 *    fermeture, y compris si le combat tourne mal.
 *
 * 3. Si seiryu survit alors que tout le groupe est à terre, MV ne déclare pas
 *    la défaite : `$gameParty.isAllDead()` le compte comme un vivant. Il
 *    s'éteint donc avec sa porteuse — ce qui est aussi ce que dit le lore.
 
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  AvatarDeKorrah
 * ═══════════════════════════════════════════════════════════════════════════
 * ───────────────────────────────────────────────────────────────────────────
 * CE QUE FAIT CE GREFFON, ET CE QU'IL NE FAIT PAS
 * ───────────────────────────────────────────────────────────────────────────
 *
 * Depuis la v2.0, seiryu n'est plus une image : c'est un CINQUIÈME COMBATTANT,
 * monté par `SeiryuLeFamilier.js`. MV lui donne donc son propre `Sprite_Actor`
 * tout seul, à la file avec les autres.
 *
 * Or un Stand ne se met pas dans la file. Ce greffon ne fait plus qu'une
 * chose : le sortir du rang et le poser DERRIÈRE sa porteuse, un peu plus
 * haut, avec un flottement lent. Aucune règle de combat ne passe par ici.
 *
 * v2.1 — un Stand ne reste pas couché par terre : tombé, il s'EFFACE ; quand
 * SeiryuLeFamilier le reforme, il réapparaît en fondu.
 *
 * ───────────────────────────────────────────────────────────────────────────
 * DEUX PIÈGES DE MV RENCONTRÉS ICI
 * ───────────────────────────────────────────────────────────────────────────
 *
 * 1. `Sprite_Actor.setActorHome(index)` range chaque combattant sur une
 *    diagonale calculée à partir de sa place dans le groupe. Le forcer une
 *    fois ne suffit pas : `updateMove()` ramène le sprite vers son « home »
 *    à chaque image. On recalcule donc le home à chaque image, sur la
 *    position réelle de Korrah — comme ça il la suit même quand elle
 *    s'avance pour frapper.
 *
 * 2. En vue de côté, l'équipe est DÉJÀ collée au bord droit. Un décalage
 *    « derrière elle » pousse le corps hors de l'écran — mesuré : seiryu
 *    sortait de 48 px. On borne sur la largeur réelle de son image plutôt
 *    que de régler un nombre à la main.
 
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  LeFroidConfie
 * ═══════════════════════════════════════════════════════════════════════════
 * ───────────────────────────────────────────────────────────────────────────
 * DEUX CORPS, UN SEUL FROID
 * ───────────────────────────────────────────────────────────────────────────
 *
 * JOKO, le 2026-10-19 : « Piste 1, le froid confié : Korrah joue deux corps
 * avec seiryu, ses sorts d'Hiver chargent seiryu, et « change » devient
 * l'échange de place. » Puis : « Oui, écris tout comme listé ».
 *
 * Et ce qu'il avait dit de seiryu (SeiryuLeFamilier) : « l'esprit qui fait pas
 * beaucoup de dégâts, mais qui est utile pour la protection et pour les
 * soins ». Le froid le rend meilleur à ça — pas plus meurtrier.
 *
 * LA JAUGE — sur seiryu, de 0 à `plafond`, affichée par l'état ❄ Froid confié
 * et son compteur. Chaque compétence d'Hiver de Korrah (type `typeHiver`) lui
 * confie autant de froid que de PM payés. Chaque combat repart de zéro.
 *
 * CE QU'IL EN FAIT — il décide toujours seul (SeiryuLeFamilier). Chacune de
 * ses actions, ordres compris, prend `charge` de froid s'il en a assez :
 *   · un soin          → × bonusSoin ;
 *   · une garde        → +toursGarde tours, et ❄ Le froid mord : qui frappe
 *                        le protégé s'engourdit ;
 *   · un coup          → de glace, × bonusCoup, et ❄ Engourdissement à coup sûr ;
 *   · sur l'ordre « Rends-le », « Ce Que Le Froid Garde » vide TOUTE la jauge :
 *     dégâts × (1 + froid ÷ diviseurRendsLe), Gelure à coup sûr dès
 *     seuilGelure, Engourdissement sur tous avec la jauge pleine.
 *
 * LE FROID QUI REVIENT — seiryu tombe sous un coup avec du froid : il revient
 * sur Korrah. ❄ Engourdissement ; et dès `seuilSaisie`, ❄ Saisie par le
 * froid : elle perd UN tour (le tour en cours si elle n'a pas encore joué,
 * sinon le suivant). Éteint AVEC elle, le froid se perd, rien ne revient.
 *
 * LE FROID RENDU — une compétence avec <FroidConfie: N> demande N de froid
 * (Le Froid Rendu, 800 : la jauge pleine) et le prend en la lançant.
 *
 * CHANGE — visée sur un allié (seiryu compris), Korrah :
 *   1. prend sa place dans le groupe — à l'écran, elles échangent leur
 *      position (avec seiryu, rien ne bouge : il flotte derrière elle). L'ordre
 *      du groupe est rendu à la fin du combat ;
 *   2. lui reprend ce que les ENNEMIS lui ont posé (états et baisses) —
 *      « et ce qui allait avec » ; pas ce que ses alliés ou lui-même ont posé ;
 *   3. pendant `toursPlace` tours, tout coup ennemi qui le vise la frappe, elle.
 *
 * SES CAPACITÉS (v1.1) — JOKO, le 2026-10-20 : « Oui, écris les 10 capacités de
 * Korrah comme listé : seiryu suit le coup, +50 % sur l'engourdi, seiryu en
 * profite aussi, Ralentir confie son froid, Elle Prend Ta Place prend sa place. »
 * Cinq balises, sur les capacités de Korrah :
 *   <SeiryuSuit>   quand son action est finie, si seiryu est là avec au moins
 *                  `charge` de froid, il frappe la même cible : son coup chargé
 *                  (glace, × bonusCoup, engourdit), qui prend `charge` de froid.
 *                  Ça ne lui coûte pas son tour.
 *   <SurEngourdi>  + bonusEngourdi % de dégâts sur un ennemi ❄ engourdi.
 *   <ADeux>        ce qu'elle se donne à elle-même, seiryu l'a aussi.
 *   <ConfieFroid>  confie son coût en PM en froid à seiryu, comme l'Hiver.
 *   <APlace>       sur un allié : elle prend sa place `toursAPlace` tours — les
 *                  coups ennemis ciblés sur lui la frappent (🔄 À sa place),
 *                  sans échanger de rang ni reprendre ses états (ça, c'est Change).
 *   <ReprendFroid> (v1.2, JOKO 2026-10-20 : « elle reprend du froid pour
 *                  engourdir ») si seiryu a au moins `charge` de froid, elle le
 *                  lui reprend (une fois par action) : ce que le coup touche
 *                  s'engourdit à coup sûr. Pas de dégâts en plus.
 *
 * CE QUI SE VOIT (v1.3) — JOKO, le 2026-12-06 : « le truc que t'as fait pour
 * Vesper, fais-le pour Cora », puis, sur les pistes : « K1 La ligne de Korrah,
 * K2 Les signes dans sa liste, K3 + K4 L'engourdi et le froid annoncés ». Rien
 * ne change au combat : chaque chiffre vient des réglages d'ici et de LeMouvement.
 * Puis : « pas utiliser trop d'indications sur l'écran parce que ça peut être
 * confusant » — seulement ce qui change une décision.
 *   K1  sa ligne : « ❄ 60 ▮▮▯▯ » (un cran plein = une action chargée de seiryu),
 *       « Le Froid Rendu prêt » et « 🎯 Concentrée » quand c'est vrai, « ◆ Onde ●●○ » ;
 *   K2  un signe au plus par ligne de sa liste (en combat), le plus important :
 *       « Rends-le » « ❄ ×2,2 · Gelure », Le Froid Rendu « ❄ prêt » / « ❄ 60/100 »,
 *       l'Hiver « ❄ +12 », « ✦ seiryu suit », « ❄ ×1,5 » (un engourdi est là).
 *       L'aide de la technique sous le curseur le dit en clair, avec le flux ;
 *   K3  au choix de la cible : « ❄ Engourdi · ×1,5 », si la technique en profite ;
 *   K4  la jauge suffit au Froid Rendu : « ❄ Le Froid Rendu est prêt », une fois.
 *
 * Pour un banc : window.FroidConfie.jauge() / .poser(n) / .reglages() /
 * .signes(korrah, skill) / .ligneKorrah().
 
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  LeMondeGele
 * ═══════════════════════════════════════════════════════════════════════════
 * ============================================================================
 *  LE MONDE GELÉ
 * ============================================================================
 *  JOKO, le 2026-12-05 : « Ok maintenant le monde gelé je le veux plus
 *  intéressant et que l'arrière plans change puis part après l'effet », puis,
 *  sur la proposition : « Le dégel qui éclate » et « Boss : 2 tours ».
 *
 *  Le Monde Gelé (état 13 : Parole de glace 24, l'Ultime 799, Le Froid Rendu
 *  800) fige les ennemis 5 tours. Avant ce plugin, l'événement commun 6
 *  demandait le fond « Crystal » — MV ne le montre qu'au combat suivant, et le
 *  garde sur la carte : le fond ne changeait jamais pendant le gel, puis tous
 *  les combats d'après étaient en cristal.
 *
 *  ■ Le décor : dès qu'un combattant est gelé, le fond « Crystal » monte en
 *    fondu par-dessus celui du combat, un éclat de lumière froide, le son
 *    Ice1. Quand plus personne n'est gelé (le dégel, le dernier figé tombé,
 *    Ardélia qui le tranche), la glace se fissure, Ice4, et le vrai fond
 *    revient ; la teinte de l'écran redevient celle d'avant le gel. Le fond
 *    de la carte n'est jamais touché. Une vieille partie restée « en
 *    cristal » est réparée en arrivant sur une carte.
 *  ■ Le dégel qui éclate : ce qu'un ennemi figé reçoit (le chiffre qui
 *    s'affiche) est retenu par la glace ; au dégel, il éclate pour 30 % de
 *    ce total (« ❄ La glace éclate »). Pas s'il meurt figé, pas quand
 *    Ardélia tranche le domaine, pas à la fin du combat.
 *  ■ Les boss : figés 2 tours au lieu de 5 (« ❄ 2 tours · il résiste »,
 *    puis « ❄ Il brise la glace »).
 *
 *  ■ Sa teinte : MOG_TimeSystem ignorait « Teinter l'écran » en combat sur
 *    une carte à heure du jour — celle de l'événement 6 ne jouait jamais.
 *    Elle joue le temps du gel.
 *
 *  Aucune fiche n'est modifiée ; l'événement commun 6 reste tel quel.
 *  Pour un banc : MondeGele.actif(), MondeGele.retenu(b), MondeGele.estBoss(b),
 *  MondeGele._eteint = true coupe tout.
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  Sa tête (v1.4)
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, le 2026-12-07 : « Pour finir avec korrah 🥹 », puis, sur les pistes
 *  K-A, K-B, K-C, K-D : « Oui a tout mais bras de fer avec vesper juste », et
 *  « Oui duo et une interactions aussi ». Son profil : « grande philosophe
 *  (frapper juste ET penser juste). La plus RÉSISTANTE du groupe, physiquement
 *  et mentalement — la deuxième plus forte (un bras de fer […] a déjà cassé une
 *  table) et un GÉNIE incompris en stratégie. […] la tête en l'air poussée à
 *  l'extrême […] Elle doit apprendre à se CONCENTRER. »
 *
 *  K-A  SA JAUGE VIT. La jauge de JOKO (variable 12, 1 à 10) et ses états
 *       dormaient : aucun n'était posé sur elle, rien ne la bougeait en
 *       combat. Elle repart de 5 à chaque combat ; Penser juste +1,
 *       Focalisation +3, le geste juste +1 ; un coup raté −1, un gros coup
 *       encaissé (15 % de ses PV) −2 ; en fin de tour, un cran vers 5. Ses
 *       états, posés en combat, décident par leur propre condition :
 *       1 Méditation Profonde (une action sur trois échoue, comme le dit sa
 *       note ; « 🌀 La tête ailleurs… rien » le dit), 2-3 Maladresse
 *       (un objet tombe une fois sur deux, un coup raté fait trembler la
 *       terre), 4-5 Distraite (−15 % de précision), 6-8 Normal, 9-10 Éveil du
 *       Génie (un coup physique sur deux dévié). Ce que sa note de Maladresse
 *       ne pouvait pas faire, ce plugin le fait ; le reste est sa note, telle
 *       quelle. La jauge remplace les 15 % de la tête en l'air (K1) ; 🎯
 *       Concentrée reste son coup sûr. Sa ligne : « 🎯 7 », et le nom de
 *       l'état quand il n'est pas Normal.
 *  K-C  ELLE TIENT. Un coup qui devrait la mettre à terre la laisse à 1 PV,
 *       une fois par combat (« 💪 Elle tient ») ; une gêne de l'esprit
 *       (confusion, sommeil, charme, terreur…) ne la tient qu'un tour.
 *  K-B  LE COUP D'AVANCE. « 🧠 Prévoir », dans ses ordres avant la Garde : il
 *       ne prend pas son tour, une fois par tour, à 6 de concentration ou plus,
 *       et coûte 2. Un plan, pour le tour qui vient :
 *         · « Si on frappe X, seiryu s'interpose » (le plus blessé ; sans
 *           seiryu debout, c'est elle) ;
 *         · « Si un ennemi se protège, elle le brise » (une Garde, un soin ou
 *           un soutien sur lui ou les siens : elle le frappe ×1,5 et lui ôte
 *           ses bonus — sans perdre son tour) ;
 *         · « Si quelqu'un passe sous 30 %, elle le relève » (25 % de ses PV).
 *       Ce qui n'est pas arrivé à la fin du tour est perdu.
 *  K-D  LE BRAS DE FER. « Bras de fer » (1334), une attaque à deux de Korrah et
 *       Vesper (le menu Combo) : sur un ennemi qui prend son élan, l'élan est
 *       brisé ; sur la Charge d'un boss (⚡), leurs deux ATQ contre la sienne
 *       (20 à 90 %), et gagné, il perd son élan (la rupture). Et l'interaction
 *       « Défi : Bras de fer » (1335) : Korrah défie Vesper, debout (pas de table) : le sol craque,
 *       les deux s'échauffent (ATQ +25 %, 3 tours), la gagnante prend 20 PT ;
 *       une ligne de LesInteractions (Korrah → 1335 → Vesper) — ses répliques
 *       (« imagine un dialogue », JOKO) : dans le gestionnaire, à réécrire.
 *
 *  Pour un banc : window.KorrahTete (conc, poser, plan, prevoir, plans,
 *  peutPrevoir, chanceBrasDeFer, reglages, _eteint).
 */

//#############################################################################
// SeiryuLeFamilier
//#############################################################################
(function () {
    'use strict';

    var P = PluginManager.parameters('Korrah');
    var PORTEUSE = parseInt(P['acteurPorteuse'] || 2, 10);
    var FAMILIER = parseInt(P['acteurFamilier'] || 6, 10);
    var POSTURE_DEF = String(P['postureDefaut'] || 'libre');
    var SEUIL_SOIN = parseFloat(P['seuilSoin'] || 0.55);
    var SEUIL_URGENCE = parseFloat(P['seuilUrgence'] || 0.25);
    var TOMBE_AVEC = String(P['tombeAvecElle'] || 'true') === 'true';
    var PALIER_DRESSE = parseInt(P['palierDresse'] || 60, 10);
    var PALIER_LIE = parseInt(P['palierLie'] || 200, 10);
    var OBEIT_SAUVAGE = parseFloat(P['obeissanceSauvage'] === undefined || P['obeissanceSauvage'] === '' ? 0.25 : P['obeissanceSauvage']);
    var ETAT_AILE = parseInt(P['etatAile'] || 232, 10);
    var TOURS_AILE = parseInt(P['toursAile'] || 3, 10);
    var TOURS_ABSENCE = Math.max(0, parseInt(P['toursAbsence'] === undefined || P['toursAbsence'] === '' ? 2 : P['toursAbsence'], 10) || 0);
    var PV_RETOUR = Math.min(1, Math.max(0.01, parseFloat(P['pvRetour'] || 0.5)));
    var TYPES_LIES = String(P['typesLies'] === undefined || P['typesLies'] === '' ? '6, 21' : P['typesLies'])
        .split(',').map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x > 0; });

    var POSTURES = ['libre', 'agressif', 'garde'];
    var NOMS_PALIER = { 1: 'Sauvage', 2: 'Dressé', 3: 'Lié' };

    //=========================================================================
    // OUTILS
    //=========================================================================
    function lui() { return $gameActors ? $gameActors.actor(FAMILIER) : null; }
    function elle() {
        if (!$gameParty) { return null; }
        var t = $gameParty.members().filter(function (a) { return a.actorId() === PORTEUSE; });
        return t[0] || null;
    }
    /** Consciente = vivante ET capable d'agir. C'est la règle d'AvatarSpirituel. */
    function consciente(a) {
        if (!a || !a.isAlive()) { return false; }
        try { if (a.restriction && a.restriction() === 4) { return false; } } catch (e) { }
        return true;
    }
    function memoire() {
        if (!$gameSystem) { return null; }
        if (!$gameSystem._seiryu) { $gameSystem._seiryu = { posture: POSTURE_DEF }; }
        var m = $gameSystem._seiryu;
        // Les anciennes sauvegardes n'ont que la posture : on complète sans rien perdre.
        if (m.experience === undefined) { m.experience = 0; }
        if (!m.danger) { m.danger = {}; }            // enemyId → dégâts faits au groupe
        if (!m.efficacite) { m.efficacite = {}; }    // enemyId → { skillId: [total, n] }
        if (!m.protections) { m.protections = {}; }  // actorId → ordres « protège / soigne »
        return m;
    }
    function palier() {
        var m = memoire(), e = m ? m.experience : 0;
        if (e >= PALIER_LIE) { return 3; }
        if (e >= PALIER_DRESSE) { return 2; }
        return 1;
    }
    function gagner(n, raison) {
        var m = memoire(); if (!m) { return; }
        var avant = palier();
        m.experience += n;
        var apres = palier();
        if (apres > avant) {
            journal('\\C[23]✦ seiryu devient ' + NOMS_PALIER[apres].toUpperCase() + '.\\C[0]');
            annonce(lui(), '✦ ' + NOMS_PALIER[apres].toUpperCase(), '#ffd84a');
        }
    }
    function posture() { var m = memoire(); return m ? m.posture : POSTURE_DEF; }
    function journal(txt) {
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w) { w.push('addText', txt); w.push('wait'); }
    }
    // Le journal est muet en vue de côté (SimpleMsgSideView) : ce qui doit se voir flotte aussi au-dessus de qui
    // le fait (2026-10-23 ; le journal reste, pour les bancs).
    function annonce(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, texte, couleur || '#9ad0ff'); }
    }

    window.Seiryu = {
        posture: function (p) {
            var m = memoire();
            if (m && POSTURES.indexOf(String(p)) >= 0) { m.posture = String(p); }
            return m ? m.posture : null;
        },
        acteur: lui,
        present: function () {
            return !!(lui() && $gameParty && $gameParty.battleMembers().indexOf(lui()) >= 0);
        },
        etat: function () {
            var a = lui();
            return {
                posture: posture(),
                present: window.Seiryu.present(),
                pv: a ? (a.hp + '/' + a.mhp) : null,
                niveau: a ? a._level : null,
                palier: palier(),
                nomPalier: NOMS_PALIER[palier()],
                experience: memoire() ? memoire().experience : 0,
                techniques: a ? a.skills().map(function (s) { return s.name; }) : []
            };
        },
        palier: palier,
        experience: function (n) {
            var m = memoire();
            if (m && n !== undefined) { m.experience = Math.max(0, Number(n) || 0); }
            return m ? m.experience : 0;
        },
        memoire: memoire,
        seuils: { dresse: PALIER_DRESSE, lie: PALIER_LIE },
        // v3 — l'absence et ce qu'elle coûte
        absence: function () { var a = absence(); return a ? { depuis: a.depuis, retour: a.retour, fini: !!a.fini } : null; },
        sansLui: function () { return sansLui(); },
        typesLies: TYPES_LIES.slice(),
        reglages: function () { return { toursAbsence: TOURS_ABSENCE, pvRetour: PV_RETOUR, typesLies: TYPES_LIES.slice() }; },
        bilan: function () { var b = bilan(); return b ? JSON.parse(JSON.stringify(b)) : null; }
    };

    //=========================================================================
    // IL ENTRE, ET IL SORT
    //=========================================================================
    // ⚠ Piège 1 : le groupe de combat s'arrête à 4. On l'élargit UNIQUEMENT
    // tant que seiryu est dedans — le groupe du joueur, lui, ne change pas.
    var _max = Game_Party.prototype.maxBattleMembers;
    Game_Party.prototype.maxBattleMembers = function () {
        var n = _max.call(this);
        if (this._seiryuEntre) { return n + 1; }
        return n;
    };

    function faireEntrer() {
        var k = elle(), s = lui();
        if (!k || !s || !$gameParty) { return false; }
        if ($gameParty._seiryuEntre) { return true; }

        // Il grandit avec elle : son niveau suit le sien, et son répertoire
        // se relit dessus — sans quoi il entrerait au niveau 1, sans rien savoir.
        var n = Math.max(1, k._level || 1);
        if (s._level !== n) {
            s._level = n;
            s.initSkills();
        }
        // v1.5 : une partie déjà commencée, au même niveau, apprend ce que sa
        // classe lui donne depuis (JOKO, 2026-12-10 : ses techniques d'Avatar
        // rendues à côté de ses Paroles) — on ajoute, on n'oublie rien.
        (s.currentClass().learnings || []).forEach(function (l) {
            if (l.level <= n && $dataSkills[l.skillId] && !s.isLearnedSkill(l.skillId)) { s.learnSkill(l.skillId); }
        });
        s.recoverAll();

        $gameParty._seiryuEntre = true;
        $gameParty.addActor(FAMILIER);
        return true;
    }

    // v1.5 — IL GRANDIT AVEC ELLE (JOKO, 2026-12-10 : « Oui a tout même la
    // classe », sur « S1, il grandit avec Korrah »). Mesuré avant : au niveau 1,
    // 571 PV et 18 d'ATQ contre 7 360 et 245 pour Korrah ; au niveau 89, sa
    // classe le rattrape à peu près. Chaque statistique vaut donc au moins
    // `partKorrah` % de celle de Korrah (sa base et son équipement, sans ses
    // bonus de combat). Sa classe n'est pas touchée : c'est un plancher.
    var PART_K = Math.max(0, Number(P['partKorrah'] === undefined || P['partKorrah'] === '' ? 75 : P['partKorrah']) || 0) / 100;
    function partDeKorrah(s, id) {
        if (!PART_K || !s || s.actorId() !== FAMILIER || !$gameActors) { return 0; }
        var k = $gameActors.actor(PORTEUSE);
        if (!k || k === s) { return 0; }
        var sienne = s.paramBase(id) + _paramPlusS.call(s, id);
        var celle = k.paramBase(id) + k.paramPlus(id);
        return Math.max(0, Math.floor(celle * PART_K) - sienne);
    }
    var _paramPlusS = Game_Actor.prototype.paramPlus, enCalcul = false;
    Game_Actor.prototype.paramPlus = function (paramId) {
        var v = _paramPlusS.call(this, paramId);
        if (this.actorId() !== FAMILIER || enCalcul) { return v; }
        enCalcul = true;                          // jamais deux fois l'un dans l'autre
        try { return v + partDeKorrah(this, paramId); } finally { enCalcul = false; }
    };

    function faireSortir() {
        if (!$gameParty || !$gameParty._seiryuEntre) { return; }
        $gameParty._seiryuEntre = false;
        $gameParty._seiryuAbsence = null;
        $gameParty.removeActor(FAMILIER);
    }

    var _setup = BattleManager.setup;
    BattleManager.setup = function (troopId, canEscape, canLose) {
        // ⚠ Piège 2 : on l'ajoute pour le combat, et pour le combat seulement.
        // v3 : Korrah entre à terre ? Il entre aussi, éteint avec elle — sinon,
        // relevée en plein combat, elle n'aurait jamais l'Hiver.
        var k = elle();
        if (k && faireEntrer()) {
            // chaque combat repart de zéro : pas d'absence, un bilan neuf
            $gameParty._seiryuAbsence = null;
            $gameParty._seiryuBilan = { morts: 0, toursSansLui: 0, soins: 0, encaisse: 0 };
            $gameParty._seiryuFocus = null;           // v1.6 : la cible de « Vise ça » ne survit pas au combat
            if (!consciente(k) && TOMBE_AVEC) { eteindre(lui()); }
        }
        _setup.call(this, troopId, canEscape, canLose);
    };

    var _termine = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        _termine.call(this, result);
        faireSortir();
    };
    // Ceinture et bretelles : une fuite, un game over ou un retour brutal à la
    // carte ne doivent pas le laisser traîner dans le menu.
    var _quitte = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        if (!$gameParty.inBattle()) { faireSortir(); }
        _quitte.call(this);
    };

    //=========================================================================
    // IL NE SE PILOTE PAS
    //=========================================================================
    var _canInput = Game_Actor.prototype.canInput;
    Game_Actor.prototype.canInput = function () {
        if (this.actorId() === FAMILIER) { return false; }
        return _canInput.call(this);
    };
    var _isAuto = Game_Actor.prototype.isAutoBattle;
    Game_Actor.prototype.isAutoBattle = function () {
        if (this.actorId() === FAMILIER) { return true; }
        return _isAuto.call(this);
    };

    //=========================================================================
    // IL DÉCIDE
    //=========================================================================
    function utilisables(a, ids) {
        return ids.filter(function (id) {
            var s = $dataSkills[id];
            return s && a.isLearnedSkill(id) && a.canUse(s);
        });
    }
    // ⚠ Vesper ne se soigne pas en combat (LePacteDeSang, règle d'Arlecchino) :
    //   un soin sur elle rembourse sa Dette et ne rend rien. Il ne la choisit
    //   donc jamais comme blessée à soigner — sinon il gaspille son tour.
    function soignable(m) {
        try { return !(window.PacteDeSang && window.PacteDeSang.soignable && !window.PacteDeSang.soignable(m)); }
        catch (e) { return true; }
    }
    function blesses(seuil) {
        return $gameParty.aliveMembers().filter(function (m) {
            return m.actorId() !== FAMILIER && m.hp / m.mhp <= seuil && soignable(m);
        }).sort(function (x, y) { return (x.hp / x.mhp) - (y.hp / y.mhp); });
    }
    function poser(a, idSkill, cibleIndex) {
        var act = new Game_Action(a);
        act.setSkill(idSkill);
        if (cibleIndex !== undefined && cibleIndex !== null) { act.setTarget(cibleIndex); }
        a.setAction(0, act);
        return act;
    }

    /** Les identifiants de son répertoire, rangés par usage. */
    // v1.5 : les Paroles que JOKO lui a données (« IUUH », le 2026-11-27) y
    // entrent à côté de ses techniques d'Avatar — Guérir, Vague Grand, Souffle
    // du Nord, Bénédiction Stellaire, Flux de Mana. Le plus fort d'abord.
    var SOIN_UN = [1259, 8], SOIN_TOUS = [1260];
    var COUVRIR = [1261], GARDE_GROUPE = [1262, 471, 1252];
    var COUPS_UN = [219, 1251, 1250, 469, 1249], COUPS_ZONE = [925, 1253, 1254, 470];
    var COUPS = COUPS_UN.concat(COUPS_ZONE);
    var BENIR = [298], ETAT_BENI = 143, FLUX = [297], ETAT_FLUX = 130;
    /** Ses coups dans l'ordre où il les essaie : la zone d'abord s'ils sont trois ou plus. */
    function coupsRanges() {
        var n = $gameTroop ? $gameTroop.aliveMembers().length : 1;
        return n >= 3 ? COUPS_ZONE.concat(COUPS_UN) : COUPS_UN.concat(COUPS_ZONE);
    }

    // ⚠ L'index d'un allié se compte dans `members()`, pas dans
    //   `aliveMembers()` : MV vise `members()[index]`. La v1 comptait dans les
    //   vivants — dès qu'un héros était à terre devant, seiryu soignait le
    //   mauvais.
    function indexAllie(m) { return $gameParty.members().indexOf(m); }

    /** Palier ③ : à blessure égale, l'allié qu'on lui demande le plus souvent. */
    function trierBlesses(liste) {
        if (palier() < 3) { return liste; }
        var pref = memoire().protections;
        return liste.slice().sort(function (x, y) {
            var dx = x.hp / x.mhp, dy = y.hp / y.mhp;
            if (Math.abs(dx - dy) > 0.10) { return dx - dy; }
            return (pref[y.actorId()] || 0) - (pref[x.actorId()] || 0);
        });
    }

    /** L'ennemi à viser. ② au hasard ; ③ celui dont il a appris qu'il fait mal. */
    function cibleEnnemie() {
        var vivants = $gameTroop.aliveMembers();
        if (!vivants.length) { return 0; }
        var choix;
        if (palier() >= 3) {
            var danger = memoire().danger;
            choix = vivants.slice().sort(function (x, y) {
                var d = (danger[y.enemyId()] || 0) - (danger[x.enemyId()] || 0);
                return d !== 0 ? d : x.hp - y.hp;      // à danger égal, il finit le travail
            })[0];
        } else {
            choix = vivants[Math.floor(Math.random() * vivants.length)];
        }
        return Math.max(0, $gameTroop.members().indexOf(choix));
    }

    /** ③ : la technique qui, de mémoire, frappe le mieux CE type d'ennemi. */
    function meilleurCoup(coups, idxEnnemi) {
        if (palier() < 3 || coups.length < 2) { return coups[0]; }
        var e = $gameTroop.members()[idxEnnemi];
        var appris = e ? memoire().efficacite[e.enemyId()] : null;
        if (!appris) { return coups[0]; }
        var meilleur = coups[0], score = -1;
        coups.forEach(function (id) {
            var r = appris[id];
            if (r && r[1] >= 2 && r[0] / r[1] > score) { score = r[0] / r[1]; meilleur = id; }
        });
        return meilleur;
    }

    //  ① SAUVAGE — « incontrôlable, voire complètement stupide »
    function choisirSauvage(a) {
        var tout = a.skills().filter(function (s) { return a.canUse(s) && s.occasion !== 3; });
        if (!tout.length) { return null; }
        var s = tout[Math.floor(Math.random() * tout.length)];
        var act = poser(a, s.id);
        act.setTarget(-1);                  // n'importe qui
        return act;
    }

    //=========================================================================
    // v1.6 — IL PENSE (JOKO, 2026-12-10 : « Même les ordres donnés. Il faut
    // mettre beaucoup plus stratégique et intelligence », puis « I1 Il pèse,
    // I2 Il anticipe, I3 Ordres intelligents »).
    //   I1 · chaque technique qu'il peut payer, sur chaque cible, avec les vrais
    //        chiffres : le soin qui sert (jamais le surplus), les dégâts de la
    //        formule (élément, défense), achever, l'ennemi qui fait le plus mal,
    //        garder de quoi payer un soin d'urgence.
    //   I2 · il lit ce qui arrive : l'élan (LesInstincts), la ⚡ Charge d'un boss,
    //        la cible qu'un Marqué montre (LeMarqueSeLit) — il soigne, couvre ou
    //        se met devant AVANT le coup ; il vise les faiblesses (les boucliers).
    //   I3 · voir donnerOrdre : « Vise ça » et « Soigne-le » disent une intention.
    // Les chiffres sont en « vies » : 0,25 = un quart des PV max de la cible.
    //=========================================================================
    var PENSE = String(P['ilPense'] === undefined || P['ilPense'] === '' ? 'true' : P['ilPense']) !== 'false';
    var FOCUS = Math.max(1, Number(P['focusOrdre'] || 1.5));
    var ETAT_ELAN = 261, ETAT_CHARGE = 207, ETAT_DEVANT = 228, ETAT_COUVRE = 229, ETAT_BRISE = 1005;

    function rendu(act, t) {                          // ce qu'un soin rendrait, sans le surplus
        var it = act.item();
        if (!it || !it.damage || it.damage.type !== 3) { return 0; }
        var v = 0;
        try { v = act.evalDamageFormula(t); } catch (e) { return 0; }
        if (!isFinite(v)) { return 0; }
        v = Math.abs(v) * (t.rec || 1);
        return Math.max(0, v);
    }
    function blesse(act, t) {                         // ce qu'un coup ferait vraiment (sans le hasard)
        var it = act.item();
        if (!it || !it.damage || (it.damage.type !== 1 && it.damage.type !== 5)) { return 0; }
        var v = 0;
        try { v = act.evalDamageFormula(t); } catch (e) { return 0; }
        if (!isFinite(v)) { return 0; }
        v *= act.calcElementRate(t);
        if (act.isPhysical()) { v *= t.pdr; }
        if (act.isMagical()) { v *= t.mdr; }
        return Math.max(0, v);
    }
    function elementsDe(act) {
        try { if (act.getItemElements) { return act.getItemElements(); } } catch (e) { }
        var el = act.item().damage.elementId;
        return el > 0 ? [el] : [];
    }
    /** Un coup qui touche sa faiblesse : il entame son bouclier (AstfglSCB). */
    function faiblesse(act, t) {
        return elementsDe(act).some(function (el) { return el > 0 && t.elementRate(el) > 1; });
    }
    /** Le danger d'un ennemi, entre 0 et 1 : ce qu'il a fait au groupe (sa mémoire), sinon sa force. */
    function danger(e) {
        var m = memoire(), d = m && m.danger ? (m.danger[e.enemyId()] || 0) : 0, mx = 0;
        $gameTroop.aliveMembers().forEach(function (x) { mx = Math.max(mx, m && m.danger ? (m.danger[x.enemyId()] || 0) : 0); });
        if (mx > 0) { return d / mx; }
        var f = 1; $gameTroop.aliveMembers().forEach(function (x) { f = Math.max(f, x.atk, x.mat); });
        return 0.5 * Math.max(e.atk, e.mat) / f;
    }

    /** I2 — ce qui va tomber sur le groupe ce tour : [{ cible (ou null), degats, lourd }]. */
    function menaces() {
        var liste = [], allies = $gameParty.aliveMembers().filter(function (m) { return m.actorId() !== FAMILIER; });
        $gameTroop.aliveMembers().forEach(function (e) {
            var lourd = e.isStateAffected(ETAT_ELAN) || e.isStateAffected(ETAT_CHARGE);
            var lu = window.LeMarqueSeLit && LeMarqueSeLit.lu ? LeMarqueSeLit.lu(e) : null;
            var vise = null, sk = null;
            if (lu && lu.actions && lu.actions.length) {
                var l = lu.actions[0];
                if (!l.objet) { sk = $dataSkills[l.skill]; }
                vise = l.qui && l.qui.isActor && l.qui.isActor() ? l.qui : null;
            }
            if (!lourd && !vise) { return; }
            var act = new Game_Action(e);
            if (sk) { act.setSkill(sk.id); } else { act.setAttack(); }
            var cibles = vise ? [vise] : allies;
            cibles.forEach(function (h) {
                var d = blesse(act, h) * (lourd ? 2 : 1);
                if (d > 0) { liste.push({ ennemi: e, cible: vise ? h : null, sur: h, degats: d, lourd: lourd }); }
            });
        });
        return liste;
    }
    /** Ce qu'un allié risque ce tour : la pire menace connue sur lui (une cible inconnue compte à moitié). */
    function risque(h, mn) {
        var r = 0;
        mn.forEach(function (x) { if (x.sur === h) { r = Math.max(r, x.cible ? x.degats : x.degats * 0.5); } });
        return r;
    }

    function noter(a, p, mn) {
        var choix = [], allies = $gameParty.aliveMembers().filter(function (m) { return m.actorId() !== FAMILIER; });
        var ennemis = $gameTroop.aliveMembers();
        var urgence = utilisables(a, SOIN_UN).length ? $dataSkills[utilisables(a, SOIN_UN)[0]] : null;
        var focus = $gameParty._seiryuFocus;
        function prix(sk) {                           // garder de quoi payer un soin d'urgence
            var pm = a.skillMpCost(sk), pen = a.mmp ? pm / a.mmp * 0.15 : 0;
            if (urgence && sk.damage.type !== 3 && a.mp - pm < a.skillMpCost(urgence)) { pen += 0.35; }
            return pen;
        }
        function poids(h) { return h.actorId() === PORTEUSE ? 1.4 : 1; }   // elle tombe, il tombe
        function noterSoin(sk, cibles, idx) {
            var act = new Game_Action(a); act.setSkill(sk.id);
            var s = 0;
            cibles.forEach(function (h) {
                if (!soignable(h)) { return; }
                var r = risque(h, mn), manque = h.mhp - h.hp;
                var pv = Math.max(0, h.hp - r) / h.mhp;                    // sa vie APRÈS le coup qu'on voit venir
                var utile = Math.min(manque + r, rendu(act, h));
                var w = pv <= SEUIL_URGENCE ? 4 : (pv <= SEUIL_SOIN ? 1.6 : (pv < 0.8 ? 0.5 : 0.1));
                s += utile / h.mhp * w * poids(h);
            });
            choix.push({ skill: sk.id, cible: idx, score: s - prix(sk), soin: true });
        }
        function noterCoup(sk, cibles, idx) {
            var act = new Game_Action(a); act.setSkill(sk.id);
            var s = 0;
            cibles.forEach(function (e) {
                var d = Math.min(e.hp, blesse(act, e)), dg = danger(e);
                var v = d / e.mhp * (0.6 + dg) * 2.5;                      // ses coups sont petits : ×2,5 pour peser
                if (d >= e.hp && e.hp > 0) { v += 0.5 + dg; }              // achever
                if (e._sh > 0 && faiblesse(act, e)) { v += e._sh <= 1 ? 0.5 : 0.15; }   // le bouclier : le briser
                if (e.isStateAffected(ETAT_ELAN) && d >= e.mhp * 0.15) { v += 0.8; }   // l'élan brisé
                if (focus !== undefined && focus !== null && $gameTroop.members()[focus] === e) { v *= FOCUS; }
                s += v;
            });
            if (act.isForRandom()) { s *= 0.85; }
            choix.push({ skill: sk.id, cible: idx, score: s - prix(sk), coup: true });
        }
        function noterEtatGroupe(sk, etat, base) {
            var sans = allies.filter(function (m) { return !m.isStateAffected(etat); });
            if (!sans.length) { return; }
            choix.push({ skill: sk.id, cible: -1, score: base * sans.length / Math.max(1, allies.length) - prix(sk) });
        }
        var lourds = 0, vus = [];
        mn.forEach(function (x) { if (x.lourd && vus.indexOf(x.ennemi) < 0) { vus.push(x.ennemi); lourds++; } });
        var enPeril = allies.filter(function (h) { return h.hp / h.mhp <= 0.4 || risque(h, mn) >= h.hp * 0.6; });
        // « Devant Vous » : MV ne fait prendre le coup qu'à la place de qui est au bord (sous le quart)
        var auBord = allies.filter(function (h) { return h.isDying(); });

        if (p !== 'agressif') {
            utilisables(a, SOIN_UN).forEach(function (id) {
                allies.forEach(function (h) { noterSoin($dataSkills[id], [h], indexAllie(h)); });
            });
            utilisables(a, SOIN_TOUS).forEach(function (id) { noterSoin($dataSkills[id], allies, -1); });
            // la garde de groupe : plus elle vaut quand un gros coup arrive
            utilisables(a, [1262]).forEach(function (id) {
                noterEtatGroupe($dataSkills[id], ETAT_COUVRE, 0.3 + 0.35 * lourds + 0.1 * enPeril.length);
            });
            // son propre blindage (Posture de Fer) : un gros coup arrive, ou il faiblit
            utilisables(a, [1252]).forEach(function (id) {
                if (a.isStateAffected(208)) { return; }
                var v = 0.1 + 0.2 * lourds + (a.hp / a.mhp < 0.5 ? 0.3 : 0);
                choix.push({ skill: id, cible: -1, score: v - prix($dataSkills[id]) });
            });
            // se mettre devant qui est au bord ; pas s'il est lui-même au bord
            utilisables(a, COUVRIR).forEach(function (id) {
                if (a.isStateAffected(ETAT_DEVANT) || a.hp / a.mhp < 0.35 || !auBord.length) { return; }
                choix.push({ skill: id, cible: -1, score: 0.3 + 0.4 * auBord.length + 0.2 * lourds - prix($dataSkills[id]) });
            });
            // la Bénédiction : MAG et DÉF M. — elle vaut chez ceux qui frappent par la magie
            utilisables(a, BENIR).forEach(function (id) {
                var mages = allies.filter(function (m) { return !m.isStateAffected(ETAT_BENI) && m.mat >= m.atk; }).length;
                noterEtatGroupe($dataSkills[id], ETAT_BENI, 0.2 + 0.12 * mages);
            });
            utilisables(a, FLUX).forEach(function (id) {
                allies.forEach(function (h) {
                    if (!h.mmp || h.isStateAffected(ETAT_FLUX)) { return; }
                    var manque = 1 - h.mp / h.mmp;
                    if (manque < 0.5) { return; }
                    choix.push({ skill: id, cible: indexAllie(h), score: manque * 0.45 * (h.mat >= h.atk ? 1.3 : 1) - prix($dataSkills[id]) });
                });
            });
        }
        if (p !== 'garde') {
            utilisables(a, COUPS).forEach(function (id) {
                var sk = $dataSkills[id], act = new Game_Action(a); act.setSkill(id);
                if (act.isForOne()) { ennemis.forEach(function (e) { noterCoup(sk, [e], e.index()); }); }
                else { noterCoup(sk, ennemis, -1); }
            });
        } else if (utilisables(a, [471]).length && !a.isStateAffected(ETAT_DEVANT)) {
            choix.push({ skill: 471, cible: 0, score: 0.05 });                // il se tient, c'est tout
        }
        return choix.sort(function (x, y) { return y.score - x.score; });
    }

    function penser(a, p) {
        if (!PENSE || window.Seiryu._sansPenser || !$gameParty.inBattle()) { return null; }
        var focus = $gameParty._seiryuFocus;
        if (focus !== undefined && focus !== null) {
            var f = $gameTroop.members()[focus];
            if (!f || !f.isAlive()) { $gameParty._seiryuFocus = null; }
        }
        var c = noter(a, p, menaces());
        if (!c.length || c[0].score <= 0) { return null; }
        a._seiryuPense = c[0];
        return poser(a, c[0].skill, c[0].cible);
    }
    window.Seiryu.noter = function (p) { var a = lui(); return a ? noter(a, p || posture(), menaces()) : []; };
    window.Seiryu.menaces = menaces;
    window.Seiryu.penser = function () { var a = lui(); return a ? penser(a, posture()) : null; };

    function choisir(a) {
        if (palier() === 1) { return choisirSauvage(a); }
        var p = posture();
        var pense = penser(a, p);
        if (pense) { return pense; }
        var urgents = trierBlesses(blesses(SEUIL_URGENCE));
        var faibles = trierBlesses(blesses(p === 'garde' ? 0.95 : SEUIL_SOIN));

        // L'urgence passe avant tout, quelle que soit la posture.
        var soinUn = utilisables(a, SOIN_UN);
        if (urgents.length && soinUn.length) {
            return poser(a, soinUn[0], indexAllie(urgents[0]));
        }
        // Plusieurs blessés d'un coup : le souffle long vaut mieux qu'un soin.
        var soinTous = utilisables(a, SOIN_TOUS);
        if (faibles.length >= 3 && soinTous.length) { return poser(a, soinTous[0]); }
        if (faibles.length && soinUn.length && p !== 'agressif') {
            return poser(a, soinUn[0], indexAllie(faibles[0]));
        }
        // Se mettre devant : une seule fois, tant que l'état tient.
        var couvrir = utilisables(a, COUVRIR);
        if (couvrir.length && !a.isStateAffected(228) && (p === 'garde' || faibles.length)) {
            return poser(a, couvrir[0]);
        }
        // La garde de groupe, si personne ne la porte encore. v3 : en posture
        // LIBRE aussi — personne à soigner, il couvre au lieu de frapper pour
        // une centaine de dégâts. Seul « Assaut » le fait frapper d'abord.
        var gg = utilisables(a, GARDE_GROUPE);
        if (gg.length && p !== 'agressif') {
            var deja = $gameParty.aliveMembers().some(function (m) { return m.isStateAffected(229); });
            if (!deja) { return poser(a, gg[0]); }
        }
        // v1.5 — ses Paroles de soutien, hors « Assaut » : la Bénédiction
        // Stellaire (MAG et DÉF M. ×1,3 pour tous) si personne ne la porte, le
        // Flux de Mana à qui n'a plus que la moitié de ses PM.
        if (p !== 'agressif') {
            var benir = utilisables(a, BENIR);
            if (benir.length && !$gameParty.aliveMembers().some(function (m) { return m.isStateAffected(ETAT_BENI); })) {
                return poser(a, benir[0]);
            }
            var flux = utilisables(a, FLUX);
            if (flux.length) {
                var sec = $gameParty.aliveMembers().filter(function (m) {
                    return m.actorId() !== FAMILIER && m.mmp > 0 && m.mp / m.mmp < 0.5 && !m.isStateAffected(ETAT_FLUX);
                }).sort(function (x, y) { return x.mp / x.mmp - y.mp / y.mmp; });
                if (sec.length) { return poser(a, flux[0], indexAllie(sec[0])); }
            }
        }
        // En garde, il ne frappe pas. Jamais.
        if (p === 'garde') {
            if (soinUn.length && faibles.length) {
                return poser(a, soinUn[0], indexAllie(faibles[0]));
            }
            return poser(a, 471, 0);   // Torse Gardien : il se tient, c'est tout
        }
        // Sinon il frappe, du plus fort qu'il puisse payer — ou, Lié, de celui
        // qu'il sait marcher contre CET ennemi.
        var coups = utilisables(a, coupsRanges());
        if (coups.length) {
            var cible = cibleEnnemie();
            return poser(a, meilleurCoup(coups, cible), cible);
        }
        return null;
    }

    var _makeActions = Game_Actor.prototype.makeActions;
    Game_Actor.prototype.makeActions = function () {
        _makeActions.call(this);
        if (this.actorId() !== FAMILIER) { return; }
        if (!this.canMove()) { return; }
        // Un tour vécu ensemble = un point d'expérience (une fois par tour).
        var t = $gameTroop ? $gameTroop.turnCount() : 0;
        var m = memoire();
        if (m && m._dernierTour !== t + ':' + ($gameTroop ? $gameTroop._troopId : 0)) {
            m._dernierTour = t + ':' + ($gameTroop ? $gameTroop._troopId : 0);
            gagner(1);
        }
        try { choisir(this); } catch (e) { /* jamais bloquer un tour de combat */ }
    };

    //=========================================================================
    // CE QU'IL RETIENT
    //=========================================================================
    var _degatsPV = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        var avantSoin = target ? target.hp : 0;
        _degatsPV.call(this, target, value);
        // ce que ses soins ont VRAIMENT rendu (sans le surplus au-delà du max)
        if (value < 0 && $gameParty && $gameParty.inBattle() && target) {
            var su = this.subject(), bs = bilan();
            if (bs && su && su.isActor() && su.actorId() === FAMILIER) { bs.soins += Math.max(0, target.hp - avantSoin); }
        }
        if (!(value > 0) || !$gameParty || !$gameParty.inBattle()) { return; }
        var u = this.subject(), m = memoire();
        if (!u || !m || !target) { return; }
        try {
            var b = bilan();
            if (b && target.isActor() && target.actorId() === FAMILIER && u.isEnemy()) { b.encaisse += value; }
            // qui fait mal au groupe
            if (u.isEnemy() && target.isActor()) {
                var k = u.enemyId();
                m.danger[k] = (m.danger[k] || 0) + value;
            }
            // ce que ses coups valent contre qui
            if (u.isActor() && u.actorId() === FAMILIER && target.isEnemy() && this.isSkill()) {
                var e = target.enemyId(), sk = this.item().id;
                if (!m.efficacite[e]) { m.efficacite[e] = {}; }
                var r = m.efficacite[e][sk] || [0, 0];
                m.efficacite[e][sk] = [r[0] + value, r[1] + 1];
            }
        } catch (x) { }
    };

    // ⚠ UNE FOIS PAR COMBAT. YEP_VictoryAftermath rappelle processVictory à
    //   CHAQUE IMAGE tant que l'écran de victoire attend le joueur : la
    //   première version donnait +3 par image, et seiryu passait « Lié »
    //   après une seule victoire. Trouvé par bancs/navigateur/lavatar_obeit.js.
    var _victoire = BattleManager.processVictory;
    BattleManager.processVictory = function () {
        if ($gameParty._seiryuEntre && !this._seiryuVictoirePayee) {
            this._seiryuVictoirePayee = true;
            gagner(3);
        }
        _victoire.call(this);
    };
    var _setupV = BattleManager.setup;
    BattleManager.setup = function (troopId, canEscape, canLose) {
        this._seiryuVictoirePayee = false;
        _setupV.call(this, troopId, canEscape, canLose);
    };

    // Au début du combat, on dit où il en est.
    var _debut = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _debut.call(this);
        if ($gameParty._seiryuEntre && memoire()) {
            var p = palier(), m = memoire();
            var prochain = p === 1 ? PALIER_DRESSE : (p === 2 ? PALIER_LIE : null);
            journal('\\C[23]✦ seiryu — ' + NOMS_PALIER[p]
                + (prochain ? ' (' + m.experience + '/' + prochain + ')' : '') + '\\C[0]');
            annonce(lui(), '✦ ' + NOMS_PALIER[p] + (prochain ? ' · ' + m.experience + '/' + prochain : ''));
        }
    };

    //=========================================================================
    // LES ORDRES — Korrah dépense son tour, seiryu agit aussitôt
    //=========================================================================
    /** Ce que Korrah ordonne avec cette action — ou null si ce n'est pas un ordre. */
    function ordreDe(action) {
        var u = action.subject(), it = action.item();
        if (!u || !u.isActor || !u.isActor() || u.actorId() !== PORTEUSE || !it || !action.isSkill()) { return null; }
        var n = it.note || '';
        if (/<\s*AvatarProtege\s*>/i.test(n)) { return { protege: true }; }
        var m = /<\s*AvatarOrdre\s*:\s*([^>]*)>/i.exec(n);
        if (m) { return { skill: parseInt(String(m[1]).trim(), 10), ordre: it.id }; }
        // Une technique de l'Avatar lancée par Korrah : c'est lui qui frappe.
        if (it.meta && it.meta.Avatar !== undefined && !/<\s*AvatarPosture/i.test(n)) { return { skill: it.id }; }
        return null;
    }

    function estPourAllies(skill) { return skill && skill.scope >= 7 && skill.scope <= 11; }
    function estSoin(skill) { return skill && (skill.damage.type === 3 || skill.damage.type === 4); }

    function obeit() {
        var p = palier();
        if (p === 1 && Math.random() >= OBEIT_SAUVAGE) {
            journal('\\C[8]✦ seiryu n\'écoute pas.\\C[0]');
            annonce(lui(), '✦ N\'écoute pas', '#b0b0b0');
            return false;
        }
        return true;
    }

    var ORDRE_VISE = parseInt(P['ordreVise'] || 1255, 10), ORDRE_SOIGNE = parseInt(P['ordreSoigne'] || 1264, 10);
    function intentionDe(id) { return id === ORDRE_VISE ? 'vise' : (id === ORDRE_SOIGNE ? 'soigne' : null); }
    /** « Vise ça » : le coup à une cible qui vaut le plus sur elle (dégâts réels, faiblesse, élan). */
    function meilleurSur(s, e) {
        if (!e || !e.isEnemy || !e.isEnemy()) { return null; }
        var best = null, bs = -1;
        utilisables(s, COUPS).forEach(function (id) {
            var act = new Game_Action(s); act.setSkill(id);
            if (!act.isForOne()) { return; }
            var d = Math.min(e.hp, blesse(act, e)), v = d / e.mhp * 4;
            if (d >= e.hp) { v += 1; }
            if (e._sh > 0 && faiblesse(act, e)) { v += e._sh <= 1 ? 0.5 : 0.15; }
            if (e.isStateAffected(ETAT_ELAN) && d >= e.mhp * 0.15) { v += 0.8; }
            if (v > bs) { bs = v; best = id; }
        });
        return best;
    }
    /** « Soigne-le » : le moins cher qui rend ce qui manque, sinon le plus fort ; le souffle long pour trois blessés. */
    function soinPour(s, h) {
        if (!h || !h.isActor || !h.isActor()) { return null; }
        var blesses3 = $gameParty.aliveMembers().filter(function (m) { return m.actorId() !== FAMILIER && m.hp / m.mhp <= SEUIL_SOIN && soignable(m); });
        var tous = utilisables(s, SOIN_TOUS);
        if (blesses3.length >= 3 && blesses3.indexOf(h) >= 0 && tous.length) { return tous[0]; }
        var manque = h.mhp - h.hp + risque(h, menaces()), assez = null, fort = null, fv = -1;
        utilisables(s, SOIN_UN).forEach(function (id) {
            var act = new Game_Action(s); act.setSkill(id);
            var r = rendu(act, h), pm = s.skillMpCost($dataSkills[id]);
            if (r >= manque * 0.9 && (!assez || pm < s.skillMpCost($dataSkills[assez]))) { assez = id; }
            if (r > fv) { fv = r; fort = id; }
        });
        return assez || fort;
    }
    window.Seiryu.meilleurSur = function (e) { var a = lui(); return a ? meilleurSur(a, e) : null; };
    window.Seiryu.soinPour = function (h) { var a = lui(); return a ? soinPour(a, h) : null; };
    window.Seiryu.focus = function () { var f = $gameParty._seiryuFocus; return f === undefined ? null : f; };

    function donnerOrdre(ordre, cible) {
        var s = lui();
        if (!s || !window.Seiryu.present() || !s.isAlive() || !s.canMove()) {
            journal('\\C[8]✦ seiryu ne peut pas répondre.\\C[0]');
            annonce(elle() || s, '✦ seiryu ne répond pas', '#b0b0b0');
            return;
        }
        if (!obeit()) { return; }

        // « Protège-le »
        if (ordre.protege) {
            if (!cible || !cible.isActor || !cible.isActor() || cible === s) { return; }
            cible.addState(ETAT_AILE);
            if (cible.isStateAffected(ETAT_AILE)) {
                cible._stateTurns[ETAT_AILE] = TOURS_AILE;
                memoire().protections[cible.actorId()] = (memoire().protections[cible.actorId()] || 0) + 1;
                journal('\\C[23]✦ seiryu se place au-dessus de ' + cible.name() + '.\\C[0]');
                annonce(cible, '✦ seiryu au-dessus');
                gagner(1);
            }
            return;
        }

        var skill = $dataSkills[ordre.skill];
        if (!skill) { return; }
        // v1.6 (I3) — deux ordres disent une intention, pas un geste : « Vise ça »
        // (son meilleur coup sur CETTE cible, et il la garde les tours suivants),
        // « Soigne-le » (le soin qui sert : ni trop, ni trop peu ; le souffle long
        // si trois sont blessés). Étau, Unisson, Rends-le : exacts (« contrôle total »).
        var intention = PENSE && !window.Seiryu._sansPenser ? intentionDe(ordre.ordre) : null;
        if (intention) {
            var mieux = intention === 'vise' ? meilleurSur(s, cible) : soinPour(s, cible);
            if (mieux) { skill = $dataSkills[mieux]; }
            if (intention === 'vise' && cible && cible.isEnemy && cible.isEnemy()) { $gameParty._seiryuFocus = cible.index(); }
        }

        // ③ LIÉ : il peut refuser un coup quand quelqu'un est en train de tomber.
        if (palier() === 3 && !estSoin(skill)) {
            var urgents = trierBlesses(blesses(SEUIL_URGENCE));
            var soin = utilisables(s, SOIN_UN);
            if (urgents.length && soin.length) {
                journal('\\C[23]✦ seiryu : « pas maintenant — ' + urgents[0].name() + ' tombe. »\\C[0]');
                annonce(s, '✦ « Pas maintenant »'); annonce(urgents[0], '✦ seiryu vient');
                BattleManager.queueForceAction(s, soin[0], indexAllie(urgents[0]));
                return;
            }
        }

        if (!s.isLearnedSkill(skill.id) || !s.canUse(skill)) {
            journal('\\C[8]✦ seiryu ne sait pas encore faire ça — ou n\'a plus de quoi.\\C[0]');
            annonce(s, '✦ Ne sait pas encore', '#b0b0b0');
            return;
        }
        var idx = -1;                                   // au hasard, faute de mieux
        if (cible && estPourAllies(skill) && cible.isActor && cible.isActor()) { idx = indexAllie(cible); }
        else if (cible && !estPourAllies(skill) && cible.isEnemy && cible.isEnemy()) { idx = cible.index(); }
        if (estPourAllies(skill) && cible && cible.isActor && cible.isActor()) {
            memoire().protections[cible.actorId()] = (memoire().protections[cible.actorId()] || 0) + 1;
        }
        BattleManager.queueForceAction(s, skill.id, idx);
        gagner(1);
    }

    // Korrah ne frappe pas avec un ordre : elle commande. On ne laisse donc
    // PAS passer l'effet de sa propre action sur la cible.
    var _applyOrdre = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        var ordre = ordreDe(this);
        if (!ordre) { return _applyOrdre.call(this, target); }
        if (!this._ordreDonne) {
            this._ordreDonne = true;
            try { donnerOrdre(ordre, target); } catch (e) { }
        }
    };

    // « Protège-le » : tout coup CIBLÉ sur l'allié sous son aile, c'est lui qui
    // le prend — pas seulement quand l'allié est au bord de la mort, comme le
    // « Substitut » de MV.
    var _substitut = BattleManager.applySubstitute;
    BattleManager.applySubstitute = function (target) {
        var s = lui(), act = this._action;
        if (target && target.isActor && target.isActor() && target.isStateAffected(ETAT_AILE)
            && s && s !== target && s.isAlive() && s.canMove() && window.Seiryu.present()
            && act && act.subject() && act.subject().isEnemy && act.subject().isEnemy() && act.isForOne()) {
            if (this._logWindow) { this._logWindow.displaySubstitute(s, target); }
            return s;
        }
        return _substitut.call(this, target);
    };

    var _pcS = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function (command, args) {
        _pcS.call(this, command, args);
        if (String(command).toUpperCase() !== 'SEIRYU') { return; }
        var sub = String(args[0] || '').toLowerCase(), m = memoire();
        if (!m) { return; }
        if (sub === 'experience') { m.experience = Math.max(0, parseInt(args[1], 10) || 0); }
        else if (sub === 'palier') {
            var p = parseInt(args[1], 10);
            m.experience = p >= 3 ? PALIER_LIE : (p === 2 ? PALIER_DRESSE : 0);
        } else if (sub === 'oublier') { m.danger = {}; m.efficacite = {}; m.protections = {}; }
    };

    //=========================================================================
    // LES TROIS ORDRES
    //=========================================================================
    // Korrah lance l'ordre ; c'est la posture de seiryu qui change.
    var _applyGlobal = Game_Action.prototype.applyGlobal;
    Game_Action.prototype.applyGlobal = function () {
        _applyGlobal.call(this);
        var it = this.item();
        if (!it || !it.note) { return; }
        var m = /<\s*AvatarPosture\s*:\s*([^>]*)>/i.exec(it.note);
        // ⚠ Les métadonnées de MV gardent l'espace après le « : » (§7).
        if (!m) { return; }
        var p = String(m[1]).trim().toLowerCase();
        if (POSTURES.indexOf(p) < 0) { return; }
        window.Seiryu.posture(p);
        var dit = { libre: 'juge tout seul', agressif: 'frappe', garde: 'ne frappe plus — il couvre' };
        journal('\\C[23]✦ ' + (lui() ? lui().name() : 'seiryu') + ' ' + dit[p] + '.\\C[0]');
        annonce(lui(), '✦ ' + { libre: 'Libre', agressif: 'Il frappe', garde: 'Il couvre' }[p]);
    };

    //=========================================================================
    // v3 — IL TOMBE, IL SE REFORME ; SANS LUI, PAS D'HIVER
    //=========================================================================
    function absence() { return ($gameParty && $gameParty._seiryuAbsence) || null; }
    function bilan() { return ($gameParty && $gameParty._seiryuBilan) || null; }

    /** En combat, seiryu n'est pas là pour elle : à terre, ou jamais entré. */
    function sansLui() {
        if (!$gameParty || !$gameParty.inBattle() || !$gameParty._seiryuEntre) { return false; }
        var s = lui();
        return !s || s.isDead();
    }

    // Korrah ne peut plus lancer l'Hiver (ni donner d'ordre) tant qu'il manque.
    var _conditions = Game_BattlerBase.prototype.meetsSkillConditions;
    Game_BattlerBase.prototype.meetsSkillConditions = function (skill) {
        if (!_conditions.call(this, skill)) { return false; }
        if (skill && this.isActor && this.isActor() && this.actorId() === PORTEUSE
            && TYPES_LIES.indexOf(skill.stypeId) >= 0 && sansLui()) { return false; }
        return true;
    };

    function eteindre(s) {
        if (!s || s.isDead()) { return; }
        // ⚠ MV refuse de reposer un état retiré dans la même action
        //   (`_result.isStateRemoved`) : revenu à l'instant, il ne s'éteindrait
        //   pas avant la fin du tour. On vide son résultat, comme MV le fait
        //   avant chaque coup.
        s.clearResult();
        s._seiryuSEteint = true;              // ce n'est pas un coup : pas d'absence
        try { s.addState(s.deathStateId()); } finally { s._seiryuSEteint = false; }
    }

    function revenir(s, pct, texte) {
        s._seiryuRetour = true;
        try { s.removeState(s.deathStateId()); } finally { s._seiryuRetour = false; }
        s.setHp(Math.max(1, Math.floor(s.mhp * pct)));
        $gameParty._seiryuAbsence = null;
        journal('\\C[23]✦ ' + s.name() + ' ' + texte + '\\C[0]');
        annonce(s, '✦ Se reforme'); if (/Hiver/.test(texte)) { annonce(elle(), '❄ L\'Hiver revient'); }
    }

    // Tombé sous un coup (et pas éteint avec elle) : l'absence commence.
    var _ajoute = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        var vivant = this.isAlive();
        _ajoute.call(this, stateId);
        if (!vivant || !this.isDead() || !this.isActor() || this.actorId() !== FAMILIER) { return; }
        if (!$gameParty || !$gameParty.inBattle() || !$gameParty._seiryuEntre || this._seiryuSEteint) { return; }
        var t = $gameTroop.turnCount();
        $gameParty._seiryuAbsence = { depuis: t, retour: t + TOURS_ABSENCE, vu: null, fini: false };
        var b = bilan(); if (b) { b.morts++; }
        journal('\\C[8]✦ ' + this.name() + ' se dissipe — Korrah perd l\'Hiver. Il se reforme dans '
            + TOURS_ABSENCE + ' tour' + (TOURS_ABSENCE > 1 ? 's' : '') + '.\\C[0]');
        annonce(this, '✦ Se dissipe · ' + TOURS_ABSENCE + ' t.', '#b0b0b0');
        annonce(elle(), '❄ Plus d\'Hiver', '#b0b0b0');
    };

    // Rien ne le ramène avant l'heure : ni objet, ni sort, ni refresh qui
    // lui rendrait des PV (MV retire l'état de mort dès que hp > 0).
    var _retire = Game_Battler.prototype.removeState;
    Game_Battler.prototype.removeState = function (stateId) {
        if (this.isActor() && this.actorId() === FAMILIER && stateId === this.deathStateId()
            && !this._seiryuRetour && this.isDead() && absence() && $gameParty.inBattle()) {
            this._hp = 0;
            return;
        }
        return _retire.call(this, stateId);
    };

    /** Une fois par tour de combat : le compte à rebours de son retour. */
    function compterLesTours() {
        var a = absence();
        if (!a || !$gameParty.inBattle()) { return; }
        var s = lui();
        if (s && s.isAlive()) { $gameParty._seiryuAbsence = null; return; }   // relevé par d'autres voies
        var t = $gameTroop.turnCount();
        // ⚠ YEP_BattleEngineCore rappelle endTurn tant que les popups jouent :
        //   on ne compte qu'une fois par tour.
        if (a.vu === t) { return; }
        a.vu = t;
        var k = elle(), b = bilan();
        if (b && k && consciente(k)) { b.toursSansLui++; }
        if (t >= a.retour) { a.fini = true; return; }
        var reste = a.retour - t;
        journal('\\C[8]✦ seiryu se reforme… encore ' + reste + ' tour' + (reste > 1 ? 's' : '') + '.\\C[0]');
        annonce(elle(), '✦ seiryu · encore ' + reste + ' t.', '#b0b0b0');
    }

    // ⚠ Piège 3 : s'il survit au groupe entier, MV ne déclare pas la défaite.
    function verifierLeLien() {
        if (!$gameParty || !$gameParty.inBattle()) { return; }
        var s = lui(), k = elle();
        if (!s || !k || !$gameParty._seiryuEntre) { return; }
        if (TOMBE_AVEC && !consciente(k) && s.isAlive()) {
            journal('\\C[8]' + s.name() + " s'éteint avec elle.\\C[0]");
            annonce(s, '✦ S\'éteint avec elle', '#b0b0b0');
            eteindre(s);
            return;
        }
        if (consciente(k) && s.isDead()) {
            var a = absence();
            if (a && !a.fini) { return; }                // il n'a pas fini de se reformer
            if (a) { revenir(s, PV_RETOUR, 'se reforme — l\'Hiver revient à Korrah.'); }
            // elle rouvre les yeux : il revient, mais pas à pleine vie
            else { revenir(s, 0.25, 'revient avec elle.'); }
        }
    }
    var _finTour = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        try { compterLesTours(); verifierLeLien(); } catch (e) { }
        _finTour.call(this);
    };
    var _finAction = BattleManager.endAction;
    BattleManager.endAction = function () {
        try { verifierLeLien(); } catch (e) { }
        _finAction.call(this);
    };
})();

//#############################################################################
// AvatarDeKorrah
//#############################################################################
(function () {
    'use strict';

    var P = PluginManager.parameters('Korrah');
    var PORTEUSE = parseInt(P['acteurPorteuse'] || 2, 10);
    var FAMILIER = parseInt(P['acteurFamilier'] || 6, 10);
    var DX = parseFloat(P['decalageX'] || 78);
    var DY = parseFloat(P['decalageY'] || -46);
    var ECHELLE = parseFloat(P['echelle'] || 0.85);
    var FLOTTE = parseFloat(P['flottement'] || 5);
    var FONDU = Math.max(1, parseFloat(P['vitesseFondu'] || 8));

    function estLui(sp) {
        return !!(sp && sp._actor && sp._actor.actorId && sp._actor.actorId() === FAMILIER);
    }

    /** On borne sur la largeur réelle de l'image : elle décide, pas un réglage. */
    function borner(sp, x) {
        var demi = 32;
        var bm = sp._mainSprite ? sp._mainSprite.bitmap : null;
        if (bm && bm.width) { demi = (bm.width / 9) * Math.abs(sp.scale.x || 1) / 2; }
        var marge = 6;
        return Math.max(demi + marge, Math.min(Graphics.width - demi - marge, x));
    }

    //=========================================================================
    // ON LE SORT DU RANG
    //=========================================================================
    var _majActeurs = Spriteset_Battle.prototype.updateActors;
    Spriteset_Battle.prototype.updateActors = function () {
        _majActeurs.call(this);
        if (!$gameSystem.isSideView()) { return; }

        var porteuse = null, familier = null;
        this._actorSprites.forEach(function (sp) {
            if (estLui(sp)) { familier = sp; }
            else if (sp._actor && sp._actor.actorId && sp._actor.actorId() === PORTEUSE) { porteuse = sp; }
        });
        if (!familier) { return; }

        if (familier.scale.x !== ECHELLE) { familier.scale.x = ECHELLE; familier.scale.y = ECHELLE; }

        // Tombé, il s'efface ; reformé, il revient. (Une séquence d'action de
        // Yanfly qui règle elle-même l'opacité garde la main.)
        if (!familier._opacityChanging) {
            var voulue = (familier._actor && familier._actor.isDead()) ? 0 : 255;
            if (familier.opacity !== voulue) {
                familier.opacity = voulue > familier.opacity
                    ? Math.min(voulue, familier.opacity + FONDU) : Math.max(voulue, familier.opacity - FONDU);
            }
        }
        if (!porteuse) { return; }

        // ⚠ Piège 1 : `updateMove()` ramène le sprite vers son home à chaque
        // image. On déplace donc le HOME, pas la position — sinon il repart.
        if (familier._phaseVol === undefined) { familier._phaseVol = Math.random() * Math.PI * 2; }
        familier._phaseVol += 0.045;
        var x = borner(familier, porteuse.x + DX);
        var y = porteuse.y + DY + Math.sin(familier._phaseVol) * FLOTTE;
        familier.setHome(x, y);
    };

    //=========================================================================
    // DE QUOI LE MESURER SANS DEVINER
    //=========================================================================
    window.AvatarCorps = {
        sprite: function () {
            var sc = SceneManager._scene;
            if (!sc || !sc._spriteset || !sc._spriteset._actorSprites) { return null; }
            var t = sc._spriteset._actorSprites.filter(estLui);
            return t[0] || null;
        },
        spritePorteuse: function () {
            var sc = SceneManager._scene;
            if (!sc || !sc._spriteset || !sc._spriteset._actorSprites) { return null; }
            var t = sc._spriteset._actorSprites.filter(function (sp) {
                return sp._actor && sp._actor.actorId && sp._actor.actorId() === PORTEUSE;
            });
            return t[0] || null;
        },
        reglages: function () {
            return { porteuse: PORTEUSE, familier: FAMILIER, dx: DX, dy: DY,
                     echelle: ECHELLE, flottement: FLOTTE, fondu: FONDU };
        }
    };
})();

//#############################################################################
// LeFroidConfie
//#############################################################################
(function () {
    'use strict';

    var P = PluginManager.parameters('Korrah');
    var nb = function (k, d) { var v = P[k]; return (v === undefined || v === '' || isNaN(Number(v))) ? d : Number(v); };
    var PORTEUSE = nb('acteurPorteuse', 2), FAMILIER = nb('acteurFamilier', 6), TYPE_HIVER = nb('typeHiver', 6);
    var PAR_PM = nb('froidParPM', 1), PLAFOND = nb('plafond', 100), CHARGE = nb('charge', 25);
    var BONUS_SOIN = nb('bonusSoin', 1.25), BONUS_COUP = nb('bonusCoup', 1.5), TOURS_GARDE = nb('toursGarde', 1);
    var GARDES = String(P['gardes'] === undefined || P['gardes'] === '' ? '1261, 1262, 1252, 471' : P['gardes'])
        .split(',').map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x > 0; });
    var RENDS_LE = nb('rendsLe', 1254), ORDRE_RENDS_LE = nb('ordreRendsLe', 1258);
    var DIVISEUR = Math.max(1, nb('diviseurRendsLe', 50)), SEUIL_GELURE = nb('seuilGelure', 50);
    var SEUIL_SAISIE = nb('seuilSaisie', 60);
    var CHANGE = nb('competenceChange', 438), TOURS_PLACE = nb('toursPlace', 3);
    var ETAT_JAUGE = nb('etatJauge', 243), ETAT_SAISIE = nb('etatSaisie', 244), ETAT_PLACE = nb('etatPlace', 245);
    var ETAT_MORD = nb('etatMord', 246), ETAT_ENGOURDI = nb('etatEngourdi', 211), ETAT_GELURE = nb('etatGelure', 94);
    var GLACE = nb('elementGlace', 13);
    var BONUS_ENGOURDI = nb('bonusEngourdi', 50), TOURS_A_PLACE = nb('toursAPlace', 2);

    //=========================================================================
    // OUTILS
    //=========================================================================
    function lui() { return $gameActors ? $gameActors.actor(FAMILIER) : null; }
    function elle() {
        if (!$gameParty) { return null; }
        return $gameParty.members().filter(function (a) { return a.actorId() === PORTEUSE; })[0] || null;
    }
    function estActeur(b, id) { return !!(b && b.isActor && b.isActor() && b.actorId() === id); }
    function enCombat() { return !!($gameParty && $gameParty.inBattle()); }
    function tour() { return $gameTroop ? $gameTroop.turnCount() : 0; }
    /** seiryu est là pour recevoir le froid : entré au combat, et debout. */
    function laPourElle() {
        var s = lui();
        return !!(s && enCombat() && s.isAlive() && window.Seiryu && window.Seiryu.present());
    }
    function journal(txt) {
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w) { w.push('addText', txt); w.push('wait'); }
    }
    // Le journal est muet en vue de côté (SimpleMsgSideView ne garde aucune ligne) : ce qui doit se voir
    // flotte aussi au-dessus de qui le fait (2026-10-23 ; le journal reste, pour les bancs).
    function annonce(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, texte, couleur || '#9ad0ff'); }
    }
    function coutFroid(skill) {
        var m = skill && skill.meta && skill.meta.FroidConfie;
        if (m === undefined || m === true) { return 0; }
        return Math.max(0, parseInt(String(m).trim(), 10) || 0);
    }
    function estSoin(it) { return !!(it && it.damage && (it.damage.type === 3) && it.scope >= 7 && it.scope <= 11); }
    function estCoup(it) { return !!(it && it.damage && it.damage.type === 1 && it.scope >= 1 && it.scope <= 6); }
    function estGarde(it) { return !!(it && GARDES.indexOf(it.id) >= 0); }

    //=========================================================================
    // LA JAUGE
    //=========================================================================
    function jauge() { var s = lui(); return s ? (s._froidConfie || 0) : 0; }
    /** Pose la jauge, et ce que le joueur en voit : l'état et son compteur. */
    function poser(n) {
        var s = lui(); if (!s) { return 0; }
        n = Math.max(0, Math.min(PLAFOND, Math.floor(n || 0)));
        s._froidConfie = n;
        if (n > 0 && s.isAlive()) {
            // un état d'affichage : posé sans passer par le résultat du coup
            if (!s.isStateAffected(ETAT_JAUGE)) { s.addNewState(ETAT_JAUGE); s.resetStateCounts(ETAT_JAUGE); }
            if (s.setStateCounter) { s.setStateCounter(ETAT_JAUGE, n); }
        } else if (s.isStateAffected(ETAT_JAUGE)) {
            s.eraseState(ETAT_JAUGE);
            if (s.removeStateCounter) { s.removeStateCounter(ETAT_JAUGE); }
        }
        if (enCombat() && BattleManager.refreshStatus) { BattleManager.refreshStatus(); }
        return n;
    }

    window.FroidConfie = {
        jauge: jauge,
        poser: poser,
        reglages: function () {
            return { froidParPM: PAR_PM, plafond: PLAFOND, charge: CHARGE, bonusSoin: BONUS_SOIN, bonusCoup: BONUS_COUP,
                     gardes: GARDES.slice(), toursGarde: TOURS_GARDE, diviseurRendsLe: DIVISEUR, seuilGelure: SEUIL_GELURE,
                     seuilSaisie: SEUIL_SAISIE, toursPlace: TOURS_PLACE, bonusEngourdi: BONUS_ENGOURDI, toursAPlace: TOURS_A_PLACE };
        }
    };

    // Chaque combat repart de zéro.
    var _setup = BattleManager.setup;
    BattleManager.setup = function (troopId, canEscape, canLose) {
        _setup.call(this, troopId, canEscape, canLose);
        var s = lui();
        if (s) { s._froidConfie = 0; s._froidToutRendre = null; if (s.isStateAffected(ETAT_JAUGE)) { s.eraseState(ETAT_JAUGE); } }
        $gameParty._froidOrdre = null;
    };

    //=========================================================================
    // KORRAH CONFIE — et Le Froid Rendu demande la jauge
    //=========================================================================
    var _paie = Game_BattlerBase.prototype.paySkillCost;
    Game_BattlerBase.prototype.paySkillCost = function (skill) {
        var sienne = estActeur(this, PORTEUSE) && enCombat() && skill && (skill.stypeId === TYPE_HIVER || balise(skill, 'ConfieFroid'));
        var pm = sienne ? this.skillMpCost(skill) : 0;
        _paie.call(this, skill);
        if (!sienne) { return; }
        var exige = coutFroid(skill);
        if (exige > 0) {
            poser(jauge() - exige);
            journal('\\C[23]❄ ' + (lui() ? lui().name() : 'seiryu') + ' lui rend tout le froid confié.\\C[0]');
            annonce(this, '❄ Tout le froid rendu · ' + exige);
        }
        var gain = Math.floor(pm * PAR_PM);
        if (gain > 0 && laPourElle()) {
            var avant = jauge(), apres = poser(avant + gain);
            if (apres > avant) {
                journal('\\C[23]❄ ' + this.name() + ' confie ' + (apres - avant) + ' de froid à ' + lui().name()
                    + ' (' + apres + '/' + PLAFOND + ').\\C[0]');
                annonce(lui(), '❄ Confié +' + (apres - avant) + ' · ' + apres + '/' + PLAFOND);
            }
        }
    };

    var _conditions = Game_BattlerBase.prototype.meetsSkillConditions;
    Game_BattlerBase.prototype.meetsSkillConditions = function (skill) {
        if (!_conditions.call(this, skill)) { return false; }
        var exige = coutFroid(skill);
        if (exige > 0 && estActeur(this, PORTEUSE)) { return laPourElle() && jauge() >= exige; }
        return true;
    };

    //=========================================================================
    // SEIRYU DÉPENSE — décidé au premier coup de chaque action
    //=========================================================================
    function decider(action) {
        action._froidCharge = 0;
        var s = lui(), it = action.item(), n = jauge();
        if (!s || !it || n <= 0) { return; }
        // « Rends-le » : sur l'ordre de Korrah, tout part
        if (it.id === RENDS_LE && s._froidToutRendre === tour()) {
            s._froidToutRendre = null;
            action._froidCharge = n; action._froidTout = true;
            poser(0);
            journal('\\C[23]❄ ' + s.name() + ' rend tout le froid confié (' + n + ').\\C[0]');
            annonce(s, '❄ Rends-le · tout le froid (' + n + ')');
            return;
        }
        if (n < CHARGE || !(estSoin(it) || estGarde(it) || estCoup(it))) { return; }
        action._froidCharge = CHARGE;
        poser(n - CHARGE);
        journal('\\C[23]❄ ' + s.name() + ' dépense ' + CHARGE + ' de froid (' + jauge() + '/' + PLAFOND + ').\\C[0]');
        annonce(s, '❄ Chargé · ' + jauge() + '/' + PLAFOND);
    }

    // Les coups chargés sont de glace — pour les dégâts (YEP_ElementCore)
    // comme pour la brisure des boucliers (AstfglSCB lit getItemElements).
    var _elements = Game_Action.prototype.getItemElements;
    if (_elements) {
        Game_Action.prototype.getItemElements = function () {
            if (this._froidCharge && estCoup(this.item())) { return [GLACE]; }
            return _elements.call(this);
        };
    }
    var _taux = Game_Action.prototype.calcElementRate;
    Game_Action.prototype.calcElementRate = function (target) {
        if (this._froidCharge && estCoup(this.item()) && !_elements) { return target.elementRate(GLACE); }
        return _taux.call(this, target);
    };

    var _valeur = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _valeur.call(this, target, critical);
        var c = this._froidCharge, it = this.item();
        if (!c || !it) { return v; }
        if (this._froidTout) { return Math.round(v * (1 + c / DIVISEUR)); }
        if (estSoin(it)) { return Math.round(v * BONUS_SOIN); }
        if (estCoup(it)) { return Math.round(v * BONUS_COUP); }
        return v;
    };

    /** Une garde chargée dure plus, et le froid mord qui frappe là. */
    function allonger(target, it) {
        var duree = 0;
        it.effects.forEach(function (e) {
            if (e.code !== Game_Action.EFFECT_ADD_STATE || !target.isStateAffected(e.dataId)) { return; }
            target._stateTurns[e.dataId] = (target._stateTurns[e.dataId] || 0) + TOURS_GARDE;
            duree = Math.max(duree, target._stateTurns[e.dataId]);
        });
        if (!duree) { duree = TOURS_GARDE; }        // « Torse Gardien » : il se tient, rien d'autre
        target.addState(ETAT_MORD);
        if (target.isStateAffected(ETAT_MORD)) { target._stateTurns[ETAT_MORD] = duree; }
    }

    //=========================================================================
    // LE FROID REVIENT — seiryu tombe sous un coup, chargé
    //=========================================================================
    function rendreAElle(froid) {
        var k = elle();
        if (!k || !k.isAlive()) { return; }
        k.addState(ETAT_ENGOURDI);
        var saisie = froid >= SEUIL_SAISIE;
        if (saisie) {
            // un seul tour perdu : celui-ci si elle n'a pas encore joué, sinon le suivant
            var joue = !!(BattleManager._performedBattlers && BattleManager._performedBattlers.indexOf(k) >= 0);
            k.addState(ETAT_SAISIE);
            if (k.isStateAffected(ETAT_SAISIE)) { k._stateTurns[ETAT_SAISIE] = joue ? 2 : 1; }
        }
        journal('\\C[8]❄ Le froid confié revient sur ' + k.name() + ' (' + froid + ')'
            + (saisie ? ' — elle ne bouge plus.' : '.') + '\\C[0]');
        annonce(k, saisie ? '❄ Le froid revient · Saisie !' : '❄ Le froid revient · ' + froid, saisie ? '#ff8080' : '#9ad0ff');
    }

    var _ajoute = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        var sien = estActeur(this, FAMILIER), vivant = sien && this.isAlive();
        var eteint = sien && !!this._seiryuSEteint;
        _ajoute.call(this, stateId);
        if (!vivant || !this.isDead() || !enCombat()) { return; }
        var froid = this._froidConfie || 0;
        this._froidConfie = 0;
        this._froidToutRendre = null;
        if (!eteint && froid > 0) { rendreAElle(froid); }
    };

    //=========================================================================
    // CHANGE — elle prend sa place, et ce qui allait avec
    //=========================================================================
    // Ce que les ENNEMIS ont posé sur chacun : c'est ça, « ce qui allait avec ».
    function noterLesCoups(action, target) {
        var u = action.subject();
        if (!u || !u.isEnemy || !u.isEnemy() || !target || !target.isActor || !target.isActor()) { return; }
        var r = target.result();
        target._froidSubis = target._froidSubis || { etats: {}, baisses: {} };
        (r.addedStates || []).forEach(function (id) { target._froidSubis.etats[id] = true; });
        (r.addedDebuffs || []).forEach(function (p) { target._froidSubis.baisses[p] = true; });
    }

    function reprendreLeFardeau(k, x) {
        var subis = x._froidSubis || { etats: {}, baisses: {} }, n = 0;
        x._states.slice().forEach(function (id) {
            if (!subis.etats[id] || id === x.deathStateId()) { return; }
            var tours = x._stateTurns[id];
            k.addState(id);
            if (k.isStateAffected(id)) {
                k._stateTurns[id] = tours;
                k._froidSubis = k._froidSubis || { etats: {}, baisses: {} };
                k._froidSubis.etats[id] = true;
            }
            x.removeState(id);
            n++;
        });
        for (var p = 0; p < 8; p++) {
            if (!subis.baisses[p] || !(x._buffs[p] < 0)) { continue; }
            var niveaux = -x._buffs[p], duree = x._buffTurns[p];
            for (var i = 0; i < niveaux; i++) { k.addDebuff(p, duree); }
            k._froidSubis = k._froidSubis || { etats: {}, baisses: {} };
            k._froidSubis.baisses[p] = true;
            x.eraseBuff(p);
            n++;
        }
        x._froidSubis = { etats: {}, baisses: {} };
        k.refresh(); x.refresh();
        return n;
    }

    function changer(k, x) {
        if (!x || x === k || !x.isAlive()) { return; }
        if (!estActeur(x, FAMILIER)) {
            var acs = $gameParty._actors, i = acs.indexOf(k.actorId()), j = acs.indexOf(x.actorId());
            if (i >= 0 && j >= 0) {
                if (!$gameParty._froidOrdre) {
                    $gameParty._froidOrdre = acs.filter(function (id) { return id !== FAMILIER; });
                }
                acs[i] = x.actorId(); acs[j] = k.actorId();
            }
        }
        var repris = reprendreLeFardeau(k, x);
        // elle ne tient qu'une place à la fois
        $gameParty.members().forEach(function (m) { if (m !== x && m.isStateAffected(ETAT_PLACE)) { m.eraseState(ETAT_PLACE); } });
        x.addState(ETAT_PLACE);
        if (x.isStateAffected(ETAT_PLACE)) { x._stateTurns[ETAT_PLACE] = TOURS_PLACE; }
        journal('\\C[23]🔄 Change — ' + k.name() + ' prend la place de ' + x.name()
            + (repris ? ', et ce qui allait avec.' : '.') + '\\C[0]');
        annonce(k, '🔄 À la place de ' + x.name(), '#b8e0ff');
        if (repris) { annonce(x, '🔄 Délivré', '#b8e0ff'); }
        if (BattleManager.refreshStatus) { BattleManager.refreshStatus(); }
    }

    // Tout coup ennemi CIBLÉ sur l'allié dont elle a pris la place la frappe, elle.
    var _substitut = BattleManager.applySubstitute;
    BattleManager.applySubstitute = function (target) {
        var k = elle(), act = this._action;
        if (target && target.isActor && target.isActor() && target.isStateAffected(ETAT_PLACE)
            && k && k !== target && k.isAlive() && k.canMove()
            && act && act.subject() && act.subject().isEnemy && act.subject().isEnemy() && act.isForOne()) {
            if (this._logWindow) { this._logWindow.displaySubstitute(k, target); }
            return k;
        }
        return _substitut.call(this, target);
    };

    // L'ordre du groupe est rendu à la fin du combat : la carte ne change pas de chef.
    var _fin = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        _fin.call(this, result);
        var avant = $gameParty._froidOrdre;
        if (!avant) { return; }
        var cur = $gameParty._actors;
        $gameParty._actors = avant.filter(function (id) { return cur.indexOf(id) >= 0; })
            .concat(cur.filter(function (id) { return avant.indexOf(id) < 0; }));
        $gameParty._froidOrdre = null;
        if ($gamePlayer) { $gamePlayer.refresh(); }
    };

    var _debut = Game_Actor.prototype.onBattleStart;
    Game_Actor.prototype.onBattleStart = function () {
        _debut.call(this);
        this._froidSubis = { etats: {}, baisses: {} };
    };

    //=========================================================================
    // LE COUP — tout passe par ici
    //=========================================================================
    var _apply = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        var u = this.subject(), it = this.item();
        // « Rends-le » : Korrah donne l'ordre, la prochaine « Ce Que Le Froid Garde » vide tout
        if (estActeur(u, PORTEUSE) && this.isSkill() && it && it.id === ORDRE_RENDS_LE && lui()) {
            lui()._froidToutRendre = tour();
        }
        if (estActeur(u, FAMILIER) && enCombat() && this._froidCharge === undefined) { decider(this); }
        _apply.call(this, target);
        if (!enCombat() || !target) { return; }
        noterLesCoups(this, target);
        var r = target.result();
        // CHANGE
        if (estActeur(u, PORTEUSE) && this.isSkill() && it && it.id === CHANGE && !this._changeFait
            && target.isActor && target.isActor() && target !== u) {
            this._changeFait = true;
            changer(u, target);
        }
        // seiryu chargé
        if (this._froidCharge) {
            if (this._froidTout) {
                if (r.isHit()) {
                    if (this._froidCharge >= SEUIL_GELURE) { target.addState(ETAT_GELURE); }
                    if (this._froidCharge >= PLAFOND) { target.addState(ETAT_ENGOURDI); }
                }
            } else if (estCoup(it)) {
                if (r.isHit() && r.hpDamage > 0) { target.addState(ETAT_ENGOURDI); }
            } else if (estGarde(it)) {
                allonger(target, it);
            }
        }
        // le froid mord : qui frappe un protégé chargé s'engourdit
        if (u && u.isEnemy && u.isEnemy() && target.isActor && target.isActor() && target.isStateAffected(ETAT_MORD)
            && r.isHit() && r.hpDamage > 0 && !this._froidMordu && u.isAlive()) {
            this._froidMordu = true;
            u.addState(ETAT_ENGOURDI);
            journal('\\C[23]❄ Le froid mord ' + u.name() + '.\\C[0]');
            annonce(u, '❄ Le froid mord');
        }
    };

    //=========================================================================
    // SES CAPACITÉS (v1.1) — chacune parle à seiryu
    //=========================================================================
    function balise(it, nom) { return !!(it && it.meta && it.meta[nom] !== undefined); }

    // <SurEngourdi> : plus fort sur un ennemi ❄ engourdi (par le froid de seiryu, Ralentir…)
    var _valeurCapacite = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _valeurCapacite.call(this, target, critical);
        if (v > 0 && estActeur(this.subject(), PORTEUSE) && balise(this.item(), 'SurEngourdi')
            && target && target.isStateAffected(ETAT_ENGOURDI)) {
            annonce(target, '❄ Sur l\'engourdi ×' + String(1 + BONUS_ENGOURDI / 100).replace('.', ','));
            return Math.round(v * (1 + BONUS_ENGOURDI / 100));
        }
        return v;
    };

    var _applyCapacite = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _applyCapacite.call(this, target);
        var u = this.subject(), it = this.item();
        if (!estActeur(u, PORTEUSE) || !enCombat() || !target || !this.isSkill()) { return; }
        // <ADeux> : ce qu'elle se donne, seiryu l'a aussi (une fois par action)
        if (balise(it, 'ADeux') && target === u && !this._aDeuxFait && laPourElle()) {
            this._aDeuxFait = true;
            var s = lui();
            s.clearResult();
            _applyCapacite.call(this, s);          // la chaîne d'avant : pas de récursion ici
            journal('\\C[23]❄ ' + s.name() + ' en profite aussi.\\C[0]');
            annonce(s, '❄ À deux');
        }
        // <APlace> : elle prend sa place — les coups ciblés sur lui la frappent
        if (balise(it, 'APlace') && target.isActor && target.isActor() && target !== u && target.isAlive()) {
            $gameParty.members().forEach(function (m) { if (m !== target && m.isStateAffected(ETAT_PLACE)) { m.eraseState(ETAT_PLACE); } });
            target.addState(ETAT_PLACE);
            if (target.isStateAffected(ETAT_PLACE)) {
                target._stateTurns[ETAT_PLACE] = TOURS_A_PLACE;
                journal('\\C[23]🔄 ' + u.name() + ' prend la place de ' + target.name() + '.\\C[0]');
                annonce(target, '🔄 ' + u.name() + ' prend sa place', '#b8e0ff');
            }
        }
        // <SeiryuSuit> : on retient la cible ; il frappe quand son action à elle est finie
        if (balise(it, 'SeiryuSuit') && target.isEnemy && target.isEnemy()) { u._seiryuSuit = target; }
        // <ReprendFroid> : elle reprend du froid à seiryu (une fois par action), et le coup engourdit
        if (balise(it, 'ReprendFroid') && target.isEnemy && target.isEnemy()) {
            if (this._reprisFroid === undefined) {
                this._reprisFroid = laPourElle() && jauge() >= CHARGE;
                if (this._reprisFroid) {
                    poser(jauge() - CHARGE);
                    journal('\\C[23]❄ ' + u.name() + ' reprend ' + CHARGE + ' de froid à ' + lui().name()
                        + ' (' + jauge() + '/' + PLAFOND + ').\\C[0]');
                    annonce(u, '❄ Reprend ' + CHARGE + ' de froid');
                }
            }
            var rr = target.result();
            if (this._reprisFroid && rr.isHit() && rr.hpDamage > 0 && target.isAlive()) { target.addState(ETAT_ENGOURDI); }
        }
    };

    /** seiryu suit le coup : son coup chargé, sur la même cible, sans prendre son tour. */
    function suivre(k) {
        var e = k._seiryuSuit, s = lui();
        k._seiryuSuit = null;
        if (!e || !e.isAlive() || $gameTroop.members().indexOf(e) < 0) { return; }   // un ennemi d'un autre combat : rien
        if (!laPourElle() || !s.canMove() || jauge() < CHARGE) { return; }
        var act = new Game_Action(s);
        act.setAttack();
        e.clearResult();
        act.apply(e);                              // decider : CHARGE de froid, glace × bonusCoup, engourdit
        var r = e.result();
        e.startDamagePopup();
        if (e.isDead()) { e.performCollapse(); }
        journal('\\C[23]❄ ' + s.name() + ' suit le coup' + (r.isHit() ? ' : ' + r.hpDamage + ' dégâts.' : ', et manque.') + '\\C[0]');
        annonce(s, '❄ Suit le coup');
        if (BattleManager.refreshStatus) { BattleManager.refreshStatus(); }
    }
    var _finAction = BattleManager.endAction;
    BattleManager.endAction = function () {
        var k = this._subject;
        if (estActeur(k, PORTEUSE) && k._seiryuSuit) { suivre(k); }
        _finAction.call(this);
    };

    window.FroidConfie.suivre = suivre;            // pour un banc

    //=========================================================================
    // À L'ÉCRAN — seiryu est le cinquième : sa rangée de statut est hors de la
    // fenêtre (4 rangées). Sa vie et son froid s'écrivent donc sur la ligne du
    // Pacte et du livre, à droite ; s'il se reforme, combien de tours encore.
    //=========================================================================
    function ligneSeiryu() {
        var s = lui();
        if (!s || !enCombat() || $gameParty.battleMembers().indexOf(s) < 0) { return ''; }
        if (s.isDead()) {
            var a = $gameParty._seiryuAbsence, n = a && !a.fini ? Math.max(1, a.retour - tour()) : 0;
            return n ? s.name() + ' se reforme · ' + n + ' t.' : s.name() + ' · à terre';
        }
        return s.name() + ' · ' + s.hp + ' PV · ❄ ' + jauge();
    }
    function Window_Seiryu() { this.initialize.apply(this, arguments); }
    Window_Seiryu.prototype = Object.create(Window_Base.prototype);
    Window_Seiryu.prototype.constructor = Window_Seiryu;
    Window_Seiryu.prototype.initialize = function (x, y, largeur) {
        Window_Base.prototype.initialize.call(this, x, y, largeur, this.fittingHeight(1));
        this.opacity = 0; this._cle = null;
    };
    Window_Seiryu.prototype.visibleDansLeStatut = function () {
        var sw = SceneManager._scene && SceneManager._scene._statusWindow, s = lui();
        if (!sw || !s || !sw.topRow) { return false; }
        var i = $gameParty.battleMembers().indexOf(s);
        return i >= sw.topRow() && i < sw.topRow() + sw.maxPageRows();
    };
    // v1.0 de Korrah.js (JOKO, 2026-12-06 : « F1 Un plugin par héros ») : une seule ligne — sa vie s'écrit dans
    // celle de Korrah (plus bas) ; celle-ci se tait (gardée : on la nomme ailleurs).
    function uneLigneK() {
        var f = function (k) { return String(P[k] === undefined || P[k] === '' ? 'true' : P[k]) !== 'false'; };
        return f('uneLigne') && f('ligneKorrah');
    }
    Window_Seiryu.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        var t = this.visibleDansLeStatut() || uneLigneK() ? '' : ligneSeiryu(), s = lui();
        var cle = t + '/' + (s && s.hp < s.mhp / 4 ? 1 : 0);
        if (cle === this._cle) { return; }
        this._cle = cle;
        this.contents.clear();
        if (!t) { return; }
        this.contents.fontSize = 17;
        this.contents.outlineColor = 'rgba(0,0,0,0.9)';
        this.changeTextColor(s.isDead() ? '#b0b0b0' : (s.hp < s.mhp / 4 ? '#ff8080' : (jauge() >= CHARGE ? '#9ad0ff' : '#ffffff')));
        this.drawText(t, 4, 2, this.contentsWidth() - 8, 'right');
        this.resetTextColor();
    };
    var _fenetres = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetres.call(this);
        // à droite du livre d'Aël (sa fenêtre : 300-630), sur la ligne du Pacte
        var sw = this._statusWindow, y = sw ? sw.y - 56 : Graphics.boxHeight - 240, x = 612;
        this._fenetreSeiryu = new Window_Seiryu(x, y, Graphics.boxWidth - x);
        this.addChild(this._fenetreSeiryu);
    };
    window.FroidConfie.ligneSeiryu = ligneSeiryu;  // pour un banc

    //=========================================================================
    // v1.3 — CE QUE KORRAH FAIT SE VOIT (K1-K4)
    // JOKO, le 2026-12-06 : « le truc que t'as fait pour Vesper, fais-le pour Cora »,
    // puis, sur les pistes : K1 sa ligne, K2 les signes dans sa liste, K3 + K4
    // l'engourdi et le froid annoncés. Rien ne change au combat : on montre.
    //=========================================================================
    function oui(k) { return String(P[k] === undefined || P[k] === '' ? 'true' : P[k]) !== 'false'; }
    var LIGNE_K = oui('ligneKorrah'), SIGNES_K = oui('signesKorrah'), ENCAISSE_LIGNE = oui('encaisseDansLaLigne');
    var ENGOURDI_VOIT = oui('engourdiSeVoit'), FROID_ANNONCE = oui('froidAnnonce');
    function virgule(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
    function mvt() { return window.LeMouvement || null; }
    /** La tête en l'air de LeMouvement : { de(b), rate, bonus, etat, visee(b, it) }, ou null. */
    function tete() { var m = mvt(); return m && m.tete ? m.tete : null; }
    function engourdis() {
        return $gameTroop ? $gameTroop.aliveMembers().filter(function (e) { return e.isStateAffected(ETAT_ENGOURDI); }) : [];
    }
    /** Il part vraiment : la jauge, et le reste de son prix (Le Froid Rendu demande aussi 100 PT), sa recharge… */
    function pretAPartir(k, sk) { return !!(k && sk && k.meetsSkillConditions(sk)); }
    /** La plus petite compétence <FroidConfie: N> qu'elle connaît (Le Froid Rendu), ou null. */
    function froidRendu(k) {
        var l = k ? k.skills().filter(function (sk) { return coutFroid(sk) > 0; }) : [];
        l.sort(function (x, y) { return coutFroid(x) - coutFroid(y); });
        return l[0] || null;
    }

    // ── K4 : la jauge pleine se dit une fois ─────────────────────────────────
    function veilleFroid(n) {
        var s = lui(), k = elle();
        if (!FROID_ANNONCE || !s || !enCombat()) { return; }
        var fr = froidRendu(k), pret = !!(fr && k.isAlive() && n >= coutFroid(fr) && pretAPartir(k, fr));
        if (pret && !s._froidPretDit) {
            annonce(k, '❄ ' + fr.name + ' est prêt', '#80e0ff');
            journal('\\C[23]❄ ' + fr.name + ' est prêt.\\C[0]');
        }
        s._froidPretDit = pret;
    }
    var _poserVeille = poser;
    poser = function (n) { var r = _poserVeille(n); veilleFroid(r); return r; };
    window.FroidConfie.poser = poser;
    var _setupVeille = BattleManager.setup;
    BattleManager.setup = function () {
        _setupVeille.apply(this, arguments);
        var s = lui(); if (s) { s._froidPretDit = false; }
    };

    // ── K1 : la ligne de Korrah ──────────────────────────────────────────────
    function morceauxKorrah(k) {
        var m = [], s = lui(), M = mvt(), T = tete();
        if (s && $gameParty.battleMembers().indexOf(s) >= 0) {
            if (s.isDead()) {
                var a = $gameParty._seiryuAbsence, n = a && !a.fini ? Math.max(1, a.retour - tour()) : 0;
                m.push({ t: '❄ ' + s.name() + (n ? ' se reforme · ' + n + ' t.' : ' · à terre'), c: '#b0b0b0' });
            } else {
                var j = jauge(), fr = froidRendu(k);
                // sa vie, quand sa rangée de statut est hors de l'écran (avant : sa propre ligne)
                if (uneLigneK() && !Window_Seiryu.prototype.visibleDansLeStatut.call(null)) {
                    m.push({ t: s.name() + ' ' + s.hp + ' PV', c: s.hp < s.mhp / 4 ? '#ff8080' : '#ffffff' });
                }
                // JOKO, le 2026-12-06 : « pas utiliser trop d'indications sur l'écran » — le chiffre et ses crans
                m.push({ t: '❄ ' + j, c: j >= CHARGE ? '#9ad0ff' : '#ffffff', barre: j });
                // v1.5 (S3) : ce qu'il a pris pour l'équipe, ce combat
                var bil = $gameParty._seiryuBilan;
                if (ENCAISSE_LIGNE && bil && bil.encaisse > 0) { m.push({ t: '🛡 ' + bil.encaisse, c: '#c8d8ff' }); }
                if (fr && j >= coutFroid(fr) && pretAPartir(k, fr)) { m.push({ t: fr.name + ' prêt', c: '#80e0ff' }); }
            }
        }
        // la tête en l'air est là tout le combat : on ne dit que quand elle est concentrée
        // v1.4 : sa jauge de concentration (« 🎯 7 · Distraite »), et son plan (« 🧠 brise ») — la section « Sa tête »
        var tete4 = window.KorrahTete && KorrahTete.morceaux ? KorrahTete.morceaux(k) : null;
        if (tete4) { tete4.forEach(function (x) { m.push(x); }); }
        else if (T && T.de(k) && k.isStateAffected(T.etat)) { m.push({ t: '🎯 Concentrée', c: '#ffd84a' }); }
        var v = M ? M.posture(k) : '';
        if (v) {
            var g = M.geste || 3, f = Math.min(g, M.flux(k)), p = '';
            for (var i = 0; i < g; i++) { p += i < f ? '●' : '○'; }
            m.push({ t: '◆ ' + (M.nomVoie(v) || v) + ' ' + p, c: M.couleurVoie(v) });
        }
        return m;
    }
    var BARRE = 56;                                  // la jauge dessinée après « ❄ seiryu 60 »
    function Window_Korrah() { this.initialize.apply(this, arguments); }
    Window_Korrah.prototype = Object.create(Window_Base.prototype);
    Window_Korrah.prototype.constructor = Window_Korrah;
    Window_Korrah.prototype.initialize = function (x, y, largeur) {
        Window_Base.prototype.initialize.call(this, x, y, largeur, this.fittingHeight(1));
        this.opacity = 0; this._cle = null;
    };
    Window_Korrah.prototype.texte = function () {
        var k = elle();
        if (!LIGNE_K || !k || $gameParty.battleMembers().indexOf(k) < 0) { return ''; }
        return morceauxKorrah(k).map(function (x) { return x.t; }).join(' · ');
    };
    Window_Korrah.prototype.refresh = function () {
        this.contents.clear();
        var k = elle();
        if (!this._cle || !k) { return; }
        var m = morceauxKorrah(k), self = this, sep = ' · ', la = this.contentsWidth(), taille = 16;
        this.contents.outlineColor = 'rgba(0,0,0,0.9)';
        this.contents.fontSize = taille;
        var largeur = function () {
            return m.reduce(function (w, x, i) { return w + self.textWidth(x.t) + (x.barre !== undefined ? BARRE + 6 : 0) + (i ? self.textWidth(sep) : 0); }, 0);
        };
        while (taille > 12 && largeur() > la - 8) { taille--; self.contents.fontSize = taille; }
        var x = Math.max(4, la - 4 - largeur());       // à droite, sous les héros
        this._gaucheTexte = x;                         // la ligne de ludwing, sur la même rangée à gauche, s'arrête avant
        m.forEach(function (it, i) {
            if (i > 0) { self.changeTextColor('#c0c0c0'); self.drawText(sep, x, 0, la - x, 'left'); x += self.textWidth(sep); }
            self.changeTextColor(it.c);
            self.drawText(it.t, x, 0, Math.max(0, la - x), 'left');
            x += self.textWidth(it.t);
            if (it.barre !== undefined) {
                // la jauge en crans de `charge` : un cran plein, c'est une action chargée de seiryu
                var crans = Math.max(1, Math.round(PLAFOND / CHARGE)), lc = Math.floor((BARRE - (crans - 1) * 2) / crans);
                for (var c = 0; c < crans; c++) {
                    var cx = x + 6 + c * (lc + 2), rempli = Math.max(0, Math.min(1, (it.barre - c * CHARGE) / CHARGE));
                    self.contents.fillRect(cx, 13, lc, 10, 'rgba(0,0,0,0.6)');
                    if (rempli > 0) { self.contents.gradientFillRect(cx, 13, Math.round(lc * rempli), 10, '#2a6aa0', rempli >= 1 ? '#bfe8ff' : '#6aa8d8', false); }
                }
                x += BARRE + 6;
            }
        });
        this.resetTextColor();
    };
    Window_Korrah.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        // effacée sous la liste des capacités ou des objets, et sur l'écran de victoire (comme les autres lignes)
        var sc = SceneManager._scene, haut = Infinity, self = this;
        if (sc) { [sc._skillWindow, sc._itemWindow].forEach(function (f) { if (f && f.visible && f.openness > 0) { haut = Math.min(haut, f.y); } }); }
        this.visible = !(sc && sc._victoryTitleWindow) && this.y + this.padding + 36 <= haut;
        var k = elle(), t = this.texte();
        if (t) { veilleFroid(jauge()); }               // le prix d'à côté (les PT) peut arriver après la jauge
        var cle = t ? t + '/' + jauge() + '/' + (k ? k.isStateAffected(ETAT_ENGOURDI) : '') : '';
        if (cle === this._cle) { return; }
        this._cle = cle;
        self.refresh();
    };
    var _fenetresK = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetresK.call(this);
        // une ligne au-dessus de celle de Vesper (Style, Colère) et de la phrase, à droite : sous les héros
        var co = this._fenetreColere, sw = this._statusWindow;
        var y = co ? co.y - 34 : (sw ? sw.y - 124 : Graphics.boxHeight - 304), x = Graphics.boxWidth - 600;
        this._fenetreKorrah = new Window_Korrah(x, y, 600);
        this.addChild(this._fenetreKorrah);
    };

    // ── K2 : dans sa liste, ce que chaque technique fait au froid, à seiryu, à sa tête ──
    var ETIQ_FLUX = { posture: '◆ posture', pas: '+1 flux', pense: '+1 flux', geste: '✦ juste', repete: '✗ casse le flux',
                      rompt: '✗ rompt la posture', final: '⚑ tout le flux', reprise: '↻ reprise' };
    function phraseFlux(p, M) {
        var v = M.nomVoie(p.voie) || p.voie;
        switch (p.genre) {
            case 'posture': return '◆ Posture : ' + v + (p.apres ? ' · avec élan' : '');
            case 'pas': return '◆ ' + v + ' · flux ' + p.flux + ' → ' + p.apres + ' · ×' + virgule(p.mult);
            case 'pense': return '✎ Penser juste · flux ' + p.flux + ' → ' + p.apres + ' · ×' + virgule(p.mult);
            case 'geste': return (p.voie ? '✦ GESTE JUSTE' : '✦ PENSER JUSTE') + ' ×' + virgule(p.mult);
            case 'repete': return '↺ Déjà faite : le flux retombe · ×' + virgule(p.mult);
            case 'rompt': return '✗ Hors du corps : la posture se rompt';
            case 'final': return '⚑ Final : tout le flux · ×' + virgule(p.mult);
            case 'reprise': return '↻ Reprise · ×' + virgule(p.mult);
        }
        return '';
    }
    /** Ce que la technique fera si elle part maintenant : [{ t (la liste), c (couleur), aide, ton }]. */
    function signesKorrah(k, it) {
        if (!SIGNES_K || !enCombat() || !estActeur(k, PORTEUSE) || !it || !DataManager.isSkill(it)) { return []; }
        var r = [], s = lui(), j = jauge(), la = laPourElle(), T = tete(), M = mvt();
        // « Rends-le » : ce que vaut la jauge, là
        if (it.id === ORDRE_RENDS_LE) {
            if (la && j > 0) {
                var x = 1 + j / DIVISEUR, gel = j >= SEUIL_GELURE;
                r.push({ t: '❄ ×' + virgule(x) + (gel ? ' · Gelure' : ''), c: '#80e0ff', ton: 23,
                         aide: '❄ Rends-le : tout le froid (' + j + ') · ×' + virgule(x) + (gel ? ' · Gelure' : ' · Gelure dès ' + SEUIL_GELURE)
                             + (j >= PLAFOND ? ' · tous engourdis' : '') });
            } else { r.push({ t: '❄ rien à rendre', c: '#a0a0a0', ton: 8, aide: '❄ ' + (s ? s.name() : 'seiryu') + ' n\'a pas de froid à rendre.' }); }
        }
        // Le Froid Rendu : la jauge qu'il demande
        var exige = coutFroid(it);
        if (exige > 0) {
            if (la && j >= exige && pretAPartir(k, it)) { r.push({ t: '❄ prêt', c: '#80e0ff', ton: 23, aide: '❄ Toute la jauge (' + exige + ') : il te la rend.' }); }
            else if (la && j >= exige) {
                var tp = k.skillTpCost(it), mp = k.skillMpCost(it);
                var manque = k.tp < tp ? tp + ' PT (' + Math.floor(k.tp) + ')' : (k.mp < mp ? mp + ' PM (' + k.mp + ')' : '');
                r.push({ t: '❄ plein' + (k.tp < tp ? ' · PT' : ''), c: '#9ad0ff', ton: 23,
                         aide: '❄ La jauge suffit' + (manque ? ' ; il faut encore ' + manque : ', pas le reste') + '.' });
            }
            else { r.push({ t: '❄ ' + j + '/' + exige, c: '#a0a0a0', ton: 8, aide: '❄ Il faut ' + exige + ' de froid à ' + (s ? s.name() : 'seiryu') + ' (' + j + ').' }); }
        }
        // l'Hiver et <ConfieFroid> : le froid confié
        if (it.stypeId === TYPE_HIVER || balise(it, 'ConfieFroid')) {
            var gain = Math.floor(k.skillMpCost(it) * PAR_PM), vrai = la ? Math.max(0, Math.min(gain, PLAFOND - j)) : 0;
            if (gain > 0 && la) {
                r.push({ t: vrai > 0 ? '❄ +' + vrai : '❄ plein', c: vrai > 0 ? '#9ad0ff' : '#a0a0a0', ton: vrai > 0 ? 23 : 8,
                         aide: vrai > 0 ? '❄ Confié +' + vrai + ' · ' + j + ' → ' + (j + vrai) + '/' + PLAFOND : '❄ La jauge de ' + s.name() + ' est pleine.' });
            }
        }
        // <SeiryuSuit> : seiryu, chargé, suit le coup
        if (balise(it, 'SeiryuSuit') && la && s.canMove() && j >= CHARGE) {
            r.push({ t: '✦ ' + s.name() + ' suit', c: '#9ad0ff', ton: 23, aide: '✦ ' + s.name() + ' suit le coup · glace ×' + virgule(BONUS_COUP) + ' · −' + CHARGE + ' ❄' });
        }
        // <SurEngourdi> : sur un engourdi
        if (balise(it, 'SurEngourdi')) {
            var e = engourdis();
            if (e.length) {
                r.push({ t: '❄ ×' + virgule(1 + BONUS_ENGOURDI / 100), c: '#9ad0ff', ton: 23,
                         aide: '❄ Sur l\'engourdi ×' + virgule(1 + BONUS_ENGOURDI / 100) + ' : ' + e.map(function (b) { return b.name(); }).join(', ') });
            }
        }
        // la tête en l'air : une attaque visée rate parfois, sauf concentrée
        if (T && T.de(k) && T.visee(k, it) && !balise(it, 'Sur')) {
            if (k.isStateAffected(T.etat)) { r.push({ t: '🎯 sûr', c: '#ffd84a', ton: 14, aide: '◎ Concentrée : ne rate pas · ×' + virgule(T.bonus), liste: false }); }
        }
        // le flux (LeMouvement.prevoir) : ses mouvements, et ses Paroles qui pensent juste
        if (M && M.prevoir) {
            var p = M.prevoir(k, it);
            if (p && ETIQ_FLUX[p.genre]) {
                var fort = p.genre === 'geste' || p.genre === 'final', faux = p.genre === 'repete' || p.genre === 'rompt';
                r.push({ liste: false, t: ETIQ_FLUX[p.genre], c: fort ? '#ffd84a' : (faux ? '#ff8080' : (p.voie ? M.couleurVoie(p.voie) : '#9ad0ff')),
                         ton: fort ? 14 : (faux ? 18 : 6), aide: phraseFlux(p, M) });
            }
        }
        return r;
    }
    window.FroidConfie.signes = signesKorrah;      // pour un banc
    window.FroidConfie.ligneKorrah = function () { var k = elle(); return k ? morceauxKorrah(k).map(function (x) { return x.t; }).join(' · ') : ''; };

    if (typeof Window_SkillList !== 'undefined') {
        // le signe, dit à FamillesDeCapacites : un nom long se resserre pour lui laisser la place
        if (Window_SkillList._signes) { Window_SkillList._signes.push(function (a, it) { var g = signesKorrah(a, it).filter(function (x) { return x.liste !== false; })[0]; return g ? g.t : ''; }); }
        var _ligneKorrah = Window_SkillList.prototype.drawItem;
        Window_SkillList.prototype.drawItem = function (index) {
            _ligneKorrah.call(this, index);
            // un seul signe par ligne, le plus important (l'ordre de signesKorrah) ; le flux et la tête : dans l'aide
            var it = this._data && this._data[index], sg = signesKorrah(this._actor, it).filter(function (g) { return g.liste !== false; }).slice(0, 1);
            if (!sg.length) { return; }
            // comme Vesper : à droite du nom, avant la marque ◂ n/m ▸ des groupes et le coût
            var r = this.itemRect(index), fs = this.contents.fontSize, self = this, sep = '  ';
            var place = Math.max(this.costWidth(), this.textWidth('0000MP')) + Window_Base._iconWidth + 10;
            var fin = r.x + r.width - place - 100, max = 280;
            var largeur = function () { return self.textWidth(sg.map(function (x) { return x.t; }).join(sep)); };
            var taille = this.tailleDuSigne ? this.tailleDuSigne(sg.map(function (x) { return x.t; }).join(sep), fin, max) : 16;   // jamais sur un nom long
            if (!taille) { return; }
            this.contents.fontSize = taille;
            var x = fin - Math.min(max, largeur());
            sg.forEach(function (g, i) {
                if (i > 0) { x += self.textWidth(sep); }
                self.changeTextColor(g.c);
                self.drawText(g.t, x, r.y, Math.max(0, fin - x), 'left');
                x += self.textWidth(g.t);
            });
            this.contents.fontSize = fs;
            this.resetTextColor();
        };
        // L'aide : posée quand tous les plugins sont chargés (ceux d'après réécrivent l'aide), comme pour Vesper.
        var _bootKorrah = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () {
            _bootKorrah.apply(this, arguments);
            if (Window_SkillList.prototype._aideDeKorrah) { return; }
            var _aide = Window_SkillList.prototype.updateHelp;
            Window_SkillList.prototype.updateHelp = function () {
                _aide.call(this);
                var sg = signesKorrah(this._actor, this.item()), h = this._helpWindow;
                if (!sg.length || !h) { return; }
                var l = String(h._text || '').split('\n');
                // l'aide passe par drawTextEx, qui lit un caractère à la fois : ni 💭 ni 🎯 (deux moitiés), ◌ et ◎ à la place
                var ligne = sg.map(function (g) { return '\\C[' + g.ton + ']' + g.aide + '\\C[0]'; }).join('  ');
                var brut = sg.map(function (g) { return g.aide; }).join('  ');
                // trop longue pour la ligne : plus petite (YEP_MessageCore lit \FS[n]), puis la taille d'avant
                if (brut.length > 44) { ligne = '\\FS[' + Math.max(16, Math.floor(28 * 44 / brut.length)) + ']' + ligne + '\\FS[' + h.standardFontSize() + ']'; }
                h.setText(l[0] + '\n' + ligne + (l.length > 1 ? '  ' + l.slice(1).join(' ') : ''));
            };
            Window_SkillList.prototype._aideDeKorrah = true;
        };
    }

    // ── K3 : au choix de la cible, qui est engourdi (et sa tête) ─────────────
    var _dessineCible = Window_Help.prototype.drawBattler;
    Window_Help.prototype.drawBattler = function (battler) {
        _dessineCible.call(this, battler);
        if (!ENGOURDI_VOIT || !battler || !enCombat() || !battler.isEnemy || !battler.isEnemy()) { return; }
        var action = BattleManager.inputtingAction && BattleManager.inputtingAction();
        var k = action && action.subject(), it = action && action.item();
        if (!estActeur(k, PORTEUSE) || !it) { return; }
        var morceaux = [], sur = balise(it, 'SurEngourdi');
        // seulement quand ça compte : la technique en profite, et la cible l'est
        if (sur && battler.isStateAffected(ETAT_ENGOURDI)) {
            morceaux.push({ t: '❄ Engourdi · ×' + virgule(1 + BONUS_ENGOURDI / 100), c: '#9ad0ff' });
        }
        if (!morceaux.length) { return; }
        var self = this, x = 4, y = this.contents.height - this.lineHeight();
        this.contents.fontSize = 18;
        morceaux.forEach(function (m, i) {
            if (i > 0) { self.changeTextColor('#c0c0c0'); self.drawText(' · ', x, y, 200); x += self.textWidth(' · '); }
            self.changeTextColor(m.c);
            self.drawText(m.t, x, y, self.contents.width / 2 - x);
            x += self.textWidth(m.t);
        });
        this.resetFontSettings();
    };
})();

//#############################################################################
// LeMondeGele
//#############################################################################
(function () {
    'use strict';
    var P = PluginManager.parameters('Korrah');
    var n = function (k, d) { var v = Number(P[k]); return isNaN(v) || P[k] === '' || P[k] === undefined ? d : v; };
    var ETAT = n('etat', 13);
    var FOND = String(P.fond === undefined ? 'Crystal, Crystal' : P.fond).split(',').map(function (s) { return s.trim(); });
    var EVENEMENT = n('evenement', 6);
    var TEINTE = String(P.teinte === undefined ? 'true' : P.teinte) !== 'false';
    var ECLAT = n('eclat', 30) / 100;
    var TOURS_BOSS = n('toursBoss', 2);
    var FONDU = Math.max(1, n('fondu', 40));
    var SON_GEL = String(P.sonGel === undefined ? 'Ice1' : P.sonGel).trim();
    var SON_DEGEL = String(P.sonDegel === undefined ? 'Ice4' : P.sonDegel).trim();

    var MondeGele = window.MondeGele = { etat: ETAT, fond: FOND, eclat: ECLAT, toursBoss: TOURS_BOSS, _eteint: false };
    var on = function () { return !MondeGele._eteint; };
    var enCombat = function () { return $gameParty && $gameParty.inBattle(); };

    function annoncer(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) CombatTactique.annoncer(b, texte, couleur || '#bfe8ff');
    }
    function son(nom) { if (nom) AudioManager.playSe({ name: nom, volume: 90, pitch: 100, pan: 0 }); }

    MondeGele.estBoss = function (b) {
        if (!b || !b.isEnemy || !b.isEnemy()) return false;
        var note = (b.enemy() && b.enemy().note) || '';
        return /<\s*Rang\s*:\s*S\s*>/i.test(note) || /<\s*Boss\s*>/i.test(note) || /<\s*(Meca\w*|Phases)\s*:/i.test(note);
    };
    MondeGele.retenu = function (b) { return (b && b._gelRetenu) || 0; };
    function combattants() { return $gameParty.battleMembers().concat($gameTroop.members()); }
    MondeGele.actif = function () {
        return enCombat() && combattants().some(function (b) { return b.isAlive() && b.isStateAffected(ETAT); });
    };

    // ── le gel s'ouvre, le gel finit ─────────────────────────────────────────
    function ouvrir() {
        if ($gameTroop._mondeGele) return;
        $gameTroop._mondeGele = { ton: $gameScreen.tone().slice() };
    }
    MondeGele._fin = function () {
        var mg = $gameTroop && $gameTroop._mondeGele;
        if (!mg) return;
        $gameTroop._mondeGele = null;
        $gameTroop._mondeGeleFini = ($gameTroop._mondeGeleFini || 0) + 1;   // le décor se fissure
        $gameScreen.startTint(mg.ton, 60);
    };
    function verifier() {
        if (!on() || !enCombat() || !$gameTroop._mondeGele) return;
        if (!MondeGele.actif()) MondeGele._fin();
    }

    var _addState = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        var avant = stateId === ETAT && this.isStateAffected(ETAT);
        _addState.apply(this, arguments);
        if (stateId !== ETAT || !on() || !enCombat() || !this.isStateAffected(ETAT)) return;
        if (!avant) {
            this._gelRetenu = 0;
            ouvrir();
            if (TOURS_BOSS > 0 && MondeGele.estBoss(this)) annoncer(this, '❄ ' + TOURS_BOSS + ' tours · il résiste', '#bfe8ff');
        }
    };

    var _resetStateCounts = Game_BattlerBase.prototype.resetStateCounts;
    Game_BattlerBase.prototype.resetStateCounts = function (stateId) {
        _resetStateCounts.apply(this, arguments);
        if (stateId === ETAT && on() && TOURS_BOSS > 0 && MondeGele.estBoss(this) && this._stateTurns[stateId] > TOURS_BOSS) {
            this._stateTurns[stateId] = TOURS_BOSS;
        }
    };

    // ── la glace retient les coups ───────────────────────────────────────────
    var _executeHpDamage = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        if (on() && enCombat() && value > 0 && target.isEnemy() && target.isStateAffected(ETAT)) {
            target._gelRetenu = (target._gelRetenu || 0) + value;
        }
        return _executeHpDamage.apply(this, arguments);
    };

    function degel(b) {
        var retenu = b._gelRetenu || 0;
        b._gelRetenu = 0;
        if (MondeGele._tranche || !b.isAlive()) return;
        if (TOURS_BOSS > 0 && MondeGele.estBoss(b)) annoncer(b, '❄ Il brise la glace', '#bfe8ff');
        var v = Math.floor(retenu * ECLAT);
        if (v <= 0 || !b.isEnemy()) return;
        b.clearResult(); b.gainHp(-v); b.startDamagePopup();
        annoncer(b, '❄ La glace éclate · ' + v, '#9fdcff');
        if (b.isDead()) b.performCollapse();
        // en fin de tour, MV montre la « régénération » de chacun depuis ce même résultat : l'éclat sortait deux fois
        b.clearResult();
    }

    var _removeState = Game_Battler.prototype.removeState;
    Game_Battler.prototype.removeState = function (stateId) {
        var gele = stateId === ETAT && this.isStateAffected(ETAT);
        _removeState.apply(this, arguments);
        if (!gele || !on() || !enCombat() || this.isStateAffected(ETAT)) return;
        if (BattleManager._phase === 'battleEnd') return;
        degel(this);
        verifier();
    };

    var _clearStates = Game_Battler.prototype.clearStates;
    Game_Battler.prototype.clearStates = function () {
        var gele = this._states && this._states.indexOf(ETAT) >= 0;
        _clearStates.apply(this, arguments);
        if (gele) { this._gelRetenu = 0; verifier(); }
    };

    // Ardélia tranche le domaine : il part, sans éclat
    var _boot = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function () {
        _boot.apply(this, arguments);
        if (window.LAvatar && LAvatar.trancherDomaines && !LAvatar.trancherDomaines._mondeGele) {
            var t = LAvatar.trancherDomaines;
            LAvatar.trancherDomaines = function () {
                MondeGele._tranche = true;
                try { return t.apply(this, arguments); } finally { MondeGele._tranche = false; }
            };
            LAvatar.trancherDomaines._mondeGele = true;
        }
    };

    // ── la fin du combat ─────────────────────────────────────────────────────
    var _endBattle = BattleManager.endBattle;
    BattleManager.endBattle = function () {
        if ($gameTroop._mondeGele) MondeGele._fin();
        return _endBattle.apply(this, arguments);
    };
    var _troopSetup = Game_Troop.prototype.setup;
    Game_Troop.prototype.setup = function () {
        this._mondeGele = null; this._mondeGeleFini = 0;
        return _troopSetup.apply(this, arguments);
    };

    // ── l'événement commun : son fond ne s'exécute plus en combat ────────────
    var _setupReserved = Game_Interpreter.prototype.setupReservedCommonEvent;
    Game_Interpreter.prototype.setupReservedCommonEvent = function () {
        var id = $gameTemp._forceActionQueue ? 0 : $gameTemp._commonEventId;
        var r = _setupReserved.apply(this, arguments);
        if (r) this._mondeGeleCE = !!(EVENEMENT && id === EVENEMENT);
        return r;
    };
    var _setup = Game_Interpreter.prototype.setup;
    Game_Interpreter.prototype.setup = function () {
        this._mondeGeleCE = false;
        return _setup.apply(this, arguments);
    };
    var _c283 = Game_Interpreter.prototype.command283;
    Game_Interpreter.prototype.command283 = function () {
        if (on() && this._mondeGeleCE && enCombat()) return true;
        return _c283.apply(this, arguments);
    };

    // sa teinte : MOG_TimeSystem ignore « Teinter l'écran » sur une carte à heure du jour, même en combat —
    // celle de l'événement n'avait jamais joué. Elle joue le temps du gel ; la teinte d'avant revient au dégel.
    var _c223 = Game_Interpreter.prototype.command223;
    Game_Interpreter.prototype.command223 = function () {
        if (TEINTE && on() && this._mondeGeleCE && enCombat() && $gameTroop._mondeGele) {
            $gameScreen.startTint(this._params[0], this._params[1]);
            if (this._params[2]) this.wait(this._params[1]);
            return true;
        }
        return _c223.apply(this, arguments);
    };

    // une vieille partie restée « en cristal » (seul cet événement posait ce fond)
    var _onMapLoaded = Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded = function () {
        if (FOND[0] && $gameMap._battleback1Name === FOND[0] && $gameMap._battleback2Name === (FOND[1] || FOND[0])) {
            $gameMap.setupBattleback();
        }
        return _onMapLoaded.apply(this, arguments);
    };

    // ── le décor ─────────────────────────────────────────────────────────────
    function givre(w, h) {
        var bmp = new Bitmap(w, h), ctx = bmp._context;
        var g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.7);
        g.addColorStop(0, 'rgba(200,235,255,0)');
        g.addColorStop(0.7, 'rgba(200,235,255,0.18)');
        g.addColorStop(1, 'rgba(235,250,255,0.55)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        bmp._setDirty ? bmp._setDirty() : bmp._baseTexture.update();
        return bmp;
    }
    function fissures(w, h) {
        var lignes = [], cx = w / 2, cy = h * 0.45;
        for (var i = 0; i < 14; i++) {
            var a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, x = cx, y = cy, pts = [[x, y]];
            var pas = 6 + Math.floor(Math.random() * 4), lg = Math.max(w, h) / pas * 0.9;
            for (var k = 0; k < pas; k++) {
                a += (Math.random() - 0.5) * 0.7;
                x += Math.cos(a) * lg; y += Math.sin(a) * lg; pts.push([x, y]);
            }
            lignes.push(pts);
        }
        return lignes;
    }
    function dessinerFissures(sp, t) {
        var bmp = sp.bitmap, ctx = bmp._context, w = bmp.width, h = bmp.height;
        bmp.clear();
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        sp._lignes.forEach(function (pts) {
            var nb = Math.max(1, Math.floor((pts.length - 1) * t));
            [[5, 'rgba(160,215,255,0.35)'], [2, 'rgba(255,255,255,0.95)']].forEach(function (st) {
                ctx.lineWidth = st[0]; ctx.strokeStyle = st[1]; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
                for (var k = 1; k <= nb; k++) ctx.lineTo(pts[k][0], pts[k][1]);
                ctx.stroke();
            });
        });
        ctx.restore();
        bmp._setDirty ? bmp._setDirty() : bmp._baseTexture.update();
    }

    Spriteset_Battle.prototype.mondeGeleCreer = function (instant) {
        var bf = this._battleField;
        var i = bf.children.indexOf(this._back2Sprite) + 1;
        var mk = (typeof Sprite_Battleback === 'function')
            ? function (nom, t) { return new Sprite_Battleback(nom, t); }
            : function (nom, t) { var s = new Sprite(t === 1 ? ImageManager.loadBattleback1(nom) : ImageManager.loadBattleback2(nom)); s.anchor.x = 0.5; s.x = Graphics.boxWidth / 2; s.anchor.y = 1; s.y = Graphics.boxHeight; return s; };
        var c = { sprites: [] };
        if (FOND[0]) c.sprites.push(mk(FOND[0], 1));
        if (FOND[1]) c.sprites.push(mk(FOND[1], 2));
        c.givre = new Sprite(givre(Graphics.boxWidth, Graphics.boxHeight));
        c.sprites.push(c.givre);
        c.sprites.forEach(function (s, k) { s.opacity = instant ? 255 : 0; bf.addChildAt(s, i + k); });
        c.fin = 0;
        this._mondeGeleDecor = c;
        if (!instant) { $gameScreen.startFlash([190, 225, 255, 170], 30); son(SON_GEL); }
    };
    Spriteset_Battle.prototype.mondeGeleDegeler = function () {
        var c = this._mondeGeleDecor;
        if (!c || c.fin) return;
        c.fin = 1;
        c.fissure = new Sprite(new Bitmap(Graphics.boxWidth, Graphics.boxHeight));
        c.fissure._lignes = fissures(Graphics.boxWidth, Graphics.boxHeight);
        this._battleField.addChildAt(c.fissure, this._battleField.children.indexOf(c.givre) + 1);
        c.sprites.push(c.fissure);
        son(SON_DEGEL);
    };
    Spriteset_Battle.prototype.mondeGeleRetirer = function () {
        var c = this._mondeGeleDecor, bf = this._battleField;
        if (!c) return;
        c.sprites.forEach(function (s) { bf.removeChild(s); });
        this._mondeGeleDecor = null;
    };

    // YEP retrie les calques du combat à chaque image (et remet les deux fonds tout en bas) : la glace reprend
    // sa place juste au-dessus du fond, sous les combattants.
    var _uz = Spriteset_Battle.prototype.updateZCoordinates;
    if (_uz) {
        Spriteset_Battle.prototype.updateZCoordinates = function () {
            var c = this._mondeGeleDecor, bf = this._battleField;
            if (c) c.sprites.forEach(function (s) { bf.removeChild(s); });
            _uz.apply(this, arguments);
            if (c) { var i = bf.children.indexOf(this._back2Sprite) + 1; c.sprites.forEach(function (s, k) { bf.addChildAt(s, i + k); }); }
        };
    }

    var _update = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
        _update.apply(this, arguments);
        if (!this._battleField) return;
        var mg = on() && $gameTroop && $gameTroop._mondeGele;
        var c = this._mondeGeleDecor;
        var fini = $gameTroop ? ($gameTroop._mondeGeleFini || 0) : 0;
        if (!this._mgInit) {
            // un décor recréé en plein gel (le retour du chant) : la glace est déjà là
            this._mgInit = true; this._mgFini = fini;
            if (mg) this.mondeGeleCreer(true);
        } else if (mg && (!c || c.fin)) {
            if (c) this.mondeGeleRetirer();
            this.mondeGeleCreer(false);
        }
        c = this._mondeGeleDecor;
        if (c && !c.fin && (!mg || fini !== this._mgFini)) this.mondeGeleDegeler();
        this._mgFini = fini;
        if (!c) return;
        if (!c.fin) {
            c.sprites.forEach(function (s) { s.opacity = Math.min(255, s.opacity + 255 / FONDU); });
            return;
        }
        c.fin++;
        var FISSURE = 18;
        if (c.fin <= FISSURE) { dessinerFissures(c.fissure, c.fin / FISSURE); if (c.fin === FISSURE) $gameScreen.startFlash([230, 245, 255, 200], 20); return; }
        var reste = false;
        c.sprites.forEach(function (s) { s.opacity = Math.max(0, s.opacity - 255 / FONDU); if (s.opacity > 0) reste = true; });
        if (!reste) this.mondeGeleRetirer();
    };
})();

//#############################################################################
// Sa tête (v1.4) — sa jauge de concentration, elle tient, le coup d'avance, le bras de fer
// JOKO, le 2026-12-07 : « Pour finir avec korrah 🥹 », « Oui a tout mais bras de fer avec vesper juste »,
// « Oui duo et une interactions aussi ».
//#############################################################################
(function () {
    'use strict';
    var P = PluginManager.parameters('Korrah');
    function nb(k, d) { var v = parseFloat(P[k]); return isNaN(v) ? d : v; }
    function oui(k) { return String(P[k] === undefined || P[k] === '' ? 'true' : P[k]) !== 'false'; }
    function liste(k, d) {
        return String(P[k] === undefined || P[k] === '' ? d : P[k]).split(',')
            .map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x > 0; });
    }
    var PORTEUSE = parseInt(P.acteurPorteuse || 2, 10), FAMILIER = parseInt(P.acteurFamilier || 6, 10);
    var CONC = oui('concentration'), VAR = nb('concVariable', 12), DEPART = nb('concDepart', 5);
    var ETATS = liste('concEtats', '25, 24, 23, 22');
    var PENSE = nb('concPense', 1), FOCALISE = nb('concFocalise', 3), GESTE = nb('concGeste', 1);
    var RATE = nb('concRate', 1), COUP = nb('concCoup', 2), COUP_SEUIL = nb('concCoupSeuil', 15) / 100;
    var VERS = nb('concVers', 5), RETOUR = nb('concRetour', 1), MIN = 1, MAX = 10;
    var MALADRESSE = 24;                                   // son état 24 : l'objet qui tombe, la terre qui tremble
    var TOMBE = nb('objetTombe', 50) / 100, ONDE = nb('ondeDeChoc', 10) / 100;
    var TIENT = oui('tient'), MENTAUX = liste('etatsMentaux', '7, 8, 9, 19, 60, 76, 135, 138, 139, 148, 279');
    var TOURS_MENTAUX = Math.max(1, nb('toursMentaux', 1));
    var PREVOIR = oui('prevoir'), NOM_PREVOIR = String(P.nomPrevoir || '🧠 Prévoir');
    var SEUIL_PREVOIR = nb('prevoirSeuil', 6), COUT_PREVOIR = nb('prevoirCout', 2), FORCE_PREVOIR = nb('prevoirForce', 1.5);
    var SOIN_PREVOIR = nb('prevoirSoin', 25) / 100, SEUIL_SOIN = nb('prevoirSeuilSoin', 30) / 100;
    var BRAS = nb('brasDeFer', 1334), DEFI = nb('brasDeFerDefi', 1335), PARTENAIRE = nb('brasDeFerPartenaire', 1);
    var CH_MIN = nb('brasDeFerChanceMin', 20) / 100, CH_MAX = nb('brasDeFerChanceMax', 90) / 100, DEFI_TOURS = nb('defiTours', 3);
    var ETAT_ELAN = parseInt((PluginManager.parameters('LesInstincts') || {}).etatElan, 10) || 261;
    var ETAT_CHARGE = parseInt((PluginManager.parameters('ScenesDeBoss') || {}).etatCharge, 10) || 207;
    var SIGNE = { 25: '🌀', 24: '💥', 23: '💭', 62: '🎯', 22: '✦' };
    var COULEUR = { 25: '#b090e0', 24: '#ffb070', 23: '#c0c0c0', 62: '#ffffff', 22: '#ffd84a' };
    var OR = '#ffd84a', GRIS = '#a0a0a0', BLEU = '#9ad0ff';

    window.KorrahTete = { _eteint: false };
    var KT = window.KorrahTete;

    //=========================================================================
    // OUTILS
    //=========================================================================
    function on() { return !KT._eteint; }
    function enCombat() { return !!($gameParty && $gameParty.inBattle()); }
    function tour() { return $gameTroop ? $gameTroop.turnCount() : 0; }
    function estActeur(b, id) { return !!(b && b.isActor && b.isActor() && b.actorId() === id); }
    function estElle(b) { return estActeur(b, PORTEUSE); }
    function elle() { return $gameActors ? $gameActors.actor(PORTEUSE) : null; }
    function auCombat(a) { return !!(a && $gameParty && $gameParty.battleMembers().indexOf(a) >= 0); }
    function seiryu() { var s = $gameActors ? $gameActors.actor(FAMILIER) : null; return s && auCombat(s) && s.isAlive() && s.canMove() ? s : null; }
    function ennemi(b) { return !!(b && b.isEnemy && b.isEnemy()); }
    function journal(txt) {
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w) { w.push('addText', txt); w.push('wait'); }
    }
    function annonce(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, texte, couleur || BLEU); }
    }
    function son(nom, vol, ton) { if (nom) { AudioManager.playSe({ name: nom, volume: vol || 90, pitch: ton || 100, pan: 0 }); } }
    function pct(x) { return Math.round(x * 100) + ' %'; }

    //=========================================================================
    // K-A · SA JAUGE VIT
    //=========================================================================
    function jaugeOn() { return CONC && on(); }
    function conc() { return $gameVariables ? $gameVariables.value(VAR) : 0; }
    /** L'état de sa jauge (25, 24, 23, 62, 22), d'après leurs propres conditions. */
    function bande(k) {
        k = k || elle();
        if (!k || conc() < MIN) { return 0; }
        var ids = [25, 24, 23, 62, 22];
        for (var i = 0; i < ids.length; i++) {
            if ($dataStates[ids[i]] && k.meetPassiveStateCondition && k.meetPassiveStateCondition(ids[i])) { return ids[i]; }
        }
        return 0;
    }
    function nomBande(id) { var s = $dataStates[id]; return s ? String(s.name) : ''; }
    function poser(n, pourquoi, sansAnnonce) {
        if (!$gameVariables) { return 0; }
        var k = elle(), avant = bande(k), v = Math.max(MIN, Math.min(MAX, Math.round(n)));
        $gameVariables.setValue(VAR, v);
        if (k) { k._passiveStatesRaw = undefined; }
        var apres = bande(k);
        if (!sansAnnonce && k && enCombat() && auCombat(k) && apres && apres !== avant) {
            annonce(k, (SIGNE[apres] || '🎯') + ' ' + nomBande(apres), COULEUR[apres]);
            journal('\\C[14]' + (SIGNE[apres] || '🎯') + ' Korrah : ' + nomBande(apres) + (pourquoi ? ' (' + pourquoi + ')' : '') + '.\\C[0]');
        }
        return v;
    }
    function bouger(d, pourquoi) {
        var k = elle();
        if (!jaugeOn() || !d || !enCombat() || !auCombat(k)) { return conc(); }
        return poser(conc() + d, pourquoi);
    }
    KT.conc = conc;
    KT.poser = poser;
    KT.bouger = bouger;
    KT.bande = function () { return bande(); };

    // ses états : posés sur elle en combat, chacun décide par sa propre condition (sa note)
    var _passifs = Game_Actor.prototype.passiveStatesRaw;
    Game_Actor.prototype.passiveStatesRaw = function () {
        var r = _passifs.call(this);
        if (!jaugeOn() || !estElle(this) || !enCombat() || r._tete) { return r; }
        if (conc() < MIN) { return r; }   // une jauge qui n'a pas commencé (0) : aucun état (sinon, la Méditation)
        var moi = this;
        var plus = ETATS.filter(function (id) { return $dataStates[id] && r.indexOf(id) < 0 && moi.meetPassiveStateCondition(id); });
        r = r.concat(plus); r._tete = true;
        this._passiveStatesRaw = r;
        return r;
    };

    // La tête en l'air (LeMouvement) : la jauge remplace ses 15 % ; ce qui la concentre la fait monter.
    var _boot = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function () {
        _boot.apply(this, arguments);
        var M = window.LeMouvement;
        if (!M || KT._branche) { return; }
        KT._branche = true;
        if (M.tete) { M.tete.rateDe = function (b, r) { return jaugeOn() ? 0 : r; }; }
        (M.ecoute = M.ecoute || []).push(function (quoi, b) {
            if (!estElle(b)) { return; }
            if (quoi === 'pense') { bouger(PENSE, 'penser juste'); }
            else if (quoi === 'focalise') { bouger(FOCALISE, 'Focalisation'); }
            else if (quoi === 'geste') { bouger(GESTE, 'le geste juste'); }
        });
    };

    // Le début de chaque combat : elle repart de 5 ; ses états sont relus.
    var _setup = BattleManager.setup;
    BattleManager.setup = function () {
        _setup.apply(this, arguments);
        var k = elle();
        if (k) { k._passiveStatesRaw = undefined; k._aTenu = false; k._planBrise = null; }
        if ($gameTroop) { $gameTroop._planKorrah = null; }
        if (jaugeOn() && DEPART >= MIN) { poser(DEPART, '', true); }
    };
    var _finCombat = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        _finCombat.apply(this, arguments);
        var k = elle(); if (k) { k._passiveStatesRaw = undefined; }
    };

    // Un coup raté : −1 (une fois par action). En Maladresse, la terre tremble (sa note le voulait).
    var _applique = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _applique.call(this, target);
        var u = this.subject(), it = this.item(), r = target && target.result();
        if (!on() || !enCombat() || !it) { return; }
        if (jaugeOn() && estElle(u) && ennemi(target) && r && r.used && (r.missed || r.evaded) && !this._tombe && !this._concRateVu) {
            this._concRateVu = true;
            if (ONDE > 0 && u.isStateAffected(MALADRESSE) && this.isPhysical()) { u._ondeAFaire = true; }
            bouger(-RATE, 'un coup raté');
        }
        // K-B : le plan « elle le brise » — son coup ôte ses bonus
        if (estElle(u) && u._planBrise === target && this._forcing && r && r.isHit()) {
            for (var i = 0; i < 8; i++) { if (target._buffs && target._buffs[i] > 0) { target.removeBuff(i); } }
            if (target.isStateAffected(2)) { target.removeState(2); }
            annonce(target, '🧠 Brisé', OR);
        }
        // K-D : le bras de fer, et le défi
        if (it.id === BRAS && DataManager.isSkill(it) && ennemi(target) && r && r.isHit()) { brasDeFer(target); }
        if (it.id === DEFI && DataManager.isSkill(it) && estElle(u)) { defi(u, target); }
    };
    function onde(k) {
        var deg = Math.max(1, Math.floor(k.atk * ONDE)), touches = 0;
        $gameTroop.aliveMembers().forEach(function (e) {
            e.clearResult(); e.gainHp(-deg); touches++;
            try { e.startDamagePopup(); } catch (x) { }
            if (e.isDead()) { e.performCollapse(); }
            e.clearResult();
        });
        if (touches) {
            $gameScreen.startShake(5, 5, 20);
            annonce(k, '💥 La terre tremble · ' + deg, '#ffb070');
            journal('\\C[2]💥 Korrah rate, et la terre tremble : ' + deg + ' à chaque ennemi.\\C[0]');
        }
    }
    // Un gros coup encaissé : −2. Et K-C : elle tient.
    var _degatsPV = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        var tient = false, s = this.subject();
        if (on() && TIENT && enCombat() && estElle(target) && s && s !== target && value > 0 && target.hp > 1
            && value >= target.hp && !target._aTenu) {
            value = target.hp - 1; target._aTenu = true; tient = true;
        }
        _degatsPV.call(this, target, value);
        if (tient) {
            annonce(target, '💪 Elle tient', OR);
            journal('\\C[17]💪 Korrah tient debout.\\C[0]');
            $gameScreen.startShake(3, 6, 12);
        }
        if (jaugeOn() && enCombat() && estElle(target) && ennemi(s) && value >= target.mhp * COUP_SEUIL && !this._concCoupVu) {
            this._concCoupVu = true;
            bouger(-COUP, 'un gros coup');
        }
    };
    // Sa note de Maladresse ne pouvait pas marcher (« action » n'existe pas au début d'une action, et son
    // tremblement ne tournait que sur un coup qui touche) : ce plugin le fait, sa note se tait là.
    var _evalBattler = Game_Battler.prototype.customEffectEval;
    if (_evalBattler) {
        Game_Battler.prototype.customEffectEval = function (stateId, type) {
            if (jaugeOn() && stateId === MALADRESSE && type === 'actionStartState') { return; }
            return _evalBattler.apply(this, arguments);
        };
    }
    var _evalAction = Game_Action.prototype.customEffectEval;
    if (_evalAction) {
        Game_Action.prototype.customEffectEval = function (target, stateId, type, side, value) {
            if (jaugeOn() && stateId === MALADRESSE && type === 'establishState') { return value; }
            return _evalAction.apply(this, arguments);
        };
    }
    // L'objet qui tombe : une fois sur deux en Maladresse, il ne fait rien (il est perdu).
    var _debutAction = BattleManager.startAction;
    BattleManager.startAction = function () {
        var s = this._subject, a = s && s.currentAction && s.currentAction();
        if (jaugeOn() && enCombat() && estElle(s) && a && a.isItem() && s.isStateAffected(MALADRESSE) && Math.random() < TOMBE) {
            a._tombe = true;
            annonce(s, '💥 L\'objet lui glisse des mains', '#ffb070');
            journal('\\C[2]💥 L\'objet glisse des mains de Korrah.\\C[0]');
            son('Break', 80);
        }
        if (s && ennemi(s)) { s._seProtege = !!(a && a.item() && (a.isGuard() || a.isForFriend())); }
        _debutAction.apply(this, arguments);
    };
    var _touche = Game_Action.prototype.itemHit;
    Game_Action.prototype.itemHit = function (target) {
        if (this._tombe) { return 0; }
        return _touche.call(this, target);
    };
    var _forceDegats = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _forceDegats.call(this, target, critical), u = this.subject();
        if (v > 0 && this._forcing && estElle(u) && u._planBrise === target) { v = Math.round(v * FORCE_PREVOIR); }
        return v;
    };

    // Ses messages (sa note les écrit dans le journal, muet en vue de côté) flottent au-dessus d'elle.
    var _ligneJournal = Window_BattleLog.prototype.addText;
    Window_BattleLog.prototype.addText = function (text) {
        _ligneJournal.apply(this, arguments);
        if (!on() || !enCombat()) { return; }
        var t = String(text || ''), k = elle();
        if (/Korrah/.test(t) && /dévie le coup/.test(t)) { annonce(k, '✦ Elle dévie le coup', OR); }
        else if (/Korrah/.test(t) && /tête ailleurs/.test(t)) { annonce(k, '🌀 La tête ailleurs… rien', '#b090e0'); }
    };

    //=========================================================================
    // K-C · ELLE TIENT — une gêne de l'esprit ne la tient qu'un tour
    //=========================================================================
    var _ajoute = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (stateId) {
        var avant = this.isStateAffected(stateId);
        _ajoute.apply(this, arguments);
        if (!on() || !TIENT || avant || !enCombat() || !estElle(this) || MENTAUX.indexOf(stateId) < 0) { return; }
        if (!this.isStateAffected(stateId) || !this._stateTurns || this._stateTurns[stateId] === undefined) { return; }
        if (this._stateTurns[stateId] > TOURS_MENTAUX) {
            this._stateTurns[stateId] = TOURS_MENTAUX;
            annonce(this, '💪 ' + TOURS_MENTAUX + ' tour, pas plus', OR);
        }
    };

    //=========================================================================
    // K-B · LE COUP D'AVANCE
    //=========================================================================
    function montrerPrevoir(a) { return PREVOIR && jaugeOn() && enCombat() && estElle(a); }
    function planDuTour() { var p = $gameTroop && $gameTroop._planKorrah; return p && p.tour === tour() + 1 && !p.fini ? p : null; }
    function planActif(genre) {
        var p = $gameTroop && $gameTroop._planKorrah;
        return p && !p.fini && p.k === genre && p.tour === tour() ? p : null;
    }
    function peutPrevoir(a) { return montrerPrevoir(a) && !planDuTour() && a.canMove() && conc() >= SEUIL_PREVOIR; }
    function plans() {
        var k = elle(), s = seiryu(), prot = s || k, r = [];
        if (!k) { return r; }
        var pr = $gameParty.battleMembers().filter(function (a) { return a.isAlive() && a !== prot && a.actorId() !== FAMILIER; })
            .sort(function (x, y) { return x.hpRate() - y.hpRate(); })[0];
        if (pr) {
            r.push({ k: 'devant', protege: pr, protecteur: prot, court: 'devant ' + pr.name(),
                     nom: 'Si on frappe ' + pr.name() + ', ' + (s ? s.name() + ' s\'interpose' : 'elle s\'interpose'),
                     aide: 'Le premier coup ennemi sur ' + pr.name() + ' ce tour-ci, c\'est ' + prot.name() + ' qui le prend.' });
        }
        r.push({ k: 'brise', court: 'brise', nom: 'Si un ennemi se protège, elle le brise',
                 aide: 'Une Garde, un soin, un soutien ennemi : elle le frappe aussitôt (×' + String(FORCE_PREVOIR).replace('.', ',') + ') et lui ôte ses bonus, sans perdre son tour.' });
        r.push({ k: 'soin', court: 'relève', nom: 'Si quelqu\'un passe sous ' + pct(SEUIL_SOIN) + ', elle le relève',
                 aide: 'Le premier allié qui passe sous ' + pct(SEUIL_SOIN) + ' de ses PV reprend ' + pct(SOIN_PREVOIR) + ' de ses PV max.' });
        return r;
    }
    function prevoir(genre) {
        var k = elle(), b = plans().filter(function (x) { return x.k === genre; })[0];
        if (!k || !b || !peutPrevoir(k)) { return false; }
        poser(conc() - COUT_PREVOIR, 'un plan');
        $gameTroop._planKorrah = { tour: tour() + 1, k: genre, nom: b.nom, court: b.court, protege: b.protege || null,
                                   protecteur: b.protecteur || null, fini: false, fait: false };
        annonce(k, '🧠 ' + b.court, OR);
        journal('\\C[17]🧠 Korrah prévoit : « ' + b.nom + ' ».\\C[0]');
        son('Book1', 60, 120);
        return true;
    }
    function tenir(p, qui, texte) {
        p.fini = true; p.fait = true;
        annonce(elle() || qui, '🧠 Comme prévu', OR);
        if (texte) { journal('\\C[17]🧠 ' + texte + '\\C[0]'); }
        son('Skill2', 70, 120);
    }
    // « devant » : le premier coup sur lui est pris par seiryu (ou elle)
    var _substitut = BattleManager.applySubstitute;
    BattleManager.applySubstitute = function (target) {
        var p = planActif('devant'), act = this._action;
        if (on() && p && target === p.protege && p.protecteur && p.protecteur !== target && p.protecteur.isAlive() && p.protecteur.canMove()
            && act && act.subject() && ennemi(act.subject()) && act.isForOne()) {
            tenir(p, p.protecteur, p.protecteur.name() + ' s\'interpose devant ' + target.name() + '.');
            if (this._logWindow) { this._logWindow.displaySubstitute(p.protecteur, target); }
            annonce(p.protecteur, '🛡 Devant ' + target.name(), BLEU);
            return p.protecteur;
        }
        return _substitut.call(this, target);
    };
    // « brise » : quand l'ennemi a fini de se protéger, elle le frappe
    var _tousFinis = Game_Battler.prototype.onAllActionsEnd;
    Game_Battler.prototype.onAllActionsEnd = function () {
        _tousFinis.apply(this, arguments);
        if (!on() || !enCombat() || !ennemi(this) || !this._seProtege) { return; }
        this._seProtege = false;
        var p = planActif('brise'), k = elle();
        if (!p || !k || !auCombat(k) || !k.isAlive() || !k.canMove() || !this.isAlive() || !window.Interactions) { return; }
        tenir(p, k, 'Korrah l\'avait vu venir : elle brise ' + this.name() + '.');
        k._planBrise = this;
        Interactions.forcer(k, k.attackSkillId(), this.index());
    };
    // « relève » : après chaque action, le premier allié sous le seuil
    var _finAction = BattleManager.endAction;
    BattleManager.endAction = function () {
        var s = this._subject;
        _finAction.apply(this, arguments);
        if (!on() || !enCombat()) { return; }
        var k = elle();
        if (k && k._ondeAFaire) { k._ondeAFaire = false; onde(k); }
        var p = planActif('soin');
        if (!p || !k || !auCombat(k) || !k.isAlive() || !k.canMove()) { return; }
        var x = $gameParty.battleMembers().filter(function (a) { return a.isAlive() && a.hpRate() < SEUIL_SOIN; })
            .sort(function (a, b) { return a.hpRate() - b.hpRate(); })[0];
        if (!x) { return; }
        var n = Math.max(1, Math.floor(x.mhp * SOIN_PREVOIR));
        x.clearResult(); x.gainHp(n);
        try { x.startDamagePopup(); } catch (e) { }
        x.clearResult();
        tenir(p, k, 'Korrah relève ' + x.name() + ' (+' + n + ' PV).');
        annonce(x, '✚ +' + n, '#a0ffa0');
    };
    // La fin du tour : un plan qui n'a pas servi est perdu ; sa tête revient vers 5.
    var _finTour = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        _finTour.apply(this, arguments);
        if (!on() || !enCombat()) { return; }
        var p = $gameTroop._planKorrah, k = elle();
        if (p && !p.fini && tour() >= p.tour) {
            p.fini = true;
            if (k && auCombat(k) && k.isAlive()) { annonce(k, '🧠 Le plan n\'a pas servi', GRIS); }
        }
        if (k) { k._planBrise = null; }
        // YEP rappelle endTurn plusieurs fois pour un même tour : un cran par tour, pas plus
        if ($gameTroop._concTour === tour()) { return; }
        $gameTroop._concTour = tour();
        if (jaugeOn() && k && auCombat(k) && k.isAlive() && RETOUR > 0) {
            var c = conc();
            if (c < VERS) { poser(Math.min(VERS, c + RETOUR), 'elle revient'); }
            else if (c > VERS) { poser(Math.max(VERS, c - RETOUR), 'elle revient'); }
        }
    };

    // L'ordre, avant la Garde (comme le Pari de ludwing)
    function nomOrdre() {
        var p = planDuTour();
        if (p) { return '🧠 ' + p.court; }
        return conc() < SEUIL_PREVOIR ? NOM_PREVOIR + ' · 🎯' + SEUIL_PREVOIR : NOM_PREVOIR;
    }
    var _ordreGarde = Window_ActorCommand.prototype.addGuardCommand;
    Window_ActorCommand.prototype.addGuardCommand = function () {
        var a = this._actor;
        if (a && montrerPrevoir(a)) { this.addCommand(nomOrdre(), 'prevoirKorrah', peutPrevoir(a)); }
        _ordreGarde.call(this);
    };
    var _ordres = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function () {
        _ordres.call(this);
        this._actorCommandWindow.setHandler('prevoirKorrah', this.commandePrevoir.bind(this));
    };
    function Window_Prevoir() { this.initialize.apply(this, arguments); }
    Window_Prevoir.prototype = Object.create(Window_Command.prototype);
    Window_Prevoir.prototype.constructor = Window_Prevoir;
    Window_Prevoir.prototype.windowWidth = function () { return 560; };
    Window_Prevoir.prototype.numVisibleRows = function () { return Math.max(1, Math.min(3, this.maxItems())); };
    Window_Prevoir.prototype.standardBackOpacity = function () { return 255; };
    Window_Prevoir.prototype.makeCommandList = function () {
        var moi = this;
        plans().forEach(function (b) { moi.addCommand(b.nom, 'plan', true, b); });
    };
    Window_Prevoir.prototype.drawItem = function (index) {
        var r = this.itemRectForText(index);
        this.resetTextColor();
        this.drawText('🧠 ' + this.commandName(index), r.x, r.y, r.width);
    };
    Window_Prevoir.prototype.ouvrir = function () {
        this.refresh();
        this.height = this.fittingHeight(this.numVisibleRows());
        this.createContents(); this.refresh();
        var h = this._helpWindow;
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = h ? h.y + h.height + 8 : (Graphics.boxHeight - this.height) / 2;
        this.select(0); this.show(); this.open(); this.activate();
    };
    Window_Prevoir.prototype.updateHelp = function () {
        var h = this._helpWindow, b = this.currentExt();
        if (!h || !b) { return; }
        h.setText(b.aide + '\n🎯 ' + conc() + ' → ' + Math.max(MIN, conc() - COUT_PREVOIR) +
            ' · pour le tour qui vient · ne prend pas son tour');
    };
    Scene_Battle.prototype.commandePrevoir = function () {
        var a = BattleManager.actor(), w = this._fenetrePrevoir;
        if (!a || !w || !peutPrevoir(a)) { this._actorCommandWindow.activate(); return; }
        this._actorCommandWindow.deactivate();
        w.ouvrir();
        this._helpWindow.show(); w.updateHelp();
    };
    Scene_Battle.prototype.prevoirOk = function () {
        var w = this._fenetrePrevoir, b = w.currentExt();
        if (b) { prevoir(b.k); }
        this.prevoirFin();
    };
    Scene_Battle.prototype.prevoirFin = function () {
        var w = this._fenetrePrevoir, c = this._actorCommandWindow, i = c.index();
        w.deactivate(); w.hide(); w.close(); this._helpWindow.hide();
        c.refresh(); c.select(Math.max(0, Math.min(i, c.maxItems() - 1))); c.activate();
        if (!BattleManager.actor()) { c.deactivate(); }
    };
    var _fenetres = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetres.call(this);
        var w = this._fenetrePrevoir = new Window_Prevoir(0, 0);
        w.setHandler('plan', this.prevoirOk.bind(this));
        w.setHandler('cancel', this.prevoirFin.bind(this));
        w.setHelpWindow(this._helpWindow);
        w.deactivate(); w.hide();
        this.addWindow(w);
    };
    // Tant qu'elle prévoit, c'est la fenêtre de saisie (sinon MV rouvre les ordres derrière : CLAUDE.md §7).
    var _saisieActive = Scene_Battle.prototype.isAnyInputWindowActive;
    Scene_Battle.prototype.isAnyInputWindowActive = function () {
        return !!(this._fenetrePrevoir && this._fenetrePrevoir.active) || _saisieActive.call(this);
    };

    //=========================================================================
    // K-D · LE BRAS DE FER — avec Vesper
    //=========================================================================
    function partenaire() { var v = $gameActors ? $gameActors.actor(PARTENAIRE) : null; return v && auCombat(v) && v.isAlive() ? v : null; }
    function chanceBras(e) {
        var k = elle(), v = $gameActors ? $gameActors.actor(PARTENAIRE) : null;
        var deux = (k ? k.atk : 0) + (v ? v.atk : 0);
        if (!e || deux <= 0) { return CH_MIN; }
        return Math.max(CH_MIN, Math.min(CH_MAX, deux / (deux + e.atk)));
    }
    function brasDeFer(e) {
        if (!on() || !e || !e.isAlive()) { return; }
        if (e.isStateAffected(ETAT_ELAN)) {
            e.removeState(ETAT_ELAN);
            annonce(e, '💪 Bras de fer · élan brisé', OR);
            journal('\\C[17]💪 Korrah et Vesper lui tiennent tête : ' + e.name() + ' perd son élan.\\C[0]');
            son('Break', 80, 90);
            return;
        }
        var MB = window.MecaBoss;
        if (e.isStateAffected(ETAT_CHARGE) && MB && MB.rompre) {
            if (MB.secable && !MB.secable(e)) { annonce(e, '💪 Il ne plie pas', GRIS); return; }
            var c = chanceBras(e);
            if (Math.random() < c) { MB.rompre(e, 'le bras de fer de Korrah et Vesper'); annonce(e, '💪 Bras de fer gagné', OR); }
            else { annonce(e, '💪 Il tient · ' + pct(c), GRIS); }
        }
    }
    function defi(k, v) {
        if (!estActeur(v, PARTENAIRE)) { annonce(k, '💪 Seule Vesper relève le défi', GRIS); return; }
        var fk = k.atk * (0.75 + Math.random() * 0.5), fv = v.atk * (0.75 + Math.random() * 0.5), g = fk >= fv ? k : v;
        [k, v].forEach(function (x) { x.addBuff(2, DEFI_TOURS); });
        g.gainTp(20);
        $gameScreen.startShake(6, 7, 18);
        son('Break', 90, 100);
        annonce(k, '💥 Le sol craque !', OR);
        annonce(g, '💪 ' + g.name() + ' gagne · +20 PT', OR);
        journal('\\C[17]💪 Korrah défie Vesper au bras de fer, debout : le sol craque, ' + g.name() + ' gagne.\\C[0]');
    }
    // au choix de la cible : ce que le bras de fer fera
    var _dessineCible = Window_Help.prototype.drawBattler;
    Window_Help.prototype.drawBattler = function (battler) {
        _dessineCible.call(this, battler);
        if (!on() || !battler || !enCombat() || !ennemi(battler)) { return; }
        var action = BattleManager.inputtingAction && BattleManager.inputtingAction(), it = action && action.item();
        if (!it || it.id !== BRAS || !DataManager.isSkill(it)) { return; }
        var t = '';
        if (battler.isStateAffected(ETAT_ELAN)) { t = '💪 Élan · brisé à coup sûr'; }
        else if (battler.isStateAffected(ETAT_CHARGE)) {
            t = window.MecaBoss && MecaBoss.secable && !MecaBoss.secable(battler) ? '💪 Son élan ne se brise pas' : '💪 Bras de fer · ' + pct(chanceBras(battler));
        }
        if (!t) { return; }
        this.contents.fontSize = 18;
        this.changeTextColor(OR);
        this.drawText(t, 4, this.contents.height - this.lineHeight(), this.contents.width / 2);
        this.resetFontSettings();
    };
    // Une partie déjà commencée : les deux techniques arrivent au premier combat.
    var _debutCombat = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        var k = elle(), v = $gameActors ? $gameActors.actor(PARTENAIRE) : null;
        if (on() && k && auCombat(k)) {
            if ($dataSkills[BRAS]) {
                [k, v].forEach(function (x) { if (x && !x.isLearnedSkill(BRAS)) { x.learnSkill(BRAS); } });
            }
            if ($dataSkills[DEFI] && !k.isLearnedSkill(DEFI)) { k.learnSkill(DEFI); }
        }
        _debutCombat.apply(this, arguments);
    };

    //=========================================================================
    // À L'ÉCRAN — sa ligne (Window_Korrah, plus haut, les lit)
    //=========================================================================
    KT.morceaux = function (k) {
        if (!on() || !k) { return null; }
        var r = [], T = window.LeMouvement && LeMouvement.tete;
        var sur = !!(T && T.de(k) && k.isStateAffected(T.etat));
        if (jaugeOn()) {
            var b = bande(k), t = '🎯 ' + conc();
            if (b && b !== 62) { t += ' · ' + nomBande(b); }
            if (sur) { t += ' · sûr'; }
            r.push({ t: t, c: sur ? OR : (COULEUR[b] || '#ffffff') });
        } else if (sur) { r.push({ t: '🎯 Concentrée', c: OR }); }
        var p = planDuTour() || ($gameTroop && $gameTroop._planKorrah && !$gameTroop._planKorrah.fini && $gameTroop._planKorrah.tour === tour() ? $gameTroop._planKorrah : null);
        if (p) { r.push({ t: '🧠 ' + p.court, c: OR }); }
        return r;
    };

    // Pour les bancs
    KT.plans = function () { return plans().map(function (b) { return { k: b.k, nom: b.nom, court: b.court }; }); };
    KT.prevoir = prevoir;
    KT.plan = function () { return $gameTroop ? $gameTroop._planKorrah || null : null; };
    KT.peutPrevoir = function () { var k = elle(); return k ? peutPrevoir(k) : false; };
    KT.chanceBrasDeFer = chanceBras;
    KT.Window_Prevoir = Window_Prevoir;
    KT.reglages = function () {
        return { variable: VAR, depart: DEPART, etats: ETATS, pense: PENSE, focalise: FOCALISE, geste: GESTE, rate: RATE, coup: COUP,
                 coupSeuil: COUP_SEUIL, vers: VERS, retour: RETOUR, tombe: TOMBE, onde: ONDE, mentaux: MENTAUX, toursMentaux: TOURS_MENTAUX,
                 seuilPrevoir: SEUIL_PREVOIR, coutPrevoir: COUT_PREVOIR, forcePrevoir: FORCE_PREVOIR, soinPrevoir: SOIN_PREVOIR,
                 seuilSoin: SEUIL_SOIN, bras: BRAS, defi: DEFI, partenaire: PARTENAIRE, defiTours: DEFI_TOURS, elan: ETAT_ELAN, charge: ETAT_CHARGE };
    };
})();
