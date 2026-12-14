/*
 * LA QUALITÉ GRAPHIQUE — js/plugins/QualiteGraphique.js, pour de vrai
 * ---------------------------------------------------------------------------
 * JOKO, 2026-12-14, sur les idées pour le Studio (« cet ordre ») : la n° 12. Le
 * plugin est ÉTEINT dans le vrai plugins.js ; ici, une copie l'allume. Le dessin
 * est rendu instantané le temps de compter (sinon le navigateur sans carte
 * graphique fait sauter des images tout seul, et on ne verrait pas les siennes).
 *   ① les Options : la ligne « Qualité graphique », rangée dans « Affichage »,
 *     OK fait tourner Auto → Haute → Moyenne → Basse → Auto ; gardée avec les
 *     options (makeData / applyData), une valeur inconnue → le défaut
 *   ② le dessin : Haute dessine chaque image ; Moyenne jamais trois de suite ;
 *     Basse jamais deux de suite — et la logique ne ralentit pas (autant de
 *     mises à jour qu'en Haute)
 *   ③ Auto : il mesure, puis choisit
 *   ④ contre-épreuve : éteint (le vrai plugins.js), pas d'option, chaque image
 *   le vrai projet : intact
 *
 *   node bancs/navigateur/la_qualite_graphique.js
 */
'use strict';
var fs = require('fs'), crypto = require('crypto');
var Copie = require('./_copie_du_projet.js');
var T = Copie.compteur(), verifier = T.verifier, titre = T.titre;
var copie = Copie({ nom: 'banc_qualite', ouvrir: ['js', 'studio'], copier: ['js/plugins.js'], sauf: ['studio/historique.json', 'studio/comptes.json', 'studio/sessions.json'] });
var F = copie.F;
function hache(f) { return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); }
var pj = fs.readFileSync(F('js', 'plugins.js'), 'utf8');
fs.writeFileSync(F('js', 'plugins.js'), pj.replace('{"name":"QualiteGraphique","status":false', '{"name":"QualiteGraphique","status":true'));

