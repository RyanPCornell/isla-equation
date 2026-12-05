// ============================================================================
//  CHAPTER 9 — THE FESTIVAL OF WORDS (new: Thrum Park, in the Space Between)
//  A floating meadow under a sky full of old friendly numbers and aurora.
//  Ottoline's cottage, the Weaver's banner, festival tents and lanterns, a
//  snack table (guarded by Bilbo), the stage, and every friend from every world.
//    A. The Festival Gates: every word unlocks one gate.
//    B. The Jumble Storm: every word calms one swirl of the storm.
//    C. A Name for the King: every word gives him a letter. Z-I-G-G-Y.
//    D. The Grand Bee.
// ============================================================================
KIT.register("park", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("park"), r = C.rng(999);
  var B0 = W.B0 = K.base({
    fog: "#3a2a6a", fogNear: 60, fogFar: 190,
    sky: { top: "#0a0a2a", mid: "#4a3a8a", bot: "#e88aa8", stars: 1.4, aurora: 0.6, sunDir: V(0.2, 0.1, -1), sun: "#ffc8a0", sunSize: 1.6 },
    env: ["#4a3a8a", "#e8a0c0", "#2a1a3a"],
    light: { sky: "#c8b8ff", ground: "#4a3a5a", hemi: 0.72, sun: "#ffd8c0", sunI: 1.05, sunPos: V(15, 40, 25), shadowR: 45 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky); W.look = { bloom: 0.42, vig: 0.34, warm: 0.04 };
  W.heightAt = function (x, z) { var d = Math.hypot(x, z - 4); return d > 30 ? -(d - 30) * 0.8 : (C.fbm(x * 0.06, z * 0.06, 2) - 0.5) * 0.5; };
  W.walkable = function (x, z) { return Math.hypot(x, z - 4) < 28; };
  var ground = W.ground = C.terrain(110, 110, W.heightAt, function (x, z) { var n = C.noise(x * 0.3, z * 0.3); var m = C.fbm(x * 0.1, z * 0.1, 3); return m > 0.58 ? "#3e8e4a" : n > 0.55 ? "#4a9e52" : n > 0.3 ? "#44964e" : "#52a858"; });
  scene.add(ground);
  var under = mesh(new T.ConeGeometry(31, 26, 24, 3), std("#5a4a6a", { flat: true }), 0, -14, 4); under.rotation.x = Math.PI; scene.add(under);
  var gr = C.grass({ n: 3000, x0: -28, x1: 28, z0: -24, z1: 32, inside: function (x, z) { return Math.hypot(x, z - 4) < 27; }, heightAt: W.heightAt, colors: ["#4aa048", "#56ac50", "#3e9440"], h: 0.4, seed: 91 }); scene.add(gr);
  // ---- festoon lights: warm bulbs strung between poles all the way around the park
  (function () {
    var N = 14, R = 28.8, per = 13, poleM = std("#3a2a40", { r: 0.6 });
    var bulbs = new T.InstancedMesh(new T.SphereGeometry(0.11, 8, 6), new T.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), N * per);
    var dm = new T.Object3D(), col = new T.Color(), k = 0, pts = [];
    for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R + 4, y = W.heightAt(x, z); pts.push(V(x, y + 4.2, z)); var pole = mesh(new T.CylinderGeometry(0.08, 0.1, 4.3, 8), poleM, x, y + 2.15, z); scene.add(pole); }
    for (i = 0; i < N; i++) {
      var A = pts[i], Bp = pts[(i + 1) % N], wire = [];
      for (var j = 0; j <= per; j++) {
        var t = j / per, p = A.clone().lerp(Bp, t); p.y -= Math.sin(t * Math.PI) * 1.1; wire.push(p);
        if (j < per) { dm.position.copy(p).y -= 0.14; dm.updateMatrix(); bulbs.setMatrixAt(k, dm.matrix); col.set(["#ffd890", "#ff9ac8", "#9ad8ff", "#fff0b0", "#c8a0ff"][k % 5]).multiplyScalar(1.6); bulbs.setColorAt(k, col); k++; }
      }
      scene.add(new T.Line(new T.BufferGeometry().setFromPoints(wire), new T.LineBasicMaterial({ color: "#2a1a30" })));
    }
    bulbs.castShadow = false; scene.add(bulbs);
  })();
  LIFE.garden(W, { flowers: { n: 1200, x0: -27, x1: 27, z0: -22, z1: 31, colors: ["#ff7ab8", "#ffd84a", "#ffffff", "#a87aff", "#7ad8ff"], seed: 92, inside: function (x, z) { return Math.hypot(x, z - 4) < 26 && Math.abs(x) > 2; } },
    butterflies: { x: 0, z: 6, r: 18, n: 18 }, birds: { x: 0, z: 0, n: 6, color: "#ffe8f0" } });
  // old friendly numbers drifting in the sky
  var nums = [];
  for (var i = 0; i < 40; i++) { var ns = C.letterSprite(String(i % 10), ["#ffe68a", "#c8d8ff", "#ff9ad0", "#a8ff9a"][i % 4], 1.2 + Math.random()); ns.position.set(C.rand(-60, 60), C.rand(14, 40), C.rand(-70, 30)); ns.userData.y = ns.position.y; scene.add(ns); nums.push(ns); }
  W.ticks.push(function (t) { nums.forEach(function (n, k) { n.position.y = n.userData.y + Math.sin(t * 0.4 + k) * 1.2; }); });
  var B = K.Batch({ r: 0.8 });
  // the path, festival tents and lantern posts
  for (i = 0; i < 30; i++) B.add(new T.CylinderGeometry(1, 1, 0.06, 14), V(0, W.heightAt(0, 30 - i * 1.4) + 0.02, 30 - i * 1.4), null, 1, ["#e8d8b0", "#f0e4c4"][i % 2]);
  var TENTS = [[-16, 12, "#ff7ab8"], [16, 14, "#7ab8ff"], [-18, -2, "#ffd84a"], [18, 0, "#7ae0a0"]];
  TENTS.forEach(function (tn) { var y = W.heightAt(tn[0], tn[1]); for (var k = 0; k < 8; k++) B.add(new T.ConeGeometry(3, 3.4, 3, 1, false, k / 8 * Math.PI * 2, Math.PI / 4), V(tn[0], y + 1.7, tn[1]), null, 1, k % 2 ? tn[2] : "#ffffff"); B.add(new T.CylinderGeometry(0.06, 0.06, 1, 6), V(tn[0], y + 3.8, tn[1]), null, 1, "#8a6a3a"); K.round(W, tn[0], tn[1], 3); });
  // Ottoline's cottage
  var cy = W.heightAt(-8, 24);
  B.add(new T.BoxGeometry(5, 3, 4), V(-8, cy + 1.5, 24), null, 1, "#9a9488"); B.add(new T.ConeGeometry(4, 2.4, 4), V(-8, cy + 4.2, 24), [0, Math.PI / 4, 0], [1, 1, 0.8], "#5a3a2a");
  B.add(new T.CylinderGeometry(0.7, 0.7, 0.1, 20), V(-8, cy + 1.2, 26.02), [Math.PI / 2, 0, 0], 1, "#4a6a3a"); K.box(W, -8, 24, 5.4, 4.4);
  // the snack table
  B.add(new T.BoxGeometry(5, 0.9, 1.4), V(-12, W.heightAt(-12, 4) + 0.45, 4), null, 1, "#e8d0a0"); K.box(W, -12, 4, 5.2, 1.6);
  for (i = 0; i < 8; i++) B.add(new T.CylinderGeometry(0.25, 0.22, 0.3, 12), V(-14 + i * 0.6, W.heightAt(-12, 4) + 1.05, 4), null, 1, ["#ffd0e0", "#ffe8a0", "#c8a0ff"][i % 3]);
  // the stage
  B.add(new T.BoxGeometry(14, 1.2, 6), V(0, 0.6, -17), null, 1, "#6a3a8a"); B.add(new T.BoxGeometry(14.4, 0.1, 6.4), V(0, 1.22, -17), null, 1, "#c8a040");
  for (i = 0; i < 4; i++) B.add(new T.BoxGeometry(2.4, 0.3 * (i + 1), 0.75), V(8.4, 0.15 * (i + 1), -11.7 - i * 0.75), null, 1, "#c8a040");
  B.add(new T.CylinderGeometry(0.04, 0.04, 1.5, 8), V(0, 2, -15.4), null, 1, "#2a2a2a");
  scene.add(B.build());
  K.box(W, 0, -17, 14.4, 6.4);
  for (i = 0; i < 16; i++) { var la = i / 16 * Math.PI * 2, lx = Math.cos(la) * 24, lz = Math.sin(la) * 24 + 4; K.lamp(scene, lx, lz, ["#ffd36b", "#ff9ad0", "#9ad8ff"][i % 3], 3); }
  // the Weaver's banner: every friend, every world
  var ban = CAST.decal(1024, 160, 2.6, function (g, w, h) { var cols = ["#ff7ab8", "#ffd84a", "#7ab8ff", "#7ae0a0", "#c8a8ff"]; for (var k = 0; k < 32; k++) { g.fillStyle = cols[k % 5]; g.fillRect(k * 32, 0, 32, h); } g.fillStyle = "#2a1a3a"; g.font = "900 66px Cinzel, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("THE FESTIVAL OF WORDS", w / 2, h / 2 + 6); }, true);
  ban.position.set(0, 6.8, -19.8); scene.add(ban);
  [-8.2, 8.2].forEach(function (x) { scene.add(mesh(new T.CylinderGeometry(0.12, 0.12, 7, 8), std("#8a6a3a"), x, 3.5, -19.8)); });
  var quill = new T.Group(); quill.position.set(4.2, 2.1, -18.2); scene.add(quill);
  quill.add(mesh(new T.CylinderGeometry(0.4, 0.5, 0.9, 16), std("#c8a040", { m: 0.8, r: 0.25 }), 0, -0.4, 0));
  var feather = mesh(C.capsule(0.12, 0.9, 10), std("#ffe68a", { m: 0.6, r: 0.3, e: "#ffb030", ei: 0.4 }), 0.1, 0.5, 0); feather.rotation.z = -0.3; feather.scale.z = 0.3; quill.add(feather);
  var qg = C.glowSprite("#ffe68a", 2.6, 0.6); qg.position.y = 0.4; quill.add(qg);
  W.ticks.push(function (t) { quill.rotation.y = t * 0.8; qg.material.opacity = 0.5 + Math.sin(t * 3) * 0.15; });
  // the crowd of friends from every world (instanced), watching the stage
  var crowd = K.crowd(scene, 70, ["#ff7ab8", "#7ab8ff", "#ffd84a", "#7ae0a0", "#c8a8ff", "#1c1c26", "#e8e8f0", "#c83a3a"]);
  crowd.P.forEach(function (p, k) { var side = k % 2 ? 1 : -1, col = Math.floor(k / 2) % 7, row = Math.floor(k / 14); p.x = side * (4.5 + col * 1.5) + (row % 2) * 0.4; p.z = -10 + row * 1.8; p.y = W.heightAt(p.x, p.z); p.ry = Math.PI; p.s = 0.78; });
  var cheer = { v: 0 };
  W.ticks.push(function (t) { crowd.P.forEach(function (p) { p.bob = 0.04 + cheer.v * 0.28; }); crowd.update(t); });
  crowd.P.forEach(function (p) { K.round(W, p.x, p.z, 0.35); });
  W.vivid.add(scene); W.vivOverride = 1;

  // ======================================================================== A. the festival gates
  var gates = [];
  for (i = 0; i < 10; i++) {
    var gz = 22 - i * 1.6, gx = 0, gy = W.heightAt(gx, gz), g = new T.Group(); g.position.set(gx, gy, gz); scene.add(g);
    [-1.6, 1.6].forEach(function (dx) { g.add(mesh(new T.CylinderGeometry(0.15, 0.18, 3, 10), std(["#ff7ab8", "#7ab8ff", "#ffd84a", "#7ae0a0", "#c8a8ff"][i % 5]), dx, 1.5, 0)); });
    g.add(mesh(new T.TorusGeometry(1.6, 0.12, 8, 24, Math.PI), std(["#ff7ab8", "#7ab8ff", "#ffd84a", "#7ae0a0", "#c8a8ff"][i % 5]), 0, 3, 0));
    var lock = mesh(new T.BoxGeometry(0.5, 0.5, 0.2), std("#c8a040", { m: 0.8, r: 0.3 }), 0, 1.6, 0); g.add(lock);
    var bar = mesh(new T.BoxGeometry(3, 0.12, 0.12), std("#8a6a3a"), 0, 1.6, 0); g.add(bar);
    gates.push({ g: g, lock: lock, bar: bar });
  }
  var stA = K.stage(W, {
    at: [0, 29.5], face: [0, 1.6, 20], cam: [3.2, 4.6, 34, 0, 1.4, 15],
    target: function (i) { return gates[i].g.position.clone().add(V(0, 1.6, 0)); },
    hit: function (i) { var gt = gates[i - 1]; AUDIO.sfx("untie"); return tw(0.6, function (k) { gt.lock.position.y = 1.6 - k * 1.6; gt.lock.rotation.z = k * 3; gt.bar.rotation.z = k * 1.5; gt.bar.position.x = -k * 1.4; }).then(function () { gt.lock.visible = false; gt.bar.visible = false; C.burst(scene, gt.g.position.clone().add(V(0, 2, 0)), { color: ["#ff7ab8", "#7ab8ff", "#ffd84a", "#7ae0a0"][i % 4], n: 70, speed: 6 }); return tw(0.4, function (k) { gt.g.scale.setScalar(Math.max(0.01, 1 - k)); }); }).then(function () { gt.g.visible = false; if (i === 10) { AUDIO.sfx("fanfare"); setGatesSolid(false); } }); },
    reset: function () { gates.forEach(function (gt) { gt.g.visible = true; gt.g.scale.setScalar(1); gt.lock.visible = true; gt.bar.visible = true; gt.lock.position.y = 1.6; gt.lock.rotation.z = 0; gt.bar.rotation.z = 0; gt.bar.position.x = 0; }); setGatesSolid(true); },
    done: function () { gates.forEach(function (gt) { gt.g.visible = false; }); setGatesSolid(false); },
  });
  // the gates stand in the walkway: they're only solid while locked
  var gateBox = { x: 0, z: 15, w: 3.6, d: 16 }; W.obstacles.push(gateBox);
  function setGatesSolid(on) { gateBox.x = on ? 0 : 999; }

  // ======================================================================== B. the Jumble Storm
  var king = CAST.buildKing(); king.scale.setScalar(1.6); king.position.set(0, 0, 3); scene.add(king); king.visible = false;
  var storm = new T.Group(); storm.position.set(0, 0, 3); scene.add(storm); storm.visible = false;
  var rings = [];
  for (i = 0; i < 10; i++) {
    var rg = new T.Group(); rg.position.y = 1.2 + i * 0.9; storm.add(rg);
    for (var k = 0; k < 12; k++) { var a = k / 12 * Math.PI * 2, ls = C.letterSprite("ABCDEFGHIJKLMNOPQRSTUVWXYZ"[(i * 7 + k * 3) % 26], ["#ffe68a", "#9ad8ff", "#ff9ad0", "#a8ff9a"][k % 4], 1.1); ls.position.set(Math.cos(a) * (3 + i * 0.6), 0, Math.sin(a) * (3 + i * 0.6)); rg.add(ls); }
    rg.userData.sp = (i % 2 ? 1 : -1) * (1.6 - i * 0.08); rings.push(rg);
  }
  W.ticks.push(function (t, dt) { if (storm.visible) rings.forEach(function (rg) { rg.rotation.y += rg.userData.sp * dt; }); if (king.visible) CAST.animate(king, dt); });
  var stB = K.stage(W, {
    at: [0, 14], face: [0, 4, 3], cam: [4, 3.2, 21, 0, 5, 2],
    begin: function () { storm.visible = true; king.visible = true; king.userData.mode = "walk"; rings.forEach(function (rg) { rg.visible = true; rg.scale.setScalar(1); }); AUDIO.sfx("wave"); cheer.v = 0; return wait(0.6); },
    target: function (i) { return storm.position.clone().add(V(0, 1.2 + i * 0.9, 0)); },
    hit: function (i) { var rg = rings[10 - i]; AUDIO.sfx("whoosh"); return tw(0.7, function (k) { rg.scale.setScalar(1 - k); rg.position.y += 0.05; }).then(function () { rg.visible = false; if (i === 10) { storm.visible = false; king.userData.mode = "sad"; } }); },
    miss: function () { AUDIO.sfx("whoosh"); rings.forEach(function (rg) { rg.userData.sp *= 1.05; }); return wait(0.5); },
    reset: function () { storm.visible = false; king.visible = false; rings.forEach(function (rg) { rg.visible = true; rg.scale.setScalar(1); }); },
    done: function () { storm.visible = false; king.visible = true; king.userData.mode = "sad"; },
  });

  // ======================================================================== C. a name for the king: Z-I-G-G-Y
  var NAME = "ZIGGY", nameS = [], NAMEFROM = ["The Zero", "Isla", "George", "Grace", "Kuromi (because she said so)"];
  for (i = 0; i < 5; i++) { var ns2 = C.letterSprite(NAME[i], "#ffe68a", 1.4); ns2.position.set(-2.4 + i * 1.2, 5.4, 3); ns2.visible = false; scene.add(ns2); nameS.push(ns2); }
  var stC = K.stage(W, {
    at: [0, 9], face: [0, 1.4, 3], cam: [1.6, 2.4, 13.4, 0, 2.6, 3],
    begin: function () { king.visible = true; king.userData.mode = "sad"; CAST.kingGold(king, 0); return wait(0.3); },
    target: function (i) { return V(-2.4 + Math.floor(i / 2) * 1.2, 5.4, 3); },
    assister: function (i) { return ["zero", "zero", null, null, "george", "george", "grace", "grace", "kuromi", "kuromi"][i]; },
    hit: function (i) {
      CAST.kingGold(king, i / 10 * 0.6);
      if (i % 2) { AUDIO.sfx("hum", i); return wait(0.4); }
      var L = nameS[i / 2 - 1]; L.visible = true; L.scale.setScalar(0.01); AUDIO.sfx("star");
      K.flashLabel(scene, NAME[i / 2 - 1] + ", from " + NAMEFROM[i / 2 - 1], V(0, 7.2, 3), "#ffe68a", 7);
      return tw(0.7, function (k) { L.scale.setScalar(1.4 * Math.max(0.01, k)); }, C.easeOut).then(function () {
        if (i === 10) { AUDIO.sfx("fanfare"); king.userData.mode = "happy"; cheer.v = 1; C.burst(scene, king.position.clone().add(V(0, 1.6, 0)), { color: "#ffe68a", n: 200, speed: 10, life: 2 }); return tw(1.4, function (k) { CAST.kingGold(king, 0.6 + k * 0.4); }); }
      });
    },
    reset: function () { nameS.forEach(function (L) { L.visible = false; }); CAST.kingGold(king, 0); cheer.v = 0; },
    done: function () { nameS.forEach(function (L) { L.visible = true; L.scale.setScalar(1.4); }); CAST.kingGold(king, 1); king.visible = true; },
  });

  // ======================================================================== D. the Grand Bee
  var ROUND = ["Round one: correct!", "Round two: correct!", "Round three: correct!", "A Three Bee word: correct!", "Halfway! The whole crowd is cheering", "Ziggy is holding up a sign: GO ISLA!", "Kuromi is standing on a chair", "Rocky says 'Amaze! Amaze! Amaze!'", "Mom and Dad are holding hands", "The Golden Quill!"];
  var stD = K.stage(W, {
    at: [0, -15.4], face: [0, 1.6, 4], cam: [-3.4, 4.2, -21, 0.8, 1.4, -2], islaY: 1.2,
    begin: function () { cheer.v = 0; nameS.forEach(function (L) { L.visible = false; }); king.visible = true; CAST.kingGold(king, 1); king.position.set(5, W.heightAt(5, -9), -9); return wait(0.3); },
    target: function () { return V(0, 3, -15.4); },
    assister: function () { return "isla"; },
    hit: function (i) {
      AUDIO.sfx(i === 10 ? "fanfare" : "bell"); K.flashLabel(scene, ROUND[i - 1], V(0.6, 3.6, -11), "#ffe68a", 6);
      if (i === 10) { for (var q = 0; q < 8; q++) C.burst(scene, V(C.rand(-10, 10), 7, C.rand(-12, 6)), { color: ["#ff5a5a", "#5ab8ff", "#ffd84a", "#5aff7a", "#ff7ab8"][q % 5], n: 100, speed: 8, grav: 3, life: 2.4 }); }
      return tw(0.9, function (k) { cheer.v = Math.sin(k * Math.PI) * (i === 10 ? 1.6 : 0.7); });
    },
    reset: function () { cheer.v = 0; },
  });
  stD.spot = { x: 0, z: -12 };   // you step up to the stage here; the Bee itself is at the podium
  W.stages = [stA, stB, stC, stD];
  W.spawn = { x: 0, z: 31, face: Math.PI };
  W.letterSpots = [[-14, 20], [14, 24], [-20, 6], [20, 6], [8, 10]];
  W.hatSpot = [-21, 18];   // Luna's bumblebee hat, by the yellow tent
  W.setStage = function (s) { nameS.forEach(function (L) { L.visible = s === 2 && L.visible; }); setGatesSolid(s === 0); gates.forEach(function (gt) { gt.g.visible = s === 0; gt.g.scale.setScalar(1); }); king.position.set(0, 0, 3); king.visible = s >= 2; if (s >= 3) CAST.kingGold(king, 1); };
  W.objs = { setStage: W.setStage, king: king, crowd: crowd, cheer: cheer, quill: quill, storm: storm };
  return W;
});
