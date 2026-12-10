/*
 * LES HABITANTS DU STUDIO — les fiches créées dans le Studio (🏘 Les habitants, 2026-12-10)
 * ---------------------------------------------------------------------------
 * JOKO : « pour que je puisse continuer le jeu sans toi ». Une personne neuve se
 * crée dans le Studio, sur un événement que JOKO a posé lui-même dans RPG Maker
 * (une page vide : « muet », la fiche la remplit la première fois). Ses fiches
 * sont dans studio_fiches.json (écrit par le Studio) ; ses textes se retouchent
 * ensuite comme ceux des autres (retouches.json).
 */
'use strict';
var fs = require('fs'), path = require('path');
var F = path.join(__dirname, 'studio_fiches.json');
var liste = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : [];
module.exports = { carte: 0, fiches: liste.map(function (f) { return Object.assign({}, f, { muet: true }); }) };
