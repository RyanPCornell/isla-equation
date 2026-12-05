// ============================================================================
//  CHAPTER 10 — THE COSMODROME, KAZAKHSTAN (new to the story)
//  The snowy steppe before dawn: the little museum where Sputnik began (with a
//  great map of everyone helping), a crane loading Aeolus with Taumoeba, and,
//  far off on the pad, the Aeolus rocket lit up like a lighthouse.
//    A. The Sputnik Museum (light up the map)   B. Loading Aeolus   C. Countdown
// ============================================================================
KIT.register("cosmo", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("cosmo"), r = C.rng(1957), i;
  var B0 = W.B0 = K.base({
    fog: "#7a8aa8", fogNear: 40, fogFar: 200,
    sky: { top: "#14204a", mid: "#6a7ab0", bot: "#f0b8a8", sunDir: V(0.6, 0.04, -0.8), sun: "#ffc8a0", sunSize: 0.8, stars: 0.5 },
    env: ["#8a9ac8", "#e8d8e0", "#7a8098"],
    light: { sky: "#b8c8f0", ground: "#c8c8d8", hemi: 0.85, sun: "#ffd8c0", sunI: 0.75, sunPos: V(40, 14, -50), shadowR: 46 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  function hFn(x, z) { var h = C.fbm(x * 0.04, z * 0.04) * 1.2 - 0.5; return h * C.clamp((Math.hypot(x, z + 8) - 14) / 30, 0, 1); }
  var ground = W.ground = C.terrain(460, 200, hFn, function (x, z, y) { var n = C.noise(x * 0.3, z * 0.3); return n > 0.65 ? "#e8eef8" : n > 0.3 ? "#f4f6fc" : "#dfe6f2"; });
  scene.add(ground); W.floors = [ground];
  W.heightAt = function (x, z) { return hFn(x, z); };
  W.walkable = function (x, z) { return x > -30 && x < 28 && z > -24 && z < 28; };
  var B = K.Batch({ r: 0.8 });
  // ---- the museum (west): an open-fronted hall
  B.add(new T.BoxGeometry(16, 5, 0.4), V(-18, 2.5, -10.2), null, 1, "#e8dcc8");
  [-26.2, -9.8].forEach(function (x) { B.add(new T.BoxGeometry(0.4, 5, 10), V(x, 2.5, -5.2), null, 1, "#e0d4c0"); K.box(W, x, -5.2, 0.6, 10); });
  B.add(new T.BoxGeometry(16.8, 0.4, 10.8), V(-18, 5.2, -5.2), null, [1, 1, 0.35], "#8a2a2a");
  for (var x0 = -26; x0 < -10; x0 += 2) for (var z0 = -10; z0 < 0; z0 += 2) B.add(new T.BoxGeometry(1.96, 0.06, 1.96), V(x0 + 1, 0.03, z0 + 1), null, 1, (x0 + z0) % 4 ? "#b8885a" : "#a87a4e");
  K.box(W, -18, -10.2, 16, 0.6);
  B.add(new T.CylinderGeometry(0.9, 1.1, 1.2, 20), V(-8, 0.6, 5), null, 1, "#8a8e98"); K.round(W, -8, 5, 1.2);   // the Sputnik pedestal
  // ---- the loading area (east): the cradle, the crane, the truck
  B.add(new T.BoxGeometry(3.2, 1.2, 3.2), V(12, 0.6, -12), null, 1, "#5a6474"); K.box(W, 12, -12, 3.4, 3.4);
  [8.6, 15.4].forEach(function (x) { B.add(new T.BoxGeometry(0.4, 8, 0.4), V(x, 4, -12), null, 1, "#e8a030"); K.round(W, x, -12, 0.4); });
  B.add(new T.BoxGeometry(7.6, 0.5, 0.5), V(12, 8, -12), null, 1, "#e8a030");
  B.add(new T.BoxGeometry(2.6, 1.2, 5.4), V(19, 0.9, -7), null, 1, "#3a5a8a"); B.add(new T.BoxGeometry(2.6, 1.4, 1.8), V(19, 1.2, -3.6), null, 1, "#2a4a7a"); K.box(W, 19, -6.2, 2.8, 7.4);
  // ---- launch control: twelve consoles in a row facing the pad
  // ---- the launch pad far to the north, a service tower, floodlights
  B.add(new T.CylinderGeometry(9, 10, 1.2, 40), V(0, 0.2, -66), null, 1, "#6a6a72");
  for (i = 0; i < 18; i++) { B.add(new T.BoxGeometry(2.2, 0.12, 2.2), V(-7, 1.5 + i * 1.8, -66), null, 1, "#c83a2a"); [[-8, -1], [-6, -1], [-8, 1], [-6, 1]].forEach(function (p) { B.add(new T.BoxGeometry(0.14, 1.8, 0.14), V(p[0], 2.4 + i * 1.8, -66 + p[1]), null, 1, "#c83a2a"); }); }
  [[-16, -56], [16, -56], [-14, -78], [14, -78]].forEach(function (p) { B.add(new T.CylinderGeometry(0.2, 0.3, 16, 8), V(p[0], 8, p[1]), null, 1, "#5a5a62"); B.add(new T.BoxGeometry(2, 1.2, 0.6), V(p[0], 16.2, p[1]), null, 1, "#3a3a42"); });
  // yurts and a little village to the south-east
  [[22, 22], [-26, 24], [26, 6]].forEach(function (p) { B.add(new T.CylinderGeometry(2.2, 2.2, 1.8, 20), V(p[0], 0.9, p[1]), null, 1, "#f0e8d8"); B.add(new T.ConeGeometry(2.4, 1.3, 20), V(p[0], 2.45, p[1]), null, 1, "#c84a3a"); K.round(W, p[0], p[1], 2.4); });
  for (i = 0; i < 30; i++) { var gx = -100 + r() * 200, gz = -150 + r() * 60; B.add(new T.SphereGeometry(10 + r() * 14, 12, 8), V(gx, -4, gz), null, [2, 0.5, 1], "#d8e0f0"); }
  scene.add(B.build());
  var msign = K.sign("MUSEUM OF THE COSMODROME", { w: 8, tw: 1024, th: 128, size: 60, bg: "#8a2a2a", color: "#ffe8b0" }); msign.position.set(-18, 4.2, -0.2); scene.add(msign);
  var sput = CAST.buildSputnik(1.1); sput.position.set(-8, 2.2, 5); scene.add(sput);
  var rocket = CAST.buildRocket(); rocket.scale.setScalar(2.3); rocket.position.set(0, 0.8, -66); scene.add(rocket);
  var padLights = [];
  [[-16, -56], [16, -56], [-14, -78], [14, -78]].forEach(function (p) { var gl = C.glowSprite("#fff0c8", 8, 0.8); gl.position.set(p[0], 16.2, p[1]); scene.add(gl); padLights.push(gl); });
  var padL = new T.PointLight("#fff0d0", 2.2, 70, 1.2); padL.position.set(0, 18, -52); scene.add(padL);
  var snow = C.field({ n: 900, r: 34, y0: 0, y1: 18, size: 0.16, color: "#ffffff", op: 0.85, wander: 0.5, vy: -1.4, vx: 0.8 }); snow.position.set(0, 0, 2); scene.add(snow); K.tickable(W, snow);
  var steam = C.field({ n: 120, r: 6, y0: 0, y1: 10, size: 1.6, color: "#e8eef8", op: 0.25, wander: 0.6, vy: 0.8, normal: true }); steam.position.set(0, 0, -66); scene.add(steam); K.tickable(W, steam);
  W.ticks.push(function (t) { sput.rotation.y = t * 0.4; padLights.forEach(function (g, k) { g.material.opacity = 0.7 + Math.sin(t * 3 + k) * 0.1; }); });

  // ======================================================================== A. the Sputnik museum: a map of everyone helping
  var PLACES = [["KAZAKHSTAN", 63, 46], ["PASADENA", -118, 34], ["DELAWARE", -75, 39], ["PENNSYLVANIA", -78, 41], ["GLOUCESTER", -2, 52], ["TRIPOLI", 13, 33], ["ERITREA", 39, 15], ["ADDIS ABABA", 39, 9], ["SIERRA LEONE", -12, 8], ["SENEGAL", -15, 14], ["JAPAN", 138, 36], ["BRAZIL", -50, -12]];
  var MW = 13, MH = 6.4, MX = -18, MY = 2.6, MZ = -9.95;
  var map = K.picture(MW, MH, 1024, 504, function (g, w, h) {
    g.fillStyle = "#1a2a4a"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(160,190,255,0.15)"; g.lineWidth = 1; for (var lx = 0; lx <= 360; lx += 30) { g.beginPath(); g.moveTo(lx / 360 * w, 0); g.lineTo(lx / 360 * w, h); g.stroke(); } for (var ly = 0; ly <= 180; ly += 30) { g.beginPath(); g.moveTo(0, ly / 180 * h); g.lineTo(w, ly / 180 * h); g.stroke(); }
    var LAND = [[[-160, 70], [-60, 72], [-55, 50], [-80, 25], [-100, 15], [-118, 30], [-125, 48], [-165, 60]], [[-80, 12], [-35, -5], [-40, -25], [-70, -55], [-75, -20]], [[-17, 36], [30, 36], [43, 12], [51, 11], [35, -30], [20, -35], [10, -5], [-17, 15]], [[-10, 40], [40, 45], [60, 70], [140, 70], [170, 60], [140, 40], [120, 20], [100, 10], [80, 25], [60, 25], [45, 40], [25, 45], [-10, 55]], [[115, -15], [150, -12], [153, -30], [140, -38], [115, -33]], [[-50, 62], [-25, 72], [-40, 82], [-60, 78]], [[-8, 50], [2, 51], [-2, 58], [-6, 57]], [[130, 32], [142, 40], [141, 44], [132, 34]]];
    g.fillStyle = "#c8a46a"; g.strokeStyle = "#e8c88a"; g.lineWidth = 2;
    LAND.forEach(function (poly) { g.beginPath(); poly.forEach(function (p, k) { var x = (p[0] + 180) / 360 * w, y = (90 - p[1]) / 180 * h; if (k) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fill(); g.stroke(); });
    g.fillStyle = "#ffe8b0"; g.font = "700 30px Fredoka"; g.textAlign = "center"; g.fillText("EVERYONE WHO HELPED BUILD AEOLUS", w / 2, h - 16);
  }, { basic: true });
  map.position.set(MX, MY + 0.5, MZ); scene.add(map);
  var pins = PLACES.map(function (p, k) {
    var g = new T.Group(); g.position.set(MX + (p[1] + 180) / 360 * MW - MW / 2, MY + 0.5 + MH / 2 - (90 - p[2]) / 180 * MH, MZ + 0.06); scene.add(g);
    var dot = mesh(new T.SphereGeometry(0.12, 12, 8), std("#ffd36b", { e: "#ffb020", ei: 1.6 }), 0, 0, 0); g.add(dot);
    var gl = C.glowSprite("#ffd36b", 1.2, 0.9); g.add(gl);
    var lb = K.label(p[0], "#fff4c8", 1.8); lb.position.set(0, 0.26 + (k % 2) * 0.12, 0.05); g.add(lb);
    return g;
  });
  var stA = K.reveal(W, { items: pins, at: [-18, -2.6], face: [-18, 3, -10], cam: [-18, 4.0, 5.2, -18, 3.1, -10], lift: 0, color: "#ffd36b", sfx: "bell" });

  // ======================================================================== B. loading Aeolus: the crane lowers twelve canisters into the rack
  var probe = CAST.buildAeolus(); probe.scale.setScalar(1.3); probe.rotation.x = -Math.PI / 2; probe.position.set(12, 3.0, -12); scene.add(probe);
  var hook = new T.Group(); hook.position.set(12, 7.6, -12); scene.add(hook);
  var cable = mesh(new T.CylinderGeometry(0.03, 0.03, 1, 6), std("#2a2a2a"), 0, 0, 0); hook.add(cable);
  hook.add(mesh(new T.TorusGeometry(0.2, 0.05, 8, 14, Math.PI), std("#8a8a92", { m: 0.8 }), 0, -0.6, 0));
  var truckPos = [];
  var cans = [];
  for (i = 0; i < 12; i++) {
    var cg = new T.Group(); scene.add(cg);
    cg.add(mesh(new T.CylinderGeometry(0.26, 0.26, 0.7, 16), std("#c8ccd4", { m: 0.7, r: 0.3 }), 0, 0, 0));
    cg.add(mesh(new T.CylinderGeometry(0.2, 0.2, 0.72, 16), std("#5aff9a", { e: "#2aff7a", ei: 1.2, op: 0.9 }), 0, 0, 0));
    var ang = i / 12 * Math.PI * 2; cg.userData.slot = V(12 + Math.cos(ang) * 2.2, 1.6, -12 + Math.sin(ang) * 2.2);
    cg.userData.truck = V(18.4 + (i % 2) * 1.0, 1.85, -9 + Math.floor(i / 2) * 0.8);
    cg.position.copy(cg.userData.slot); cans.push(cg);
  }
  var stB = K.reveal(W, {
    items: cans, at: [12, -5.8], face: [12, 2, -12], cam: [15.4, 6.2, 1.8, 13, 2.2, -11], lift: 0.6, color: "#5aff9a", sfx: "place", dur: 1.0,
    on: function (it, k) { it.visible = true; var a = it.userData.truck, b = it.userData.slot; it.position.lerpVectors(a, b, C.ease(k)); it.position.y += Math.sin(k * Math.PI) * 4.5; hook.position.set(it.position.x, Math.min(7.6, it.position.y + 0.8), it.position.z); cable.scale.y = 7.6 - hook.position.y + 0.1; cable.position.y = (7.6 - hook.position.y) / 2; },
    off: function (it) { it.visible = true; it.position.copy(it.userData.truck); },
    done: function () { hook.position.set(12, 7.6, -12); cable.scale.y = 0.1; },
  });
  // ======================================================================== C. countdown: twelve stations say GO
  var STN = ["FUEL", "OXIDIZER", "GUIDANCE", "WEATHER", "RANGE", "TELEMETRY", "PAYLOAD", "TAUMOEBA", "THERMAL", "POWER", "RECOVERY", "FLIGHT"];
  var consoles = STN.map(function (nm, k) {
    var g = new T.Group(); g.position.set(-8.25 + k * 1.5, 0, -20.5); scene.add(g);
    g.add(mesh(new T.BoxGeometry(1.3, 1.0, 0.8), std("#3a4252", { m: 0.4 }), 0, 0.5, 0));
    var scr = mesh(new T.BoxGeometry(1.1, 0.7, 0.06), std("#5a1a1a", { e: "#ff3a2a", ei: 0.6 }), 0, 1.4, 0.1); scr.rotation.x = -0.25; g.add(scr);
    var nmTag = K.label(nm, "#cfe0ff", 1.3); nmTag.position.set(0, 2.05, 0.2); g.add(nmTag);
    var go = K.label("GO", "#7aff9a", 1.6); go.position.set(0, 1.45, 0.35); go.visible = false; g.add(go);
    g.userData = { scr: scr, go: go }; return g;
  });
  K.box(W, 0, -20.5, 18.6, 1.2);
  var stC = K.reveal(W, {
    items: consoles, at: [0, -15.2], face: [0, 4, -40], cam: [0, 5.2, -6.2, 0, 7, -50], lift: 1.4, color: "#7aff9a", sfx: "tick",
    on: function (it, k) { it.userData.scr.material.color.set(k > 0.4 ? "#1a5a2a" : "#5a1a1a"); it.userData.scr.material.emissive.set(k > 0.4 ? "#2aff6a" : "#ff3a2a"); it.userData.go.visible = k > 0.4; },
    off: function (it) { it.userData.scr.material.color.set("#5a1a1a"); it.userData.scr.material.emissive.set("#ff3a2a"); it.userData.go.visible = false; },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 22, face: Math.PI };
  W.letterSpots = [[-22, 10], [16, 8], [-4, -21.5], [24, -16], [-12, 20], [4, 12]];
  W.hatSpot = [-24.5, -8.5];   // the fur hat, on the museum's coat rack
  W.look = { bloom: 0.5, vig: 0.36, warm: -0.04 };
  W.objs = { rocket: rocket, probe: probe, sput: sput, consoles: consoles, steam: steam, padL: padL, hFn: hFn };
  return W;
});
