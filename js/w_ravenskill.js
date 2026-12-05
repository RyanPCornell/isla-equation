// ============================================================================
//  CHAPTER 4 — RAVENSKILL MARKET DAY (the town square from the first game, now
//  in morning sunshine, with market stalls, bunting, a bakery, and the toads).
//    A. The Bakery Muddle: every word bakes one loaf right.
//    B. The Moon Clock Runs Silly: untie the gears (last in, first out).
//    C. The Toad Parade: every word brings one float into line.
// ============================================================================
LIFE.legacy("ravenskill", function (W) {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, scene = W.scene;
  LIFE.relight(W, { top: "#5a8ae0", mid: "#c8dcf8", bot: "#f8e8d0", stars: 0, sunSize: 1.1, sunDir: V(0.5, 0.45, -0.5), hemi: 0.8, hemiC: "#fff4e0", sunI: 1.35, sunC: "#fff0d4", fog: "#e0e4ec", env: ["#c8dcf8", "#f8e8d0", "#8a8070"] });
  W.look = { bloom: 0.32, vig: 0.3, warm: 0.05 };
  if (W.objs.stranger) W.objs.stranger.visible = false;
  var CZ = W.objs.CZ || -25;
  // ---- market stalls with striped awnings, bunting, flowers, birds
  var MB = K.Batch({ r: 0.85 });
  var STALLS = [[-12, -6, "#e85a4a"], [12, -6, "#4a8ae8"], [-16, 4, "#5ac06a"], [16, 6, "#e8a040"], [-6, 16, "#a87aff"], [10, 16, "#ff7ab8"]];
  STALLS.forEach(function (st) {
    MB.add(new T.BoxGeometry(3, 1, 1.4), V(st[0], 0.5, st[1]), null, 1, "#8a6a42");
    for (var k = 0; k < 6; k++) MB.add(new T.BoxGeometry(0.5, 0.06, 1.8), V(st[0] - 1.25 + k * 0.5, 2.5, st[1]), [0.25, 0, 0], 1, k % 2 ? st[2] : "#ffffff");
    [-1.4, 1.4].forEach(function (dx) { MB.add(new T.CylinderGeometry(0.05, 0.05, 2.5, 6), V(st[0] + dx, 1.25, st[1] - 0.6), null, 1, "#6a4a2a"); });
    for (k = 0; k < 6; k++) MB.add(new T.SphereGeometry(0.15, 8, 6), V(st[0] - 1.1 + k * 0.45, 1.15, st[1]), null, 1, ["#e83a3a", "#ffd84a", "#7ac04a", "#ff9a3a"][k % 4]);
    K.box(W, st[0], st[1], 3.2, 1.6);
  });
  scene.add(MB.build());
  for (var i = 0; i < 26; i++) { var a = i / 26 * Math.PI * 2, fl = mesh(new T.ConeGeometry(0.22, 0.4, 3), std(["#ff5a8a", "#ffd84a", "#5ab8ff", "#5ad86a"][i % 4]), Math.cos(a) * 15, 4.6 + Math.sin(i * 1.7) * 0.2, Math.sin(a) * 15 + 3); fl.rotation.x = Math.PI; scene.add(fl); }
  LIFE.garden(W, { flowers: { n: 500, x0: -24, x1: 24, z0: -20, z1: 27, colors: ["#ff7ab8", "#ffd84a", "#ffffff"], seed: 41, inside: function (x, z) { var d = Math.hypot(x, z - 3); return d > 20 && d < 24.5; } },
    butterflies: { x: 0, z: 4, r: 13, n: 12 }, birds: { x: 0, z: -10, n: 8 }, clouds: { n: 8, y: 70 } });

  // ======================================================================== A. the bakery muddle
  var bake = new T.Group(); bake.position.set(-10, 0, 10); scene.add(bake); K.box(W, -10, 10, 5.4, 1.6);
  bake.add(mesh(new T.BoxGeometry(5.2, 1, 1.4), std("#c8a070"), 0, 0.5, 0));
  bake.add(mesh(new T.BoxGeometry(5.6, 0.12, 2.2), std("#e8d8c0"), 0, 2.8, -0.3));
  var sg = K.sign("MR. CRUMB'S BAKERY", { w: 4, tw: 1024, th: 160, size: 80, bg: "#7a3a2a", color: "#ffe68a" }); sg.position.set(0, 3.3, 0.4); bake.add(sg);
  var loaves = [];
  for (i = 0; i < 10; i++) {
    var lf = new T.Group(); lf.position.set(-2.2 + (i % 5) * 1.1, 1.15, i < 5 ? 0.3 : -0.3); bake.add(lf);
    var dough = mesh(C.sphere(0.22, 12, 10), std("#f4ead8"), 0, 0, 0); dough.scale.set(1, 0.6, 1); lf.add(dough);
    var loaf = mesh(C.capsule(0.18, 0.32, 12), std("#c8803a", { r: 0.6 }), 0, 0.05, 0); loaf.rotation.z = Math.PI / 2; loaf.visible = false; lf.add(loaf);
    loaves.push({ g: lf, dough: dough, loaf: loaf });
  }
  var steam = C.field({ n: 24, r: 2.2, y0: 1.2, y1: 3.2, size: 0.8, color: "#ffffff", tex: C.smokeTex, normal: true, op: 0.3, vy: 0.5 }); bake.add(steam); W.ticks.push(function (t, dt) { steam.userData.tick(t, dt); });
  var stA = K.stage(W, {
    at: [-10, 14], face: [-10, 1.2, 10], cam: [-8, 3.8, 18.5, -10, 1.1, 9.6],
    target: function (i) { return K.worldPos(loaves[i].g); },
    hit: function (i) { var L = loaves[i - 1]; AUDIO.sfx("ignite"); return tw(0.7, function (k) { L.dough.scale.set(1 + k * 0.4, 0.6 + k * 0.3, 1 + k * 0.4); }).then(function () { L.dough.visible = false; L.loaf.visible = true; C.burst(scene, K.worldPos(L.g), { color: "#ffd08a", n: 30, speed: 3 }); }); },
    reset: function () { loaves.forEach(function (L) { L.dough.visible = true; L.dough.scale.set(1, 0.6, 1); L.loaf.visible = false; }); },
    done: function () { loaves.forEach(function (L) { L.dough.visible = false; L.loaf.visible = true; }); },
  });

  // ======================================================================== B. the Moon Clock runs silly: untie the gears
  var knot = K.makeKnot(scene, V(0, 6, CZ + 9), { r: 2.4 });
  knot.loops.forEach(function (L) { L.torus.geometry.dispose(); L.torus.geometry = new T.TorusGeometry(1.2, 0.16, 6, 16); });   // chunky, gear-like loops
  var stB = K.stage(W, {
    at: [0, -6], face: [0, 5, CZ + 9], cam: [2.6, 4.6, 2, 0, 5.6, CZ + 9],
    choose: K.knotChoose(knot, 2),
    target: function () { var L = knot.next(); return L ? K.worldPos(L.g) : V(0, 6, CZ + 9); },
    hit: function () { var L = knot.next(); AUDIO.sfx("bell"); return L ? knot.untie(L) : wait(0.4); },
    reset: function () { knot.reset(); knot.g.visible = true; },
    done: function () { knot.finish(); knot.g.visible = false; },
  });

  // ======================================================================== C. the Toad Parade
  var floats = [];
  for (i = 0; i < 10; i++) {
    var f = new T.Group(), a2 = i / 10 * Math.PI * 2; f.userData.from = V(Math.cos(a2) * 19, 0, Math.sin(a2) * 19 + 3); f.userData.to = V(-13.5 + i * 3, 0, 9);
    f.position.copy(f.userData.from); scene.add(f);
    f.add(mesh(new T.BoxGeometry(2.2, 0.6, 1.4), std(["#ff7ab8", "#ffd84a", "#5ab8ff", "#5ad86a", "#a87aff"][i % 5]), 0, 0.5, 0));
    [-0.8, 0.8].forEach(function (dx) { [-0.5, 0.5].forEach(function (dz) { var wh = mesh(new T.CylinderGeometry(0.22, 0.22, 0.1, 12), std("#2a2a2a"), dx, 0.22, dz); wh.rotation.x = Math.PI / 2; f.add(wh); }); });
    var toad = TEAM.buildToad(); toad.scale.setScalar(5); toad.position.y = 1.05; f.add(toad);
    var jb = CAST.buildJumbly(); jb.scale.setScalar(0.7); jb.position.set(0.7, 0.8, 0); f.add(jb); f.userData.jb = jb;
    floats.push(f);
  }
  W.ticks.push(function (t, dt) { floats.forEach(function (f, k) { if (f.userData.jb.visible) CAST.animate(f.userData.jb, dt); f.children[5] && (f.children[5].rotation.y = Math.sin(t * 2 + k) * 0.3); }); });
  var stC = K.stage(W, {
    at: [0, 14], face: [0, 1, 9], cam: [0, 7.6, 22.5, 0, 0.6, 6],
    target: function (i) { return floats[i].position.clone().add(V(0, 1.4, 0)); },
    hit: function (i) {
      var f = floats[i - 1], from = f.position.clone(); AUDIO.sfx("boing");
      return tw(1.0, function (k) { f.position.lerpVectors(from, f.userData.to, k); f.rotation.y = (1 - k) * 3; }).then(function () { f.userData.jb.visible = false; C.burst(scene, f.position.clone().add(V(0.7, 1.2, 0)), { color: "#ffe68a", n: 40, speed: 5 }); if (i === 10) AUDIO.sfx("fanfare"); });
    },
    reset: function () { floats.forEach(function (f) { f.position.copy(f.userData.from); f.userData.jb.visible = true; }); },
    done: function () { floats.forEach(function (f) { f.position.copy(f.userData.to); f.rotation.y = 0; f.userData.jb.visible = false; }); },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 25, face: Math.PI };
  W.letterSpots = [[-12, 19], [13, 17], [-14, -2], [12, -3], [4, 6]];
  W.hatSpot = [20, -4];   // the golden headdress, by the old reservoir wall
  W.setStage = function (s) { knot.g.visible = s === 1; };
});
