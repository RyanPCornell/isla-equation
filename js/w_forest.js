// ============================================================================
//  CHAPTER 5 — THE GATHERING (the Silver Forest from the first game, all four
//  seasons at once, now with the Clans gathered for the Festival: cats
//  wandering everywhere, kits underfoot, and the Great Rock at Fourtrees).
//    A. The Gathering Stones: every word sets one tumbled Clan stone right.
//    B. The Fresh-Kill Frenzy: Jumblies juggling the feast (tap the glowing one).
//    C. The Night at Fourtrees: the Jumble King, at last.
// ============================================================================
LIFE.legacy("forest", function (W) {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait, scene = W.scene;
  var FZ = W.objs.FZ || -25;
  LIFE.relight(W, { hemi: 0.75, sunI: 1.3, fogFar: 160 });
  W.look = { bloom: 0.4, vig: 0.34, warm: 0.04 };
  if (W.objs.zero) W.objs.zero.visible = false; if (W.objs.stranger) W.objs.stranger.visible = false;
  LIFE.garden(W, { flowers: { n: 700, x0: -30, x1: 30, z0: -10, z1: 36, colors: ["#ff7ab8", "#ffd84a", "#ffffff", "#a87aff"], seed: 51, inside: function (x, z) { return Math.hypot(x, z - 6) < 30 && Math.abs(x - Math.sin(z * 0.12) * 2.5) > 1.8; } },
    butterflies: { x: 0, z: 10, r: 16, n: 14 }, birds: { x: 0, z: 0, n: 8 }, clouds: { n: 8, y: 75 } });
  // fireflies over the hollow
  var ff = C.field({ n: 80, r: 14, y0: 0.5, y1: 6, size: 0.3, color: "#e8ff9a", wander: 0.6, pulse: true }); ff.position.set(0, W.heightAt(0, FZ), FZ); scene.add(ff); W.ticks.push(function (t, dt) { ff.userData.tick(t, dt); });

  // ======================================================================== A. the Gathering Stones
  var CL = [["THUNDLERCAN", "THUNDERCLAN"], ["RIVLERCAN", "RIVERCLAN"], ["WINDLAC", "WINDCLAN"], ["SHADLOWCAN", "SHADOWCLAN"], ["SKYLANC", "SKYCLAN"], ["STRACLAN", "STARCLAN"], ["FOURTERES", "FOURTREES"], ["MOONNESTO", "MOONSTONE"], ["SIXLEARR", "LIONBLAZE"], ["GRAEST CORK", "GREAT ROCK"]];
  var stones = CL.map(function (c, k) {
    var a = -0.9 + k / 9 * 1.8, x = Math.sin(a) * 9, z = 8 - Math.cos(a) * 6, g = new T.Group(); g.position.set(x, W.heightAt(x, z), z); g.rotation.y = -a; scene.add(g); K.round(W, x, z, 0.7);
    g.add(mesh(new T.BoxGeometry(1.3, 1.6, 0.4), std("#8a8a84", { r: 0.95, flat: true }), 0, 0.8, 0));
    var bad = K.sign(c[1], { w: 1.2, tw: 512, th: 128, size: 56, bg: "#d8d0c0", color: "#6a2a2a" }), good = K.sign(c[1], { w: 1.2, tw: 512, th: 128, size: 56, bg: "#e8f0d8", color: "#2a5a2a" });
    bad.rotation.z = 0.5; bad.position.set(0, 1.1, 0.21); good.position.set(0, 1.1, 0.21); good.visible = false; g.add(bad); g.add(good);
    return { g: g, bad: bad, good: good };
  });
  var stA = K.stage(W, {
    at: [0, 16], face: [0, 1, 4], cam: [0, 6.4, 24, 0, 0.6, 4],
    target: function (i) { return stones[i].g.position.clone().add(V(0, 1.1, 0)); },
    hit: function (i) { var S2 = stones[i - 1]; AUDIO.sfx("place"); return tw(0.5, function (k) { S2.g.position.y = W.heightAt(S2.g.position.x, S2.g.position.z) + Math.sin(k * Math.PI) * 0.4; if (k > 0.5) { S2.bad.visible = false; S2.good.visible = true; } }).then(function () { C.burst(scene, S2.g.position.clone().add(V(0, 1.2, 0)), { color: "#ffe7a0", n: 30, speed: 4 }); }); },
    reset: function () { stones.forEach(function (S2) { S2.bad.visible = true; S2.good.visible = false; }); },
    done: function () { stones.forEach(function (S2) { S2.bad.visible = false; S2.good.visible = true; }); },
  });

  // ======================================================================== B. the fresh-kill frenzy
  var pile = new T.Group(); pile.position.set(14, W.heightAt(14, 18), 18); scene.add(pile); K.round(W, 14, 18, 1);
  for (var i = 0; i < 9; i++) pile.add(mesh(C.sphere(0.2, 8, 6), std(["#8a7a6a", "#6a5a4a", "#a89a8a"][i % 3]), (Math.random() - 0.5) * 1, 0.15 + Math.floor(i / 4) * 0.2, (Math.random() - 0.5) * 1));
  var jumB = LIFE.jumblies(scene, V(14, 0, 14), { n: 10, r: 6, heightAt: W.heightAt });
  W.ticks.push(function (t, dt) { if (jumB.active) jumB.tick(t, dt); });
  var stB = K.stage(W, {
    at: [10, 24], face: [14, 0.6, 14], cam: [8, 5.6, 30, 14, 0.4, 13],
    begin: function () { jumB.reset(); AUDIO.sfx("giggle"); return wait(0.3); },
    choose: LIFE.whackChoose(jumB),
    target: function () { return jumB.current ? jumB.current.j.position.clone().add(V(0, 0.5, 0)) : V(14, 1, 14); },
    hit: function () { return LIFE.pop(scene, jumB.current, pile.position.clone().add(V(0, 0.4, 0))); },
    reset: function () { jumB.reset(); },
    done: function () { jumB.finish(); jumB.active = false; },
  });

  // ======================================================================== C. the night at Fourtrees: the Jumble King
  var gy = W.heightAt(0, FZ);
  var king = CAST.buildKing(); king.position.set(0, gy + 3.5, FZ); king.scale.setScalar(1.5); scene.add(king); king.visible = false;
  var crownJ = [];
  for (i = 0; i < 10; i++) { var j = CAST.buildJumbly(); j.scale.setScalar(0.55); var a = i / 10 * Math.PI * 2; j.position.set(Math.cos(a) * 2.2, gy + 3.8 + Math.sin(i * 1.3) * 0.4, FZ + Math.sin(a) * 2.2); scene.add(j); j.visible = false; crownJ.push(j); }
  W.ticks.push(function (t, dt) { if (king.visible) { CAST.animate(king, dt); crownJ.forEach(function (j, k) { if (!j.visible) return; var a2 = k / 10 * Math.PI * 2 + t * 0.9; j.position.x = Math.cos(a2) * 2.4; j.position.z = FZ + Math.sin(a2) * 2.4; CAST.animate(j, dt); }); } });
  var stC = K.stage(W, {
    at: [0, FZ + 14], face: [0, gy + 3, FZ], cam: [3.4, 6.2, FZ + 21, 0, gy + 3.6, FZ],
    begin: function () {
      king.visible = true; king.scale.setScalar(1.5); crownJ.forEach(function (j) { j.visible = true; j.scale.setScalar(0.55); }); AUDIO.sfx("roar");
      LIFE.relight(W, { top: "#1a1a4a", mid: "#5a3a7a", bot: "#e88a6a", hemi: 0.45, sunI: 0.6, sunC: "#ffa070", stars: 0.7 });
      return wait(0.6);
    },
    target: function (i) { return crownJ[i].position.clone().add(V(0, 0.3, 0)); },
    assister: function () { return "lionblaze"; },
    hit: function (i) { var j = crownJ[i - 1]; king.userData.mode = i % 2 ? "walk" : "idle"; AUDIO.sfx("squeak"); return LIFE.pop(scene, { j: j }); },
    win: function () { AUDIO.sfx("whoosh"); C.burst(scene, king.position.clone().add(V(0, 1, 0)), { color: "#c8c8d8", n: 140, speed: 8 }); return tw(0.8, function (k) { king.scale.setScalar(1.5 * (1 - k)); }).then(function () { king.visible = false; }); },
    reset: function () { king.visible = false; crownJ.forEach(function (j) { j.visible = false; }); },
    done: function () { king.visible = false; crownJ.forEach(function (j) { j.visible = false; }); },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: 0, z: 24, face: Math.PI };   // a step in from the tree line, so the camera isn't inside the trees
  W.letterSpots = [[-14, 22], [15, 9], [-17, 2], [13, -3], [-5, 9]];
  W.hatSpot = [-22, 14];   // Luna's lion hat (she lost it at the Gathering)
  W.setStage = function (s) { if (s < 2) LIFE.relight(W, { top: "#5a7ab8", mid: "#c8d8e8", bot: "#e8eef0", hemi: 0.75, sunI: 1.3, sunC: "#fff0d8", stars: 0 }); };
  W.objs.king = king;
});
