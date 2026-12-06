/*
 * BANC NAVIGATEUR — CE QUE VESPER FAIT SE VOIT (LesStylesDeVesper v1.4, 2026-12-05)
 * ---------------------------------------------------------------------------
 * JOKO : « quand j'ai joué assez longtemps, je n'arrive pas à remarquer les
 * changements », puis « La ligne du Style », « Dans sa liste », et « dans le
 * style sang on récupère à chaque attaque ».
 *
 *   ① la ligne du Style : en Lame l'arme et sa Voie (l'épée → Miroir, la dague →
 *      Éclair), en Sang ce qu'il rend, en Garde ce qu'elle boit (et l'armure
 *      brisée) ; la posture et son flux (●○○) ; la Colère toujours là ;
 *   ② elle tient sur sa ligne : rien ne dépasse, la phrase de LaParole reste à
 *      droite et dans l'écran ;
 *   ③ ce que la liste prédit arrive : dans les trois Styles, des suites de
 *      techniques de son kit — avant chacune, la prévision (le signe, le
 *      multiplicateur, le flux d'après), puis le vrai départ (LeMouvement) ;
 *      contre-épreuve : une prévision qui oublierait « le sang se manie » se
 *      trompe en Sang, et le banc l'attrape ;
 *   ④ sur sa ligne (« +1 flux », « ✦ geste juste », « ✗ casse le flux ») et dans l'aide ; contre-épreuves :
 *      Korrah n'en a pas, hors combat non plus ;
 *   ⑤ le Sang rend, et ça se voit : une Attaque en Sang la soigne d'environ 20 %
 *      des dégâts, « 🩸 +n PV » au-dessus d'elle (n = les PV rendus) ;
 *      contre-épreuves : en Garde rien ne revient ni ne s'annonce, pleine de vie
 *      non plus ;
 *   ⑥ aucune erreur dans la page.
 *
 *   node bancs/navigateur/la_ligne_du_style.js        (lance son propre serveur)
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

(async function () {
    var ok = 0, ko = 0, nav = null, err = [];
    var v = function (t, c, d) { if (c) { ok++; console.log('   ✓ ' + t + (d ? '  —  ' + d : '')); } else { ko++; console.log('   ✗ ' + t + (d ? '  —  ' + d : '')); } };
    setTimeout(function () { console.log('   ✗ le banc dépasse 6 minutes : arrêté'); process.exit(2); }, 360000).unref();
    console.log('CE QUE VESPER FAIT SE VOIT');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        // hors combat d'abord (contre-épreuve du ④)
        var hors = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6];
            return StylesVesper.prevision(1138);
        });

        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { $gameParty.members().forEach(function (a) { a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });

        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, ves = $gameActors.actor(1), kor = $gameActors.actor(2), M = LeMouvement, SV = StylesVesper;
            sc.update = function () { };
            BattleManager._phase = 'turn';
            var o = {}, e = $gameTroop.members()[0], w = sc._fenetreColere;
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            ves.addParam(0, 999999); ves.recoverAll();
            Math.random = function () { return 0.5; };
            function action(id) { var a = new Game_Action(ves); if (id === 1) { a.setAttack(); } else { a.setSkill(id); } a.setTarget(e.index()); return a; }
            function remettre() { ves._mvtVoie = ''; ves._mvtFlux = 0; ves._mvtDernier = 0; ves._mvtPense = false; ves._riposte = false; ves._reprise = 0; ves._touche = false; ves._lache = false; ves._ctAnnonces = []; }
            function jouer(a) {
                ves._actions = [a]; ves.setMp(ves.mmp); ves.setTp(100);
                BattleManager._subject = ves; BattleManager.startAction();
                e.clearResult(); a.apply(e);
                BattleManager.endAction(); BattleManager._subject = null;
                return a;
            }
            function ligne() { w.update(); return w.texte(ves); }
            function armer(wtype) {
                var arme = $dataWeapons.filter(function (x) { return x && x.wtypeId === wtype; })[0];
                ves._equips[0].setObject(arme); ves.refresh();
                return arme ? arme.name : '?';
            }

            // ① la ligne du Style
            PacteDeSang.changerStyle('lame'); remettre();
            o.epee = armer(2); o.lameEpee = ligne();
            o.dague = armer(1); o.lameDague = ligne();
            armer(2);
            PacteDeSang.changerStyle('saignee'); remettre();
            o.sang = ligne();
            jouer(action(1138)); o.sangPosture = ligne();
            jouer(action(1140)); o.sangFlux = ligne();
            PacteDeSang.changerStyle('garde'); remettre();
            ves._gardeTours = 0; o.garde = ligne();
            ves._gardeTours = 2; o.garde2 = ligne();
            ves.addState(SV.etats.brisee); o.brisee = ligne(); ves.removeState(SV.etats.brisee);
            ves._gardeTours = 0;

            // F1 (une seule ligne) : le Pacte et le Masque sont dans sa ligne, la ligne du Pacte se tait
            var fpa = sc._fenetrePacte, PV = PluginManager.parameters('Vesper');
            function ecritPacte() { var n = 0, d = fpa.drawText; fpa.drawText = function () { n++; return d.apply(this, arguments); }; fpa.refresh(); fpa.drawText = d; return n; }
            PacteDeSang.changerStyle('saignee'); remettre(); PacteDeSang.poser(0.1); o.pacte10 = ligne();
            PacteDeSang.poser(0.4); o.pacte40 = ligne(); o.pacteEcrit = ecritPacte();
            PV.uneLigne = 'false'; o.deuxLignes = ligne(); o.pacteEcritAvant = ecritPacte(); PV.uneLigne = 'true';
            PacteDeSang.changerStyle('lame'); remettre(); o.pacteLame = ligne();

            // ② elle tient sur sa ligne
            var largeurs = [];
            ['lame', 'saignee', 'garde'].forEach(function (s) {
                PacteDeSang.changerStyle(s); remettre(); ves._colere = 70; PacteDeSang.poser(0.4);   // le Pacte et le MASQUE dedans
                if (s === 'garde') { ves._adapt = { 1: 0.3, 2: 0.15 }; ves._sangEncaisse = 1234; }
                w.refresh();
                var b = w.contents, fs = b.fontSize, t = w.texte(ves);
                largeurs.push({ s: s, texte: t, police: fs, mesure: Math.ceil(w.textWidth(t)), place: w.contentsWidth() - 8 });
            });
            o.adaptCourte = w.texte(ves);
            PacteDeSang.poser(0); o.adaptEntiere = w.texte(ves);
            ves._colere = 0; ves._adapt = {}; ves._sangEncaisse = 0;
            o.largeurs = largeurs;
            var fp = sc._fenetrePhrase;
            o.phrase = { x: fp.x, droite: fp.x + fp.width, colereDroite: w.x + w.width, ecran: Graphics.boxWidth };

            // ③ ce que la liste prédit arrive
            function suite(style, ids, sansManie) {
                PacteDeSang.changerStyle(style); remettre();
                return ids.map(function (id) {
                    var vraie = SV.seManie;
                    if (sansManie) { SV.seManie = function () { return false; }; }
                    var p; try { p = SV.prevision(id); } finally { SV.seManie = vraie; }
                    var fluxAvant = M.flux(ves);
                    var a = jouer(action(id));
                    // la part du flux (LeMouvement._fluxMult) : les verbes (<Entre>, <Immobile>…) s'ajoutent après, et la liste ne les promet pas
                    var reel = { mult: +(a._fluxMult || 1).toFixed(2), flux: M.flux(ves) };
                    var attendu = p ? { mult: +p.mult.toFixed(2), flux: p.apres } : { mult: 1, flux: fluxAvant };   // pas de signe : rien ne bouge
                    return { id: id, prevu: p ? { signe: p.signe, mult: attendu.mult, flux: p.apres, genre: p.genre } : null, reel: reel,
                             juste: attendu.mult === reel.mult && attendu.flux === reel.flux };
                });
            }
            var kit = function (style) { PacteDeSang.changerStyle(style); return SV.kit().filter(function (id) { var s = $dataSkills[id]; return s && s.damage && s.damage.type === 1 && SV.prevision(id) !== null; }); };
            var tirages = [];
            ['saignee', 'lame', 'garde'].forEach(function (style) {
                var k = kit(style);
                if (!k.length) { return; }
                var ids = [], graine = 7;
                for (var i = 0; i < 14; i++) { graine = (graine * 1103515245 + 12345) % 2147483648; ids.push(k[graine % k.length]); }
                ids.splice(3, 0, ids[2]);                            // une répétée, exprès
                tirages.push({ style: style, kit: k.length, pas: suite(style, ids) });
            });
            o.tirages = tirages;
            o.sangConnu = suite('saignee', [1138, 1140, 1139, 1141, 1141]);
            o.sansManie = suite('saignee', [1138, 1140, 1139], true);

            // ④ le signe sur l'icône, l'aide
            PacteDeSang.changerStyle('saignee'); remettre();
            jouer(action(1138)); jouer(action(1139)); jouer(action(1140));   // flux 2, la dernière : Deux Cercles
            var sw = sc._skillWindow, ecrit = [];
            Familles._sansGroupes = true;                    // une ligne par technique, le temps de lire leurs signes
            // refresh() refait le bitmap : on écoute au niveau de Bitmap
            var vraiDT = Bitmap.prototype.drawText;
            Bitmap.prototype.drawText = function (t) { if (this === sw.contents) { ecrit.push(String(t)); } return vraiDT.apply(this, arguments); };
            [1138, 1139, 1140, 1141].forEach(function (id) { ves.learnSkill(id); });
            sw.setActor(ves); sw.setStypeId($dataSkills[1139].stypeId);
            sw.refresh();
            // une AUTRE technique de la Voie du Sang (Lame Liquide et ses semblables sont repliées « ×n » sous l'une d'elles)
            var i1139 = sw._data.map(function (s, i) { var p = s.id !== 1138 && s.id !== 1140 && SV.prevision(s.id); return p && p.genre === 'geste' && p.voie === 'sang' ? i : -1; }).filter(function (i) { return i >= 0; })[0];
            if (i1139 === undefined) { i1139 = -1; }
            var i1140 = sw._data.indexOf($dataSkills[1140]);
            ecrit.length = 0; if (i1139 >= 0) { sw.drawItem(i1139); } o.signe1139 = ecrit.slice();
            ecrit.length = 0; if (i1140 >= 0) { sw.drawItem(i1140); } o.signe1140 = ecrit.slice();
            if (i1139 >= 0) { sw.select(i1139); sw.setHelpWindow(sc._helpWindow); sw.updateHelp(); o.aide1139 = String(sc._helpWindow._text || ''); }
            o.listeVesper = { stype: sw._stypeId, ligne: i1139 >= 0 ? sw._data[i1139].name : '-', i1140: i1140 };
            // groupées (comme en jeu) : la technique qu'on voit porte son propre signe
            Familles._sansGroupes = false; sw.refresh();
            o.groupes = sw._data.map(function (s, i) {
                ecrit.length = 0; sw.drawItem(i);
                var p = SV.prevision(s.id), signes = ecrit.filter(function (t) { return /^(\+1|✦|✗|◆|⚑|↻) /.test(t); });
                return { id: s.id, attendu: p ? p.etiquette : '', vu: signes.join('') };
            });
            Bitmap.prototype.drawText = vraiDT;
            // Korrah : rien
            var ecritK = [];
            sw.setActor(kor); sw.setStypeId(kor.skills()[0].stypeId); sw.refresh();
            Bitmap.prototype.drawText = function (t) { if (this === sw.contents) { ecritK.push(String(t)); } return vraiDT.apply(this, arguments); };
            for (var j = 0; j < sw._data.length; j++) { sw.drawItem(j); }
            Bitmap.prototype.drawText = vraiDT;
            o.korrah = ecritK.filter(function (t) { return /^(\+1|✦|✗|◆|⚑|↻) /.test(t); }).length;

            // ⑤ le Sang rend, et ça se voit
            function frapper(style, pv) {
                PacteDeSang.changerStyle(style); remettre();
                ves.setHp(pv); ves._ctAnnonces = [];
                var avant = ves.hp, a = action(1);
                ves._actions = [a]; BattleManager._subject = ves; BattleManager.startAction();
                e.clearResult(); a.apply(e);
                var degats = e.result().hpDamage;
                BattleManager.endAction(); BattleManager._subject = null;
                return { avant: avant, apres: ves.hp, degats: degats, annonces: (ves._ctAnnonces || []).map(function (x) { return x.texte; }) };
            }
            o.rendSang = frapper('saignee', Math.floor(ves.mhp / 2));
            o.rendGarde = frapper('garde', Math.floor(ves.mhp / 2));
            o.rendPlein = frapper('saignee', ves.mhp);
            return o;
        });

        console.log('\n① La ligne du Style');
        v('en Lame à l\'épée : « ⚔ Lame · épée → Miroir »', /⚔ Lame · épée → Miroir/.test(r.lameEpee), r.lameEpee + '  (' + r.epee + ')');
        v('… à la dague, l\'Éclair', /⚔ Lame · dague → Éclair/.test(r.lameDague), r.lameDague + '  (' + r.dague + ')');
        v('en Sang, ce qu\'il rend', /🩸 Sang · rend 20 %/.test(r.sang), r.sang);
        v('sa posture et son flux : ◆ Sang ○○○, puis ●○○', /◆ Sang ○○○/.test(r.sangPosture) && /◆ Sang ●○○/.test(r.sangFlux), r.sangPosture + '  →  ' + r.sangFlux);
        v('en Garde, ce qu\'elle boit : 5 %, au 3ᵉ tour 20 %', /🛡 Garde · boit 5 %/.test(r.garde) && /boit 20 %/.test(r.garde2), r.garde + '  /  ' + r.garde2);
        v('l\'armure brisée se dit', /armure brisée/.test(r.brisee), r.brisee);
        v('la Colère est toujours là', [r.lameEpee, r.sang, r.garde].every(function (t) { return /💢 \d+/.test(t); }));
        v('une seule ligne : le Pacte dans la sienne, « 🩸 10 % », puis « 🩸 40 % · MASQUE »', /🩸 10 %( |$)/.test(r.pacte10) && !/MASQUE/.test(r.pacte10) && /🩸 40 % · MASQUE/.test(r.pacte40), r.pacte10 + '  /  ' + r.pacte40);
        v('…la ligne du Pacte se tait ; en Lame, pas de Pacte (« sans Masque » n\'était qu\'un doublon)', r.pacteEcrit === 0 && !/🩸 \d+ %/.test(r.pacteLame), r.pacteEcrit + ' / ' + r.pacteLame);
        v('contre-épreuve : « uneLigne » coupé, la ligne du Pacte reparle et la sienne ne le dit plus', r.pacteEcritAvant > 0 && !/🩸 \d+ %/.test(r.deuxLignes), r.pacteEcritAvant + ' / ' + r.deuxLignes);
        v('en Garde, Pacte à 0 : rien de lui, et les deux adaptations s\'écrivent entières', !/🩸 \d+ %/.test(r.adaptEntiere) && /⚙ Physique −30%, .+ −15%/.test(r.adaptEntiere), r.adaptEntiere);
        v('…avec le Pacte et le MASQUE, la ligne ne tient plus : le nom de la plus forte, « +1 »', /⚙ Physique \+1/.test(r.adaptCourte), r.adaptCourte);
        console.log('\n② Sur sa ligne');
        r.largeurs.forEach(function (l) { v('en ' + l.s + ', tout tient (' + l.mesure + ' / ' + l.place + ' px, police ' + l.police + ')', l.mesure <= l.place, l.texte); });
        v('la phrase de LaParole reste à sa droite, dans l\'écran', r.phrase.x >= r.phrase.colereDroite && r.phrase.droite <= r.phrase.ecran, JSON.stringify(r.phrase));
        console.log('\n③ Ce que la liste prédit arrive');
        r.tirages.forEach(function (t) {
            var faux = t.pas.filter(function (p) { return !p.juste; });
            var genres = {}; t.pas.forEach(function (p) { var g = p.prevu ? p.prevu.genre : '-'; genres[g] = (genres[g] || 0) + 1; });
            v('en ' + t.style + ' (' + t.kit + ' techniques) : ' + t.pas.length + ' départs, chacun comme prévu', !faux.length && t.pas.length >= 10,
                faux.length ? JSON.stringify(faux.slice(0, 2)) : JSON.stringify(genres));
        });
        var sc = r.sangConnu;
        v('en Sang : ◆, +1, +1, ✦, puis ✗ (la même) — et c\'est ce qui arrive', sc.map(function (p) { return p.prevu && p.prevu.signe; }).join(' ') === '◆ +1 +1 ✦ ✗' && sc.every(function (p) { return p.juste; }), JSON.stringify(sc.map(function (p) { return [p.prevu && p.prevu.signe, p.reel.mult, p.reel.flux]; })));
        v('contre-épreuve : une prévision qui oublie « le sang se manie » se trompe, le banc l\'attrape', r.sansManie.some(function (p) { return !p.juste; }), JSON.stringify(r.sansManie.map(function (p) { return [p.prevu && p.prevu.genre, p.reel.flux]; })));
        console.log('\n④ Dans sa liste');
        v('une autre technique de sang : « ✦ geste juste » sur sa ligne (flux 2 → le geste juste)', r.signe1139.indexOf('✦ geste juste') >= 0, JSON.stringify(r.listeVesper) + ' ' + r.signe1139.filter(function (t) { return /^(\+1|✦|✗|◆) /.test(t); }).join(','));
        v('Deux Cercles, qu\'elle vient de faire : « ✗ casse le flux »', r.signe1140.indexOf('✗ casse le flux') >= 0, r.signe1140.filter(function (t) { return /^(\+1|✦|✗|◆) /.test(t); }).join(','));
        v('l\'aide le dit en clair', /GESTE JUSTE ×1,5/.test(r.aide1139 || ''), (r.aide1139 || '').replace(/\\C\[\d+\]/g, '').replace(/\n/g, ' ⏎ '));
        var gf = r.groupes.filter(function (g) { return g.attendu !== g.vu; });
        v('les lignes groupées (◂ ▸) : la technique qu\'on voit porte son signe', r.groupes.length > 0 && !gf.length && r.groupes.some(function (g) { return g.vu; }), gf.length ? JSON.stringify(gf.slice(0, 3)) : r.groupes.map(function (g) { return g.vu || '·'; }).join(' '));
        v('contre-épreuve : Korrah n\'a aucun signe de Vesper', r.korrah === 0, r.korrah + ' signe(s)');
        v('contre-épreuve : hors combat, rien', hors === null, JSON.stringify(hors));
        console.log('\n⑤ Le Sang rend, et ça se voit');
        var s = r.rendSang, rendu = s.apres - s.avant;
        v('une Attaque en Sang la soigne : au moins 20 % des dégâts (le Style ; la Voie du Sang boit en plus)', s.degats > 0 && rendu >= Math.floor(s.degats * 0.2), 'dégâts ' + s.degats + ', +' + rendu + ' PV');
        v('« 🩸 +' + rendu + ' PV » au-dessus d\'elle', s.annonces.indexOf('🩸 +' + rendu + ' PV') >= 0, s.annonces.join(' | '));
        v('contre-épreuve : en Garde, rien ne revient ni ne s\'annonce', r.rendGarde.apres <= r.rendGarde.avant && !r.rendGarde.annonces.some(function (t) { return /🩸 \+/.test(t); }), r.rendGarde.annonces.join(' | '));
        v('contre-épreuve : pleine de vie, rien à dire', !r.rendPlein.annonces.some(function (t) { return /🩸 \+/.test(t); }), r.rendPlein.annonces.join(' | '));
        console.log('\n⑥ La page');
        v('aucune erreur dans la page', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ le banc a planté : ' + (e && e.stack || e));
    } finally {
        if (nav) { await nav.close(); }
        serveur.close();
        console.log('\n' + (ko ? '❌ ' + ko + ' échec(s) — ' : '✅ ') + ok + ' contrôle(s) réussi(s)');
        process.exit(ko ? 1 : 0);
    }
})();
