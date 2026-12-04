/*
 * BANC NAVIGATEUR — LE LIVRE PLEIN SE VOIT ET S'ENTEND (LaBibliothequeDAel v2.1, 2026-12-04)
 * ---------------------------------------------------------------------------
 * JOKO, sur A1 : « Dans le menu » et « Sobre ». Avant, la ligne « 📖 ■■□ »
 * s'effaçait dès que la liste des capacités s'ouvrait : au moment de choisir
 * l'ultime, rien ne disait que le livre était plein, et rien ne s'entendait.
 *
 *   ① livre pas plein : la commande « Ultimes », les ultimes, l'aide — comme avant ;
 *   ② livre plein : « 📖 Ultimes · lue » en or ; « 📖 » devant chaque ultime, les
 *      fiches gardent leur nom ; la ligne de l'aide qui dit la lecture s'allume ; une
 *      Parole d'une autre branche n'est pas touchée ;
 *   ③ la liste ouverte : la ligne du livre monte au-dessus, visible ; contre-épreuve :
 *      à sa place d'avant, la liste la couvrait ; la liste fermée, elle revient ;
 *   ④ les sons : une page Book1, la dernière Bell3 ; une Parole longue n'écrit rien
 *      et ne sonne pas ;
 *   ⑤ la Parole lue : Saint3 et « Lumière Un 2 » (97) sur Aël, le livre se vide ;
 *      contre-épreuve : la même ultime, livre pas plein, ni son ni lumière ;
 *   ⑥ aucune erreur dans la page.
 *
 *   Lance son propre petit serveur (ETT_URL pour en prendre un autre).
 *   node bancs/navigateur/le_livre_se_voit.js
 */
