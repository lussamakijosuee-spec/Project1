/*
 * BANC NAVIGATEUR — CE QUE KORRAH FAIT SE VOIT (LeFroidConfie v1.3, 2026-12-06)
 * ---------------------------------------------------------------------------
 * JOKO : « le truc que t'as fait pour Vesper, fais-le pour Cora », puis, sur
 * les pistes : « K1 La ligne de Korrah, K2 Les signes dans sa liste, K3 + K4
 * L'engourdi et le froid annoncés ». Rien ne change au combat : on montre.
 *
 *   ① sa ligne : le froid de seiryu (« suit » dès une action chargée, « Le Froid
 *      Rendu prêt » quand la jauge suffit), sa tête (💭 tête en l'air / 🎯
 *      Concentrée), sa posture et son flux ; dans l'écran, au-dessus de celle
 *      de Vesper, sur une ligne ; effacée sous la liste ; contre-épreuve : sans
 *      Korrah au combat, rien ;
 *   ② ce que la liste dit arrive : « ❄ +n » est le froid vraiment confié (au
 *      plafond aussi), « ✦ seiryu suit » quand il suit vraiment (et rien quand
 *      il ne suit pas), « ❄ ×1,5 » est le vrai bonus sur l'engourdi, « 💭 15 % »
 *      rate vraiment au hasard bas, « 🎯 sûr » ne rate pas, « Rends-le ×2,2 »
 *      est le vrai multiplicateur, « ❄ prêt » / « ❄ 60/100 » suivent ce que le
 *      Froid Rendu permet ; contre-épreuves : seiryu absent, pas d'engourdi,
 *      une technique de zone, Vesper, hors combat — rien ;
 *   ③ dans la vraie liste et dans l'aide (sans caractère coupé en deux) ;
 *   ④ au choix de la cible : « ❄ Engourdi · ×1,5 », ou qui l'est ; rien pour Vesper ;
 *   ⑤ la jauge qui suffit au Froid Rendu se dit une fois (pas deux), de
 *      nouveau après être retombée, et un nouveau combat repart de zéro ;
 *   ⑥ aucune erreur dans la page.
 *
 *   node bancs/navigateur/la_ligne_de_korrah.js        (lance son propre serveur)
 * Depuis Korrah.js v1.4 (2026-12-07, « Sa tête »), sa ligne dit aussi sa jauge
 * (« 🎯 5 · Distraite ») : ce banc vérifie la ligne de la v1.3 (KorrahTete._eteint) ;
 * la jauge a son banc (la_tete_de_korrah ⑦).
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
    console.log('CE QUE KORRAH FAIT SE VOIT');
    try {
        await new Promise(function (r) { serveur.listen(0, '127.0.0.1', r); });
        nav = await chromium.launch({ args: ['--no-sandbox', '--mute-audio'] });
        var page = await nav.newPage({ viewport: { width: 816, height: 624 } });
        page.on('pageerror', function (e) { err.push(e.message.split('\n')[0]); });
        await page.goto('http://127.0.0.1:' + serveur.address().port + '/index.html', { waitUntil: 'load' });
        await page.waitForFunction(function () { var s = SceneManager._scene; return s && s.constructor.name === 'Scene_Title' && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 180000 });

        // hors combat (contre-épreuve du ②)
        var hors = await page.evaluate(function () {
            DataManager.setupNewGame(); $gameParty._actors = [1, 2, 3, 4, 6];
            return FroidConfie.signes($gameActors.actor(2), $dataSkills[1108]).length;
        });

        await page.evaluate(function () { SceneManager.goto(Scene_Map); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Map && SceneManager.isCurrentSceneStarted(); }, null, { timeout: 120000 });
        await page.evaluate(function () { if (window.KorrahTete) { KorrahTete._eteint = true; }   // la ligne de la v1.3 : sa jauge (v1.4) a son banc, la_tete_de_korrah
            $gameParty.members().forEach(function (a) { a.recoverAll(); }); BattleManager.setup(1, true, true); SceneManager.push(Scene_Battle); });
        await page.waitForFunction(function () { return SceneManager._scene instanceof Scene_Battle && SceneManager.isCurrentSceneStarted() && BattleManager._phase === 'input'; }, null, { timeout: 120000 });

        var r = await page.evaluate(function () {
            var sc = SceneManager._scene, k = $gameActors.actor(2), s = $gameActors.actor(6), ves = $gameActors.actor(1), F = FroidConfie;
            sc.update = function () { };
            BattleManager._phase = 'turn';
            var o = {}, e = $gameTroop.members()[0], e2 = $gameTroop.members()[1];
            $gameTroop.members().forEach(function (x) { x.addParam(0, 9999999); x.recoverAll(); });
            if (!k.isLearnedSkill(800)) { k.learnSkill(800); }
            var hasard = Math.random;
            Math.random = function () { return 0.5; };
            function t(b, id) { return F.signes(b, $dataSkills[id]).map(function (g) { return g.t; }); }
            function ligne() { return F.ligneKorrah(); }
            // MV refuse de reposer un état retiré dans la même action (_result) : on vide le résultat d'abord
            function etat(b, id) { b.clearResult(); b.addState(id); }
            k._mvtVoie = ''; k._mvtFlux = 0; k.removeState(258);

            // ① la ligne
            F.poser(0); o.l0 = ligne();
            F.poser(30); o.l30 = ligne();
            k.setTp(100); F.poser(100); o.l100 = ligne();
            k.setTp(0); o.l100SansPT = ligne(); k.setTp(100);
            F.poser(30);
            o.lTete = ligne();
            etat(k, 258); o.lConc = ligne(); k.removeState(258);
            k._mvtVoie = 'onde'; k._mvtFlux = 2; o.lPost = ligne(); k._mvtVoie = ''; k._mvtFlux = 0;
            var w = sc._fenetreKorrah, co = sc._fenetreColere, st = sc._statusWindow;
            k._mvtVoie = 'onde'; k._mvtFlux = 2; etat(k, 258); F.poser(100);
            w._cle = null; w.update();
            o.fen = { x: w.x, y: w.y, l: w.width, h: w.height, coY: co ? co.y : -1, stY: st.y, taille: w.contents.fontSize,
                      texte: w.texte(), vis: w.visible };
            o.fen.mesure = w.textWidth(w.texte()) + 62;
            o.fen.place = w.contentsWidth();
            k._mvtVoie = ''; k._mvtFlux = 0; k.removeState(258); F.poser(30);
            var sk = sc._skillWindow;
            sk.visible = true; sk.openness = 255; w.update(); o.sousListe = w.visible;
            sk.visible = false; sk.openness = 0; w.update(); o.sansListe = w.visible;
            var avant = $gameParty._actors.slice();
            $gameParty._actors = [1, 3, 4, 6]; o.sansKorrah = w.texte(); $gameParty._actors = avant;
            // F1 (une seule ligne) : la vie de seiryu est dans sa ligne, la sienne se tait ; réglage coupé, comme avant
            var fs = sc._fenetreSeiryu, PK = PluginManager.parameters('Korrah');
            fs._cle = null; fs.update(); o.seiryuTait = String(fs._cle).split('/')[0];
            PK.uneLigne = 'false'; fs._cle = null; fs.update(); o.seiryuParle = String(fs._cle).split('/')[0]; o.lDeux = ligne();
            PK.uneLigne = 'true'; fs._cle = null; fs.update();

            // ② la liste dit ce qui arrive
            function gain(id, depart) {
                F.poser(depart); k.setMp(k.mmp);
                var a = F.jauge(); k.paySkillCost($dataSkills[id]); return F.jauge() - a;
            }
            F.poser(60); o.hiverSigne = t(k, 90); o.hiverVrai = gain(90, 60);
            F.poser(95); o.capSigne = t(k, 90); o.capVrai = gain(90, 95);
            F.poser(100); o.pleinSigne = t(k, 90);
            var present = Seiryu.present; Seiryu.present = function () { return false; };
            F.poser(60); o.absentSigne = t(k, 90);
            Seiryu.present = present;
            // seiryu suit
            F.poser(30); o.suitSigne = t(k, 1108); k._seiryuSuit = e; F.suivre(k); o.suitApres = F.jauge();
            F.poser(10); o.pasSuitSigne = t(k, 1108); k._seiryuSuit = e; F.suivre(k); o.pasSuitApres = F.jauge();
            e.recoverAll(); e.removeState(211);
            // l'engourdi
            $gameTroop.members().forEach(function (x) { x.removeState(211); });
            o.sansEngSigne = t(k, 1107);
            etat(e, 211); o.engSigne = t(k, 1107);
            function degats(cible) { var a = new Game_Action(k); a.setSkill(1107); return a.makeDamageValue(cible, false); }
            var d1 = degats(e); e.removeState(211); var d0 = degats(e); etat(e, 211);
            o.engVrai = d1 / d0;
            // la tête en l'air : 1107 est visée, 155 (Vague Équilibrée) ne l'est pas
            k.removeState(258);
            o.teteSigne = t(k, 1107); o.zoneSigne = t(k, 155);
            Math.random = function () { return 0.01; };
            var a1 = new Game_Action(k); a1.setSkill(1107); o.teteVrai = a1.itemHit(e);
            etat(k, 258); o.concSigne = t(k, 1107);
            var a2 = new Game_Action(k); a2.setSkill(1107); o.concVrai = a2.itemHit(e);
            Math.random = function () { return 0.5; };
            k.removeState(258);
            // le flux : une Parole dans sa posture pense juste ; hors posture, rien
            k._mvtVoie = 'onde'; k._mvtFlux = 1; o.penseSigne = t(k, 155); o.penseGenre = LeMouvement.prevoir(k, $dataSkills[155]).genre;
            k._mvtVoie = ''; k._mvtFlux = 0; o.sansPostureSigne = t(k, 155);
            // Rends-le
            F.poser(60); o.rends60 = t(k, 1258); F.poser(40); o.rends40 = t(k, 1258); F.poser(0); o.rends0 = t(k, 1258);
            var ar = new Game_Action(s); ar.setSkill(1254); ar._froidCharge = 60; ar._froidTout = true;
            var an = new Game_Action(s); an.setSkill(1254); an._froidCharge = 0;
            o.rendsVrai = ar.makeDamageValue(e, false) / an.makeDamageValue(e, false);
            // Le Froid Rendu
            F.poser(100); o.pretSigne = t(k, 800); o.pretVrai = k.meetsSkillConditions($dataSkills[800]);
            k.setTp(0); o.sansPTSigne = t(k, 800); o.sansPTVrai = k.meetsSkillConditions($dataSkills[800]); k.setTp(100);
            F.poser(60); o.pasPretSigne = t(k, 800); o.pasPretVrai = k.meetsSkillConditions($dataSkills[800]);
            // contre-épreuves : Vesper
            F.poser(60); o.vesper = F.signes(ves, $dataSkills[1108]).length + F.signes(ves, $dataSkills[1107]).length;

            // ③ dans la vraie liste, et dans l'aide
            F.poser(30);
            var lst = sc._skillWindow, ecrit = [], dt = lst.drawText;
            lst.setActor(k); lst._data = [$dataSkills[1108], $dataSkills[90], $dataSkills[1107], $dataSkills[73]];
            lst.drawText = function (txt) { ecrit.push(String(txt)); return dt.apply(this, arguments); };
            lst.contents.clear(); lst.drawItem(0); lst.drawItem(1);
            o.ecrit = ecrit.slice();
            // une ligne qui aurait trois signes (engourdi, concentrée, un pas du flux) n'en écrit qu'un ; une Parole sans signe à elle, aucun
            etat(e, 211); etat(k, 258); k._mvtVoie = 'miroir'; k._mvtFlux = 1;
            o.troisSignes = F.signes(k, $dataSkills[1107]).length;
            ecrit.length = 0; lst.drawItem(2); o.ecritUn = ecrit.slice();
            k._mvtVoie = 'onde'; ecrit.length = 0; lst.drawItem(3); o.ecritParole = ecrit.slice(); o.paroleSignes = F.signes(k, $dataSkills[73]).map(function (g) { return g.t; });
            k.removeState(258); k._mvtVoie = ''; k._mvtFlux = 0; e.removeState(211);
            lst.drawText = dt;
            lst.setHelpWindow(sc._helpWindow);
            lst._index = 0; lst.updateHelp();
            o.aide = String(sc._helpWindow._text || '');
            lst._index = 1; lst.updateHelp();
            o.aide2 = String(sc._helpWindow._text || '');

            // ④ au choix de la cible
            var h = sc._helpWindow, hdt = h.drawText, vu = [], ia = BattleManager.inputtingAction;
            h.drawText = function (txt) { vu.push(String(txt)); return hdt.apply(this, arguments); };
            var ak = new Game_Action(k); ak.setSkill(1107);
            BattleManager.inputtingAction = function () { return ak; };
            etat(e, 211); e2.removeState(211);
            vu = []; h.contents.clear(); h.drawBattler(e); o.cibleEng = vu.slice();
            vu = []; h.contents.clear(); h.drawBattler(e2); o.cibleAutre = vu.slice();
            var as = new Game_Action(k); as.setSkill(1108);
            BattleManager.inputtingAction = function () { return as; };
            vu = []; h.contents.clear(); h.drawBattler(e); o.cibleSansBonus = vu.slice();
            var av = new Game_Action(ves); av.setSkill(1107);
            BattleManager.inputtingAction = function () { return av; };
            vu = []; h.contents.clear(); h.drawBattler(e); o.cibleVesper = vu.slice();
            BattleManager.inputtingAction = ia; h.drawText = hdt;

            // ⑤ la jauge qui suffit se dit une fois
            k.setTp(100);
            var dits = [], an0 = CombatTactique.annoncer;
            CombatTactique.annoncer = function (b, texte) { if (/est prêt/.test(texte)) { dits.push((b === k ? 'Korrah' : '?') + ' ' + texte); } return an0.apply(this, arguments); };
            F.poser(50); F.poser(100); o.dit1 = dits.length; o.ditTexte = dits[0] || '';
            F.poser(100); o.dit2 = dits.length;
            F.poser(60); F.poser(100); o.dit3 = dits.length;
            // sans les PT, la jauge pleine ne dit rien ; les PT arrivés, la ligne le voit et le dit
            F.poser(60); k.setTp(0); F.poser(100); o.dit4 = dits.length;
            k.setTp(100); sc._fenetreKorrah.update(); o.dit5 = dits.length;
            CombatTactique.annoncer = an0;
            Math.random = hasard;
            return o;
        });

        var a = function (x) { return JSON.stringify(x); };
        console.log('\n① sa ligne');
        v('jauge vide : « seiryu n PV · ❄ 0 », rien d\'autre (sa rangée de statut est hors de l\'écran)', /^seiryu \d+ PV · ❄ 0$/.test(r.l0), r.l0);
        v('contre-épreuve : sans ses 100 PT, pas « prêt »', !/prêt/.test(r.l100SansPT), r.l100SansPT);
        v('30 de froid : « ❄ 30 » (un cran plein dessiné), sans mot de plus', /^seiryu \d+ PV · ❄ 30$/.test(r.l30), r.l30);
        v('la jauge pleine : « Le Froid Rendu prêt »', /Le Froid Rendu prêt/.test(r.l100), r.l100);
        v('la tête en l\'air, là tout le combat, n\'encombre pas la ligne', !/tête|💭/.test(r.lTete), r.lTete);
        v('concentrée : « 🎯 Concentrée »', /🎯 Concentrée/.test(r.lConc), r.lConc);
        v('sa posture et son flux : « ◆ Onde ●●○ »', /◆ Onde ●●○/.test(r.lPost), r.lPost);
        var f = r.fen;
        v('dans l\'écran, à droite', f.x >= 0 && f.x + f.l <= 816, f.x + '..' + (f.x + f.l));
        v('juste au-dessus de la ligne de Vesper, sous elle rien ne s\'écrit', f.coY < 0 || f.y === f.coY - 34, 'y ' + f.y + ', Vesper ' + f.coY + ', statut ' + f.stY);
        v('elle tient sur sa ligne (police ≥ 12)', f.taille >= 12 && f.mesure <= f.place + 8, 'police ' + f.taille + ', ' + f.mesure + ' / ' + f.place + ' px · « ' + f.texte + ' »');
        v('effacée sous la liste, revenue après', r.sousListe === false && r.sansListe === true, r.sousListe + ' / ' + r.sansListe);
        v('contre-épreuve : sans Korrah au combat, rien', r.sansKorrah === '', a(r.sansKorrah));
        v('une seule ligne : la ligne de seiryu se tait (sa vie est dans celle de Korrah)', r.seiryuTait === '', a(r.seiryuTait));
        v('contre-épreuve : « uneLigne » coupé, la ligne de seiryu reparle et celle de Korrah n\'a plus ses PV', /^seiryu · \d+ PV · ❄ \d+$/.test(r.seiryuParle) && !/PV/.test(r.lDeux), r.seiryuParle + ' | ' + r.lDeux);

        console.log('\n② ce que la liste dit arrive');
        v('l\'Hiver : « ❄ +n », n = le froid vraiment confié', r.hiverSigne.indexOf('❄ +' + r.hiverVrai) >= 0 && r.hiverVrai > 0, a(r.hiverSigne) + ' · confié ' + r.hiverVrai);
        v('près du plafond : ce qui rentre vraiment', r.capSigne.indexOf('❄ +' + r.capVrai) >= 0 && r.capVrai === 5, a(r.capSigne) + ' · confié ' + r.capVrai);
        v('jauge pleine : « ❄ plein »', r.pleinSigne.indexOf('❄ plein') >= 0, a(r.pleinSigne));
        v('contre-épreuve : seiryu absent, rien de confié à dire', !r.absentSigne.some(function (x) { return /❄ \+|plein/.test(x); }), a(r.absentSigne));
        v('« ✦ seiryu suit » : il suit vraiment (30 → 5)', r.suitSigne.indexOf('✦ seiryu suit') >= 0 && r.suitApres === 5, a(r.suitSigne) + ' · après ' + r.suitApres);
        v('contre-épreuve : 10 de froid, ni signe ni coup', r.pasSuitSigne.indexOf('✦ seiryu suit') < 0 && r.pasSuitApres === 10, a(r.pasSuitSigne) + ' · après ' + r.pasSuitApres);
        v('un engourdi : « ❄ ×1,5 », le vrai bonus', r.engSigne.indexOf('❄ ×1,5') >= 0 && Math.abs(r.engVrai - 1.5) < 0.01, a(r.engSigne) + ' · ×' + r.engVrai.toFixed(3));
        v('contre-épreuve : aucun engourdi, pas de signe', r.sansEngSigne.indexOf('❄ ×1,5') < 0, a(r.sansEngSigne));
        v('pas de « 💭 15 % » par technique (elle rate toujours au hasard bas)', !r.teteSigne.some(function (x) { return /💭/.test(x); }) && r.teteVrai === 0, a(r.teteSigne) + ' · toucher ' + r.teteVrai);
        v('concentrée, l\'aide le dit (◎), et elle touche', r.concSigne.indexOf('🎯 sûr') >= 0 && r.concVrai === 1, a(r.concSigne) + ' · toucher ' + r.concVrai);
        v('contre-épreuve : une technique de zone ne rate pas', !r.zoneSigne.some(function (x) { return /💭|🎯/.test(x); }), a(r.zoneSigne));
        v('une Parole dans sa posture : « +1 flux » (penser juste)', r.penseSigne.indexOf('+1 flux') >= 0 && r.penseGenre === 'pense', a(r.penseSigne));
        v('contre-épreuve : sans posture, rien au flux', r.sansPostureSigne.indexOf('+1 flux') < 0, a(r.sansPostureSigne));
        v('« Rends-le » à 60 : « ❄ ×2,2 · Gelure », le vrai multiplicateur', r.rends60.indexOf('❄ ×2,2 · Gelure') >= 0 && Math.abs(r.rendsVrai - 2.2) < 0.01, a(r.rends60) + ' · ×' + r.rendsVrai.toFixed(3));
        v('à 40 : « ❄ ×1,8 », sans Gelure ; à 0 : rien à rendre', r.rends40.indexOf('❄ ×1,8') >= 0 && r.rends0.indexOf('❄ rien à rendre') >= 0, a(r.rends40) + ' ' + a(r.rends0));
        v('Le Froid Rendu : « ❄ prêt » quand il part, « ❄ 60/100 » quand il ne part pas', r.pretSigne.indexOf('❄ prêt') >= 0 && r.pretVrai === true && r.pasPretSigne.indexOf('❄ 60/100') >= 0 && r.pasPretVrai === false,
          a(r.pretSigne) + ' ' + r.pretVrai + ' · ' + a(r.pasPretSigne) + ' ' + r.pasPretVrai);
        v('contre-épreuve : la jauge pleine sans les PT, « ❄ plein · PT », et il ne part pas', r.sansPTSigne.indexOf('❄ plein · PT') >= 0 && r.sansPTVrai === false, a(r.sansPTSigne));
        v('contre-épreuves : Vesper, hors combat — rien', r.vesper === 0 && hors === 0, r.vesper + ' / ' + hors);

        console.log('\n③ dans la liste et dans l\'aide');
        var signes = function (l) { return l.filter(function (x) { return /^(❄|✦|💭|🎯|\+1|◆ posture|✗|⚑|↻)/.test(x); }); };
        v('écrit dans la vraie liste, un signe par ligne', a(signes(r.ecrit)) === a(['✦ seiryu suit', '❄ +' + r.hiverVrai]), a(signes(r.ecrit)));
        v('trois signes possibles, un seul écrit : le plus important', r.troisSignes >= 3 && a(signes(r.ecritUn)) === a(['❄ ×1,5']), r.troisSignes + ' → ' + a(signes(r.ecritUn)));
        v('contre-épreuve : une Parole dont le seul signe est le flux (Mots de Réconfort), rien dans la liste', r.paroleSignes.length > 0 && signes(r.ecritParole).length === 0, a(r.paroleSignes) + ' → ' + a(signes(r.ecritParole)));
        var l1 = r.aide.split('\n')[1] || '';
        v('l\'aide le dit en clair, avec le flux, sans la tête en l\'air', /seiryu suit le coup/.test(l1) && /Posture/.test(l1) && !/tête ailleurs/.test(l1), l1.replace(/\\[A-Z]+\[\d+\]/g, ''));
        v('rien de coupé en deux dans l\'aide (pas de 💭 ni de 🎯)', !/[\uD800-\uDFFF]/.test(l1) && !/[\uD800-\uDFFF]/.test(r.aide2.split('\n')[1] || ''), '');

        console.log('\n④ au choix de la cible');
        v('l\'engourdi : « ❄ Engourdi · ×1,5 »', r.cibleEng.indexOf('❄ Engourdi · ×1,5') >= 0, a(r.cibleEng.slice(1)));
        v('contre-épreuve : une cible pas engourdie, rien', !r.cibleAutre.some(function (x) { return /Engourdi|rater/.test(x); }), a(r.cibleAutre.slice(1)));
        v('contre-épreuve : engourdie, mais la technique n\'en profite pas, rien', !r.cibleSansBonus.some(function (x) { return /Engourdi|rater/.test(x); }), a(r.cibleSansBonus.slice(1)));
        v('contre-épreuve : Vesper vise, rien', !r.cibleVesper.some(function (x) { return /Engourdi|rater/.test(x); }), a(r.cibleVesper));

        console.log('\n⑤ le Froid Rendu annoncé');
        v('la jauge suffit : annoncé au-dessus d\'elle', r.dit1 === 1 && /^Korrah ❄ Le Froid Rendu est prêt/.test(r.ditTexte), r.ditTexte);
        v('pas deux fois', r.dit2 === 1, String(r.dit2));
        v('retombée puis remplie : de nouveau', r.dit3 === 2, String(r.dit3));
        v('contre-épreuve : pleine sans les PT, rien ; les PT arrivés, dit', r.dit4 === 2 && r.dit5 === 3, r.dit4 + ' → ' + r.dit5);

        // un nouveau combat repart de zéro
        var neuf = await page.evaluate(function () {
            var s = $gameActors.actor(6);
            SceneManager.pop(); BattleManager._phase = 'battleEnd'; $gameMessage.clear();
            BattleManager.setup(1, true, true);
            return s._froidPretDit;
        });
        v('un nouveau combat repart de zéro', neuf === false, String(neuf));

        console.log('\n⑥ la page');
        v('aucune erreur', err.length === 0, err.slice(0, 3).join(' | '));
    } catch (e) {
        ko++; console.log('   ✗ ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | '));
    }
    if (nav) { await nav.close(); }
    serveur.close();
    console.log('\n' + ok + ' / ' + (ok + ko) + ' contrôles passent');
    process.exit(ko ? 1 : 0);
})();
