//=============================================================================
// Vesper.js
//=============================================================================
/*:
 * @plugindesc v1.4 ■ Vesper, tout au même endroit : le Pacte de Sang (la Dette, le Masque Rouge, Rendre le Sang, le sang versé, la riposte qui inscrit, Manier le sang), ses trois Styles et leurs kits (Lame, Sang, Garde), sa Colère, son État de Flow, ses armes de sang et le kit Lame (arts de sang, finition, enchaînements), sa ligne et sa liste. Réunit LePacteDeSang et LesStylesDeVesper (éteints, gardés).
 * @author pour JOKO
 *
 * @param ════ LePacteDeSang ════
 * @text ════ LePacteDeSang ════
 * @default
 *
 * @param acteur
 * @text Vesper (acteur)
 * @type actor
 * @default 1
 *
 * @param etatDette
 * @text État — Dette de Sang (sur l'ennemi)
 * @type state
 * @default 233
 *
 * @param absorption
 * @text Pacte gagné par Dette absorbée (% PV max)
 * @type number
 * @default 65
 *
 * @param plafond
 * @text Plafond du Pacte (% PV max)
 * @type number
 * @default 200
 *
 * @param seuilMasque
 * @text Seuil du Masque Rouge (% PV max)
 * @type number
 * @default 30
 *
 * @param bonusMasque
 * @text Bonus du Masque (dégâts +X × Pacte%)
 * @default 0.6
 * @desc 0,6 : à 65 % de Pacte, +39 % de dégâts ; à 200 %, +120 %.
 *
 * @param consommation
 * @text Pacte consommé par coup sous le Masque (%)
 * @default 7.5
 *
 * @param soinsBloques
 * @text En combat, on ne peut pas la soigner ?
 * @type boolean
 * @default true
 * @desc Comme Arlecchino : seuls « Rendre le Sang » et le Style Saignée la
 * soignent. Les soins des autres remboursent d'abord le Pacte.
 *
 * @param soinsEnLame
 * @text En Lame, on la soigne normalement ?
 * @type boolean
 * @default true
 * @desc v2.0 : en Lame elle a posé son Pacte (« pas son don, même son masque
 * s'enlève ») — la Dette ne boit plus les soins, ils passent tels quels.
 *
 * @param etatStyleLame
 * @text État — Style Lame
 * @type state
 * @default 234
 *
 * @param etatStyleGarde
 * @text État — Style Garde
 * @type state
 * @default 235
 *
 * @param etatStyleSaignee
 * @text État — Style Saignée
 * @type state
 * @default 236
 *
 * @param volDeVieSaignee
 * @text Saignée — vol de vie de base (%)
 * @default 20
 * @desc En Style Saignée, cette part des dégâts qu'elle inflige lui revient en PV, Masque ou pas.
 *
 * @param volUnSeul
 * @text Un coup, un vol de vie
 * @type boolean
 * @on Le plus fort seul
 * @off Ils s'additionnent
 * @default true
 * @desc JOKO, 2026-12-06 : « La plus forte ». Par coup, seul le plus fort vol de vie rend : le Style Sang, la Voie du Sang, le Berserker ou le drain de la fiche. Le Pacte brûlé sous le Masque rend à côté.
 *
 * @param animStyleLame
 * @text Effet visuel — Style Lame
 * @type animation
 * @default 371
 * @desc Joué sur Vesper quand elle passe en Lame (0 : rien). 371 = Lames triples · Rose.
 *
 * @param animStyleGarde
 * @text Effet visuel — Style Garde
 * @type animation
 * @default 439
 * @desc Joué sur Vesper quand elle passe en Garde (0 : rien). 439 = Dôme gardien · Rose.
 *
 * @param animStyleSaignee
 * @text Effet visuel — Style Saignée
 * @type animation
 * @default 435
 * @desc Joué sur Vesper quand elle passe en Saignée (0 : rien). 435 = Drain de vie · Rose.
 *
 * @param === SON POUVOIR (v1.2) ===
 * @default
 *
 * @param sangVerse
 * @text P1 · Le sang versé entre dans le Pacte (%)
 * @type number
 * @default 100
 * @desc La vie qu'elle paie pour une technique de son don (branches sang et Berserk, ou <Voie: sang>), en Sang ou en Garde, entre dans son Pacte : 100 = tout ce qu'elle a payé. 0 = éteint.
 *
 * @param riposteInscrit
 * @text P2 · En Sang, la riposte inscrit la Dette
 * @type boolean
 * @default true
 * @desc En Sang, chaque riposte (Reflux, Renvoi, une <Riposte> armée) pose la Dette de Sang sur l'ennemi qu'elle frappe.
 *
 * @param manier
 * @text P3 · « Manier le sang »
 * @type boolean
 * @default true
 * @desc Sous le Masque Rouge, un ordre qui ne prend pas son tour (une fois par tour, avant sa 1re action) : elle dépense du Pacte pour donner une forme à son sang — lame, bouclier ou fouet.
 *
 * @param nomManier
 * @text P3 · Nom de l'ordre
 * @default 🩸 Manier le sang
 *
 * @param nomManie
 * @text P3 · Nom de l'ordre, déjà fait ce tour
 * @default 🩸 Sang manié
 *
 * @param coutManier
 * @text P3 · Ce que coûte une forme (% PV max, pris au Pacte)
 * @type number
 * @default 20
 *
 * @param manierLame
 * @text P3 · Lame : son prochain coup (+%)
 * @type number
 * @default 50
 *
 * @param manierBouclier
 * @text P3 · Bouclier : ce qu'il encaisse au plus (% PV max ; 0 = tout le coup)
 * @type number
 * @default 0
 *
 * @param manierFouet
 * @text P3 · Fouet : dégâts à chaque ennemi qui porte la Dette (% du Pacte dépensé)
 * @type number
 * @default 200
 *
 * @param sonManier
 * @text P3 · Son
 * @default Absorb1
 *
 * @param rendreSurEux
 * @text P4 · Rendre le Sang sur eux : dégâts à chaque porteur de la Dette (% du Pacte)
 * @type number
 * @default 50
 * @desc Rendre le Sang reprend le sang sur ceux qui portent la Dette : chacun prend cette part du Pacte en dégâts, et sa Dette est reprise. 0 = éteint.
 *
 * @param rendreSoinSurEux
 * @text P4 · Ce qui est repris s'ajoute au soin (%)
 * @type number
 * @default 100
 *
 * @param ════ LesStylesDeVesper ════
 * @text ════ LesStylesDeVesper ════
 * @default
 *
 * @param ludwing
 * @text ludwing (acteur)
 * @desc Celui qui lui lance des vannes — et qu'elle frappe en Rage.
 * @type actor
 * @default 3
 *
 * @param === LA COLÈRE ET LA RAGE ===
 * @default
 *
 * @param colereParCoup
 * @text Colère par coup reçu
 * @type number
 * @default 10
 *
 * @param multLame
 * @text Colère gagnée en Lame (×)
 * @desc « Plus contrôlée, moins apte à la colère. »
 * @default 0.5
 *
 * @param multSang
 * @text Colère gagnée en Sang (×)
 * @default 1.5
 *
 * @param multGarde
 * @text Colère gagnée en Garde (×)
 * @default 1
 *
 * @param etatRage
 * @text État — Rage
 * @type state
 * @default 1001
 *
 * @param rageDegats
 * @text Dégâts en Rage (%)
 * @type number
 * @default 150
 *
 * @param rageLudwing
 * @text En Rage, ses coups visent ludwing (%)
 * @desc Sur un coup à cible unique contre l'ennemi : cette chance que ce soit
 * ludwing qui le prenne.
 * @type number
 * @default 60
 *
 * @param === LAME ===
 * @default
 *
 * @param familles
 * @text Familles d'arts → types d'armes
 * @desc famille: types d'armes | … — un art <ArtArme: famille> n'apparaît que
 * si elle tient une de ces armes (poings : aussi les mains nues).
 * @default epee: 2, 15 | dague: 1 | hache: 4 | lance: 12, 6 | distance: 3, 7, 8, 9, 13 | poings: 11, 10
 *
 * @param voiesDesArmes
 * @text En Lame, la Voie de l'arme tenue
 * @desc famille: Voie | … — en Lame, un mouvement sans Voie à lui prend celle de l'arme qu'elle tient (plus la Voie du Sang). Une famille absente : sa Voie par défaut. Vide : comme avant.
 * @default epee: miroir | dague: eclair | hache: forge | lance: vide | distance: flash | poings: onde
 *
 * @param typeArts
 * @text Type de compétence des arts d'armes
 * @type number
 * @default 24
 *
 * @param seuilFlow
 * @text L'État de Flow apparaît sous (% PV)
 * @type number
 * @default 20
 *
 * @param etatFlow
 * @text État — État de Flow
 * @type state
 * @default 87
 *
 * @param etatEpuisement
 * @text État — Épuisement du Flow
 * @type state
 * @default 1002
 *
 * @param contreFlow
 * @text Compétence de la contre-attaque du Flow
 * @type skill
 * @default 131
 *
 * @param changerArme
 * @text ⚔ Changer d'arme en Lame (v1.5)
 * @type boolean
 * @on Oui
 * @off Non
 * @desc En Lame, l'ordre « Changer d'arme » : une autre arme de l'inventaire, sans perdre son tour, une fois par tour, avant sa 1re action.
 * @default true
 *
 * @param nomChangerArme
 * @text Nom de l'ordre
 * @default ⚔ Changer d'arme
 *
 * @param nomArmeChangee
 * @text Nom de l'ordre, déjà fait ce tour
 * @default ⚔ Arme changée
 *
 * @param sonArme
 * @text Son du changement d'arme
 * @type file
 * @dir audio/se/
 * @default Equip1
 *
 * @param flowSeVoit
 * @text ☯ Le Flow annoncé (v1.5)
 * @type boolean
 * @on Oui
 * @off Non
 * @desc En Lame, la ligne du Style dit « ☯ Flow à 20 % » quand il approche, « ☯ FLOW PRÊT » quand il peut partir.
 * @default true
 *
 * @param flowAnnonce
 * @text Le Flow s'annonce sous (% PV)
 * @type number
 * @default 40
 *
 * @param forger
 * @text 🩸 Forger une arme de sang dans le Flow (v1.3)
 * @type boolean
 * @on Oui
 * @off Non
 * @desc Dans le Flow, l'ordre « Forger » : une forme de sang (une arme de la Lame, le fouet du Sang, le bouclier de la Garde) qui change sa famille d'arme et son Style, sans perdre son tour, une fois par tour.
 * @default true
 *
 * @param nomForger
 * @text Nom de l'ordre
 * @default 🩸 Forger
 *
 * @param nomForgee
 * @text Nom de l'ordre, déjà fait ce tour
 * @default 🩸 Forgée
 *
 * @param coutForger
 * @text Prix de la forge (% PV max)
 * @type number
 * @default 5
 *
 * @param sonForger
 * @text Son de la forge
 * @type file
 * @dir audio/se/
 * @default Absorb1
 *
 * @param armesDeSang
 * @text Les formes de sang
 * @desc « clé: Style, type d'arme, nom | … » — Style : lame, sang ou garde ; type d'arme (Base de données → Types) : 0 = celui de l'arme tenue.
 * @default epee: lame, 2, Épée de sang | dague: lame, 1, Dague de sang | hache: lame, 4, Hache de sang | lance: lame, 12, Lance de sang | distance: lame, 7, Arc de sang | poings: lame, 11, Poings de sang | fouet: saignee, 5, Fouet de sang | bouclier: garde, 0, Bouclier de sang
 *
 * @param artsDeSang
 * @text 🩸 R1 — Les arts de sang (v1.4)
 * @type boolean
 * @on Oui
 * @off Non
 * @desc Dans le Flow, les arts de l'arme de sang forgée se paient en PV (le tiers de leurs PM, en % de ses PV max) et frappent plus fort.
 * @default true
 *
 * @param artsDeSangForce
 * @text Force des arts de sang (%)
 * @type number
 * @default 130
 *
 * @param artsDeSangMin
 * @text Prix minimum d'un art de sang (% PV max)
 * @type number
 * @default 5
 *
 * @param finition
 * @text ⚑ R2 — La finition (v1.4)
 * @type boolean
 * @on Oui
 * @off Non
 * @desc Le 3ᵉ art de chaque arme frappe plus fort quand son flux est assez haut.
 * @default true
 *
 * @param finitions
 * @text Les finitions (compétences)
 * @desc Iaï, Sous la Garde, Couperet, Saut du Héron, Tir du Point Mort, Cent Poings.
 * @default 1283, 1286, 1289, 1292, 1295, 1298
 *
 * @param finitionForce
 * @text Force de la finition (%)
 * @type number
 * @default 150
 *
 * @param finitionFlux
 * @text Flux qu'il faut
 * @type number
 * @default 2
 *
 * @param enchainements
 * @text ⛓ R3 — Les enchaînements (v1.4)
 * @desc « compétence: flux en plus | … » — Attaque Consécutive, Double, Triple Attaque.
 * @default 3: 1 | 4: 1 | 5: 2
 *
 * @param enchainementMax
 * @text Flux maximum par un enchaînement (sous le geste juste)
 * @type number
 * @default 2
 *
 * @param === SANG ===
 * @default
 *
 * @param etatBerserker
 * @text État — Berserker
 * @type state
 * @default 12
 *
 * @param volBerserker
 * @text Berserker : chaque coup la soigne de (% des dégâts)
 * @type number
 * @default 25
 *
 * @param contrecoup
 * @text Berserker : contrecoup à la fin (% PV max)
 * @type number
 * @default 20
 *
 * @param typeBersek
 * @text Type de compétence du BERSEK (frappe deux fois en Berserker)
 * @type number
 * @default 5
 *
 * @param etatEtourdi
 * @text État — étourdie (contrecoup)
 * @type state
 * @default 134
 *
 * @param etatConvergence
 * @text État — Convergence
 * @type state
 * @default 1004
 *
 * @param === GARDE ===
 * @default
 *
 * @param adaptationPas
 * @text Adaptation par coup du même type (%)
 * @type number
 * @default 15
 *
 * @param adaptationMax
 * @text Adaptation maximale (%)
 * @type number
 * @default 75
 *
 * @param drainParTour
 * @text Ce que la Garde boit, tour après tour (% PM et PT)
 * @desc Un nombre par tour passé en Garde ; le dernier se répète.
 * @default 5, 10, 20, 40, 80
 *
 * @param etatArmureBrisee
 * @text État — Armure Brisée
 * @type state
 * @default 1003
 *
 * @param seuilArmeDeSang
 * @text Arme de Sang : sang encaissé minimum (% PV max)
 * @type number
 * @default 20
 *
 * @param sangSeManie
 * @text Sang : le sang se manie (v1.3)
 * @type boolean
 * @default true
 * @desc En Sang, passer d'une technique de la Voie du Sang à une AUTRE fait monter son flux, comme changer de Voie.
 *
 * @param riposteRend
 * @text Garde : une riposte rend (crans)
 * @type number
 * @min 0
 * @default 1
 * @desc En Garde, chaque riposte fait redescendre de n crans ce que la Garde boit (80 % → 40 %…). 0 = éteint.
 *
 * @param === CE QUI SE VOIT (v1.4) ===
 * @default
 *
 * @param ligneDuStyle
 * @text La ligne du Style
 * @type boolean
 * @default true
 * @desc Sa ligne au-dessus du Pacte dit son Style et ce qu'il fait là, tout de suite (l'arme et sa Voie, ce que le Sang rend, ce que la Garde boit), sa posture et son flux, puis sa Colère.
 *
 * @param uneLigne
 * @text Une seule ligne (le Pacte dedans)
 * @type boolean
 * @default true
 * @desc Le Pacte et le Masque s'écrivent dans sa ligne (le Style, la posture, la Colère), avec leur jauge ; la ligne du Pacte, en dessous, se tait. Non : deux lignes, comme avant.
 *
 * @param fluxDansLaListe
 * @text Dans sa liste, ce que fait chaque technique
 * @type boolean
 * @default true
 * @desc En combat, à droite du nom de chaque technique : « +1 flux », « ✦ geste juste », « ✗ casse le flux », « ◆ posture » ; et la ligne de l'aide le dit en clair.
 *
 * @param sangSeVoit
 * @text Le Sang rend : ça se voit
 * @type boolean
 * @default true
 * @desc En Sang, ce que ses coups lui rendent (le vol de vie du Style, réglage « volDeVieSaignee » de LePacteDeSang, et le Berserker) flotte au-dessus d'elle après chaque action : « 🩸 +n PV ».
 *
 * @help
 * ═══════════════════════════════════════════════════════════════════════════
 *  VESPER — tout ce qui est à elle, au même endroit
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, le 2026-12-06 : « il y a beaucoup de plugins uniquement pour eux deux […]
 *  c'est plus simple de tout mettre sur un seul plugin et de tout relier », puis
 *  « F1 Un plugin par héros ». Ce fichier réunit, dans leur ordre :
 *    · LePacteDeSang — Vesper, comme Arlecchino : elle inscrit une Dette de Sang, l'abs…
 *    · LesStylesDeVesper — Vesper : Lame (arts d'armes, État de Flow), Sang (Berserker), Ga…
 *  Le code de chacun est gardé tel quel, section par section ; seuls les réglages
 *  sont lus sous le nom « Vesper ». Les anciens fichiers restent sur le disque,
 *  éteints dans le gestionnaire.
 *
 *  Une chose change à l'écran (réglage « uneLigne », oui par défaut) : UNE ligne.
 *  Le Pacte et le Masque (« 🩸 40 % · MASQUE », sa jauge et le trait du seuil ;
 *  rien à 0) entrent dans la ligne du Style ; la ligne du Pacte, dessous, se tait —
 *  en Lame, elle ne disait que « ⚔ sans Masque · ⚔ Lame », un doublon. Rien ne
 *  change au combat.
 *
 *  v1.1 (F2, JOKO : « La plus forte ») : UN COUP, UN VOL DE VIE (« volUnSeul »).
 *  Le Style Sang (20 %), la Voie du Sang (45 %), le Berserker (25 %) et le drain
 *  de la fiche (100 %) s'additionnaient ; maintenant, à la fin de chaque coup sur
 *  un ennemi, seul le plus fort de ceux qui passent rend. Le Pacte brûlé sous le
 *  Masque rend à côté. Pour un banc : PacteDeSang.vol, PacteDeSang.dernierVol().
 *
 *  v1.2, SON POUVOIR (JOKO, 2026-12-10 : « développer beaucoup plus son
 *  pouvoir », puis P1 à P4). La Bible : « son don change son mana en sang, et
 *  ce sang se manie par les voies d'art », « une attaque de sang n'a pas de
 *  formule », « le sang se paie en sang ».
 *    P1 LE SANG VERSÉ — la vie qu'elle paie pour une technique de son don
 *       (branches sang et Berserk, ou <Voie: sang>) entre dans son Pacte, en
 *       Sang ou en Garde (sangVerse, 100 %). Payer, c'est accumuler.
 *    P2 LA RIPOSTE INSCRIT — en Sang, chaque riposte (Reflux, Renvoi, une
 *       <Riposte> armée) pose la Dette sur l'ennemi qu'elle frappe
 *       (riposteInscrit). Le contre-temps nourrit le Pacte.
 *    P3 MANIER LE SANG — sous le Masque, l'ordre « 🩸 Manier le sang » (juste
 *       avant la Garde) ne prend pas son tour, une fois par tour, avant sa 1re
 *       action ; une forme coûte 20 % de ses PV max, pris au Pacte (coutManier) :
 *         🗡 Lame     — son prochain coup +50 % (manierLame) ;
 *         🛡 Bouclier — il encaisse le prochain coup qu'elle reçoit (tout le coup,
 *                       manierBouclier) ;
 *         〰 Fouet    — il frappe tout de suite chaque ennemi qui porte la Dette,
 *                       200 % du Pacte dépensé chacun (manierFouet), sans
 *                       absorber la Dette.
 *    P4 RENDRE LE SANG SUR EUX — en rendant le sang, elle le reprend sur ceux
 *       qui portent la Dette : chacun prend 50 % du Pacte (rendreSurEux), sa
 *       Dette est reprise, et ce qui est pris s'ajoute au soin (rendreSoinSurEux).
 *       La cible de Rendre le Sang n'absorbe plus sa Dette dans le même coup.
 *  Pour un banc : PacteDeSang.manier(forme), formes(), forme(), peutManier().
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  LePacteDeSang
 * ═══════════════════════════════════════════════════════════════════════════
 * ═══════════════════════════════════════════════════════════════════════════
 *  VESPER — « juste comme Arlecchino »                                 JOKO
 * ═══════════════════════════════════════════════════════════════════════════
 *  Le canon de JOKO (SYSTEME_DE_MANA) : « Le porteur est affecté par son
 *  propre Trait. Le sang de Vesper est SON sang. » La Dette qui la mine et la
 *  soigne tour à tour, c'est ça.
 *
 *  ① LA DETTE DE SANG — <InscritDette>
 *     « Première Entaille » (une cible) et « Deux Cercles » (tous) inscrivent
 *     la Dette sur ce qu'elles touchent.
 *
 *  ② LE PACTE — le « Bond of Life »
 *     Tout AUTRE coup de Vesper sur un ennemi marqué absorbe la Dette :
 *     Pacte + 65 % de ses PV max, plafonné à 200 %. Le Pacte n'est pas de la
 *     vie : c'est une dette. Il s'affiche au-dessus de la fenêtre des héros.
 *
 *  ③ LE MASQUE ROUGE — dès 30 % de Pacte
 *     Son Attaque et ses techniques de sang (types 10 et 5) frappent plus fort
 *     selon le Pacte (+0,6 × Pacte%), et chaque coup en consomme 7,5 %.
 *
 *  ④ ON NE LA SOIGNE PAS
 *     Un soin sur Vesper rembourse d'abord le Pacte. Et en combat, comme
 *     Arlecchino, il ne rend rien d'autre (réglable : soinsBloques).
 *
 *  ⑤ RENDRE LE SANG — <RendreLeSang>  (compétence 1143, déjà dans le jeu)
 *     Frappe, puis efface le Pacte et la soigne : 50 % du Pacte + 150 % ATQ.
 *
 *  LES TROIS STYLES — gratuits, sans perdre le tour (<StyleVesper: …>)
 *  v2.0 (JOKO, 2026-10-14) : chaque Style a son kit et ses ultimes — c'est
 *  LesStylesDeVesper.js qui les tient. Ici, ce que le Style fait au Pacte :
 *     ⚔ LAME     ses armes et ses poings, rien d'autre : NI PACTE NI MASQUE.
 *                La Dette ne s'absorbe pas, le Masque Rouge ne joue pas, et
 *                les soins passent normalement (soinsEnLame).
 *                ATQ ×1,3, critiques +20 %, DÉF ×0,85 (état 234).
 *     🛡 GARDE    le Masque normal (×1, 7,5 % consommés par coup). DÉF et MDF
 *                ×1,4, elle attire les coups (état 235). L'adaptation et
 *                l'Arme de Sang remplacent l'ancienne Réserve.
 *     🩸 SANG     (l'ancienne Saignée, clé interne « saignee ») la plus
 *                agressive : Masque ×1,5, 10 % consommés par coup qui lui
 *                reviennent en PV, 20 % des dégâts qu'elle inflige aussi,
 *                +5 % PV par tour, AGI ×1,15 (état 236).
 *     (JOKO, 2026-09-26 : « je ne ressens pas la différence en jeu » — avant, hors
 *      Masque, seule la Garde changeait quelque chose.)
 *
 *  Le Pacte et la Réserve s'effacent à la fin du combat ; le Style se garde.
 *  Chaque changement de Style se VOIT : un effet court joué sur Vesper (JOKO :
 *  « un truc très simple, juste que tu le voies ») — trois animations réglables,
 *  rouges comme elle : Lames triples, Dôme gardien, Drain de vie.
 *
 *  ── AVEC LES SYSTÈMES QUI EXISTAIENT DÉJÀ ───────────────────────────────
 *  · LA VOIE DU SANG (MaitriseVoies) lui rendait 45 % des dégâts en PV. Sous
 *    la règle d'Arlecchino, ce vol de vie aurait remboursé le Pacte à chaque
 *    coup : mesuré, un seul coup effaçait 2 375 points de Pacte. Il vit donc
 *    dans le Style SAIGNÉE ; en Lame et en Garde, elle ne boit pas.
 *  · LE RECUL DU MANA NÉGATIF (ManaAffinity, 15 %) reste — c'est son sang.
 *    Mais la part que le Masque ajoute vient de la Dette : elle ne recule
 *    pas. Sans ça, à Pacte plein, un coup lui coûtait 43 % de sa vie.
 *  · « Rendre le Sang » soigne AVANT de frapper : dans l'autre sens, le recul
 *    pouvait la tuer avant que le soin arrive.
 * ═══════════════════════════════════════════════════════════════════════════
 
 *
 * ═══════════════════════════════════════════════════════════════════════════
 *  LesStylesDeVesper
 * ═══════════════════════════════════════════════════════════════════════════
 * ═══════════════════════════════════════════════════════════════════════════
 *  VESPER — TROIS STYLES, TROIS KITS                                    JOKO
 * ═══════════════════════════════════════════════════════════════════════════
 *  JOKO, le 2026-10-14 : « chaque style a ses compétences à lui que d'autres
 *  non » — et pour chacun : Lame « parfait », ulti 2A + 2C ; Sang 3A + 3B
 *  pour l'ulti, 3C pour les techniques ; Garde « parfait », ulti 4B.
 *
 *  LE KIT — <Style: lame|sang|garde> sur une compétence : Vesper ne la voit
 *  (et ne peut la lancer) que dans ce Style. Sans balise : dans les trois.
 *  Les branches vides disparaissent du menu de combat.
 *
 *  ⚔ LAME — ses armes et ses poings, rien d'autre (ni Masque, ni sang, ni
 *  Paroles). <ArtArme: epee|dague|hache|lance|distance|poings> : l'art
 *  n'apparaît que si elle tient une arme de cette famille (paramètre
 *  « familles » : ses Lames Écarlates (type SANG) comptent comme des épées,
 *  la canne comme une lance, la griffe comme les poings ; poings aussi à
 *  mains nues). Le fouet n'a pas d'art à lui. Colère ×0,5. On la soigne
 *  normalement (LePacteDeSang, soinsEnLame).
 *  Une liste marche aussi : <ArtArme: epee, sinon> — « sinon », c'est une
 *  arme d'aucune famille (le fouet, l'éclat).
 *    ⚔ TRANCHE-NÉANT (ulti) — v1.1, JOKO, le 2026-10-26 : « art d'arme de
 *      Vesper (style Lame, selon l'arme tenue), oui donc plusieurs
 *      variantes ». Une par famille, tirée de ses arts : à l'épée (et au
 *      fouet, 445) toute la troupe, elle part avant tout le monde ; à la
 *      dague (1310) un ennemi, la moitié de l'armure ignorée ; à la hache
 *      (1311) toute la troupe, peut étourdir ; à la lance (1312) toute la
 *      troupe, 30 % de l'armure ignorés, ils ralentissent ; à distance
 *      (1313) quatre traits au hasard ; aux poings (1314) un ennemi, peut
 *      donner le vertige. Même prix, même recharge, même contre-coup. Elle
 *      ne voit que celle de l'arme qu'elle tient ; la forme s'annonce.
 *    ☯ ÉTAT DE FLOW (ulti) — n'apparaît que sous 20 % de PV. 3 tours :
 *      deux actions par tour (2C) ; le corps dévie les petits coups et
 *      esquive les gros une fois sur deux — et chaque esquive déclenche une
 *      contre-attaque (2A). Puis l'Épuisement du Flow.
 *      v1.2 (JOKO, le 2026-10-26 : « L4 ») : chaque contre-attaque du Flow est
 *      une riposte du contre-temps — son flux monte, la 3ᵉ est un geste juste.
 *    ⚔ LA VOIE DE L'ARME — v1.2 (« L1 ») : en Lame, un mouvement sans Voie à
 *      lui prend celle de l'arme tenue (voiesDesArmes) : épée Miroir, dague
 *      Éclair, hache Forge, lance Vide, distance Flash, poings Onde. Plus la
 *      Voie du Sang en Lame ; et changer de Style change de Voie.
 *    ⚔ SES ARTS ONT UN VERBE — v1.2 (« L2 ») : chacun le sien, tiré de sa
 *      description (Iaï : il part avant tout le monde ; Couperet : tout le
 *      poids du corps…), écrit sur sa fiche.
 *
 *  🩸 SANG — la plus agressive : Masque ×1,5, vol de vie, aucune Parole.
 *  Colère ×1,5.
 *    🩸 BERSERKER (ulti) — en Rage seulement, et il prend sa place : plus de
 *      coups qui partent vers ludwing. 3 tours : la Colère boit les coups à
 *      la place des PV (3B), puis 1 PV minimum (3A) ; chaque coup la soigne ;
 *      ses techniques BERSEK frappent deux fois. À la fin, le contrecoup :
 *      20 % de sa vie (sans la tuer) et un tour étourdie.
 *    ✶ CONVERGENCE (3C) — le prochain Sang Perçant ×2, à travers toute
 *      défense ; la prochaine Supernova lâche deux éclats de plus.
 *
 *  🛡 GARDE — l'équilibrée. Chaque coup d'un même type (physique, feu…) la
 *  rend plus résistante à ce type : −15 % par coup, jusqu'à −75 % (comme la
 *  roue de Mahoraga). Mais la Garde boit ses PM et ses PT, de plus en plus :
 *  5 %, 10 %, 20 %, 40 %… À zéro, l'armure cède : adaptations perdues,
 *  DÉF et MDF ×0,5 deux tours.
 *    L'ARME DE SANG (ulti, 4B) — tout ce qu'elle a encaissé en Garde (avant
 *      l'adaptation) se fige en arme : un seul coup qui rend tout.
 *
 *  v1.3 (JOKO, le 2026-12-04, sur la mesure des trois Styles : « Le sang se
 *  manie » et « La riposte rend ») :
 *    🩸 LE SANG SE MANIE — la Bible : « son sang se manie par les voies
 *      d'art ». En Sang, 25 de ses techniques sont dans la Voie du Sang : son
 *      flux ne montait jamais, et Sang Perçant faisait les trois quarts de ses
 *      dégâts. Maintenant, passer d'une technique de sang à une AUTRE fait
 *      monter son flux (+1, ×1,15), au flux 3 le geste juste ×1,5 ; la même
 *      deux fois de suite le casse (×0,85), comme avant. (sangSeManie)
 *    🛡 LA RIPOSTE REND — « spécialiste de la CONTRE-ATTAQUE ». En Garde,
 *      chaque riposte (Reflux, Renvoi, contre-temps, une <Riposte> armée)
 *      fait redescendre d'un cran ce que la Garde boit : 40 % → 20 %… Bien
 *      jouée, la Garde tient. (riposteRend)
 *
 *  v1.4 (JOKO, le 2026-12-05 : « quand j'ai joué assez longtemps, je
 *  n'arrive pas à remarquer les changements » ; puis « La ligne du Style »,
 *  « Dans sa liste », et « dans le style sang on récupère à chaque attaque ») :
 *    LA LIGNE DU STYLE — au-dessus du Pacte, avant la Colère : « ⚔ Lame ·
 *      épée → Miroir », « 🩸 Sang · rend 20 % », « 🛡 Garde · boit 10 % » ;
 *      puis la posture et son flux (« ◆ Sang ●●○ » : au troisième, le geste
 *      juste). (ligneDuStyle)
 *    DANS SA LISTE — à droite du nom : « +1 flux », « ✦ geste juste »,
 *      « ✗ casse le flux », « ◆ posture » ; l'aide : « 🩸 Sang · flux
 *      1 → 2 · ×1,15 », « ✦ Geste juste ×1,5 », « ↺ Déjà faite : le flux
 *      retombe ×0,85 ». Calculé par LeMouvement (prevoir), le même chemin
 *      que le coup. (fluxDansLaListe)
 *    LE SANG REND — il rendait déjà 20 % des dégâts à chaque coup
 *      (LePacteDeSang, volDeVieSaignee), sans rien dire : « 🩸 +n PV » flotte
 *      au-dessus d'elle après l'action. (sangSeVoit)
 *
 *  v1.5 (JOKO, le 2026-12-05, sur les pistes de la Lame : « L5 Changer
 *  d'arme » et « L7 Le Flow annoncé ») :
 *    ⚔ CHANGER D'ARME — en Lame, sous ses ordres, avant la Garde : une autre
 *      arme de l'inventaire (celles qu'elle peut porter ; celle qu'elle tient
 *      cochée ✓). Ses arts et sa Voie suivent l'arme (L1) : une autre Voie,
 *      le flux monte. Sans perdre son tour, une fois par tour, avant sa
 *      première action (dans le Flow, ses deux actions gardent la même
 *      arme). L'aide dit la Voie, l'ATQ et les arts qu'elle aura. L'arme
 *      reste en main après le combat. (changerArme)
 *    ☯ LE FLOW ANNONCÉ — dans la ligne du Style : « ☯ Flow à 20 % » sous
 *      flowAnnonce (40 %), « ☯ FLOW PRÊT » quand elle peut le lancer (et
 *      « ☯ L'État de Flow est prêt » flotte une fois), « ☯ Flow épuisé »
 *      après. (flowSeVoit)
 *
 *  v1.3 (JOKO, le 2026-12-14 : « l'état de Flow […] créer avec son don des
 *  armes de sang […] interchanger les styles », puis « F1 et F2 », « (b) la
 *  forme fixe le Style ») :
 *    ☯ LE FLOW NE SCELLE PLUS — l'état 87 n'a plus le sceau des types 1, 2
 *      et 3 : l'Attaque (et ses deux coups de plus), la Garde, ses capacités
 *      et ses ultimes restent.
 *    🩸 FORGER — dans le Flow, sous ses ordres, avant la Garde : une forme de
 *      sang. Une arme de la Lame (épée, dague, hache, lance, arc, poings : sa
 *      Voie et ses arts), le fouet (le Sang), le bouclier (la Garde) — la forme
 *      fixe le Style. L'arme tenue ne bouge pas (ni ses statistiques) : la
 *      forme est ce que lisent les arts et les Voies. 5 % de ses PV (le sang
 *      versé entre au Pacte en Sang et en Garde), sans perdre son tour, une
 *      fois par tour, avant sa 1re action. Elle se défait à la fin du Flow.
 *      Dans le Flow, « Changer d'arme » s'efface. (forger, armesDeSang)
 *
 *  v1.4 (JOKO, le 2026-12-14, sur la mesure du kit Lame : « R1, R2, R3 ») :
 *    🩸 LES ARTS DE SANG — dans le Flow, les arts de l'arme forgée se paient
 *      en PV (le tiers de leurs PM en % de ses PV max, 5 % au moins) et
 *      frappent ×1,3. (artsDeSang)
 *    ⚑ LA FINITION — le 3ᵉ art de chaque arme frappe ×1,5 à 2 de flux ou
 *      plus. (finition)
 *    ⛓ LES ENCHAÎNEMENTS — Attaque Consécutive, Double, Triple Attaque :
 *      +1, +1, +2 de flux, jamais jusqu'au geste juste. (enchainements)
 *
 *  💢 LA COLÈRE — une jauge de 0 à 100 (elle remplace la « maîtrise de soi »
 *  de l'ancienne santé mentale). +10 par coup reçu ; les interactions la
 *  font monter aussi (LesInteractions.js : la Vanne de ludwing, +50 — et il
 *  se prend un coup). À 100 : la Rage, 2 tours. Elle
 *  frappe 50 % plus fort, +25 % de critiques — et ses coups à cible unique
 *  visent ludwing 60 % du temps. Tu la pilotes toujours.
 * ═══════════════════════════════════════════════════════════════════════════
 */

