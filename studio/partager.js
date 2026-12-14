// STUDIO.bat partager        → node studio/partager.js ouvrir
// STUDIO.bat fermer-partage  → node studio/partager.js fermer
// Les deux portes du Studio (studio/acces.js) :
//   🔐 la porte privée  — Tailscale Serve : ton réseau Tailscale seulement (tes PC, ton
//                         téléphone, le groupe qui a Tailscale) ; ils entrent sans mot de passe
//                         si leur compte Tailscale est relié à un compte du Studio
//   🌐 la porte publique — Tailscale Funnel : internet, avec un mot de passe ; elle ne
//                         s'ouvre pas tant qu'aucun compte n'a de mot de passe
// « ouvrir » ouvre la privée, puis la publique si elle peut ; « ouvrir privee » / « ouvrir
// publique » une seule ; « fermer » les deux ; « etat ».
'use strict';
var acces = require('./acces.js');
var PORT = Number(process.env.STUDIO_PORT) || 8765;
var PORTS = { publique: PORT, privee: Number(process.env.STUDIO_PORT_PRIVE) || PORT + 1 };
var action = process.argv[2] || 'etat', laquelle = process.argv[3] || null;
if (['ouvrir', 'fermer', 'etat'].indexOf(action) < 0 || (laquelle && ['privee', 'publique'].indexOf(laquelle) < 0)) {
    console.log('Usage : node studio/partager.js ouvrir | fermer | etat [privee | publique]'); process.exit(1);
}
function dire(p) {
    if (!p.installe) { console.log('\nTailscale n\'est pas installé sur ce PC : https://tailscale.com/download\n'); return; }
    console.log('');
    console.log('  🔐 Porte privée (ton réseau Tailscale) : ' + (p.privee.ouverte ? 'OUVERTE  ' + p.privee.adresse : 'fermée'));
    console.log('  🌐 Porte publique (internet)            : ' + (p.publique.ouverte ? 'OUVERTE  ' + p.publique.adresse : 'fermée'));
    console.log('');
    if (p.privee.ouverte || p.publique.ouverte) console.log('  Les comptes et qui entre par où : http://localhost:' + PORT + '/comptes\n');
}
function probleme(e) {
    console.log('\n  ✗ ' + e.message);
    if (e.lien) console.log('\n  → Ouvre ce lien dans ton navigateur, accepte, puis relance STUDIO.bat partager :\n     ' + e.lien);
    console.log('');
}
var portes = laquelle ? [laquelle] : ['privee', 'publique'];
(function suivante(i, dernier) {
    if (action === 'etat') return acces.partageEtat(PORTS, function (e, p) { if (e) probleme(e); else dire(p); });
    if (i >= portes.length) { if (dernier) dire(dernier); else acces.partageEtat(PORTS, function (e, p) { if (!e) dire(p); }); return; }
    var porte = portes[i];
    if (action === 'ouvrir' && porte === 'publique' && !laquelle && !acces.comptesActifs().some(function (x) { return x.sel || x.cleEmpreinte; })) {
        console.log('\n  (La porte publique reste fermée : aucun compte n\'a encore de mot de passe. Crée-les sur http://localhost:' + PORT + '/comptes.)');
        return suivante(i + 1, dernier);
    }
    acces[action === 'ouvrir' ? 'ouvrirPorte' : 'fermerPorte'](PORTS, porte, function (e, p) {
        if (e) { probleme(e); if (e.code === 409 && /pas installé/.test(e.message)) return; }
        suivante(i + 1, p || dernier);
    });
})(0, null);
