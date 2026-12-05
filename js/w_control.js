// ============================================================================
//  CHAPTER 11 — MISSION CONTROL, AND THE SUN (new to the story)
//  A dark hall of glowing consoles. In the middle, a giant hologram of the real
//  sun (with the new Astrophage on it), little Earth, and Aeolus on its long
//  elliptical path. A second hologram shows Aeolus close up, its heat shield
//  glowing. On the back wall, a calendar of the weeks it takes the sun to heal.
//    A. The Long Ellipse   B. The Solar Flare (math)   C. Molten Heat
//    D. The Astrophage Swarm (battle)   E. The Sun Comes Back
// ============================================================================
KIT.register("control", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("control"), r = C.rng(11), i;
  var B0 = W.B0 = K.base({
    fog: "#060a18", fogNear: 40, fogFar: 120,
    sky: { top: "#02030a", mid: "#060a18", bot: "#0a1020", sunDir: V(0, 1, 0), sun: "#ffffff", sunSize: 0, stars: 0.6 },
    env: ["#4a5a8a", "#1a2238", "#0a0e1a"],
    light: { sky: "#8aa0d8", ground: "#1a1e2e", hemi: 0.55, sun: "#c8d8ff", sunI: 0.45, sunPos: V(10, 40, 20), shadowR: 34 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  W.heightAt = function () { return 0; };
  W.walkable = function (x, z) { return x > -23.5 && x < 23.5 && z > -15 && z < 20; };
  var ground = W.ground = mesh(new T.PlaneGeometry(52, 40), std("#141a2a", { r: 0.5, m: 0.3 }), 0, -0.06, 2); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  W.floors = [ground];
  var B = K.Batch({ r: 0.5 });
  for (var x0 = -24; x0 < 24; x0 += 2) for (var z0 = -16; z0 < 20; z0 += 2) B.add(new T.BoxGeometry(1.96, 0.05, 1.96), V(x0 + 1, 0, z0 + 1), null, 1, (x0 + z0) % 4 ? "#1a2034" : "#161c2e");
  B.add(new T.BoxGeometry(48.6, 12, 0.4), V(0, 6, -16.2), null, 1, "#10162a");
  [-24.2, 24.2].forEach(function (x) { B.add(new T.BoxGeometry(0.4, 12, 36), V(x, 6, 2), null, 1, "#121830"); });
  // the projector rings in the middle of the floor
  B.add(new T.CylinderGeometry(5.2, 5.6, 0.4, 48), V(-2, 0.2, -4), null, 1, "#2a3450");
  // two curved rows of consoles
  [[11, 9], [15.5, 11]].forEach(function (row) {
    for (var k = 0; k < row[1]; k++) {
      if (k === (row[1] - 1) / 2) continue;
      var a = -0.95 + k / (row[1] - 1) * 1.9, cx = -2 + Math.sin(a) * row[0], cz = -4 + Math.cos(a) * row[0];
      B.add(new T.BoxGeometry(1.8, 0.9, 0.9), V(cx, 0.45, cz), [0, a, 0], 1, "#2a3248");
      K.box(W, cx, cz, 1.6, 1.6);
    }
  });
  scene.add(B.build());
  // console screens (glowing charts) on every desk
  var chartTex = K.paint(256, 160, function (g, w, h) { g.fillStyle = "#06122a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3a8aff"; g.lineWidth = 3; g.beginPath(); for (var x = 0; x < w; x += 8) g.lineTo(x, h / 2 + Math.sin(x * 0.07) * 30 + Math.sin(x * 0.21) * 10); g.stroke(); g.strokeStyle = "#ffb050"; g.beginPath(); for (x = 0; x < w; x += 8) g.lineTo(x, h * 0.75 - x * 0.2); g.stroke(); g.fillStyle = "#7ad8ff"; g.font = "600 18px monospace"; g.fillText("AEOLUS T+", 10, 22); });
  [[11, 9], [15.5, 11]].forEach(function (row) {
    for (var k = 0; k < row[1]; k++) {
      if (k === (row[1] - 1) / 2) continue;
      var a = -0.95 + k / (row[1] - 1) * 1.9, cx = -2 + Math.sin(a) * row[0], cz = -4 + Math.cos(a) * row[0];
      var scr = new T.Mesh(new T.PlaneGeometry(1.5, 0.9), new T.MeshBasicMaterial({ map: chartTex })); scr.position.set(cx - Math.sin(a) * 0.3, 1.45, cz - Math.cos(a) * 0.3); scr.rotation.y = a + Math.PI; scr.rotation.x = 0; scene.add(scr);
      scr.lookAt(cx * 3, 1.2, cz * 3); scr.rotateY(Math.PI);
    }
  });
  // controllers at their desks
  var crew = [];
  for (i = 0; i < 6; i++) {
    var a2 = -0.8 + i * 0.32, p = TEAM.buildPerson({ hair: ["messy", "bun", "long", "messy", "curls", "long"][i], hairColor: ["#2a1a14", "#c8a46a", "#1a1210", "#8a5a2a", "#2a1a14", "#5a3a22"][i], top: ["#3a4a6a", "#e8e8ec", "#2a5a4a", "#5a3a6a", "#e8e8ec", "#3a3a4a"][i], skin: ["#f0d0b0", "#e0b08a", "#a8704a", "#f6cfae", "#7a4a30", "#c8946a"][i], eyes: "#2a1a10", scale: 1.15 });
    p.position.set(-2 + Math.sin(a2) * 12.2, 0, -4 + Math.cos(a2) * 12.2); p.rotation.y = a2 + Math.PI; scene.add(p); crew.push(p);
  }
  // the big wall screens
  var wall = K.picture(14, 4.4, 1024, 322, function (g, w, h) {
    g.fillStyle = "#04081a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1a3a6a"; g.lineWidth = 2; for (var x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = "#ffd36b"; g.font = "700 34px Fredoka"; g.textAlign = "left"; g.fillText("WEEKS SINCE THE TAUMOEBA WERE RELEASED", 24, 46);
  }, { basic: true });
  wall.position.set(-1, 8.6, -15.95); scene.add(wall);
  var title = K.sign("AEOLUS MISSION CONTROL", { w: 10, tw: 1024, th: 112, size: 64, bg: "#0a1430", color: "#7ad8ff" }); title.position.set(-1, 11.4, -15.95); scene.add(title);
  // ---- the hologram: the sun, Earth, and Aeolus on its ellipse
  var SX = -6, SY = 6.4, SZ = -4;
  var sun = CAST.buildSun(2.4); sun.position.set(SX, SY, SZ); scene.add(sun); sun.userData.setDim(1);
  var sunLight = new T.PointLight("#ffb050", 1.2, 40, 1.4); sunLight.position.copy(sun.position); scene.add(sunLight);
  var beam = new T.Mesh(new T.CylinderGeometry(4.4, 4.8, SY, 40, 1, true), new T.MeshBasicMaterial({ color: "#3a8aff", transparent: true, opacity: 0.05, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); beam.position.set(-2, SY / 2, -4); scene.add(beam);
  var earth = mesh(new T.SphereGeometry(0.55, 32, 20), std("#3a7ad8", { e: "#1a3a8a", ei: 0.5 }), 0, 0, 0); scene.add(earth);
  var EA = 9, EB = 6.2, EC = Math.sqrt(EA * EA - EB * EB), TILT = 0.32;
  function ell(u) { var p = V(SX + EC + Math.cos(u) * EA, 0, Math.sin(u) * EB); var y = p.z * Math.sin(TILT); p.z = p.z * Math.cos(TILT); return V(p.x, SY + y, SZ + p.z); }
  earth.position.copy(ell(0)).add(V(0.9, 0, 0));
  var orbitPts = []; for (i = 0; i <= 96; i++) orbitPts.push(ell(i / 96 * Math.PI * 2));
  var orbit = new T.Line(new T.BufferGeometry().setFromPoints(orbitPts), new T.LineBasicMaterial({ color: "#5a8acf", transparent: true, opacity: 0.35 })); scene.add(orbit);
  var aeolus = CAST.buildAeolus(); aeolus.scale.setScalar(0.32); scene.add(aeolus);
  var aU = 0;
  function placeAeolus(u) { aU = u; aeolus.position.copy(ell(u)); aeolus.lookAt(sun.position); }
  placeAeolus(0);
  var stars = C.field({ n: 220, r: 18, y0: 0, y1: 14, size: 0.12, color: "#cfe0ff", wander: 0.02, pulse: true }); stars.position.set(-2, 0, -4); scene.add(stars); K.tickable(W, stars);
  W.ticks.push(function (t, dt) {
    sun.userData.tick(t); earth.rotation.y += dt * 0.4; beam.material.opacity = 0.05 + Math.sin(t * 2) * 0.012;
    crew.forEach(function (c, k) { c.userData.mode = (Math.sin(t * 0.5 + k) > 0.6) ? "cheer" : "idle"; CAST.animate(c, dt); });
  });

  // ======================================================================== A. the long ellipse: twelve burns, each lights one dash of the path
  var dashes = [];
  for (i = 0; i < 12; i++) {
    var u0 = i / 12 * Math.PI, u1 = (i + 0.8) / 12 * Math.PI, pts = [];
    for (var s = 0; s <= 6; s++) pts.push(ell(C.lerp(u0, u1, s / 6)));
    var tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, 0.08, 6, false), new T.MeshBasicMaterial({ color: "#ffd36b", transparent: true, opacity: 0 }));
    tube.userData.u = (i + 1) / 12 * Math.PI; tube.userData.mid = ell((u0 + u1) / 2); scene.add(tube); dashes.push(tube);
  }
  var stA = K.reveal(W, {
    items: dashes, at: [-1, 6], face: [-1, 6, -4], cam: [-1, 9.6, 12.4, -1, 5.8, -4], target: function (k) { return dashes[k % 12].userData.mid.clone(); }, color: "#ffd36b", sfx: "whoosh", dur: 0.8,
    on: function (it, k) { it.material.opacity = k; },
    off: function (it) { it.material.opacity = 0; },
    onHit: function (k) { var from = aU, to = Math.min(k, 12) / 12 * Math.PI; tw(0.8, function (q) { placeAeolus(C.lerp(from, to, q)); }); C.burst(scene, aeolus.position, { color: "#9ad8ff", n: 30, speed: 2, grav: 0 }); },
    reset: function () { placeAeolus(0); }, done: function () { placeAeolus(Math.PI); },
  });
  // ======================================================================== B. the solar flare (math): four correcting burns
  var flare = C.glowSprite("#ff7a2a", 7, 0); flare.position.set(SX + 2.6, SY + 1.4, SZ + 1); scene.add(flare);
  var burns = [0, 1, 2, 3].map(function (k) { var lb = K.label("BURN " + (k + 1) + " ✓", "#7aff9a", 2.2); lb.position.copy(ell(Math.PI + 0.3 + k * 0.45)).add(V(0, 1.1, 0)); scene.add(lb); return lb; });
  var stB = K.reveal(W, {
    items: burns, at: [-1, 6], face: [-1, 6, -4], cam: [-2, 8.6, 10, -3, 6, -4], lift: 0, color: "#7aff9a", sfx: "ignite",
    begin: function () { AUDIO.sfx("roar"); flare.material.opacity = 0.9; return tw(1.4, function (k) { flare.scale.setScalar(4 + k * 6); flare.material.opacity = 0.9 * (1 - k * 0.6); }); },
    onHit: function (k) { placeAeolus(Math.PI + Math.min(4, k) * 0.25); C.burst(scene, aeolus.position, { color: "#9ad8ff", n: 60, speed: 3, grav: 0 }); },
    reset: function () { flare.material.opacity = 0; }, done: function () { flare.material.opacity = 0; placeAeolus(Math.PI + 1.0); },
  });
  // ======================================================================== C. molten heat: Aeolus close up; twelve shield tiles cool from red to blue
  var CX = 15, CY = 3.4, CZ = -7;
  var pad2 = mesh(new T.CylinderGeometry(2.4, 2.6, 0.3, 32), std("#2a3450", { m: 0.5 }), CX, 0.15, CZ); scene.add(pad2); K.round(W, CX, CZ, 2.6);
  var big = CAST.buildAeolus(); big.scale.setScalar(1.6); big.position.set(CX, CY, CZ); scene.add(big);
  var heatGlow = C.glowSprite("#ff6a2a", 7, 0.7); heatGlow.position.set(CX, CY, CZ + 2); scene.add(heatGlow);
  var tiles = [];
  var TP = [[0, 0]]; for (i = 0; i < 4; i++) TP.push([Math.cos(i / 4 * 6.28 + 0.4) * 0.62, Math.sin(i / 4 * 6.28 + 0.4) * 0.62]); for (i = 0; i < 7; i++) TP.push([Math.cos(i / 7 * 6.28) * 1.28, Math.sin(i / 7 * 6.28) * 1.28]);
  TP.forEach(function (p) { var tl = mesh(new T.CircleGeometry(0.36, 6), new T.MeshStandardMaterial({ color: "#ff6a2a", emissive: "#ff4a10", emissiveIntensity: 1.4, roughness: 0.4, metalness: 0.6 }), CX + p[0], CY + p[1], CZ + 1.76); scene.add(tl); tiles.push(tl); });
  var stC = K.reveal(W, {
    items: tiles, at: [CX - 0.4, -0.6], face: [CX, CY, CZ], cam: [CX - 1.2, 4.6, 2.8, CX, CY, CZ], lift: 0, color: "#9ad8ff", sfx: "splash",
    on: function (it, k) { it.material.color.setRGB(C.lerp(1, 0.35, k), C.lerp(0.42, 0.7, k), C.lerp(0.16, 1, k)); it.material.emissive.setRGB(C.lerp(1, 0.1, k), C.lerp(0.29, 0.3, k), C.lerp(0.06, 0.6, k)); },
    off: function (it) { it.material.color.set("#ff6a2a"); it.material.emissive.set("#ff4a10"); },
    onHit: function (k) { heatGlow.material.opacity = Math.max(0.05, 0.7 - k * 0.06); }, reset: function () { heatGlow.material.opacity = 0.7; }, done: function () { heatGlow.material.opacity = 0.05; },
  });
  // ======================================================================== D. the Astrophage swarm: tap the glowing cluster
  var clusters = [];
  for (i = 0; i < 12; i++) {
    var th = -1.05 + (i % 4) * 0.7, ph = -0.75 + Math.floor(i / 4) * 0.75;
    var cl = new T.Group(); cl.position.set(SX + Math.sin(th) * Math.cos(ph) * 2.45, SY + Math.sin(ph) * 2.45, SZ + Math.cos(th) * Math.cos(ph) * 2.45); scene.add(cl);
    var dk = new T.Sprite(new T.SpriteMaterial({ map: CORE.glowTex, color: "#1a0602", transparent: true, depthWrite: false, opacity: 0.95 })); dk.scale.set(1.2, 1.2, 1); cl.add(dk);
    for (var q = 0; q < 5; q++) { var bit = mesh(new T.SphereGeometry(0.07, 6, 5), std("#2a0a04"), (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, 0.1); cl.add(bit); }
    cl.userData.dk = dk; clusters.push(cl);
  }
  var wk = K.whack(W, clusters, { label: "Tap the GLOWING patch of Astrophage!", again: "Not that one! Find the glowing patch!", r: 0.5, color: "#7aff9a", gs: 1.8 });
  var stD = K.stage(W, {
    at: [-4, 6], face: [SX, SY, SZ], cam: [-3.6, 7.2, 5.4, SX, SY, SZ],
    choose: wk.choose,
    target: function () { return wk.current ? wk.current.it.position.clone() : sun.position.clone(); },
    hit: function () {
      var cq = wk.current; AUDIO.sfx("slurp"); C.burst(scene, cq.it.position, { color: "#7aff9a", n: 70, speed: 3, grav: 0 });
      return tw(0.7, function (k) { cq.it.scale.setScalar(Math.max(0.01, 1 - k)); }).then(function () { cq.it.visible = false; });
    },
    reset: function () { wk.reset(); clusters.forEach(function (c) { c.visible = true; c.scale.setScalar(1); }); },
    done: function () { wk.finish(); clusters.forEach(function (c) { c.visible = false; }); },
  });
  // ======================================================================== E. the sun comes back: twelve weeks on the calendar
  var weeks = [];
  for (i = 0; i < 12; i++) {
    var wkT = K.picture(1.9, 1.3, 192, 132, (function (k) { return function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ffe08a"); gr.addColorStop(1, "#ff9a3a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#4a2a0a"; g.font = "700 30px Fredoka"; g.textAlign = "center"; g.fillText("WEEK", w / 2, 50); g.font = "800 48px Fredoka"; g.fillText(String(k + 1), w / 2, 104); }; })(i), { basic: true });
    wkT.position.set(-7.7 + (i % 6) * 2.15, 9.2 - Math.floor(i / 6) * 1.5 - 0.6, -15.9); scene.add(wkT); weeks.push(wkT);
  }
  var hemi0 = W.B0.L.hemi.intensity;
  var stE = K.reveal(W, {
    items: weeks, at: [-1, 5], face: [-1, 6, -16], cam: [-1, 6.8, 10.6, -2, 7, -10], lift: 0, color: "#ffd36b", sfx: "bell",
    onHit: function (k) { var d = Math.max(0.03, 1 - k / 11); tw(0.8, function (q) { sun.userData.setDim(C.lerp(sun.userData.mat.uniforms.dim.value, d, q)); }); sunLight.intensity = 1.2 + (1 - d) * 2.5; W.B0.L.hemi.intensity = hemi0 + (1 - d) * 0.35; },
    reset: function () { sun.userData.setDim(1); sunLight.intensity = 1.2; W.B0.L.hemi.intensity = hemi0; },
    done: function () { sun.userData.setDim(0.03); sunLight.intensity = 3.7; W.B0.L.hemi.intensity = hemi0 + 0.35; },
  });
  W.stages = [stA, stB, stC, stD, stE];
  W.spawn = { x: 0, z: 17, face: Math.PI };
  W.letterSpots = [[-20, -12], [20, -12], [-21, 14], [21, 15], [8, 2], [-14, 4], [2, 17.5]];
  W.hatSpot = [21, -2];
  W.setStage = function (s) { if (s < 4) { sun.userData.setDim(1); } };
  W.look = { bloom: 0.75, vig: 0.42 };
  W.objs = { sun: sun, aeolus: aeolus, big: big, earth: earth, ell: ell, placeAeolus: placeAeolus, clusters: clusters, weeks: weeks };
  return W;
});
