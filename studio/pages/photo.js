// ============================================================================
//  LA PHOTO D'UNE CARTE — studio/pages/photo.js
//  Le moteur de RPG Maker MV lui-même (pixi.js, rpg_core.js du jeu, sans ses
//  plugins) peint les tuiles ; on lit ses calques. Une carte se peint par
//  morceaux de 32 × 32 cases (avec la rangée du dessus, que le moteur lit pour
//  les bords des tables), réduits si la carte est très grande.
//    Photo.rendre(carte, { max: 4096 }) → { dessous, dessus, echelle, l, h, ts, images }
//    Photo.evenements(ctx, carte, rendu, filtre) dessine les personnages et les objets
//    Photo.passage(carte, rendu, x, y) → les directions bloquées (comme Game_Map)
// ============================================================================
window.Photo = (function () {
  var P = {}, pret = null, tilesets = null, cacheImages = {};
  function script(src) { return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { ko(new Error('Impossible de charger ' + src)); }; document.head.appendChild(s); }); }
  P.moteur = function () {
    if (pret) return pret;
    pret = script('/jeu/js/libs/pixi.js').then(function () { return script('/jeu/js/libs/pixi-tilemap.js'); }).then(function () { return script('/jeu/js/libs/pixi-picture.js'); })
      .then(function () { return script('/jeu/js/rpg_core.js'); }).then(function () { return fetch('/jeu/data/Tilesets.json'); }).then(function (r) { return r.json(); })
      .then(function (t) { tilesets = t; });
    return pret;
  };
  function attendre(bitmaps) {
    return new Promise(function (ok) { var n = 0; (function voir() { if (bitmaps.every(function (b) { return !b || b.isReady() || b.isError && b.isError(); }) || ++n > 400) return ok(); setTimeout(voir, 25); })(); });
  }
  function image(src) {
    if (!cacheImages[src]) cacheImages[src] = new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
    return cacheImages[src];
  }
  P.image = image;
  var MORCEAU = 32;
  P.rendre = function (carte, o) {
    o = o || {};
    return P.moteur().then(function () {
      var ts = tilesets[carte.tilesetId] || { tilesetNames: [], flags: [] };
      var W = carte.width * 48, H = carte.height * 48;
      var e = Math.min(1, (o.max || 4096) / Math.max(W, H));
      var dessous = document.createElement('canvas'), dessus = document.createElement('canvas');
      dessous.width = dessus.width = Math.ceil(W * e); dessous.height = dessus.height = Math.ceil(H * e);
      var g1 = dessous.getContext('2d'), g2 = dessus.getContext('2d');
      g1.imageSmoothingEnabled = g2.imageSmoothingEnabled = e < 1;
      var bitmaps = ts.tilesetNames.map(function (n) { return n ? Bitmap.load('/jeu/img/tilesets/' + encodeURIComponent(n) + '.png') : null; });
      return attendre(bitmaps).then(function () {
        Graphics._width = MORCEAU * 48; Graphics._height = MORCEAU * 48;
        var tm = new Tilemap();
        tm._margin = 0; tm._createLayers();
        tm.flags = ts.flags; tm.bitmaps = bitmaps; tm.animationCount = 0; tm.animationFrame = 0;
        tm.horizontalWrap = false; tm.verticalWrap = false;
        var n = carte.width * carte.height;
        for (var cy = 0; cy < carte.height; cy += MORCEAU) for (var cx = 0; cx < carte.width; cx += MORCEAU) {
          // le morceau, avec une rangée au-dessus (le moteur y lit les bords des tables)
          var mw = Math.min(MORCEAU, carte.width - cx), mh = Math.min(MORCEAU, carte.height - cy), haut = cy > 0 ? 1 : 0;
          var sous = new Array(mw * (mh + haut) * 6);
          for (var z = 0; z < 6; z++) for (var y = 0; y < mh + haut; y++) for (var x = 0; x < mw; x++)
            sous[(z * (mh + haut) + y) * mw + x] = carte.data[z * n + (cy - haut + y) * carte.width + cx + x] || 0;
          tm.setData(mw, mh + haut, sous);
          tm._lowerBitmap.clear(); tm._upperBitmap.clear(); tm._lastTiles = [];
          tm.origin.x = 0; tm.origin.y = 0;
          tm._paintAllTiles(0, 0);
          var sx = 0, sy = haut * 48, sw = mw * 48, sh = mh * 48;
          g1.drawImage(tm._lowerBitmap._canvas, sx, sy, sw, sh, cx * 48 * e, cy * 48 * e, sw * e, sh * e);
          g2.drawImage(tm._upperBitmap._canvas, sx, sy, sw, sh, cx * 48 * e, cy * 48 * e, sw * e, sh * e);
        }
        return { dessous: dessous, dessus: dessus, echelle: e, l: carte.width, h: carte.height, ts: ts, bitmaps: bitmaps };
      });
    });
  };
  // ── les événements (l'image de leur 1re page, comme l'éditeur) ───────────
  P.chargerImages = function (carte) {
    var noms = {};
    carte.events.forEach(function (ev) { if (ev && ev.pages[0] && ev.pages[0].image.characterName) noms[ev.pages[0].image.characterName] = 1; });
    return Promise.all(Object.keys(noms).map(function (nm) { return image('/jeu/img/characters/' + encodeURIComponent(nm) + '.png').then(function (i) { return [nm, i]; }); }))
      .then(function (l) { var o = {}; l.forEach(function (x) { o[x[0]] = x[1]; }); return o; });
  };
  P.evenements = function (g, carte, rendu, images, filtre) {
    var e = rendu.echelle, t = 48 * e;
    carte.events.forEach(function (ev) {
      if (!ev || !ev.pages[0] || (filtre && !filtre(ev))) return;
      var im = ev.pages[0].image;
      if (im.tileId > 0) {
        var b = rendu.bitmaps[5 + Math.floor(im.tileId / 256)];
        if (!b || !b._canvas && !b._image) return;
        var src = b._canvas || b._image, id = im.tileId;
        g.drawImage(src, (Math.floor(id / 128) % 2 * 8 + id % 8) * 48, Math.floor(id % 256 / 8) % 16 * 48, 48, 48, ev.x * t, ev.y * t, t, t);
        return;
      }
      var img = images[im.characterName]; if (!img) return;
      var grand = /^[\!\$]*\$/.test(im.characterName), objet = /^[\!\$]*\!/.test(im.characterName);
      var pw = img.width / (grand ? 3 : 12), ph = img.height / (grand ? 4 : 8);
      var idx = grand ? 0 : im.characterIndex, dir = (im.direction || 2);
      var sx = ((idx % 4) * 3 + (im.pattern === undefined ? 1 : im.pattern)) * pw, sy = (Math.floor(idx / 4) * 4 + (dir - 2) / 2) * ph;
      g.drawImage(img, sx, sy, pw, ph, (ev.x * 48 + 24 - pw / 2) * e, (ev.y * 48 + 48 - ph - (objet ? 0 : 6)) * e, pw * e, ph * e);
    });
  };
  // ── le passage (Game_Map.checkPassage) ───────────────────────────────────
  P.bloque = function (carte, rendu, x, y, bit) {
    var n = carte.width * carte.height, flags = rendu.ts.flags || [];
    for (var z = 3; z >= 0; z--) {
      var id = carte.data[z * n + y * carte.width + x] || 0, f = flags[id] || 0;
      if ((f & 0x10) !== 0) continue;
      if ((f & bit) === 0) return false;
      if ((f & bit) === bit) return true;
    }
    return true;
  };
  P.region = function (carte, x, y) { return carte.data[5 * carte.width * carte.height + y * carte.width + x] || 0; };
  P.tuiles = function (carte, x, y) { var n = carte.width * carte.height, l = []; for (var z = 0; z < 4; z++) l.push(carte.data[z * n + y * carte.width + x] || 0); return l; };
  return P;
})();