(async function () {
    var srv = null, navigateur = null, vrai = hache(copie.vrai('js', 'plugins.js'));
    try {
        srv = await copie.serveur();
        var { chromium } = require('playwright');
        navigateur = await chromium.launch();
        async function jeu(original) {
            var p = await (await navigateur.newContext({ viewport: { width: 816, height: 624 } })).newPage();
            if (original) await p.route('**/js/plugins.js', function (r) { r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(copie.vrai('js', 'plugins.js'), 'utf8') }); });
            await p.goto('http://localhost:' + srv.port + '/jeu/index.html', { waitUntil: 'domcontentloaded', timeout: 120000 });
            await p.waitForFunction(function () { var s = SceneManager._scene; return s && s._commandWindow && s._commandWindow.active; }, null, { timeout: 180000 });
            await p.evaluate(function () { DataManager.setupNewGame(); $gamePlayer.reserveTransfer(29, 20, 13, 2, 0); SceneManager.goto(Scene_Map); });
            await p.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && !SceneManager.isSceneChanging(); }, null, { timeout: 60000 });
            return p;
        }
        var page = await jeu(false);

        titre('① les Options');
        var o = await page.evaluate(function () {
            var w = new Window_Options(), i = w._list.findIndex(function (c) { return c.symbol === 'affichageQualite'; });
            var vus = [w.statusText(i)];
            for (var k = 0; k < 4; k++) { w.select(i); w.processOk(); vus.push(w.statusText(i)); }
            ConfigManager.affichageQualite = 'basse';
            var d = ConfigManager.makeData(); ConfigManager.applyData({ affichageQualite: 'n_importe' });
            var defaut = ConfigManager.affichageQualite; ConfigManager.applyData(d);
            return { i: i, nom: w._list[i] && w._list[i].name, groupe: window.LesMenus && LesMenus.groupeDe ? LesMenus.groupeDe(w._list[i]) : '?', vus: vus, garde: d.affichageQualite, defaut: defaut, apres: ConfigManager.affichageQualite };
        });
        verifier(o.i >= 0 && o.nom === 'Qualité graphique' && o.groupe === 'affichage', 'la ligne « Qualité graphique » est dans les Options, rangée dans « Affichage »');
        verifier(/^Auto/.test(o.vus[0]) && o.vus.slice(1).map(function (v) { return v.replace(/ \(.*/, ''); }).join(',') === 'Haute,Moyenne,Basse,Auto', 'OK la fait tourner : ' + o.vus.join(' → '));
        verifier(o.garde === 'basse' && o.defaut === 'auto' && o.apres === 'basse', 'gardée avec les options (« basse ») ; une valeur inconnue → « auto »');

        titre('② le dessin');
        async function compter(niveau) {
            return page.evaluate(function (niveau) {
                return new Promise(function (ok) {
                    QualiteGraphique.regler(niveau);
                    var r = Graphics._renderer.render; Graphics._renderer.render = function () {};   // un dessin instantané : MV ne saute rien de lui-même
                    Graphics._skipCount = 0;
                    var suite = [], f0 = Graphics.frameCount, t0 = performance.now(), maj0 = $gameSystem.playtime ? Graphics.frameCount : 0;
                    var _r = Graphics.render;
                    Graphics.render = function (s) { _r.call(this, s); suite.push(this._rendered ? 1 : 0); };
                    setTimeout(function () {
                        Graphics.render = _r; Graphics._renderer.render = r;
                        var s = suite.join(''); ok({ n: suite.length, dessinees: suite.filter(Boolean).length, s: s, frames: Graphics.frameCount - f0 });
                    }, 5000);
                });
            }, niveau);
        }
        var haute = await compter('haute'), moyenne = await compter('moyenne'), basse = await compter('basse');
        verifier(haute.n >= 8 && haute.dessinees === haute.n, 'Haute : chaque image dessinée (' + haute.dessinees + ' sur ' + haute.n + ')');
        verifier(moyenne.s.indexOf('111') < 0 && moyenne.dessinees < moyenne.n && moyenne.dessinees >= moyenne.n * 0.6, 'Moyenne : jamais trois de suite (' + moyenne.dessinees + ' sur ' + moyenne.n + ')');
        verifier(basse.s.indexOf('11') < 0 && basse.dessinees <= Math.ceil(basse.n / 2) + 1, 'Basse : jamais deux de suite (' + basse.dessinees + ' sur ' + basse.n + ')');
        verifier(basse.frames === basse.n && haute.frames === haute.n, 'la logique ne ralentit pas : chaque passage compte une image de jeu, dessinée ou non');

        titre('③ Auto');
        await page.evaluate(function () { QualiteGraphique.regler('auto'); QualiteGraphique.auto = null; QualiteGraphique.mesure = null; });
        await page.waitForFunction(function () { return !!QualiteGraphique.auto; }, null, { timeout: 30000 });
        var a = await page.evaluate(function () { return { auto: QualiteGraphique.auto, ips: QualiteGraphique.mesureIps, effectif: QualiteGraphique.effectif() }; });
        var attendu = a.ips < 28 ? 'basse' : a.ips < 45 ? 'moyenne' : 'haute';
        verifier(a.auto === attendu && a.effectif === attendu, 'Auto : ' + a.ips + ' images / s mesurées sur la carte → « ' + a.auto + ' »');

        titre('④ contre-épreuve : éteint');
        await page.close();
        var p2 = await jeu(true);
        var eteint = await p2.evaluate(function () { var w = new Window_Options(); return { q: typeof window.QualiteGraphique, option: w._list.some(function (c) { return c.symbol === 'affichageQualite'; }) }; });
        verifier(eteint.q === 'undefined' && !eteint.option, 'le vrai plugins.js (éteint) : pas de QualiteGraphique, pas d\'option');
    } catch (e) {
        verifier(false, 'le banc a planté', e.stack);
    } finally {
        if (navigateur) await navigateur.close();
        if (srv) srv.fermer();
        verifier(hache(copie.vrai('js', 'plugins.js')) === vrai, 'le vrai projet : plugins.js intact');
        copie.nettoyer();
        T.fin();
    }
})();