//#############################################################################
// LePacteDeSang
//#############################################################################
(function () {
    'use strict';
    var P = PluginManager.parameters('Vesper');
    var VESPER = parseInt(P['acteur'] || 1, 10);
    var DETTE = parseInt(P['etatDette'] || 233, 10);
    var ABSORB = parseFloat(P['absorption'] || 65) / 100;
    var CAP = parseFloat(P['plafond'] || 200) / 100;
    var SEUIL = parseFloat(P['seuilMasque'] || 30) / 100;
    var K = parseFloat(P['bonusMasque'] || 0.6);
    var CONSO = parseFloat(P['consommation'] || 7.5) / 100;
    var BLOQUE = String(P['soinsBloques'] || 'true') === 'true';
    var SOINS_LAME = String(P['soinsEnLame'] || 'true') === 'true';
    /** En Lame (v2.0), le Pacte est posé : les soins passent tels quels. */
    function pacteEnSuspens(a) { return SOINS_LAME && style(a) === 'lame'; }
    var ETAT_STYLE = {
        lame: parseInt(P['etatStyleLame'] || 234, 10),
        garde: parseInt(P['etatStyleGarde'] || 235, 10),
        saignee: parseInt(P['etatStyleSaignee'] || 236, 10)
    };
    var VOL_SAIGNEE = parseFloat(P['volDeVieSaignee'] || 20) / 100;
    var ANIM_STYLE = {
        lame: parseInt(P['animStyleLame'] || 371, 10),
        garde: parseInt(P['animStyleGarde'] || 439, 10),
        saignee: parseInt(P['animStyleSaignee'] || 435, 10)
    };
    var STYLES = ['lame', 'garde', 'saignee'];
    var NOM_STYLE = { lame: '⚔ Lame', garde: '🛡 Garde', saignee: '🩸 Sang' };
    var TYPES_MASQUE = [10, 5];                   // sang, BERSEK
    var RESERVE_MAX = 0.30;                       // de ses PV max
    // v1.2, son pouvoir (JOKO, 2026-12-10 : P1 à P4)
    function nb(k, d) { var v = P[k]; return (v === undefined || v === '') ? d : Number(v); }
    function vrai(k) { return String(P[k] === undefined || P[k] === '' ? 'true' : P[k]) !== 'false'; }
    var SANG_VERSE = nb('sangVerse', 100) / 100;
    var RIPOSTE_INSCRIT = vrai('riposteInscrit');
    var MANIER = vrai('manier');
    var NOM_MANIER = String(P['nomManier'] || '🩸 Manier le sang'), NOM_MANIE = String(P['nomManie'] || '🩸 Sang manié');
    var COUT_MANIER = nb('coutManier', 20) / 100, MANIER_LAME = nb('manierLame', 50) / 100;
    var MANIER_BOUCLIER = nb('manierBouclier', 0) / 100, MANIER_FOUET = nb('manierFouet', 200) / 100;
    var SON_MANIER = String(P['sonManier'] === undefined ? 'Absorb1' : P['sonManier']);
    var RENDRE_SUR_EUX = nb('rendreSurEux', 50) / 100, RENDRE_SOIN = nb('rendreSoinSurEux', 100) / 100;

    // ── outils ──────────────────────────────────────────────────────────────
    function estVesper(b) { return !!(b && b.isActor && b.isActor() && b.actorId() === VESPER); }
    function enCombat() { return !!($gameParty && $gameParty.inBattle()); }
    function journal(t) {
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w) { w.push('addText', t); }
    }
    // Le journal est muet en vue de côté (SimpleMsgSideView) : ce qui doit se voir flotte aussi au-dessus de qui
    // le fait (2026-10-23 ; le journal reste, pour les bancs).
    function annonce(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, texte, couleur || '#ffffff'); }
    }
    function pacte(a) { return Math.max(0, a._pacte || 0); }
    function pactePct(a) { return a.mhp > 0 ? pacte(a) / a.mhp : 0; }
    function poserPacte(a, v) { a._pacte = Math.max(0, Math.min(Math.floor(v), Math.floor(CAP * a.mhp))); }
    // v2.0 : en Lame, le Masque est retiré — elle ne frappe qu'avec ses armes.
    function masque(a) { return style(a) !== 'lame' && pactePct(a) >= SEUIL; }
    function style(a) { return (a && a._styleVesper) || 'lame'; }
    function tag(it, nom) { return !!(it && it.meta && it.meta[nom] !== undefined); }
    function sousMasque(action) {
        var it = action.item();
        if (!it) { return false; }
        if (action.isAttack && action.isAttack()) { return true; }
        return action.isSkill() && TYPES_MASQUE.indexOf(it.stypeId) >= 0;
    }

    /** Un soin qu'ELLE s'accorde (Rendre le Sang, Saignée) : il passe. */
    function soigner(a, v) {
        if (v <= 0) { return; }
        a._soinAutorise = true;
        try { a.gainHp(v); } finally { a._soinAutorise = false; }
        if (enCombat() && a.startDamagePopup) {
            a.result().hpDamage = -v; a.result().hpAffected = true; a.startDamagePopup();
        }
    }

    /** `visuel === false` : sans l'effet (la reprise du Style au début du combat). */
    function changerStyle(a, s, visuel) {
        if (STYLES.indexOf(s) < 0) { return; }
        a._styleVesper = s;
        STYLES.forEach(function (x) { if (a.isStateAffected(ETAT_STYLE[x])) { a.eraseState(ETAT_STYLE[x]); } });
        if (ETAT_STYLE[s] > 0 && $dataStates[ETAT_STYLE[s]]) { a.addNewState(ETAT_STYLE[s]); }
        a.refresh();
        // Le changement se voit : une animation courte sur son sprite (vue de côté).
        if (visuel !== false && enCombat() && ANIM_STYLE[s] > 0 && $dataAnimations[ANIM_STYLE[s]] && a.startAnimation) {
            a.startAnimation(ANIM_STYLE[s], false, 0);
        }
    }

    // ── ② et ⑤ : absorber, inscrire, rendre ─────────────────────────────────
    var _apply = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        var u = this.subject(), it = this.item();
        var vesper = estVesper(u) && enCombat();
        var avaitDette = vesper && target && target.isEnemy && target.isEnemy() && target.isStateAffected(DETTE);

        // ⑤ Rendre le Sang : on soigne AVANT de frapper. Dans l'autre sens, le
        //   recul du mana négatif (ManaAffinity, 15 % des dégâts) pouvait la
        //   tuer avant que le soin n'arrive — mesuré : −2 683 PV, puis +582.
        if (vesper && tag(it, 'RendreLeSang') && !this._sangRendu) {
            this._sangRendu = true;
            var p = pacte(u);
            // P4 (v1.2) : elle le reprend sur ceux qui portent la Dette — leur Dette est reprise, ce qui est pris s'ajoute au soin
            var repris = reprendreSurEux(u, p);
            if (repris.porteurs > 0) { avaitDette = false; }
            var soin = Math.floor(p * 0.5 + u.atk * 1.5 + repris.pris * RENDRE_SOIN);
            poserPacte(u, 0);
            soigner(u, soin);
            journal('\\C[2]🩸 ' + u.name() + ' rend le sang : +' + soin + ' PV. Le Pacte est effacé.\\C[0]');
            annonce(u, '🩸 Le sang rendu · +' + soin + ' PV', '#ff6070');
        }

        _apply.call(this, target);
        if (!vesper || !target) { return; }
        var touche = target.result() && target.result().isHit();

        if (target.isEnemy() && touche) {
            // Absorber : tout coup de Vesper qui n'est PAS celui qui inscrit — sauf en
            // Lame, où il n'y a ni Pacte ni Masque.
            if (avaitDette && !tag(it, 'InscritDette') && style(u) !== 'lame') {
                target.removeState(DETTE);
                var av = pactePct(u);
                poserPacte(u, pacte(u) + ABSORB * u.mhp);
                journal('\\C[18]🩸 ' + u.name() + ' absorbe la Dette — Pacte ' + Math.round(pactePct(u) * 100) + ' %'
                    + (av < SEUIL && masque(u) ? ' · MASQUE ROUGE' : '') + '\\C[0]');
                annonce(u, '🩸 Dette absorbée · ' + Math.round(pactePct(u) * 100) + ' %' + (av < SEUIL && masque(u) ? ' · MASQUE' : ''), '#ff6070');
            }
            // Inscrire : les techniques qui marquent.
            if (tag(it, 'InscritDette')) {
                target.addState(DETTE);
            }
        }

        // Style changé par une action (IA, combat automatique)
        if (it && it.meta && it.meta.StyleVesper) { changerStyle(u, String(it.meta.StyleVesper).trim().toLowerCase()); }
    };

    // ── ③ le Masque Rouge ───────────────────────────────────────────────────
    // v2.0 : la Réserve et la Libération de la Garde sont remplacées par
    // l'adaptation et l'Arme de Sang (LesStylesDeVesper.js).
    var _valeur = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _valeur.call(this, target, critical);
        var u = this.subject();
        if (!enCombat()) { return v; }
        // Elle frappe
        if (estVesper(u) && v > 0 && target && target.isEnemy && target.isEnemy()) {
            var s = style(u);
            if (masque(u) && sousMasque(this)) {
                var k = K * (s === 'saignee' ? 1.5 : 1);
                var base = v;
                v = Math.floor(v * (1 + k * pactePct(u)));
                this._partMasque = v - base;       // cette part-là ne recule pas (voir executeDamage)
            }
        }
        return v;
    };

    // Chaque coup sous le Masque consomme le Pacte — une fois par coup porté.
    var _degats = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        var u = this.subject();
        var soinSurVesper = estVesper(target) && enCombat() && value < 0 && !target._soinAutorise && !pacteEnSuspens(target);
        _degats.call(this, target, value);
        if (soinSurVesper) {
            // Le soin a été bu par la Dette (voir gainHp) : on n'affiche pas un
            // chiffre vert qui n'a rien rendu.
            target.result().hpDamage = 0;
        }
        if (estVesper(u) && enCombat() && value > 0 && target && target.isEnemy && target.isEnemy()) {
            // JOKO, 2026-09-26 : « je ne ressens pas la différence en jeu ». Sans le Masque, seule la
            // Garde se voyait. La Saignée boit maintenant à chaque coup, Masque ou pas (réglable).
            if (style(u) === 'saignee' && VOL_SAIGNEE > 0) {
                var volStyle = Math.floor(value * VOL_SAIGNEE);
                if (!volDeVie(u, volStyle, 'style', true)) { soigner(u, volStyle); }
            }
            if (masque(u) && sousMasque(this)) {
                var part = style(u) === 'saignee' ? 0.10 : CONSO;
                var brule = Math.floor(pacte(u) * part);
                poserPacte(u, pacte(u) - brule);
                if (style(u) === 'saignee' && brule > 0) { soigner(u, brule); }
            }
        }
    };

    // ── F2 · un coup, un vol de vie : le plus fort ──────────────────────────
    // JOKO, 2026-12-06, sur la mesure des doublons : « La plus forte ». Quatre choses lui rendaient des
    // PV à chaque coup porté, et elles s'additionnaient : le Style Sang (volDeVieSaignee, 20 %), la Voie
    // du Sang (MaitriseVoies, 45 %), le Berserker (25 %) et le drain de la fiche (MV, 100 %) — un coup en
    // Sang rendait 67 %, la Pluie de Flèches 193 %. Pendant un coup sur un ennemi, chacune dit ce qu'elle
    // rendrait ; à la fin du coup, seule la plus forte rend. Le Pacte brûlé sous le Masque n'en est pas :
    // c'est la Dette qui paie, il rend toujours à côté. Réglage « volUnSeul » (non : elles s'additionnent).
    function volUn() { return String(P['volUnSeul'] || 'true') !== 'false'; }   // lu à chaque coup : un banc peut le couper
    /** Une part de vol de vie pendant un coup : gardée pour la fin du coup (vrai) ou à rendre tout de suite (faux). */
    function volDeVie(u, v, source, accorde, dire) {
        if (!volUn() || !u || !u._potVol || !estVesper(u)) { return false; }
        if (v > 0) { u._potVol.push({ v: v, source: source, accorde: !!accorde, dire: dire }); }
        return true;
    }
    /** Un soin sans accord (la Voie du Sang, le drain de la fiche) passerait-il ? Le même chemin que gainHp, plus bas. */
    function passeSansAccord(u) {
        if (pacteEnSuspens(u)) { return true; }
        var sonAction = BattleManager._subject === u && BattleManager._action
            && BattleManager._action.isSkill && BattleManager._action.isSkill();
        if (sonAction) { return style(u) === 'saignee'; }
        return pacte(u) <= 0 && !BLOQUE;   // hors de son action : la Dette boit d'abord le soin, s'il y a un Pacte
    }
    function rendreLePlusFort(u, pot) {
        if (!pot || !pot.length || !u.isAlive()) { return; }
        var meilleur = null, aBoire = null;
        pot.forEach(function (x) {
            if (x.accorde || passeSansAccord(u)) { if (!meilleur || x.v > meilleur.v) { meilleur = x; } }
            else if (!aBoire || x.v > aBoire.v) { aBoire = x; }
        });
        u._dernierVol = meilleur ? { source: meilleur.source, v: meilleur.v, parts: pot.length } : null;
        var x = meilleur || aBoire;   // rien ne passe : la Dette boit le plus fort, comme avant
        if (typeof x.dire === 'function') { try { x.dire(); } catch (e) {} }   // sa ligne de journal, comme avant
        if (x.accorde) { soigner(u, x.v); return; }
        var avant = u.hp;
        u.gainHp(x.v);
        if (u.hp > avant && u.startDamagePopup) { u.startDamagePopup(); }
    }
    var _appliquerVol = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        var u = this.subject();
        if (!volUn() || !enCombat() || !estVesper(u) || u._potVol || !target || !target.isEnemy || !target.isEnemy()) {
            return _appliquerVol.call(this, target);
        }
        u._potVol = [];
        try { _appliquerVol.call(this, target); } finally {
            var pot = u._potVol; u._potVol = null;
            rendreLePlusFort(u, pot);
        }
    };
    // le drain de la fiche (type « drainer les PV ») : une part comme les autres
    var _draine = Game_Action.prototype.gainDrainedHp;
    Game_Action.prototype.gainDrainedHp = function (value) {
        var u = this.subject();
        if (this.isDrain() && this._reflectionTarget === undefined && value > 0 && volDeVie(u, value, 'fiche', false)) { return; }
        _draine.call(this, value);
    };

    // ── le recul du mana négatif ne porte pas sur la part du Masque ─────────
    // ManaAffinity fait payer 15 % des dégâts en PV à qui frappe en mana
    // négatif — c'est le canon : « le sang de Vesper est SON sang ». Mais la
    // part que le Masque ajoute vient de la Dette, pas de sa chair. Sans cette
    // règle, un coup en Lame à Pacte plein lui coûtait 43 % de sa vie.
    var _execDegats = Game_Action.prototype.executeDamage;
    Game_Action.prototype.executeDamage = function (target, value) {
        var u = this.subject(), part = this._partMasque || 0;
        this._partMasque = 0;
        if (estVesper(u) && value > 0 && part > 0) { u._ratioRecul = Math.max(0, (value - part) / value); }
        try { _execDegats.call(this, target, value); } finally { if (u) { u._ratioRecul = null; } }
    };

    // ── ④ on ne la soigne pas ───────────────────────────────────────────────
    // Tous les soins de MV passent par gainHp : sorts, objets, régénération,
    // drain. C'est là qu'on se met en travers.
    //
    // ⚠ Vesper avait déjà un vol de vie : la Voie du Sang (MaitriseVoies,
    //   45 % des dégâts). Laissé tel quel sous la règle d'Arlecchino, il
    //   remboursait le Pacte à chaque coup — mesuré : un seul coup effaçait
    //   2 375 points de Pacte, le Masque ne tenait pas deux tours. On le range
    //   donc là où il a du sens : dans le Style Saignée.
    //     Lame, Garde  — le sang qu'elle boit ne lui revient pas (Arlecchino).
    //     Saignée      — la Voie du Sang boit pour elle, comme avant.
    //   Les soins des AUTRES remboursent le Pacte, puis ne rendent rien.
    var _gainHp = Game_Battler.prototype.gainHp;
    Game_Battler.prototype.gainHp = function (value) {
        if (estVesper(this) && enCombat()) {
            if (value < 0 && this._ratioRecul !== null && this._ratioRecul !== undefined) {
                value = -Math.floor(-value * this._ratioRecul);
                if (value === 0) { return; }
            }
            if (value > 0 && !this._soinAutorise && !pacteEnSuspens(this)) {
                var sonAction = BattleManager._subject === this && BattleManager._action
                    && BattleManager._action.isSkill && BattleManager._action.isSkill();
                if (sonAction) {
                    if (style(this) === 'saignee') { return _gainHp.call(this, value); }
                    return;
                }
                var p = pacte(this);
                if (p > 0) {
                    var rembourse = Math.min(p, value);
                    poserPacte(this, p - rembourse);
                    journal('\\C[8]🩸 La Dette boit le soin : −' + rembourse + ' au Pacte.\\C[0]');
                    annonce(this, '🩸 La Dette boit le soin', '#b0b0b0');
                    return;
                }
                if (BLOQUE) { return; }
            }
        }
        _gainHp.call(this, value);
    };

    // ── les Styles : gratuits, sans perdre le tour ──────────────────────────
    var _okSkill = Scene_Battle.prototype.onSkillOk;
    Scene_Battle.prototype.onSkillOk = function () {
        var sk = this._skillWindow.item(), a = BattleManager.actor();
        if (sk && sk.meta && sk.meta.StyleVesper && estVesper(a)) {
            changerStyle(a, String(sk.meta.StyleVesper).trim().toLowerCase());
            SoundManager.playEquip();
            this._skillWindow.refresh();
            this._statusWindow.refresh();
            // retour au menu de Vesper : le tour n'est pas perdu
            this._skillWindow.hide();
            this._actorCommandWindow.activate();
            return;
        }
        _okSkill.call(this);
    };

    // ── début et fin de combat ──────────────────────────────────────────────
    function remettre(a) {
        if (!a) { return; }
        a._pacte = 0; a._reserve = 0;
        a._lameDeSang = 0; a._bouclierDeSang = 0; a._sangManie = false;
        STYLES.forEach(function (x) { if (a.isStateAffected(ETAT_STYLE[x])) { a.eraseState(ETAT_STYLE[x]); } });
    }
    var _debut = BattleManager.startBattle;
    BattleManager.startBattle = function () {
        _debut.call(this);
        var a = $gameActors.actor(VESPER);
        if (a && $gameParty.battleMembers().indexOf(a) >= 0) {
            remettre(a);
            changerStyle(a, a._styleVesper || 'lame', false);   // on garde le dernier style choisi, sans l'effet
        }
    };
    var _fin = BattleManager.endBattle;
    BattleManager.endBattle = function (result) {
        remettre($gameActors.actor(VESPER));
        return _fin.call(this, result);
    };

    // ══ v1.2 · SON POUVOIR ═══════════════════════════════════════════════════
    // JOKO, 2026-12-10 : « J'aimerais que tu développes beaucoup plus son pouvoir », puis, sur les pistes :
    // P1, P2, P3 et P4. La Bible : « son don change son mana en sang, et ce sang se manie par les voies
    // d'art », « une attaque de sang n'a pas de formule », « le sang se paie en sang ».
    /** Les ennemis debout qui portent la Dette. */
    function porteursDeDette() {
        return $gameTroop ? $gameTroop.aliveMembers().filter(function (e) { return e.isStateAffected(DETTE); }) : [];
    }
    /** Du sang qui frappe sans formule (le fouet, Rendre le Sang sur eux) : ce qu'il a vraiment pris. */
    function frapperDeSang(e, d) {
        if (!e || !e.isAlive() || d <= 0) { return 0; }
        var avant = e.hp;
        e.gainHp(-Math.floor(d));
        if (e.startDamagePopup) { e.startDamagePopup(); }
        e.clearResult();
        if (e.isDead() && e.performCollapse) { e.performCollapse(); }
        return avant - e.hp;
    }
    /** P4 : Rendre le Sang reprend le sang sur ceux qui portent la Dette. */
    function reprendreSurEux(u, p) {
        var r = { porteurs: 0, pris: 0 };
        if (RENDRE_SUR_EUX <= 0 || p <= 0) { return r; }
        porteursDeDette().forEach(function (e) {
            e.removeState(DETTE);
            r.porteurs++;
            r.pris += frapperDeSang(e, p * RENDRE_SUR_EUX);
            annonce(e, '🩸 Le sang repris', '#ff6070');
        });
        if (r.porteurs) {
            journal('\\C[2]🩸 Elle reprend le sang sur ' + r.porteurs + (r.porteurs > 1 ? ' porteurs' : ' porteur') + ' de la Dette : ' + r.pris + '.\\C[0]');
        }
        return r;
    }

    // ── P1 · le sang versé entre dans le Pacte ──────────────────────────────
    /** Une technique de son don : ses branches sang et Berserk (10, 5), ou une <Voie: sang>. */
    function duDon(skill) {
        if (!skill) { return false; }
        if (TYPES_MASQUE.indexOf(skill.stypeId) >= 0) { return true; }
        return !!(skill.meta && skill.meta.Voie && String(skill.meta.Voie).trim().toLowerCase() === 'sang');
    }
    var _payer = Game_BattlerBase.prototype.paySkillCost;
    Game_BattlerBase.prototype.paySkillCost = function (skill) {
        var compte = SANG_VERSE > 0 && estVesper(this) && enCombat() && style(this) !== 'lame' && duDon(skill);
        var avant = compte ? this._hp : 0;
        _payer.call(this, skill);
        if (!compte) { return; }
        var verse = avant - this._hp;
        if (verse <= 0) { return; }
        var gain = Math.floor(verse * SANG_VERSE), av = pactePct(this);
        poserPacte(this, pacte(this) + gain);
        this._sangVerse = gain;
        var dit = '🩸 Le sang versé · Pacte ' + Math.round(pactePct(this) * 100) + ' %' + (av < SEUIL && masque(this) ? ' · MASQUE' : '');
        journal('\\C[18]' + dit + '\\C[0]');
        annonce(this, dit, '#ff8090');
    };

    // ── P2 · en Sang, la riposte inscrit la Dette ───────────────────────────
    /** Appelée par StylesVesper.riposte (LeMouvement.riposte) : l'ennemi qui agit est celui que la riposte frappe. */
    function riposteInscrit(b) {
        if (!RIPOSTE_INSCRIT || !estVesper(b) || !enCombat() || style(b) !== 'saignee') { return false; }
        var e = BattleManager._subject;
        if (!e || !e.isEnemy || !e.isEnemy() || !e.isAlive() || !$dataStates[DETTE]) { return false; }
        var deja = e.isStateAffected(DETTE);
        e.addState(DETTE);
        if (!e.isStateAffected(DETTE)) { return false; }
        if (!deja) {
            annonce(e, '🩸 Dette inscrite', '#ff6070');
            journal('\\C[18]🩸 La riposte inscrit la Dette sur ' + e.name() + '.\\C[0]');
        }
        return true;
    }

    // ── P3 · Manier le sang ─────────────────────────────────────────────────
    var FORMES = ['lame', 'bouclier', 'fouet'];
    var NOM_FORME = { lame: '🗡 Lame de sang', bouclier: '🛡 Bouclier de sang', fouet: '〰 Fouet de sang' };
    function coutManier(a) { return Math.max(1, Math.floor(COUT_MANIER * a.mhp)); }
    function montrerManier(a) { return MANIER && enCombat() && estVesper(a) && style(a) !== 'lame' && masque(a); }
    function peutManier(a) {
        return montrerManier(a) && !a._sangManie && (a._actionInputIndex || 0) === 0 && a.canMove() && pacte(a) >= coutManier(a);
    }
    /** Ce que cette forme ferait là (rien : elle est grisée). */
    function formePossible(a, f) {
        if (f === 'lame') { return !a._lameDeSang; }
        if (f === 'bouclier') { return !a._bouclierDeSang; }
        if (f === 'fouet') { return porteursDeDette().length > 0; }
        return false;
    }
    function bouclierMax(a) { return MANIER_BOUCLIER > 0 ? Math.floor(MANIER_BOUCLIER * a.mhp) : Infinity; }
    /** Elle donne cette forme à son sang. Vrai si c'est fait. */
    function manier(a, f) {
        if (!peutManier(a) || FORMES.indexOf(f) < 0 || !formePossible(a, f)) { return false; }
        var cout = coutManier(a);
        poserPacte(a, pacte(a) - cout);
        a._sangManie = true;
        if (f === 'lame') {
            a._lameDeSang = MANIER_LAME;
            annonce(a, '🗡 Lame de sang · +' + Math.round(MANIER_LAME * 100) + ' %', '#ff6070');
        } else if (f === 'bouclier') {
            a._bouclierDeSang = bouclierMax(a);
            annonce(a, '🛡 Bouclier de sang', '#ff8090');
        } else {
            var total = 0, n = 0;
            porteursDeDette().forEach(function (e) { total += frapperDeSang(e, cout * MANIER_FOUET); n++; });
            annonce(a, '〰 Fouet de sang · ' + n + (n > 1 ? ' porteurs' : ' porteur'), '#ff6070');
            a._fouetPris = total;
        }
        journal('\\C[18]' + NOM_FORME[f] + ' : −' + cout + ' au Pacte.\\C[0]');
        if (SON_MANIER) { AudioManager.playSe({ name: SON_MANIER, volume: 90, pitch: 100, pan: 0 }); }
        return true;
    }
    /** La forme qui attend (pour la ligne). */
    function formeEnAttente(a) {
        if (!a) { return ''; }
        if (a._lameDeSang) { return '🗡 +' + Math.round(a._lameDeSang * 100) + ' %'; }
        if (a._bouclierDeSang) { return '🛡 bouclier'; }
        return '';
    }
    // 🗡 la lame : son prochain coup sur un ennemi (tous les coups de cette action)
    var _valeurLame = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _valeurLame.call(this, target, critical), u = this.subject();
        if (enCombat() && estVesper(u) && u._lameDeSang && v > 0 && target && target.isEnemy && target.isEnemy()
            && BattleManager._subject === u && BattleManager._action === this) {
            v = Math.floor(v * (1 + u._lameDeSang));
            u._lameUsee = true;
        }
        return v;
    };
    // 🛡 le bouclier : le prochain coup qu'elle reçoit d'un ennemi
    var _degatsBouclier = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        var u = this.subject();
        if (enCombat() && estVesper(target) && target._bouclierDeSang && value > 0 && u && u.isEnemy && u.isEnemy()) {
            var pris = Math.min(value, target._bouclierDeSang);
            target._bouclierDeSang = 0;
            value -= pris;
            annonce(target, '🛡 Le bouclier de sang encaisse · ' + pris, '#ff8090');
            journal('\\C[18]🛡 Le bouclier de sang encaisse ' + pris + '.\\C[0]');
        }
        _degatsBouclier.call(this, target, value);
    };
    var _finAction = BattleManager.endAction;
    BattleManager.endAction = function () {
        var b = this._subject;
        if (estVesper(b) && b._lameUsee) { b._lameDeSang = 0; b._lameUsee = false; }
        _finAction.apply(this, arguments);
    };
    var _saisieManier = BattleManager.startInput;
    BattleManager.startInput = function () {
        var a = $gameActors.actor(VESPER);
        if (a) { a._sangManie = false; }
        _saisieManier.apply(this, arguments);
    };

    var _ordreGardeManier = Window_ActorCommand.prototype.addGuardCommand;
    Window_ActorCommand.prototype.addGuardCommand = function () {
        var a = this._actor;
        if (a && montrerManier(a)) { this.addCommand(a._sangManie ? NOM_MANIE : NOM_MANIER, 'manierSang', peutManier(a)); }
        _ordreGardeManier.call(this);
    };
    var _ordresManier = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function () {
        _ordresManier.call(this);
        this._actorCommandWindow.setHandler('manierSang', this.commandeManierSang.bind(this));
    };

    function Window_ManierSang() { this.initialize.apply(this, arguments); }
    Window_ManierSang.prototype = Object.create(Window_Command.prototype);
    Window_ManierSang.prototype.constructor = Window_ManierSang;
    Window_ManierSang.prototype.windowWidth = function () { return 420; };
    Window_ManierSang.prototype.numVisibleRows = function () { return 3; };
    Window_ManierSang.prototype.standardBackOpacity = function () { return 255; };
    Window_ManierSang.prototype.makeCommandList = function () {
        var a = this._acteur, moi = this;
        if (!a) { return; }
        FORMES.forEach(function (f) { moi.addCommand(NOM_FORME[f], 'forme', formePossible(a, f), f); });
    };
    Window_ManierSang.prototype.ouvrirPour = function (a) {
        this._acteur = a;
        this.refresh();
        var h = this._helpWindow;
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = h ? h.y + h.height + 8 : (Graphics.boxHeight - this.height) / 2;
        var i = 0;
        while (i < this.maxItems() - 1 && !this.isCommandEnabled(i)) { i++; }
        this.select(i); this.show(); this.open(); this.activate();
    };
    /** Ce que chaque forme fera, avec les chiffres des réglages. */
    function aideForme(a, f) {
        var cout = coutManier(a), apres = Math.round((pacte(a) - cout) / a.mhp * 100);
        var pied = '−' + cout + ' au Pacte (' + Math.round(pactePct(a) * 100) + ' → ' + apres + ' %' + (apres / 100 < SEUIL ? ', le Masque tombe' : '') + ') · ne prend pas son tour';
        if (f === 'lame') {
            return (a._lameDeSang ? 'Déjà prête. ' : '') + 'Son prochain coup sur un ennemi frappe +' + Math.round(MANIER_LAME * 100) + ' %.\n' + pied;
        }
        if (f === 'bouclier') {
            var m = bouclierMax(a);
            return (a._bouclierDeSang ? 'Déjà levé. ' : '') + 'Il encaisse le prochain coup qu\'elle reçoit d\'un ennemi' + (m === Infinity ? ', tout entier.' : ', jusqu\'à ' + m + ' PV.') + '\n' + pied;
        }
        var n = porteursDeDette().length;
        return (n ? 'Il frappe les ' + n + ' ennemi' + (n > 1 ? 's' : '') + ' qui portent la Dette : ' + Math.floor(cout * MANIER_FOUET) + ' chacun (sans absorber la Dette).'
            : 'Personne ne porte la Dette.') + '\n' + pied;
    }
    Window_ManierSang.prototype.updateHelp = function () {
        var h = this._helpWindow, a = this._acteur, f = this.currentExt();
        if (h && a && f) { h.setText(aideForme(a, f)); }
    };
    var _fenetresManier = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetresManier.call(this);
        var w = this._fenetreManierSang = new Window_ManierSang(0, 0);
        w.setHandler('forme', this.manierSangOk.bind(this));
        w.setHandler('cancel', this.manierSangFin.bind(this));
        w.setHelpWindow(this._helpWindow);
        w.deactivate(); w.hide();
        this.addWindow(w);
    };
    Scene_Battle.prototype.commandeManierSang = function () {
        var a = BattleManager.actor(), w = this._fenetreManierSang;
        if (!a || !w || !peutManier(a)) { this._actorCommandWindow.activate(); return; }
        this._actorCommandWindow.deactivate();
        w.ouvrirPour(a);
        this._helpWindow.show(); w.updateHelp();
    };
    Scene_Battle.prototype.manierSangOk = function () {
        var a = BattleManager.actor(), w = this._fenetreManierSang;
        if (a && manier(a, w.currentExt())) { this._statusWindow.refresh(); }
        this.manierSangFin();
    };
    Scene_Battle.prototype.manierSangFin = function () {
        var a = BattleManager.actor(), w = this._fenetreManierSang, c = this._actorCommandWindow, i = c.index();
        w.deactivate(); w.hide(); this._helpWindow.hide();
        c.refresh(); c.select(Math.max(0, Math.min(i, c.maxItems() - 1))); c.activate();
        if (!a) { c.deactivate(); }
    };
    // Tant qu'on choisit la forme, c'est elle la fenêtre de saisie (sinon MV rouvre les ordres derrière : CLAUDE.md §7).
    var _saisieManierActive = Scene_Battle.prototype.isAnyInputWindowActive;
    Scene_Battle.prototype.isAnyInputWindowActive = function () {
        return !!(this._fenetreManierSang && this._fenetreManierSang.active) || _saisieManierActive.call(this);
    };

    // ── à l'écran : le Pacte, le Masque, le Style, la Réserve ───────────────
    function Window_Pacte() { this.initialize.apply(this, arguments); }
    Window_Pacte.prototype = Object.create(Window_Base.prototype);
    Window_Pacte.prototype.constructor = Window_Pacte;
    Window_Pacte.prototype.initialize = function (y) {
        Window_Base.prototype.initialize.call(this, 0, y, 300, this.fittingHeight(1));
        this.opacity = 0; this._cle = ''; this.refresh();
    };
    // v1.0 de Vesper.js (JOKO, 2026-12-06 : « F1 Un plugin par héros ») : une seule ligne — le Pacte et le
    // Masque s'écrivent dans celle du Style (plus bas) ; celle-ci se tait (gardée : on la nomme ailleurs).
    function uneLigne() { return String(P['uneLigne'] || 'true') !== 'false'; }
    Window_Pacte.prototype.refresh = function () {
        this.contents.clear();
        if (uneLigne()) { return; }
        var a = $gameActors.actor(VESPER);
        if (!a || $gameParty.battleMembers().indexOf(a) < 0) { return; }
        var la = this.contentsWidth(), p = pactePct(a), part = Math.min(1, p / CAP);
        this.contents.fillRect(0, 8, la, 20, 'rgba(0,0,0,0.55)');
        this.contents.gradientFillRect(0, 8, Math.floor(la * part), 20, '#5a0010', '#e0283c', false);
        // le seuil du Masque, en trait fin
        this.contents.fillRect(Math.floor(la * SEUIL / CAP), 6, 2, 24, '#ffd0d0');
        this.contents.fontSize = 17;
        this.contents.outlineColor = 'rgba(0,0,0,0.9)';
        this.changeTextColor('#ffffff');
        var t = (style(a) === 'lame' ? '⚔ sans Masque' : '🩸 ' + Math.round(p * 100) + ' %' + (masque(a) ? ' · MASQUE' : ''))
            + ' · ' + NOM_STYLE[style(a)];
        this.drawText(t, 4, 2, la - 8, 'left');
        this.resetTextColor();
    };
    Window_Pacte.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        var a = $gameActors.actor(VESPER);
        var cle = a ? (pacte(a) + '/' + style(a) + '/' + (a._reserve || 0) + '/' + a.mhp) : '';
        if (cle !== this._cle) { this._cle = cle; this.refresh(); }
    };
    var _fenetres = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetres.call(this);
        var sw = this._statusWindow;
        var y = sw ? sw.y - 56 : Graphics.boxHeight - 240;
        this._fenetrePacte = new Window_Pacte(y);
        this.addChild(this._fenetrePacte);
    };

    // ── de quoi le mesurer sans deviner ─────────────────────────────────────
    window.PacteDeSang = {
        pacte: function () { var a = $gameActors.actor(VESPER); return a ? pacte(a) : 0; },
        pct: function () { var a = $gameActors.actor(VESPER); return a ? pactePct(a) : 0; },
        masque: function () { var a = $gameActors.actor(VESPER); return a ? masque(a) : false; },
        style: function () { return style($gameActors.actor(VESPER)); },
        reserve: function () { var a = $gameActors.actor(VESPER); return a ? (a._reserve || 0) : 0; },
        poser: function (pct) { var a = $gameActors.actor(VESPER); if (a) { poserPacte(a, pct * a.mhp); } },
        changerStyle: function (s) { changerStyle($gameActors.actor(VESPER), s); },
        /** Un soin extérieur lui rend-il quelque chose ? Pour les IA alliées. */
        soignable: function (b) { return !(estVesper(b) && enCombat() && !pacteEnSuspens(b) && (BLOQUE || pacte(b) > 0)); },
        dette: DETTE,
        plafond: CAP, seuil: SEUIL, uneLigne: uneLigne,
        /** F2 : une part de vol de vie pendant un coup de Vesper (vrai = gardée, la plus forte rendra à la fin du coup ; « dire » : sa ligne, si elle rend). */
        vol: volDeVie,
        volUnSeul: volUn,
        dernierVol: function () { var a = $gameActors.actor(VESPER); return a ? (a._dernierVol || null) : null; },
        /** v1.2, son pouvoir : P2 (appelée par StylesVesper.riposte), P3 (manier), P4. */
        riposte: riposteInscrit,
        manier: function (f) { return manier($gameActors.actor(VESPER), f); },
        peutManier: function () { var a = $gameActors.actor(VESPER); return a ? peutManier(a) : false; },
        montrerManier: function () { var a = $gameActors.actor(VESPER); return a ? montrerManier(a) : false; },
        formes: function () { var a = $gameActors.actor(VESPER); return a ? FORMES.filter(function (f) { return formePossible(a, f); }) : []; },
        forme: function () { return formeEnAttente($gameActors.actor(VESPER)); },
        aideForme: function (f) { var a = $gameActors.actor(VESPER); return a ? aideForme(a, f) : ''; },
        coutManier: function () { var a = $gameActors.actor(VESPER); return a ? coutManier(a) : 0; },
        porteurs: function () { return porteursDeDette().length; },
        duDon: function (id) { return duDon($dataSkills[id]); },
        reglages: { sangVerse: SANG_VERSE, lame: MANIER_LAME, fouet: MANIER_FOUET, bouclier: MANIER_BOUCLIER, rendre: RENDRE_SUR_EUX, rendreSoin: RENDRE_SOIN, cout: COUT_MANIER }
    };
})();

