// ═══════════════════════════════════════════════════════════════════════════
//  LES RECETTES (Studio → 📖)
// ───────────────────────────────────────────────────────────────────────────
//  JOKO, 2026-12-11, dans l'ordre des outils : les recettes. Des pas-à-pas pour
//  les choses qu'on refait souvent (un habitant, un boss avec sa phase 2, une
//  région, une quête, une compétence, mettre le jeu en ligne), chacun relié au
//  bon outil du Studio et à l'endroit où cliquer dans RPG Maker, avec les pièges
//  déjà rencontrés ici.
//
//  Chaque étape se VÉRIFIE sur le projet quand elle le peut : on donne à la
//  recette ce qu'on fabrique (une troupe, une carte, « 29:53 »…) et l'étape se
//  coche toute seule quand le jeu montre qu'elle est faite (la troupe a une page
//  à 50 % qui transforme, la carte a une entrée…). Une étape qu'on ne peut pas
//  vérifier se coche à la main (studio/recettes.json). Rien n'est écrit ailleurs.
//
//    GET  /api/recettes                       → la liste
//    GET  /api/recettes/recette?id=boss&valeur=92 → ses étapes, chacune : fait / à faire / à la main / en attente
//    GET  /api/recettes/choix?champ=troupe&q=  → ce qu'on peut donner à la recette
//    POST /api/recettes/coche                  → { id, valeur, etape, fait }
// ═══════════════════════════════════════════════════════════════════════════
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.resolve(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireJ(f, defaut) { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { if (defaut !== undefined) return defaut; throw e; } }
function data(n) { return lireJ(F('data', n + '.json')); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
function mod(n) { var m = require('./' + n + '.js'); if (!m.C || m.C.racine !== C.racine) m.configurer({ racine: C.racine }); return m; }   // sans vider son cache s'il est déjà réglé
function carteJ(id) { return lireJ(F('data', 'Map' + String(id).padStart(3, '0') + '.json'), null); }
var ATELIER = /^[■★✎]|^MAP\d+$|\(DÉMO\)/;

// ── ce qu'on demande à une recette ───────────────────────────────────────────
var CHAMPS = {
    troupe: { nom: 'la troupe', aide: 'Son numéro (la troupe que les modèles ont créée, ou celle de RPG Maker).', motif: /^\d+$/ },
    carte: { nom: 'la carte', aide: 'Son numéro (la liste des cartes, à gauche dans RPG Maker).', motif: /^\d+$/ },
    evenement: { nom: 'l\'événement', aide: 'La carte et l\'événement, « 29:53 ».', motif: /^\d+:\d+$/ },
    quete: { nom: 'la quête', aide: 'Son identifiant, celui de « QUEST add … ».', motif: /^[\w.-]{1,40}$/ },
    competence: { nom: 'la compétence', aide: 'Son numéro (Base de données → Compétences).', motif: /^\d+$/ }
};

// ── petites aides pour les vérifications ─────────────────────────────────────
function commandes(list, f) { (list || []).forEach(f); }
function texteDe(list) { return (list || []).filter(function (c) { return c.code === 108 || c.code === 408; }).map(function (c) { return String(c.parameters[0]); }).join('\n'); }
function rangDe(note) { if (/<\s*(Meca\w*|Phases)\s*:/i.test(note || '')) return 'BOSS'; var m = /<\s*Rang\s*:\s*([^>]*)>/i.exec(note || ''); return m ? String(m[1]).trim().toUpperCase() : null; }
function estBoss(e) { return !!e && (/<\s*Boss\s*>/i.test(e.note) || rangDe(e.note) === 'S' || rangDe(e.note) === 'BOSS'); }
function infosCartes() { var mi = data('MapInfos'), r = {}; mi.forEach(function (m) { if (m) r[m.id] = m; }); return r; }
function gitPropre(fichiers) {
    try {
        var V = mod('versions'); if (!V.estDepot()) return null;
        var r = V.git(['status', '--porcelain', '--'].concat(fichiers || []));
        return r.ok ? r.sortie.trim() === '' : null;
    } catch (e) { return null; }
}
function enAvance() { try { var V = mod('versions'), a = V.git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']); if (!a.ok) return null; return Number(V.git(['rev-list', '--count', '@{u}..HEAD']).sortie.trim()) || 0; } catch (e) { return null; } }

// une étape : { cle, titre, texte, ou (RPG Maker), piege, outil: [libellé, adresse avec {v}], facultatif, verifier(ctx) → { fait, dit } | null (à la main) }
var RECETTES = [
    {
        id: 'habitant', icone: '🧑', titre: 'Un nouvel habitant', champ: 'evenement',
        pour: 'Quelqu\'un de plus au village, qui parle, qui vit sa journée, qui se souvient de toi.',
        etapes: [
            { cle: 'evenement', titre: 'Poser son événement', texte: 'Dans RPG Maker, sur sa carte : un événement neuf, son image (son personnage), sa vitesse, et une page vide. C\'est tout : ses mots viennent du Studio.',
              ou: 'Carte → clic droit sur une case → Nouvel événement → Image (le carré en bas à gauche de la page)', piege: 'RPG Maker ouvert, le Studio ne peut rien écrire : enregistre et ferme-le avant de « Poser ».',
              verifier: function (x) { var e = x.ev; if (!x.carte) return { fait: false, dit: 'la carte ' + x.c + ' n\'existe pas' }; if (!e) return { fait: false, dit: 'pas d\'événement ' + x.e + ' sur la carte ' + x.c }; var img = e.pages[0] && e.pages[0].image.characterName; return { fait: !!img, dit: '« ' + e.name + ' »' + (img ? ', image ' + img : ', sans image') }; } },
            { cle: 'fiche', titre: 'Lui donner une fiche', texte: 'Son nom, ses heures, son rôle, sa première rencontre, ses bonjours, de quoi discuter, ses au revoir.', outil: ['🏘 Les habitants → ✚ Une personne neuve', '/habitants'],
              verifier: function (x) { var l = lireJ(F('bancs', 'outils', 'habitants', 'studio_fiches.json'), []) || []; if (l.some(function (f) { return f.carte === x.c && f.ev === x.e; })) return { fait: true, dit: 'sa fiche est dans le Studio' }; if (x.pose) return { fait: true, dit: 'il a déjà une fiche (◆ HABITANT)' }; return { fait: false, dit: 'pas encore de fiche' }; } },
            { cle: 'mots', titre: 'Retoucher ses mots', texte: 'Chaque texte de sa fiche, un par un ; « 👁 » montre les boîtes comme le jeu les montrera.', outil: ['🏘 Sa fiche', '/habitants?cle={v}'], verifier: null },
            { cle: 'essai', titre: 'L\'essayer', texte: 'Le vrai jeu s\'ouvre à côté de lui, à l\'heure choisie : il parle. Rien n\'est écrit.', outil: ['🏘 🎮 Essayer', '/habitants?cle={v}'], verifier: null },
            { cle: 'pose', titre: 'Le poser dans le jeu', texte: '« 📌 Poser » écrit sa page dans la carte (une copie part avant, « ↶ Annuler » la défait).', outil: ['🏘 📌 Poser', '/habitants?cle={v}'], piege: 'RPG Maker doit être fermé.',
              verifier: function (x) { return x.ev ? { fait: x.pose, dit: x.pose ? 'sa page porte « ◆ HABITANT »' : 'sa page n\'a pas encore de fiche posée' } : { fait: false, dit: 'pas d\'événement' }; } },
            { cle: 'relire', titre: 'Le relire', texte: 'Ses répliques passées au relecteur : l\'orthographe, les noms, les codes, plus de 4 lignes dans un message.', outil: ['✍ Le script de l\'événement', '/relire?source=carte:{c}:{e}'],
              verifier: function (x) { if (!x.pose) return { fait: false, dit: 'à faire une fois posé' }; try { var s = mod('relire').script('carte:' + x.c + ':' + x.e), n = 0; s.pages.forEach(function (p) { p.repliques.forEach(function (r) { r.constats.forEach(function (k) { if (k.alerte) n++; }); }); }); return { fait: n === 0, dit: n ? n + ' alerte(s) dans ses répliques' : 'aucune alerte' }; } catch (e) { return { fait: false, dit: e.message }; } } },
            { cle: 'version', titre: 'Enregistrer une version', texte: 'Pour pouvoir revenir en arrière.', outil: ['🕓 Les versions', '/versions'],
              verifier: function (x) { var p = gitPropre(['data/Map' + String(x.c).padStart(3, '0') + '.json', 'bancs/outils/habitants']); return p === null ? null : { fait: p, dit: p ? 'sa carte et sa fiche sont dans une version' : 'des changements pas encore enregistrés' }; } }
        ]
    },
    {
        id: 'boss', icone: '👑', titre: 'Un nouveau boss, avec sa phase 2', champ: 'troupe',
        pour: 'Un boss qui change à mi-vie, sans relancer de combat.',
        etapes: [
            { cle: 'creer', titre: 'Le créer, avec sa troupe', texte: 'Ses chiffres partent de la médiane des boss ; ses mécaniques se cochent ; « 🎮 Essayer » le joue avant de créer. Créé, sa troupe s\'appelle « BOSS · son nom » : donne son numéro à la recette.', outil: ['🧱 Les modèles → Un boss', '/modeles'],
              verifier: function (x) { if (!x.t) return { fait: false, dit: 'pas de troupe ' + x.v }; var b = x.membres.filter(estBoss); return { fait: b.length > 0, dit: '« ' + x.t.name + ' » : ' + x.membres.map(function (e) { return e.name; }).join(', ') + (b.length ? '' : ' — aucun n\'est un boss (<Boss> ou rang S)') }; } },
            { cle: 'phase2', titre: 'Sa phase 2', texte: 'Une page de la troupe : condition « Ennemi à 50 % », durée « Combat » ; dedans « Transformer l\'ennemi » (sa seconde fiche), puis ce que tu veux (un message, une musique).',
              ou: 'Base de données (F9) → Troupes → sa troupe → en bas, les pages → Condition « PV de l\'ennemi » → Durée « Combat »',
              piege: '« Traitement du combat » dans un combat ne fait rien : la phase 2 se fait par « Transformer l\'ennemi ». Une page en « Moment » se relance sans arrêt : prends « Combat ».',
              verifier: function (x) {
                  if (!x.t) return { fait: false, dit: 'pas de troupe' };
                  var pages = x.t.pages.filter(function (p) { return p.conditions.enemyValid; });
                  if (!pages.length) { var pl = x.membres.filter(function (e) { return /<\s*(Meca\w*|Phases|Mahoraga|Chant)\b/i.test(e.note); })[0]; return pl ? { fait: true, dit: 'ses phases viennent d\'un plugin (les balises de « ' + pl.name + ' »)' } : { fait: false, dit: 'aucune page « PV de l\'ennemi »' }; }
                  var tr = pages.filter(function (p) { return p.list.some(function (c) { return c.code === 336; }); });
                  var moment = pages.filter(function (p) { return p.span === 2; });
                  if (!tr.length) return { fait: false, dit: pages.length + ' page(s) « PV de l\'ennemi » (à ' + pages[0].conditions.enemyHp + ' %), sans « Transformer l\'ennemi »' };
                  return { fait: !moment.length, dit: 'à ' + tr[0].conditions.enemyHp + ' % : « Transformer l\'ennemi »' + (moment.length ? ' — mais en « Moment » : elle se relancera' : '') };
              } },
            { cle: 'parle', titre: 'S\'il doit parler avant de tomber', facultatif: true, texte: 'Au tour 0, « Changer l\'état ennemi » + Immortel ; une page « à 0 % » dit ses mots, puis retire Immortel.',
              piege: '« Soigner l\'ennemi » retire tous ses états, Immortel compris : remets-le après.',
              verifier: function (x) { if (!x.t) return null; var ok = x.t.pages.some(function (p) { return p.list.some(function (c) { return c.code === 333 && c.parameters[1] === 0 && c.parameters[2] === 3; }); }); return ok ? { fait: true, dit: 'Immortel posé par une page' } : null; } },
            { cle: 'balises', titre: 'Ses balises', facultatif: true, texte: 'Les mécaniques des plugins (la barre de boss, le bouclier, le chant…) : chaque balise, ce qu\'elle fait, l\'ajouter ou la retirer.', outil: ['🧩 Les balises des boss', '/plugins?ennemi={boss}'], verifier: null },
            { cle: 'essai', titre: 'L\'essayer', texte: 'Le combattre dans le vrai jeu (l\'équipe et le niveau que tu veux), ou le simuler.', outil: ['⚔ L\'arène', '/arene?troupe={v}'],
              verifier: function (x) { if (!x.t) return { fait: false, dit: 'pas de troupe' }; var l = []; try { l = mod('arene').combats(x.v); } catch (e) {} return { fait: l.length > 0, dit: l.length ? l.length + ' combat(s) joué(s) ou simulé(s)' : 'jamais combattu ni simulé' }; } },
            { cle: 'pose', titre: 'Le poser sur une carte', texte: 'Un événement avec « Traitement du combat » → cette troupe.', ou: 'Carte → l\'événement → Commande → 3e onglet → Traitement du combat', piege: 'Les cartes sont à toi : le Studio n\'y pose pas de combat.',
              verifier: function (x) { var c = x.combat; return { fait: !!c, dit: c ? 'lancé par ' + c.lieux[0].ou.replace(/ → page \d+$/, '') : 'aucun événement du jeu ne le lance' }; } },
            { cle: 'courbe', titre: 'Sa place dans la courbe', texte: 'À quelle étape le joueur le croise, le niveau où sera l\'équipe, s\'il fait un mur.', outil: ['📈 La courbe', '/courbe?troupe={v}'],
              verifier: function (x) { var k = x.dansLaCourbe; if (!k) return { fait: false, dit: 'pas sur le chemin depuis le départ' }; return { fait: true, dit: 'étape ' + k.etape + ' (' + k.nomCarte + ')' + (k.mur ? ', un mur ×' + String(k.mur).replace('.', ',') : '') + (k.niveauAvant ? ', l\'équipe au niveau ' + Math.max.apply(null, k.niveauAvant) : '') }; } }
        ]
    },
    {
        id: 'region', icone: '🗺', titre: 'Une nouvelle région', champ: 'carte',
        pour: 'Une carte de plus, reliée au monde, avec ses combats et ses gens.',
        etapes: [
            { cle: 'carte', titre: 'Créer la carte', texte: 'Dans RPG Maker, sous la carte dont elle fait partie (la Forêt sous le Marécage…), avec son décor de combat et sa musique.', ou: 'Liste des cartes (à gauche) → clic droit sur la carte parente → Nouveau…',
              piege: 'Supprimer une carte supprime toutes ses cartes filles. Un nom qui commence par « ■ ★ ✎ » ou « MAPnnn » est un atelier : les outils la laissent à part.',
              verifier: function (x) { if (!x.info) return { fait: false, dit: 'pas de carte ' + x.v }; return { fait: !x.atelier, dit: '« ' + x.info.name + ' »' + (x.atelier ? ' — rangée comme atelier (son nom, ou hors de l\'arbre de la carte de départ)' : '') }; } },
            { cle: 'entree', titre: 'Une entrée', texte: 'Un « Transférer le joueur » depuis une carte du jeu (une porte, un bord, une sortie de grotte).', ou: 'Sur la carte voisine : l\'événement → Commande → 2e onglet → Transférer le joueur', outil: ['🗺 Les cartes → 🧭 L\'atlas', '/cartes?carte={v}'],
              verifier: function (x) { var l = x.liens.filter(function (k) { return k.vers === x.v && k.de !== x.v; }); return { fait: l.length > 0, dit: l.length ? 'depuis ' + l.map(function (k) { return k.de ? 'la carte ' + k.de : 'l\'événement commun ' + k.evenementCommun; }).filter(function (s, i, a) { return a.indexOf(s) === i; }).join(', ') : 'aucun passage n\'y mène' }; } },
            { cle: 'sortie', titre: 'Une sortie (ou le retour)', texte: 'Qu\'on puisse en repartir.',
              verifier: function (x) { var l = x.liens.filter(function (k) { return k.de === x.v && k.vers !== x.v; }); return { fait: l.length > 0, dit: l.length ? 'vers ' + l.map(function (k) { return 'la carte ' + k.vers; }).filter(function (s, i, a) { return a.indexOf(s) === i; }).join(', ') : 'aucun passage n\'en sort' }; } },
            { cle: 'combats', titre: 'Ses combats', texte: 'Des rencontres (les troupes de la carte, en bas à droite de ses propriétés) ou des événements « Traitement du combat ». Les prévoir d\'abord dans la courbe montre s\'ils font un mur.', outil: ['📈 La courbe → 📝 Le plan', '/courbe'],
              verifier: function (x) { var l = x.combatsIci; return { fait: l.length > 0, dit: l.length ? l.length + ' combat(s) : ' + l.slice(0, 4).map(function (c) { return c.nom; }).join(', ') : 'aucun combat' }; } },
            { cle: 'habitants', titre: 'Ses habitants', facultatif: true, texte: 'La recette « Un nouvel habitant », pour chacun.',
              verifier: function (x) { if (!x.carteJ) return null; var n = x.carteJ.events.filter(function (e) { return e && e.pages.some(function (p) { return /◆ HABITANT/.test(texteDe(p.list)); }); }).length; return n ? { fait: true, dit: n + ' habitant(s)' } : null; } },
            { cle: 'essai', titre: 'S\'y promener', texte: 'Le vrai jeu, sur cette carte, à la case et à l\'heure choisies.', outil: ['🧪 Démarrer ici', '/essayer?carte={v}'], verifier: null },
            { cle: 'courbe', titre: 'Sa place dans la courbe', texte: 'À combien de passages du départ elle est.', outil: ['📈 La courbe', '/courbe'],
              verifier: function (x) { var d = x.distance; return { fait: d !== null && d !== undefined, dit: d !== null && d !== undefined ? 'étape ' + d + ' depuis « ' + x.nomDepart + ' »' : 'on ne l\'atteint pas depuis « ' + x.nomDepart + ' »' }; } }
        ]
    },
    {
        id: 'quete', icone: '📜', titre: 'Une nouvelle quête', champ: 'quete',
        pour: 'Une quête au journal, donnée par quelqu\'un, avec ses objectifs, et qui se finit.',
        etapes: [
            { cle: 'definir', titre: 'La définir', texte: 'Dans l\'événement qui la donne, une commande de plugin « QUEST add id … », son titre, son type, de qui, sa description, ses récompenses.', ou: 'L\'événement → Commande → 4e onglet → Commande de plugin', outil: ['📜 Les quêtes (et le manuel : QUEST)', '/quetes'],
              verifier: function (x) { return x.q ? { fait: true, dit: '« ' + x.q.titre + ' »' } : { fait: false, dit: 'aucune quête « ' + x.v + ' »' }; } },
            { cle: 'objectifs', titre: 'Ses objectifs', texte: '« QUEST obj id … » : une étape, une chasse (le nom exact de l\'ennemi), une visite, un compteur.',
              verifier: function (x) { return x.q ? { fait: x.q.objs.length > 0, dit: x.q.objs.length + ' objectif(s)' } : { fait: false, dit: 'pas de quête' }; } },
            { cle: 'donner', titre: 'La donner', texte: '« QUEST add » doit être joué par un événement qu\'on atteint.',
              verifier: function (x) { return x.q ? { fait: x.q.donnee.length > 0, dit: x.q.donnee.length ? 'donnée par ' + x.q.donnee[0].ou.replace(/ → page \d+$/, '') : 'jamais donnée' } : { fait: false, dit: 'pas de quête' }; } },
            { cle: 'finir', titre: 'La finir', texte: '« QUEST done id » quand c\'est fait (ou « auto » : elle finit seule quand ses objectifs sont cochés).',
              verifier: function (x) { return x.q ? { fait: x.q.finie.length > 0 || !!x.q.auto, dit: x.q.finie.length ? 'finie par ' + x.q.finie[0].ou.replace(/ → page \d+$/, '') : x.q.auto ? 'elle finit seule (auto)' : 'rien ne la finit' } : { fait: false, dit: 'pas de quête' }; } },
            { cle: 'signes', titre: 'Rien ne cloche', texte: 'Un ennemi à chasser qui n\'existe plus, une carte disparue, un objectif que rien ne coche.', outil: ['📜 Les quêtes', '/quetes?id={v}'],
              verifier: function (x) { if (!x.q) return { fait: false, dit: 'pas de quête' }; var s = (x.q.signes || []).filter(function (k) { return k.alerte !== false; }); return { fait: s.length === 0, dit: s.length ? s.map(function (k) { return k.texte || k.quoi; }).slice(0, 2).join(' ; ') : 'aucun signe' }; } },
            { cle: 'essai', titre: 'L\'essayer', texte: '« 🧪 La recevoir », puis « Juste avant de la finir » : le vrai jeu à ce moment-là.', outil: ['📜 Ses deux moments', '/quetes?id={v}'], verifier: null }
        ]
    },
    {
        id: 'competence', icone: '✨', titre: 'Une nouvelle compétence pour un héros', champ: 'competence',
        pour: 'Une technique de plus, qu\'il voit dans son menu et qui frappe juste.',
        etapes: [
            { cle: 'creer', titre: 'La créer', texte: 'Son art (Mouvement en PT, Parole en PM, Rune en PV), sa puissance, sa portée, son élément, le héros qui l\'apprend et à quel niveau.', outil: ['🧱 Les modèles → Une compétence', '/modeles'],
              verifier: function (x) { return x.s && x.s.name ? { fait: true, dit: '« ' + x.s.name + ' »' } : { fait: false, dit: 'pas de compétence ' + x.v }; } },
            { cle: 'formule', titre: 'Sa formule se calcule', texte: 'La formule ratio du jeu : Math.floor(a.atk * K * 200 / (200 + b.def)).',
              piege: 'Une soustraction (a.atk * 4 - b.def * 2) tombe à 0 contre les défenses de fin de partie ; une formule négative fait 0, jamais un soin.',
              verifier: function (x) { if (!x.s) return { fait: false, dit: 'pas de compétence' }; var f = x.s.damage.formula; if (!x.s.damage.type) return { fait: true, dit: 'sans dégâts' }; if (!String(f || '').trim()) return { fait: false, dit: 'formule vide : elle fait 0' }; try { new Function('a', 'b', 'v', 'return (' + f + ');'); return { fait: true, dit: f }; } catch (e) { try { new Function('a', 'b', 'v', f); return { fait: true, dit: f }; } catch (e2) { return { fait: false, dit: 'ne se compile pas : ' + e2.message }; } } } },
            { cle: 'apprise', titre: 'Un héros l\'apprend', texte: 'Dans sa classe, à un niveau.', ou: 'Base de données (F9) → Classes → la classe → Compétences à apprendre',
              verifier: function (x) { var l = x.apprise; return { fait: l.length > 0, dit: l.length ? l.map(function (a) { return a.nom + ' au niveau ' + a.niveau; }).join(', ') : 'aucune classe ne l\'apprend' }; } },
            { cle: 'type', titre: 'Son type est ouvert', texte: 'Le type de la compétence doit être ouvert par un trait (de la classe, du héros, d\'une arme, d\'un état).', ou: 'Base de données (F9) → Classes → la classe → Traits → Compétences → Ajouter un type',
              piege: 'Un type que rien n\'ouvre : la compétence est apprise mais invisible dans tous les menus.',
              verifier: function (x) { if (!x.s) return { fait: false, dit: 'pas de compétence' }; if (!x.s.stypeId) return { fait: true, dit: 'sans type : toujours visible' }; if (!x.apprise.length) return { fait: false, dit: 'à voir une fois apprise' }; var ouvert = x.apprise.filter(function (a) { return a.types.indexOf(x.s.stypeId) >= 0; }); return { fait: ouvert.length > 0, dit: (x.nomType || 'type ' + x.s.stypeId) + (ouvert.length ? ' : ouvert pour ' + ouvert.map(function (a) { return a.nom; }).join(', ') : ' : ouvert par aucune de ses classes (une arme ou un état peut l\'ouvrir)') }; } },
            { cle: 'degats', titre: 'Ses dégâts', texte: 'Calculés par le vrai moteur : le minimum, la moyenne, le maximum, les coups pour mettre l\'ennemi à terre, à chaque niveau.', outil: ['🗃 La base → 🧮 le calculateur', '/base'], verifier: null },
            { cle: 'essai', titre: 'La lancer en combat', texte: 'Un combat dans le vrai jeu, le héros au niveau où il l\'apprend.', outil: ['⚔ L\'arène', '/arene'], verifier: null }
        ]
    },
    {
        id: 'enligne', icone: '🚀', titre: 'Mettre le jeu à jour en ligne', champ: null,
        pour: 'Que tes potes jouent à la dernière version, à l\'adresse du jeu.',
        etapes: [
            { cle: 'editeur', titre: 'Enregistrer et fermer RPG Maker', texte: 'Le Studio lit ce que RPG Maker a enregistré.', verifier: function (x) { return x.editeur === null ? null : { fait: !x.editeur, dit: x.editeur ? 'RPG Maker est ouvert' : 'RPG Maker est fermé' }; } },
            { cle: 'medecin', titre: 'Passer chez le médecin', texte: 'Ce qui casserait le jeu : un plugin sans fichier, une formule qui ne se compile pas, une compétence invisible.', outil: ['🩺 Le médecin', '/medecin'], verifier: null },
            { cle: 'version', titre: 'Enregistrer une version', texte: 'Tout le projet, avec un mot sur ce qui change.', outil: ['🕓 Les versions', '/versions'],
              verifier: function () { var p = gitPropre([]); return p === null ? null : { fait: p, dit: p ? 'rien à enregistrer' : 'des changements pas encore enregistrés' }; } },
            { cle: 'envoyer', titre: 'L\'envoyer sur GitHub', texte: '« ⬆ Envoyer ».', outil: ['🕓 Les versions', '/versions'],
              verifier: function () { var n = enAvance(); return n === null ? null : { fait: n === 0, dit: n ? n + ' version(s) pas encore sur GitHub' : 'tout est sur GitHub' }; } },
            { cle: 'publier', titre: 'Mettre en ligne', texte: '« 🌐 Mettre en ligne » construit la version web et l\'envoie ; la page dit quand l\'adresse est à jour.', outil: ['🚀 Publier', '/publier'], verifier: null }
        ]
    }
];

// ── ce que les vérifications regardent, une fois par recette ─────────────────
function contexte(r, v, o) {
    var x = { v: v, nomDepart: '', editeur: o.editeur === undefined ? null : o.editeur };
    if (r.champ === 'evenement' && v) {
        var p = v.split(':'); x.c = Number(p[0]); x.e = Number(p[1]);
        x.carte = carteJ(x.c); x.ev = x.carte && x.carte.events[x.e];
        x.pose = !!(x.ev && x.ev.pages.some(function (pg) { return /◆ HABITANT/.test(texteDe(pg.list)); }));
    }
    if (r.champ === 'troupe' && v) {
        x.v = Number(v); var T = data('Troops'), E = data('Enemies');
        x.t = T[x.v] && T[x.v].name !== undefined ? T[x.v] : null;
        x.membres = x.t ? x.t.members.map(function (m) { return E[m.enemyId]; }).filter(Boolean) : [];
        var b = x.membres.filter(estBoss)[0]; x.boss = b ? b.id : (x.membres[0] ? x.membres[0].id : '');
        x.combat = mod('butin').tout().combats.filter(function (c) { return c.id === x.v && !c.atelier; })[0] || null;
        try { var k = mod('courbe').courbe({}); x.dansLaCourbe = k.combats.filter(function (c) { return c.id === x.v && c.etape !== null; })[0] || null; } catch (e) { x.dansLaCourbe = null; }
    }
    if (r.champ === 'carte' && v) {
        x.v = Number(v); var I = infosCartes(); x.info = I[x.v] || null; x.carteJ = carteJ(x.v);
        var at = mod('cartes').atlas(); x.liens = at.liens;
        var n = at.noeuds.filter(function (m) { return m.id === x.v; })[0]; x.atelier = !n || n.demo;
        x.combatsIci = mod('butin').tout().combats.filter(function (c) { return c.lieux.some(function (l) { return l.carte === x.v && !l.atelier; }); });
        try { var K = mod('courbe').courbe({}); x.nomDepart = K.nomDepart; var m = K.cartes.filter(function (y) { return y.id === x.v; })[0]; x.distance = m ? m.distance : null; } catch (e) { x.distance = null; }
    }
    if (r.champ === 'quete' && v) { try { x.q = mod('quetes').toutes().liste.filter(function (q) { return q.id === v; })[0] || null; } catch (e) { x.q = null; } }
    if (r.champ === 'competence' && v) {
        x.v = Number(v); var S = data('Skills'), Cl = data('Classes'), A = data('Actors'), sys = data('System');
        x.s = S[x.v] && S[x.v].name ? S[x.v] : null; x.nomType = x.s ? sys.skillTypes[x.s.stypeId] : '';
        x.apprise = [];
        if (x.s) Cl.forEach(function (c) {
            if (!c) return;
            var l = c.learnings.filter(function (a) { return a.skillId === x.v; })[0]; if (!l) return;
            var types = c.traits.filter(function (t) { return t.code === 41; }).map(function (t) { return t.dataId; });
            A.forEach(function (a) { if (a && a.classId === c.id) a.traits.forEach(function (t) { if (t.code === 41) types.push(t.dataId); }); });
            x.apprise.push({ classe: c.id, nom: c.name, niveau: l.level, types: types });
        });
    }
    return x;
}

// ── les coches à la main ─────────────────────────────────────────────────────
function fichierCoches() { return F('studio', 'recettes.json'); }
function coches() { return lireJ(fichierCoches(), {}) || {}; }
function cleDe(id, v) { return id + '|' + (v || ''); }

function liste() {
    return RECETTES.map(function (r) { return { id: r.id, icone: r.icone, titre: r.titre, pour: r.pour, champ: r.champ ? Object.assign({ cle: r.champ }, CHAMPS[r.champ], { motif: undefined }) : null, etapes: r.etapes.length }; });
}
function trouver(id) { var r = RECETTES.filter(function (x) { return x.id === id; })[0]; if (!r) throw erreur('Pas de recette « ' + id + ' ».', 404); return r; }
function valeurDe(r, valeur) {
    var v = String(valeur === undefined || valeur === null ? '' : valeur).trim();
    if (!r.champ || !v) return '';
    if (!CHAMPS[r.champ].motif.test(v)) throw erreur(CHAMPS[r.champ].nom.charAt(0).toUpperCase() + CHAMPS[r.champ].nom.slice(1) + ' : ' + CHAMPS[r.champ].aide);
    return v;
}
function recette(id, valeur, o) {
    var r = trouver(id), v = valeurDe(r, valeur), x = contexte(r, v, o || {}), co = coches()[cleDe(id, v)] || {};
    var sub = { v: v, c: x.c || '', e: x.e || '', boss: x.boss || '' };
    var etapes = r.etapes.map(function (e, i) {
        var res = null, etat;
        if (r.champ && !v && e.verifier) etat = 'attente';
        else if (e.verifier) { try { res = e.verifier(x); } catch (err) { res = { fait: false, dit: 'vérification impossible : ' + err.message }; } }
        if (!etat) etat = res ? (res.fait ? 'fait' : 'afaire') : (co[e.cle] ? 'coche' : (e.facultatif ? 'facultatif' : 'main'));
        var outil = null;
        if (e.outil) {
            var vide = false, href = e.outil[1].replace(/\{(\w+)\}/g, function (_, k) { var y = sub[k]; if (y === undefined || y === '') vide = true; return encodeURIComponent(y === undefined ? '' : y).replace(/%3A/g, ':'); });
            outil = { libelle: e.outil[0], href: vide ? href.split('?')[0] : href };
        }
        return { n: i + 1, cle: e.cle, titre: e.titre, texte: e.texte, ou: e.ou || '', piege: e.piege || '', facultatif: !!e.facultatif, outil: outil, auto: !!e.verifier, etat: etat, dit: res ? res.dit : '', manuelle: !res && etat !== 'attente' };
    });
    var comptent = etapes.filter(function (e) { return !e.facultatif || e.etat === 'fait'; });
    return { id: r.id, icone: r.icone, titre: r.titre, pour: r.pour, valeur: v, champ: r.champ ? Object.assign({ cle: r.champ }, CHAMPS[r.champ], { motif: undefined }) : null, etapes: etapes,
        faites: comptent.filter(function (e) { return e.etat === 'fait' || e.etat === 'coche'; }).length, total: comptent.length };
}
function cocher(o) {
    o = o || {};
    var r = trouver(o.id), v = valeurDe(r, o.valeur), e = r.etapes.filter(function (x) { return x.cle === o.etape; })[0];
    if (!e) throw erreur('Pas d\'étape « ' + o.etape + ' ».', 404);
    if (e.verifier) { var x = contexte(r, v, {}), res = null; try { res = e.verifier(x); } catch (err) {} if (res) throw erreur('Cette étape se vérifie toute seule sur le projet.'); }
    var c = coches(), k = cleDe(r.id, v);
    c[k] = c[k] || {};
    if (o.fait) c[k][e.cle] = new Date().toISOString().slice(0, 10); else delete c[k][e.cle];
    if (!Object.keys(c[k]).length) delete c[k];
    fs.writeFileSync(fichierCoches(), JSON.stringify(c, null, 1) + '\n');
    return { ok: true };
}

// ── ce qu'on peut donner à une recette ───────────────────────────────────────
function choix(champ, q) {
    if (!CHAMPS[champ]) throw erreur('Champ inconnu.');
    var t = String(q || '').trim().toLowerCase(), r = [];
    function va(nom, id) { return !t || nom.toLowerCase().indexOf(t) >= 0 || String(id) === t || String(id).indexOf(t) === 0; }
    if (champ === 'troupe') data('Troops').forEach(function (x) { if (x && x.name && va(x.name, x.id)) r.push({ valeur: String(x.id), nom: x.id + ' · ' + x.name }); });
    if (champ === 'competence') data('Skills').forEach(function (x) { if (x && x.name && va(x.name, x.id)) r.push({ valeur: String(x.id), nom: x.id + ' · ' + x.name }); });
    if (champ === 'carte') { var at = mod('cartes').atlas(); at.noeuds.forEach(function (m) { if (!m.demo && va(m.nom, m.id)) r.push({ valeur: String(m.id), nom: m.id + ' · ' + m.nom }); }); }
    if (champ === 'quete') { try { mod('quetes').toutes().liste.forEach(function (x) { if (!x.atelier && va(x.titre + ' ' + x.id, x.id)) r.push({ valeur: x.id, nom: x.id + ' · ' + x.titre }); }); } catch (e) {} }
    if (champ === 'evenement') {
        var I = infosCartes(), at2 = mod('cartes').atlas(), jeu = {};
        at2.noeuds.forEach(function (m) { if (!m.demo) jeu[m.id] = m.nom; });
        Object.keys(jeu).forEach(function (k) {
            if (r.length >= 60) return;
            var m = carteJ(k); if (!m) return;
            m.events.forEach(function (e) { if (e && r.length < 60 && !ATELIER.test(e.name) && va(e.name + ' ' + jeu[k], k + ':' + e.id)) r.push({ valeur: k + ':' + e.id, nom: k + ':' + e.id + ' · ' + (e.name || '(sans nom)') + ' — ' + (I[k] || {}).name }); });
        });
    }
    return r.slice(0, 60);
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); return C; }, C: C,
    liste: liste, recette: recette, cocher: cocher, choix: choix, RECETTES: RECETTES
};
module.exports.route = function (req, res, sous, url, A) {
    var q = url.searchParams;
    function sur(f) { try { A.json(200, f()); } catch (e) { A.ko(e); } }
    if (req.method === 'POST') {
        if (sous === '/coche') return A.corps(function (d) { sur(function () { return cocher(d); }); });
        return A.json(404, { erreur: 'Inconnu.' });
    }
    if (sous === '') return sur(liste);
    if (sous === '/recette') {
        var faire = function (ouvert) { sur(function () { return recette(q.get('id'), q.get('valeur'), { editeur: ouvert }); }); };
        if (q.get('id') === 'enligne' && typeof C.editeurOuvert === 'function') return C.editeurOuvert(function (o) { faire(!!o); });
        return faire(undefined);
    }
    if (sous === '/choix') return sur(function () { return choix(q.get('champ'), q.get('q')); });
    A.json(404, { erreur: 'Inconnu.' });
};
