/*
 * LES ORDRES À SEIRYU, RANGÉS (FamillesDeCapacites v1.2)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-04, sur K1 : « Ranger comme G1 » et « seiryu ».
 *
 *   ① la branche s'appelle « seiryu » (à l'écran ; le type 21 garde son nom dans la base) ;
 *   ② moins de lignes, rien de perdu : chaque ordre est dans sa ligne ou derrière ◂ ▸ ;
 *   ③ les trois postures tiennent une ligne « Posture · … », celle qu'il tient est grisée et cochée ✓, la ligne
 *      montre une posture qui change quelque chose ;
 *   ④ un ordre et son geste (Étau, Unisson, Rends-le) tiennent une ligne, l'ordre d'abord ; les autres restent seuls ;
 *   ⑤ OK lance la posture montrée, et seiryu la prend ; la liste refaite coche la nouvelle ;
 *   ⑥ contre-épreuves : la règle coupée (Familles._sansOrdres), 14 lignes et « avatar » ; les autres héros ne sont pas
 *      renommés ; hors combat, rien ne se regroupe ;
 *   ⑦ aucune erreur dans la page.
 *
 *   node bancs/navigateur/les_ordres_de_seiryu.js
 */
'use strict';
var { chromium } = require('playwright');
var http = require('http'), fs = require('fs'), path = require('path');
var RACINE = path.join(__dirname, '..', '..');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.ttf': 'font/ttf', '.woff': 'font/woff', '.otf': 'font/otf' };
var serveur = http.createServer(function (req, res) {
    var f = path.join(RACINE, decodeURIComponent(req.url.split('?')[0]));
    if (f.indexOf(RACINE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
});
var erreurs = [];

(async function () {
    var ok = 0, ko = 0, nav = null;
    function V(t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } }
    console.log('LES ORDRES À SEIRYU, RANGÉS');
    setTimeout(function () { console.log('   ✗ le banc dépasse 6 minutes : arrêté'); process.exit(2); }, 360000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 3, 4, 2, 6]; $gameActors.actor(2).changeLevel(89, false); SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        // hors combat : la branche 21 ne se regroupe pas
        var hors = await page.evaluate(function () {
            var w = new Window_SkillList(0, 0, 400, 400), a = $gameActors.actor(2);
            w.setActor(a); w.setStypeId(21); w.refresh();
            return { lignes: w._data.filter(Boolean).length, groupes: !!(w._groupes && w._groupes.some(Boolean)) };
        });

        await page.evaluate(function () { BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Battle' && BattleManager._phase === 'input' && SceneManager._scene._actorCommandWindow.active; }, null, { timeout: 180000 });

        var r = await page.evaluate(function () {
            var S = SceneManager._scene, W = S._actorCommandWindow, L = S._skillWindow, a = $gameActors.actor(2), out = {};
            function liste() {
                L.setActor(a); L.setStypeId(21); L.refresh();
                var lignes = L._data.filter(Boolean).map(function (s, i) {
                    var g = L.groupeA(i);
                    return { id: s.id, membres: g ? g.membres.map(function (x) { return x.id; }) : [s.id], cle: g ? g.cle : null, permise: L.isEnabled(s) };
                });
                return lignes;
            }
            function nomDessine(i) {
                var vus = [], garde = L.drawText;
                L.drawText = function (t) { vus.push(String(t)); return garde.apply(this, arguments); };
                try { L.drawItem(i); } finally { L.drawText = garde; }
                return vus;
            }
            // ① le nom de la branche
            W.setup(a);
            out.commandes = W._list.filter(function (c) { return c.symbol === 'skill'; }).map(function (c) { return c.name + '#' + c.ext; });
            out.nomBase = $dataSystem.skillTypes[21];
            out.autres = [1, 3, 4].map(function (id) { W.setup($gameActors.actor(id)); return W._list.map(function (c) { return c.name; }).indexOf('seiryu') >= 0; });
            // ② ③ ④
            window.Seiryu.posture('libre');
            out.posture0 = window.Seiryu.posture();
            out.apres = liste();
            out.tous = $dataSkills.filter(function (s) { return s && s.stypeId === 21 && a.isLearnedSkill(s.id); }).map(function (s) { return s.id; });
            var pi = L._data.findIndex(function (s, i) { var g = L.groupeA(i); return g && g.cle === 'posture'; });
            out.postureLigne = pi;
            if (pi >= 0) {
                var g = L.groupeA(pi);
                out.montree = L._data[pi].id;
                out.dessin = nomDessine(pi);
                // la sienne : grisée, cochée
                var sienne = g.membres.filter(function (x) { return String(x.meta.AvatarPosture).trim() === 'libre'; })[0];
                out.sienne = { permise: L.isEnabled(sienne), nom: Familles.nomDeLigne(sienne) };
                out.autresNoms = g.membres.filter(function (x) { return x !== sienne; }).map(function (x) { return Familles.nomDeLigne(x); });
            }
            // ⑤ OK lance la posture montrée : on va jusqu'à Korrah, on choisit « Assaut »
            while (BattleManager.actor() && BattleManager.actor() !== a) { BattleManager.actor().makeActions(); BattleManager.actor().action(0).setGuard(); BattleManager.selectNextCommand(); }
            W.setup(a);
            var k = W._list.findIndex(function (c) { return c.ext === 21; }); W.select(k); S.commandSkill();
            out.listeOuverte = L.active && L._stypeId === 21;
            var pj = L._data.findIndex(function (s, i) { var g = L.groupeA(i); return g && g.cle === 'posture'; });
            L.select(pj);
            var tours = 0;
            while (String(L.item().meta.AvatarPosture).trim() !== 'agressif' && tours++ < 5) { L.cursorRight(false); }
            out.montre = L.item().id;
            S.onSkillOk();
            var act = a.action(0);
            out.lance = act && act.item() ? act.item().id : null;
            [S._enemyWindow, S._actorWindow].forEach(function (f) { if (f && f.active) { f.deactivate(); f.hide(); } });
            // seiryu la prend (le chemin de SeiryuLeFamilier : applyGlobal)
            if (act && act.item()) { act.applyGlobal(); }
            out.posture1 = window.Seiryu.posture();
            var apres = liste();
            var pk = L._data.findIndex(function (s, i) { var g = L.groupeA(i); return g && g.cle === 'posture'; });
            out.montreeApres = L._data[pk] ? String(L._data[pk].meta.AvatarPosture).trim() : null;
            out.cocheeApres = Familles.nomDeLigne($dataSkills[1247]);
            out.griseeApres = !L.isEnabled($dataSkills[1247]) && L.isEnabled($dataSkills[1246]);
            // ⑥ la règle coupée
            Familles._sansOrdres = true;
            out.sans = liste();
            W.setup(a);
            out.sansNom = W._list.filter(function (c) { return c.ext === 21; }).map(function (c) { return c.name; })[0];
            out.sansGrisee = L.isEnabled($dataSkills[1247]);
            Familles._sansOrdres = false;
            return out;
        });

        console.log('\n① La branche s\'appelle « seiryu »');
        V('dans les ordres de Korrah, la branche 21 s\'appelle « seiryu »', r.commandes.indexOf('seiryu#21') >= 0, r.commandes.join(' · '));
        V('la base garde son nom (« ' + r.nomBase + ' »)', r.nomBase && r.nomBase !== 'seiryu');
        V('Vesper, ludwing et Aël n\'ont pas de branche « seiryu »', r.autres.every(function (x) { return !x; }), JSON.stringify(r.autres));

        console.log('\n② Moins de lignes, rien de perdu');
        var vus = []; r.apres.forEach(function (l) { l.membres.forEach(function (id) { vus.push(id); }); });
        var perdus = r.tous.filter(function (id) { return vus.indexOf(id) < 0; });
        V(r.sans.length + ' → ' + r.apres.length + ' lignes', r.apres.length <= 9 && r.apres.length < r.sans.length, r.apres.map(function (l) { return l.membres.join('+'); }).join(' · '));
        V('chacun des ' + r.tous.length + ' ordres appris est encore là', perdus.length === 0 && r.tous.length === 14, perdus.join(', '));

        console.log('\n③ Les postures');
        var ligneP = r.apres.filter(function (l) { return l.cle === 'posture'; })[0];
        V('les trois postures tiennent une ligne', ligneP && ligneP.membres.length === 3, ligneP && ligneP.membres.join('+'));
        V('la ligne s\'écrit « Posture · … »', r.dessin && r.dessin.some(function (t) { return /^Posture · /.test(t); }), (r.dessin || []).slice(0, 3).join(' | '));
        V('elle montre une posture qui change quelque chose (pas « libre », qu\'il tient)', r.montree && r.montree !== 1246, String(r.montree));
        V('celle qu\'il tient est grisée et cochée ✓', r.sienne && !r.sienne.permise && /✓$/.test(r.sienne.nom), JSON.stringify(r.sienne));
        V('les deux autres ne sont pas cochées', r.autresNoms && r.autresNoms.every(function (n) { return n.indexOf('✓') < 0 && /^Posture · /.test(n); }), (r.autresNoms || []).join(' · '));

        console.log('\n④ Un ordre et son geste');
        function ligneDe(id) { return r.apres.filter(function (l) { return l.membres.indexOf(id) >= 0; })[0]; }
        [[1256, 1251], [1257, 1253], [1258, 1254]].forEach(function (p) {
            var l = ligneDe(p[0]);
            V($dataNom(p[0]) + ' et ' + $dataNom(p[1]) + ' : une ligne, l\'ordre d\'abord', l && l.membres.length === 2 && l.membres[0] === p[0] && l.membres[1] === p[1] && l.id === p[0], l && l.membres.join('+'));
        });
        V('les autres (1250, 1252, 1255, 1263, 1264) restent seuls', [1250, 1252, 1255, 1263, 1264].every(function (id) { var l = ligneDe(id); return l && l.membres.length === 1; }));

        console.log('\n⑤ OK lance la posture montrée');
        V('la branche « seiryu » ouvre la liste des ordres', r.listeOuverte);
        V('l\'action prend « Assaut » (1247), celle qu\'on voit', r.lance === 1247 && r.montre === 1247, r.montre + ' → ' + r.lance);
        V('seiryu prend la posture', r.posture0 === 'libre' && r.posture1 === 'agressif', r.posture0 + ' → ' + r.posture1);
        V('la liste refaite coche « Assaut », la grise, et montre une autre posture', /Assaut ✓$/.test(r.cocheeApres) && r.griseeApres && r.montreeApres && r.montreeApres !== 'agressif', r.cocheeApres + ' · montrée : ' + r.montreeApres);

        console.log('\n⑥ Contre-épreuves');
        V('la règle coupée : 14 lignes, une par ordre', r.sans.length === 14 && r.sans.every(function (l) { return l.membres.length === 1; }), String(r.sans.length));
        V('la règle coupée : la branche reprend le nom de la base', r.sansNom === r.nomBase, String(r.sansNom));
        V('la règle coupée : la posture qu\'il tient n\'est plus grisée', r.sansGrisee === true);
        V('hors combat, rien ne se regroupe (' + hors.lignes + ' lignes)', !hors.groupes && hors.lignes === 14, JSON.stringify(hors));

        console.log('\n⑦ La page');
        V('aucune erreur dans la page', erreurs.length === 0, erreurs.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (nav) await nav.close();
        serveur.close();
        console.log('\n' + (ko ? '❌ ' + ko + ' échec(s) — ' : '✅ ') + ok + ' contrôle(s) réussi(s)');
        process.exit(ko ? 1 : 0);
    }
})();

function $dataNom(id) {
    var S = require(require('path').join(__dirname, '..', '..', 'data', 'Skills.json'));
    return '« ' + S[id].name + ' »';
}
