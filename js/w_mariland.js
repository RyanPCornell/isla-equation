// ============================================================================
//  CHAPTER 8 — MARILAND (new: Kuromi's home). Very pink. Round pastel houses
//  with heart windows, lollipop trees, a rainbow over the pond, My Melody's
//  garden, and Kuromi's castle, which is black, with tasteful skulls.
//    A. My Melody's Garden: every word plants one flower in the right bed.
//    B. Kuromi's Castle Chaos: Jumblies painting it pink (tap the glowing one).
//    C. The Nice Prank War: every word sets up one happy surprise.
// ============================================================================
KIT.register("mariland", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("mariland"), r = C.rng(888);
  var B0 = W.B0 = K.base({
    fog: "#ffd4ea", fogNear: 70, fogFar: 200,
    sky: { top: "#5a98f0", mid: "#ffcce6", bot: "#fff4e0", sunDir: V(0.3, 0.5, -0.6), sun: "#fff4d0", sunSize: 1.2 },
    env: ["#ffd8ec", "#fff4e0", "#c89aa8"],
    light: { sky: "#fff0f8", ground: "#b0809a", hemi: 0.66, sun: "#fff0e0", sunI: 1.3, sunPos: V(20, 40, 25), shadowR: 45 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky); W.look = { bloom: 0.45, vig: 0.28, warm: 0.04 };
  W.heightAt = function (x, z) { var d = Math.hypot(x, z - 4); return d > 30 ? (d - 30) * 0.3 : (C.fbm(x * 0.07, z * 0.07, 2) - 0.5) * 0.4; };
  W.walkable = function (x, z) { return Math.hypot(x, z - 4) < 27 && !(Math.hypot(x - 14, z - 4) < 3.2); };
  var ground = W.ground = C.terrain(140, 120, W.heightAt, function (x, z) { var n = C.noise(x * 0.3, z * 0.3), d = Math.hypot(x, z - 4); if (d > 28) return n > 0.5 ? "#6cc066" : "#5eb45c"; var m = C.fbm(x * 0.12, z * 0.12, 3); return m > 0.58 ? "#7ccc68" : n > 0.6 ? "#8cd874" : n > 0.3 ? "#84d26e" : "#96de7c"; });
  scene.add(ground);
  var B = K.Batch({ r: 0.75 });
  // a winding pastel path
  for (var i = 0; i < 40; i++) { var pz = 26 - i * 1.1, px = Math.sin(pz * 0.15) * 3; B.add(new T.CylinderGeometry(0.9, 0.9, 0.06, 14), V(px, W.heightAt(px, pz) + 0.02, pz), null, 1, ["#ffd0e8", "#ffe8c0", "#d8e8ff"][i % 3]); }
  // round pastel houses with heart windows
  var HC = ["#ffd0e8", "#d8e8ff", "#fff0c0", "#e0d0ff", "#d0f0e0"];
  [[-22, 14], [-24, 0], [-18, -12], [20, -14], [24, 14], [-10, 26], [12, 26]].forEach(function (h, k) {
    var y = W.heightAt(h[0], h[1]);
    B.add(new T.CylinderGeometry(3, 3.2, 4, 20), V(h[0], y + 2, h[1]), null, 1, HC[k % 5]);
    B.add(new T.SphereGeometry(3.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), V(h[0], y + 4, h[1]), null, [1, 0.8, 1], ["#ff7ab8", "#7ab8ff", "#ffb84a", "#b87aff", "#5ad890"][k % 5]);
    K.round(W, h[0], h[1], 3.4);
    var hw = CAST.decal(64, 64, 0.9, function (g, w, hh) { g.fillStyle = "#ff4f8a"; g.beginPath(); g.moveTo(w / 2, hh * 0.85); g.bezierCurveTo(w * 0.05, hh * 0.5, w * 0.2, hh * 0.1, w / 2, hh * 0.35); g.bezierCurveTo(w * 0.8, hh * 0.1, w * 0.95, hh * 0.5, w / 2, hh * 0.85); g.fill(); });
    var a = Math.atan2(-h[0], 4 - h[1]); hw.position.set(h[0] + Math.sin(a) * 3.15, y + 2.3, h[1] + Math.cos(a) * 3.15); hw.rotation.y = a; scene.add(hw);
  });
  // lollipop trees
  for (i = 0; i < 22; i++) { var ta = r() * 6.28, td = 18 + r() * 9, tx = Math.cos(ta) * td, tz = Math.sin(ta) * td + 4; if (Math.hypot(tx - 14, tz - 4) < 8 || Math.abs(tx) < 5) continue; var ty = W.heightAt(tx, tz); B.add(new T.CylinderGeometry(0.1, 0.1, 2.6, 6), V(tx, ty + 1.3, tz), null, 1, "#ffffff"); B.add(new T.SphereGeometry(1, 16, 12), V(tx, ty + 3, tz), null, [1, 1, 0.5], ["#ff7ab8", "#7ad8ff", "#ffd84a", "#b87aff"][i % 4]); K.round(W, tx, tz, 0.4); }
  // the pond and its rainbow
  B.add(new T.CylinderGeometry(4, 4, 0.08, 28), V(-14, 0.0, 4), null, 1, "#7ac8f0"); K.round(W, -14, 4, 4.2);
  ["#ff5a5a", "#ffa04a", "#ffe04a", "#5ad86a", "#4ab8ff", "#a87aff"].forEach(function (c, k) { B.add(new T.TorusGeometry(6 - k * 0.35, 0.18, 6, 40, Math.PI), V(-14, 0, 2), null, 1, c); });
  scene.add(B.build());
  // ---- Kuromi's castle: black stone, pink skull flags
  var cas = new T.Group(); cas.position.set(14, 0, 4); scene.add(cas); K.box(W, 14, 2, 7.6, 6.4);
  var CB = K.Batch({ r: 0.6 });
  CB.add(new T.BoxGeometry(5.6, 5, 4.4), V(0, 2.5, -2), null, 1, "#2a2832");
  [[-3, -4], [3, -4], [-3, 0.2], [3, 0.2]].forEach(function (p) { CB.add(new T.CylinderGeometry(1, 1.1, 7, 14), V(p[0], 3.5, p[1]), null, 1, "#24222c"); CB.add(new T.ConeGeometry(1.3, 2.4, 14), V(p[0], 8.2, p[1]), null, 1, "#1a1820"); });
  CB.add(new T.BoxGeometry(1.6, 2.6, 0.2), V(0, 1.3, 0.25), null, 1, "#5a2a4a");
  cas.add(CB.build());
  var paint = [];
  [[-3, 6, 1.2], [3, 6, 1.2], [0, 4, 0.3], [-1.8, 2.5, 0.25], [1.8, 2.5, 0.25]].forEach(function (p) { var sp = mesh(new T.CircleGeometry(0.7, 16), std("#ff7ab8", { e: "#ff7ab8", ei: 0.2 }), p[0], p[1], p[2] + 0.02); cas.add(sp); paint.push(sp); });
  [[-3, -4], [3, -4], [-3, 0.2], [3, 0.2]].forEach(function (p, k) { var fl = CAST.decal(128, 96, 0.9, function (g, w, h) { g.fillStyle = "#1a1820"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4fa3"; g.beginPath(); g.arc(w / 2, h * 0.45, 24, 0, 7); g.fill(); g.fillRect(w / 2 - 14, h * 0.55, 28, 16); }); fl.position.set(p[0], 10, p[1]); scene.add(fl); fl.position.add(cas.position); });
  var pinkFl = mesh(C.sphere(0.25, 10, 8), std("#ff7ab8"), 2, 4.5, 0.35); cas.add(pinkFl); pinkFl.visible = false;
  LIFE.garden(W, { flowers: { n: 900, x0: -27, x1: 27, z0: -22, z1: 30, colors: ["#ff7ab8", "#ffd84a", "#ffffff", "#a87aff", "#7ad8ff"], seed: 81, inside: function (x, z) { return Math.hypot(x, z - 4) < 26 && Math.abs(x - Math.sin(z * 0.15) * 3) > 1.3 && Math.hypot(x - 14, z - 2) > 5; } },
    butterflies: { x: 0, z: 6, r: 16, n: 18, colors: ["#ff7ab8", "#ffd84a", "#7ad8ff", "#ffffff", "#b87aff"] }, birds: { x: 0, z: 0, n: 6, color: "#ff9ac8" }, clouds: { n: 12, y: 60, color: "#fff0f8" } });
  W.vivid.add(scene); W.vivOverride = 1;

  // ======================================================================== A. My Melody's garden
  var beds = [];
  for (i = 0; i < 10; i++) {
    var bx = -9 + (i % 5) * 4.5, bz = i < 5 ? -8 : -12.5, by = W.heightAt(bx, bz), g = new T.Group(); g.position.set(bx, by, bz); scene.add(g); K.box(W, bx, bz, 2.4, 1.4);
    g.add(mesh(new T.BoxGeometry(2.2, 0.3, 1.2), std("#8a5a3a"), 0, 0.15, 0));
    var fls = new T.Group(); g.add(fls); fls.scale.setScalar(0.01);
    for (var k = 0; k < 5; k++) { fls.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.6, 5), std("#3a8a35"), -0.8 + k * 0.4, 0.6, 0)); fls.add(mesh(C.sphere(0.14, 10, 8), std(["#ff7ab8", "#ffd84a", "#ffffff", "#a87aff", "#ff9a3a"][(i + k) % 5]), -0.8 + k * 0.4, 0.95, 0)); }
    var tag = K.sign(["TULIPS", "DAISIES", "ROSES", "SUNFLOWERS", "PANSIES", "LILIES", "ORCHIDS", "LAVENDER", "MARIGOLDS", "PEONIES"][(i + 3) % 10], { w: 1.4, tw: 512, th: 128, size: 56, bg: "#fff0f8", color: "#8a2a5a" });
    tag.position.set(0, 0.6, 0.62); g.add(tag);
    var good = K.sign(["TULIPS", "DAISIES", "ROSES", "SUNFLOWERS", "PANSIES", "LILIES", "ORCHIDS", "LAVENDER", "MARIGOLDS", "PEONIES"][i], { w: 1.4, tw: 512, th: 128, size: 56, bg: "#e8fff0", color: "#2a6a3a" }); good.position.copy(tag.position); good.visible = false; g.add(good);
    beds.push({ g: g, fls: fls, tag: tag, good: good });
  }
  var stA = K.stage(W, {
    at: [0, -4], face: [0, 0.6, -10], cam: [0, 5.6, 2.8, 0, 0.4, -10.5],
    target: function (i) { return beds[i].g.position.clone().add(V(0, 0.9, 0)); },
    hit: function (i) { var b = beds[i - 1]; AUDIO.sfx("collect"); b.tag.visible = false; b.good.visible = true; return tw(0.8, function (k) { b.fls.scale.setScalar(Math.max(0.01, k)); }, C.easeOut).then(function () { C.burst(scene, b.g.position.clone().add(V(0, 1, 0)), { color: "#ff9ad0", n: 30, speed: 3 }); }); },
    reset: function () { beds.forEach(function (b) { b.fls.scale.setScalar(0.01); b.tag.visible = true; b.good.visible = false; }); },
    done: function () { beds.forEach(function (b) { b.fls.scale.setScalar(1); b.tag.visible = false; b.good.visible = true; }); },
  });

  // ======================================================================== B. Kuromi's castle chaos
  var jumB = LIFE.jumblies(scene, V(14, 0, 9.5), { n: 10, r: 4.5, heightAt: W.heightAt });
  W.ticks.push(function (t, dt) { if (jumB.active) jumB.tick(t, dt); });
  var stB = K.stage(W, {
    at: [8, 14], face: [14, 1.2, 6], cam: [5.6, 6.6, 19, 14, 2, 5],
    begin: function () { jumB.reset(); paint.forEach(function (p) { p.visible = true; }); AUDIO.sfx("giggle"); return wait(0.3); },
    choose: LIFE.whackChoose(jumB),
    target: function () { return jumB.current ? jumB.current.j.position.clone().add(V(0, 0.5, 0)) : V(14, 1, 9); },
    hit: function (i) { if (i % 2 === 0) paint[Math.min(4, i / 2 - 1)].visible = false; return LIFE.pop(scene, jumB.current); },
    reset: function () { jumB.reset(); paint.forEach(function (p) { p.visible = true; }); pinkFl.visible = false; },
    done: function () { jumB.finish(); jumB.active = false; paint.forEach(function (p) { p.visible = false; }); pinkFl.visible = true; },
  });

  // ======================================================================== C. the nice prank war
  var SURP = ["A confetti cake!", "A surprise picnic!", "Ten balloons, tied to a bench!", "A trail of paper hearts", "A song, for nobody's birthday", "A pillow fort!", "Cookies on every doorstep", "A rainbow of streamers", "A bubble machine!", "Everyone's names in the flowerbeds"];
  var gifts = [];
  for (i = 0; i < 10; i++) {
    var gx = -10 + (i % 5) * 5, gz = i < 5 ? 10 : 15, gy = W.heightAt(gx, gz), gg = new T.Group(); gg.position.set(gx, gy, gz); scene.add(gg);
    var bx2 = mesh(new T.BoxGeometry(0.9, 0.9, 0.9), std(["#ff7ab8", "#7ad8ff", "#ffd84a", "#b87aff", "#7ae0a0"][i % 5]), 0, 0.45, 0); gg.add(bx2);
    var lid = mesh(new T.BoxGeometry(1, 0.2, 1), std("#ffffff"), 0, 0.95, 0); gg.add(lid);
    gifts.push({ g: gg, lid: lid });
  }
  var stC = K.stage(W, {
    at: [0, 20.5], face: [0, 0.6, 12], cam: [0, 7, 27, 0, 0.4, 11],
    target: function (i) { return gifts[i].g.position.clone().add(V(0, 1, 0)); },
    assister: function (i) { return i % 2 ? "kuromi" : "miffy"; },
    hit: function (i) { var gf = gifts[i - 1]; AUDIO.sfx(i === 10 ? "fanfare" : "pop"); K.flashLabel(scene, SURP[i - 1], gf.g.position.clone().add(V(0, 2.4, 0)), "#ff9ad0", 6); var l0 = gf.lid.position.clone(); return tw(0.6, function (k) { gf.lid.position.set(l0.x, l0.y + k * 1.4, l0.z); gf.lid.rotation.z = k * 2; }).then(function () { C.burst(scene, gf.g.position.clone().add(V(0, 1.1, 0)), { color: ["#ff7ab8", "#ffd84a", "#7ad8ff"][i % 3], n: 70, speed: 6, grav: 4 }); }); },
    reset: function () { gifts.forEach(function (gf) { gf.lid.position.set(0, 0.95, 0); gf.lid.rotation.set(0, 0, 0); }); },
    done: function () { gifts.forEach(function (gf) { gf.lid.position.set(0, 2.2, 0); gf.lid.rotation.z = 2; }); },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 26, face: Math.PI };
  W.letterSpots = [[-16, 18], [17, 20], [-20, -6], [8, -2], [-6, 3]];
  W.hatSpot = [22, 0];   // the Roman leaf crown, behind the castle
  W.setStage = function () {};
  W.objs = { castle: cas };
  return W;
});
