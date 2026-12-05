// ============================================================================
//  CHAPTER 7 — THE SEVENTH SEA (Pikachu's island from the first game, now set
//  up for the Pokémon beach games: umbrellas, a sandcastle, Lapras in the
//  shallows, and Team Rocket's very suspicious balloon).
//    A. Pokémon Beach Games: clue puzzles.
//    B. Team Rocket's Jumble Machine: every word knocks one gear loose.
//    C. The Lighthouse Square: every word lights one stone; then the lighthouse.
// ============================================================================
LIFE.legacy("sea", function (W) {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, scene = W.scene;
  var LZ = W.objs.LZ || -29;
  if (W.objs.stranger) W.objs.stranger.visible = false;
  if (W.objs.waves) W.objs.waves(0.35);
  LIFE.relight(W, { hemi: 0.8, sunI: 1.45 });
  W.look = { bloom: 0.4, vig: 0.3, warm: 0.05 };
  // warmer, golden sand (only the pale sand), darker where the waves wet it
  C.repaint(W.ground, function (x, z, y, c) { if (!(c.r > 0.86 && c.g > 0.8 && c.b > 0.6 && c.b < 0.78)) return null; if (y < 0.12 && y > -0.3) return "#f4f0e2"; if (y < 0.35) return "#d2b27e"; return C.noise(x * 0.25, z * 0.25) > 0.5 ? "#ecd29a" : "#e4c88e"; }, true);
  // ---- beach umbrellas, towels, a sandcastle, flowers in the dunes
  var BB = K.Batch({ r: 0.8 });
  [[-6, 4, "#ff5a8a"], [6, 12, "#5ab8ff"], [-10, 10, "#ffd84a"]].forEach(function (u) {
    var y = W.heightAt(u[0], u[1]);
    BB.add(new T.CylinderGeometry(0.05, 0.05, 2.4, 6), V(u[0], y + 1.2, u[1]), null, 1, "#f4f0e8");
    for (var k = 0; k < 8; k++) BB.add(new T.ConeGeometry(1.4, 0.6, 3, 1, true, k / 8 * Math.PI * 2, Math.PI / 4), V(u[0], y + 2.5, u[1]), null, 1, k % 2 ? u[2] : "#ffffff");
    BB.add(new T.BoxGeometry(1, 0.03, 1.8), V(u[0] + 1.2, y + 0.03, u[1] + 0.4), null, 1, u[2]);
    K.round(W, u[0], u[1], 0.4);
  });
  var scY = W.heightAt(-8, 15);
  BB.add(new T.CylinderGeometry(1.2, 1.4, 0.8, 16), V(-8, scY + 0.4, 15), null, 1, "#e8cfa0");
  [[-8.9, 14.2], [-7.1, 14.2], [-8.9, 15.8], [-7.1, 15.8]].forEach(function (tt) { BB.add(new T.CylinderGeometry(0.28, 0.32, 1.2, 10), V(tt[0], scY + 1.2, tt[1]), null, 1, "#e0c490"); BB.add(new T.ConeGeometry(0.34, 0.4, 10), V(tt[0], scY + 2, tt[1]), null, 1, "#e0c490"); });
  K.round(W, -8, 15, 1.6);
  scene.add(BB.build());
  LIFE.garden(W, { flowers: { n: 300, x0: -18, x1: 18, z0: -6, z1: 22, colors: ["#ff7ab8", "#ffd84a", "#ffffff"], seed: 71, inside: function (x, z) { var h = W.heightAt(x, z); return h > 0.9; } },
    butterflies: { x: 0, z: 8, r: 10, n: 10 }, birds: { x: 0, z: 0, n: 10, color: "#f4f4f8" }, clouds: { n: 10, y: 65 } });

  // ======================================================================== A. Pokémon beach games: clue puzzles
  var SP = LIFE.catchSetup(scene, {
    sandcastle: { p: V(-8, scY + 2.4, 15), name: "the sandcastle" }, surf: { p: V(10, 0.4, 20), name: "the surf" }, lighthouse: { p: V(0, 9, LZ), name: "the lighthouse" },
    umbrella: { p: V(6, W.heightAt(6, 12) + 2.6, 12), name: "the blue umbrella" }, towel: { p: V(-4.8, W.heightAt(-4.8, 4.4) + 0.3, 4.4), name: "the pink towel" },
  });
  var stA = K.stage(W, {
    at: [0, 10], face: [0, 1, 0], cam: [0, 14, 26, 0, 0, 0],
    choose: LIFE.catchChoose(scene, SP, STORY.CATCH.sea),
    target: function () { return SP.found ? SP.found.position.clone().add(V(0, 0.6, 0)) : V(0, 2, 6); },
    hit: function (i) { if ((i === 1 || i === 5 || i === 9) && SP.found) { var j = SP.found; SP.found = null; return LIFE.pop(scene, { j: j }); } AUDIO.sfx("splash"); return wait(0.4); },
    reset: function () { SP.show(false); },
  });

  // ======================================================================== B. Team Rocket's Jumble Machine
  var mac = new T.Group(); mac.position.set(11, 0, 4); scene.add(mac); K.round(W, 11, 4, 2);
  var my = W.heightAt(11, 4);
  mac.add(mesh(new T.BoxGeometry(2.6, 2.2, 1.8), std("#c83a5a", { m: 0.4, r: 0.4 }), 0, my + 1.1, 0));
  var big = CAST.decal(128, 128, 1.2, function (g, w, h) { g.fillStyle = "#c82a3a"; g.font = "900 110px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("R", w / 2, h / 2 + 6); }); big.position.set(0, my + 1.3, 0.91); mac.add(big);
  var balloon = new T.Group(); balloon.position.set(0, my + 7, 0); mac.add(balloon);
  balloon.add(mesh(C.sphere(2, 24, 18), std("#f0e0b0", { r: 0.6 }), 0, 0, 0));
  [-1, 1].forEach(function (s) { balloon.add(mesh(new T.ConeGeometry(0.5, 1, 8), std("#f0e0b0"), 1.2 * s, 1.8, 0)); balloon.add(mesh(C.sphere(0.25, 10, 8), std("#ffffff"), 0.6 * s, 0.4, 1.8)); });
  balloon.add(mesh(C.sphere(0.3, 10, 8), std("#e8c040", { m: 0.8 }), 0, 1.2, 1.7));
  var trio = [];
  [["#c8304a", "long", -0.7], ["#7a8ae0", "messy", 0.7]].forEach(function (p) { var pr = TEAM.buildPerson({ hair: p[1], hairColor: p[0], top: "#f2f2f2", scale: 0.8 }); pr.position.set(p[2], my + 2.2, -0.2); mac.add(pr); trio.push(pr); });
  var gears = [];
  for (var i = 0; i < 10; i++) { var gr2 = mesh(new T.TorusGeometry(0.28, 0.1, 6, 10), std("#9aa4b4", { m: 0.8, r: 0.3 }), -1.1 + (i % 5) * 0.55, my + 0.6 + Math.floor(i / 5) * 0.9, 0.95); mac.add(gr2); var jb = CAST.buildJumbly(); jb.scale.setScalar(0.45); jb.position.copy(gr2.position).add(V(0, 0, 0.3)); mac.add(jb); gears.push({ g: gr2, j: jb }); }
  W.ticks.push(function (t, dt) { balloon.position.y = my + 7 + Math.sin(t * 0.8) * 0.3; gears.forEach(function (q, k) { if (q.g.visible) q.g.rotation.z = t * (k % 2 ? 2 : -2); if (q.j.visible) CAST.animate(q.j, dt); }); trio.forEach(function (p) { CAST.animate(p, dt); }); });
  var stB = K.stage(W, {
    at: [4, 8], face: [11, 1.6, 4], cam: [1.4, 4.4, 13, 11, 2.2, 3.6],
    target: function (i) { return K.worldPos(gears[i].g); },
    hit: function (i) {
      var q = gears[i - 1]; AUDIO.sfx("hit"); var p0 = q.g.position.clone();
      q.j.visible = false; C.burst(scene, K.worldPos(q.g), { color: "#ffe68a", n: 30, speed: 5 });
      return tw(0.7, function (k) { q.g.position.set(p0.x + k * 2, p0.y + Math.sin(k * Math.PI) * 2, p0.z + k * 1.5); q.g.rotation.x += 0.3; }).then(function () {
        q.g.visible = false;
        if (i === 10) { AUDIO.sfx("whoosh"); var b0 = mac.position.clone(); return tw(1.8, function (k) { mac.position.set(b0.x + k * 20, b0.y + k * 40, b0.z - k * 30); mac.rotation.z = k * 6; }).then(function () { mac.visible = false; }); }
      });
    },
    reset: function () { mac.visible = true; mac.position.set(11, 0, 4); mac.rotation.set(0, 0, 0); gears.forEach(function (q, k) { q.g.visible = true; q.j.visible = true; q.g.position.set(-1.1 + (k % 5) * 0.55, my + 0.6 + Math.floor(k / 5) * 0.9, 0.95); }); },
    done: function () { mac.visible = false; },
  });

  // ======================================================================== C. the Lighthouse Square
  var stones = [];
  for (i = 0; i < 10; i++) { var z = -5 - i * 1.6, x = (i % 2 ? 1.2 : -1.2), st = mesh(new T.CylinderGeometry(0.4, 0.45, 0.2, 14), std("#c8c0b0", { e: "#ffe68a", ei: 0, r: 0.5 }), x, W.heightAt(x, z) + 0.1, z); scene.add(st); var sgl = C.glowSprite("#ffe68a", 1.4, 0); sgl.position.copy(st.position).add(V(0, 0.3, 0)); scene.add(sgl); stones.push({ m: st, gl: sgl }); }
  var stC = K.stage(W, {
    at: [0, 0], face: [0, 2, -16], cam: [3.6, 5.2, 6, 0, 1.4, -14],
    target: function (i) { return stones[i].m.position.clone().add(V(0, 0.3, 0)); },
    hit: function (i) { var s = stones[i - 1]; AUDIO.sfx("hum", i); return tw(0.5, function (k) { s.m.material.emissiveIntensity = k * 1.2; s.gl.material.opacity = k * 0.8; }).then(function () { if (i === 10 && W.objs.lamp) { AUDIO.sfx("fanfare"); return tw(1.2, function (k) { W.objs.lamp(k); }); } }); },
    reset: function () { stones.forEach(function (s) { s.m.material.emissiveIntensity = 0; s.gl.material.opacity = 0; }); if (W.objs.lamp) W.objs.lamp(0); },
    done: function () { stones.forEach(function (s) { s.m.material.emissiveIntensity = 1.2; s.gl.material.opacity = 0.8; }); if (W.objs.lamp) W.objs.lamp(1); },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 20, face: Math.PI };
  W.letterSpots = [[-11, 17], [11, 13], [-13, 4], [12, 2], [0, -10]];
  W.hatSpot = [-14, 6];   // the pizza hat, washed up on the beach
  W.setStage = function () {};
});