//#############################################################################
// LesStylesDeVesper
//#############################################################################
(function () {
    'use strict';
    var P = PluginManager.parameters('Vesper');
    function num(k, d) { var v = P[k]; return (v === undefined || v === '') ? d : Number(v); }
    var VESPER = num('acteur', 1), LUDWING = num('ludwing', 3);
    var C_COUP = num('colereParCoup', 10);
    var MULT = { lame: num('multLame', 0.5), sang: num('multSang', 1.5), garde: num('multGarde', 1) };
    var ETAT_RAGE = num('etatRage', 1001), RAGE_DEG = num('rageDegats', 150) / 100, RAGE_LUD = num('rageLudwing', 60) / 100;
    var TYPE_ARTS = num('typeArts', 24);
    var SEUIL_FLOW = num('seuilFlow', 20) / 100, ETAT_FLOW = num('etatFlow', 87), ETAT_EPUISE = num('etatEpuisement', 1002);
    var CONTRE = num('contreFlow', 131);
    var ETAT_BERSERK = num('etatBerserker', 12), VOL_BERSERK = num('volBerserker', 25) / 100;
    var CONTRECOUP = num('contrecoup', 20) / 100, ETOURDI = num('etatEtourdi', 134), ETAT_CONV = num('etatConvergence', 1004);
    var TYPE_BERSEK = num('typeBersek', 5);
    var PAS_ADAPT = num('adaptationPas', 15) / 100, MAX_ADAPT = num('adaptationMax', 75) / 100;
    var DRAIN = String(P['drainParTour'] === undefined || P['drainParTour'] === '' ? '5, 10, 20, 40, 80' : P['drainParTour'])
        .split(',').map(function (x) { return Number(x) / 100; }).filter(function (x) { return x >= 0; });
    var ETAT_BRISEE = num('etatArmureBrisee', 1003), SEUIL_ARME = num('seuilArmeDeSang', 20) / 100;
    var SE_MANIE = String(P['sangSeManie'] === undefined ? 'true' : P['sangSeManie']) !== 'false';
    var RIPOSTE_REND = num('riposteRend', 1);
    function oui(k) { return String(P[k] === undefined || P[k] === '' ? 'true' : P[k]) !== 'false'; }
    var LIGNE_STYLE = oui('ligneDuStyle'), FLUX_LISTE = oui('fluxDansLaListe'), SANG_VOIT = oui('sangSeVoit');
    var CHANGER = oui('changerArme');
    var NOM_CHANGER = String(P['nomChangerArme'] || '⚔ Changer d\'arme'), NOM_CHANGEE = String(P['nomArmeChangee'] || '⚔ Arme changée');
    var SON_ARME = String(P['sonArme'] === undefined ? 'Equip1' : P['sonArme']);
    var FLOW_VOIT = oui('flowSeVoit'), FLOW_ANNONCE = num('flowAnnonce', 40) / 100;
    var PP = PluginManager.parameters('Vesper') || {};
    var VOL_SANG = Number(PP['volDeVieSaignee'] === undefined || PP['volDeVieSaignee'] === '' ? 20 : PP['volDeVieSaignee']);
    // famille d'arts → types d'armes (Base de données → Types → Armes)
    var FAMILLES = {};
    String(P['familles'] === undefined || P['familles'] === '' ? 'epee: 2, 15 | dague: 1 | hache: 4 | lance: 12, 6 | distance: 3, 7, 8, 9, 13 | poings: 11, 10' : P['familles'])
        .split('|').forEach(function (bloc) {
            var m = bloc.split(':'); if (m.length < 2) { return; }
            FAMILLES[m[0].trim().toLowerCase()] = m[1].split(',').map(function (x) { return Number(x); }).filter(function (x) { return x > 0; });
        });
    var STYLE_DE_CLE = { lame: 'lame', garde: 'garde', saignee: 'sang' };
    // famille d'arts → la Voie qu'elle donne en Lame (JOKO, 2026-10-26 : « L1 »)
    var VOIE_ARME = {};
    String(P['voiesDesArmes'] === undefined ? 'epee: miroir | dague: eclair | hache: forge | lance: vide | distance: flash | poings: onde' : P['voiesDesArmes'])
        .split('|').forEach(function (bloc) {
            var m = bloc.split(':'); if (m.length < 2) { return; }
            VOIE_ARME[m[0].trim().toLowerCase()] = m[1].trim().toLowerCase();
        });

    // ── outils ──────────────────────────────────────────────────────────────
    function estVesper(b) { return !!(b && b.isActor && b.isActor() && b.actorId() === VESPER); }
    function enCombat() { return !!($gameParty && $gameParty.inBattle()); }
    function vesper() { return $gameActors ? $gameActors.actor(VESPER) : null; }
    function dansLeCombat(id) {
        if (!enCombat()) { return null; }
        var a = $gameActors.actor(id);
        return a && $gameParty.battleMembers().indexOf(a) >= 0 && a.isAlive() ? a : null;
    }
    function style(a) { return STYLE_DE_CLE[(a && a._styleVesper) || 'lame'] || 'lame'; }
    function tag(it, nom) { return !!(it && it.meta && it.meta[nom] !== undefined); }
    function stylesDe(it) {
        if (!it || !it.meta || it.meta.Style === undefined) { return null; }
        return String(it.meta.Style).toLowerCase().split(/[,\s]+/).filter(Boolean);
    }
    function journal(t) {
        var w = SceneManager._scene && SceneManager._scene._logWindow;
        if (w) { w.push('addText', t); }
    }
    // Le journal est muet en vue de côté (SimpleMsgSideView) : ce qui doit se voir flotte aussi au-dessus de qui
    // le fait (2026-10-23 ; le journal reste, pour les bancs).
    function annonce(b, texte, couleur) {
        if (b && window.CombatTactique && CombatTactique.annoncer) { CombatTactique.annoncer(b, texte, couleur || '#ffffff'); }
    }
    /** Poser un état hors du chemin d'une action : MV refuse un état retiré
     *  dans la même action tant que le résultat n'est pas vidé (CLAUDE.md §7). */
    function poser(a, id) { if (!a || !$dataStates[id]) { return; } a.clearResult(); a.addState(id); }
    /** Un soin qu'elle s'accorde elle-même : LePacteDeSang le laisse passer. */
    function soigner(a, v) {
        if (v <= 0 || !a || a.isDead()) { return; }
        a._soinAutorise = true;
        try { a.gainHp(v); } finally { a._soinAutorise = false; }
    }
    function effetFort(couleur, se) {
        if (!$gameScreen) { return; }
        $gameScreen.startShake(6, 6, 20);
        $gameScreen.startFlash(couleur, 30);
        if (se) { AudioManager.playSe({ name: se, volume: 90, pitch: 100, pan: 0 }); }
    }

    // ── le kit de chaque Style ──────────────────────────────────────────────
    function tientFamille(a, fam) {
        var t = FAMILLES[fam];
        if (!t) { return true; }
        var armes = a.weapons();
        if (fam === 'poings' && armes.length === 0) { return true; }
        return armes.some(function (w) { return t.indexOf(w.wtypeId) >= 0; });
    }
    /** « sinon » : elle tient une arme, mais d'aucune famille (le fouet, l'éclat). */
    function sansFamille(a) {
        var armes = a.weapons();
        return armes.length > 0 && !armes.some(function (w) {
            return Object.keys(FAMILLES).some(function (f) { return FAMILLES[f].indexOf(w.wtypeId) >= 0; });
        });
    }
    /** <ArtArme: dague> ou <ArtArme: epee, sinon> : l'une des familles suffit. */
    function familles(it) { return String(it.meta.ArtArme).toLowerCase().split(/[,\s]+/).filter(Boolean); }
    function tientArt(a, it) {
        return familles(it).some(function (f) { return f === 'sinon' ? sansFamille(a) : tientFamille(a, f); });
    }
    var A_LA = { epee: 'à l\'épée', dague: 'à la dague', hache: 'à la hache', lance: 'à la lance', distance: 'à distance', poings: 'aux poings' };
    /** Sous quelle forme part un art d'arme : la famille qu'elle tient (le nom de l'arme, sans famille). */
    function forme(a, it) {
        var f = familles(it).filter(function (x) { return x === 'sinon' ? sansFamille(a) : tientFamille(a, x); })[0];
        if (f !== 'sinon') { return A_LA[f] || f || ''; }
        var w = a.weapons()[0];
        return w ? String($dataSystem.weaponTypes[w.wtypeId] || '').trim().toLowerCase() : '';
    }
    function sousFlow(a) { return a.hp <= a.mhp * SEUIL_FLOW; }
    /** Ce que Vesper VOIT dans ses menus. */
    function dansLeKit(a, it) {
        if (!estVesper(a) || !it || !DataManager.isSkill(it)) { return true; }
        var st = stylesDe(it);
        if (st && st.indexOf(style(a)) < 0) { return false; }
        if (tag(it, 'ArtArme') && !tientArt(a, it)) { return false; }
        // « Art Serein : État de Flow — apparaît que à 20 % de PV »
        if (tag(it, 'FlowVesper') && (!sousFlow(a) || a.isStateAffected(ETAT_FLOW))) { return false; }
        // « pendant qu'elle est énervée elle peut se transformer en Berserker »
        if (tag(it, 'BerserkerVesper') && (!a.isStateAffected(ETAT_RAGE) || a.isStateAffected(ETAT_BERSERK))) { return false; }
        return true;
    }
    function sansSortie(a) { return a.isStateAffected(ETAT_FLOW) || a.isStateAffected(ETAT_BERSERK); }

    // ⚔ L1 — en Lame, un mouvement sans Voie à lui prend celle de l'arme tenue : l'épée le Miroir, la dague
    // l'Éclair, la hache la Forge, la lance le Vide, la distance le Flash, les poings l'Onde (réglage). Le Style
    // « ni sang » ne draine plus comme le Sang, et changer de Style change de Voie : le flux monte.
    /** La famille de l'arme qu'elle tient en main (les poings à mains nues ; '' : aucune famille). */
    function familleTenue(a) { return familleDe(a.weapons()[0]); }
    /** La famille d'une arme (pas d'arme : les poings ; '' : aucune famille — le fouet, l'éclat). */
    function familleDe(w) {
        if (!w) { return 'poings'; }
        return Object.keys(FAMILLES).filter(function (f) { return FAMILLES[f].indexOf(w.wtypeId) >= 0; })[0] || '';
    }
    function voieDeLaLame(a) { return estVesper(a) && style(a) === 'lame' ? (VOIE_ARME[familleTenue(a)] || '') : ''; }
    if (window.Voies) {
        var _voieDuGeste = Voies.voieDuGeste;
        Voies.voieDuGeste = function (b, item) { return voieDeLaLame(b) || (_voieDuGeste ? _voieDuGeste(b, item) : ''); };
    }

    var _conditions = Game_BattlerBase.prototype.meetsSkillConditions;
    Game_BattlerBase.prototype.meetsSkillConditions = function (skill) {
        if (!_conditions.call(this, skill)) { return false; }
        if (estVesper(this)) {
            if (!dansLeKit(this, skill)) { return false; }
            // on ne change pas de Style au milieu du Flow ou du Berserker
            if (skill.meta && skill.meta.StyleVesper && sansSortie(this)) { return false; }
            if (tag(skill, 'FlowVesper') && this.isStateAffected(ETAT_EPUISE)) { return false; }
            if (tag(skill, 'ArmeDeSang') && (this._sangEncaisse || 0) < this.mhp * SEUIL_ARME) { return false; }
        }
        return true;
    };

    var _inclut = Window_SkillList.prototype.includes;
    Window_SkillList.prototype.includes = function (item) {
        if (this._actor && estVesper(this._actor) && item && !dansLeKit(this._actor, item)) { return false; }
        return _inclut.call(this, item);
    };

    /** Une branche sans rien dedans pour ce Style ne s'affiche pas. */
    function brancheVide(a, stypeId) {
        return !a.skills().some(function (s) { return s.stypeId === stypeId && dansLeKit(a, s); });
    }
    function filtrerBranches(win) {
        var a = win._actor;
        if (!a || !estVesper(a) || !win._list) { return; }
        win._list = win._list.filter(function (c) { return c.symbol !== 'skill' || !brancheVide(a, c.ext); });
    }
    var _cmdCombat = Window_ActorCommand.prototype.addSkillCommands;
    Window_ActorCommand.prototype.addSkillCommands = function () {
        _cmdCombat.call(this);
        filtrerBranches(this);
    };
    var _cmdMenu = Window_SkillType.prototype.makeCommandList;
    Window_SkillType.prototype.makeCommandList = function () {
        _cmdMenu.call(this);
        filtrerBranches(this);
    };

    // ── la Colère et la Rage ────────────────────────────────────────────────
    function colere(a) { return Math.max(0, Math.min(100, a._colere || 0)); }
    function enRageOuBerserk(a) { return a.isStateAffected(ETAT_RAGE) || a.isStateAffected(ETAT_BERSERK); }
    function gagnerColere(a, n) {
        if (!enCombat() || !estVesper(a) || a.isDead() || enRageOuBerserk(a)) { return; }
        var avant = colere(a);
        a._colere = Math.min(100, avant + Math.round(n * (MULT[style(a)] === undefined ? 1 : MULT[style(a)])));
        if (a._colere >= 100) { entrerEnRage(a); }
    }
    function entrerEnRage(a) {
        if (a.isStateAffected(ETAT_BERSERK)) { return; }   // le Berserker a pris la place de la Rage
        a._colere = 100;
        poser(a, ETAT_RAGE);
        if (!a.isStateAffected(ETAT_RAGE)) { return; }
        effetFort([255, 40, 40, 160], 'Monster4');
        journal('\\C[2]💢 ' + a.name().toUpperCase() + ' EXPLOSE DE RAGE ! 💢\\C[0]');
        annonce(a, '💢 RAGE !', '#ff4040');
    }

    // ── les coups : Rage (dégâts), Garde (adaptation), Berserker (Colère, 1 PV)
    var _valeur = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _valeur.call(this, target, critical);
        var u = this.subject();
        if (enCombat() && estVesper(u) && v > 0 && u.isStateAffected(ETAT_RAGE)) { v = Math.floor(v * RAGE_DEG); }
        return v;
    };

    function elementDu(action) {
        var it = action.item(), el = it && it.damage ? it.damage.elementId : 0;
        if (el < 0) {
            var e = action.subject() && action.subject().attackElements ? action.subject().attackElements() : [];
            el = e.length ? e[0] : 1;
        }
        return el > 0 ? el : 1;
    }
    function nomElement(el) { return ($dataSystem.elements[el] || 'Physique').trim() || 'Physique'; }

    var _pv = Game_Action.prototype.executeHpDamage;
    Game_Action.prototype.executeHpDamage = function (target, value) {
        var u = this.subject();
        if (enCombat() && estVesper(target) && value > 0) {
            // 🛡 Garde : elle encaisse (le compte de l'Arme de Sang), puis s'adapte
            if (style(target) === 'garde' && !target.isStateAffected(ETAT_BRISEE) && u && !estVesper(u)) {
                target._sangEncaisse = (target._sangEncaisse || 0) + value;
                var el = elementDu(this), ad = target._adapt || (target._adapt = {});
                var r = ad[el] || 0;
                value = Math.round(value * (1 - r));
                var r2 = Math.round(Math.min(MAX_ADAPT, r + PAS_ADAPT) * 100) / 100;   // 0,15 · 0,30 · 0,45… sans poussière de virgule
                if (r2 > r) {
                    ad[el] = r2;
                    journal('\\C[6]⚙ ' + target.name() + ' s\'adapte : ' + nomElement(el) + ' −' + Math.round(r2 * 100) + ' %\\C[0]');
                    annonce(target, '⚙ S\'adapte : ' + nomElement(el) + ' −' + Math.round(r2 * 100) + ' %', '#a0d0ff');
                }
            }
            // 🩸 Berserker : la Colère boit le coup (3B), puis 1 PV minimum (3A)
            if (target.isStateAffected(ETAT_BERSERK)) {
                var c = colere(target), reserve = Math.floor(c / 100 * target.mhp);
                var bu = Math.min(value, reserve);
                if (bu > 0) {
                    target._colere = Math.max(0, c - bu / target.mhp * 100);
                    value -= bu;
                }
                if (value >= target.hp) { value = Math.max(0, target.hp - 1); }
            }
        }
        _pv.call(this, target, value);
        if (!enCombat()) { return; }
        // 💢 un coup ennemi reçu
        if (estVesper(target) && value > 0 && u && u.isEnemy && u.isEnemy()) { gagnerColere(target, C_COUP); }
        // 🩸 Berserker : chaque coup la soigne
        if (estVesper(u) && value > 0 && u.isStateAffected(ETAT_BERSERK) && target.isEnemy && target.isEnemy()) {
            var volB = Math.floor(value * VOL_BERSERK);
            if (!(window.PacteDeSang && PacteDeSang.vol && PacteDeSang.vol(u, volB, 'berserker', true))) { soigner(u, volB); }
        }
    };

    // 🩸 Berserker (3A) : ses techniques BERSEK frappent deux fois
    var _repet = Game_Action.prototype.numRepeats;
    Game_Action.prototype.numRepeats = function () {
        var n = _repet.call(this), u = this.subject(), it = this.item();
        if (enCombat() && estVesper(u) && this.isSkill() && it && it.stypeId === TYPE_BERSEK && u.isStateAffected(ETAT_BERSERK)) { n *= 2; }
        return n;
    };

    // Berserker : rien ne la fait tomber pendant trois tours — ni recul, ni poison.
    var _gainHp = Game_Battler.prototype.gainHp;
    Game_Battler.prototype.gainHp = function (value) {
        if (value < 0 && estVesper(this) && enCombat() && this.isStateAffected(ETAT_BERSERK) && this.hp + value < 1) {
            value = Math.min(0, 1 - this.hp);
        }
        var avant = this.hp;
        _gainHp.call(this, value);
        // 🩸 v1.4 : ce que ses coups lui rendent pendant son action sur l'ennemi (le vol de vie du Sang, la Voie du
        // Sang, le Pacte brûlé, le Berserker) se compte, et se dit à la fin de l'action (un soin qu'elle se lance
        // a déjà son chiffre : pas compté)
        if (value > 0 && this.hp > avant && estVesper(this) && enCombat() && BattleManager._subject === this) {
            var act = BattleManager._action;
            if (act && act.isForOpponent && act.isForOpponent()) { this._sangRendu = (this._sangRendu || 0) + (this.hp - avant); }
        }
        if (this.hp !== avant) { veilleFlow(this); }
    };
    var _ajoute = Game_Battler.prototype.addState;
    Game_Battler.prototype.addState = function (id) {
        if (estVesper(this) && enCombat() && id === this.deathStateId() && this.isStateAffected(ETAT_BERSERK)) {
            this._hp = Math.max(1, this._hp);
            return;
        }
        _ajoute.call(this, id);
    };

    // ── les cibles : la Rage (ludwing), la Supernova ────────────────────────
    var _cibles = Game_Action.prototype.makeTargets;
    Game_Action.prototype.makeTargets = function () {
        var u = this.subject(), it = this.item();
        var t = _cibles.call(this);
        if (!enCombat() || !estVesper(u) || !it) { return t; }
        // ✶ Supernova après la Convergence : deux éclats de plus
        if (tag(it, 'Supernova') && u.isStateAffected(ETAT_CONV)) {
            for (var i = 0; i < 2; i++) { var e = $gameTroop.randomTarget(); if (e) { t.push(e); } }
        }
        // 💢 en Rage, ses coups à cible unique partent vers ludwing, 60 % du temps
        if (u.isStateAffected(ETAT_RAGE) && this.isForOpponent() && this.isForOne() && t.length) {
            var lud = dansLeCombat(LUDWING);
            if (lud && lud !== u && Math.random() < RAGE_LUD) {
                journal('\\C[2]💢 ' + u.name() + ' perd le fil — c\'est ' + lud.name() + ' qui prend !\\C[0]');
                annonce(lud, '💢 C\'est lui qui prend !', '#ff4040');
                return t.map(function () { return lud; });
            }
        }
        return t;
    };

    // ── ce que font les compétences de son kit ──────────────────────────────
    var _applique = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        var u = this.subject(), it = this.item();
        _applique.call(this, target);
        if (!enCombat() || !it) { return; }
        if (!estVesper(u)) {
            // ☯ 2A : chaque esquive déclenche une contre-attaque — le coup qu'elle a
            // esquivé (EVA du Flow), ou que la Zone a dévié (note de l'état 87).
            // Une par action ennemie : une rafale esquivée ne lance pas six contres.
            // Elle part quand l'ennemi a fini (onAllActionsEnd) : queueForceAction
            // vide les résultats, l'« esquive » n'aurait pas le temps de s'afficher.
            if (estVesper(target)) {
                var r = target.result(), devie = target._flowEsquive;
                target._flowEsquive = null;
                var esquive = !!devie || !!(r && (r.evaded || r.missed));
                if (esquive && !this._contreFlow && target.isStateAffected(ETAT_FLOW) && u && u.isEnemy && u.isEnemy()) {
                    this._contreFlow = true;
                    target._contreEnAttente = u;
                }
            }
            return;
        }
        // ⚔ un ultime d'arme (Tranche-Néant) dit sous quelle forme il part, une fois par action
        if (tag(it, 'ArtArme') && tag(it, 'Ulti') && !this._formeDite) {
            this._formeDite = true;
            annonce(u, '⚔ ' + it.name + ' · ' + forme(u, it), '#ffd080');
        }
        // 🩸 Berserker : la Rage devient le Berserker (elle ne vise plus ludwing)
        if (tag(it, 'BerserkerVesper')) {
            u.removeState(ETAT_RAGE);
            effetFort([180, 0, 0, 200], 'Earth4');
        }
        // ✶ Sang Perçant / Supernova consomment la Convergence
        if ((tag(it, 'SangPercant') || tag(it, 'Supernova')) && u.isStateAffected(ETAT_CONV)) { u._convergenceUsee = true; }
        // l'Arme de Sang rend tout : le compte repart à zéro
        if (tag(it, 'ArmeDeSang')) { u._armeDeSangUsee = true; }
    };
    var _finAction = Game_Battler.prototype.onAllActionsEnd;
    Game_Battler.prototype.onAllActionsEnd = function () {
        _finAction.call(this);
        // ☯ l'ennemi a fini : la contre-attaque du Flow part
        var v = enCombat() && this.isEnemy && this.isEnemy() ? dansLeCombat(VESPER) : null;
        if (v && v._contreEnAttente === this) {
            v._contreEnAttente = null;
            if (v.isStateAffected(ETAT_FLOW) && v.canMove() && this.isAlive()) {
                // sans lui coûter les actions qu'elle avait prévues (LesInteractions)
                // ☯ L4 — c'est une riposte du contre-temps (LeMouvement) : son flux monte, la 3ᵉ est un geste juste
                if (window.LeMouvement && LeMouvement.riposteForcee) { LeMouvement.riposteForcee(v, CONTRE); }
                if (window.Interactions) { Interactions.forcer(v, CONTRE, this.index()); }
                else if (BattleManager.queueForceAction) { BattleManager.queueForceAction(v, CONTRE, this); }
            }
        }
        if (!estVesper(this)) { return; }
        if (this._sangRendu > 0) {
            var rendu = this._sangRendu; this._sangRendu = 0;
            if (SANG_VOIT && this.isAlive()) {
                journal('\\C[2]🩸 Le sang lui revient : +' + rendu + ' PV.\\C[0]');
                annonce(this, '🩸 +' + rendu + ' PV', '#ff7090');
            }
        }
        if (this._convergenceUsee) { this._convergenceUsee = false; this.removeState(ETAT_CONV); }
        if (this._armeDeSangUsee) {
            this._armeDeSangUsee = false;
            this._sangEncaisse = 0;
            journal('\\C[2]🩸 L\'Arme de Sang retombe en poussière rouge.\\C[0]');
            annonce(this, '🩸 L\'Arme de Sang retombe', '#b0b0b0');
        }
    };

    // ── la fin des états : Épuisement du Flow, contrecoup du Berserker ──────
    var _retire = Game_Battler.prototype.removeState;
    Game_Battler.prototype.removeState = function (id) {
        var avait = this.isStateAffected(id);
        _retire.call(this, id);
        if (!avait || !estVesper(this) || !enCombat() || this.isStateAffected(id)) { return; }
        if (id === ETAT_FLOW && this.isAlive()) { poser(this, ETAT_EPUISE); }
        if (id === ETAT_BERSERK && this.isAlive()) {
            var perte = Math.min(Math.floor(this.mhp * CONTRECOUP), this.hp - 1);
            if (perte > 0) { _gainHp.call(this, -perte); }
            this._colere = 0;
            poser(this, ETOURDI);
            journal('\\C[8]🩸 Le Berserker la lâche : −' + Math.max(0, perte) + ' PV, elle vacille.\\C[0]');
            annonce(this, '🩸 Le Berserker la lâche', '#b0b0b0');
        }
        if (id === ETAT_RAGE && !this.isStateAffected(ETAT_BERSERK)) { this._colere = 0; }
    };

    // ── la Garde boit, tour après tour ; quitter la Garde, c'est tout oublier
    function finDeTour(a) {
        if (!a || !a.isAlive() || !enCombat()) { return; }
        var t = $gameTroop.turnCount();
        if (a._tourVu === t) { return; }          // YEP rappelle endTurn : une fois par tour
        a._tourVu = t;
        if (style(a) !== 'garde') { a._adapt = {}; a._gardeTours = 0; return; }
        if (a.isStateAffected(ETAT_BRISEE)) { return; }
        var n = a._gardeTours || 0, pct = DRAIN.length ? DRAIN[Math.min(n, DRAIN.length - 1)] : 0;
        a._gardeTours = n + 1;
        var pm = Math.ceil(a.mmp * pct), pt = Math.ceil(a.maxTp() * pct);
        a.gainMp(-pm); a.gainTp(-pt);
        journal('\\C[6]🛡 La Garde boit : −' + pm + ' PM, −' + pt + ' PT.\\C[0]');
        annonce(a, '🛡 La Garde boit · −' + pm + ' PM', '#a0d0ff');
        if (a.mp <= 0 && a.tp <= 0) {
            a._adapt = {}; a._gardeTours = 0;
            poser(a, ETAT_BRISEE);
            effetFort([120, 120, 160, 160], 'Crash');
            journal('\\C[8]💔 Plus rien à boire : l\'armure de ' + a.name() + ' cède.\\C[0]');
            annonce(a, '💔 L\'armure cède', '#ff8080');
        }
    }
    // Après le décompte des états de MV : l'Armure Brisée posée ici dure ses deux tours pleins.
    var _finTour = BattleManager.endTurn;
    BattleManager.endTurn = function () {
        var deja = this._enteredEndPhase;          // YEP rappelle endTurn ; seul le premier appel ferme le tour
        _finTour.call(this);
        if (deja || this._enteredEndPhase === false) { return; }
        try { finDeTour(dansLeCombat(VESPER)); } catch (e) { console.error('LesStylesDeVesper', e); }
    };

    // ── chaque combat repart de zéro ────────────────────────────────────────
    function remettre(a) {
        if (!a) { return; }
        a._colere = 0; a._adapt = {}; a._gardeTours = 0; a._sangEncaisse = 0; a._tourVu = null;
        a._flowEsquive = null; a._contreEnAttente = null; a._convergenceUsee = false; a._armeDeSangUsee = false;
        a._sangRendu = 0; a._armeChangee = false; a._flowDit = false;
    }
    var _debut = Game_Battler.prototype.onBattleStart;
    Game_Battler.prototype.onBattleStart = function () {
        _debut.apply(this, arguments);
        if (estVesper(this)) { remettre(this); }
    };

    // ── à l'écran : le Style, la posture, la Colère, l'adaptation, le sang encaissé
    var NOM_ARME = { epee: 'épée', dague: 'dague', hache: 'hache', lance: 'lance', distance: 'distance', poings: 'poings' };
    var COUL_STYLE = { lame: '#ffd080', sang: '#ff7090', garde: '#a0d0ff' };
    function pourcent(x) { return String(Math.round(x * 1000) / 10).replace('.', ','); }
    /** La Voie que prend un mouvement sans Voie à lui, dans ce Style (Lame : l'arme ; sinon sa Voie par défaut). */
    function voieDuStyle(a) { return voieDeLaLame(a) || voieParDefaut(a); }
    function voieParDefaut(a) {
        var metas = [a.actor() && a.actor().meta, a.currentClass() && a.currentClass().meta];
        for (var i = 0; i < metas.length; i++) { if (metas[i] && metas[i].VoieDefaut) { return String(metas[i].VoieDefaut).trim().toLowerCase(); } }
        return '';
    }
    function nomVoie(v) { return window.LeMouvement && LeMouvement.nomVoie ? (LeMouvement.nomVoie(v) || v) : v; }
    function couleurVoie(v) { return window.LeMouvement && LeMouvement.couleurVoie ? LeMouvement.couleurVoie(v) : '#ffffff'; }
    /** Ce que le Style fait là, tout de suite. */
    function texteDuStyle(a) {
        var s = style(a);
        if (s === 'lame') {
            var f = familleTenue(a), v = voieDuStyle(a);
            var arme = f ? NOM_ARME[f] || f : (a.weapons()[0] ? String($dataSystem.weaponTypes[a.weapons()[0].wtypeId] || '').trim().toLowerCase() : '');
            return '⚔ Lame' + (arme ? ' · ' + arme : '') + (v ? ' → ' + nomVoie(v) : '');
        }
        if (s === 'sang') {
            var bz = a.isStateAffected(ETAT_BERSERK), PS = window.PacteDeSang;
            // F2 : le plus fort rend seul — la ligne dit ce que rend un coup ordinaire
            if (PS && PS.volUnSeul && PS.volUnSeul()) { return '🩸 Sang · rend ' + pourcent(Math.max(VOL_SANG / 100, bz ? VOL_BERSERK : 0)) + ' %'; }
            return '🩸 Sang · rend ' + pourcent(VOL_SANG / 100) + ' %' + (bz ? ' +' + pourcent(VOL_BERSERK) + ' %' : '');
        }
        if (a.isStateAffected(ETAT_BRISEE)) { return '🛡 Garde · 💔 armure brisée'; }
        var pct = DRAIN.length ? DRAIN[Math.min(a._gardeTours || 0, DRAIN.length - 1)] : 0;
        return '🛡 Garde · boit ' + pourcent(pct) + ' %';
    }
    // ☯ v1.5 (L7) : l'État de Flow se voit venir. En Lame, s'il le connaît : « ☯ Flow à 20 % » quand ses PV
    // descendent sous flowAnnonce, « ☯ FLOW PRÊT » quand il peut partir, « ☯ Flow épuisé » après.
    function competenceFlow(a) { return a.skills().filter(function (s) { return tag(s, 'FlowVesper'); })[0] || null; }
    function texteFlow(a) {
        if (!FLOW_VOIT || !enCombat() || !estVesper(a) || style(a) !== 'lame' || a.isStateAffected(ETAT_FLOW)) { return ''; }
        var s = competenceFlow(a);
        if (!s) { return ''; }
        if (a.isStateAffected(ETAT_EPUISE)) { return '☯ Flow épuisé'; }
        if (sousFlow(a)) { return a.canUse(s) ? '☯ FLOW PRÊT' : ''; }
        if (a.hp <= a.mhp * FLOW_ANNONCE) { return '☯ Flow à ' + Math.round(SEUIL_FLOW * 100) + ' %'; }
        return '';
    }
    /** Quand il devient prêt, ça se dit une fois au-dessus d'elle. */
    function veilleFlow(a) {
        if (!FLOW_VOIT || !estVesper(a) || !enCombat()) { return; }
        var pret = texteFlow(a) === '☯ FLOW PRÊT';
        if (pret && !a._flowDit) {
            annonce(a, '☯ L\'État de Flow est prêt', '#80ffe0');
            journal('\\C[23]☯ L\'État de Flow est prêt.\\C[0]');
        }
        a._flowDit = pret;
    }
    function textePosture(a) {
        var M = window.LeMouvement, v = M ? M.posture(a) : '';
        if (!v) { return ''; }
        var g = M.geste || 3, f = Math.min(g, M.flux(a)), p = '';
        for (var i = 0; i < g; i++) { p += i < f ? '●' : '○'; }
        return '◆ ' + nomVoie(v) + ' ' + p;
    }
    /** Le Pacte, dans la ligne (il n'existe qu'en Sang et en Garde : en Lame, rien). */
    function textePacte(a) {
        var PS = window.PacteDeSang;
        var fo = PS && PS.forme ? PS.forme() : '';   // v1.2 : la forme de son sang qui attend
        if (!PS || !PS.uneLigne || !PS.uneLigne() || style(a) === 'lame' || (PS.pct() <= 0 && !fo)) { return ''; }
        // les mots mêmes de l'ancienne ligne du Pacte
        return '🩸 ' + Math.round(PS.pct() * 100) + ' %' + (PS.masque() ? ' · MASQUE' : '') + (fo ? ' · ' + fo : '');
    }
    function texteColere(a, court) {
        var t = '💢 ' + Math.round(colere(a));
        if (a.isStateAffected(ETAT_RAGE)) { t += ' · RAGE'; }
        if (a.isStateAffected(ETAT_BERSERK)) { t += ' · BERSERKER'; }
        if (a.isStateAffected(ETAT_FLOW)) { t += ' · ☯ FLOW'; }
        if (style(a) === 'garde') {
            var ad = a._adapt || {}, ks = Object.keys(ad).filter(function (k) { return ad[k] > 0; });
            // court (la ligne ne tient pas en police 12) : le nom de la plus forte, et combien d'autres
            if (court && ks.length) {
                ks.sort(function (x, y) { return ad[y] - ad[x]; });
                t += ' · ⚙ ' + nomElement(Number(ks[0])) + (ks.length > 1 ? ' +' + (ks.length - 1) : '');
            } else if (ks.length) { t += ' · ⚙ ' + ks.map(function (k) { return nomElement(Number(k)) + ' −' + Math.round(ad[k] * 100) + '%'; }).join(', '); }
            if ((a._sangEncaisse || 0) > 0) { t += ' · 🩸 ' + Math.floor(a._sangEncaisse); }
        }
        return t;
    }

    function Window_Colere() { this.initialize.apply(this, arguments); }
    Window_Colere.prototype = Object.create(Window_Base.prototype);
    Window_Colere.prototype.constructor = Window_Colere;
    Window_Colere.prototype.initialize = function (y) {
        Window_Base.prototype.initialize.call(this, 0, y, LIGNE_STYLE ? 480 : 420, this.fittingHeight(1));
        this.opacity = 0; this._cle = ''; this.refresh();
    };
    /** Les morceaux de la ligne, chacun sa couleur (v1.4 : le Style et la posture d'abord, puis la Colère). */
    Window_Colere.prototype.morceaux = function (a, court) {
        if (court === undefined) {
            // la ligne entière ; si même en police 12 elle ne tient pas, la version courte
            var lg = this.morceaux(a, false), fs = this.contents.fontSize, self = this;
            this.contents.fontSize = 12;
            var trop = this.textWidth(lg.map(function (x) { return x.t; }).join(' · ')) > this.contentsWidth() - 8;
            this.contents.fontSize = fs;
            return trop ? this.morceaux(a, true) : lg;
        }
        var m = [];
        if (LIGNE_STYLE) {
            m.push({ t: texteDuStyle(a), c: COUL_STYLE[style(a)] || '#ffffff' });
            var pa = textePacte(a);
            if (pa) { m.push({ t: pa, c: window.PacteDeSang.masque() ? '#ff6070' : '#ffb0b8', pacte: true }); }
            var fl = texteFlow(a);
            if (fl) { m.push({ t: fl, c: fl === '☯ FLOW PRÊT' ? '#80ffe0' : '#9ab8b0' }); }
            var p = textePosture(a);
            if (p) { m.push({ t: p, c: couleurVoie(window.LeMouvement ? LeMouvement.posture(a) : '') }); }
        }
        m.push({ t: texteColere(a, court), c: '#ffffff', colere: true });
        return m;
    };
    Window_Colere.prototype.texte = function (a) {
        return this.morceaux(a).map(function (x) { return x.t; }).join(' · ');
    };
    Window_Colere.prototype.refresh = function () {
        this.contents.clear();
        var a = vesper();
        if (!a || $gameParty.battleMembers().indexOf(a) < 0) { return; }
        var la = this.contentsWidth(), m = this.morceaux(a), self = this, sep = ' · ';
        this.contents.outlineColor = 'rgba(0,0,0,0.9)';
        var taille = 16;
        this.contents.fontSize = taille;
        var largeur = function () { return self.textWidth(m.map(function (x) { return x.t; }).join(sep)); };
        while (taille > 12 && largeur() > la - 8) { taille--; self.contents.fontSize = taille; }
        var x = 4;
        m.forEach(function (it, i) {
            if (i > 0) { self.changeTextColor('#c0c0c0'); self.drawText(sep, x, 0, la - x, 'left'); x += self.textWidth(sep); }
            var w = self.textWidth(it.t);
            if (it.pacte) {
                // la jauge du Pacte sous son chiffre, et le seuil du Masque en trait fin (avant : la ligne du Pacte)
                var PS = window.PacteDeSang, lp = Math.max(40, w), cap = PS.plafond || 2;
                self.contents.fillRect(x, 10, lp, 14, 'rgba(0,0,0,0.55)');
                self.contents.gradientFillRect(x, 10, Math.floor(lp * Math.min(1, PS.pct() / cap)), 14, '#5a0010', '#e0283c', false);
                self.contents.fillRect(x + Math.floor(lp * (PS.seuil || 0.3) / cap), 8, 2, 18, '#ffd0d0');
            }
            if (it.colere) {
                // la jauge de Colère sous son chiffre (avant : sous toute la ligne)
                var lj = Math.max(40, Math.min(w, Math.floor(la * 0.35)));
                self.contents.fillRect(x, 10, lj, 14, 'rgba(0,0,0,0.55)');
                self.contents.gradientFillRect(x, 10, Math.floor(lj * colere(a) / 100), 14, '#7a1a00', '#ff7a1a', false);
            }
            self.changeTextColor(it.c);
            self.drawText(it.t, x, 0, Math.max(0, la - x), 'left');
            x += w;
        });
        this.resetTextColor();
    };
    Window_Colere.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        var a = vesper();
        var cle = a ? this.texte(a) + '/' + a.mhp + '/' + colere(a) : '';
        if (cle !== this._cle) { this._cle = cle; this.refresh(); }
    };
    // ── v1.4 : dans sa liste, ce que fait chaque technique au flux ───────────
    function chiffre(x) { return String(Math.round(x * 100) / 100).replace('.', ','); }
    /** Ce que la technique fera au flux de Vesper si elle part maintenant (LeMouvement.prevoir), ou null. */
    function prevision(a, it) {
        if (!FLUX_LISTE || !enCombat() || !estVesper(a) || !it || !DataManager.isSkill(it)) { return null; }
        if (!window.LeMouvement || !LeMouvement.prevoir) { return null; }
        var p = LeMouvement.prevoir(a, it);
        return p && p.genre ? p : null;
    }
    var SIGNE = { posture: '◆', pas: '+1', pense: '+1', geste: '✦', repete: '✗', rompt: '✗', final: '⚑', reprise: '↻', sur: '', meme: '' };
    var ETIQUETTE = { posture: '◆ posture', pas: '+1 flux', pense: '+1 flux', geste: '✦ geste juste', repete: '✗ casse le flux',
                      rompt: '✗ rompt la posture', final: '⚑ tout le flux', reprise: '↻ reprise', sur: '', meme: '' };
    /** La phrase de l'aide. */
    function phraseFlux(p) {
        var v = nomVoie(p.voie);
        switch (p.genre) {
            case 'posture': return '◆ Posture : ' + v + (p.apres ? ' · avec élan' : '');
            case 'pas': return '◆ ' + v + ' · flux ' + p.flux + ' → ' + p.apres + ' · ×' + chiffre(p.mult);
            case 'pense': return '✎ Penser juste · flux ' + p.flux + ' → ' + p.apres;
            case 'geste': return '✦ GESTE JUSTE ×' + chiffre(p.mult);
            case 'repete': return '↺ Déjà faite : le flux retombe · ×' + chiffre(p.mult);
            case 'rompt': return '✗ Hors du corps : la posture se rompt';
            case 'final': return '⚑ Final : tout le flux · ×' + chiffre(p.mult);
            case 'reprise': return '↻ Reprise · ×' + chiffre(p.mult);
            case 'sur': return '◆ ' + v + ' · rien ne s\'use';
            case 'meme': return '◆ ' + v + ' · même Voie, le flux reste à ' + p.flux;
        }
        return '';
    }
    function couleurSigne(p) {
        if (p.genre === 'geste' || p.genre === 'final') { return '#ffd84a'; }
        if (p.genre === 'repete' || p.genre === 'rompt') { return '#ff8080'; }
        return couleurVoie(p.voie);
    }
    if (typeof Window_SkillList !== 'undefined') {
        // le signe, dit à FamillesDeCapacites : un nom long se resserre pour lui laisser la place
        if (Window_SkillList._signes) { Window_SkillList._signes.push(function (a, it) { var p = prevision(a, it); return p && SIGNE[p.genre] ? ETIQUETTE[p.genre] : ''; }); }
        var _ligneVesper = Window_SkillList.prototype.drawItem;
        Window_SkillList.prototype.drawItem = function (index) {
            _ligneVesper.call(this, index);
            var it = this._data && this._data[index], p = prevision(this._actor, it);
            if (!p || !SIGNE[p.genre]) { return; }
            // à droite du nom, avant la marque ◂ n/m ▸ des groupes et le coût (FamillesDeCapacites, placeMarque)
            var r = this.itemRect(index), fs = this.contents.fontSize;
            var place = Math.max(this.costWidth(), this.textWidth('0000MP')) + Window_Base._iconWidth + 10;
            var fin = r.x + r.width - place - 100;
            var taille = this.tailleDuSigne ? this.tailleDuSigne(ETIQUETTE[p.genre], fin, 150) : 16;   // jamais sur un nom long
            if (!taille) { return; }
            this.contents.fontSize = taille;
            this.changeTextColor(couleurSigne(p));
            this.drawText(ETIQUETTE[p.genre], fin - 150, r.y, 150, 'right');
            this.contents.fontSize = fs;
            this.resetTextColor();
        };
        // L'aide : posée quand tous les plugins sont chargés (ceux d'après réécrivent l'aide), comme le livre d'Aël.
        var _bootVesper = Scene_Boot.prototype.start;
        Scene_Boot.prototype.start = function () {
            _bootVesper.apply(this, arguments);
            if (Window_SkillList.prototype._aideDeVesper) { return; }
            var _aide = Window_SkillList.prototype.updateHelp;
            Window_SkillList.prototype.updateHelp = function () {
                _aide.call(this);
                var p = prevision(this._actor, this.item()), h = this._helpWindow;
                if (!p || !h) { return; }
                var f = phraseFlux(p);
                if (!f) { return; }
                var l = String(h._text || '').split('\n');
                var ligne = '\\C[' + (p.genre === 'geste' || p.genre === 'final' ? 14 : (p.genre === 'repete' || p.genre === 'rompt' ? 18 : 6)) + ']' + f + '\\C[0]';
                // la 1re ligne (le nom, l'art) reste ; la ligne du flux passe juste dessous
                h.setText(l[0] + '\n' + ligne + (l.length > 1 ? '  ' + l.slice(1).join(' ') : ''));
            };
            Window_SkillList.prototype._aideDeVesper = true;
        };
    }

    var _fenetres = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetres.call(this);
        var y = this._fenetrePacte ? this._fenetrePacte.y - 34 : (this._statusWindow ? this._statusWindow.y - 90 : 300);
        this._fenetreColere = new Window_Colere(y);
        this.addChild(this._fenetreColere);
        var w = this._fenetreArmeVesper = new Window_ArmeVesper(0, 0);
        w.setHandler('arme', this.armeVesperOk.bind(this));
        w.setHandler('cancel', this.armeVesperFin.bind(this));
        w.setHelpWindow(this._helpWindow);
        w.deactivate(); w.hide();
        this.addWindow(w);
    };

    // ── v1.5 : ⚔ CHANGER D'ARME (L5) ─────────────────────────────────────────
    // JOKO, le 2026-12-05, sur les pistes de la Lame : « L5 Changer d'arme ». En Lame, ses arts et sa Voie suivent
    // l'arme qu'elle tient (L1) : l'ordre « ⚔ Changer d'arme » lui fait prendre une autre arme de l'inventaire, sans
    // perdre son tour, une fois par tour, avant sa première action. Une autre arme, une autre Voie : le flux monte.
    // L'arme reste en main après le combat (c'est un vrai changement d'équipement).
    /** Les armes de l'inventaire qu'elle peut prendre à la place de celle qu'elle tient. */
    function armesPossibles(a) {
        if (!a || !a.isEquipChangeOk(0)) { return []; }
        var slot = a.equipSlots()[0], ordre = Object.keys(FAMILLES);
        return $gameParty.weapons().filter(function (w) { return w && w.etypeId === slot && a.canEquip(w); })
            .sort(function (x, y) {
                var fx = ordre.indexOf(familleDe(x)), fy = ordre.indexOf(familleDe(y));
                if (fx < 0) { fx = 99; } if (fy < 0) { fy = 99; }
                return fx - fy || (y.params[2] - x.params[2]) || (x.id - y.id);
            });
    }
    function montrerChanger(a) { return CHANGER && enCombat() && estVesper(a) && style(a) === 'lame' && armesPossibles(a).length > 0; }
    function peutChanger(a) {
        return montrerChanger(a) && !a._armeChangee && (a._actionInputIndex || 0) === 0 && a.canMove();
    }
    /** Elle prend cette arme (de l'inventaire). Vrai si c'est fait. */
    function changerArme(a, arme) {
        if (!a || !arme || armesPossibles(a).indexOf(arme) < 0) { return false; }
        a.changeEquip(0, arme);
        if (a.equips()[0] !== arme) { return false; }
        a._armeChangee = true;
        var f = familleTenue(a), v = voieDuStyle(a), nom = NOM_ARME[f] || arme.name;
        annonce(a, '⚔ ' + nom + (v ? ' → ' + nomVoie(v) : ''), couleurVoie(v));
        journal('\\C[6]⚔ Vesper prend ' + arme.name + (v ? ' : la Voie ' + nomVoie(v) : '') + '.\\C[0]');
        if (SON_ARME) { AudioManager.playSe({ name: SON_ARME, volume: 90, pitch: 100, pan: 0 }); }
        return true;
    }
    function nomCourt(s) { return String(s.name).replace(/^[^:]*:\s*/, ''); }
    /** Ses arts qui iraient avec cette arme (ceux qu'elle sait, dans la Lame). */
    function artsAvec(a, arme) {
        var fam = familleDe(arme);
        return a.skills().filter(function (s) {
            if (!tag(s, 'ArtArme')) { return false; }
            var st = stylesDe(s);
            if (st && st.indexOf('lame') < 0) { return false; }
            return familles(s).some(function (f) { return f === 'sinon' ? fam === '' : f === fam; });
        });
    }

    var _ordreGarde = Window_ActorCommand.prototype.addGuardCommand;
    Window_ActorCommand.prototype.addGuardCommand = function () {
        var a = this._actor;
        if (a && montrerChanger(a)) { this.addCommand(a._armeChangee ? NOM_CHANGEE : NOM_CHANGER, 'armeVesper', peutChanger(a)); }
        _ordreGarde.call(this);
    };
    var _ordresArme = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function () {
        _ordresArme.call(this);
        this._actorCommandWindow.setHandler('armeVesper', this.commandeArmeVesper.bind(this));
    };

    function Window_ArmeVesper() { this.initialize.apply(this, arguments); }
    Window_ArmeVesper.prototype = Object.create(Window_Command.prototype);
    Window_ArmeVesper.prototype.constructor = Window_ArmeVesper;
    Window_ArmeVesper.prototype.windowWidth = function () { return 600; };
    // 6 lignes au plus (elle défile au-delà) : posée sous l'aide, elle ne descend pas jusqu'aux lignes du Style et du Pacte
    Window_ArmeVesper.prototype.numVisibleRows = function () { return Math.max(1, Math.min(6, this.maxItems())); };
    Window_ArmeVesper.prototype.standardBackOpacity = function () { return 255; };
    Window_ArmeVesper.prototype.makeCommandList = function () {
        var a = this._acteur, moi = this;
        if (!a) { return; }
        var tenue = a.equips()[0];
        if (tenue) { this.addCommand(tenue.name, 'arme', false, tenue); }
        armesPossibles(a).forEach(function (w) { moi.addCommand(w.name, 'arme', true, w); });
    };
    Window_ArmeVesper.prototype.drawItem = function (index) {
        var r = this.itemRectForText(index), w = this._list[index].ext, a = this._acteur, ok = this.isCommandEnabled(index);
        if (!w || !a) { return; }
        var f = familleDe(w), v = VOIE_ARME[f] || voieParDefaut(a);
        var droite = (NOM_ARME[f] || String($dataSystem.weaponTypes[w.wtypeId] || '').trim().toLowerCase()) + (v ? ' → ' + nomVoie(v) : '');
        var large = Math.min(240, this.textWidth(droite) + 8);
        this.changePaintOpacity(true);
        this.drawIcon(w.iconIndex, r.x, r.y + 2);
        this.changeTextColor(ok ? this.normalColor() : this.textColor(17));
        this.drawText((ok ? '' : '✓ ') + w.name, r.x + Window_Base._iconWidth + 4, r.y, r.width - Window_Base._iconWidth - 4 - large);
        this.changeTextColor(couleurVoie(v));
        this.drawText(droite, r.x + r.width - large, r.y, large, 'right');
        this.resetTextColor();
    };
    Window_ArmeVesper.prototype.ouvrirPour = function (a) {
        this._acteur = a;
        this.refresh();
        this.height = this.fittingHeight(this.numVisibleRows());
        this.createContents(); this.refresh();
        var h = this._helpWindow;
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = h ? h.y + h.height + 8 : (Graphics.boxHeight - this.height) / 2;
        this.select(this.maxItems() > 1 ? 1 : 0); this.show(); this.open(); this.activate();
    };
    Window_ArmeVesper.prototype.updateHelp = function () {
        var h = this._helpWindow, a = this._acteur, w = this.currentExt();
        if (!h || !a || !w) { return; }
        var tenue = a.equips()[0], f = familleDe(w), v = VOIE_ARME[f] || voieParDefaut(a);
        var dAtq = w.params[2] - (tenue ? tenue.params[2] : 0);
        var arts = artsAvec(a, w).map(nomCourt);
        var l1 = (w === tenue ? '✓ Elle la tient · ' : '⚔ ') + (v ? 'la Voie ' + nomVoie(v) : 'aucune Voie') +
            ' · ATQ ' + w.params[2] + (w !== tenue && dAtq ? ' (' + (dAtq > 0 ? '+' : '−') + Math.abs(dAtq) + ')' : '') +
            (arts.length ? ' · Arts : ' + arts.join(', ') : ' · aucun art');
        h.setText(l1 + '\nChanger d\'arme ne coûte pas son tour — une fois par tour. Une autre Voie : le flux monte.');
    };
    Scene_Battle.prototype.commandeArmeVesper = function () {
        var a = BattleManager.actor(), w = this._fenetreArmeVesper;
        if (!a || !w || !peutChanger(a)) { this._actorCommandWindow.activate(); return; }
        this._actorCommandWindow.deactivate();
        w.ouvrirPour(a);
        this._helpWindow.show(); w.updateHelp();
    };
    Scene_Battle.prototype.armeVesperOk = function () {
        var a = BattleManager.actor(), w = this._fenetreArmeVesper;
        if (a && changerArme(a, w.currentExt())) { this._statusWindow.refresh(); }
        this.armeVesperFin();
    };
    Scene_Battle.prototype.armeVesperFin = function () {
        var a = BattleManager.actor(), w = this._fenetreArmeVesper, c = this._actorCommandWindow, i = c.index();
        w.deactivate(); w.hide(); this._helpWindow.hide();
        // ses branches ont pu changer (les arts de l'arme) : la liste des ordres se refait
        c.refresh(); c.select(Math.max(0, Math.min(i, c.maxItems() - 1))); c.activate();
        if (!a) { c.deactivate(); }
    };
    // Tant qu'on choisit l'arme, c'est elle la fenêtre de saisie (sinon MV rouvre les ordres derrière : CLAUDE.md §7).
    var _saisieArme = Scene_Battle.prototype.isAnyInputWindowActive;
    Scene_Battle.prototype.isAnyInputWindowActive = function () {
        return !!(this._fenetreArmeVesper && this._fenetreArmeVesper.active) || _saisieArme.call(this);
    };
    var _saisieTour = BattleManager.startInput;
    BattleManager.startInput = function () {
        var a = vesper();
        if (a) { a._armeChangee = false; }
        _saisieTour.apply(this, arguments);
    };

    // ── v1.3 : 🩸 LES ARMES DE SANG DU FLOW ──────────────────────────────────
    // JOKO, le 2026-12-14 : « Il y a un problème avec l'état de Flow […] ça lui permet de créer avec son don des
    // armes de sang ce qui lui permet d'interchanger les styles », puis, sur la proposition : « Oui, F1 et F2 » et
    // « (b) La forme fixe le Style ». La Bible : « son don le transforme en sang, et son sang se manie par les voies
    // d'art ». Dans le Flow, « 🩸 Forger » lui fait prendre une forme de sang — une épée, une dague… (la Lame), un
    // fouet (le Sang), un bouclier (la Garde) : la forme change sa famille d'arme (donc sa Voie et ses arts en Lame)
    // ET son Style. Sans perdre son tour, une fois par tour, avant sa 1re action ; payé en PV (le sang versé entre au
    // Pacte en Sang et en Garde). L'arme qu'elle tient ne bouge pas (ses statistiques non plus) : la forme de sang n'est
    // qu'une apparence que lisent les arts et les Voies, et elle se défait à la fin du Flow.
    var FORGER = oui('forger');
    var NOM_FORGER = String(P['nomForger'] || '🩸 Forger'), NOM_FORGEE = String(P['nomForgee'] || '🩸 Forgée');
    var COUT_FORGER = num('coutForger', 5) / 100;
    var SON_FORGER = String(P['sonForger'] === undefined ? 'Absorb1' : P['sonForger']);
    var FORMES_SANG = [];
    String(P['armesDeSang'] === undefined || P['armesDeSang'] === '' ?
        'epee: lame, 2, Épée de sang | dague: lame, 1, Dague de sang | hache: lame, 4, Hache de sang | lance: lame, 12, Lance de sang | ' +
        'distance: lame, 7, Arc de sang | poings: lame, 11, Poings de sang | fouet: saignee, 5, Fouet de sang | bouclier: garde, 0, Bouclier de sang'
        : P['armesDeSang']).split('|').forEach(function (bloc) {
            var m = bloc.split(':'); if (m.length < 2) { return; }
            var r = m.slice(1).join(':').split(',').map(function (x) { return x.trim(); });
            var cle = m[0].trim().toLowerCase(), st = (r[0] || 'lame').toLowerCase();
            if (st === 'sang') { st = 'saignee'; }
            if (!STYLE_DE_CLE[st]) { return; }
            FORMES_SANG.push({ cle: cle, style: st, wtype: Number(r[1]) || 0, nom: r.slice(2).join(', ') || cle });
        });
    function formeDe(cle) { return FORMES_SANG.filter(function (f) { return f.cle === cle; })[0] || null; }
    function forgee(a) { return a && enCombat() && a.isStateAffected(ETAT_FLOW) ? formeDe(a._armeDeSangForme) : null; }
    function coutForger(a) { return Math.max(1, Math.floor(COUT_FORGER * a.mhp)); }
    function montrerForger(a) { return FORGER && enCombat() && estVesper(a) && a.isStateAffected(ETAT_FLOW) && FORMES_SANG.length > 0; }
    function peutForger(a) {
        return montrerForger(a) && !a._sangForge && (a._actionInputIndex || 0) === 0 && a.canMove() && a.hp > coutForger(a);
    }
    function nomStyle(st) { return st === 'saignee' ? 'Sang' : st === 'garde' ? 'Garde' : 'Lame'; }
    /** Une arme « de sang » : l'arme tenue vue autrement (sa famille, son nom) ; rien n'est équipé. */
    var _armesDe = Game_Actor.prototype.weapons;
    Game_Actor.prototype.weapons = function () {
        var vraies = _armesDe.call(this);
        var f = estVesper(this) ? forgee(this) : null;
        if (!f) { return vraies; }
        var base = vraies[0] || null;
        var faux = Object.create(base || { id: 0, params: [0, 0, 0, 0, 0, 0, 0, 0], traits: [], meta: {}, note: '', description: '', iconIndex: 0 });
        faux.name = f.nom;
        if (f.wtype > 0) { faux.wtypeId = f.wtype; }
        if (!base) { faux.animationId = this.bareHandsAnimationId ? this.bareHandsAnimationId() : 1; }
        faux._deSang = f.cle;
        return [faux].concat(vraies.slice(1));
    };
    /** Elle forge cette forme. Vrai si c'est fait. */
    function forger(a, cle) {
        var f = formeDe(cle);
        if (!f || !peutForger(a) || (forgee(a) && forgee(a).cle === cle)) { return false; }
        var cout = coutForger(a);
        a.setHp(Math.max(1, a.hp - cout));
        a._armeDeSangForme = f.cle;
        a._sangForge = true;
        if (STYLE_DE_CLE[(a._styleVesper || 'lame')] !== STYLE_DE_CLE[f.style] && window.PacteDeSang) { PacteDeSang.changerStyle(f.style); }
        // le sang versé entre au Pacte (P1), en Sang et en Garde
        if (style(a) !== 'lame' && window.PacteDeSang && PacteDeSang.poser) {
            var vers = (PacteDeSang.reglages && PacteDeSang.reglages.sangVerse !== undefined) ? PacteDeSang.reglages.sangVerse : 1;
            PacteDeSang.poser((PacteDeSang.pacte() + cout * vers) / a.mhp);
        }
        a.refresh();
        var v = voieDuStyle(a);
        annonce(a, '🩸 ' + f.nom + ' · ' + nomStyle(f.style) + (v ? ' → ' + nomVoie(v) : ''), '#ff6070');
        journal('\\C[2]🩸 Vesper forge ' + f.nom + ' (' + nomStyle(f.style) + ', −' + cout + ' PV).\\C[0]');
        if (SON_FORGER) { AudioManager.playSe({ name: SON_FORGER, volume: 90, pitch: 100, pan: 0 }); }
        return true;
    }
    /** La forme se défait : le Flow fini, tombée, le combat fini. */
    function defaire(a) { if (a) { a._armeDeSangForme = null; a._sangForge = false; } }
    var _retireForge = Game_Battler.prototype.removeState;
    Game_Battler.prototype.removeState = function (id) {
        var avait = id === ETAT_FLOW && estVesper(this) && !!this._armeDeSangForme && this.isStateAffected(id);
        _retireForge.call(this, id);
        if (avait && !this.isStateAffected(id)) {
            var f = formeDe(this._armeDeSangForme);
            defaire(this);
            if (f && enCombat()) { annonce(this, '🩸 ' + f.nom + ' retombe', '#b0b0b0'); this.refresh(); }
        }
    };
    var _finForge = Game_Actor.prototype.onBattleEnd;
    Game_Actor.prototype.onBattleEnd = function () { if (estVesper(this)) { defaire(this); } _finForge.call(this); };

    var _ordreForger = Window_ActorCommand.prototype.addGuardCommand;
    Window_ActorCommand.prototype.addGuardCommand = function () {
        var a = this._actor;
        if (a && montrerForger(a)) { this.addCommand(a._sangForge ? NOM_FORGEE : NOM_FORGER, 'forgerVesper', peutForger(a)); }
        _ordreForger.call(this);
    };
    // Dans le Flow, forger remplace « Changer d'arme » : on ne prend pas une arme du sac par-dessus une arme de sang.
    var _montrerChanger = montrerChanger;
    montrerChanger = function (a) { return _montrerChanger(a) && !(FORGER && a.isStateAffected(ETAT_FLOW)); };
    var _ordresForger = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function () {
        _ordresForger.call(this);
        this._actorCommandWindow.setHandler('forgerVesper', this.commandeForgerVesper.bind(this));
    };

    function Window_ForgerVesper() { this.initialize.apply(this, arguments); }
    Window_ForgerVesper.prototype = Object.create(Window_Command.prototype);
    Window_ForgerVesper.prototype.constructor = Window_ForgerVesper;
    Window_ForgerVesper.prototype.windowWidth = function () { return 600; };
    Window_ForgerVesper.prototype.numVisibleRows = function () { return Math.max(1, Math.min(6, this.maxItems())); };
    Window_ForgerVesper.prototype.standardBackOpacity = function () { return 255; };
    Window_ForgerVesper.prototype.makeCommandList = function () {
        var a = this._acteur, moi = this;
        if (!a) { return; }
        var t = forgee(a);
        FORMES_SANG.forEach(function (f) { moi.addCommand(f.nom, 'forme', !(t && t.cle === f.cle), f.cle); });
    };
    function voieDeForme(a, f) { return f.style === 'lame' ? (VOIE_ARME[f.cle] || '') : voieParDefaut(a); }
    Window_ForgerVesper.prototype.drawItem = function (index) {
        var r = this.itemRectForText(index), f = formeDe(this._list[index].ext), a = this._acteur, ok = this.isCommandEnabled(index);
        if (!f || !a) { return; }
        var v = voieDeForme(a, f);
        var droite = nomStyle(f.style) + (v ? ' → ' + nomVoie(v) : '');
        var large = Math.min(260, this.textWidth(droite) + 8);
        this.changePaintOpacity(true);
        this.changeTextColor(ok ? this.normalColor() : this.textColor(17));
        this.drawText((ok ? '🩸 ' : '✓ ') + f.nom, r.x, r.y, r.width - large);
        this.changeTextColor(v ? couleurVoie(v) : '#ff8090');
        this.drawText(droite, r.x + r.width - large, r.y, large, 'right');
        this.resetTextColor();
    };
    Window_ForgerVesper.prototype.ouvrirPour = function (a) {
        this._acteur = a;
        this.refresh();
        this.height = this.fittingHeight(this.numVisibleRows());
        this.createContents(); this.refresh();
        var h = this._helpWindow;
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = h ? h.y + h.height + 8 : (Graphics.boxHeight - this.height) / 2;
        var i = 0;
        for (var k = 0; k < this.maxItems(); k++) { if (this.isCommandEnabled(k)) { i = k; break; } }
        this.select(i); this.show(); this.open(); this.activate();
    };
    /** Les arts qu'elle aurait sous cette forme (en Lame). */
    function artsDeForme(a, f) {
        if (f.style !== 'lame') { return []; }
        return artsAvec(a, { wtypeId: f.wtype });
    }
    Window_ForgerVesper.prototype.updateHelp = function () {
        var h = this._helpWindow, a = this._acteur, f = formeDe(this.currentExt());
        if (!h || !a || !f) { return; }
        var v = voieDeForme(a, f), arts = artsDeForme(a, f).map(nomCourt);
        var l1 = '🩸 ' + nomStyle(f.style) + (v ? ' · la Voie ' + nomVoie(v) : '') +
            (f.style === 'lame' ? (arts.length ? ' · Arts : ' + arts.join(', ') : ' · aucun art') : '') +
            (forgee(a) && forgee(a).cle === f.cle ? ' · ✓ elle la tient' : '');
        h.setText(l1 + '\nForger coûte ' + coutForger(a) + ' PV, pas son tour — une fois par tour.' + (f.style === 'lame' && ARTS_SANG ? ' Ses arts : en PV, ×' + chiffre(ARTS_SANG_MULT) + '.' : ' Elle se défait à la fin du Flow.'));
    };
    var _fenetresForger = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function () {
        _fenetresForger.call(this);
        var w = this._fenetreForgerVesper = new Window_ForgerVesper(0, 0);
        w.setHandler('forme', this.forgerVesperOk.bind(this));
        w.setHandler('cancel', this.forgerVesperFin.bind(this));
        w.setHelpWindow(this._helpWindow);
        w.deactivate(); w.hide();
        this.addWindow(w);
    };
    Scene_Battle.prototype.commandeForgerVesper = function () {
        var a = BattleManager.actor(), w = this._fenetreForgerVesper;
        if (!a || !w || !peutForger(a)) { this._actorCommandWindow.activate(); return; }
        this._actorCommandWindow.deactivate();
        w.ouvrirPour(a);
        this._helpWindow.show(); w.updateHelp();
    };
    Scene_Battle.prototype.forgerVesperOk = function () {
        var a = BattleManager.actor(), w = this._fenetreForgerVesper;
        if (a && forger(a, w.currentExt())) { this._statusWindow.refresh(); }
        this.forgerVesperFin();
    };
    Scene_Battle.prototype.forgerVesperFin = function () {
        var a = BattleManager.actor(), w = this._fenetreForgerVesper, c = this._actorCommandWindow, i = c.index();
        w.deactivate(); w.hide(); this._helpWindow.hide();
        // son Style et ses branches ont pu changer : la liste des ordres se refait
        c.refresh(); c.select(Math.max(0, Math.min(i, c.maxItems() - 1))); c.activate();
        if (!a) { c.deactivate(); }
    };
    var _saisieForger = Scene_Battle.prototype.isAnyInputWindowActive;
    Scene_Battle.prototype.isAnyInputWindowActive = function () {
        return !!(this._fenetreForgerVesper && this._fenetreForgerVesper.active) || _saisieForger.call(this);
    };
    var _saisieTourForge = BattleManager.startInput;
    BattleManager.startInput = function () {
        var a = vesper();
        if (a) { a._sangForge = false; }
        _saisieTourForge.apply(this, arguments);
    };

    // ── v1.4 : LE KIT LAME — R1 LES ARTS DE SANG, R2 LA FINITION, R3 LES ENCHAÎNEMENTS ──
    // JOKO, le 2026-12-14, sur la mesure du kit Lame (ses 18 arts d'armes ≈ 11 % de ses dégâts) : « R1 Arts de
    // sang, R2 La finition, R3 Les enchaînements ». La Bible : « le sang se paie en sang ».
    var ARTS_SANG = oui('artsDeSang'), ARTS_SANG_MULT = num('artsDeSangForce', 130) / 100, ARTS_SANG_MIN = num('artsDeSangMin', 5);
    var FINITION = oui('finition'), FINITION_MULT = num('finitionForce', 150) / 100, FINITION_FLUX = num('finitionFlux', 2);
    var FINITIONS = String(P['finitions'] === undefined || P['finitions'] === '' ? '1283, 1286, 1289, 1292, 1295, 1298' : P['finitions'])
        .split(/[,\s]+/).map(Number).filter(function (x) { return x > 0; });
    var ENCHAINE = {};
    String(P['enchainements'] === undefined ? '3: 1 | 4: 1 | 5: 2' : P['enchainements']).split('|').forEach(function (b) {
        var m = b.split(':'); if (m.length === 2 && Number(m[0]) > 0) { ENCHAINE[Number(m[0])] = Number(m[1]) || 0; }
    });
    var ENCHAINE_MAX = num('enchainementMax', 2);
    /** R1 : un art de l'arme de sang qu'elle a forgée (dans le Flow, une forme de la Lame). */
    function artDeSang(a, it) {
        if (!ARTS_SANG || !estVesper(a) || !it || !DataManager.isSkill(it) || !tag(it, 'ArtArme') || !(it.mpCost > 0)) { return false; }
        var f = forgee(a);
        return !!(f && f.style === 'lame' && tientArt(a, it));
    }
    /** Son prix en sang : le tiers de ses PM, en % de ses PV max (la règle de l'écrit), au moins artsDeSangMin %. */
    function prixDeSang(a, it) { return Math.max(1, Math.floor(a.mhp * Math.max(ARTS_SANG_MIN, it.mpCost / 3) / 100)); }
    var _coutPM = Game_BattlerBase.prototype.skillMpCost;
    Game_BattlerBase.prototype.skillMpCost = function (skill) {
        return artDeSang(this, skill) ? 0 : _coutPM.call(this, skill);
    };
    var _coutPV = Game_BattlerBase.prototype.skillHpCost;
    Game_BattlerBase.prototype.skillHpCost = function (skill) {
        var c = _coutPV ? _coutPV.call(this, skill) : 0;
        return artDeSang(this, skill) ? c + prixDeSang(this, skill) : c;
    };
    function estFinition(it) { return FINITION && it && DataManager.isSkill(it) && FINITIONS.indexOf(it.id) >= 0; }
    var _degatsKit = Game_Action.prototype.makeDamageValue;
    Game_Action.prototype.makeDamageValue = function (target, critical) {
        var v = _degatsKit.call(this, target, critical), u = this.subject(), it = this.item();
        if (!estVesper(u) || !enCombat() || !it) { return v; }
        var m = 1;
        if (artDeSang(u, it)) { m *= ARTS_SANG_MULT; if (!this._sangDit) { this._sangDit = true; annonce(u, '🩸 Art de sang ×' + chiffre(ARTS_SANG_MULT), '#ff6070'); } }
        if (estFinition(it) && (this._fluxAvant || 0) >= FINITION_FLUX) {
            m *= FINITION_MULT;
            if (!this._finitionDite) { this._finitionDite = true; annonce(u, '⚑ Finition ×' + chiffre(FINITION_MULT), '#ffd84a'); }
        }
        return m === 1 ? v : Math.round(v * m);
    };
    // R3 : les enchaînements préparent — +n de flux (jamais jusqu'au geste juste), une fois par action
    var _appliqueEnchaine = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function (target) {
        _appliqueEnchaine.call(this, target);
        var u = this.subject(), it = this.item();
        if (this._enchaineFait || !estVesper(u) || !enCombat() || !it || !DataManager.isSkill(it) || !ENCHAINE[it.id]) { return; }
        this._enchaineFait = true;
        if (!u._mvtVoie) { return; }                          // pas de posture : rien à préparer
        var avant = u._mvtFlux || 0, apres = Math.max(avant, Math.min(ENCHAINE_MAX, avant + ENCHAINE[it.id]));
        if (apres > avant) { u._mvtFlux = apres; annonce(u, '⛓ Enchaîne · flux ' + apres, '#ffd080'); }
    };

    // ── de quoi le mesurer sans deviner ─────────────────────────────────────
    window.StylesVesper = {
        style: function () { return style(vesper()); },
        colere: function () { var a = vesper(); return a ? colere(a) : 0; },
        /** Pour les interactions : n de Colère (× son Style), la Rage à 100. */
        gagnerColere: function (b, n) { if (estVesper(b)) { gagnerColere(b, n); } },
        poserColere: function (n) { var a = vesper(); if (a) { a._colere = Math.max(0, Math.min(100, n)); if (n >= 100) { entrerEnRage(a); } } },
        adaptation: function () { var a = vesper(); return a ? JSON.parse(JSON.stringify(a._adapt || {})) : {}; },
        sangEncaisse: function () { var a = vesper(); return a ? (a._sangEncaisse || 0) : 0; },
        dansLeKit: function (skillId) { var a = vesper(); return a ? dansLeKit(a, $dataSkills[skillId]) : false; },
        kit: function () {
            var a = vesper(); if (!a) { return []; }
            return a.skills().filter(function (s) { return dansLeKit(a, s); }).map(function (s) { return s.id; });
        },
        /** LeMouvement : en Sang, une AUTRE technique de la Voie du Sang compte comme une autre Voie (v1.3). */
        seManie: function (b, voie) { return SE_MANIE && estVesper(b) && enCombat() && style(b) === 'sang' && voie === 'sang'; },
        /** LeMouvement : une riposte part. En Garde, ce que la Garde boit redescend (v1.3). */
        riposte: function (b) {
            if (window.PacteDeSang && PacteDeSang.riposte) { PacteDeSang.riposte(b); }   // v1.2 (P2) : en Sang, la riposte inscrit la Dette
            if (!RIPOSTE_REND || !estVesper(b) || !enCombat() || style(b) !== 'garde' || b.isStateAffected(ETAT_BRISEE)) { return; }
            var n = b._gardeTours || 0;
            if (n <= 0) { return; }
            b._gardeTours = Math.max(0, n - RIPOSTE_REND);
            var pct = DRAIN.length ? DRAIN[Math.min(b._gardeTours, DRAIN.length - 1)] : 0;
            journal('\\C[6]🛡 La riposte rend : la Garde ne boira plus que ' + Math.round(pct * 100) + ' %.\\C[0]');
            annonce(b, '🛡 La riposte rend · ' + Math.round(pct * 100) + ' %', '#a0d0ff');
        },
        /** v1.4 : ce que la ligne du Style et la liste disent. */
        ligneDuStyle: function () { var a = vesper(); return a ? texteDuStyle(a) : ''; },
        posture: function () { var a = vesper(); return a ? textePosture(a) : ''; },
        /** v1.5 : changer d'arme (L5) et le Flow annoncé (L7). */
        armesPossibles: function () { var a = vesper(); return a ? armesPossibles(a).map(function (w) { return w.id; }) : []; },
        peutChanger: function () { var a = vesper(); return a ? peutChanger(a) : false; },
        changerArme: function (id) { var a = vesper(); return a ? changerArme(a, $dataWeapons[id]) : false; },
        artsAvec: function (id) { var a = vesper(); return a ? artsAvec(a, $dataWeapons[id]).map(function (s) { return s.id; }) : []; },
        flow: function () { var a = vesper(); return a ? texteFlow(a) : ''; },
        prevision: function (skillId) { var a = vesper(); var p = a ? prevision(a, $dataSkills[skillId]) : null; return p ? { genre: p.genre, voie: p.voie, flux: p.flux, apres: p.apres, mult: p.mult, signe: SIGNE[p.genre] || '', etiquette: ETIQUETTE[p.genre] || '', phrase: phraseFlux(p) } : null; },
        etats: { rage: ETAT_RAGE, flow: ETAT_FLOW, epuisement: ETAT_EPUISE, berserker: ETAT_BERSERK, brisee: ETAT_BRISEE, convergence: ETAT_CONV },
        typeArts: TYPE_ARTS,
        /** v1.3 : les armes de sang du Flow. */
        formesDeSang: function () { return FORMES_SANG.map(function (f) { return { cle: f.cle, style: f.style, wtype: f.wtype, nom: f.nom }; }); },
        forgee: function () { var a = vesper(); var f = a ? forgee(a) : null; return f ? f.cle : ''; },
        peutForger: function () { var a = vesper(); return a ? peutForger(a) : false; },
        montrerForger: function () { var a = vesper(); return a ? montrerForger(a) : false; },
        forger: function (cle) { var a = vesper(); return a ? forger(a, cle) : false; },
        coutForger: function () { var a = vesper(); return a ? coutForger(a) : 0; },
        /** v1.4 : le kit Lame. */
        artDeSang: function (id) { var a = vesper(); return a ? artDeSang(a, $dataSkills[id]) : false; },
        prixDeSang: function (id) { var a = vesper(); return a ? prixDeSang(a, $dataSkills[id]) : 0; },
        finitions: FINITIONS.slice(), enchainements: JSON.parse(JSON.stringify(ENCHAINE)),
        reglagesKit: { force: ARTS_SANG_MULT, min: ARTS_SANG_MIN, finition: FINITION_MULT, fluxFinition: FINITION_FLUX, enchaineMax: ENCHAINE_MAX }
    };
})();
