// ============================================================================
//  CHAPTER 3 — HOGWARTS IN SPRING (the courtyard from the first game, now on a
//  bright spring morning: flowers in the grass, butterflies, owls overhead,
//  students wandering, and Hagrid looking for his eggs).
//    A. Spells Gone Silly: every word turns a misfired spell back to normal.
//    B. Bludger Bonanza: Jumblies riding the bludgers (tap the glowing one).
//    C. The Talking Portraits: clue puzzles.
// ============================================================================
LIFE.legacy("hogwarts", function (W) {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, scene = W.scene;
  LIFE.relight(W, { top: "#4a8ae8", mid: "#bcdcff", bot: "#f0e8e0", stars: 0, sunSize: 1.2, sunDir: V(0.4, 0.5, -0.6), hemi: 0.75, hemiC: "#fff4e0", sunI: 1.4, sunC: "#fff0d4", fog: "#d8e4f0", env: ["#bcdcff", "#f0e8e0", "#8a8a7a"] });
  W.look = { bloom: 0.3, vig: 0.3, warm: 0.03 };
  // the Fibonacci plaques and the old Number stay hidden in this story
  (W.objs.plaques || []).forEach(function (p) { p.visible = false; });
  // the candles go out in daylight: hide the instanced candles and their flames
  scene.children.forEach(function (c) { if (c.isInstancedMesh || (c.isPoints && c.material.color && c.material.color.getHexString() === "ffc060")) c.visible = false; });
  // ---- spring lawn: the courtyard flagstones become grass, with a stone walk down the middle and a stone border by the walls
  C.repaint(W.ground, function (x, z) {
    var d = Math.hypot(x, z - 2); if (d > 26.5) return null;
    if (Math.abs(x) < 3.2 || d > 24.6) return null;
    var n = C.fbm(x * 0.18, z * 0.18, 3), m = C.noise(x * 0.9, z * 0.9);
    return n > 0.56 ? (m > 0.5 ? "#5e9e44" : "#57963f") : n > 0.42 ? (m > 0.5 ? "#68aa4a" : "#62a446") : (m > 0.5 ? "#74b452" : "#6cae4c");
  });
  // ---- spring: grass and flowers inside the walls, butterflies, owls, clouds
  var gr = C.grass({ n: 2200, x0: -26, x1: 26, z0: -24, z1: 28, inside: function (x, z) { return Math.hypot(x, z - 2) < 26 && Math.abs(x) > 3; }, colors: ["#5aa840", "#6ab84a", "#4e9a3a"], h: 0.35, seed: 31 }); scene.add(gr);
  LIFE.garden(W, { flowers: { n: 700, x0: -26, x1: 26, z0: -22, z1: 28, colors: ["#ff7ab8", "#ffd84a", "#ffffff", "#a87aff"], seed: 32, inside: function (x, z) { return Math.hypot(x, z - 2) < 25 && Math.abs(x) > 3; } },
    butterflies: { x: 0, z: 6, r: 14, n: 14 }, birds: { x: 0, z: -10, n: 7, color: "#6a5a4a" }, clouds: { n: 9, y: 70 } });
  // festival banners hanging from the walls
  for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2, bn = mesh(new T.PlaneGeometry(1.6, 3.2), std(["#a8202a", "#1a5a2a", "#1a3a8a", "#e8c030"][i % 4], { side: T.DoubleSide })); bn.position.set(Math.cos(a) * 41.6, 7, Math.sin(a) * 41.6 + 2); bn.lookAt(0, 7, 2); scene.add(bn); }

  // ======================================================================== A. spells gone silly
  var SPOTS = [[-9, -3], [-6, -6], [-3, -8], [0, -9], [3, -8], [6, -6], [9, -3], [-7.5, 1], [0, -3], [7.5, 1]];
  var WRONG = ["a frog", "bubbles", "a sneezing wand", "a rubber duck", "a teapot", "upside-down feathers", "a tap-dancing chair", "a pineapple", "soap suds", "a very small cloud"];
  var FIX = ["Wingardium Leviosa!", "Lumos!", "Accio book!", "Reparo!", "Alohomora!", "Wingardium Leviosa!", "Finite!", "Orchideous!", "Scourgify!", "Aguamenti!"];
  var oops = SPOTS.map(function (p, k) {
    var g = new T.Group(); g.position.set(p[0], 0, p[1]); scene.add(g); K.round(W, p[0], p[1], 0.6);
    var stu = TEAM.buildPerson({ robe: true, top: "#1c1c26", hair: ["messy", "curls", "wavy", "long"][k % 4], hairColor: ["#3a2a1a", "#c8783a", "#e8c870", "#1a1210", "#8a5a3a"][k % 5], scale: 0.85, wand: true, skin: ["#f6cfae", "#c8946a", "#8a5a3a", "#f2dcc8"][k % 4], scarf: [["#a8202a", "#e8b030"], ["#1a5a2a", "#c0c0c8"], ["#1a3a8a", "#c08a3a"], ["#e8c030", "#1a1a1a"]][k % 4] });
    stu.rotation.y = Math.atan2(-p[0], 6 - p[1]); g.add(stu);
    var silly = mesh(k % 3 === 0 ? C.sphere(0.22, 12, 10) : k % 3 === 1 ? new T.TorusKnotGeometry(0.14, 0.05, 40, 6) : new T.ConeGeometry(0.2, 0.4, 8), std(["#5ab84a", "#9ad8ff", "#ffd84a", "#ff7ab8"][k % 4], { e: "#ffffff", ei: 0.15 }), 0.5, 1.5, 0.5); g.add(silly);
    var feather = mesh(new T.PlaneGeometry(0.12, 0.5), std("#ffffff", { side: T.DoubleSide, e: "#ffffff", ei: 0.4 }), 0.5, 1.5, 0.5); feather.visible = false; g.add(feather);
    return { g: g, stu: stu, silly: silly, feather: feather };
  });
  W.ticks.push(function (t, dt) { oops.forEach(function (o, k) { CAST.animate(o.stu, dt); o.silly.rotation.y = t * 2 + k; o.silly.position.y = 1.5 + Math.sin(t * 3 + k) * 0.15; o.feather.position.y = 1.9 + Math.sin(t * 1.6 + k) * 0.3; o.feather.rotation.y = t; }); });
  var stA = K.stage(W, {
    at: [0, 4], face: [0, 1.2, -5], cam: [4, 6, 12, 0, 0.8, -3],
    target: function (i) { return oops[i].g.position.clone().add(V(0.5, 1.5, 0.5)); },
    hit: function (i) {
      var o = oops[i - 1]; AUDIO.sfx("cast"); o.stu.userData.mode = "cast";
      K.flashLabel(scene, "Not " + WRONG[i - 1] + "! " + FIX[i - 1], o.g.position.clone().add(V(0, 2.8, 0)), "#fff4c8", 6);
      return tw(0.6, function (k) { o.silly.scale.setScalar(Math.max(0.01, 1 - k)); }).then(function () { o.silly.visible = false; o.feather.visible = true; o.stu.userData.mode = "cheer"; C.burst(scene, o.g.position.clone().add(V(0.5, 1.6, 0.5)), { color: "#ffe68a", n: 40, speed: 4 }); setTimeout(function () { o.stu.userData.mode = "idle"; }, 900); });
    },
    reset: function () { oops.forEach(function (o) { o.silly.visible = true; o.silly.scale.setScalar(1); o.feather.visible = false; }); },
    done: function () { oops.forEach(function (o) { o.silly.visible = false; o.feather.visible = true; }); },
  });

  // ======================================================================== B. bludger bonanza: Jumblies on bludgers, up in the air
  var jumB = LIFE.jumblies(scene, V(6, 0, 14), { n: 10, r: 7, fly: true, heightAt: W.heightAt });
  jumB.list.forEach(function (q) { q.j.add(mesh(C.sphere(0.28, 14, 10), std("#2a2a2e", { m: 0.4, r: 0.4 }), 0, -0.05, 0)); });
  W.ticks.push(function (t, dt) { if (jumB.active) jumB.tick(t, dt); });
  var stB = K.stage(W, {
    at: [6, 20], face: [6, 2, 14], cam: [6, 4.4, 27, 6, 2.2, 13],
    begin: function () { jumB.reset(); AUDIO.sfx("whoosh"); return wait(0.3); },
    choose: LIFE.whackChoose(jumB, "Tap the GLOWING bludger-Jumbly!"),
    target: function () { return jumB.current ? jumB.current.j.position.clone().add(V(0, 0.5, 0)) : V(6, 2, 14); },
    hit: function () { AUDIO.sfx("hit"); return LIFE.pop(scene, jumB.current); },
    reset: function () { jumB.reset(); },
    done: function () { jumB.finish(); jumB.active = false; },
  });

  // ======================================================================== C. the talking portraits
  var frames = [];
  [[-4, 22], [4, 22]].forEach(function (p, k) {
    var g = new T.Group(); g.position.set(p[0], 0, p[1]); g.rotation.y = Math.PI; scene.add(g); K.round(W, p[0], p[1], 0.8);
    g.add(mesh(new T.BoxGeometry(0.12, 2.2, 0.12), std("#5a3a22"), 0, 1.1, 0));
    g.add(mesh(new T.BoxGeometry(1.5, 1.9, 0.12), std("#c8a040", { m: 0.7, r: 0.3 }), 0, 2.6, 0));
    var pic = CAST.decal(256, 320, 1.6, function (q, w, h) { q.fillStyle = k ? "#e8a0b8" : "#5a6a8a"; q.fillRect(0, 0, w, h); q.fillStyle = "#f2d8c0"; q.beginPath(); q.arc(w / 2, h * 0.4, 60, 0, 7); q.fill(); q.fillStyle = "#1a1a1a"; q.beginPath(); q.arc(w / 2 - 22, h * 0.38, 7, 0, 7); q.arc(w / 2 + 22, h * 0.38, 7, 0, 7); q.fill(); q.strokeStyle = "#7a2a2a"; q.lineWidth = 6; q.beginPath(); q.arc(w / 2, h * 0.44, 22, 0.3, Math.PI - 0.3); q.stroke(); q.fillStyle = k ? "#c84a8a" : "#8a8a8a"; q.fillRect(w * 0.2, h * 0.65, w * 0.6, h * 0.35); }, true);
    pic.position.set(0, 2.6, 0.07); g.add(pic); frames.push(g);
  });
  var SP = LIFE.catchSetup(scene, {
    fountain: { p: V(-12, 1.4, 8), name: "the fountain" }, statue: { p: V(-18, 1.6, 18), name: "the left statue" }, statue2: { p: V(18, 1.6, 18), name: "the right statue" },
    tower: { p: V(0, 3, -20.5), name: "the Astronomy Tower" }, bench: { p: V(14, 1, -2), name: "the bench" },
  });
  var stC = K.stage(W, {
    at: [0, 16], face: [0, 2, 22], cam: [0, 11, 30, 0, 0, 4],
    choose: LIFE.catchChoose(scene, SP, STORY.CATCH.hogwarts),
    target: function () { return SP.found ? SP.found.position.clone().add(V(0, 0.6, 0)) : V(0, 2, 10); },
    hit: function (i) {
      if ((i === 1 || i === 5 || i === 9) && SP.found) { var j = SP.found; SP.found = null; return LIFE.pop(scene, { j: j }); }
      AUDIO.sfx("place"); return wait(0.4);
    },
    reset: function () { SP.show(false); },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 26, face: Math.PI };
  W.letterSpots = [[-15, 20], [16, 13], [-19, -6], [17, -9], [6, 4]];
  W.hatSpot = [-21, 6];   // the paper pilgrim hat (left over from Thanksgiving!), behind the fountain
  W.setStage = function () {};
  W.objs.frames = frames;
});
