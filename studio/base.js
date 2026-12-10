// ============================================================================
//  LA BASE EN TABLEAUX — studio/base.js
// ----------------------------------------------------------------------------
//  JOKO, 2026-12-10 : « pour que je puisse continuer le jeu sans toi ». La base
//  de données (compétences, objets, armes, armures, ennemis, états, héros,
//  classes) en tableaux : trier, filtrer, comparer, modifier plusieurs fiches à
//  la fois. Écrire est protégé comme partout dans le Studio : jamais tant que
//  RPG Maker est ouvert, jamais si la fiche a changé depuis qu'on l'a lue (la
//  valeur d'avant est envoyée), une copie avant chaque écriture, et chaque
//  enregistrement est un lot de l'historique (studio/historique.json) que
//  « ↶ Annuler » défait. Le fichier garde la forme de RPG Maker (une fiche par
//  ligne) : réécrit tel quel, il est identique octet pour octet.
// ============================================================================
'use strict';
var fs = require('fs'), path = require('path');

var C = { racine: path.join(__dirname, '..') };
function F() { return path.join.apply(path, [C.racine].concat([].slice.call(arguments))); }
function lireTexte(f) { return fs.readFileSync(f, 'utf8').replace(/^﻿/, ''); }
function erreur(m, code) { var e = new Error(m); e.code = code || 400; return e; }
var panneau = null;
function P() { return panneau || (panneau = require('./panneau.js')); }

var PARAMS = ['PV max', 'PM max', 'ATQ', 'DÉF', 'ATQ M.', 'DÉF M.', 'AGI', 'CHA'];
var PORTEE = ['Aucune', '1 ennemi', 'Tous les ennemis', '1 ennemi au hasard', '2 ennemis au hasard', '3 ennemis au hasard', '4 ennemis au hasard', '1 allié', 'Tous les alliés', '1 allié tombé', 'Tous les alliés tombés', 'Soi-même'];
var OCCASION = ['Toujours', 'En combat', 'Au menu', 'Jamais'];
var TOUCHE = ['Sûr', 'Physique', 'Magique'];
var DEGATS = ['Aucun', 'Dégâts PV', 'Dégâts PM', 'Soin PV', 'Soin PM', 'Absorbe PV', 'Absorbe PM'];
var RESTRICTION = ['Aucune', 'Attaque un ennemi', 'Attaque n\'importe qui', 'Attaque un allié', 'Ne peut pas agir'];
var FIN_AUTO = ['Aucune', 'Fin d\'action', 'Fin de tour'];
var TYPE_OBJET = ['', 'Objet ordinaire', 'Objet clé', 'Objet caché A', 'Objet caché B'];

function liste(tab, depuis) { var o = []; tab.forEach(function (t, i) { if (i >= (depuis || 0)) o.push({ v: i, t: (String(t || '').trim() || '—') }); }); return o; }
function systeme() { return JSON.parse(lireTexte(F('data', 'System.json'))); }

