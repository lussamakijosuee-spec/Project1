/*
 * UNE LIGNE PAR VOIE ET PAR ÉLÉMENT (FamillesDeCapacites v1.1)
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-04 : « Oui suis ton ordre » (G1, replier les menus de capacités), puis, sur la mesure, « Par Voie et
 * par élément ».
 *
 *   ① moins de lignes, et RIEN de perdu : chaque technique d'avant est encore là, dans sa ligne ou derrière ◂ ▸ ;
 *   ② → passe à la technique suivante de la ligne, ← revient, la marque « ◂ n/m ▸ » et l'aide suivent ;
 *   ③ le choix est retenu (la liste refaite garde la technique choisie) ;
 *   ④ OK lance la technique affichée, pas la première du groupe ;
 *   ⑤ un clic sur la marque tourne aussi ;
 *   ⑥ contre-épreuves : ᛟ Activer, les ★ Favoris et le menu hors combat ne se regroupent pas ;
 *   ⑦ aucune erreur dans la page.
 *
 *   node bancs/navigateur/une_ligne_par_voie.js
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
    console.log('UNE LIGNE PAR VOIE ET PAR ÉLÉMENT');
    setTimeout(function () { console.log('   ✗ le banc dépasse 6 minutes : arrêté'); process.exit(2); }, 360000).unref();
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { erreurs.push(e.message.slice(0, 300)); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 3, 4, 2, 6]; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Map' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });

        // ⑥ hors combat : le menu des capacités (si quelqu'un l'ouvre sans l'Orbe) ne regroupe pas
        var hors = await page.evaluate(function () {
            var w = new Window_SkillList(0, 0, 400, 400), a = $gameActors.actor(2);
            w.setActor(a); var types = a.addedSkillTypes(); w.setStypeId(types[0]); w.refresh();
            return { groupes: !!(w._groupes && w._groupes.some(Boolean)) };
        });

        await page.evaluate(function () { BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene.constructor.name === 'Scene_Battle' && BattleManager._phase === 'input' && SceneManager._scene._actorCommandWindow.active; }, null, { timeout: 180000 });

        var r = await page.evaluate(function () {
            var S = SceneManager._scene, W = S._actorCommandWindow, L = S._skillWindow, out = { heros: {} };
            // les listes, avec et sans les groupes : la même chose derrière, moins de lignes devant
            $gameParty.battleMembers().forEach(function (a) {
                if (a.actorId() === 6) return;
                W.setup(a);
                var avant = 0, apres = 0, perdu = [], tous = [];
                W._list.forEach(function (c) {
                    if (c.symbol !== 'skill') return;
                    L.setActor(a); L.setStypeId(c.ext); L.refresh();
                    apres += L._data.filter(Boolean).length;
                    var vus = []; L._data.forEach(function (s, i) { var g = L.groupeA(i); (g ? g.membres : [s]).forEach(function (x) { if (x) vus.push(x.id); }); });
                    var garde = L._groupes; L._groupes = null;
                    // sans les groupes : la liste d'avant (FamillesDeCapacites v1.0)
                    Familles._sansGroupes = true;
                    L.refresh();
                    var avantIds = L._data.filter(Boolean).map(function (s) { return s.id; });
                    Familles._sansGroupes = false;
                    avant += avantIds.length;
                    avantIds.forEach(function (id) { if (vus.indexOf(id) < 0) perdu.push($dataSkills[id].name); });
                });
                out.heros[a.name()] = { avant: avant, apres: apres, perdu: perdu };
            });
            return out;
        });
        var groupesCoupables = await page.evaluate(function () { return typeof Familles !== 'undefined'; });

        console.log('\n① Moins de lignes, rien de perdu');
        if (!groupesCoupables) {
            V('le regroupement se coupe pour comparer (Familles.groupeDe est exposé)', false, 'Familles absent : la comparaison avant / après n\'a pas pu se faire');
        }
        Object.keys(r.heros).forEach(function (h) {
            var x = r.heros[h];
            V(h + ' : ' + x.avant + ' → ' + x.apres + ' lignes, chaque technique d\'avant est encore là', x.apres <= x.avant && x.perdu.length === 0, x.perdu.slice(0, 4).join(' · '));
        });
        V('Korrah et Aël gagnent au moins 20 lignes chacun', (r.heros.Korrah.avant - r.heros.Korrah.apres) >= 20 && (r.heros['Aël'].avant - r.heros['Aël'].apres) >= 20, JSON.stringify({ Korrah: [r.heros.Korrah.avant, r.heros.Korrah.apres], Ael: [r.heros['Aël'].avant, r.heros['Aël'].apres] }));

        // ② ③ ④ ⑤ : Korrah, ses Voies
        var t = await page.evaluate(function () {
            var S = SceneManager._scene, W = S._actorCommandWindow, L = S._skillWindow, a = $gameActors.actor(2), out = {};
            while (BattleManager.actor() && BattleManager.actor() !== a) { BattleManager.actor().makeActions(); BattleManager.actor().action(0).setGuard(); BattleManager.selectNextCommand(); }
            S.startActorCommandSelection && S.startActorCommandSelection();
            W.setup(a); W.selectExt ? W.selectExt(901) : 0;
            var k = W._list.findIndex(function (c) { return c.name === 'Voies'; }); W.select(k); S.commandSkill();
            var i = L._data.findIndex(function (s, j) { return L.groupeA(j); }); L.select(i);
            var g = L.groupeA(i), premier = L.item().id;
            out.taille = g.membres.length;
            L.cursorRight(false); out.apresDroite = L.item().id; out.attendu = g.membres[(g.membres.indexOf($dataSkills[premier]) + 1) % g.membres.length].id;
            out.aide = String(S._helpWindow._text || '').split('\n')[0].slice(0, 60); out.desc = String(L.item().description || '').split('\n')[0].slice(0, 60);
            L.cursorLeft(false); out.retour = L.item().id; out.premier = premier;
            L.cursorRight(false); var choisi = L.item().id;
            L.refresh(); out.retenu = L._data[i] && L._data[i].id === choisi;
            out.index = i; out.choisi = choisi; out.cle = g.cle;
            // ⑤ un clic sur la marque
            var z = (function () { var r0 = L.itemRect(i), place = Math.max(L.costWidth(), L.textWidth('0000MP')) + Window_Base._iconWidth + 10; return { x: r0.x + r0.width - place - 50, y: r0.y + r0.height / 2 }; })();
            var gx = L.x + L.padding + z.x - L._scrollX, gy = L.y + L.padding + z.y - L._scrollY;
            TouchInput._x = gx; TouchInput._y = gy;
            var avantClic = L.item().id;
            L.onTouch(true);
            out.clic = L.item().id !== avantClic && L.groupeA(i).membres.indexOf(L.item()) === (L.groupeA(i).membres.indexOf($dataSkills[avantClic]) + 1) % L.groupeA(i).membres.length;
            // ④ OK lance la technique affichée
            var montre = L.item().id;
            if (!a.canUse(L.item())) { a._mp = a.mmp; a._tp = a.maxTp(); a._hp = a.mhp; }
            L.callOkHandler ? 0 : 0;
            S.onSkillOk();
            var act = a.action(0) || BattleManager.inputtingAction();
            out.lance = { montre: montre, action: act && act.item() ? act.item().id : null };
            // annule ce qui s'est ouvert (cible)
            [S._enemyWindow, S._actorWindow, S._fenetreRune].forEach(function (f) { if (f && f.active) { f.deactivate(); f.hide(); } });
            return out;
        });
        console.log('\n② ← →');
        V('→ sur une ligne de Voie de Korrah (' + t.taille + ' techniques) : la technique suivante', t.apresDroite === t.attendu, t.premier + ' → ' + t.apresDroite);
        V('…l\'aide dit la nouvelle technique', t.aide && t.desc && t.aide.indexOf(t.desc.slice(0, 20)) >= 0, t.aide);
        V('← revient à la première', t.retour === t.premier);
        console.log('\n③ Le choix est retenu');
        V('la liste refaite garde la technique choisie', t.retenu, t.cle + ' → ' + t.choisi);
        console.log('\n④ OK lance la technique affichée');
        V('l\'action prend la technique montrée sur la ligne', t.lance.action === t.lance.montre, JSON.stringify(t.lance));
        console.log('\n⑤ Le clic');
        V('un clic sur la marque « ◂ n/m ▸ » passe à la suivante', t.clic);

        var c = await page.evaluate(function () {
            var S = SceneManager._scene, L = S._skillWindow, a = $gameActors.actor(3), out = {};
            // ᛟ Activer, jamais dans un groupe
            out.activer = window.LEcrit ? Familles.groupeDe($dataSkills[LEcrit.ACTIVER]) : null;
            // les ★ Favoris : on épingle deux arts de la même Voie, ils gardent chacun leur ligne
            // deux arts d'un vrai groupe de son menu des Voies (tous deux visibles en combat)
            L.setActor(a); L.setStypeId(901); L.refresh();
            var gi = L._data.findIndex(function (x, j) { return !!L.groupeA(j); });
            var deux = gi >= 0 ? L.groupeA(gi).membres.slice(0, 2) : [];
            a._favoris = deux.map(function (s) { return s.id; });
            L.setActor(a); L.setStypeId(904); L.refresh();
            out.favoris = { lignes: L._data.filter(Boolean).length, groupes: L._data.some(function (x, j) { return !!L.groupeA(j); }), deux: deux.map(function (s) { return s.name; }) };
            a._favoris = [];
            return out;
        });
        console.log('\n⑥ Contre-épreuves');
        V('ᛟ Activer n\'entre jamais dans un groupe', c.activer === null, String(c.activer));
        V('★ Favoris : deux arts de la même Voie gardent chacun leur ligne', c.favoris.lignes === 2 && !c.favoris.groupes, JSON.stringify(c.favoris));
        V('hors combat, la liste ne se regroupe pas', !hors.groupes, JSON.stringify(hors));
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
