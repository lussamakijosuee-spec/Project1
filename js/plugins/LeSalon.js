//=============================================================================
// LeSalon.js — le multijoueur, par le Studio
//=============================================================================
/*:
 * @plugindesc v1.0 ■ Le salon : jouer « avec » ses amis par le Studio — le classement des boss, les tombes des amis tombés, les colis. Sans Studio, il se tait.
 * @author JOKO & Claude
 *
 * @param actif
 * @text Le salon
 * @type boolean
 * @on Allumé
 * @off Éteint
 * @default true
 *
 * @param nomMenu
 * @text La commande du menu
 * @desc Elle n'apparaît que si le jeu est relié au Studio (ouvert par /jouer).
 * @default 👥 Les amis
 *
 * @param joursTombe
 * @text Une tombe reste (jours)
 * @type number
 * @min 1
 * @default 7
 *
 * @param iconeTombe
 * @text L'icône d'une tombe
 * @desc 0 = l'icône de l'état 1 (Mort) du jeu.
 * @type number
 * @default 0
 *
 * @param colisMax
 * @text Un colis : au plus (par objet)
 * @type number
 * @min 1
 * @max 99
 * @default 99
 *
 * @param annonces
 * @text Dire ce que font les amis
 * @desc En haut de l'écran : un ami arrive, un record battu, une tombe, un colis.
 * @type boolean
 * @on Oui
 * @off Non
 * @default true
 *
 * @help
 * ============================================================================
 *  LE SALON (2026-12-14 ; JOKO, sur les cinq modes du multijoueur : « oui je
 *  veux », puis « Oui, commence » — la base, puis « à distance »)
 * ============================================================================
 *  Le jeu ouvert par le Studio (/jouer, ou /jeu/ sur le PC) se relie au salon
 *  (studio/salon.js) avec le compte de celui qui joue. Ouvert par RPG Maker ou
 *  par la version en ligne (GitHub Pages), il n'y a pas de salon : il se tait.
 *
 *  ③ À DISTANCE — pas besoin d'être connectés en même temps :
 *   🏆 le classement : à la fin d'un combat de boss gagné, ses tours, sa durée
 *      et le plus gros coup partent au salon ; « 👥 Les amis » → Classement
 *      montre, par boss, qui l'a battu le plus vite.
 *   ✝ les tombes : quand l'équipe tombe, l'endroit part au salon ; sur la même
 *      carte, les autres voient une tombe (l'icône de la Mort du jeu) ; face à
 *      elle, OK : « ✝ L'équipe de Léa est tombée ici, contre Kevératus » —
 *      « il y a 2 jours ».
 *   📦 les colis : « 👥 Les amis » → Envoyer un colis : un ami, un objet, la
 *      quantité ; il le reçoit dans son sac dès qu'il joue (« 📦 Léa t'envoie
 *      3 × Potion Rouge »). Pas les objets clés ni les objets de quête.
 *  Les amis en ligne s'annoncent en haut de l'écran.
 *
 *  Rien n'est posé sur les cartes, aucune image n'est ajoutée.
 *  Pour un banc : window.Salon (actif, moi, enLigne, tombes, annonces,
 *  tomber(), recordDuCombat(), envoyerColis(), prendreColis(), _demarrer()).
 */
var Imported = Imported || {};
Imported.LeSalon = '1.0';

var Salon = window.Salon || {};
window.Salon = Salon;