/** Les colonnes de chaque fichier. type : texte, nombre, formule, oui, liste, note ; lecture = pas modifiable. */
function colonnesDe(fichier) {
    var sys = systeme();
    var elements = [{ v: -1, t: 'Normale (l\'attaque)' }, { v: 0, t: 'Aucun' }].concat(liste(sys.elements, 1));
    var damage = [
        { cle: 'damage.type', titre: 'Dégâts', type: 'liste', options: liste(DEGATS) },
        { cle: 'damage.elementId', titre: 'Élément', type: 'liste', options: elements },
        { cle: 'damage.formula', titre: 'Formule', type: 'formule', large: true },
        { cle: 'damage.variance', titre: 'Variance %', type: 'nombre' },
        { cle: 'damage.critical', titre: 'Critique', type: 'oui' }
    ];
    var usage = [
        { cle: 'scope', titre: 'Portée', type: 'liste', options: liste(PORTEE) },
        { cle: 'occasion', titre: 'Quand', type: 'liste', options: liste(OCCASION) },
        { cle: 'speed', titre: 'Vitesse', type: 'nombre' },
        { cle: 'successRate', titre: 'Réussite %', type: 'nombre' },
        { cle: 'repeats', titre: 'Répétitions', type: 'nombre' },
        { cle: 'hitType', titre: 'Touche', type: 'liste', options: liste(TOUCHE) },
        { cle: 'animationId', titre: 'Animation', type: 'nombre' }
    ];
    var debut = [{ cle: 'id', titre: 'N°', type: 'nombre', lecture: true }, { cle: 'iconIndex', titre: 'Icône', type: 'nombre' }, { cle: 'name', titre: 'Nom', type: 'texte', large: true }];
    var params = PARAMS.map(function (t, i) { return { cle: 'params.' + i, titre: t, type: 'nombre' }; });
    var fin = [{ cle: 'description', titre: 'Description', type: 'texte', large: true }, { cle: 'note', titre: 'Note', type: 'note', large: true }];
    switch (fichier) {
        case 'Skills': return debut.concat([
            { cle: 'stypeId', titre: 'Type', type: 'liste', options: [{ v: 0, t: 'Aucun' }].concat(liste(sys.skillTypes, 1)) },
            { cle: 'mpCost', titre: 'PM', type: 'nombre' }, { cle: 'tpCost', titre: 'PT', type: 'nombre' }, { cle: 'tpGain', titre: 'PT gagnés', type: 'nombre' }
        ], damage, usage, fin);
        case 'Items': return debut.concat([
            { cle: 'itypeId', titre: 'Sorte', type: 'liste', options: liste(TYPE_OBJET, 1) }, { cle: 'price', titre: 'Prix', type: 'nombre' }, { cle: 'consumable', titre: 'Consommé', type: 'oui' }
        ], damage, usage, fin);
        case 'Weapons': return debut.concat([
            { cle: 'wtypeId', titre: 'Type', type: 'liste', options: [{ v: 0, t: 'Aucun' }].concat(liste(sys.weaponTypes, 1)) },
            { cle: 'etypeId', titre: 'Emplacement', type: 'liste', options: liste(sys.equipTypes, 1) }, { cle: 'price', titre: 'Prix', type: 'nombre' }
        ], params, [{ cle: 'animationId', titre: 'Animation', type: 'nombre' }], fin);
        case 'Armors': return debut.concat([
            { cle: 'atypeId', titre: 'Type', type: 'liste', options: [{ v: 0, t: 'Aucun' }].concat(liste(sys.armorTypes, 1)) },
            { cle: 'etypeId', titre: 'Emplacement', type: 'liste', options: liste(sys.equipTypes, 1) }, { cle: 'price', titre: 'Prix', type: 'nombre' }
        ], params, fin);
        case 'Enemies': return [debut[0], debut[2], { cle: 'battlerName', titre: 'Image', type: 'texte' }, { cle: 'battlerHue', titre: 'Teinte', type: 'nombre' }].concat(params, [
            { cle: 'exp', titre: 'Expérience', type: 'nombre' }, { cle: 'gold', titre: 'Or', type: 'nombre' },
            { cle: '@Rang', titre: 'Rang', type: 'texte', lecture: true, balise: 'Rang' }, { cle: '@Instinct', titre: 'Instinct', type: 'texte', lecture: true, balise: 'Instinct' }
        ], [fin[1]]);
        case 'States': return debut.concat([
            { cle: 'restriction', titre: 'Restriction', type: 'liste', options: liste(RESTRICTION) }, { cle: 'priority', titre: 'Priorité', type: 'nombre' },
            { cle: 'autoRemovalTiming', titre: 'Fin auto', type: 'liste', options: liste(FIN_AUTO) }, { cle: 'minTurns', titre: 'Tours min', type: 'nombre' }, { cle: 'maxTurns', titre: 'Tours max', type: 'nombre' },
            { cle: 'removeAtBattleEnd', titre: 'Part en fin de combat', type: 'oui' }, { cle: 'removeByDamage', titre: 'Part aux dégâts', type: 'oui' }, { cle: 'chanceByDamage', titre: '% aux dégâts', type: 'nombre' },
            { cle: 'removeByRestriction', titre: 'Part à l\'immobilisation', type: 'oui' }, { cle: 'removeByWalking', titre: 'Part en marchant', type: 'oui' }, { cle: 'stepsToRemove', titre: 'Pas', type: 'nombre' },
            { cle: 'message1', titre: 'Message (héros)', type: 'texte' }, { cle: 'message2', titre: 'Message (ennemi)', type: 'texte' }
        ], [fin[1]]);
        case 'Actors': return [debut[0], debut[2], { cle: 'nickname', titre: 'Surnom', type: 'texte' },
            { cle: 'classId', titre: 'Classe', type: 'liste', options: JSON.parse(lireTexte(F('data', 'Classes.json'))).filter(Boolean).map(function (c) { return { v: c.id, t: c.id + ' ' + c.name }; }) },
            { cle: 'initialLevel', titre: 'Niveau de départ', type: 'nombre' }, { cle: 'maxLevel', titre: 'Niveau max', type: 'nombre' },
            { cle: 'characterName', titre: 'Personnage', type: 'texte' }, { cle: 'faceName', titre: 'Visage', type: 'texte' }, { cle: 'battlerName', titre: 'Combattant', type: 'texte' }, { cle: 'profile', titre: 'Profil', type: 'texte', large: true }, fin[1]];
        case 'Classes': return [debut[0], debut[2], { cle: '#apprend', titre: 'Apprend', type: 'nombre', lecture: true }, fin[1]];
    }
    return null;
}
var FICHIERS = [['Skills', 'Compétences', 'Compétence'], ['Items', 'Objets', 'Objet'], ['Weapons', 'Armes', 'Arme'], ['Armors', 'Armures', 'Armure'], ['Enemies', 'Ennemis', 'Ennemi'],
    ['States', 'États', 'État'], ['Actors', 'Héros', 'Héros'], ['Classes', 'Classes', 'Classe']];
