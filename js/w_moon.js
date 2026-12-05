// ============================================================================
//  CHAPTER 9 — THE LUNAR RESEARCH BASE (new to the story)
//  A great glass dome on the gray plain, with smaller habitat domes inside, a
//  monorail ring on tall pylons, Earth hanging in the black sky, the target
//  crater out on the plain (to be painted indigo), and far to the east the dusty
//  field everybody calls the cemetery.
//    A. The Monorail   B. Paint the Crater Indigo   C. Fuel the Probes
//    D. Countdown Check (math)   E. The Bullseye
// ============================================================================
KIT.register("moon", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("moon"), r = C.rng(1969), i;
  var B0 = W.B0 = K.base({
    fog: "#05060c", fogNear: 120, fogFar: 420,
    sky: { top: "#000000", mid: "#03040a", bot: "#0a0a10", sunDir: V(0.7, 0.35, 0.4), sun: "#ffffff", sunSize: 1.2, stars: 1.6 },
    env: ["#8a8a9a", "#3a3a44", "#1a1a20"],
    light: { sky: "#b8c4e0", ground: "#3a3a44", hemi: 0.5, sun: "#ffffff", sunI: 1.7, sunPos: V(40, 30, 20), shadowR: 46 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  var DR = 30, CRX = 0, CRZ = -64, CRR = 14;   // the dome; the target crater
  var CRATERS = [[-40, -30, 7], [38, -20, 9], [-60, 30, 12], [50, 40, 8], [30, -95, 10], [-45, -85, 6]];
  function hFn(x, z) {
    var d = Math.hypot(x, z); if (d < DR + 0.5) return 0;
    var h = C.fbm(x * 0.03, z * 0.03) * 3 - 1.2;
    CRATERS.forEach(function (c) { var dd = Math.hypot(x - c[0], z - c[1]) / c[2]; if (dd < 1.4) h += dd < 1 ? -2.2 * (1 - dd * dd) : 1.2 * Math.sin((dd - 1) / 0.4 * Math.PI); });
    var dc = Math.hypot(x - CRX, z - CRZ) / CRR; if (dc < 1) h = -2 + dc * dc * 0.3; else if (dc < 1.35) h = Math.max(h, -1.7 + Math.sin((dc - 1) / 0.35 * Math.PI) * 2.4);
    return h * C.clamp((d - DR) / 6, 0, 1);
  }
  var ground = W.ground = C.terrain(420, 220, hFn, function (x, z, y) {
    var d = Math.hypot(x, z); if (d < DR) { var ring = Math.floor(d / 3); return ring % 2 ? "#d8dce4" : "#ccd0d8"; }
    var n = C.noise(x * 0.2, z * 0.2); return y < -1 ? (n > 0.5 ? "#6a6a72" : "#626270") : n > 0.6 ? "#9a9aa4" : n > 0.3 ? "#8a8a94" : "#80808a";
  });
  scene.add(ground); W.floors = [ground];
  W.heightAt = function () { return 0; };
  W.walkable = function (x, z) { return Math.hypot(x, z) < DR - 2; };
  // ---- the dome: glass, with a hexagonal frame
  var dome = new T.Mesh(new T.SphereGeometry(DR, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: "#bcd8ff", transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0.4, side: T.DoubleSide, depthWrite: false }));
  scene.add(dome);
  var frame = new T.LineSegments(new T.EdgesGeometry(new T.SphereGeometry(DR + 0.02, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), new T.LineBasicMaterial({ color: "#c8d4e8", transparent: true, opacity: 0.35 })); scene.add(frame);
  var B = K.Batch({ r: 0.7 });
  for (i = 0; i < 48; i++) { var a = i / 48 * 6.28; B.add(new T.BoxGeometry(2.2, 0.8, 0.8), V(Math.cos(a) * DR, 0.4, Math.sin(a) * DR), [0, -a, 0], 1, "#8a94a4"); }
  // habitat domes inside
  var HAB = [[-19, -2, "HABITAT"], [-8, 19, "GREENHOUSE"], [9, 19, "MEDICAL"], [20, -2, "LABS"]];
  HAB.forEach(function (h) {
    B.add(new T.CylinderGeometry(3.6, 3.6, 2, 24), V(h[0], 1, h[1]), null, 1, "#f0f2f6"); B.add(new T.SphereGeometry(3.6, 24, 12, 0, 6.28, 0, Math.PI / 2), V(h[0], 2, h[1]), null, 1, "#e8ecf2");
    B.add(new T.BoxGeometry(1.4, 1.8, 0.4), V(h[0] - Math.sign(h[0]) * 0, 0.9, h[1] + (h[1] > 0 ? -3.6 : 0) + (h[1] <= 0 ? 0 : 0)), null, 1, "#5a6a8a");
    K.round(W, h[0], h[1], 3.9);
  });
  // the north window, the airlock, and the launch pads
  B.add(new T.BoxGeometry(6, 3.2, 1.2), V(0, 1.6, -DR + 0.6), null, 1, "#8a94a4");
  [-4, 4].forEach(function (x) { B.add(new T.CylinderGeometry(1.2, 1.4, 0.3, 24), V(x, 0.15, -18), null, 1, "#5a6474"); B.add(new T.BoxGeometry(0.2, 1.2, 0.2), V(x, 0.6, -19.3), null, 1, "#9aa4b4"); K.round(W, x, -18, 1.3); });
  B.add(new T.BoxGeometry(3, 1.0, 1.0), V(0, 0.5, -14.4), null, 1, "#3a4252"); B.add(new T.BoxGeometry(2.8, 0.06, 0.9), V(0, 1.03, -14.4), [-0.3, 0, 0], 1, "#1a2a4a"); K.box(W, 0, -14.4, 3.2, 1.2);
  // the cemetery, far to the east: old broken probes and boulders
  for (i = 0; i < 40; i++) { var cx = 38 + r() * 26, cz = -86 + r() * 26; K.addRock(B, cx, hFn(cx, cz), cz, 0.4 + r() * 1.2, ["#5a5a62", "#6a6a72"][i % 2], r); if (i % 5 === 0) B.add(new T.BoxGeometry(0.8, 0.5, 0.6), V(cx + 1, hFn(cx + 1, cz) + 0.2, cz), [r(), r(), r()], 1, "#a8884a"); }
  scene.add(B.build());
  HAB.forEach(function (h) { var s = K.label(h[2], "#cfe0ff", 3); s.position.set(h[0], 6.4, h[1]); scene.add(s); });
  var cem = K.label("THE CEMETERY", "#c8c8d0", 6); cem.position.set(50, 8, -74); scene.add(cem);
  // ---- Earth, in the sky
  var earthTex = K.earthTex();
  var earth = new T.Mesh(new T.SphereGeometry(26, 64, 40), new T.MeshStandardMaterial({ map: earthTex, roughness: 0.6, emissive: "#0a1a3a", emissiveIntensity: 0.4 }));
  earth.position.set(-90, 95, -230); earth.rotation.z = 0.4; scene.add(earth);
  var atmo = C.glowSprite("#7ab8ff", 76, 0.55); atmo.position.copy(earth.position); scene.add(atmo);
  W.ticks.push(function (t, dt) { earth.rotation.y += dt * 0.02; });

  // ======================================================================== A. the monorail: twelve stations around the ring light up
  var MR = 23.5, MY = 4.2;
  var rail = mesh(new T.TorusGeometry(MR, 0.18, 8, 120), std("#c8d0dc", { m: 0.8, r: 0.25 }), 0, MY, 0); rail.rotation.x = Math.PI / 2; scene.add(rail);
  var stations = [];
  for (i = 0; i < 12; i++) {
    var sa = i / 12 * Math.PI * 2, sx = Math.cos(sa) * MR, sz = Math.sin(sa) * MR;
    var st = new T.Group(); st.position.set(sx, 0, sz); scene.add(st); K.round(W, sx, sz, 0.5);
    st.add(mesh(new T.CylinderGeometry(0.25, 0.35, MY, 10), std("#9aa4b4", { m: 0.6, r: 0.3 }), 0, MY / 2, 0));
    (function (o) { o.rotation.y = -sa + Math.PI / 2; st.add(o); })(mesh(new T.BoxGeometry(2.2, 0.16, 1.2), std("#e8ecf2", { m: 0.3 }), 0, MY - 0.4, 0));
    var lamp = mesh(new T.SphereGeometry(0.28, 14, 10), std("#bcd8ff", { e: "#6ab0ff", ei: 0 }), 0, MY + 0.6, 0); st.add(lamp);
    var sg = C.glowSprite("#7ab8ff", 3, 0); sg.position.y = MY + 0.6; st.add(sg); st.userData = { lamp: lamp, gl: sg }; stations.push(st);
  }
  var train = new T.Group(); scene.add(train);
  for (i = 0; i < 3; i++) { var car = mesh(new T.CylinderGeometry(0.55, 0.55, 2, 16), std(i ? "#f4f6fa" : "#ffd36b", { m: 0.3, r: 0.3 }), 0, 0, 0); car.rotation.z = Math.PI / 2; car.userData.off = i * 0.1; train.add(car); var win = mesh(new T.BoxGeometry(1.6, 0.3, 1.12), std("#3a6aa8", { e: "#2a5a98", ei: 0.6 }), 0, 0.15, 0); car.add(win); }
  var trainOn = false;
  W.ticks.push(function (t) { train.visible = trainOn; if (!trainOn) return; train.children.forEach(function (c) { var ang = t * 0.18 - c.userData.off; c.position.set(Math.cos(ang) * MR, MY + 0.7, Math.sin(ang) * MR); c.rotation.y = -ang; }); });
  var stA = K.reveal(W, {
    items: stations, at: [0, 12], face: [0, 2, 0], cam: [0, 30, 36, 0, 0, -2], lift: MY + 1, color: "#7ab8ff", sfx: "hum",
    on: function (it, k) { it.userData.lamp.material.emissiveIntensity = k * 2; it.userData.gl.material.opacity = k * 0.9; },
    off: function (it) { it.userData.lamp.material.emissiveIntensity = 0; it.userData.gl.material.opacity = 0; },
    reset: function () { trainOn = false; }, done: function () { trainOn = true; },
  });

  // ======================================================================== B. paint the crater indigo: twelve rings, outside in, with the rover
  var rings = [];
  var RCOL = ["#3a1f8a", "#6a4ad0"];
  for (i = 0; i < 12; i++) {
    var ro = CRR * (1 - i / 12), ri = CRR * (1 - (i + 1) / 12);
    var rg = new T.Mesh(new T.RingGeometry(Math.max(ri, 0.01), ro, 64), new T.MeshStandardMaterial({ color: i === 11 ? "#e8e4ff" : RCOL[i % 2], emissive: i === 11 ? "#c8b8ff" : RCOL[i % 2], emissiveIntensity: 0.35, roughness: 0.9, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
    rg.rotation.x = -Math.PI / 2; rg.position.set(CRX, -1.9 + i * 0.002, CRZ); scene.add(rg); rings.push(rg);
  }
  var rover = new T.Group(); scene.add(rover);
  rover.add(mesh(new T.BoxGeometry(1.4, 0.5, 2), std("#e8ecf2", { m: 0.4, r: 0.3 }), 0, 0.6, 0)); rover.add(mesh(new T.BoxGeometry(1.2, 0.05, 1.4), std("#2a3a7a", { m: 0.6, e: "#1a2a6a", ei: 0.4 }), 0, 0.9, 0));
  [[-0.8, 0.7], [0.8, 0.7], [-0.8, -0.7], [0.8, -0.7]].forEach(function (w) { var wh = mesh(new T.CylinderGeometry(0.32, 0.32, 0.25, 14), std("#3a3a40"), w[0], 0.32, w[1]); wh.rotation.z = Math.PI / 2; rover.add(wh); });
  var sprayer = C.glowSprite("#8a6aff", 2.2, 0); sprayer.position.set(0, 0.3, -1.2); rover.add(sprayer);
  var roverAng = 0, roverR = CRR - 0.6;
  function placeRover() { rover.position.set(CRX + Math.cos(roverAng) * roverR, -1.9, CRZ + Math.sin(roverAng) * roverR); rover.rotation.y = -roverAng; }
  placeRover();
  var stB = K.reveal(W, {
    items: rings, at: [0, -24], face: [0, -1, CRZ], cam: [0, 13, -17, 0, -2, CRZ + 2], target: function (k) { var rr2 = CRR * (1 - (k + 0.5) / 12); return V(CRX, -1.2, CRZ + rr2); }, color: "#8a6aff", sfx: "splash", dur: 1.1,
    on: function (it, k) { it.material.opacity = Math.min(1, k * 1.2); },
    off: function (it) { it.material.opacity = 0; },
    onHit: function (k) { var from = roverAng, toR = CRR * (1 - (k - 0.5) / 12); sprayer.material.opacity = 0.9; tw(1.1, function (q) { roverAng = from + q * Math.PI * 2; roverR = C.lerp(roverR, toR, q * 0.2); placeRover(); }).then(function () { sprayer.material.opacity = 0; }); },
    reset: function () { roverAng = 0; roverR = CRR - 0.6; placeRover(); }, done: function () { roverR = CRR + 3; roverAng = 0.6; placeRover(); },
  });

  // ======================================================================== C. fuel the probes: six gauge segments for each probe
  var probeA = CAST.buildProbe("#ff5a4a"), probeB = CAST.buildProbe("#4a8aff");
  probeA.position.set(-4, 1.1, -18); probeB.position.set(4, 1.1, -18); probeA.rotation.x = probeB.rotation.x = -0.15; probeA.scale.setScalar(1.6); probeB.scale.setScalar(1.6); scene.add(probeA); scene.add(probeB);
  var tagA = K.label("PROBE A", "#ffb0a0", 2.2), tagB = K.label("PROBE B", "#a8c8ff", 2.2); tagA.position.set(-4, 3, -18); tagB.position.set(4, 3, -18); scene.add(tagA); scene.add(tagB);
  var gauges = [];
  for (i = 0; i < 12; i++) {
    var side = i % 2 ? 1 : -1, lvl = Math.floor(i / 2);
    var gseg = mesh(new T.BoxGeometry(0.5, 0.32, 0.3), std(side < 0 ? "#ff7a5a" : "#5aa8ff", { e: side < 0 ? "#ff5a3a" : "#3a8aff", ei: 0 }), side * 6.6, 0.3 + lvl * 0.38, -18); scene.add(gseg); gauges.push(gseg);
  }
  [-6.6, 6.6].forEach(function (x) { var fr = mesh(new T.BoxGeometry(0.7, 2.6, 0.2), std("#3a4252", { m: 0.5 }), x, 1.3, -18.2); scene.add(fr); K.round(W, x, -18, 0.6); });
  var stC = K.reveal(W, {
    items: gauges, at: [0, -11.6], face: [0, 1.2, -18], cam: [0, 4.6, -4.4, 0, 1.2, -19], lift: 0.3, color: "#ffe68a", sfx: "slurp",
    on: function (it, k) { it.material.emissiveIntensity = k * 1.4; it.scale.x = 1 + Math.sin(k * Math.PI) * 0.3; },
    off: function (it) { it.material.emissiveIntensity = 0; },
  });
  // ======================================================================== D. countdown check (math): four numbers glow above the pads
  var NUMS = ["45 seconds of burn", "30 m bullseye", "minute 6", "10 steps"];
  var nums = NUMS.map(function (n, k) { var s = K.label(n, ["#ffe68a", "#c8a8ff", "#9ad8ff", "#7ae0a0"][k], 4.2); s.position.set(-6 + k * 4, 5.2 + (k % 2) * 0.8, -20); scene.add(s); return s; });
  var stD = K.reveal(W, { items: nums, at: [0, -11.6], face: [0, 3, -18], cam: [0, 4.2, -3.6, 0, 3.6, -19], lift: 0, color: "#ffe68a", sfx: "bell" });
  // ======================================================================== E. the bullseye: every word is one course correction
  var padA = probeA.position.clone(), padB = probeB.position.clone();
  var pathB = [padB, V(6, 28, -40), V(CRX, -1.5, CRZ)], pathA = [padA, V(-8, 24, -44), V(48, hFn(48, -78) + 0.6, -78)];
  function bez(p, k) { var a = p[0].clone().lerp(p[1], k), b = p[1].clone().lerp(p[2], k); return a.lerp(b, k); }
  var trail = C.field({ n: 1, r: 0.1, y0: 0, y1: 0.1, size: 0.1, color: "#ffffff" });
  var flight = 0, flyTo = 0;
  function setFlight(k) {
    flight = k;
    probeB.position.copy(bez(pathB, k)); probeA.position.copy(bez(pathA, k));
    var nb = bez(pathB, Math.min(1, k + 0.01)), na = bez(pathA, Math.min(1, k + 0.01));
    if (k < 1) { probeB.lookAt(nb); probeA.lookAt(na); probeB.rotateY(Math.PI); probeA.rotateY(Math.PI); }
    tagA.visible = tagB.visible = k === 0;
  }
  var stE = K.stage(W, {
    at: [0, -11.6], face: [0, 6, -40], cam: [16, 13, -6, 2, 5, -40],
    begin: function () { AUDIO.sfx("ignite"); probeA.userData.flame.material.opacity = 0.9; probeB.userData.flame.material.opacity = 0.9; return wait(0.3); },
    target: function () { return probeB.position.clone(); },
    hit: function (k) {
      var from = flight, to = Math.min(1, k / 10); AUDIO.sfx("whoosh");
      C.burst(scene, probeB.position, { color: "#9ad8ff", n: 40, speed: 4, grav: 0 });
      return tw(0.8, function (q) { setFlight(C.lerp(from, to, q)); if (Math.random() < 0.5) { C.burst(scene, probeB.position, { color: "#9ad8ff", n: 3, speed: 0.4, grav: 0, life: 1.4, size: 0.5 }); C.burst(scene, probeA.position, { color: "#ffb0a0", n: 3, speed: 0.4, grav: 0, life: 1.4, size: 0.5 }); } }).then(function () {
        if (to >= 1) { C.burst(scene, V(CRX, -1.4, CRZ), { color: "#c8c8d8", n: 220, speed: 7, normal: true, grav: 1.5, life: 2.4, size: 1.2 }); AUDIO.sfx("rumble"); }
      });
    },
    win: function () { setFlight(1); probeA.userData.flame.material.opacity = 0; probeB.userData.flame.material.opacity = 0; C.burst(scene, V(CRX, -1.4, CRZ), { color: "#e8e4ff", n: 200, speed: 7, normal: true, grav: 1.5, life: 2.4, size: 1.2 }); AUDIO.sfx("fanfare"); return wait(1.2); },
    reset: function () { setFlight(0); probeA.rotation.set(-0.15, 0, 0); probeB.rotation.set(-0.15, 0, 0); probeA.userData.flame.material.opacity = 0; probeB.userData.flame.material.opacity = 0; },
    done: function () { setFlight(1); probeA.userData.flame.material.opacity = 0; probeB.userData.flame.material.opacity = 0; },
  });
  W.stages = [stA, stB, stC, stD, stE];
  W.spawn = { x: 0, z: 22, face: Math.PI };
  W.letterSpots = [[-14, -16], [16, -14], [-24, 8], [24, 12], [0, 4]];
  W.hatSpot = [-3, -25];   // the space helmet, by the airlock
  W.setStage = function (s) { tagA.visible = tagB.visible = s < 4; };
  W.look = { bloom: 0.6, vig: 0.42, warm: -0.03 };
  W.objs = { earth: earth, probeA: probeA, probeB: probeB, rover: rover, rings: rings, train: train, setFlight: setFlight, bez: bez, pathA: pathA, pathB: pathB, CRZ: CRZ, CRX: CRX, hFn: hFn, stations: stations };
  return W;
});
