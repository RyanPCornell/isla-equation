// ============================================================================
//  CHAPTER 6 — THE STAR LABORATORY (Rocky's station from the first game, now
//  dressed for the Festival: ribbons on the modules, Eridian kids zooming
//  around, and the big telescope).
//    A. Eridian Music: every word puts one chord of the Festival song back.
//    B. Zero-G Jumblies: floating Jumblies, every word brings one down.
//    C. The Big Telescope: untie the lenses (last in, first out).
// ============================================================================
LIFE.legacy("starlab", function (W) {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, scene = W.scene;
  var WZ = W.objs.WZ || -17;
  if (W.objs.fake) W.objs.fake.visible = false; if (W.objs.zero) W.objs.zero.visible = false; if (W.objs.column) W.objs.column.visible = false;
  if (W.objs.setScreens) W.objs.setScreens(1);
  W.look = { bloom: 0.5, vig: 0.36 };
  // the deck plating: brushed blue-grey steel instead of bright white (seams are drawn by the tile shader)
  C.repaint(W.ground, function (x, z, y, c) { if (y < -1 || z < WZ) return null; if (c.b > 0.68 && c.b - c.r < 0.12) return (Math.floor((x + 100) / 3) + Math.floor((z + 100) / 3)) % 2 ? "#a8b2c6" : "#9ea8bc"; return null; }, true);
  // festival ribbons and floating lanterns across the deck
  for (var i = 0; i < 14; i++) { var ln = C.glowSprite(["#ffd36b", "#9ad8ff", "#ff9ad0"][i % 3], 1.4, 0.8); ln.position.set(-15 + i * 2.3, 7 + Math.sin(i) * 0.5, -2 + Math.cos(i * 1.3) * 6); scene.add(ln); }
  var stars2 = C.field({ n: 120, r: 22, y0: 2, y1: 12, size: 0.2, color: "#bcd8ff", wander: 0.1, pulse: true }); stars2.position.z = 3; scene.add(stars2); W.ticks.push(function (t, dt) { stars2.userData.tick(t, dt); });

  // ======================================================================== A. Eridian music: ten chord pillars
  var CH = ["#ff6a6a", "#ffa04a", "#ffe04a", "#6ad86a", "#4ad8c8", "#4ab8ff", "#6a7aff", "#a87aff", "#ff7ad8", "#ffffff"];
  var pillars = CH.map(function (c, k) {
    var x = -9 + k * 2, z = -6, g = new T.Group(); g.position.set(x, 0, z); scene.add(g); K.round(W, x, z, 0.5);
    g.add(mesh(new T.CylinderGeometry(0.35, 0.45, 0.4, 16), std("#9aa4b4", { m: 0.6, r: 0.3 }), 0, 0.2, 0));
    var bar = mesh(new T.CylinderGeometry(0.22, 0.22, 1, 16), std(c, { e: c, ei: 0.05, r: 0.3 }), 0, 0.9 + k * 0.05, 0); bar.scale.y = 0.3 + k * 0.15; g.add(bar);
    var gl = C.glowSprite(c, 2, 0); gl.position.y = 1.4 + k * 0.1; g.add(gl);
    return { g: g, bar: bar, gl: gl };
  });
  var stA = K.stage(W, {
    at: [0, 1], face: [0, 1.2, -6], cam: [0, 4.2, 8.6, 0, 1.2, -6],
    target: function (i) { return pillars[i].g.position.clone().add(V(0, 1.6, 0)); },
    assister: function (i) { return i % 2 ? "rocky" : null; },
    hit: function (i) { var p = pillars[i - 1]; AUDIO.sfx("hum", i); return tw(0.6, function (k) { p.bar.material.emissiveIntensity = 0.05 + k * 1.2; p.gl.material.opacity = k * 0.8; }); },
    reset: function () { pillars.forEach(function (p) { p.bar.material.emissiveIntensity = 0.05; p.gl.material.opacity = 0; }); },
    done: function () { pillars.forEach(function (p) { p.bar.material.emissiveIntensity = 1.25; p.gl.material.opacity = 0.8; }); },
  });

  // ======================================================================== B. zero-g Jumblies: they float; every word brings one down
  var floaters = [];
  for (i = 0; i < 10; i++) { var j = CAST.buildJumbly(); j.userData.home = V(-8 + (i % 5) * 4, 4 + Math.floor(i / 5) * 2.4, 8 + (i % 2) * 2); j.position.copy(j.userData.home); scene.add(j); floaters.push(j); }
  W.ticks.push(function (t, dt) { floaters.forEach(function (j, k) { if (!j.visible || j.userData.down) return; j.position.y = j.userData.home.y + Math.sin(t * 1.2 + k) * 0.5; j.rotation.z = Math.sin(t + k) * 0.6; j.rotation.y = t * 0.6 + k; CAST.animate(j, dt); }); });
  var stB = K.stage(W, {
    at: [0, 16], face: [0, 4, 9], cam: [0, 3.4, 24, 0, 4.6, 8],
    target: function (i) { return floaters[i].position.clone().add(V(0, 0.4, 0)); },
    hit: function (i) {
      var j = floaters[i - 1], from = j.position.clone(), to = V(-6 + (i - 1) * 1.3, 0, 13); j.userData.down = true; AUDIO.sfx("boing");
      return tw(0.9, function (k) { j.position.lerpVectors(from, to, k); j.position.y = C.lerp(from.y, 0, k * k); j.rotation.z *= 0.9; }).then(function () { j.rotation.set(0, 0, 0); C.burst(scene, to.clone().add(V(0, 0.4, 0)), { color: "#9ad8ff", n: 30, speed: 3 }); });
    },
    reset: function () { floaters.forEach(function (j) { j.visible = true; j.userData.down = false; j.position.copy(j.userData.home); }); },
    done: function () { floaters.forEach(function (j, k) { j.userData.down = true; j.position.set(-6 + k * 1.3, 0, 13); j.rotation.set(0, 0, 0); }); },
  });

  // ======================================================================== C. the big telescope
  var scope = new T.Group(); scope.position.set(12, 0, -10); scene.add(scope); K.round(W, 12, -10, 1.6);
  scope.add(mesh(new T.CylinderGeometry(0.9, 1.2, 1, 20), std("#7a8494", { m: 0.6, r: 0.3 }), 0, 0.5, 0));
  var tube = mesh(new T.CylinderGeometry(0.5, 0.8, 5, 24), std("#e8e8f0", { m: 0.5, r: 0.25 }), 0, 3, 0); tube.rotation.x = -0.7; scope.add(tube);
  var lensG = C.glowSprite("#9ad8ff", 3, 0); lensG.position.set(0, 4.8, -1.6); scope.add(lensG);
  var knot = K.makeKnot(scene, V(5, 5.4, -10), { r: 2.2 });
  knot.loops.forEach(function (L) { L.torus.material = L.torus.material.clone(); L.torus.material.transparent = true; L.torus.material.opacity = 0.85; });
  var stC = K.stage(W, {
    at: [5, -3], face: [5, 5, -10], cam: [6.6, 4.4, 3.6, 5, 5.2, -10],
    choose: K.knotChoose(knot, 3),
    target: function () { var L = knot.next(); return L ? K.worldPos(L.g) : V(5, 5, -10); },
    hit: function (i) { var L = knot.next(); var p = L ? knot.untie(L) : wait(0.4); lensG.material.opacity = i / 10; return p; },
    reset: function () { knot.reset(); knot.g.visible = true; lensG.material.opacity = 0; },
    done: function () { knot.finish(); knot.g.visible = false; lensG.material.opacity = 1; },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 22, face: Math.PI };
  W.letterSpots = [[-12, 16], [12, 13], [-14, 2], [13, 2], [-4, 6]];
  W.hatSpot = [-15, -10];   // the space helmet, in the corner by the airlock
  W.setStage = function (s) { knot.g.visible = s === 2; };
  W.objs.scope = scope;
});
