// ============================================================================
//  ISLA AND THE GREAT JUMBLE — THE CUTSCENES
//  Eight animated story scenes. Each is a list of shots (6-9 seconds each),
//  staged inside the real chapter worlds, plus one little scene of its own:
//  the King's tiny moon, past every world.
// ============================================================================
(function () {
  var C = CORE, T = THREE, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var U = 3.6;   // the upstairs floor in Isla's house
  function W(id) { return KIT.get(id); }
  function O(id) { return KIT.get(id).objs; }
  function M() { return GAME.M; }
  function mode(id, m) { var f = M()[id]; if (f) f.userData.mode = m; }

  // ---------------------------------------------------------------- the tiny moon (its own little scene)
  var MOON = null;
  function moon() {
    if (MOON) return MOON;
    var s = new T.Scene(); s.background = new T.Color("#05061a"); s.fog = new T.Fog("#05061a", 30, 120);
    s.add(new T.HemisphereLight("#b8c8ff", "#2a2438", 0.7));
    var sun = new T.DirectionalLight("#ffe8d0", 1.1); sun.position.set(10, 14, 8); s.add(sun);
    var stars = C.field({ n: 500, r: 70, y0: -20, y1: 50, size: 0.35, color: "#e8eeff", wander: 0.02, pulse: true }); s.add(stars);
    var ball = C.mesh(C.sphere(9, 48, 32), C.std("#8a8a96", { r: 0.95, flat: true }), 0, -9, 0); s.add(ball);
    for (var i = 0; i < 14; i++) { var a = i * 2.4, b = 0.2 + (i % 5) * 0.18, cr = C.mesh(new T.CylinderGeometry(0.6 + (i % 3) * 0.3, 0.4, 0.12, 14), C.std("#6a6a76", { r: 1 }), 0, 0, 0); cr.position.set(Math.sin(a) * Math.sin(b) * 9, -9 + Math.cos(b) * 9.02, Math.cos(a) * Math.sin(b) * 9); cr.lookAt(0, -9, 0); cr.rotateX(Math.PI / 2); s.add(cr); }
    var erid = C.mesh(C.sphere(14, 40, 30), C.std("#c88a4a", { e: "#a85a2a", ei: 0.3 }), -40, 18, -70); s.add(erid);
    var king = CAST.buildKing(); king.position.set(0, 0, 0); s.add(king);
    var tower = new T.Group(); tower.position.set(1.4, 0, -0.4); s.add(tower);
    var blocks = [];
    for (i = 0; i < 6; i++) { var bl = null; var cube = C.mesh(new T.BoxGeometry(0.42, 0.42, 0.42), C.std(["#ffd84a", "#7ab8ff", "#ff7ab8", "#7ae0a0"][i % 4]), 0, 0.21 + i * 0.43, 0); tower.add(cube); if (bl) { bl.position.set(0, 0.21 + i * 0.43, 0.3); tower.add(bl); } blocks.push(cube); }
    var t = 0;
    MOON = { scene: s, look: { bloom: 0.55, vig: 0.45, warm: -0.02 }, king: king, tower: tower,
      tick: function (dt) { t += dt; stars.userData.tick(t, dt); erid.rotation.y += dt * 0.05; CAST.animate(king, dt); } };
    return MOON;
  }
  function moonEnv() { return moon(); }

  // ======================================================================== 1. the invitation (new game)
  CINE.def("intro", function (h) {
    var E = h.env("home"), pip = null;
    function bird(s, at) { if (!pip) pip = CHARS.buildPip(); s.add(pip); pip.visible = true; pip.position.copy(at); return pip; }
    return [
      // spring on the street: palo verde, butterflies, the house in the sun
      { env: E, dur: 8, cap: 0, start: function () { O("home").setTime("morning"); h.actors(W("home").scene, -1, 0, 9, Math.PI, "idle", []); mode("isla", "idle"); },
        cam: h.cm([10, 9, 30], [4, 5, 20], [-2, 2, 0], [-2, 1.4, 6]) },
      // Isla at her desk, studying, swinging her feet
      { env: E, dur: 8, cap: 1, start: function () { h.actors(W("home").scene, -16.4, U, -5.8, Math.PI, "sit", []); },
        cam: h.cm([-15.6, U + 2.4, 0.6], [-15.8, U + 2, -1.4], [-16.4, U + 0.9, -6.4]) },
      // tap tap: Pip at the window
      { env: E, dur: 7.5, cap: 2, start: function () { bird(W("home").scene, V(-19, U + 1.8, -9)); AUDIO.sfx("tap"); },
        update: function (k, dt) { if (pip) { pip.position.set(-19 + Math.sin(k * 6) * 1.2, U + 1.8 + Math.sin(k * 14) * 0.15, -8.2 + k * 1.4); pip.rotation.y = Math.sin(k * 6) * 0.6; if (CHARS.animPip) CHARS.animPip(pip, dt); } if (k > 0.6) mode("isla", "happy"); },
        cam: h.cm([-16.4, U + 2.6, 1.2], [-17, U + 2.3, -0.6], [-18.8, U + 1.6, -7.4]) },
      // the invitation, sealed with a golden quill
      { env: E, dur: 8, cap: 3, start: function () { var I = GAME.isla; I.position.set(-17.6, U, -6.4); I.rotation.y = Math.PI; mode("isla", "cheer"); AUDIO.sfx("fanfare"); C.burst(W("home").scene, V(-17.6, U + 1.6, -6.8), { color: "#ffe68a", n: 120, speed: 5, life: 1.6 }); },
        update: function (k, dt) { if (pip) { pip.position.set(-17.6 + Math.cos(k * 8) * 0.9, U + 2.2, -6.8 + Math.sin(k * 8) * 0.9); pip.rotation.y = -k * 8; if (CHARS.animPip) CHARS.animPip(pip, dt); } },
        cam: h.cm([-17.4, U + 2.2, 0.2], [-17.4, U + 2.2, -1.6], [-17.6, U + 1.4, -6.6]) },
      // pop! pop! Kuromi's old friends from the notebook
      { env: E, dur: 8.5, cap: 4, start: function () { if (pip) pip.visible = false; var s = W("home").scene; h.actors(s, -16.9, U, -5.2, Math.PI, "idle", []); },
        update: function (k) { var s = W("home").scene;
          if (k > 0.2 && !this._g) { this._g = 1; AUDIO.sfx("pop"); h.put("george", s, -16.8, U + 0.9, -6.8, 0.2, "cheer"); C.burst(s, V(-16.8, U + 1.4, -6.8), { color: "#5ad86a", n: 60, speed: 4 }); }
          if (k > 0.5 && !this._s) { this._s = 1; AUDIO.sfx("pop"); h.put("shoemi", s, -15.8, U + 0.9, -6.9, -0.3, "happy"); C.burst(s, V(-15.8, U + 1.4, -6.9), { color: "#ff9ad0", n: 60, speed: 4 }); mode("isla", "happy"); }
          if (this._g) { M().george.position.y = U + 0.9 + Math.abs(Math.sin(k * 20)) * 0.3; } },
        cam: h.cm([-15.6, U + 2, -1.4], [-15.9, U + 1.7, -2.6], [-16.4, U + 1.1, -6.8]) },
      // the chest in the driveway, and the tiny box at the bottom
      { env: E, dur: 9, cap: 5, start: function () { h.hide(["george", "shoemi"]); var s = W("home").scene; h.actors(s, -13.9, 0, 6.2, 2.8, "idle", []); h.put("george", s, -12.5, 0.95, 4.3, 0.3, "cheer"); h.put("shoemi", s, -14.6, 0, 5.4, 2.4, "idle"); },
        update: function (k) { if (k > 0.55) mode("george", "sneak"); },
        cam: h.cm([-8.4, 3, 10], [-10.6, 2, 7.2], [-13, 0.9, 4.4], [-12.7, 1.1, 4.3]) },
    ];
  }, ["home", "home", "school", "bee", "mischief", "mischief"]);

  // ======================================================================== 2. Omirku (in the kitchen, mid-chapter 1)
  CINE.def("omirku", function (h) {
    var E = h.env("home");
    function tag(f) { if (!f) return; untag(f); var b = new T.Group(), pk = C.std("#ff7ab8", { e: "#ff7ab8", ei: 0.25, r: 0.4 });
      [-1, 1].forEach(function (sd) { var c = C.mesh(new T.ConeGeometry(0.16, 0.3, 12), pk, sd * 0.15, 0, 0); c.rotation.z = sd * Math.PI / 2; b.add(c); }); b.add(C.mesh(C.sphere(0.07, 10, 8), pk, 0, 0, 0));
      var head = (f.userData.parts && f.userData.parts.head) || f; b.position.set(0, head === f ? 1.2 : 0.42, 0.05); b.scale.setScalar(1.6); head.add(b); f.userData.tag = b; f.userData.tagHost = head; }
    function untag(f) { if (f && f.userData.tag) { f.userData.tagHost.remove(f.userData.tag); f.userData.tag = null; } }
    return [
      { env: E, dur: 7, cap: 0, start: function () { O("home").setTime("morning"); var s = W("home").scene; h.actors(s, 9.6, 0, -2.4, 0.4, "idle", ["george", "shoemi"]); h.put("kuromi", s, 4, 2.4, 4, 2.2, "walk"); h.put("baku", s, 2.6, 3.2, 5.6, 2.2, "idle"); tag(M().kuromi); tag(M().baku); AUDIO.sfx("whoosh"); },
        update: function (k) { var ku = M().kuromi, bk = M().baku; ku.position.set(C.lerp(4, 8.4, k), 2.4 - k * 1.55 + Math.sin(k * 9) * 0.2, C.lerp(4, -1.2, k)); bk.position.set(C.lerp(2.6, 7, k), 3.2 - k * 1.6 + Math.sin(k * 7) * 0.3, C.lerp(5.6, 0.4, k)); },
        cam: h.cm([13.6, 3.4, 3], [12.6, 2.8, 2], [6, 1.6, 1], [8.6, 1.2, -1]) },
      { env: E, dur: 7.5, cap: 1, start: function () { mode("kuromi", "sulk"); M().kuromi.position.set(8.4, 0.86, -1.2); M().kuromi.rotation.y = 0.6; },
        cam: h.cm([9.4, 1.6, 0.6], [9, 1.4, 0], [8.4, 1.5, -1.2]) },
      { env: E, dur: 8, cap: 2, start: function () { mode("isla", "happy"); },
        update: function (k) { if (k > 0.65 && !this._u) { this._u = 1; untag(M().kuromi); mode("kuromi", "cheer"); AUDIO.sfx("star"); C.burst(W("home").scene, V(8.4, 1.8, -1.2), { color: "#ff7ab8", n: 80, speed: 5 }); } },
        cam: h.cm([11.6, 2, 0.6], [11, 1.8, 0], [9, 1.3, -1.8]) },
      { env: E, dur: 8, cap: 3, start: function () { M().baku.position.set(7.2, 1.2, 0.2); mode("baku", "idle"); },
        update: function (k) { M().baku.rotation.y = Math.sin(k * 6) * 0.3; if (k > 0.8 && !this._b) { this._b = 1; AUDIO.sfx("giggle"); } },
        end: function () { untag(M().kuromi); untag(M().baku); },
        cam: h.cm([8.4, 1.8, 2.4], [8, 1.6, 1.8], [7.2, 1.3, 0.2]) },
    ];
  }, ["mischief", "mischief", "home", "home"]);

  // ======================================================================== 3. One word at a time (end of chapter 1)
  CINE.def("festival", function (h) {
    var E = h.env("home");
    return [
      { env: E, dur: 8, cap: 0, start: function () { O("home").setTime("evening"); var s = W("home").scene; h.actors(s, 9.6, 0, -3, Math.PI, "happy", ["kuromi", "baku", "george", "shoemi"]); },
        cam: h.cm([14, 3.6, 3], [12.6, 3, 2], [9.6, 1, -3]) },
      { env: E, dur: 8, cap: 1, start: function () { O("home").setTime("night"); var s = W("home").scene; h.actors(s, -19.4, U + 0.95, -5.6, Math.PI / 2, "sit", []); h.put("kuromi", s, -21, U + 0.95, -6.4, 0.3, "idle"); },
        cam: h.cm([-17.6, U + 2.6, 1], [-18, U + 2.4, 0], [-18.6, U + 1.1, -6]) },
      { env: E, dur: 8.5, cap: 2, start: function () { var s = W("home").scene; h.put("george", s, -16.8, U + 0.9, -6.8, 0.2, "cheer"); h.put("shoemi", s, -15.8, U + 0.9, -6.9, -0.4, "idle"); },
        update: function (k) { mode("george", k < 0.5 ? "cheer" : "sulk"); mode("shoemi", k < 0.5 ? "idle" : "happy"); },
        cam: h.cm([-15.6, U + 2, -1.6], [-15.9, U + 1.7, -2.6], [-16.3, U + 1.1, -6.8]) },
      // far away: the tiny moon, and a single lonely word
      { env: moonEnv, dur: 9, cap: 3, music: "guards", start: function () { var m = moon(); m.king.userData.mode = "sad"; m.king.rotation.y = 0.4; m.tower.visible = true; },
        update: function (k) { var m = moon(); if (k > 0.55 && !this._b) { this._b = 1; AUDIO.sfx("squeak"); KIT.flashLabel(m.scene, "Blorf.", V(0, 2.6, 0), "#c8c8d8", 4); } m.king.children[0] && (m.king.rotation.z = Math.sin(k * 10) * 0.04); },
        cam: h.cm([0, 14, 34], [2.4, 2.2, 6], [0, 0, 0], [0.4, 1, 0]) },
    ];
  }, ["feast", "home", "mischief", "web"]);

  // ======================================================================== 4. the little crown (end of chapter 3, Hogwarts)
  CINE.def("crown", function (h) {
    var E = h.env("hogwarts"), crown = null;
    function stage() { var Wd = W("hogwarts"), sp = (Wd.stages && Wd.stages[Wd.stages.length - 1] && Wd.stages[Wd.stages.length - 1].spot) || { x: 0, z: 6 }; return { x: sp.x, z: sp.z, y: Wd.heightAt(sp.x, sp.z) }; }
    function crownAt(s, p) { if (!crown) { crown = new T.Group(); var cols = ["#ffd84a", "#7ab8ff", "#ff7ab8", "#7ae0a0", "#c8a8ff"]; for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2, b = C.mesh(new T.BoxGeometry(0.14, 0.14, 0.14), C.std(cols[i], { e: cols[i], ei: 0.3 }), Math.cos(a) * 0.16, 0.06 + (i % 2) * 0.05, Math.sin(a) * 0.16); b.rotation.set(i, i * 2, 0); crown.add(b); } } s.add(crown); crown.position.copy(p); crown.visible = true; return crown; }
    function cam(px, py, pz, lx, ly, lz) { return function (k) { var p = stage(); C.camera.position.set(p.x + px[0] + (px[1] - px[0]) * k, p.y + py[0] + (py[1] - py[0]) * k, p.z + pz[0] + (pz[1] - pz[0]) * k); C.camera.lookAt(p.x + lx, p.y + ly, p.z + lz); }; }
    return [
      { env: E, dur: 8, cap: 0, start: function () { var p = stage(), s = W("hogwarts").scene; h.actors(s, p.x, p.y, p.z, 0.85, "idle", []); h.put("luna", s, p.x + 1.5, p.y, p.z, -0.85, "idle"); h.put("hermione", s, p.x + 0.4, p.y, p.z - 1.6, 0.2, "idle"); h.put("kuromi", s, p.x + 1.4, p.y, p.z - 1.5, -0.3, "idle"); h.put("george", s, p.x - 0.4, p.y, p.z - 1.3, 0.4, "idle"); crownAt(s, V(p.x + 0.95, p.y + 1.15, p.z + 0.15)); },
        update: function (k) { if (crown) crown.rotation.y = k * 5; }, cam: cam([0.6, 0.7], [2.2, 1.6], [5, 3.4], 0.75, 1.0, 0) },
      { env: E, dur: 8.5, cap: 1, update: function (k) { mode("luna", k < 0.5 ? "idle" : "happy"); if (crown) crown.rotation.y += 0.01; }, cam: cam([-1.2, -1], [1.6, 1.5], [1.6, 1.3], 1.4, 1.2, 0) },
      { env: E, dur: 8.5, cap: 2, start: function () { var p = stage(); if (crown) crown.position.set(p.x + 0.45, p.y + 1.05, p.z + 0.1); },
        update: function (k) { if (crown) crown.rotation.y = Math.sin(k * 3) * 0.5; }, cam: cam([2.2, 1.7], [1.5, 1.35], [0.9, 0.6], 0.45, 1.0, 0.1) },
      { env: E, dur: 8, cap: 3, start: function () { mode("isla", "happy"); mode("luna", "happy"); AUDIO.sfx("bright"); },
        end: function () { if (crown && crown.parent) crown.parent.remove(crown); }, cam: cam([0.7, 3], [1.6, 6], [3, 10], 0.7, 1, 0) },
    ];
  }, ["woven", "woven", "web", "home"]);

  // ======================================================================== 5. Blorf (start of chapter 5's night at Fourtrees, played after the Clans)
  CINE.def("fourtrees", function (h) {
    var E = h.env("forest");
    function FZ() { return O("forest").FZ || -25; }
    function gy() { return W("forest").heightAt(0, FZ()); }
    var king = null, puffs = [];
    function K0() { if (!king) { king = CAST.buildKing(); king.scale.setScalar(1.5); } W("forest").scene.add(king); king.visible = true; return king; }
    return [
      { env: E, dur: 8.5, cap: 0, start: function () { var k0 = K0(); k0.position.set(0, gy() + 3.5, FZ()); k0.rotation.y = 0; k0.userData.mode = "idle"; LIFE.relight(W("forest"), { top: "#1a1a4a", mid: "#5a3a7a", bot: "#e88a6a", hemi: 0.45, sunI: 0.6, sunC: "#ffa070", stars: 0.7 }); h.actors(W("forest").scene, 0, W("forest").heightAt(0, FZ() + 12), FZ() + 12, Math.PI, "idle", ["lionblaze", "dovewing", "seven", "hermione", "kuromi", "baku", "george"]); },
        update: function (k) { if (king) { king.rotation.z = Math.sin(k * 14) * 0.06; if (k > 0.5 && !this._b) { this._b = 1; AUDIO.sfx("squeak"); KIT.flashLabel(W("forest").scene, "Blorf.", V(0, gy() + 6, FZ()), "#c8c8d8", 3.5); } } },
        cam: h.cm([6, gy() + 5.4, FZ() + 10], [3, gy() + 4.8, FZ() + 6.5], [0, gy() + 3.9, FZ()]) },
      { env: E, dur: 8.5, cap: 1, start: function () { if (king) king.userData.mode = "walk"; AUDIO.sfx("roar"); },
        update: function (k) { if (!king) return; king.position.y = gy() + 3.5 + Math.abs(Math.sin(k * 10)) * 0.6;
          if (k > 0.72 && !this._p) { this._p = 1; AUDIO.sfx("whoosh"); C.burst(W("forest").scene, king.position.clone().add(V(0, 1, 0)), { color: "#c8c8d8", n: 160, speed: 8 }); king.visible = false;
            for (var i = 0; i < 10; i++) { var ls = C.glowSprite(["#c8c8d8", "#ffe68a", "#ff9ad0"][i % 3], 0.9, 1); ls.position.set(0, gy() + 4.4, FZ()); ls.userData.v = V(C.rand(-3, 3), C.rand(1, 4), C.rand(-3, 3)); W("forest").scene.add(ls); puffs.push(ls); } }
          puffs.forEach(function (p) { p.position.addScaledVector(p.userData.v, 0.016); p.material.opacity = Math.max(0, (p.material.opacity || 1) - 0.006); }); },
        end: function () { puffs.forEach(function (p) { if (p.parent) p.parent.remove(p); }); puffs = []; },
        cam: h.cm([0, gy() + 4.4, FZ() + 12], [0, gy() + 4.8, FZ() + 9], [0, gy() + 3.9, FZ()]) },
      { env: E, dur: 8, cap: 2, start: function () { var s = W("forest").scene, y = W("forest").heightAt(0, FZ() + 8); h.actors(s, 0, y, FZ() + 8, Math.PI, "idle", []); h.put("dovewing", s, 1.2, y, FZ() + 7.6, Math.PI + 0.3, "idle"); },
        cam: function (k) { var y = W("forest").heightAt(0, FZ() + 8); C.camera.position.set(2.6, y + 1.2, FZ() + 5.4 + k * 0.4); C.camera.lookAt(0.8, y + 0.7, FZ() + 7.8); } },
      { env: E, dur: 8, cap: 3, start: function () { mode("isla", "happy"); mode("dovewing", "happy"); },
        end: function () { if (king && king.parent) king.parent.remove(king); },
        cam: function (k) { var y = W("forest").heightAt(0, FZ() + 8); C.camera.position.set(-2 - k * 2, y + 2 + k * 6, FZ() + 13 + k * 6); C.camera.lookAt(0, y + 1, FZ() + 6); } },
    ];
  }, ["forest", "guards", "forest", "home"]);

  // ======================================================================== 6. a tiny moon (end of chapter 6)
  CINE.def("telescope", function (h) {
    var E = h.env("starlab");
    return [
      { env: E, dur: 8, cap: 0, start: function () { h.actors(W("starlab").scene, 9.4, 0, -6.6, -2.4, "idle", ["rocky", "grace", "kuromi", "george"]); },
        cam: h.cm([5, 3.4, -1], [7, 2.8, -3.6], [12, 3, -10]) },
      { env: moonEnv, dur: 9, cap: 1, music: "web", start: function () { var m = moon(); m.king.userData.mode = "idle"; m.tower.visible = true; m.tower.rotation.z = 0; m.tower.position.set(1.4, 0, -0.4); },
        update: function (k) { var m = moon(); var f = (k * 2) % 1; m.tower.rotation.z = f > 0.75 ? (f - 0.75) * 4 * 1.4 : 0; if (f > 0.75 && !this["_f" + Math.floor(k * 2)]) { this["_f" + Math.floor(k * 2)] = 1; AUDIO.sfx("shatter"); } m.king.userData.mode = f > 0.8 ? "sad" : "walk"; },
        cam: h.cm([5, 2.4, 6], [3.4, 1.8, 4.4], [0.8, 1, 0]) },
      { env: E, dur: 8.5, cap: 2, start: function () { var s = W("starlab").scene; h.actors(s, 9.4, 0, -6.6, -2.4, "idle", []); h.put("rocky", s, 8.2, 0, -6.4, Math.PI / 2, "idle"); h.put("grace", s, 10.4, 0, -5.6, -2, "idle"); },
        cam: h.cm([6.4, 2.2, -4.8], [6.8, 2, -5.4], [8.4, 1.2, -6.4]) },
      { env: E, dur: 8.5, cap: 3, start: function () { mode("isla", "happy"); mode("grace", "cast"); AUDIO.sfx("scribble"); },
        cam: h.cm([11.4, 1.9, -3.6], [11, 1.8, -4.2], [10, 1.2, -5.8]) },
    ];
  }, ["web", "web", "woven", "home"]);

  // ======================================================================== 7. come home, all of you (end of chapter 8)
  CINE.def("invite", function (h) {
    var lanterns = [];
    function lant(s) { if (lanterns.length) { lanterns.forEach(function (l) { s.add(l); }); return; } for (var i = 0; i < 40; i++) { var l = C.glowSprite(["#ffd36b", "#ff9ad0", "#9ad8ff"][i % 3], 1.6, 0.9); l.userData.p = V(C.rand(-30, 30), C.rand(-4, 2), C.rand(-30, 20)); l.userData.sp = C.rand(0.6, 1.4); lanterns.push(l); s.add(l); } }
    function rise(k) { lanterns.forEach(function (l) { l.position.set(l.userData.p.x, l.userData.p.y + k * 22 * l.userData.sp, l.userData.p.z); }); }
    return [
      { env: h.env("sea"), dur: 8, cap: 0, start: function () { if (O("sea").lamp) O("sea").lamp(1); h.actors(W("sea").scene, 0, W("sea").heightAt(0, -12), -12, Math.PI, "idle", ["pikachu", "kuromi"]); },
        cam: h.cm([10, 6, -6], [6, 10, -12], [0, 8, -29], [0, 10, -29]) },
      { env: h.env("mariland"), dur: 8, cap: 0, start: function () { lant(W("mariland").scene); h.actors(W("mariland").scene, 0, W("mariland").heightAt(0, 14), 14, Math.PI, "happy", ["kuromi", "baku", "miffy", "george", "shoemi"]); },
        update: function (k) { rise(k); }, end: function () { lanterns.forEach(function (l) { if (l.parent) l.parent.remove(l); }); },
        cam: h.cm([0, 2, 22], [0, 3, 20], [0, 4, 6], [0, 14, 0]) },
      // everyone arrives at Thrum Park through the doors
      { env: h.env("park"), dur: 9, cap: 1, start: function () { var s = W("park").scene; O("park").cheer.v = 0.6; h.actors(s, -5, W("park").heightAt(-5, 26), 26, Math.PI, "walk", ["hermione", "luna", "rocky", "grace", "lionblaze", "pikachu", "kuromi", "george"]); },
        update: function (k) { var I = GAME.isla, z = 26 - k * 9; I.position.set(-5, W("park").heightAt(-5, z), z); GAME.placeTeam(W("park").scene, I.position, Math.PI, W("park").heightAt); },
        cam: h.cm([1.5, 3.2, 29], [0.5, 3.6, 21], [-5, 1.2, 23], [-5, 1.2, 15]) },
      // ...and one small figure behind a lantern post, wishing
      { env: h.env("park"), dur: 9, cap: 2, start: function () { var kg = O("park").king; kg.visible = true; kg.scale.setScalar(1); kg.position.set(-23, W("park").heightAt(-23, 4), 4.6); kg.rotation.y = 1.4; kg.userData.mode = "sad"; CAST.kingGold(kg, 0); },
        end: function () { var kg = O("park").king; kg.scale.setScalar(1.6); kg.position.set(0, 0, 3); kg.visible = false; },
        cam: h.cm([-19, 1.6, 9], [-20, 1.4, 7.6], [-23, 1, 4.4]) },
    ];
  }, ["woven", "home", "show", "web"]);

  // ======================================================================== 8. everybody was there (the end)
  CINE.def("finale", function (h) {
    var E = h.env("park"), jum = [];
    function park() { return W("park"); }
    return [
      { env: E, dur: 9, cap: 0, look: { bloom: 0.7, vig: 0.32, warm: 0.06 }, start: function () { O("park").setStage(4); var s = park().scene; O("park").cheer.v = 0.8; h.actors(s, 0, park().heightAt(0, 12), 12, Math.PI, "happy", ["kuromi", "baku", "miffy", "george", "shoemi", "hermione", "luna", "rocky", "grace", "seven", "pikachu", "zero"]); },
        cam: h.cm([0, 30, 46], [0, 12, 30], [0, 4, -6], [0, 5, -18]) },
      { env: E, dur: 9, cap: 1, start: function () { var s = park().scene, kg = O("park").king; kg.visible = true; kg.scale.setScalar(1.3); kg.position.set(3, park().heightAt(3, 6), 6); kg.rotation.y = Math.PI; CAST.kingGold(kg, 1); kg.userData.mode = "happy";
          for (var i = 0; i < 6; i++) { var j = CAST.buildJumbly(); j.position.set(1 + i * 0.9, park().heightAt(1 + i * 0.9, 4), 4 - (i % 2) * 0.8); j.rotation.y = Math.PI; s.add(j); jum.push(j); } },
        update: function (k, dt) { jum.forEach(function (j, i) { j.position.y = park().heightAt(j.position.x, j.position.z) + Math.abs(Math.sin(k * 12 + i)) * 0.5; CAST.animate(j, dt); }); },
        cam: h.cm([5, 2.4, 0], [4, 2.2, -1], [3, 1.2, 5]) },
      { env: E, dur: 9.5, cap: 2, start: function () { var s = park().scene; jum.forEach(function (j) { if (j.parent) j.parent.remove(j); }); jum = [];
          h.actors(s, -11, park().heightAt(-11, 7.4), 7.4, Math.PI, "idle", []); h.put("kuromi", s, -12.4, park().heightAt(-12.4, 6.2), 6.2, Math.PI - 0.4, "happy"); h.put("miffy", s, -11.2, park().heightAt(-11.2, 6.2), 6.2, Math.PI + 0.4, "happy"); h.put("george", s, -9.4, park().heightAt(-9.4, 6.4), 6.4, Math.PI, "cheer"); h.put("shoemi", s, -13.8, park().heightAt(-13.8, 6.4), 6.4, Math.PI, "idle"); },
        update: function (k) { if (k > 0.5 && !this._l) { this._l = 1; AUDIO.sfx("ignite"); for (var i = 0; i < 6; i++) C.burst(park().scene, V(-9.4 + C.rand(-3, 3), 3 + C.rand(0, 2), 6.4 + C.rand(-3, 3)), { color: "#ffd36b", n: 40, speed: 4 }); } },
        cam: h.cm([-11.4, 2.6, 10.6], [-11.4, 2.2, 9.6], [-11.6, 1, 5.6]) },
      { env: E, dur: 9.5, cap: 3, start: function () { var s = park().scene, q = O("park").quill; h.actors(s, 0, 1.2, -15.4, 0, "cheer", []); q.position.set(0, 3.2, -15.4); AUDIO.sfx("fanfare"); O("park").cheer.v = 1.4; },
        update: function (k) { if (k > 0.3 && !this._c) { this._c = 1; for (var i = 0; i < 6; i++) C.burst(park().scene, V(C.rand(-8, 8), 7, C.rand(-14, 4)), { color: ["#ff5a5a", "#5ab8ff", "#ffd84a", "#5aff7a", "#ff7ab8"][i % 5], n: 90, speed: 8, grav: 3, life: 2.4 }); } },
        end: function () { O("park").quill.position.set(4.2, 2.1, -18.2); },
        cam: h.cm([0, 2.6, -11], [0, 3.2, -9.4], [0, 2.2, -15.4], [0, 2.6, -15.4]) },
      { env: E, dur: 10, cap: 4, look: { bloom: 0.8, vig: 0.4, warm: 0.08 }, start: function () { var s = park().scene; h.actors(s, 0, park().heightAt(0, 18), 18, 0, "happy", ["kuromi", "baku", "miffy", "george", "shoemi", "hermione", "luna", "rocky", "grace", "seven", "pikachu", "zero"]); O("park").cheer.v = 0.5; },
        cam: h.cm([0, 1.6, 22], [0, 18, 40], [0, 1.4, 18], [0, 10, -10]) },
    ];
  }, ["show", "feast", "mischief", "bee", "goodbye"]);
  // ---------------------------------------------------------------- shared helpers for the newer scenes
  // light a world for a cutscene (sunset, dusk) and hand back a function that puts it back exactly
  function tempLight(Wd, o) {
    var keep = [];
    Wd.scene.traverse(function (x) {
      var u = x.material && x.material.uniforms;
      if (u && u.top) keep.push(function (a) { return function () { u.top.value.copy(a[0]); u.mid.value.copy(a[1]); u.bot.value.copy(a[2]); u.stars.value = a[3]; u.sunSize.value = a[4]; u.sunDir.value.copy(a[5]); if (x.userData.skyC) { x.userData.skyC[0].copy(a[0]); x.userData.skyC[1].copy(a[1]); x.userData.skyC[2].copy(a[2]); } }; }([u.top.value.clone(), u.mid.value.clone(), u.bot.value.clone(), u.stars.value, u.sunSize.value, u.sunDir.value.clone()]));
      if (x.isLight) keep.push(function (a) { return function () { x.intensity = a[0]; x.color.copy(a[1]); if (x.userData.vivI != null) { x.userData.vivI = a[2]; x.userData.vivC.copy(a[3]); } }; }([x.intensity, x.color.clone(), x.userData.vivI, x.userData.vivC ? x.userData.vivC.clone() : null]));
    });
    if (Wd.scene.fog) keep.push(function (a) { return function () { Wd.scene.fog.color.copy(a[0]); Wd.scene.fog.far = a[1]; if (Wd.scene.userData.fogC) Wd.scene.userData.fogC.copy(a[0]); }; }([Wd.scene.fog.color.clone(), Wd.scene.fog.far]));
    LIFE.relight(Wd, o);
    return function () { keep.forEach(function (f) { f(); }); Wd.vivid.set(Wd.vivOverride != null ? Wd.vivOverride : 1); };
  }
  function cube(col, sz) { return C.mesh(new T.BoxGeometry(sz || 0.3, sz || 0.3, sz || 0.3), C.std(col, { e: col, ei: 0.35, r: 0.5 })); }
  var BLOCKC = ["#ffd84a", "#7ab8ff", "#ff7ab8", "#7ae0a0", "#c8a8ff"];

  // ======================================================================== 9. the basement doors (end of chapter 2, school -> Hogwarts)
  CINE.def("bdoors", function (h) {
    var E = h.env("school"), jum = null, hat = null;
    function doors() { return O("school").doors; }
    function sc() { return W("school").scene; }
    return [
      // the library after the last bell: Mrs. Fenwick shelving, a lullaby
      { env: E, dur: 8, cap: 0, start: function () { var s = sc(); h.actors(s, -16.6, 0, -4.2, -2.6, "idle", []); h.put("hermione", s, -15.4, 0, -4.6, -2.4, "idle"); h.put("luna", s, -17.8, 0, -3.6, -2.8, "happy");
          var fw = (W("school").npcs || []).filter(function (n) { return n.d.id === "fenwick"; })[0]; if (fw) { fw.obj.position.set(-19.2, 0, -7.6); fw.obj.rotation.y = 0.6; } },
        cam: h.cm([-12.6, 4.4, 2.6], [-14.2, 3.2, -0.4], [-18.4, 1.2, -7.4], [-18.6, 1.4, -8.2]) },
      // the six doors, quiet at last; Isla tiptoes past
      { env: E, dur: 8, cap: 1, start: function () { var s = sc(); doors().forEach(function (d) { d.wob = 0; d.light.material.opacity = 0; d.hinge.rotation.y = 0; }); h.actors(s, 43, 0, -5.6, -Math.PI / 2, "walk", []); h.put("hermione", s, 44.4, 0, -4.8, -Math.PI / 2, "walk"); h.put("kuromi", s, 45.6, 0, -5.4, -Math.PI / 2, "walk"); h.put("george", s, 46.6, 0.9, -4.8, -Math.PI / 2, "sneak"); },
        update: function (k) { var I = GAME.isla, d = -k * 9; I.position.x = 43 + d; M().hermione.position.x = 44.4 + d; M().kuromi.position.x = 45.6 + d; M().george.position.x = 46.6 + d; },
        cam: h.cm([46, 3.6, 2.6], [37, 3.2, 2.4], [42, 1, -7.4], [33, 1, -7.4]) },
      // one door begins to glow; laughter behind it
      { env: E, dur: 8, cap: 2, start: function () { var I = GAME.isla; I.position.set(32.2, 0, -7.2); I.rotation.y = Math.PI + 0.35; mode("isla", "idle"); M().hermione.position.set(33.5, 0, -6.6); M().hermione.rotation.y = Math.PI + 0.5; M().kuromi.position.set(34.7, 0, -7.4); M().kuromi.rotation.y = Math.PI + 0.6; mode("hermione", "cast"); mode("kuromi", "idle"); M().george.position.set(35.6, 0.9, -6.2); M().george.rotation.y = Math.PI + 0.7; },
        update: function (k) { var d = doors()[0]; d.light.material.opacity = C.clamp(k * 1.4, 0, 0.9); d.hinge.rotation.y = -C.clamp((k - 0.3) * 1.6, 0, 1) * 1.1; d.glow.material.opacity = 0.4 + k * 0.6; if (k > 0.45 && !this._l) { this._l = 1; AUDIO.sfx("giggle"); } },
        cam: h.cm([30.4, 2.3, -2.4], [30.2, 2, -3.8], [30.2, 1.5, -10.4]) },
      // a Jumbly in a tiny wizard hat blows a ridiculous raspberry, then dives through
      { env: E, dur: 7.5, cap: 3, start: function () { var s = sc(); jum = CAST.buildJumbly(); jum.position.set(30, 0, -9.6); jum.rotation.y = 0; jum.userData.mode = "walk"; s.add(jum);
          hat = new T.Group(); var hc = C.mesh(new T.ConeGeometry(0.2, 0.46, 14), C.std("#4a3aa8", { r: 0.5 }), 0, 0.23, 0); hat.add(hc); var st = C.mesh(new T.OctahedronGeometry(0.06, 0), C.std("#ffd84a", { e: "#ffd84a", ei: 0.8 }), 0.08, 0.2, 0.17); hat.add(st); hat.position.set(0, 0.92, 0); hat.rotation.z = 0.25; jum.add(hat); AUDIO.sfx("pop"); },
        update: function (k, dt) { if (!jum) return; CAST.animate(jum, dt);
          if (k < 0.5) { jum.position.z = -9.6 + k * 4; jum.rotation.y = 0; }
          else { jum.position.z = -7.6 - (k - 0.5) * 6; jum.rotation.y = Math.PI; }
          if (k > 0.35 && !this._r) { this._r = 1; AUDIO.sfx("squeak"); mode("kuromi", "cheer"); KIT.flashLabel(sc(), "Pbbbt!", V(30, 2.2, -7.4), "#ff9ad0", 1.6); }
          if (k > 0.82 && !this._g) { this._g = 1; AUDIO.sfx("portal"); C.burst(sc(), V(30, 1.4, -10.2), { color: "#ffe68a", n: 90, speed: 6 }); jum.visible = false; mode("isla", "cheer"); } },
        end: function () { if (jum && jum.parent) jum.parent.remove(jum); var d = doors()[0]; d.light.material.opacity = 0; d.hinge.rotation.y = 0; },
        cam: h.cm([30.9, 2, -3.4], [30.6, 1.8, -4.2], [30, 0.55, -8.4]) },
      // on the other side: Hogwarts in spring
      { env: h.env("hogwarts"), dur: 9, cap: 4, music: "woven", start: function () { var Wd = W("hogwarts"), s = Wd.scene; h.actors(s, 0, Wd.heightAt(0, 24), 24, Math.PI, "walk", ["hermione", "luna", "kuromi", "baku", "george", "shoemi", "miffy"]); AUDIO.sfx("star"); },
        update: function (k) { var Wd = W("hogwarts"), I = GAME.isla, z = 24 - k * 8; I.position.set(0, Wd.heightAt(0, z), z); I.userData.mode = k < 0.92 ? "walk" : "happy"; GAME.placeTeam(Wd.scene, I.position, Math.PI, Wd.heightAt); },
        cam: h.cm([0, 16, 40], [0, 5, 26], [0, 4, -4], [0, 2, 12]) },
    ];
  }, ["school", "school", "mischief", "mischief", "woven"]);

  // ======================================================================== 10. a trail of toy blocks (end of chapter 4, Ravenskill -> the Silver Forest)
  CINE.def("blocks", function (h) {
    var E = h.env("ravenskill"), undo = null, lan = [], trail = [], mtrail = [], tube = null, ftrail = [], undoF = null;
    function R() { return W("ravenskill"); }
    function clear(a) { a.forEach(function (o) { if (o.parent) o.parent.remove(o); }); a.length = 0; }
    return [
      // the moon clock chimes; the town saunters home from the parade
      { env: E, dur: 8.5, cap: 0, start: function () { var Wd = R(), s = Wd.scene; undo = tempLight(Wd, { top: "#1a2a6a", mid: "#c87aa0", bot: "#ffc890", hemi: 0.5, sunI: 0.55, sunC: "#ffa878", stars: 0.5, fog: "#8a6a8a" });
          if (O("ravenskill").setWheel) O("ravenskill").setWheel(-2.4); AUDIO.sfx("bell");
          for (var i = 0; i < 26; i++) { var l = C.glowSprite(["#ffd36b", "#ff9ad0", "#9ad8ff"][i % 3], 1.2, 0.9); l.userData.p = V(C.rand(-16, 16), C.rand(1.6, 3.4), C.rand(-12, 18)); s.add(l); lan.push(l); }
          h.actors(s, 0, Wd.heightAt(0, 10), 10, Math.PI, "happy", ["seven", "hermione", "kuromi", "baku", "george", "shoemi"]); },
        update: function (k, dt, t) { lan.forEach(function (l, i) { l.position.set(l.userData.p.x + Math.sin(t * 0.4 + i) * 0.4, l.userData.p.y + Math.sin(t * 1.3 + i) * 0.25 + k * 1.2, l.userData.p.z); }); },
        cam: h.cm([10, 6, 26], [6, 5, 20], [0, 6, -20], [0, 5.4, -22]) },
      // Seven kneels: a trail of toy blocks, bright as buttons
      { env: E, dur: 8, cap: 1, start: function () { var Wd = R(), s = Wd.scene; if (O("ravenskill").setWheel) O("ravenskill").setWheel(-0.6);
          for (var i = 0; i < 16; i++) { var x = 1.6 + i * 0.9, z = 12 + i * 0.75 + Math.sin(i * 0.9) * 0.6, c = cube(BLOCKC[i % 5], 0.26); c.position.set(x, Wd.heightAt(x, z) + 0.13, z); c.rotation.y = i * 0.7; c.scale.setScalar(0.001); s.add(c); trail.push(c); }
          h.put("seven", s, 1.4, Wd.heightAt(1.4, 11.2), 11.2, 0.9, "sit"); var I = GAME.isla; I.position.set(0.2, Wd.heightAt(0.2, 10.2), 10.2); I.rotation.y = 0.8; mode("isla", "idle"); },
        update: function (k) { trail.forEach(function (c, i) { var a = C.clamp(k * 22 - i, 0, 1); c.scale.setScalar(C.easeOut(a) + 0.001); }); if (k > 0.55) mode("isla", "happy"); },
        cam: h.cm([-2.6, 2.6, 16.6], [-2.2, 2.3, 15.4], [1.6, 0.6, 11.8], [5.4, 0.4, 15.2]) },
      // far away, on his tiny moon: a cardboard telescope, a despondent little king
      { env: moonEnv, dur: 8.5, cap: 2, music: "web", start: function () { var m = moon(); m.tower.visible = false; m.king.userData.mode = "sad"; m.king.rotation.y = -0.6;
          if (!tube) { tube = C.mesh(new T.CylinderGeometry(0.09, 0.12, 0.7, 14), C.std("#b8865a", { r: 0.9 })); tube.rotation.x = Math.PI / 2 - 0.35; } m.scene.add(tube); tube.visible = true; },
        update: function (k) { var m = moon(); tube.position.set(m.king.position.x - 0.3, 1.05, m.king.position.z + 0.45); tube.rotation.set(Math.PI / 2 - 0.35, 0, -0.5); if (k > 0.6) m.king.userData.mode = "idle"; },
        cam: h.cm([-3.4, 1.8, 3.6], [-2.6, 1.5, 2.6], [-0.2, 1, 0]) },
      // he saw a girl waving at the toads; he lays down blocks, one by one, so she can find him
      { env: moonEnv, dur: 9.5, cap: 3, start: function () { var m = moon(); m.king.userData.mode = "walk"; if (tube) tube.visible = false;
          for (var i = 0; i < 9; i++) { var a = 0.15 + i * 0.13, c = cube(BLOCKC[i % 5], 0.3); c.position.set(Math.sin(a) * 9.02 - 0.0, -9 + Math.cos(a) * 9.02 + 0.15, 0.6); c.position.set(0.6 + i * 0.55, 0, 0); c.position.y = Math.sqrt(Math.max(0, 81 - c.position.x * c.position.x)) - 9 + 0.15; c.scale.setScalar(0.001); m.scene.add(c); mtrail.push(c); } AUDIO.sfx("star"); },
        update: function (k) { var m = moon(), n = Math.floor(k * 10); m.king.position.x = Math.min(4.6, k * 5.2); m.king.position.y = Math.sqrt(Math.max(0, 81 - m.king.position.x * m.king.position.x)) - 9; m.king.rotation.y = Math.PI / 2;
          mtrail.forEach(function (c, i) { if (i < n) c.scale.setScalar(1); }); if (n > (this._n || 0)) { this._n = n; AUDIO.sfx("place"); } },
        end: function () { var m = moon(); clear(mtrail); m.king.position.set(0, 0, 0); m.king.rotation.y = 0; m.tower.visible = true; if (tube) tube.visible = false; },
        cam: h.cm([2, 3.4, 7], [3.6, 2.4, 5.2], [1.4, 0.6, 0], [3.4, 0.4, 0]) },
      // into the Silver Forest at dusk, following the blocks through the foliage
      { env: h.env("forest"), dur: 9.5, cap: 4, music: "forest", start: function () { var Wd = W("forest"), s = Wd.scene; undoF = tempLight(Wd, { top: "#1a2050", mid: "#8a5a8a", bot: "#f0a070", hemi: 0.55, sunI: 0.6, sunC: "#ffa070", stars: 0.6 });
          for (var i = 0; i < 14; i++) { var z = 24 - i * 1.3, x = Math.sin(i * 0.6) * 1.2 + 0.8, c = cube(BLOCKC[i % 5], 0.26); c.position.set(x, Wd.heightAt(x, z) + 0.13, z); c.rotation.y = i; s.add(c); ftrail.push(c); }
          h.actors(s, 0, Wd.heightAt(0, 30), 30, Math.PI, "walk", ["seven", "hermione", "kuromi", "baku", "george"]); },
        update: function (k, dt, t) { var Wd = W("forest"), I = GAME.isla, z = 30 - k * 9; I.position.set(0, Wd.heightAt(0, z), z); GAME.placeTeam(Wd.scene, I.position, Math.PI, Wd.heightAt); ftrail.forEach(function (c, i) { c.material.emissiveIntensity = 0.35 + 0.35 * Math.max(0, Math.sin(t * 3 - i * 0.5)); }); },
        end: function () { clear(ftrail); if (undoF) undoF(); clear(trail); clear(lan); if (undo) undo(); if (O("ravenskill").setWheel) O("ravenskill").setWheel(-0.6); },
        cam: h.cm([3, 4.2, 37], [1.6, 3.4, 31], [0, 1.6, 24], [0, 1.6, 14]) },
    ];
  }, ["feast", "feast", "web", "web", "forest"]);

  // ======================================================================== 11. across the Seventh Sea (end of chapter 7, the Sea -> Mariland)
  CINE.def("lapras", function (h) {
    var E = h.env("sea"), undo = null, lap = null, shore = null, pods = [], mel = null;
    var RIDERS = [["isla", 0, 0.15], ["kuromi", -0.75, -0.4], ["pikachu", 0, 0.95], ["baku", 0.75, -0.4], ["george", 0, -1.05]];
    function sdir() { var dx = 14 - shore.x, dz = LZ() + 4 - shore.z, L = Math.hypot(dx, dz) || 1; return [dx / L, dz / L]; }
    function shoreCam(back, side, up, ahead, lk) { var d = sdir(); C.camera.position.set(shore.x - d[0] * back - d[1] * side, shore.y + up, shore.z - d[1] * back + d[0] * side); var tx = shore.x + d[0] * ahead, tz = shore.z + d[1] * ahead; if (lk) { tx = C.lerp(tx, 14, lk); tz = C.lerp(tz, LZ() + 4, lk); } C.camera.lookAt(tx, shore.y + 1, tz); }
    function S() { return W("sea"); }
    function LZ() { return O("sea").LZ || -29; }
    function findShore() { var Wd = S(), x0 = 14, z0 = LZ() + 4; for (var t = 0; t <= 1; t += 0.02) { var x = x0 * (1 - t), z = z0 * (1 - t); if (Wd.heightAt(x, z) > 0.25) return V(x, Wd.heightAt(x, z), z); } return V(6, 0.4, -14); }
    function ride(at, face) { lap.position.copy(at); lap.rotation.y = face; var sc = lap.scale.x;
      RIDERS.forEach(function (r) { var f = r[0] === "isla" ? GAME.isla : M()[r[0]]; if (!f) return; var c = Math.cos(face), sn = Math.sin(face); var dd = r[1] * r[1] + r[2] * r[2]; f.position.set(at.x + r[1] * c + r[2] * sn, at.y + sc * (1.0 - 0.14 * dd), at.z - r[1] * sn + r[2] * c); f.rotation.y = face; if (f.userData.mode === "walk") f.userData.mode = "idle"; }); }
    return [
      // sunset; the lighthouse beam swings round and points, very decisively
      { env: E, dur: 8, cap: 0, start: function () { var Wd = S(); undo = tempLight(Wd, { top: "#2a3a8a", mid: "#ff9a7a", bot: "#ffd0a0", hemi: 0.6, sunI: 0.9, sunC: "#ffb080", sunSize: 1.8, sunDir: V(0.9, 0.12, -0.4), fog: "#e8a890" });
          if (O("sea").lamp) O("sea").lamp(1); shore = findShore(); h.actors(Wd.scene, shore.x, shore.y, shore.z, Math.atan2(14 - shore.x, LZ() + 4 - shore.z), "idle", ["pikachu", "kuromi", "baku", "george", "seven"]); },
        cam: function (k) { shoreCam(8 - k * 1.5, 2.4 * (1 - k), 4.4 + k * 1.4, 5 + k * 18); } },
      // from beneath the waves: Lapras, and one long undulating note
      { env: E, dur: 8.5, cap: 1, start: function () { var Wd = S(); lap = O("sea").lapras; lap.visible = true; lap.scale.setScalar(1.8); lap.position.set(14, -3, LZ() + 4); lap.rotation.y = Math.atan2(shore.x - 14, shore.z - LZ() - 4); },
        update: function (k) { lap.position.y = C.lerp(-3, 0.2, C.easeOut(C.clamp(k * 1.6, 0, 1))); if (k > 0.35 && !this._s) { this._s = 1; AUDIO.sfx("splash"); AUDIO.sfx("hum"); AUDIO.sfx("bell"); C.burst(S().scene, V(14, 0.4, LZ() + 4), { color: "#bfe8ff", n: 120, speed: 6 }); mode("isla", "happy"); mode("pikachu", "cheer"); } },
        cam: function (k) { shoreCam(4 - k, 2.6, 2.4, 3, 0.7 + k * 0.3); } },
      // everyone aboard; porpoises race alongside; Pikachu, captain
      { env: E, dur: 9.5, cap: 2, start: function () { var s = S().scene; GAME.placeTeam(s, V(0, -50, 0), 0, null, []); RIDERS.forEach(function (r) { if (r[0] !== "isla") h.put(r[0], s, 0, 0, 0, 0, "idle"); }); mode("pikachu", "cheer");
          for (var i = 0; i < 4; i++) { var p = C.mesh(C.capsule ? C.capsule(0.28, 1.1, 10) : C.sphere(0.4), C.std("#6a7a9a", { r: 0.4 })); p.scale.set(1, 1, 1); s.add(p); pods.push(p); } },
        update: function (k, dt, t) { var x = 14 + k * 26, z = LZ() + 4 - k * 14, face = Math.atan2(26, -14); ride(V(x, 0.2 + Math.sin(t * 2) * 0.12, z), face); TEAM.animate(lap, dt);
          pods.forEach(function (p, i) { var ph = (t * 0.7 + i * 0.27) % 1, side = i % 2 ? 1 : -1, off = 2.6 + i * 0.5; p.position.set(x + side * off * Math.cos(face) + (ph - 0.5) * 3 * Math.sin(face), Math.sin(ph * Math.PI) * 1.4 - 0.3, z - side * off * Math.sin(face) + (ph - 0.5) * 3 * Math.cos(face)); p.rotation.set(Math.PI / 2 - (ph - 0.5) * 2.2, face, 0); }); },
        cam: function (k) { var x = 14 + k * 26, z = LZ() + 4 - k * 14; C.camera.position.set(x - 7 + k * 2, 3.4, z + 6); C.camera.lookAt(x, 1.4, z); } },
      // Kuromi, with great reluctance, admits something
      { env: E, dur: 8.5, cap: 3, start: function () { mode("kuromi", "sulk"); },
        update: function (k, dt, t) { var x = 40 + k * 4, z = LZ() - 10 - k * 2; ride(V(x, 0.2 + Math.sin(t * 2) * 0.12, z), Math.atan2(26, -14)); TEAM.animate(lap, dt); if (k > 0.6) { mode("kuromi", "happy"); mode("isla", "happy"); }
          pods.forEach(function (p) { p.position.y = -5; }); },
        end: function () { pods.forEach(function (p) { if (p.parent) p.parent.remove(p); }); pods = []; lap.visible = false; lap.scale.setScalar(1); lap.position.set(14, -4, LZ() + 4); lap.rotation.y = -1.2; if (undo) undo(); },
        cam: function (k) { var x = 40 + k * 4, z = LZ() - 10 - k * 2, top = 0.2 + 1.8; C.camera.position.set(x + 1.6, top + 1.3, z + 2.8); C.camera.lookAt(x - 0.3, top + 0.7, z - 0.4); } },
      // the shore of Mariland: a panoramic rainbow, and someone in a pink hood waving
      { env: h.env("mariland"), dur: 9.5, cap: 4, music: "home", start: function () { var Wd = W("mariland"), s = Wd.scene; h.actors(s, 0, Wd.heightAt(0, 30), 30, Math.PI, "walk", ["kuromi", "baku", "pikachu", "george", "shoemi"]);
          if (!mel) mel = CAST.buildMelody(); s.add(mel); mel.visible = true; mel.position.set(-1.2, Wd.heightAt(-1.2, 21), 21); mel.rotation.y = 0.1; mel.userData.mode = "cheer"; },
        update: function (k, dt) { var Wd = W("mariland"), I = GAME.isla, z = 30 - k * 6; I.position.set(0, Wd.heightAt(0, z), z); I.userData.mode = k < 0.9 ? "walk" : "happy"; GAME.placeTeam(Wd.scene, I.position, Math.PI, Wd.heightAt); if (mel) { CAST.animate(mel, dt); mel.position.y = Wd.heightAt(-1.2, 21) + Math.abs(Math.sin(k * 18)) * 0.25; } if (k > 0.7 && !this._k) { this._k = 1; mode("kuromi", "cheer"); AUDIO.sfx("star"); } },
        end: function () { if (mel && mel.parent) mel.parent.remove(mel); },
        cam: h.cm([4, 3, 38], [2.6, 2.6, 31.5], [0, 1.6, 22], [-0.6, 1.4, 20]) },
    ];
  }, ["show", "woven", "show", "home", "home"]);
})();