function infosDe(fichier) { var x = FICHIERS.find(function (f) { return f[0] === fichier; }); if (!x) throw erreur('Fichier inconnu : ' + fichier, 404); return x; }

function lire(fichier) {
    var t = lireTexte(F('data', fichier + '.json'));
    return { liste: JSON.parse(t), eol: t.indexOf('\r\n') >= 0 ? '\r\n' : '\n' };
}
function texte(l, eol) { return '[' + eol + l.map(function (x) { return JSON.stringify(x); }).join(',' + eol) + eol + ']'; }
function obtenir(o, cle) { return cle.split('.').reduce(function (x, k) { return x === undefined || x === null ? undefined : x[k]; }, o); }
function poser(o, cle, v) { var k = cle.split('.'), x = o; for (var i = 0; i < k.length - 1; i++) x = x[k[i]]; x[k[k.length - 1]] = v; }
function baliseDe(note, nom) { var m = new RegExp('<\\s*' + nom + '\\s*:\\s*([^>]*)>', 'i').exec(note || ''); return m ? m[1].trim() : ''; }
function valeurDe(e, col) {
    if (col.balise) return baliseDe(e.note, col.balise);
    if (col.cle === '#apprend') return (e.learnings || []).length;
    return obtenir(e, col.cle);
}

function lesFichiers() {
    return FICHIERS.map(function (f) { var l = lire(f[0]).liste; return { fichier: f[0], nom: f[1], fiche: f[2], n: l.filter(Boolean).length }; });
}
function tableau(fichier) {
    infosDe(fichier);
    var cols = colonnesDe(fichier), l = lire(fichier).liste;
    return {
        fichier: fichier, colonnes: cols,
        lignes: l.filter(Boolean).map(function (e) { var v = {}; cols.forEach(function (c) { v[c.cle] = valeurDe(e, c); }); return { id: e.id, v: v }; })
    };
}

