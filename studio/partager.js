// STUDIO.bat partager  → node studio/partager.js ouvrir
// STUDIO.bat fermer-partage → node studio/partager.js fermer
// Ouvre (ou ferme) le Studio sur internet par Tailscale Funnel. Le portier
// (studio/acces.js) refuse d'ouvrir tant qu'aucun compte n'existe.
'use strict';
var acces = require('./acces.js');
var PORT = Number(process.env.STUDIO_PORT) || 8765;
var action = process.argv[2] || 'etat';
var f = { ouvrir: acces.partageOuvrir, fermer: acces.partageFermer, etat: acces.partageEtat }[action];
if (!f) { console.log('Usage : node studio/partager.js ouvrir | fermer | etat'); process.exit(1); }

if (action === 'ouvrir' && !acces.comptesActifs().length) {
    console.log('\nAucun compte n\'existe encore : le Studio ne s\'ouvre pas à internet sans comptes.');
    console.log('→ Ouvre http://localhost:' + PORT + '/comptes sur ce PC, crée les comptes, puis relance STUDIO.bat partager.\n');
    process.exit(2);
}
f(PORT, function (err, p) {
    if (err) { console.log('\n✗ ' + err.message + '\n'); process.exit(1); }
    if (!p.installe) { console.log('\nTailscale n\'est pas installé sur ce PC : https://tailscale.com/download\n'); process.exit(1); }
    if (p.ouvert) {
        console.log('\n✓ Le Studio est ouvert sur internet. L\'adresse à donner :\n');
        console.log('    ' + (p.adresse || '(lis-la ci-dessous)') + '\n');
        console.log('Chacun s\'y connecte avec son compte. Pour fermer : STUDIO.bat fermer-partage\n');
    } else {
        console.log('\nLe partage est fermé : seul ce PC ouvre le Studio.\n');
    }
    if (p.texte) console.log('Tailscale dit :\n' + p.texte + '\n');
});