var { chromium } = require('playwright');
var http = require('http'), fs = require('fs'), path = require('path');
var RACINE = path.resolve(__dirname, '..', '..');
var TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.ttf': 'font/ttf', '.woff': 'font/woff', '.css': 'text/css' };
var serveur = http.createServer(function (req, res) {
    var f = path.join(RACINE, decodeURIComponent(req.url.split('?')[0]));
    if (f.indexOf(RACINE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
});

(async function () {
    var BASE = process.env.ETT_URL;
    if (!BASE) { await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); }); BASE = 'http://127.0.0.1:' + serveur.address().port; }
    var nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
    var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
    var err = [];
    page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
    var ok = 0, ko = 0;
    var v = function (t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } };
    setTimeout(function () { console.log('   ✗ le banc dépasse 8 minutes : arrêté'); process.exit(2); }, 480000).unref();

    try {
        await page.goto(BASE + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });
        await page.evaluate(function () { DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6]; SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () {
            var a = $gameActors.actor(4);
            [103, 819, 457].forEach(function (id) { a.learnSkill(id); });
            $gameParty.members().forEach(function (x) { x.addParam(0, 9999999); x.addParam(1, 9999); x.recoverAll(); });
            BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle);
        });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });
        console.log('LE LIVRE PLEIN SE VOIT ET S\'ENTEND');

        // ① ② le menu
        var r = await page.evaluate(function () {
            var S = SceneManager._scene, ael = $gameActors.actor(4), o = {};
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            function espion(w, f) {
                var vus = [], dt = w.drawText, dx = w.drawTextEx;
                w.drawText = function (t) { vus.push({ t: String(t), c: this.contents.textColor }); return dt.apply(this, arguments); };
                w.drawTextEx = function (t) { vus.push({ t: String(t), c: this.contents.textColor }); return dx.apply(this, arguments); };
                try { f(); } finally { w.drawText = dt; w.drawTextEx = dx; }
                return vus;
            }
            function menu() {
                var cw = S._actorCommandWindow;
                cw.setup(ael);
                var i = cw._list.map(function (x) { return x.symbol === 'skill' && x.ext === 3; }).indexOf(true), c = cw._list[i];
                // une fenêtre à défilement ne dessine que ses lignes visibles : on dessine celle-là
                var vus = i >= 0 ? espion(cw, function () { cw.drawItem(i); }) : [];
                return { nom: c ? c.name : null, dessin: vus.filter(function (x) { return /Ultimes/.test(x.t); })[0] || null };
            }
            function liste(type) {
                var sw = S._skillWindow;
                sw.setActor(ael); sw.setStypeId(type);
                var vus = espion(sw, function () { sw.refresh(); });
                var data = (sw._data || []).filter(function (x) { return x; });
            vus = vus.concat(espion(sw, function () { for (var k = 0; k < data.length; k++) { sw.drawItem(k); } }));
                var i = data.map(function (x) { return x.id; }).indexOf(457);
                if (i >= 0) { sw.select(i); sw.updateHelp(); }
                return { noms: data.map(function (x) { return x.name; }), dessins: vus.map(function (x) { return x; }), aide: S._helpWindow._text || '' };
            }
            ael._livreAel = 0;
            o.vide = { menu: menu(), liste: liste(3) };
            ael._livreAel = 3;
            o.plein = { menu: menu(), liste: liste(3), voies: liste(902), pleinAuMenu: BibliothequeAel.lueAuMenu() };
            o.nomFiche = $dataSkills[457].name;
            S._skillWindow.deselect();
            return o;
        });
        console.log('\n① Livre pas plein : comme avant');
        v('la commande dit « Ultimes », dans sa couleur', r.vide.menu.dessin && r.vide.menu.dessin.t === 'Ultimes' && r.vide.menu.dessin.c !== '#ffd54a', JSON.stringify(r.vide.menu.dessin));
        v('aucun « 📖 » dans la liste des ultimes ; l\'aide, telle que la fiche l\'écrit', !r.vide.liste.dessins.some(function (x) { return /📖/.test(x.t); }) && !/📖 Livre plein/.test(r.vide.liste.aide) && /Lue dans son livre/.test(r.vide.liste.aide), r.vide.liste.aide.replace(/\n/g, ' / '));
        console.log('\n② Livre plein : le menu le dit');
        v('la commande « 📖 Ultimes · lue », en or', r.plein.menu.dessin && r.plein.menu.dessin.t === '📖 Ultimes · lue' && r.plein.menu.dessin.c === '#ffd54a', JSON.stringify(r.plein.menu.dessin));
        var pleins = r.plein.liste.dessins.filter(function (x) { return /^📖 /.test(x.t); });
        v('« 📖 » devant chaque ultime (son nom garde la couleur de son élément)', r.plein.liste.noms.length > 0 && r.plein.liste.noms.every(function (n) { return pleins.some(function (x) { return x.t === '📖 ' + n; }); }), pleins.length + ' lignes : ' + pleins.slice(0, 3).map(function (x) { return x.t; }).join(' | '));
        v('… le temps du dessin : les fiches gardent leur nom', r.plein.liste.noms.every(function (n) { return !/📖/.test(n); }) && r.plein.menu.nom === 'Ultimes' && r.nomFiche === 'Éclat de Conviction', r.nomFiche);
        v('l\'aide allume sa ligne : « 📖 Livre plein — lue : part tout de suite, sans son prix. »', /\\C\[14\]📖 Livre plein — lue : part tout de suite, sans son prix\./.test(r.plein.liste.aide) && /ULTIME d'Aël/.test(r.plein.liste.aide) && !/Lue dans son livre/.test(r.plein.liste.aide), r.plein.liste.aide.replace(/\n/g, ' / '));
        v('contre-épreuve : ses Paroles (une autre branche) ne sont pas marquées', r.plein.voies.noms.length > 0 && !r.plein.voies.dessins.some(function (x) { return /📖/.test(x.t); }), r.plein.voies.noms.length + ' Paroles');

        // ③ la ligne du livre, la liste ouverte
        var base = await page.evaluate(function () {
            var S = SceneManager._scene, sw = S._skillWindow, l = S._fenetreLecture;
            sw.setActor($gameActors.actor(4)); sw.setStypeId(3); sw.refresh(); sw.deactivate();
            sw.show(); sw.open();
            return { yBase: l._yBase !== undefined ? l._yBase : l.y, pad: l.padding };
        });
        await page.waitForFunction(function () { var S = SceneManager._scene, sw = S._skillWindow, l = S._fenetreLecture; return sw.openness >= 255 && l.y + l.height <= sw.y + 12; }, null, { timeout: 30000 });
        var ouverte = await page.evaluate(function () { var S = SceneManager._scene, sw = S._skillWindow, l = S._fenetreLecture; return { y: l.y, h: l.height, visible: l.visible, liste: sw.y, texte: l.texte() }; });
        await page.evaluate(function () { var sw = SceneManager._scene._skillWindow; sw.close(); sw.hide(); });
        await page.waitForFunction(function () { var S = SceneManager._scene, l = S._fenetreLecture; return l.y === l._yBase && l.visible; }, null, { timeout: 30000 });
        var fermee = await page.evaluate(function () { var l = SceneManager._scene._fenetreLecture; return { y: l.y, visible: l.visible }; });
        console.log('\n③ La ligne du livre, la liste ouverte');
        v('la liste ouverte : « 📖 ■■■ » au-dessus d\'elle, visible', ouverte.visible && ouverte.y + ouverte.h <= ouverte.liste + 12 && /📖 ■■■/.test(ouverte.texte), JSON.stringify(ouverte));
        v('contre-épreuve : à sa place d\'avant, la liste la couvrait (FamillesDeCapacites l\'effaçait)', base.yBase + base.pad + 36 > ouverte.liste, 'sa place ' + base.yBase + ', la liste ' + ouverte.liste);
        v('la liste fermée, elle revient à sa place', fermee.visible && fermee.y === base.yBase, JSON.stringify(fermee));

        // ④ ⑤ les sons et la lumière
        var s = await page.evaluate(function () {
            var S = SceneManager._scene, vraieMaj = S.update, ael = $gameActors.actor(4), e = $gameTroop.members()[0], o = {};
            S.update = function () { };
            var sons = [], vraiSon = AudioManager.playSe;
            AudioManager.playSe = function (se) { sons.push(se && se.name); return vraiSon.apply(this, arguments); };
            function nos() { return sons.filter(function (n) { return ['Book1', 'Bell3', 'Saint3'].indexOf(n) >= 0; }); }
            try {
                ael._livreAel = 0;
                [103, 103, 103].forEach(function () { ael.setMp(ael.mmp); ael.useItem($dataSkills[103]); });
                o.pages = { sons: nos(), livre: BibliothequeAel.pages() };
                sons = []; ael._livreAel = 0; ael.setMp(ael.mmp); ael.useItem($dataSkills[819]);
                o.longue = { sons: nos(), livre: BibliothequeAel.pages() };

                function lire(plein) {
                    sons = []; ael._animations = []; ael._livreAel = plein ? 3 : 0;
                    ael.setMp(ael.mmp); ael.setHp(ael.mhp); ael._incantation = null; ael._incantationRompue = false; ael._paroleLue = 0;
                    if (ael.clearSkillCooldowns) { ael.clearSkillCooldowns(); }
                    var act = new Game_Action(ael); act.setSkill(457); act.setTarget(e.index());
                    ael._actions = [act];
                    BattleManager._subject = ael; BattleManager._phase = 'turn';
                    var peut = ael.canUse($dataSkills[457]);
                    BattleManager.startAction();
                    var r = { peut: peut, sons: nos(), lumiere: (ael._animations || []).some(function (a) { return a.animationId === 97; }), lue: ael._paroleLue === 457, livre: BibliothequeAel.pages() };
                    BattleManager.endAction(); BattleManager._subject = null;
                    return r;
                }
                o.lue = lire(true);
                o.pasPlein = lire(false);
            } finally { AudioManager.playSe = vraiSon; S.update = vraieMaj; }
            return o;
        });
        console.log('\n④ Les pages s\'entendent');
        v('trois petites Paroles : Book1, Book1, puis Bell3 — le livre est plein', s.pages.sons.join(',') === 'Book1,Book1,Bell3' && s.pages.livre === 3, JSON.stringify(s.pages));
        v('contre-épreuve : une Parole longue (32 PM) n\'écrit rien et ne sonne pas', s.longue.sons.length === 0 && s.longue.livre === 0, JSON.stringify(s.longue));
        console.log('\n⑤ La Parole lue');
        v('livre plein, Éclat de Conviction est lue : Saint3 et la lumière sur Aël, le livre se vide', s.lue.peut && s.lue.lue && s.lue.sons.indexOf('Saint3') >= 0 && s.lue.lumiere && s.lue.livre === 0, JSON.stringify(s.lue));
        v('contre-épreuve : livre pas plein, ni Saint3 ni lumière', s.pasPlein.peut && !s.pasPlein.lue && s.pasPlein.sons.indexOf('Saint3') < 0 && !s.pasPlein.lumiere, JSON.stringify(s.pasPlein));
        console.log('\n⑥ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        await nav.close();
        serveur.close();
        console.log('\n' + (ko ? '❌ ' + ko + ' échec(s) — ' : '✅ ') + ok + ' contrôle(s) réussi(s)');
        process.exit(ko ? 1 : 0);
    }
})();
