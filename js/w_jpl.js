// ============================================================================
//  THE JET PROPULSION LABORATORY, PASADENA (chapter 2, and the finale party)
//  A rainy campus: Officer Gus's guard booth, a striped awning over the gate,
//  the visitor lounge, a parking lot, and Building 264, whose basement is a
//  sunken room open to the sky (like a dollhouse) reached by a long stairwell.
//    gate:  A. The Guard's Bifocals   B. Down the Echoing Stairwell   C. Twenty Empty Chairs
//    party: A. The Sun Piñata         B. The Initiation (lanterns)
// ============================================================================
KIT.register("jpl", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("jpl"), r = C.rng(264), i;
  var B0 = W.B0 = K.base({
    fog: "#8e9aac", fogNear: 45, fogFar: 160,
    sky: { top: "#55657c", mid: "#98a6b8", bot: "#b8c0ca", sunDir: V(0.3, 0.35, -0.7), sun: "#e8eef8", sunSize: 0 },
    env: ["#98a6b8", "#b8c0ca", "#4a4a52"],
    light: { sky: "#c8d4e4", ground: "#4a4a52", hemi: 0.78, sun: "#dde6f0", sunI: 0.6, sunPos: V(-14, 40, 22), shadowR: 44 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  var D = 4.5;   // the basement's depth
  function inPit(x, z) { return x > -11.5 && x < 11.5 && z > -23.5 && z < -10.2; }
  function inSt(x, z) { return x > 8.5 && x < 11.5 && z >= -10.4 && z < 3; }
  W.heightAt = function (x, z) { if (inPit(x, z)) return -D; if (inSt(x, z)) return -D * C.clamp((2.8 - z) / 12.8, 0, 1); return 0; };
  W.walkable = function (x, z) {
    if (inPit(x, z) || inSt(x, z)) return true;
    if (x > -12.6 && x < 12.6 && z > -24.6 && z < -9.4) return false;
    if (x > 7.4 && x < 12.6 && z > -10 && z < 3) return false;
    if (z < -25.5) return false;
    return x > -34 && x < 30 && z < 30;
  };
  // ---- the ground, with a hole for the basement and the stairwell
  var sh = new T.Shape(); sh.moveTo(-200, -200); sh.lineTo(200, -200); sh.lineTo(200, 200); sh.lineTo(-200, 200); sh.lineTo(-200, -200);
  var hole = new T.Path(); [[-12, 24], [-12, 10], [8, 10], [8, -2.8], [12, -2.8], [12, 24], [-12, 24]].forEach(function (p, k) { if (k) hole.lineTo(p[0], p[1]); else hole.moveTo(p[0], p[1]); }); sh.holes.push(hole);
  var gg = new T.ShapeGeometry(sh); gg.rotateX(-Math.PI / 2);
  var ground = W.ground = mesh(gg, std("#8a9a7a", { r: 0.95 }), 0, 0, 0); scene.add(ground);
  var pitFloor = mesh(new T.PlaneGeometry(24, 14), std("#c8c0b0", { r: 0.8 }), 0, -D, -17); pitFloor.rotation.x = -Math.PI / 2; scene.add(pitFloor);
  var stairHit = mesh(new T.PlaneGeometry(4, 13.2), new T.MeshBasicMaterial({ visible: false }), 10, -D / 2, -3.6); stairHit.rotation.x = -Math.PI / 2 - Math.atan2(D, 12.8); scene.add(stairHit);
  W.floors = [stairHit, pitFloor, ground];

  var B = K.Batch({ r: 0.85 });
  // plaza paving and lawns
  for (var px = -24; px < 26; px += 2) for (var pz = -24; pz < 28; pz += 2) {
    if ((px > -13 && px < 13 && pz > -25 && pz < -9) || (px > 7 && px < 13 && pz > -11 && pz < 3)) continue;
    var lawn = Math.abs(px) > 15 || pz > 22, park = px > 13 && pz > 3 && pz < 23;
    if (park) continue;
    B.add(new T.BoxGeometry(1.96, 0.04, 1.96), V(px + 1, 0.02, pz + 1), null, 1, lawn ? ((px + pz) % 4 ? "#6a8a52" : "#64844c") : ((px + pz) % 4 ? "#c8c4bc" : "#bcb8b0"));
  }
  // the parking lot, east
  B.add(new T.BoxGeometry(14, 0.05, 20), V(21, 0.025, 13), null, 1, "#3a3c42");
  for (i = 0; i < 6; i++) B.add(new T.BoxGeometry(0.12, 0.06, 3.4), V(15.2 + i * 2.6, 0.04, 7), null, 1, "#e8e8e0");
  for (i = 0; i < 6; i++) B.add(new T.BoxGeometry(0.12, 0.06, 3.4), V(15.2 + i * 2.6, 0.04, 19), null, 1, "#e8e8e0");
  // the basement: walls, the stairs, the whiteboard, twenty chairs with little desks
  [[0, -23.85, 24, 0.3], [-11.85, -17, 0.3, 14], [11.85, -17, 0.3, 14]].forEach(function (w) { B.add(new T.BoxGeometry(w[2], D, w[3]), V(w[0], -D / 2, w[1]), null, 1, "#e8dcc4"); });
  B.add(new T.BoxGeometry(20, D, 0.3), V(-2, -D / 2, -10.15), null, 1, "#e0d4bc");
  [8.15, 11.85].forEach(function (x) { B.add(new T.BoxGeometry(0.3, D, 13.2), V(x, -D / 2, -3.6), null, 1, "#d8ccb4"); });
  for (i = 0; i < 24; i++) { var sz = 2.8 - i * 0.55 - 0.275, sy = -D * C.clamp((2.8 - (sz + 0.275)) / 12.8, 0, 1); B.add(new T.BoxGeometry(3.4, 0.3, 0.56), V(10, sy - 0.15, sz), null, 1, i % 2 ? "#a8a49c" : "#b4b0a8"); }
  B.add(new T.BoxGeometry(3.4, 0.08, 2), V(10, -D + 0.04, -11.2), null, 1, "#b0aca4");
  for (i = 0; i < 26; i++) { B.add(new T.BoxGeometry(0.06, 1.0, 0.06), V(-12.4 + (i % 13) * 1.9, 0.5, i < 13 ? -9.5 : -24.5), null, 1, "#c8d0d8"); }
  B.add(new T.BoxGeometry(24.6, 0.06, 0.08), V(0, 1.0, -9.5), null, 1, "#c8d0d8"); B.add(new T.BoxGeometry(24.6, 0.06, 0.08), V(0, 1.0, -24.5), null, 1, "#c8d0d8");
  B.add(new T.BoxGeometry(7, 2.4, 0.12), V(-1, -D + 2, -23.6), null, 1, "#fbfbf8"); B.add(new T.BoxGeometry(7.2, 0.12, 0.3), V(-1, -D + 0.75, -23.5), null, 1, "#a8a8b0");
  K.table(B, null, -1, -21.4, 2.4, 1, 0.8, "#8a6a4a");
  var chairs = [];
  for (var row = 0; row < 4; row++) for (var col = 0; col < 5; col++) {
    var cx = -8 + col * 3.4, cz = -19.2 + row * 2.1; chairs.push([cx, cz]);
    B.add(new T.BoxGeometry(1.1, 0.06, 0.6), V(cx, -D + 0.72, cz - 0.5), null, 1, "#d8c8a8");
    [[-0.5, -0.75], [0.5, -0.75], [-0.5, -0.25], [0.5, -0.25]].forEach(function (l) { B.add(new T.BoxGeometry(0.05, 0.72, 0.05), V(cx + l[0], -D + 0.36, cz + l[1]), null, 1, "#6a6a72"); });
    B.add(new T.BoxGeometry(0.5, 0.06, 0.5), V(cx, -D + 0.45, cz + 0.1), null, 1, ["#e85a5a", "#5a8ae8", "#ffc84a", "#5ac87a"][(row + col) % 4]);
    B.add(new T.BoxGeometry(0.5, 0.5, 0.06), V(cx, -D + 0.72, cz + 0.36), null, 1, ["#e85a5a", "#5a8ae8", "#ffc84a", "#5ac87a"][(row + col) % 4]);
  }
  // Building 264 behind, with rows of windows, and the mountains beyond
  B.add(new T.BoxGeometry(46, 11, 6), V(0, 5.5, -29), null, 1, "#d8d0c0");
  for (i = 0; i < 14; i++) for (var fl = 0; fl < 3; fl++) B.add(new T.BoxGeometry(2, 1.6, 0.1), V(-19.5 + i * 3, 2.4 + fl * 3.2, -25.95), null, 1, "#4a5a6a");
  B.add(new T.BoxGeometry(46.4, 0.5, 6.4), V(0, 11.2, -29), null, 1, "#b8b0a0");
  [[-60, -110, 28], [-10, -120, 34], [40, -112, 26], [90, -100, 22]].forEach(function (m) { B.add(new T.SphereGeometry(m[2], 20, 12), V(m[0], -4, m[1]), null, [1.6, 0.8, 1], "#6a7a72"); });
  // the guard booth, the gate with its striped awning, the JPL sign, the visitor lounge
  B.add(new T.BoxGeometry(2.6, 2.4, 2.2), V(-5.6, 1.2, 9.6), null, 1, "#e8e4dc"); B.add(new T.BoxGeometry(3, 0.25, 2.6), V(-5.6, 2.5, 9.6), null, 1, "#2a3a5a"); K.box(W, -5.6, 9.6, 2.8, 2.4);
  B.add(new T.BoxGeometry(2.2, 0.9, 0.08), V(-5.6, 1.6, 10.72), null, 1, "#a8c8e8");
  [-3.4, 3.4].forEach(function (x) { B.add(new T.BoxGeometry(0.5, 3.6, 0.5), V(x, 1.8, 3.5), null, 1, "#8a8a90"); K.box(W, x, 3.5, 0.6, 0.6); });
  for (i = 0; i < 9; i++) B.add(new T.BoxGeometry(0.8, 0.12, 2.6), V(-3.2 + i * 0.8, 3.75 - Math.abs(i - 4) * 0.03, 3.5), [0, 0, 0], 1, i % 2 ? "#f4f0e8" : "#c83a3a");
  B.add(new T.BoxGeometry(9, 1.2, 0.6), V(-10, 0.6, 5.2), null, 1, "#8a7a6a"); K.box(W, -10, 5.2, 9, 0.8);
  B.add(new T.BoxGeometry(7, 4, 5), V(-14.5, 3.6, 12), null, [1, 0.04, 1], "#5a6a7a");
  [[-17.6, 9.8], [-11.4, 9.8], [-17.6, 14.2], [-11.4, 14.2]].forEach(function (p) { B.add(new T.CylinderGeometry(0.12, 0.12, 3.6, 8), V(p[0], 1.8, p[1]), null, 1, "#4a4a52"); K.round(W, p[0], p[1], 0.3); });
  [[-16, 11], [-13, 11]].forEach(function (p) { B.add(new T.BoxGeometry(2, 0.12, 0.6), V(p[0], 0.45, p[1]), null, 1, "#8a5a3a"); });
  // trees: tall palms by the parking lot, oaks around the lawn
  [[-28, 20], [-30, 0], [26, -4], [28, 26], [-28, -14], [22, -16]].forEach(function (p, k) { K.addPalm(B, p[0], 0, p[1], 1.2 + (k % 3) * 0.15, r); });
  [[-22, 26], [-30, 10], [-24, -6], [18, 28], [-6, 28], [24, -12]].forEach(function (p, k) { K.addTree(B, p[0], 0, p[1], 1 + (k % 2) * 0.3, ["#3a6a3a", "#4a7a42", "#2e5a34"], r); });
  scene.add(B.build());
  var sign = K.sign("JET PROPULSION LABORATORY", { w: 8.4, tw: 1024, th: 128, size: 64, bg: "#8a7a6a", color: "#ffffff" }); sign.position.set(-10, 0.85, 5.52); scene.add(sign);
  var s264 = K.sign("264", { w: 3, tw: 256, th: 128, size: 96, bg: "#d8d0c0", color: "#1a2a5a" }); s264.position.set(13, 8.6, -25.9); scene.add(s264);
  var wbTitle = K.sign("WELCOME, MATH CAMPERS!", { w: 6, tw: 1024, th: 128, size: 64, bg: "#fbfbf8", color: "#2a6ad8" }); wbTitle.position.set(-1, -D + 2.7, -23.5); scene.add(wbTitle);
  // parked cars
  [["#e8e8ec", 16.5, 7], ["#3a5a8a", 21.7, 7.2], ["#8a2a2a", 24.3, 19], ["#2a2a2e", 16.5, 19.3], ["#c8a040", 19.1, 19]].forEach(function (c) { var cr = K.car({ color: c[0] }); cr.position.set(c[1], 0, c[2]); cr.rotation.y = c[2] < 12 ? Math.PI : 0; scene.add(cr); K.box(W, c[1], c[2], 2.1, 4.4); });
  // street lamps
  W.lamps = [];
  [[-8, 18], [6, 10], [-18, 4], [14, 0]].forEach(function (p) { K.lamp(scene, p[0], p[1], "#ffd8a0", 3.4); K.round(W, p[0], p[1], 0.3); });
  var basementLight = new T.PointLight("#fff0d8", 0.25, 26, 1.6); basementLight.position.set(0, -1, -17); scene.add(basementLight);

  // ---- the rain (only on the gate day), and puddles
  var rainG = new T.Group(); scene.add(rainG);
  var rain = C.field({ n: 1400, r: 34, y0: -4, y1: 22, size: 0.1, color: "#d8e4f8", op: 0.55, wander: 0.05, vy: -16, vx: -1.5 }); rain.position.set(0, 0, 4); rainG.add(rain); K.tickable(W, rain);
  for (i = 0; i < 9; i++) { var pd = mesh(new T.CircleGeometry(0.8 + r() * 1.1, 24), std("#8a96a8", { m: 0.85, r: 0.05 }), -16 + r() * 32, 0.05, -4 + r() * 28); pd.rotation.x = -Math.PI / 2; pd.scale.x = 1.5; if (W.walkable(pd.position.x, pd.position.z) && !inSt(pd.position.x, pd.position.z)) rainG.add(pd); }

  // ======================================================================== GATE A. the guard's bifocals: Isla's badge, read one line at a time
  var LINES = ["JPL VISITOR", "NAME: ISLA", "GRADE: 3", "PROGRAM: MATH CAMP", "BUILDING: 264", "ROOM: BASEMENT", "DATE: DECEMBER", "ESCORT: NONE", "PARENTS: VISITOR LOUNGE", "UMBRELLA: YES", "FAVORITE NUMBER: 6", "CLEARANCE: CURIOUS"];
  var badge = new T.Group(); badge.position.set(-1.4, 0, 8.6); scene.add(badge); K.round(W, -1.4, 8.6, 0.4);
  badge.add(mesh(new T.BoxGeometry(0.12, 2.2, 0.12), std("#6a6a72", { m: 0.6 }), -1.5, 1.1, 0)); badge.add(mesh(new T.BoxGeometry(0.12, 2.2, 0.12), std("#6a6a72", { m: 0.6 }), 1.5, 1.1, 0));
  badge.add(mesh(new T.BoxGeometry(3.4, 3.6, 0.1), std("#f8f8fc"), 0, 3.6, 0)); badge.add(mesh(new T.BoxGeometry(3.4, 0.55, 0.12), std("#c83a3a"), 0, 5.15, 0.01));
  function lineTex(txt, blur) { return K.paint(512, 64, function (g, w, h) { if (blur) g.filter = "blur(7px)"; g.fillStyle = "#1a2a5a"; g.font = "700 40px Fredoka, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(txt, 12, h / 2); }); }
  var badgeLines = LINES.map(function (txt, k) {
    var g = new T.Group(); g.position.set(0, 4.75 - k * 0.27, 0.08); badge.add(g);
    var fuzzy = new T.Mesh(new T.PlaneGeometry(3.2, 0.4), new T.MeshBasicMaterial({ map: lineTex(txt, true), transparent: true, opacity: 0.6 })); g.add(fuzzy);
    var sharp = new T.Mesh(new T.PlaneGeometry(3.2, 0.4), new T.MeshBasicMaterial({ map: lineTex(txt, false), transparent: true, opacity: 0 })); sharp.position.z = 0.01; g.add(sharp);
    g.userData.f = fuzzy; g.userData.s = sharp; return g;
  });
  var stGA = K.reveal(W, {
    items: badgeLines, at: [-1.2, 12.6], face: [-1.4, 3.6, 8.6], cam: [1.6, 3.8, 16.4, -1.4, 3.4, 8.6], lift: 0, color: "#9ad8ff", sfx: "place",
    on: function (it, k) { it.userData.s.material.opacity = k; it.userData.f.material.opacity = 0.6 * (1 - k); it.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.12); },
    off: function (it) { it.userData.s.material.opacity = 0; it.userData.f.material.opacity = 0.6; it.scale.setScalar(1); },
  });

  // ======================================================================== GATE B. down the echoing stairwell: the lights come on, landing by landing
  var sconces = [];
  for (i = 0; i < 12; i++) {
    var zz = 2.0 - i * 1.08, yy = W.heightAt(10, zz) + 1.9, xx = i % 2 ? 11.66 : 8.34;
    var sc = new T.Group(); sc.position.set(xx, yy, zz); scene.add(sc);
    var bulb = mesh(new T.SphereGeometry(0.16, 12, 8), std("#fff4d8", { e: "#ffd890", ei: 0 }), 0, 0, 0); sc.add(bulb);
    sc.add(mesh(new T.BoxGeometry(0.12, 0.3, 0.3), std("#5a5a62", { m: 0.7 }), (i % 2 ? 0.12 : -0.12), -0.05, 0));
    var gl = C.glowSprite("#ffd890", 1.3, 0); sc.add(gl); sc.userData.b = bulb; sc.userData.g = gl; sconces.push(sc);
  }
  var stairLight = new T.PointLight("#ffd8a0", 0, 18, 1.4); stairLight.position.set(10, -1.5, -3.6); scene.add(stairLight);
  var nLit = 0;
  var stGB = K.reveal(W, {
    items: sconces, at: [6.4, 4.4], face: [10, -2.5, -8], cam: [10.2, 3.4, 7.8, 10, -2.6, -6], lift: 0, color: "#ffd890", sfx: "hum",
    on: function (it, k) { it.userData.b.material.emissiveIntensity = k * 1.6; it.userData.g.material.opacity = k * 0.85; },
    off: function (it) { it.userData.b.material.emissiveIntensity = 0; it.userData.g.material.opacity = 0; },
    onHit: function (i2) { nLit = i2; stairLight.intensity = Math.min(1.6, i2 * 0.14); },
    reset: function () { stairLight.intensity = 0; }, done: function () { stairLight.intensity = 1.6; },
  });

  // ======================================================================== GATE C. twenty empty chairs: a name tag on every desk
  var NAMES = ["AVA", "LEO", "MAYA", "SAM", "ZOE", "OMAR", "LILY", "NOAH", "ELLA", "JUAN", "MEI", "KAI", "RUBY", "ELI", "NORA", "FINN", "ANA", "TEO", "JADE", "MILO"];
  var tags = chairs.map(function (c, k) {
    var g = new T.Group(); g.position.set(c[0], -D + 0.76, c[1] - 0.55); scene.add(g);
    var tent = K.sign(NAMES[k], { w: 0.62, tw: 256, th: 96, size: 60, bg: "#fffaf0", color: ["#c83a3a", "#3a6ac8", "#2a8a4a", "#a85ad8"][k % 4] }); tent.position.y = 0.14; tent.rotation.x = -0.25; g.add(tent);
    return g;
  });
  var stGC = K.reveal(W, { items: tags, at: [-3.4, -11.6], face: [-1, -4.4, -18], cam: [1.2, -0.6, -10.5, -1.6, -4.2, -18.6], lift: 0.3, color: "#ffe68a" });

  // ======================================================================== PARTY: golden hour on the west lawn
  var partyG = new T.Group(); scene.add(partyG);
  var PB = K.Batch({ r: 0.8 });
  [[-20, 19], [-13, 26]].forEach(function (p) { K.table(PB, W, p[0], p[1], 3, 1.4, 0.8, "#f4f0e8"); PB.add(new T.BoxGeometry(3.1, 0.3, 1.5), V(p[0], 0.7, p[1]), null, 1, "#ffb0c8"); });
  PB.add(new T.CylinderGeometry(0.55, 0.6, 0.5, 24), V(-20, 1.1, 19), null, 1, "#fff4d8"); PB.add(new T.CylinderGeometry(0.4, 0.45, 0.4, 24), V(-20, 1.55, 19), null, 1, "#ffd84a");   // the cake
  PB.add(new T.BoxGeometry(0.2, 4.6, 0.2), V(-21.4, 2.3, 11), null, 1, "#8a5a3a"); PB.add(new T.BoxGeometry(0.2, 4.6, 0.2), V(-14.6, 2.3, 11), null, 1, "#8a5a3a"); PB.add(new T.BoxGeometry(7, 0.2, 0.2), V(-18, 4.6, 11), null, 1, "#8a5a3a");
  K.box(W, -21.4, 11, 0.5, 0.5); K.box(W, -14.6, 11, 0.5, 0.5);
  partyG.add(PB.build());
  var BAL = ["#ff5a8a", "#ffd84a", "#5ab8ff", "#7ae0a0", "#c87aff", "#ff9a3a"];
  for (i = 0; i < 26; i++) { var bx = -30 + r() * 22, bz = 8 + r() * 20, by = 2.2 + r() * 2.4; var bl = mesh(new T.SphereGeometry(0.34, 16, 12), std(BAL[i % 6], { r: 0.25, m: 0.1 }), bx, by, bz); bl.scale.y = 1.2; bl.userData.y0 = by; bl.userData.ph = r() * 6; partyG.add(bl); partyG.add(mesh(new T.CylinderGeometry(0.006, 0.006, by, 4), std("#ffffff"), bx, by / 2, bz)); }
  for (i = 0; i < 24; i++) { var fx = -30 + i * 1, fy = 4.2 - Math.sin(i / 23 * Math.PI) * 0.8; var fb = C.glowSprite(BAL[i % 6], 0.7, 0.9); fb.position.set(fx, fy, 27.5); partyG.add(fb); }
  // the sun piñata
  var pin = new T.Group(); pin.position.set(-18, 3.0, 11); partyG.add(pin);
  var pinBody = mesh(new T.SphereGeometry(0.75, 24, 16), std("#ffc83a", { e: "#ff9a20", ei: 0.3, r: 0.6 }), 0, 0, 0); pin.add(pinBody);
  var rays = new T.Group(); pin.add(rays);
  for (i = 0; i < 12; i++) { var ra = mesh(new T.ConeGeometry(0.16, 0.6, 8), std(i % 2 ? "#ff8a3a" : "#ffe14a"), Math.cos(i / 12 * 6.28) * 0.95, Math.sin(i / 12 * 6.28) * 0.95, 0); ra.rotation.z = i / 12 * 6.28 - Math.PI / 2; rays.add(ra); }
  var face = K.sign("☺", { w: 0.9, tw: 128, th: 128, size: 110, bg: "rgba(0,0,0,0)", color: "#a8501a" }); face.material.transparent = true; face.position.z = 0.76; pin.add(face);
  var rope = mesh(new T.CylinderGeometry(0.02, 0.02, 1.2, 6), std("#d8c8a0"), -18, 4.0, 11); partyG.add(rope);
  var candy = new T.Group(); partyG.add(candy);
  for (i = 0; i < 40; i++) { var cd = mesh(new T.BoxGeometry(0.16, 0.08, 0.1), std(BAL[i % 6]), -18 + (r() - 0.5) * 3, 0.05, 11.6 + (r() - 0.5) * 2.4); cd.rotation.y = r() * 3; candy.add(cd); }
  var swing = 0, hits = 0;
  var stPA = K.stage(W, {
    at: [-18, 15.4], face: [-18, 2.8, 11], cam: [-15.2, 3.6, 20.6, -18, 2.6, 11],
    target: function () { return pin.position.clone(); },
    hit: function (i2) {
      hits = i2; swing = 1; AUDIO.sfx("boing"); C.burst(scene, pin.position, { color: BAL[i2 % 6], n: 40, speed: 5 });
      pin.scale.setScalar(1 - Math.min(0.25, i2 * 0.02)); rays.rotation.z += 0.3;
      return wait(0.35);
    },
    win: function () { AUDIO.sfx("fanfare"); C.burst(scene, pin.position, { color: "#ffe14a", n: 220, speed: 9 }); pin.visible = false; candy.visible = true; return wait(0.8); },
    reset: function () { pin.visible = true; pin.scale.setScalar(1); candy.visible = false; hits = 0; },
    done: function () { pin.visible = false; candy.visible = true; },
  });
  // the initiation: a spiral of lanterns rises with every word
  var lanterns = [];
  for (i = 0; i < 24; i++) {
    var la = new T.Group(), a2 = i * 0.55, rr = 2.6 + i * 0.12; la.position.set(-12 + Math.cos(a2) * rr, 1.4 + i * 0.34, 12.4 + Math.sin(a2) * rr * 0.7); partyG.add(la);
    la.add(mesh(new T.CylinderGeometry(0.18, 0.22, 0.42, 12), std(BAL[i % 6], { e: BAL[i % 6], ei: 0.8, r: 0.5 }), 0, 0, 0));
    var lg = C.glowSprite(BAL[i % 6], 1.4, 0.8); la.add(lg); lanterns.push(la);
  }
  var stPB = K.reveal(W, { items: lanterns, at: [-12, 18.2], face: [-12, 3.5, 12.4], cam: [-8.4, 3.2, 25, -12, 5.2, 12], lift: 0, color: "#ffd36b", sfx: "bell" });
  W.ticks.push(function (t, dt) {
    if (swing > 0) { swing = Math.max(0, swing - dt * 0.8); }
    pin.rotation.z = Math.sin(t * 6) * 0.35 * swing + Math.sin(t * 0.8) * 0.05; pin.position.x = -18 + Math.sin(t * 6) * 0.4 * swing;
    partyG.children.forEach(function (o) { if (o.userData.y0) o.position.y = o.userData.y0 + Math.sin(t * 1.3 + o.userData.ph) * 0.12; });
    lanterns.forEach(function (l, k) { l.rotation.y = t * 0.6 + k; });
  });

  // ---- the two sets
  var RAINY = { top: "#55657c", mid: "#98a6b8", bot: "#b8c0ca", stars: 0, hemi: 0.78, sunI: 0.6, sunC: "#dde6f0", fog: "#8e9aac", sunSize: 0 };
  var GOLDEN = { top: "#3a6ac8", mid: "#ffc890", bot: "#ffe0b0", stars: 0, hemi: 0.7, sunI: 1.25, sunC: "#ffd8a0", fog: "#f0c8a0", sunSize: 2.2 };
  W.sets = {
    gate: {
      stages: [stGA, stGB, stGC], spawn: { x: 0, z: 22, face: Math.PI },
      letterSpots: [[6, 18], [-12, 7], [17, 1], [0, -16], [-20, -6]], hatSpot: [-24, 2],
      enter: function () { K.retime(W, RAINY); B0.sky.material.uniforms.sunDir.value.set(0.3, 0.35, -0.7).normalize(); rainG.visible = true; partyG.visible = false; wbTitle.visible = true; },
      look: { bloom: 0.3, vig: 0.4, warm: -0.05 },
    },
    party: {
      stages: [stPA, stPB], spawn: { x: -14, z: 25, face: Math.PI },
      letterSpots: [[-26, 22], [-6, 24], [-24, 6], [-8, 12]], hatSpot: [-27, 26],
      enter: function () { K.retime(W, GOLDEN); B0.sky.material.uniforms.sunDir.value.set(-0.8, 0.18, -0.5).normalize(); rainG.visible = false; partyG.visible = true; wbTitle.visible = false; },
      look: { bloom: 0.5, vig: 0.3, warm: 0.08 },
    },
  };
  W.stages = W.sets.gate.stages; W.spawn = W.sets.gate.spawn;
  W.objs = { pin: pin, partyG: partyG, rainG: rainG, badge: badge, sconces: sconces, tags: tags, chairs: chairs, lanterns: lanterns, RAINY: RAINY, GOLDEN: GOLDEN, sets: W.sets, D: D };
  return W;
});
