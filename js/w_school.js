// ============================================================================
//  CHAPTER 2 — BASIS SCOTTSDALE (reused from Tangled Times, plus a playground)
//  A dollhouse school: the hallway, the library, the science lab, the math
//  room, the cafeteria, and the basement with the six doors.
//    A. Kuromi in the Library: stand the toppled books back up.
//    B. The Woman at the Chalkboard: draw John Glenn's orbit, piece by piece.
//    C. The Wobbly Doors: steady each rippling door until one opens.
// ============================================================================
KIT.register("school", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("school"), r = C.rng(11);
  var B0 = K.base({
    fog: "#e8e0d0", fogNear: 60, fogFar: 160,
    sky: { top: "#5a9ae8", mid: "#bfe0ff", bot: "#f4eee0", sunDir: V(0.4, 0.6, -0.5), sun: "#fff3c4", sunSize: 1 },
    env: ["#bfe0ff", "#f4eee0", "#a89a88"],
    light: { sky: "#fff4e0", ground: "#a89070", hemi: 0.62, sun: "#fff4dc", sunI: 0.95, sunPos: V(10, 40, 25), shadowR: 40 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky); W.look = { bloom: 0.22, vig: 0.3 };
  W.heightAt = function () { return 0; };
  W.walkable = function (x, z) { if (z >= 11.5) return x > -22 && x < 24 && z < 30; return x > -23.5 && x < 41.5 && z > -10.4 && !(x > 26.3 && x < 27.7 && (z < 3.2 || z > 8.6)); };
  var ground = W.ground = mesh(new T.PlaneGeometry(200, 200), std("#8a8a82", { r: 1 }), 0, -0.12, 0); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  var B = K.Batch({ r: 0.85 });
  // the hallway floor (speckled tiles), and the rooms
  for (var i = 0; i < 42; i++) for (var j = 0; j < 7; j++) B.add(new T.BoxGeometry(1.18, 0.1, 1.18), V(-24 + i * 1.2 + 0.6, -0.05, 3.6 + j * 1.2), null, 1, (i + j) % 2 ? "#d8d2c4" : "#cbc4b4");
  K.room(B, W, { x: -17, z: -4, w: 14, d: 14, floor: "#a8784a", floor2: "#9a6c42", wall: "#e8dcc4", right: false });
  K.room(B, W, { x: -4, z: -4, w: 12, d: 14, floor: "#e8e8ec", floor2: "#d8dce4", wall: "#dfe8e4", left: false, right: false });
  K.room(B, W, { x: 8, z: -4, w: 12, d: 14, floor: "#c8b490", floor2: "#bca884", wall: "#f0e4c8", left: false, right: false });
  K.room(B, W, { x: 20, z: -4, w: 12, d: 14, floor: "#e0d0b0", floor2: "#d4c4a4", wall: "#f4e8cc", left: false });
  // room dividers (half walls, so you can see in)
  [-10, 2, 14].forEach(function (x) { B.add(new T.BoxGeometry(0.3, 3.4, 9), V(x, 1.7, -6.5), null, 1, "#e8dcc4"); K.box(W, x, -6.5, 0.6, 9); });
  // the hallway's far wall with lockers, and the trophy case
  B.add(new T.BoxGeometry(0.3, 3.4, 9), V(-24, 1.7, 7.5), null, 1, "#e8dcc4"); K.box(W, -24, 7.5, 0.6, 9);
  for (i = 0; i < 6; i++) { B.add(new T.BoxGeometry(0.5, 2.2, 0.9), V(-23.6, 1.1, 4.5 + i * 0.95), null, 1, ["#3a6ac8", "#3a5ab8"][i % 2]); }
  // the basement (bricks, concrete, pipes), through the stairwell at the end of the hall
  for (i = 0; i < 12; i++) for (j = 0; j < 18; j++) B.add(new T.BoxGeometry(1.18, 0.1, 1.18), V(28 + i * 1.2 + 0.6, -0.05, -10.6 + j * 1.2 + 0.6), null, 1, (i + j) % 2 ? "#7a7672" : "#6e6a66");
  for (var row = 0; row < 9; row++) for (var k = 0; k < 16; k++) B.add(new T.BoxGeometry(0.86, 0.36, 0.3), V(28.4 + k * 0.9 + (row % 2 ? 0.45 : 0), 0.2 + row * 0.4, -11), null, 1, ["#8a4a3a", "#7a4232", "#944f3c", "#6e3a2e"][(row * 7 + k * 3) % 4]);
  B.add(new T.BoxGeometry(0.3, 3.6, 7.5), V(27, 1.8, -0.6), null, 1, "#8a4a3a"); B.add(new T.BoxGeometry(0.3, 3.6, 3), V(27, 1.8, 10.2), null, 1, "#8a4a3a");
  B.add(new T.BoxGeometry(0.3, 3.6, 22), V(42, 1.8, 0.5), null, 1, "#8a4a3a"); K.box(W, 42, 0.5, 0.6, 22);
  for (i = 0; i < 3; i++) B.add(new T.CylinderGeometry(0.1, 0.1, 14, 10), V(35, 3.2 - i * 0.3, -10.5 + i * 0.25), [0, 0, Math.PI / 2], 1, "#8a8a90");
  B.add(new T.BoxGeometry(1.6, 1.1, 1), V(40.5, 0.55, 8), null, 1, "#4a6a4a"); K.box(W, 40.5, 8, 1.6, 1);   // the old generator
  // library: tall shelves, reading tables, a panoramic painting of Rome
  for (i = 0; i < 4; i++) K.shelf(B, W, -21.5 + i * 3.3, -10.3, 3, 3.0, 0, r);
  K.shelf(B, W, -23.3, -4, 4, 2.8, Math.PI / 2, r);
  K.table(B, W, -17, -1.5, 3, 1.4, 0.75, "#8a5a34"); K.chair(B, -18, -0.5, 0); K.chair(B, -16, -0.5, 0);
  // science lab: lab benches, a sink, posters
  K.table(B, W, -6.5, -7.5, 4, 1.2, 0.9, "#2a2a30"); K.table(B, W, -1.5, -7.5, 4, 1.2, 0.9, "#2a2a30"); K.table(B, W, -4, -2, 4, 1.2, 0.9, "#2a2a30");
  B.add(new T.BoxGeometry(0.9, 0.4, 0.6), V(-1.3, 1.1, -7.5), null, 1, "#5a5e66");   // the lead box
  // math room: desks in rows
  for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) { K.table(B, W, 5 + i * 3, -3 + j * 2.6, 1.4, 0.9, 0.7, "#c8a070"); K.chair(B, 5 + i * 3, -2.3 + j * 2.6, Math.PI); }
  // cafeteria: long tables with trays
  for (i = 0; i < 2; i++) { K.table(B, W, 20, -8 + i * 4.5, 8, 1.3, 0.75, "#d8d0c0"); for (j = 0; j < 6; j++) B.add(new T.BoxGeometry(0.6, 0.04, 0.4), V(17.2 + j * 1.1, 0.8, -8 + i * 4.5), null, 1, ["#e86a4a", "#4ab8e8", "#f0c040"][j % 3]); }
  // the cactus in a cowboy hat (outside the music room), a propeller by the trophy case
  K.addCactus(B, -22.5, 10.5, 0.5); K.round(W, -22.5, 10.5, 0.6);
  B.add(new T.BoxGeometry(0.18, 2.2, 0.12), V(-2, 1.1, 11.7), [0, 0, 0.15], 1, "#8a5a2a");
  B.add(new T.CylinderGeometry(1.1, 1.1, 0.03, 20), V(4.5, 0.02, 9.5), null, 1, "#3a7ab0");   // the seawater puddle
  scene.add(B.build());
  // ---- things that move or glow
  var star = mesh(new T.ConeGeometry(0.2, 0.05, 5), std("#ff8a3a"), 4.2, 0.06, 9.3); scene.add(star);
  C.put(scene, mesh(new T.CircleGeometry(1.1, 24), new T.MeshStandardMaterial({ color: "#4a9ad8", transparent: true, opacity: 0.6, roughness: 0.05 }), 4.5, 0.04, 9.5)).rotation.x = -Math.PI / 2;
  // the Spelling Bee poster on a stand in the hall
  var stand = new T.Group(); stand.position.set(-3, 0, 4.2); scene.add(stand); K.box(W, -3, 4.2, 2.2, 0.5);
  stand.add(mesh(new T.BoxGeometry(2.4, 1.8, 0.1), std("#6a4a2a"), 0, 1.6, 0));
  var poster = K.sign("ALL-SCHOOL\nSPELLING BEE\nDec. 8", { w: 2.1, tw: 512, th: 400, size: 70, color: "#3a1a6a", bg: "#ffe68a" }); poster.position.set(0, 1.6, 0.06); stand.add(poster);
  var stache = CAST.decal(256, 128, 0.35, function (g, w, h) { g.strokeStyle = "#111"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(w / 2, h / 2); g.bezierCurveTo(w * 0.35, h * 0.2, w * 0.15, h * 0.8, w * 0.05, h * 0.4); g.moveTo(w / 2, h / 2); g.bezierCurveTo(w * 0.65, h * 0.2, w * 0.85, h * 0.8, w * 0.95, h * 0.4); g.stroke(); });
  stache.position.set(0.7, 1.15, 0.08); stache.visible = false; stand.add(stache);
  var deco = [K.sign("READING IS\nMAGIC", { w: 1.8, tw: 512, th: 300, size: 64, bg: "#c8e8ff" }), K.sign("Our Solar System", { w: 2.2, tw: 512, th: 200, size: 52, bg: "#1a2a4a", color: "#ffe68a" }), K.sign("CAFETERIA\nToday: Quiche!", { w: 2.2, tw: 512, th: 300, size: 56, bg: "#ffd0b0" })];
  deco[0].position.set(-17, 2.6, -10.8); deco[1].position.set(-4, 2.6, -10.8); deco[2].position.set(20, 2.6, -10.8); deco.forEach(function (d) { scene.add(d); });
  var stairs = K.sign("BASEMENT ▸", { w: 1.6, tw: 512, th: 160, size: 70, bg: "#2a2a30", color: "#ffd36b" }); stairs.position.set(26.8, 2.8, 5.9); stairs.rotation.y = -Math.PI / 2; scene.add(stairs);
  // ceiling lights (glows), and a warm light in the basement
  for (i = 0; i < 6; i++) { var gl = C.glowSprite("#fff8e0", 3, 0.25); gl.position.set(-20 + i * 8, 3.6, 7); scene.add(gl); }
  var bl = new T.PointLight("#ffd8a0", 1.2, 18, 2); bl.position.set(35, 3, 0); scene.add(bl);
  // the lab: the glowing tube, the lead box lid, a haze of smoke
  var tube = new T.Group(); tube.position.set(-6.5, 1.0, -7.5); scene.add(tube);
  tube.add(mesh(new T.CylinderGeometry(0.06, 0.06, 0.3, 12), new T.MeshStandardMaterial({ color: "#c8fff0", transparent: true, opacity: 0.5, roughness: 0.05 })));
  var tglow = C.glowSprite("#7affd0", 1.4, 0.9); tube.add(tglow); var tl = new T.PointLight("#7affd0", 1.2, 6, 2); tube.add(tl);
  var smoke = C.field({ n: 50, r: 4, y0: 0.3, y1: 3, size: 1.6, color: "#d8dce4", wander: 0.3, tex: C.smokeTex, normal: true, op: 0.35 }); smoke.position.set(-4, 0, -5); scene.add(smoke); K.tickable(W, smoke);
  W.ticks.push(function (t) { tglow.material.opacity = 0.7 + Math.sin(t * 3) * 0.2; });

  // ---- the six doors in the basement
  var DOORS = [["#c8ccd8", "The Arithmancy Door"], ["#2a6ad8", "The Star Laboratory"], ["#1a1a1e", "Ravenskill"], ["#f2eee4", "The Birch Door"], ["#ffd84a", "Pikachu's World"], ["#4a2a8a", "The Space Between"]];
  var doors = DOORS.map(function (d, i) {
    var g = new T.Group(); g.position.set(30 + i * 2.4, 0, -10.6); scene.add(g);
    g.add(mesh(new T.BoxGeometry(2.0, 3.3, 0.25), std("#3a3430", { r: 0.8 }), 0, 1.65, 0));
    var hinge = new T.Group(); hinge.position.set(-0.8, 0, 0.15); g.add(hinge);
    var mat = std(d[0], { r: 0.5, m: i === 0 ? 0.8 : 0.1, e: d[0], ei: 0.25 });
    var leaf = mesh(new T.BoxGeometry(1.6, 3.0, 0.12), mat, 0.8, 1.55, 0); hinge.add(leaf);
    var glow = C.glowSprite(d[0] === "#1a1a1e" ? "#4a9a4a" : d[0], 4, 0.4); glow.position.set(0, 1.6, 0.5); g.add(glow);
    var light = new T.Mesh(new T.PlaneGeometry(1.5, 2.9), new T.MeshBasicMaterial({ color: "#fff6d0", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); light.position.set(0, 1.55, 0.1); g.add(light);
    return { g: g, hinge: hinge, mat: mat, glow: glow, base: new T.Color(d[0]), wob: 1, light: light, name: d[1] };
  });
  var mixC = new T.Color();
  W.ticks.push(function (t) {
    doors.forEach(function (d, i) {
      var w = d.wob;
      d.g.scale.set(1 + Math.sin(t * 2.2 + i) * 0.04 * w, 1 + Math.sin(t * 1.7 + i * 2) * 0.05 * w, 1);
      d.g.rotation.z = Math.sin(t * 1.3 + i) * 0.04 * w;
      mixC.copy(d.base).lerp(doors[(i + 1) % 6].base, (0.5 + 0.5 * Math.sin(t * 0.9 + i)) * 0.6 * w);
      d.mat.color.copy(mixC); d.mat.emissive.copy(mixC);
      d.glow.material.opacity = 0.25 + 0.2 * w + Math.sin(t * 3 + i) * 0.1 * w;
    });
  });
  W.vivid.add(scene);

  // ======================================================================== A. the library
  var books = [];
  for (i = 0; i < 10; i++) {
    var bk = mesh(new T.BoxGeometry(0.36, 0.5, 0.12), std(K.BOOKC[i % K.BOOKC.length], { r: 0.7 }));
    var lie = { p: V(-21 + i * 0.85, 0.07, -7.2 + (i % 2) * 0.3), r: [Math.PI / 2, 0, 0.3 * (i % 3 - 1)] };
    var home = { p: V(-20.6 + i * 0.6, 1.0 + (i >= 5 ? 0.55 : 0) * 0, -9.7), r: [0, 0, 0] };
    home.p.set(-21.8 + (i % 5) * 0.55 + (i >= 5 ? 3.3 : 0), 0.95, -9.9);
    bk.userData = { lie: lie, home: home }; scene.add(bk); books.push(bk);
  }
  function placeBook(b, k) { var L = b.userData.lie, H = b.userData.home; b.position.lerpVectors(L.p, H.p, k); b.position.y += Math.sin(k * Math.PI) * 1.2; b.rotation.set(C.lerp(L.r[0], 0, k), 0, C.lerp(L.r[2], 0, k)); }
  var stA = K.stage(W, {
    at: [-17.5, -3.2], face: [-19.5, 1, -9.5], cam: [-15.4, 5.4, 2.6, -19.4, 0.6, -8.6],
    target: function (i) { return books[i].position.clone(); },
    hit: function (i) {
      var b = books[i - 1]; AUDIO.sfx("place");
      return tw(0.8, function (k) { placeBook(b, k); }, C.easeOut).then(function () { C.burst(scene, b.position, { color: "#ffe68a", n: 30, speed: 4 }); });
    },
    reset: function () { books.forEach(function (b) { placeBook(b, 0); }); },
    done: function () { books.forEach(function (b) { placeBook(b, 1); }); },
  });

  // ======================================================================== B. recess rumble: the playground
  var PG = K.Batch({ r: 0.85 });
  for (var pi = 0; pi < 24; pi++) for (var pj = 0; pj < 9; pj++) PG.add(new T.BoxGeometry(1.95, 0.06, 1.95), V(-21 + pi * 2, 0.0, 13 + pj * 2), null, 1, (pi * 3 + pj * 7) % 5 ? "#7ab85a" : "#6aa84a");
  PG.add(new T.BoxGeometry(8, 0.05, 6), V(8, 0.04, 21), null, 1, "#d8b080");   // the sandbox
  // the slide, the swings, the climbing frame
  PG.add(new T.BoxGeometry(1.4, 3, 1.4), V(-10, 1.5, 22), null, 1, "#e85a4a"); PG.add(new T.BoxGeometry(1.2, 0.12, 5), V(-10, 1.6, 19.4), [-0.55, 0, 0], 1, "#ffd84a");
  [-1, 1].forEach(function (sx) { PG.add(new T.CylinderGeometry(0.08, 0.08, 3.4, 8), V(-2 + sx * 2.6, 1.7, 24), [0, 0, sx * 0.15], 1, "#3a7ac8"); });
  PG.add(new T.CylinderGeometry(0.08, 0.08, 5.6, 8), V(-2, 3.3, 24), [0, 0, Math.PI / 2], 1, "#3a7ac8");
  for (pi = 0; pi < 3; pi++) for (pj = 0; pj < 3; pj++) PG.add(new T.BoxGeometry(0.08, 0.08, 1.6), V(14 + pi * 0.8, 0.6 + pj * 0.6, 26), null, 1, "#e8a040");
  scene.add(PG.build());
  K.box(W, -10, 22, 1.6, 6); K.box(W, 14.8, 26, 2, 1.8);
  var swings = [];
  [-3.2, -0.8].forEach(function (sx) { var sw = new T.Group(); sw.position.set(sx, 3.3, 24); scene.add(sw); sw.add(mesh(new T.BoxGeometry(0.6, 0.06, 0.3), std("#2a2a2a"), 0, -2.6, 0)); [-0.28, 0.28].forEach(function (rx) { sw.add(mesh(new T.CylinderGeometry(0.01, 0.01, 2.6, 4), std("#8a8a90"), rx, -1.3, 0)); }); swings.push(sw); });
  W.ticks.push(function (t) { swings.forEach(function (sw, k) { sw.rotation.x = Math.sin(t * 1.6 + k) * 0.35; }); });
  var pgSigns = [["SLIDE", -10, 25.4, 0.5], ["SWINGS", -2, 25.8, -0.55], ["SANDBOX", 8, 18, 0.45], ["RECESS", 0, 13.2, -0.5]];   // knocked crooked
  pgSigns.forEach(function (ps) { var sg = K.sign(ps[0], { w: 1.4, tw: 512, th: 128, size: 70, bg: "#ffd0e0", color: "#5a1a3a" }); sg.position.set(ps[1], 2.4, ps[2]); sg.rotation.z = ps[3]; scene.add(sg); });
  LIFE.garden(W, { flowers: { n: 500, x0: -22, x1: 24, z0: 27, z1: 30, colors: ["#ff7ab8", "#ffd84a", "#ffffff"], seed: 5 }, butterflies: { x: 0, z: 20, r: 12, n: 10 }, birds: { x: 0, z: 10 }, clouds: { n: 8, y: 60 } });
  var jumB = LIFE.jumblies(scene, V(0, 0, 20), { n: 10, r: 8 });
  W.ticks.push(function (t, dt) { if (jumB.active) jumB.tick(t, dt); });
  var stB = K.stage(W, {
    at: [0, 14.5], face: [0, 0.6, 21], cam: [3, 7, 9.5, 0, 0.4, 20],
    begin: function () { jumB.reset(); AUDIO.sfx("giggle"); return wait(0.3); },
    choose: LIFE.whackChoose(jumB),
    target: function () { return jumB.current ? jumB.current.j.position.clone().add(V(0, 0.5, 0)) : V(0, 1, 20); },
    hit: function () { return LIFE.pop(scene, jumB.current); },
    reset: function () { jumB.reset(); },
    done: function () { jumB.finish(); jumB.active = false; },
  });

  // ======================================================================== C. the wobbly doors
  var stC = K.stage(W, {
    at: [36, -4.5], face: [36, 1.6, -10.6], cam: [36, 4.8, 4.2, 36, 1.4, -10.2],
    target: function (i) { var d = doors[Math.min(5, i % 6)]; return d.g.position.clone().add(V(0, 1.6, 0.4)); },
    hit: function (i) {
      AUDIO.sfx("hum", i);
      if (i <= 6) { var d = doors[i - 1], w0 = d.wob; C.burst(scene, d.g.position.clone().add(V(0, 1.6, 0.6)), { color: "#" + d.base.getHexString(), n: 40, speed: 5 }); return tw(0.8, function (k) { d.wob = C.lerp(w0, 0.15, k); }); }
      if (i < 10) return tw(0.6, function (k) { doors.forEach(function (d) { d.wob = Math.max(0, d.wob - 0.02); }); });
      // the tenth: the Arithmancy Door swings open
      var A = doors[0]; AUDIO.sfx("portal"); doors.forEach(function (d) { d.wob = 0; });
      return tw(1.4, function (k) { A.hinge.rotation.y = -k * 1.6; A.light.material.opacity = k * 0.9; }, C.easeOut);
    },
    reset: function () { doors.forEach(function (d) { d.wob = 1; }); doors[0].hinge.rotation.y = 0; doors[0].light.material.opacity = 0; },
    done: function () { doors.forEach(function (d) { d.wob = 0.1; }); },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: -12, z: 9, face: Math.PI };
  W.look = { bloom: 0.25, vig: 0.3 };
  W.letterSpots = [[-20, 8], [-4, -4.5], [10, 6], [22, -3], [33, 6], [-16, 26]];
  W.hatSpot = [20, 28];   // the flying goggles, under the climbing frame
  W.setStage = function () {};
  W.reset = function () { stache.visible = false; };
  W.objs = { stand: stand, stache: stache, tube: tube, doors: doors, smoke: smoke, books: books };
  return W;
});