(function () {
    'use strict';
    var P = PluginManager.parameters('LeSalon');
    var ACTIF = String(P.actif || 'true') === 'true';
    var NOM_MENU = String(P.nomMenu || '👥 Les amis');
    var JOURS = Math.max(1, Number(P.joursTombe) || 7);
    var ICONE = Number(P.iconeTombe) || 0;
    var COLIS_MAX = Math.min(99, Math.max(1, Number(P.colisMax) || 99));
    var ANNONCES = String(P.annonces || 'true') === 'true';

    Salon.actif = false;          // relié au Studio ?
    Salon.moi = null;             // { nom, joue, joueurs, enLigne, colis }
    Salon.enLigne = [];
    Salon.tombes = [];            // celles de la carte où l'on est
    Salon.annonces = [];          // ce qui attend d'être dit en haut de l'écran
    Salon.dites = [];             // ce qui a été dit (pour les bancs)
    Salon._colisEnAttente = false;

    //=========================================================================
    // Parler au salon
    //=========================================================================
    function api(chemin, corps) {
        var o = corps === undefined ? { credentials: 'same-origin' }
            : { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) };
        return fetch('/api/salon' + chemin, o).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) {
                if (!r.ok) { var e = new Error(d.erreur || ('Erreur ' + r.status)); e.code = r.status; throw e; }
                return d;
            });
        });
    }
    Salon.api = api;
    function annoncer(texte) {
        if (!ANNONCES) return;
        Salon.annonces.push(String(texte));
        if (Salon.annonces.length > 12) Salon.annonces.shift();
    }
    Salon.annoncer = annoncer;

    // Relié au Studio ? Seulement un jeu servi en http(s) dont le serveur connaît /api/salon.
    Salon._demarrer = function () {
        if (!ACTIF || Salon._demarre) return Promise.resolve(Salon.actif);
        Salon._demarre = true;
        if (!/^https?:$/.test(location.protocol) || typeof fetch !== 'function') return Promise.resolve(false);
        return api('/moi').then(function (m) {
            if (!m || !m.actif || !m.nom) return false;
            Salon.actif = true; Salon.moi = m; Salon.enLigne = m.enLigne || [];
            ecouter();
            return true;
        }).catch(function () { return false; });   // GitHub Pages, pas connecté : pas de salon
    };
    function ecouter() {
        if (typeof EventSource !== 'function') return;
        var es = new EventSource('/api/salon/flux');
        Salon._flux = es;
        es.addEventListener('bonjour', function (ev) {
            var d = JSON.parse(ev.data);
            Salon.enLigne = d.enLigne || [];
            var autres = Salon.enLigne.filter(function (n) { return n !== Salon.moi.nom; });
            if (autres.length && !Salon._dejaSalue) annoncer('👥 En ligne : ' + autres.join(', '));
            Salon._dejaSalue = true;
            if (d.colis > 0) Salon._colisEnAttente = true;
        });
        es.addEventListener('enLigne', function (ev) {
            var d = JSON.parse(ev.data);
            Salon.enLigne = d.enLigne || [];
            if (d.arrive && d.arrive !== Salon.moi.nom) annoncer('👥 ' + d.arrive + ' est là');
        });
        es.addEventListener('colis', function () { Salon._colisEnAttente = true; });
        es.addEventListener('record', function (ev) {
            var d = JSON.parse(ev.data);
            annoncer('🏆 ' + d.joueur + ' a battu ' + (d.nom || 'un boss') + ' en ' + d.tours + ' tour' + (d.tours > 1 ? 's' : '') + (d.rang === 1 ? ' — premier !' : ''));
        });
        es.addEventListener('tombe', function (ev) {
            var t = JSON.parse(ev.data);
            if ($gameMap && t.carte === $gameMap.mapId()) { Salon.tombes.push(t); Salon._tombesChangees = true; }
            annoncer('✝ L\'équipe de ' + t.joueur + ' est tombée' + (t.contre ? ' contre ' + t.contre : ''));
        });
    }

    //=========================================================================
    // 🏆 Le classement : un combat de boss gagné
    //=========================================================================
    function estBoss(troupe) {
        return troupe.members().some(function (e) {
            var m = e.enemy().meta || {};
            if (m.Boss || m.Personnage || m.Phases || m.Mahoraga) return true;
            if (/S/.test(String(m.Rang || ''))) return true;
            return Object.keys(m).some(function (k) { return /^Meca/.test(k) || /^Chant/.test(k); });
        });
    }
    Salon.estBoss = estBoss;
    function nomDeLaTroupe() {
        var vus = [];
        $gameTroop.members().forEach(function (e) { var n = e.originalName ? e.originalName() : e.name(); if (vus.indexOf(n) < 0) vus.push(n); });
        return vus.slice(0, 3).join(' & ');
    }
    Salon.recordDuCombat = function () {
        if (!Salon.actif || !Salon.moi.joue || !estBoss($gameTroop)) return null;
        var C = window.RapportDeCombat && RapportDeCombat.chiffres ? RapportDeCombat.chiffres() : null;
        var tours = C && C.tours ? C.tours : Math.max(1, $gameTroop.turnCount());
        var secondes = C && C.fin ? Math.round((C.fin - C.debut) / 1000) : 0;
        var coup = C ? C.coup.v : 0, qui = C && C.coup.qui ? $gameActors.actor(C.coup.qui) : null;
        var membres = $gameParty.battleMembers();
        var corps = { troupe: $gameTroop._troopId, nomTroupe: nomDeLaTroupe(), tours: tours, secondes: secondes, coup: coup,
            parQui: qui ? qui.name() : '', heros: membres.map(function (a) { return a.name(); }),
            niveau: membres.reduce(function (m, a) { return Math.max(m, a.level); }, 1) };
        return api('/record', corps).then(function (r) {
            if (r.garde) annoncer('🏆 Ton meilleur combat contre ' + corps.nomTroupe + ' : ' + r.rang + (r.rang === 1 ? 'er' : 'ᵉ') + ' sur ' + r.sur);
            return r;
        }).catch(function () { return null; });
    };
    var _victoire = BattleManager.processVictory;
    BattleManager.processVictory = function () {
        _victoire.call(this);   // RapportDeCombat clôt ses chiffres avant
        Salon.recordDuCombat();
    };

    //=========================================================================
    // ✝ Les tombes
    //=========================================================================
    Salon.tomber = function () {
        if (!Salon.actif || !Salon.moi.joue || !$gameMap || $gameMap.mapId() < 1) return null;
        var corps = { carte: $gameMap.mapId(), x: $gamePlayer.x, y: $gamePlayer.y, contre: nomDeLaTroupe(), troupe: $gameTroop._troopId };
        return api('/tombe', corps).catch(function () { return null; });
    };
    var _defaite = BattleManager.processDefeat;
    BattleManager.processDefeat = function () {
        Salon.tomber();
        _defaite.call(this);
    };
    function chargerTombes() {
        Salon.tombes = [];
        Salon._tombesChangees = true;
        if (!Salon.actif || !$gameMap) return Promise.resolve([]);
        var carte = $gameMap.mapId();
        return api('/tombes?carte=' + carte + '&jours=' + JOURS).then(function (d) {
            if ($gameMap.mapId() !== carte) return [];
            Salon.tombes = d.tombes || []; Salon._tombesChangees = true;
            return Salon.tombes;
        }).catch(function () { return []; });
    }
    Salon.chargerTombes = chargerTombes;
    function ilYA(date) {
        var j = Math.floor((Date.now() - Date.parse(date)) / 864e5);
        if (j <= 0) { var h = Math.floor((Date.now() - Date.parse(date)) / 36e5); return h <= 0 ? 'à l\'instant' : 'il y a ' + h + ' h'; }
        return j === 1 ? 'hier' : 'il y a ' + j + ' jours';
    }
    Salon.tombeEn = function (x, y) { return Salon.tombes.filter(function (t) { return t.x === x && t.y === y; }); };
    // OK face à une tombe (ou dessus) : qui, contre quoi, quand — si rien d'autre ne réagit
    var _action = Game_Player.prototype.triggerButtonAction;
    Game_Player.prototype.triggerButtonAction = function () {
        if (_action.call(this)) return true;
        if (!Salon.actif || !Input.isTriggered('ok') || $gameMap.isEventRunning() || $gameMessage.isBusy()) return false;
        var x2 = $gameMap.roundXWithDirection(this.x, this.direction()), y2 = $gameMap.roundYWithDirection(this.y, this.direction());
        var ici = Salon.tombeEn(x2, y2).concat(Salon.tombeEn(this.x, this.y));
        if (!ici.length) return false;
        ici.slice(0, 3).forEach(function (t) {
            $gameMessage.add('✝ L\'équipe de \\C[2]' + t.joueur + '\\C[0] est tombée ici' + (t.contre ? ', contre \\C[27]' + t.contre + '\\C[0]' : '') + '.');
            $gameMessage.add(ilYA(t.date) + '.');
        });
        return true;
    };
    // la tombe à l'écran : l'icône, posée sur sa case, sous les personnages
    function Sprite_Tombe(t) { this.initialize(t); }
    Sprite_Tombe.prototype = Object.create(Sprite.prototype);
    Sprite_Tombe.prototype.constructor = Sprite_Tombe;
    Sprite_Tombe.prototype.initialize = function (t) {
        Sprite.prototype.initialize.call(this);
        this._tombe = t;
        this.bitmap = ImageManager.loadSystem('IconSet');
        var i = ICONE || ($dataStates[1] && $dataStates[1].iconIndex) || 1;
        this.setFrame(i % 16 * 32, Math.floor(i / 16) * 32, 32, 32);
        this.anchor.x = 0.5; this.anchor.y = 1;
        this.z = 2; this.opacity = 220;
    };
    Sprite_Tombe.prototype.update = function () {
        Sprite.prototype.update.call(this);
        var tw = $gameMap.tileWidth(), th = $gameMap.tileHeight();
        this.x = Math.round($gameMap.adjustX(this._tombe.x) * tw + tw / 2);
        this.y = Math.round($gameMap.adjustY(this._tombe.y) * th + th - 2);
        this.opacity = 170 + Math.round(50 * Math.sin(Graphics.frameCount / 30));
    };
    Salon.Sprite_Tombe = Sprite_Tombe;
    var _spritesetUpdate = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function () {
        _spritesetUpdate.call(this);
        if (Salon._tombesChangees || !this._tombesSalon) {
            Salon._tombesChangees = false;
            var moi = this;
            (this._tombesSalon || []).forEach(function (s) { moi._tilemap.removeChild(s); });
            this._tombesSalon = Salon.tombes.map(function (t) { var s = new Sprite_Tombe(t); moi._tilemap.addChild(s); return s; });
        }
    };

    //=========================================================================
    // 📦 Les colis
    //=========================================================================
    function genreDe(item) { return DataManager.isWeapon(item) ? 'arme' : DataManager.isArmor(item) ? 'armure' : DataManager.isItem(item) ? 'objet' : null; }
    function idDeBase(item) { return item.baseItemId || item.id; }
    function ficheDe(genre, id) { return (genre === 'arme' ? $dataWeapons : genre === 'armure' ? $dataArmors : $dataItems)[id]; }
    Salon.peutEnvoyer = function (item) {
        if (!item || !genreDe(item)) return false;
        var base = ficheDe(genreDe(item), idDeBase(item));
        if (!base || !base.name) return false;
        if (DataManager.isItem(item) && base.itypeId === 2) return false;               // un objet clé
        if (/<\s*(Quete|Quête|Quest)\b/i.test(base.note || '')) return false;           // un objet de quête
        return true;
    };
    Salon.envoyerColis = function (a, item, n, mot) {
        if (!Salon.actif) return Promise.reject(new Error('Pas de salon.'));
        n = Math.min(COLIS_MAX, Math.max(1, Math.floor(n) || 1), $gameParty.numItems(item));
        if (!Salon.peutEnvoyer(item) || n < 1) return Promise.reject(new Error('Cet objet ne s\'envoie pas.'));
        return api('/colis', { a: a, objets: [{ genre: genreDe(item), id: idDeBase(item), n: n }], mot: mot || '' }).then(function (r) {
            $gameParty.loseItem(item, n, false);   // parti : le serveur l'a pris
            return Object.assign({ n: n }, r);
        });
    };
    Salon.prendreColis = function () {
        Salon._colisEnAttente = false;
        if (!Salon.actif || !$gameParty) return Promise.resolve([]);
        return api('/colis/prendre', {}).then(function (d) {
            (d.colis || []).forEach(function (c) {
                var noms = [];
                c.objets.forEach(function (o) {
                    var item = ficheDe(o.genre, o.id);
                    if (!item) return;
                    $gameParty.gainItem(item, o.n);
                    noms.push(o.n + ' × ' + item.name);
                });
                annoncer('📦 ' + c.de + ' t\'envoie : ' + noms.join(', ') + (c.mot ? ' — « ' + c.mot + ' »' : ''));
            });
            return d.colis || [];
        }).catch(function () { return []; });
    };

    //=========================================================================
    // Sur la carte : démarrer, charger les tombes, prendre les colis, annoncer
    //=========================================================================
    var _demarrerCarte = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _demarrerCarte.call(this);
        Salon._demarrer().then(function (ok) { if (ok) { chargerTombes(); Salon._colisEnAttente = true; } });
    };
    var _transfert = Game_Player.prototype.performTransfer;
    Game_Player.prototype.performTransfer = function () {
        var change = this.isTransferring() && this._newMapId !== $gameMap.mapId();
        _transfert.call(this);
        if (change && Salon.actif) chargerTombes();
    };
    var _majCarte = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _majCarte.call(this);
        if (Salon.actif && Salon._colisEnAttente && !$gameMap.isEventRunning()) Salon.prendreColis();
        if (this._annonceSalon) this._annonceSalon.suivante();
    };
    var _fenetres = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function () {
        _fenetres.call(this);
        this._annonceSalon = new Window_AnnonceSalon();
        this.addWindow(this._annonceSalon);
    };
    function Window_AnnonceSalon() { this.initialize.apply(this, arguments); }
    Window_AnnonceSalon.prototype = Object.create(Window_Base.prototype);
    Window_AnnonceSalon.prototype.constructor = Window_AnnonceSalon;
    Window_AnnonceSalon.prototype.initialize = function () {
        var l = Math.min(Graphics.boxWidth - 20, 620);
        Window_Base.prototype.initialize.call(this, Graphics.boxWidth - l - 10, 10, l, this.fittingHeight(1));
        this.opacity = 0; this.contentsOpacity = 0; this._duree = 0;
    };
    Window_AnnonceSalon.prototype.standardFontSize = function () { return 20; };
    Window_AnnonceSalon.prototype.suivante = function () {
        if (this._duree > 0) {
            this._duree--;
            var a = this._duree > 30 ? 255 : this._duree * 8;
            this.contentsOpacity = a; this.backOpacity = Math.min(170, a); this.opacity = Math.min(200, a);
            return;
        }
        if (!Salon.annonces.length || $gameMessage.isBusy()) return;
        var t = Salon.annonces.shift();
        Salon.dites.push(t);
        this.contents.clear();
        var w = this.contentsWidth();
        while (this.textWidth(t) > w && this.contents.fontSize > 12) this.contents.fontSize--;
        this.drawText(t, 0, 0, w, 'right');
        this.contents.fontSize = this.standardFontSize();
        this._duree = 240;
    };
    Salon.Window_AnnonceSalon = Window_AnnonceSalon;

    //=========================================================================
    // « 👥 Les amis » : le menu (seulement relié au Studio)
    //=========================================================================
    var _commandes = Window_MenuCommand.prototype.addOriginalCommands;
    Window_MenuCommand.prototype.addOriginalCommands = function () {
        _commandes.call(this);
        if (Salon.actif && Salon.moi && Salon.moi.joue) this.addCommand(NOM_MENU, 'amis', true);
    };
    var _menu = Scene_Menu.prototype.createCommandWindow;
    Scene_Menu.prototype.createCommandWindow = function () {
        _menu.call(this);
        this._commandWindow.setHandler('amis', function () { SceneManager.push(Scene_Amis); });
    };

    function milliers(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    function duree(s) { s = Math.round(s || 0); return s >= 60 ? Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') : s + ' s'; }

    function Scene_Amis() { this.initialize.apply(this, arguments); }
    Scene_Amis.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_Amis.prototype.constructor = Scene_Amis;
    Scene_Amis.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        this.createHelpWindow();
        this._choix = new Window_AmisChoix(0, this._helpWindow.height);
        this._choix.setHandler('classement', this.surClassement.bind(this));
        this._choix.setHandler('colis', this.surColis.bind(this));
        this._choix.setHandler('cancel', this.popScene.bind(this));
        this.addWindow(this._choix);
        var x = this._choix.width, y = this._helpWindow.height, w = Graphics.boxWidth - x, h = Graphics.boxHeight - y;
        this._classement = new Window_Classement(x, y, w, h);
        this._classement.setHandler('cancel', this.retour.bind(this));
        this.addWindow(this._classement);
        this._amis = new Window_ChoixAmi(x, y, w, h);
        this._amis.setHandler('ok', this.surAmi.bind(this));
        this._amis.setHandler('cancel', this.retour.bind(this));
        this.addWindow(this._amis);
        this._objets = new Window_ObjetsAEnvoyer(x, y, w, h);
        this._objets.setHelpWindow(this._helpWindow);
        this._objets.setHandler('ok', this.surObjet.bind(this));
        this._objets.setHandler('cancel', this.surColis.bind(this));
        this.addWindow(this._objets);
        this._nombre = new Window_NombreColis(x + 40, y + 120, w - 80);
        this._nombre.setHandler('ok', this.surNombre.bind(this));
        this._nombre.setHandler('cancel', this.surRetourObjet.bind(this));
        this.addWindow(this._nombre);
        this._enLigne = new Window_EnLigne(0, this._choix.y + this._choix.height, this._choix.width, Graphics.boxHeight - this._choix.y - this._choix.height);
        this.addWindow(this._enLigne);
        this.retour();
    };
    Scene_Amis.prototype.cacher = function () { [this._classement, this._amis, this._objets, this._nombre].forEach(function (f) { f.deactivate(); f.hide(); }); };
    Scene_Amis.prototype.retour = function () {
        this.cacher();
        this._classement.show(); this._classement.charger();
        this._choix.activate();
        this._helpWindow.setText('🏆 Qui a battu quel boss le plus vite. 📦 Envoyer un objet à un ami : il le reçoit dès qu\'il joue.');
    };
    Scene_Amis.prototype.surClassement = function () {
        this.cacher(); this._classement.show(); this._classement.activate();
        this._helpWindow.setText('← → : un autre boss. Échap : revenir.');
    };
    Scene_Amis.prototype.surColis = function () {
        this.cacher(); this._amis.show(); this._amis.refresh(); this._amis.activate(); this._amis.select(0);
        this._helpWindow.setText('📦 À qui ? (● : en ligne maintenant)');
    };
    Scene_Amis.prototype.surAmi = function () {
        this._ami = this._amis.currentSymbol();
        this.cacher(); this._objets.show(); this._objets.refresh(); this._objets.activate(); this._objets.select(0);
    };
    Scene_Amis.prototype.surObjet = function () {
        var item = this._objets.item();
        this._nombre.ouvrir(item, Math.min(COLIS_MAX, $gameParty.numItems(item)));
        this._objets.deactivate();
        this._helpWindow.setText('📦 Pour ' + this._ami + ' : ← → combien, OK pour envoyer.');
    };
    Scene_Amis.prototype.surRetourObjet = function () { this._nombre.hide(); this._nombre.deactivate(); this._objets.activate(); };
    Scene_Amis.prototype.surNombre = function () {
        var item = this._objets.item(), n = this._nombre.nombre(), moi = this, a = this._ami;
        this._nombre.deactivate();
        this._helpWindow.setText('📦 J\'envoie…');
        Salon.envoyerColis(a, item, n).then(function (r) {
            SoundManager.playShop();
            moi._helpWindow.setText('📦 Envoyé à ' + r.a + ' : ' + r.n + ' × ' + item.name + '. Il le recevra dès qu\'il joue.');
            moi._nombre.hide(); moi._objets.refresh(); moi._objets.activate();
        }).catch(function (e) {
            SoundManager.playBuzzer();
            moi._helpWindow.setText('✗ ' + e.message);
            moi._nombre.hide(); moi._objets.activate();
        });
    };
    Salon.Scene_Amis = Scene_Amis;

    function Window_AmisChoix() { this.initialize.apply(this, arguments); }
    Window_AmisChoix.prototype = Object.create(Window_Command.prototype);
    Window_AmisChoix.prototype.constructor = Window_AmisChoix;
    Window_AmisChoix.prototype.windowWidth = function () { return 260; };
    Window_AmisChoix.prototype.makeCommandList = function () {
        this.addCommand('🏆 Classement', 'classement');
        this.addCommand('📦 Envoyer un colis', 'colis');
    };

    function Window_EnLigne() { this.initialize.apply(this, arguments); }
    Window_EnLigne.prototype = Object.create(Window_Base.prototype);
    Window_EnLigne.prototype.constructor = Window_EnLigne;
    Window_EnLigne.prototype.initialize = function (x, y, w, h) { Window_Base.prototype.initialize.call(this, x, y, w, h); this._vu = ''; };
    Window_EnLigne.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        var cle = Salon.enLigne.join('|');
        if (cle === this._vu) return;
        this._vu = cle; this.contents.clear();
        this.contents.fontSize = 18;
        this.changeTextColor(this.systemColor()); this.drawText('En ligne', 0, 0, this.contentsWidth());
        this.resetTextColor();
        var moi = this;
        Salon.enLigne.forEach(function (n, i) { moi.drawText('● ' + n + (Salon.moi && n === Salon.moi.nom ? ' (toi)' : ''), 0, 30 + i * 28, moi.contentsWidth()); });
        this.contents.fontSize = this.standardFontSize();
    };

    function Window_Classement() { this.initialize.apply(this, arguments); }
    Window_Classement.prototype = Object.create(Window_Selectable.prototype);
    Window_Classement.prototype.constructor = Window_Classement;
    Window_Classement.prototype.initialize = function (x, y, w, h) {
        Window_Selectable.prototype.initialize.call(this, x, y, w, h);
        this._donnees = null; this._page = 0;
    };
    Window_Classement.prototype.charger = function () {
        var moi = this;
        api('/classement').then(function (d) { moi._donnees = d; moi.refresh(); }).catch(function (e) { moi._erreur = e.message; moi.refresh(); });
        this.refresh();
    };
    Window_Classement.prototype.maxItems = function () { return 0; };
    Window_Classement.prototype.processCursorMove = function () {
        if (!this.isOpenAndActive() || !this._donnees) return;
        var n = this._donnees.troupes.length + 1;
        if (Input.isRepeated('right')) { this._page = (this._page + 1) % n; SoundManager.playCursor(); this.refresh(); }
        if (Input.isRepeated('left')) { this._page = (this._page + n - 1) % n; SoundManager.playCursor(); this.refresh(); }
    };
    Window_Classement.prototype.refresh = function () {
        this.contents.clear();
        var w = this.contentsWidth(), lh = this.lineHeight(), moi = this;
        if (!this._donnees) { this.drawText(this._erreur || '…', 0, 0, w); return; }
        var d = this._donnees, n = d.troupes.length;
        if (this._page >= n + 1) this._page = 0;
        if (this._page === n) {
            this.changeTextColor(this.systemColor()); this.drawText('💥 Les plus gros coups', 0, 0, w);
            this.drawText((n + 1) + ' / ' + (n + 1), 0, 0, w, 'right'); this.resetTextColor();
            if (!d.coups.length) this.drawText('Personne encore.', 0, lh * 1.5, w);
            d.coups.slice(0, 10).forEach(function (c, i) {
                var y = lh * (1.5 + i);
                moi.drawText((i + 1) + '. ' + c.joueur, 0, y, w * 0.4);
                moi.drawText(milliers(c.coup), w * 0.4, y, w * 0.2, 'right');
                moi.contents.fontSize = 18; moi.drawText((c.parQui ? c.parQui + ' · ' : '') + c.troupe, w * 0.63, y, w * 0.37); moi.contents.fontSize = moi.standardFontSize();
            });
            return;
        }
        var t = d.troupes[this._page];
        if (!t) { this.drawText('Aucun boss battu encore : le premier à en battre un ouvre le classement.', 0, 0, w); return; }
        this.changeTextColor(this.systemColor()); this.drawText('🏆 ' + t.nom, 0, 0, w - 90);
        this.drawText((this._page + 1) + ' / ' + (n + 1), 0, 0, w, 'right'); this.resetTextColor();
        this.contents.fontSize = 18; this.changeTextColor(this.systemColor());
        var cols = [['Qui', 0, 0.3], ['Tours', 0.3, 0.12], ['Durée', 0.42, 0.18], ['Plus gros coup', 0.6, 0.22], ['Niv.', 0.82, 0.18]];
        cols.forEach(function (c) { moi.drawText(c[0], w * c[1], lh * 1.2, w * c[2]); });
        this.resetTextColor(); this.contents.fontSize = this.standardFontSize();
        t.entrees.slice(0, 10).forEach(function (e, i) {
            var y = lh * (2.2 + i);
            if (Salon.moi && e.joueur === Salon.moi.nom) moi.changeTextColor(moi.textColor(17));
            moi.drawText((i === 0 ? '👑 ' : (i + 1) + '. ') + e.joueur, 0, y, w * 0.3);
            moi.drawText(String(e.tours), w * 0.3, y, w * 0.12);
            moi.drawText(duree(e.secondes), w * 0.42, y, w * 0.18);
            moi.drawText(milliers(e.coup), w * 0.6, y, w * 0.22);
            moi.drawText(e.niveau ? String(e.niveau) : '—', w * 0.82, y, w * 0.18);
            moi.resetTextColor();
        });
    };

    function Window_ChoixAmi() { this.initialize.apply(this, arguments); }
    Window_ChoixAmi.prototype = Object.create(Window_Command.prototype);
    Window_ChoixAmi.prototype.constructor = Window_ChoixAmi;
    Window_ChoixAmi.prototype.initialize = function (x, y, w, h) { this._l = w; this._h = h; Window_Command.prototype.initialize.call(this, x, y); };
    Window_ChoixAmi.prototype.windowWidth = function () { return this._l || 400; };
    Window_ChoixAmi.prototype.windowHeight = function () { return this._h || 400; };
    Window_ChoixAmi.prototype.makeCommandList = function () {
        var moi = this, joueurs = (Salon.moi && Salon.moi.joueurs) || [];
        joueurs.forEach(function (n) {
            if (Salon.moi && n === Salon.moi.nom) return;
            moi.addCommand((Salon.enLigne.indexOf(n) >= 0 ? '● ' : '   ') + n, n, true);
        });
        if (!this._list.length) this.addCommand('Personne d\'autre n\'a de compte.', 'personne', false);
    };

    function Window_ObjetsAEnvoyer() { this.initialize.apply(this, arguments); }
    Window_ObjetsAEnvoyer.prototype = Object.create(Window_ItemList.prototype);
    Window_ObjetsAEnvoyer.prototype.constructor = Window_ObjetsAEnvoyer;
    Window_ObjetsAEnvoyer.prototype.maxCols = function () { return 1; };
    Window_ObjetsAEnvoyer.prototype.includes = function (item) { return Salon.peutEnvoyer(item); };
    Window_ObjetsAEnvoyer.prototype.isEnabled = function (item) { return !!item && $gameParty.numItems(item) > 0; };
    Window_ObjetsAEnvoyer.prototype.makeItemList = function () {
        this._data = $gameParty.allItems().filter(function (item) { return this.includes(item); }, this);
    };

    function Window_NombreColis() { this.initialize.apply(this, arguments); }
    Window_NombreColis.prototype = Object.create(Window_Selectable.prototype);
    Window_NombreColis.prototype.constructor = Window_NombreColis;
    Window_NombreColis.prototype.initialize = function (x, y, w) {
        Window_Selectable.prototype.initialize.call(this, x, y, w, this.fittingHeight(2));
        this._n = 1; this._max = 1; this._item = null; this.hide();
    };
    Window_NombreColis.prototype.maxItems = function () { return 1; };
    Window_NombreColis.prototype.nombre = function () { return this._n; };
    Window_NombreColis.prototype.ouvrir = function (item, max) {
        this._item = item; this._max = Math.max(1, max); this._n = 1;
        this.show(); this.activate(); this.select(0); this.refresh();
    };
    Window_NombreColis.prototype.processCursorMove = function () {
        if (!this.isOpenAndActive()) return;
        var avant = this._n;
        if (Input.isRepeated('right')) this._n = Math.min(this._max, this._n + 1);
        if (Input.isRepeated('left')) this._n = Math.max(1, this._n - 1);
        if (Input.isRepeated('up')) this._n = Math.min(this._max, this._n + 10);
        if (Input.isRepeated('down')) this._n = Math.max(1, this._n - 10);
        if (this._n !== avant) { SoundManager.playCursor(); this.refresh(); }
    };
    Window_NombreColis.prototype.refresh = function () {
        this.contents.clear();
        if (!this._item) return;
        var w = this.contentsWidth();
        this.drawItemName(this._item, 0, 0, w - 120);
        this.drawText('× ' + this._n, w - 120, 0, 120, 'right');
        this.contents.fontSize = 16;
        this.drawText('← →  1     ↑ ↓  10     (' + this._max + ' au plus)', 0, this.lineHeight(), w);
        this.contents.fontSize = this.standardFontSize();
    };
})();