/** Une valeur reçue, ramenée au type de sa colonne ; refusée si elle n'en est pas une. */
function convertir(col, v, id) {
    var ou = ' (n° ' + id + ', ' + col.titre + ')';
    if (col.type === 'nombre') { var n = Number(v); if (v === '' || v === null || !isFinite(n)) throw erreur('Un nombre est attendu' + ou + '.'); return n; }
    if (col.type === 'oui') return v === true || v === 'true' || v === 1 || v === '1';
    if (col.type === 'liste') { var k = Number(v); if (!col.options.some(function (o) { return o.v === k; })) throw erreur('Valeur hors de la liste' + ou + '.'); return k; }
    v = v === null || v === undefined ? '' : String(v);
    if (col.type === 'formule') {
        try { new Function('a', 'b', 'v', 'item', v); }   // MV fait eval(formule) : une formule qui ne se compile pas fait 0 dégât en silence
        catch (e) { throw erreur('La formule ne se compile pas' + ou + ' : ' + e.message); }
    }
    return v;
}
/** Écrit des changements dans un fichier : [{ id, champ, avant, apres }]. */
function ecrire(fichier, changements, motif, rappel) {
    var info;
    try { info = infosDe(fichier); } catch (e) { return rappel(e); }
    P().quandFerme(function (ouvert) {
        if (ouvert) return rappel(erreur('RPG Maker est ouvert : ferme-le d\'abord (en enregistrant le projet, il réécrirait data/' + fichier + '.json et ton changement serait perdu).', 409));
        try {
            var cols = colonnesDe(fichier), d = lire(fichier), journal = [];
            (changements || []).forEach(function (ch) {
                var col = cols.find(function (c) { return c.cle === ch.champ; });
                if (!col || col.lecture) throw erreur('Ce champ ne se modifie pas ici : ' + ch.champ);
                var e = d.liste[Number(ch.id)];
                if (!e) throw erreur(info[2] + ' introuvable : ' + ch.id, 404);
                var actuel = obtenir(e, col.cle);
                if (ch.hasOwnProperty('avant') && JSON.stringify(actuel) !== JSON.stringify(ch.avant))
                    throw erreur(info[2] + ' ' + e.id + ' « ' + e.name + ' » : « ' + col.titre + ' » a changé depuis que tu l\'as ouvert (RPG Maker, ou une autre page). Recharge le tableau.', 409);
                var v = convertir(col, ch.apres, e.id);
                if (JSON.stringify(v) === JSON.stringify(actuel)) return;
                poser(e, col.cle, v);
                journal.push({ type: 'base', fichier: fichier, titre: info[2], id: e.id, nom: e.name, champ: col.cle, texteChamp: col.titre, avant: actuel, apres: v });
            });
            if (!journal.length) return rappel(null, { ecrit: false, journal: [] });
            var f = F('data', fichier + '.json');
            var copie = P().copieDeSecours(f, 'base', fichier);
            fs.writeFileSync(f, texte(d.liste, d.eol));
            var lot = P().noterHistorique(journal, motif || (journal.length + ' changement(s) dans ' + info[1]));
            rappel(null, { ecrit: true, journal: journal, lot: lot, copie: copie });
        } catch (e) { rappel(e); }
    });
}
// annuler un lot de la base (l'historique est celui du panneau)
function inscrireAnnulation() {
    P().annulateurs.base = {
        inverse: function (c) { return { type: 'base', fichier: c.fichier, id: c.id, champ: c.champ, avant: c.apres, apres: c.avant }; },
        ecrire: function (liste, motif, rappel) {
            var parFichier = {}; liste.forEach(function (c) { (parFichier[c.fichier] = parFichier[c.fichier] || []).push(c); });
            var fichiers = Object.keys(parFichier), dernier = null;
            (function suivant(i) {
                if (i >= fichiers.length) return rappel(null, dernier);
                ecrire(fichiers[i], parFichier[fichiers[i]], motif, function (err, r) { if (err) return rappel(err); dernier = r; suivant(i + 1); });
            })(0);
        }
    };
}

module.exports = {
    configurer: function (o) { Object.assign(C, o); inscrireAnnulation(); return C; }, C: C,
    lesFichiers: lesFichiers, tableau: tableau, ecrire: ecrire, colonnesDe: colonnesDe, texte: texte
};
module.exports.route = function (req, res, sous, url, A) {
    var post = req.method === 'POST';
    if (!post && sous === '') return A.json(200, lesFichiers());
    var m = /^\/(\w+)$/.exec(sous);
    if (!post && m) return A.json(200, tableau(m[1]));
    if (post && sous === '/ecrire') return A.corps(function (d) { ecrire(String(d.fichier || ''), d.changements, d.motif, A.rappel); });
    A.json(404, { erreur: 'Inconnu.' });
};
