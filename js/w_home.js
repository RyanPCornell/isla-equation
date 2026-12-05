// ============================================================================
//  CHAPTER 1 — HOME, SCOTTSDALE, IN DECEMBER
//  A dollhouse of Isla's house on the cul-de-sac: the living room (settee,
//  credenza, Grandma's crocheted blanket), the kitchen, Isla's bedroom with the
//  sock drawer, and the front yard with the forsythia bush (or a palm tree).
//    A. Packing with meticulous care (upstairs).  B. The bake-sale ledger (math).
//    C. Frosting cookies for the road.  D. Loading the car.
//  Also the set for the opening cutscene and the start of the drive.
// ============================================================================
KIT.register("home", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("home"), r = C.rng(55);
  var B0 = W.B0 = K.base({
    fog: "#f0e4d0", fogNear: 70, fogFar: 180,
    sky: { top: "#4a8ae8", mid: "#bcdcff", bot: "#f8e8d0", sunDir: V(0.4, 0.5, -0.6), sun: "#fff3c4", sunSize: 1 },
    env: ["#bcdcff", "#f8e8d0", "#a89070"],
    light: { sky: "#fff4e0", ground: "#a89070", hemi: 0.6, sun: "#fff0d4", sunI: 1.0, sunPos: V(-12, 40, 25), shadowR: 34 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky); W.look = { bloom: 0.3, vig: 0.3 };
  // Two stories. Downstairs (y = 0): the living room and the kitchen. Upstairs
  // (y = 3.6, over the left wing): Isla's bedroom and the playroom, reached by
  // the staircase along the living room's left wall.
  var U = 3.6, BX = -18.5, PX = -11.5;
  W.heightAt = function (x, z) {
    if (x < -8 && z < 2.2) return U;                                   // upstairs
    if (x >= -8 && x < -5.6 && z < -5) return U;                       // the landing
    if (x >= -8 && x < -5.6 && z <= 3.4) return C.clamp((3.4 - z) / 8.4, 0, 1) * U;   // the stairs
    return 0;
  };
  W.walkable = function (x, z) {
    if (x < -8 && z < 2.2) return x > -21.4 && z > -7.4 && z < 1.9;
    if (x < -8) return z > 2.6 && z < 15 && x > -21.4;                 // the front yard, in front of the garage
    return x > -8.2 && x < 15.4 && z > -7.4 && z < 15;
  };
  var ground = W.ground = mesh(new T.PlaneGeometry(240, 240), std("#6a9a4a", { r: 1 }), 0, -0.12, 0); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  var upFloor = mesh(new T.PlaneGeometry(14, 10.4), new T.MeshBasicMaterial({ visible: false }), -15, U + 0.01, -2.9); upFloor.rotation.x = -Math.PI / 2; scene.add(upFloor);
  var stairHit = mesh(new T.PlaneGeometry(2.4, 12), new T.MeshBasicMaterial({ visible: false }), -6.8, U / 2, -2); stairHit.rotation.x = -Math.PI / 2 + Math.atan2(U, 8.4); scene.add(stairHit);
  W.floors = [upFloor, stairHit, ground];
  var B = K.Batch({ r: 0.85 });
  // ---- the left wing: two stories. The ground floor is the garage (closed); upstairs is open, like a dollhouse
  B.add(new T.BoxGeometry(14, U, 10.4), V(-15, U / 2 - 0.05, -2.9), null, 1, "#e8d4b0");
  B.add(new T.BoxGeometry(5, 2.6, 0.1), V(-17, 1.3, 2.32), null, 1, "#c8c0b0");   // garage door
  for (var gi = 0; gi < 5; gi++) B.add(new T.BoxGeometry(5, 0.05, 0.12), V(-17, 0.3 + gi * 0.5, 2.36), null, 1, "#b0a898");
  B.add(new T.BoxGeometry(1.2, 2.2, 0.1), V(-11, 1.1, 2.32), null, 1, "#7a4a2a");   // the front door
  B.add(new T.BoxGeometry(14.2, 0.25, 10.6), V(-15, U - 0.125, -2.9), null, 1, "#9a7a5a");
  for (gi = 0; gi < 12; gi++) B.add(new T.BoxGeometry(0.08, 0.7, 0.08), V(-21.6 + gi * 1.2, U + 0.35, 2.05), null, 1, "#f4f0e8");   // railing
  B.add(new T.BoxGeometry(14, 0.08, 0.1), V(-15, U + 0.72, 2.05), null, 1, "#f4f0e8");
  for (var ti = 0; ti < 6; ti++) for (var tj = 0; tj < 9; tj++) { B.add(new T.BoxGeometry(1.15, 0.04, 1.12), V(-21.4 + ti * 1.17, U + 0.01, -7.4 + tj * 1.15), null, 1, (ti + tj) % 2 ? "#c8a8d8" : "#bc9ccc"); B.add(new T.BoxGeometry(1.15, 0.04, 1.12), V(-14.4 + ti * 1.17, U + 0.01, -7.4 + tj * 1.15), null, 1, (ti + tj) % 2 ? "#a8d8c8" : "#9cccbc"); }
  B.add(new T.BoxGeometry(0.3, 3, 6), V(-15, U + 1.5, -5), null, 1, "#e8dcf4");   // wall between bedroom and playroom
  // ---- Isla's bedroom back wall, built around a big window
  B.add(new T.BoxGeometry(7, 1.1, 0.3), V(BX, U + 0.55, -8), null, 1, "#e8dcf4"); B.add(new T.BoxGeometry(7, 0.6, 0.3), V(BX, U + 3.1, -8), null, 1, "#e8dcf4");
  B.add(new T.BoxGeometry(1.6, 1.7, 0.3), V(BX - 2.7, U + 1.95, -8), null, 1, "#e8dcf4"); B.add(new T.BoxGeometry(1.6, 1.7, 0.3), V(BX + 2.7, U + 1.95, -8), null, 1, "#e8dcf4");
  B.add(new T.BoxGeometry(3.8, 0.12, 0.4), V(BX, U + 1.1, -7.9), null, 1, "#ffffff");
  B.add(new T.BoxGeometry(7, 3.4, 0.3), V(PX, U + 1.7, -8), null, 1, "#fff0c8");
  B.add(new T.BoxGeometry(0.3, 3.4, 10.2), V(-22, U + 1.7, -2.9), null, 1, "#e8dcf4");
  K.box(W, -15, -5, 0.6, 6);
  // bedroom: bed, desk, the sock drawer (a dresser), a nightstand
  B.add(new T.BoxGeometry(2, 0.5, 3.2), V(-20.6, U + 0.3, -5.6), null, 1, "#f0e8f8"); B.add(new T.BoxGeometry(2, 0.3, 3.2), V(-20.6, U + 0.65, -5.6), null, 1, "#8ad0a0"); B.add(new T.BoxGeometry(1.4, 0.25, 0.6), V(-20.6, U + 0.9, -6.8), null, 1, "#ffffff");
  K.box(W, -20.6, -5.6, 2, 3.2);
  B.add(new T.BoxGeometry(2, 0.08, 0.9), V(-16.4, U + 0.8, -6.8), null, 1, "#c89a6a"); [[-17.3, -7.2], [-15.5, -7.2], [-17.3, -6.4], [-15.5, -6.4]].forEach(function (p) { B.add(new T.BoxGeometry(0.08, 0.8, 0.08), V(p[0], U + 0.4, p[1]), null, 1, "#c89a6a"); }); K.box(W, -16.4, -6.8, 2, 0.9);
  B.add(new T.BoxGeometry(1.6, 1.2, 0.7), V(BX, U + 0.6, -7.4), null, 1, "#e0b880"); [0.35, 0.75].forEach(function (y) { B.add(new T.BoxGeometry(1.4, 0.32, 0.05), V(BX, U + y, -7.02), null, 1, "#d0a870"); });
  B.add(new T.BoxGeometry(0.6, 0.6, 0.6), V(-21.2, U + 0.3, -7.1), null, 1, "#e0b880");
  // the playroom: a toy tractor, beanbags, a toy castle, stuffed animals, paper butterflies in the window
  [["#ff7a8a", -13.6, -6.4], ["#7ac8ff", -12.2, -6.6], ["#ffd84a", -9.4, -5.8]].forEach(function (b) { B.add(new T.SphereGeometry(0.55, 14, 10), V(b[1], U + 0.35, b[2]), null, [1, 0.6, 1], b[0]); K.round(W, b[1], b[2], 0.55); });
  B.add(new T.BoxGeometry(0.7, 0.35, 0.45), V(-10, U + 0.25, -2.4), null, 1, "#3a9a3a"); [[-10.25, -2.6], [-9.75, -2.6], [-10.25, -2.2], [-9.75, -2.2]].forEach(function (w) { B.add(new T.CylinderGeometry(0.12, 0.12, 0.08, 12), V(w[0], U + 0.12, w[1]), [Math.PI / 2, 0, 0], 1, "#2a2a2a"); });
  B.add(new T.BoxGeometry(1.4, 0.8, 1.0), V(-13.4, U + 0.4, -2), null, 1, "#c8c0e8"); [[-14, -1.6], [-12.8, -1.6], [-14, -2.4], [-12.8, -2.4]].forEach(function (t) { B.add(new T.CylinderGeometry(0.18, 0.18, 1.2, 10), V(t[0], U + 0.6, t[1]), null, 1, "#b8b0e0"); B.add(new T.ConeGeometry(0.24, 0.4, 10), V(t[0], U + 1.4, t[1]), null, 1, "#e85a8a"); }); K.box(W, -13.4, -2, 1.6, 1.2);
  B.add(new T.SphereGeometry(0.3, 12, 10), V(-9.2, U + 0.3, -7.2), null, 1, "#a8784a"); B.add(new T.SphereGeometry(0.2, 12, 10), V(-9.2, U + 0.7, -7.2), null, 1, "#a8784a");
  B.add(new T.BoxGeometry(3, 0.04, 2.4), V(PX, U + 0.03, -3.6), null, 1, "#ffcf6a");   // a sunny rug
  // ---- the staircase up the left wall of the living room, and the landing
  for (gi = 0; gi < 12; gi++) { var sz = 3.4 - gi * 0.7, sy = (gi + 1) * U / 12; B.add(new T.BoxGeometry(2.4, sy, 0.72), V(-6.8, sy / 2, sz - 0.35), null, 1, gi % 2 ? "#b8885a" : "#a87a4e"); }
  B.add(new T.BoxGeometry(2.4, U, 2.4), V(-6.8, U / 2, -6.2), null, 1, "#a87a4e");
  B.add(new T.BoxGeometry(0.08, 0.08, 9), V(-5.55, U * 0.55 + 0.9, -1), [Math.atan2(U, 8.4), 0, 0], 1, "#f4f0e8");   // banister
  // ---- downstairs: the living room and the kitchen
  K.room(B, null, { x: -2, z: -2, w: 12, d: 12, floor: "#a87a4e", floor2: "#9c6e44", wall: "#f2e6d0", left: false, right: false });
  K.room(B, W, { x: 10, z: -2, w: 12, d: 12, floor: "#e8e0d0", floor2: "#d8d0c0", wall: "#f8f0dc", left: false });
  K.box(W, -2, -8, 12, 0.6);
  B.add(new T.BoxGeometry(0.3, 3.4, 7), V(4, 1.7, -4.5), null, 1, "#f2e6d0"); K.box(W, 4, -4.5, 0.6, 7);
  // living room: settee with Grandma's blanket, the credenza, a TV, the rug, holiday lights
  B.add(new T.BoxGeometry(3.4, 0.5, 1.1), V(-1, 0.35, 1.2), null, 1, "#6a8ac8"); B.add(new T.BoxGeometry(3.4, 0.8, 0.3), V(-1, 0.8, 1.7), null, 1, "#5a7ab8");
  B.add(new T.BoxGeometry(0.3, 0.7, 1.1), V(-2.6, 0.5, 1.2), null, 1, "#5a7ab8"); B.add(new T.BoxGeometry(0.3, 0.7, 1.1), V(0.6, 0.5, 1.2), null, 1, "#5a7ab8");
  for (var i = 0; i < 6; i++) B.add(new T.BoxGeometry(0.5, 0.06, 1.2), V(-2.2 + i * 0.5, 0.62, 1.1), null, 1, ["#c83a3a", "#3a9a4a"][i % 2]);   // the crocheted blanket
  K.box(W, -1, 1.3, 3.6, 1.3);
  K.rug(B, -1, -2.5, 5, 3.4, "#c87a4a", "#e0a070");
  B.add(new T.BoxGeometry(3, 0.9, 0.7), V(-3.4, 0.45, -7.4), null, 1, "#7a4a2a"); K.box(W, -3.4, -7.4, 3, 0.8);   // the credenza
  B.add(new T.BoxGeometry(2.4, 0.7, 0.5), V(1.6, 0.35, -7.5), null, 1, "#3a3a40"); B.add(new T.BoxGeometry(2.6, 1.5, 0.12), V(1.6, 1.5, -7.55), null, 1, "#1a1a1e"); K.box(W, 1.6, -7.5, 2.6, 0.7);
  // kitchen: counters, the stove, the fridge, the table
  B.add(new T.BoxGeometry(8, 0.95, 0.9), V(10, 0.47, -7.3), null, 1, "#f4f0e8"); B.add(new T.BoxGeometry(8, 0.08, 1), V(10, 0.98, -7.3), null, 1, "#5a5a60"); K.box(W, 10, -7.3, 8, 1);
  B.add(new T.BoxGeometry(1.2, 2.2, 0.9), V(14.6, 1.1, -7.3), null, 1, "#e8ecf0");
  B.add(new T.BoxGeometry(1.3, 0.04, 0.8), V(8.5, 1.03, -7.3), null, 1, "#1a1a1e");
  K.table(B, W, 10, -1.5, 3, 1.6, 0.8, "#b8885a"); [[8.8, -0.4, Math.PI], [11.2, -0.4, Math.PI], [8.8, -2.6, 0], [11.2, -2.6, 0]].forEach(function (c) { K.chair(B, c[0], c[1], c[2], "#9a6a42"); });
  // the front yard: lawn, path, mailbox, fence, and the street with the neighbors' houses
  B.add(new T.BoxGeometry(46, 0.06, 0.2), V(-3, 0.03, 15.3), null, 1, "#d8d0c0");
  for (i = 0; i < 4; i++) B.add(new T.BoxGeometry(1.2, 0.05, 1.2), V(-4, 0.03, 5.5 + i * 2.4), null, 1, "#d8c8b0");
  B.add(new T.BoxGeometry(60, 0.04, 6), V(-3, 0.02, 19), null, 1, "#4a4a50");
  for (i = 0; i < 18; i++) B.add(new T.BoxGeometry(0.12, 1, 0.12), V(-19 + i * 1.9, 0.5, 4.6), null, 1, "#f4f0e8");
  B.add(new T.BoxGeometry(34, 0.08, 0.06), V(-3, 0.85, 4.6), null, 1, "#f4f0e8");
  B.add(new T.BoxGeometry(0.15, 1.1, 0.15), V(1, 0.55, 14), null, 1, "#5a5a5a"); B.add(new T.BoxGeometry(0.5, 0.35, 0.3), V(1, 1.2, 14), null, 1, "#3a5aa8");
  [[-18, 28, "#e8c8a0", "#8a4a3a"], [-4, 30, "#f0e0c8", "#5a6a8a"], [10, 28, "#d8e0e8", "#7a3a3a"]].forEach(function (h) {
    B.add(new T.BoxGeometry(9, 4, 6), V(h[0], 2, h[1]), null, 1, h[2]);
    B.add(new T.ConeGeometry(7, 3, 4), V(h[0], 5.5, h[1]), [0, Math.PI / 4, 0], [1, 1, 0.7], h[3]);
  });
  K.addPalm(B, -26, 0, 26, 1.2, r); K.addPalm(B, 20, 0, 25, 1.1, r);
  B.add(new T.SphereGeometry(4, 20, 14), V(0, -0.2, -60), null, [14, 4, 4], "#c8a078");   // Camelback mountains, far away
  scene.add(B.build());
  var gr = C.grass({ n: 2600, x0: -20, x1: 14, z0: 5, z1: 15, colors: ["#6aaa4a", "#5a9a3e", "#7ab852"], h: 0.4, seed: 8, inside: function (x, z) { return Math.abs(x + 4) > 0.8 && Math.abs(x + 17) > 2.9; } }); scene.add(gr);
  // the forsythia bush by the mailbox (it becomes a palm tree on the strange Saturday)
  var bush = new T.Group(); bush.position.set(2.6, 0, 13.6); scene.add(bush); K.round(W, 2.6, 13.6, 0.9);
  for (i = 0; i < 9; i++) { var a = i / 9 * 6.28; var st = mesh(new T.CylinderGeometry(0.02, 0.04, 1.6, 4), std("#7a5a3a"), Math.cos(a) * 0.2, 0.7, Math.sin(a) * 0.2); st.rotation.set(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4); bush.add(st); }
  var palm = new T.Group(); palm.position.copy(bush.position); scene.add(palm); var PB = K.Batch({ r: 0.8 }); K.addPalm(PB, 0, 0, 0, 0.55, r); palm.add(PB.build()); palm.visible = false;
  // the snow patch on the lawn (the very first strange thing)
  var snowPatch = mesh(new T.CircleGeometry(1.4, 28), std("#ffffff", { r: 0.9 }), -9, 0.05, 10); snowPatch.rotation.x = -Math.PI / 2; scene.add(snowPatch); snowPatch.visible = false;
  var flakes = C.field({ n: 60, r: 1.4, y0: 0, y1: 6, size: 0.18, color: "#ffffff", vy: -0.6, wander: 0.15 }); flakes.position.set(-9, 0, 10); scene.add(flakes); K.tickable(W, flakes); flakes.visible = false;
  // the juniper wreath on the front window, brass candlesticks, holiday lights
  var wreath = mesh(new T.TorusGeometry(0.4, 0.12, 8, 20), std("#2a6a3a"), -1, 2.3, -7.8); scene.add(wreath);
  var candle = mesh(new T.CylinderGeometry(0.06, 0.1, 0.4, 10), std("#d8a83a", { m: 0.8, r: 0.25 }), -4.6, 1.1, -7.4); scene.add(candle);
  var angel = mesh(new T.ConeGeometry(0.12, 0.35, 10), std("#f4f0e8", { r: 0.3 }), -3.4, 1.08, -7.4); scene.add(angel);
  var bowl = mesh(new T.SphereGeometry(0.2, 12, 8, 0, 6.28, 0, 1.6), std("#2a6ad8", { r: 0.1, m: 0.3 }), -2.4, 1.0, -7.4); scene.add(bowl);
  var lights = [];
  for (i = 0; i < 14; i++) { var lb = C.glowSprite(["#ff5a5a", "#5aff7a", "#ffd84a", "#5ab8ff"][i % 4], 0.5, 0.9); lb.position.set(-5.5 + i * 0.7, 3.0 + Math.sin(i) * 0.1, -7.7); scene.add(lb); lights.push(lb); }
  // the people of the house 
  var mom = TEAM.buildPerson({ hair: "wavy", hairColor: "#5a3a22", top: "#c84a6a", eyes: "#4a6a3a", scale: 1.2 });
  var dad = TEAM.buildPerson({ hair: "messy", hairColor: "#4a3020", top: "#3a6a9a", glasses: "#2a2a2a", eyes: "#4a3a2a", scale: 1.25 });
  mom.position.set(9, 0, -5.8); mom.rotation.y = Math.PI; dad.position.set(-1, 0.25, 1.25); dad.rotation.y = Math.PI;
  scene.add(mom); scene.add(dad);
  W.ticks.push(function (t, dt) { CAST.animate(mom, dt); CAST.animate(dad, dt); lights.forEach(function (l, k) { l.material.opacity = 0.6 + Math.sin(t * 3 + k) * 0.35; }); });
  // night: the web of threads in the sky, and the Tangler at its middle
  var web = new T.Group(); web.position.set(-10, 34, -70); scene.add(web); web.visible = false;
  var WC = ["#ffd36b", "#c8d8ff", "#9ad8ff", "#ff9ad0", "#a8ff9a"];
  for (i = 0; i < 16; i++) { var aa = i / 16 * Math.PI * 2; web.add(C.thread([V(0, 0, 0), V(Math.cos(aa) * 30, Math.sin(aa) * 18, 0), V(Math.cos(aa + 0.2) * 70, Math.sin(aa + 0.2) * 40, 5)], WC[i % 5], { r: 0.12, op: 0.6 })); }
  for (var ring = 1; ring <= 5; ring++) { var pts = []; for (i = 0; i <= 32; i++) { var a2 = i / 32 * Math.PI * 2; pts.push(V(Math.cos(a2) * ring * 9, Math.sin(a2) * ring * 5.5, 0)); } web.add(C.thread(pts, WC[ring % 5], { r: 0.08, op: 0.45, closed: true })); }
  var tangler = CAST.buildTangler(); tangler.scale.setScalar(4.5); tangler.position.set(0, -8, 2); web.add(tangler);
  W.ticks.push(function (t, dt) { if (web.visible) { CAST.animate(tangler, dt); web.rotation.z = Math.sin(t * 0.1) * 0.03; } });

  // ---- the times of day
  var TIMES = {
    day: { top: "#4a8ae8", mid: "#bcdcff", bot: "#f8e8d0", stars: 0, hemi: 0.6, sunI: 1.0, sunC: "#fff0d4", fog: "#f0e4d0", sunSize: 1, lamps: 0 },
    morning: { top: "#6a9ae0", mid: "#ffd8b0", bot: "#ffe8c8", stars: 0, hemi: 0.6, sunI: 0.95, sunC: "#ffd8a8", fog: "#f8e0c8", sunSize: 1.2, lamps: 0.3 },
    evening: { top: "#2a2a6a", mid: "#e88a6a", bot: "#ffc890", stars: 0.3, hemi: 0.45, sunI: 0.6, sunC: "#ffa868", fog: "#c88a7a", sunSize: 1.6, lamps: 1.2 },
    night: { top: "#04061a", mid: "#141a44", bot: "#2a2a4a", stars: 1.3, hemi: 0.3, sunI: 0.35, sunC: "#8aa0e8", fog: "#141a3a", sunSize: 0, lamps: 1.6 },
  };
  var lamp1 = new T.PointLight("#ffc880", 0, 14, 2); lamp1.position.set(-1, 2.8, -2); scene.add(lamp1);
  var lamp2 = new T.PointLight("#ffd8a0", 0, 12, 2); lamp2.position.set(-15, U + 2.6, -3); scene.add(lamp2);
  var lamp3 = new T.PointLight("#ffe0b0", 0, 12, 2); lamp3.position.set(10, 2.8, -3); scene.add(lamp3);
  W.lamps = [lamp1, lamp2, lamp3];
  W.vivOverride = 1;
  W.vivid.add(scene);
  function setTime(n) { K.retime(W, TIMES[n]); web.visible = n === "night"; }

  // ---- December: frost on the lawn, a pale sun, the family car in the driveway
  var frost = C.field({ n: 260, r: 16, y0: 0.04, y1: 0.35, size: 0.09, color: "#eaf6ff", op: 0.8, wander: 0.01, pulse: true }); frost.position.set(-3, 0, 10); scene.add(frost); K.tickable(W, frost);
  mom.visible = false; dad.visible = false;
  var DB = K.Batch({ r: 0.9 });
  DB.add(new T.BoxGeometry(5.4, 0.06, 13.4), V(-17, 0.03, 9.1), null, 1, "#cfc8bc");   // the driveway
  [[-26, 9], [-23.5, 13], [11, 8], [13.5, 4.5]].forEach(function (p, k) { K.addCactus(DB, p[0], p[1], 0.8 + (k % 2) * 0.3); });
  scene.add(DB.build());
  var car = K.car({ color: "#c84a3a", rack: true }); car.position.set(-17, 0, 9.2); scene.add(car); K.box(W, -17, 9.2, 2.2, 4.6);
  var notebook = new T.Group(); notebook.position.set(-16.4, U + 0.86, -6.8); scene.add(notebook); notebook.add(mesh(new T.BoxGeometry(0.6, 0.04, 0.45), std("#f8f4ea"))); notebook.add(mesh(new T.BoxGeometry(0.62, 0.02, 0.47), std("#5a3ab0"), 0, -0.03, 0));
  // the invitation, propped on the desk (it glows a little: it has been read a hundred times)
  var invite = K.picture(0.5, 0.36, 256, 184, function (g, w, h) { g.fillStyle = "#fdf8ec"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c8a040"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#1a2a5a"; g.font = "700 30px Fredoka"; g.textAlign = "center"; g.fillText("JPL", w / 2, 56); g.font = "600 20px Fredoka"; g.fillText("You are invited!", w / 2, 100); g.fillText("Math Camp", w / 2, 132); g.fillStyle = "#c83a3a"; g.beginPath(); g.arc(w / 2, 160, 10, 0, 6.28); g.fill(); });
  invite.position.set(-15.9, U + 1.05, -7.05); invite.rotation.x = -0.25; scene.add(invite);

  // small things to pack, laid out meticulously (each one is its own little group)
  function thing(parts) { var g = new T.Group(); parts.forEach(function (p) { var m = mesh(p[0], std(p[1], p[3] || {}), p[2][0], p[2][1], p[2][2]); if (p[4]) m.rotation.set(p[4][0], p[4][1], p[4][2]); g.add(m); }); return g; }
  var B3 = function (w, h, d) { return new T.BoxGeometry(w, h, d); }, CY = function (a, b, h) { return new T.CylinderGeometry(a, b, h, 14); }, SP = function (r) { return new T.SphereGeometry(r, 16, 12); };
  var PACK = [
    thing([[CY(0.03, 0.03, 0.5), "#ffd84a", [-0.08, 0.03, 0], {}, [0, 0, Math.PI / 2]], [CY(0.03, 0.03, 0.5), "#ffd84a", [0, 0.03, 0.08], {}, [0, 0, Math.PI / 2]], [CY(0.03, 0.03, 0.5), "#ffd84a", [0.08, 0.03, -0.08], {}, [0, 0, Math.PI / 2]]]),   // three sharpened pencils
    thing([[B3(0.5, 0.05, 0.62), "#f4f8ff", [0, 0.03, 0]], [B3(0.52, 0.03, 0.64), "#3a7ad8", [0, 0.0, 0]]]),     // the graphing notebook
    thing([[B3(0.32, 0.4, 0.14), "#e8b060", [0, 0.2, 0]], [B3(0.3, 0.08, 0.15), "#c8402a", [0, 0.3, 0]]]),       // granola
    thing([[B3(0.42, 0.22, 0.24), "#7ac8ff", [0, 0.11, 0]], [B3(0.14, 0.12, 0.08), "#ffffff", [0, 0.27, 0]]]),   // tissues
    thing([[B3(0.6, 0.12, 0.45), "#c83a5a", [0, 0.06, 0]], [B3(0.6, 0.04, 0.45), "#a82a4a", [0, 0.13, 0]]]),    // a folded sweater
    thing([[SP(0.18), "#a87aff", [0, 0.18, 0]], [CY(0.01, 0.01, 0.4), "#a87aff", [0.18, 0.05, 0.1], {}, [0, 0, 1.2]]]),   // a ball of yarn
    thing([[B3(0.18, 0.06, 0.3), "#ff9a3a", [-0.13, 0.03, 0]], [B3(0.18, 0.06, 0.3), "#ff9a3a", [0.13, 0.03, 0]]]),   // knit mittens
    thing([[CY(0.14, 0.14, 0.28), "#d8f0ff", [0, 0.14, 0], { op: 0.55 }], [SP(0.04), "#ff5a8a", [0.03, 0.08, 0]], [SP(0.04), "#5ab8ff", [-0.04, 0.1, 0.03]], [SP(0.04), "#ffd84a", [0, 0.16, -0.03]]]),   // a jar of buttons
    thing([[B3(0.55, 0.2, 0.5), "#2a8a9a", [0, 0.1, 0]], [B3(0.5, 0.06, 0.06), "#1a6a7a", [0, 0.2, -0.1]], [B3(0.5, 0.06, 0.06), "#1a6a7a", [0, 0.2, 0.1]]]),   // the puffy vest
    thing([[CY(0.13, 0.13, 0.22), "#e8c878", [0, 0.11, 0], { m: 0.8, r: 0.3 }], [CY(0.14, 0.14, 0.04), "#c88a3a", [0, 0.23, 0], { m: 0.8, r: 0.3 }]]),   // a jar of pennies
    thing([[B3(0.42, 0.14, 0.3), "#ffffff", [0, 0.07, 0]], [B3(0.44, 0.04, 0.32), "#5ad86a", [0, 0.15, 0]]]),   // a lunchbox
    thing([[CY(0.05, 0.07, 0.42), "#e8e8f0", [0, 0.21, 0], { m: 0.6, r: 0.3 }], [CY(0.06, 0.06, 0.08), "#3a5aa8", [0, 0.46, 0]]]),   // a calculator? no: a flashlight
  ];
  PACK.forEach(function (it, k) { it.position.set(-21 + (k % 4) * 1.2, U + 0.02, -3.5 + Math.floor(k / 4) * 1.05); it.scale.setScalar(1.6); scene.add(it); });
  var backpack = new T.Group(); backpack.position.set(-15.9, U, -1.6); scene.add(backpack);
  backpack.add(mesh(B3(0.7, 0.9, 0.42), std("#7a4ad8"), 0, 0.45, 0)); backpack.add(mesh(B3(0.5, 0.35, 0.12), std("#9a6af0"), 0, 0.35, 0.26)); backpack.add(mesh(new T.TorusGeometry(0.2, 0.04, 8, 16, Math.PI), std("#5a2ab0"), 0, 0.9, 0));
  var stA = K.reveal(W, {
    items: PACK, at: [-16, 0.8], face: [-19, U, -2.6], cam: [-14.4, U + 4.8, 4.6, -19, U + 0.1, -2.6], lift: 0.4, color: "#c8b8ff",
  });

  // ---- B. the bake-sale ledger: a tray, the money, the receipt, and the shelter's thank-you
  var tray = thing([[B3(1.3, 0.04, 0.9), "#b8bcc8", [0, 0, 0], { m: 0.8, r: 0.3 }]]);
  for (i = 0; i < 12; i++) tray.add(mesh(CY(0.11, 0.11, 0.04), std("#c88a4a"), -0.5 + (i % 4) * 0.33, 0.04, -0.3 + Math.floor(i / 4) * 0.3));
  var cash = thing([[B3(0.5, 0.03, 0.26), "#7ac87a", [0, 0, 0]], [B3(0.5, 0.03, 0.26), "#6ab86a", [0.04, 0.03, 0.02], {}, [0, 0.2, 0]], [CY(0.08, 0.08, 0.18), "#e8c040", [-0.36, 0.09, 0], { m: 0.9, r: 0.25 }]]);
  var receipt = thing([[B3(0.3, 0.01, 0.5), "#fffaf0", [0, 0, 0]], [B3(0.2, 0.25, 0.16), "#e8d0a0", [0.32, 0.12, 0]]]);
  var jar = thing([[CY(0.24, 0.24, 0.5), "#d8f0ff", [0, 0.25, 0], { op: 0.5 }], [CY(0.22, 0.22, 0.3), "#7ac87a", [0, 0.17, 0]], [SP(0.12), "#ff7ab8", [0, 0.62, 0]]]);
  var sign400 = K.label("$400 for the animal shelter!", "#ffe68a", 3.4); sign400.position.set(0, 1.1, 0); jar.add(sign400);
  [[tray, 9.2, -1.6], [cash, 10.2, -1.2], [receipt, 10.9, -1.8], [jar, 10.4, -1.9]].forEach(function (p) { p[0].position.set(p[1], 0.86, p[2]); scene.add(p[0]); });
  var stB = K.reveal(W, { items: [tray, cash, receipt, jar], at: [10, 1.8], face: [10, 0.8, -1.5], cam: [12.4, 4.4, 5.8, 10, 0.9, -1.6], lift: 0.5, color: "#7ae0a0" });

  // ---- C. cookies for the road: twelve cookies on a baking sheet, frosted one by one
  var sheet = mesh(B3(4.6, 0.03, 1.1), std("#c8ccd4", { m: 0.85, r: 0.3 }), 10.2, 1.04, -7.3); scene.add(sheet);
  var FROST = ["#ff7ab8", "#7ac8ff", "#ffe14a", "#7ae0a0", "#ffffff", "#c8a0ff"];
  var frosts = [];
  for (i = 0; i < 12; i++) {
    var cx = 8.3 + (i % 6) * 0.76, cz = -7.55 + Math.floor(i / 6) * 0.5;
    scene.add(mesh(CY(0.2, 0.2, 0.06), std("#c88a4a"), cx, 1.09, cz));
    var fr = new T.Group(); fr.position.set(cx, 1.13, cz); scene.add(fr);
    fr.add(mesh(CY(0.17, 0.18, 0.03), std(FROST[i % 6], { r: 0.35 }), 0, 0, 0));
    for (var sp2 = 0; sp2 < 5; sp2++) fr.add(mesh(B3(0.05, 0.02, 0.02), std(FROST[(i + sp2 + 2) % 6]), Math.cos(sp2 * 1.3) * 0.09, 0.025, Math.sin(sp2 * 1.3) * 0.09));
    frosts.push(fr);
  }
  var stC = K.reveal(W, { items: frosts, at: [12.6, -4.4], face: [10.2, 1, -7.3], cam: [9.4, 4.4, -1.2, 10.2, 0.9, -7.3], lift: 0.2, color: "#ffd0ec", sfx: "pop" });

  // ---- D. forty percent chance of rain: load the car
  var LOAD = [
    [thing([[B3(0.9, 0.6, 0.35), "#3a6ac8", [0, 0.3, 0]]]), [-0.4, 1.86, -0.8]], [thing([[B3(0.8, 0.5, 0.35), "#e8803a", [0, 0.25, 0]]]), [0.4, 1.81, -0.8]],
    [thing([[CY(0.05, 0.05, 1.1), "#c83a3a", [0, 0.06, 0], {}, [0, 0, Math.PI / 2]]]), [-0.3, 1.6, 0.2]], [thing([[CY(0.05, 0.05, 1.1), "#ffd84a", [0, 0.06, 0], {}, [0, 0, Math.PI / 2]]]), [0.3, 1.6, 0.2]],
    [thing([[B3(0.6, 0.3, 0.45), "#f4e8d0", [0, 0.15, 0]], [B3(0.62, 0.04, 0.47), "#ff7ab8", [0, 0.31, 0]]]), [0, 0.95, -1.75]],
    [thing([[CY(0.2, 0.2, 1.2), "#5a8a4a", [0, 0.2, 0], {}, [0, 0, Math.PI / 2]]]), [0, 1.78, -1.3]],
    [thing([[B3(0.6, 0.45, 0.4), "#3aa8d8", [0, 0.22, 0]], [B3(0.62, 0.08, 0.42), "#ffffff", [0, 0.47, 0]]]), [-0.5, 0.95, -1.65]],
    [thing([[B3(0.35, 0.3, 0.2), "#e8c040", [0, 0.15, 0]]]), [0.55, 0.95, -1.65]],
    [thing([[CY(0.28, 0.34, 0.18), "#8a5a3a", [0, 0.09, 0]], [CY(0.42, 0.42, 0.03), "#8a5a3a", [0, 0.02, 0]]]), [0, 1.62, -0.2]],
    [thing([[B3(0.5, 0.14, 0.35), "#f4f0ff", [0, 0.07, 0]]]), [-0.45, 1.62, -1.75]],
    [thing([[CY(0.08, 0.08, 0.34), "#c83a3a", [0, 0.17, 0], { m: 0.6, r: 0.3 }]]), [0.5, 1.62, -1.6]],
    [thing([[B3(0.5, 0.6, 0.3), "#7a4ad8", [0, 0.3, 0]]]), [0.2, 1.62, -1.75]],
  ];
  var pile = V(-13.6, 0.2, 9.6), loadItems = LOAD.map(function (L) { var it = L[0]; it.userData.home = V(-17 + L[1][0], L[1][1], 9.2 + L[1][2]); it.position.copy(it.userData.home); scene.add(it); return it; });
  var stD = K.reveal(W, {
    items: loadItems, at: [-12.4, 11.6], face: [-17, 1, 9], cam: [-10.2, 4.8, 17, -16.4, 1.0, 8.4], lift: 0.4, sfx: "boing", dur: 0.8,
    on: function (it, k) { it.visible = true; it.position.lerpVectors(pile, it.userData.home, C.easeOut(k)); it.position.y += Math.sin(k * Math.PI) * 2.6; it.rotation.y = (1 - k) * 4; },
  });
  W.stages = [stA, stB, stC, stD];
  W.spawn = { x: -1, z: 9, face: Math.PI };
  W.letterSpots = [[-19, 0.4], [-3, -4.5], [12, 2], [-11, 13], [6, 11], [-11.5, -5], [2, -1]];
  W.hatSpot = [13.6, -4.2];   // the baker's hat, in the bake-sale box in the kitchen
  W.setStage = function () { setTime("morning"); bush.visible = true; palm.visible = false; };
  W.reset = function () { snowPatch.visible = false; flakes.visible = false; };
  W.look = { bloom: 0.3, vig: 0.3, warm: -0.02 };
  W.objs = { mom: mom, dad: dad, setTime: setTime, notebook: notebook, car: car, backpack: backpack, invite: invite, loadItems: loadItems, frosts: frosts };
  return W;
});
