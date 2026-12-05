// ============================================================================
//  CHAPTER 7 — THE TAUMOEBA WETLANDS, OREGON (new to the story)
//  A cold marsh under a storm sky: dark firs, a winding boardwalk with lantern
//  posts, a river to the north rising in the rain, a sandbag embankment, and the
//  reservoir in the middle, glowing green with a whole year of hungry Taumoeba.
//    A. The Wetland Walk: light the lanterns.  B. The Sandbag Wall (battle).
//    C. The Glowing Harvest: fill the canisters.
// ============================================================================
KIT.register("wetlands", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("wetlands"), r = C.rng(77), i;
  var B0 = W.B0 = K.base({
    fog: "#5a6a70", fogNear: 24, fogFar: 110,
    sky: { top: "#2a3440", mid: "#5a6872", bot: "#6a7a78", sunDir: V(-0.3, 0.3, -0.8), sun: "#c8d8d0", sunSize: 0, clouds: 1 },
    env: ["#6a7a80", "#5a6a60", "#2a3430"],
    light: { sky: "#a8c0c8", ground: "#3a4a38", hemi: 0.8, sun: "#c8d8e0", sunI: 0.55, sunPos: V(-10, 40, 16), shadowR: 40 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  var RX = 4, RZ = -2, RA = 5.4, RB = 3.8;   // the reservoir (an ellipse)
  function inRes(x, z) { var a = (x - RX) / RA, b = (z - RZ) / RB; return a * a + b * b < 1; }
  function hFn(x, z) {
    var h = C.fbm(x * 0.07, z * 0.07) * 1.4 - 0.4;
    if (z < -14) h = Math.min(h, -1.2 + (z + 14) * 0.08);   // the river channel
    var a = (x - RX) / (RA + 1.4), b = (z - RZ) / (RB + 1.4), e = a * a + b * b; if (e < 1) h = Math.min(h, -0.9 * (1 - e));
    return h * C.clamp((Math.abs(x) + Math.abs(z - 4)) / 8, 0.15, 1);
  }
  var ground = W.ground = C.terrain(200, 150, function (x, z) { return hFn(x, z); }, function (x, z, y) {
    if (y < -0.5) return "#3a4a3a"; var n = C.noise(x * 0.4, z * 0.4); return n > 0.6 ? "#5a7a42" : n > 0.35 ? "#4a6a3a" : "#567238";
  });
  scene.add(ground); W.floors = [ground];
  W.heightAt = function (x, z) { if (onBoard(x, z)) return Math.max(hFn(x, 10), -0.2) + 0.36; return Math.max(hFn(x, z), -0.2); };
  W.walkable = function (x, z) { return x > -30 && x < 28 && z > -14.6 && z < 28 && !inRes(x, z); };
  // ---- water: the river (north) and the marsh pools, dark and rainy
  var waterM = std("#3a5a62", { m: 0.6, r: 0.08, op: 0.88 });
  var river = mesh(new T.PlaneGeometry(200, 40), waterM, 0, -0.6, -36); river.rotation.x = -Math.PI / 2; scene.add(river);
  var marsh = mesh(new T.PlaneGeometry(200, 200), std("#40585a", { m: 0.5, r: 0.12, op: 0.7 }), 0, -0.25, 0); marsh.rotation.x = -Math.PI / 2; scene.add(marsh);
  // ---- the boardwalk: a long walk along z = 10, with a spur north to the reservoir
  function onBoard(x, z) { return x > -24 && x < 24 && Math.abs(z - 10) < 1.1; }
  var B = K.Batch({ r: 0.9 });
  for (i = 0; i < 48; i++) { var bx = -24 + i + 0.5; B.add(new T.BoxGeometry(0.96, 0.12, 2.2), V(bx, Math.max(hFn(bx, 10), -0.2) + 0.3, 10), null, 1, i % 2 ? "#8a6a4a" : "#7a5c40"); }
  for (i = 0; i < 24; i++) B.add(new T.BoxGeometry(0.14, 1.2, 0.14), V(-24 + i * 2, -0.2, 8.9), null, 1, "#5a4030"), B.add(new T.BoxGeometry(0.14, 1.2, 0.14), V(-24 + i * 2, -0.2, 11.1), null, 1, "#5a4030");
  // firs, ferns, mossy rocks, reeds
  for (i = 0; i < 70; i++) {
    var a = r() * 6.28, d = 22 + r() * 30, fx = Math.cos(a) * d, fz = Math.sin(a) * d * 0.8 + 4;
    if (fz < -18) continue; K.addPine(B, fx, hFn(fx, fz), fz, 1.2 + r() * 1.2, false, r);
  }
  [[-20, -6], [-26, 18], [20, 20], [24, 0], [-14, 22], [16, -12]].forEach(function (p) { K.addPine(B, p[0], hFn(p[0], p[1]), p[1], 1.5, false, r); K.round(W, p[0], p[1], 0.9); });
  for (i = 0; i < 26; i++) { var rx = -26 + r() * 52, rz = -12 + r() * 38; if (inRes(rx, rz) || Math.abs(rz - 10) < 1.6) continue; K.addRock(B, rx, hFn(rx, rz), rz, 0.3 + r() * 0.5, ["#5a6a52", "#4a5a48", "#6a7a5a"][i % 3], r); }
  for (i = 0; i < 160; i++) { var ex = -28 + r() * 56, ez = -14 + r() * 42; if (inRes(ex, ez) || Math.abs(ez - 10) < 1.4) continue; B.add(new T.ConeGeometry(0.05, 0.9 + r() * 0.6, 4), V(ex, hFn(ex, ez) + 0.4, ez), [r() * 0.3, 0, r() * 0.3], 1, ["#7a8a4a", "#6a7a3a", "#8a9a5a"][i % 3]); }
  // the reservoir's concrete rim, the pump house, the ranger station
  for (i = 0; i < 48; i++) { var ra = i / 48 * 6.28; B.add(new T.BoxGeometry(0.8, 0.5, 0.5), V(RX + Math.cos(ra) * (RA + 0.2), 0.1, RZ + Math.sin(ra) * (RB + 0.2)), [0, -ra, 0], 1, "#8a8e88"); }
  B.add(new T.BoxGeometry(3, 2.4, 2.4), V(-14, 1.2, 0), null, 1, "#6a5a4a"); B.add(new T.ConeGeometry(2.4, 1.2, 4), V(-14, 3, 0), [0, Math.PI / 4, 0], [1, 1, 0.8], "#3a3a40"); K.box(W, -14, 0, 3.2, 2.6);
  B.add(new T.BoxGeometry(4, 2.6, 3), V(-21, 1.3, 14.5), null, 1, "#7a5a3a"); B.add(new T.ConeGeometry(3.2, 1.4, 4), V(-21, 3.3, 14.5), [0, Math.PI / 4, 0], [1, 1, 0.8], "#3a4a3a"); K.box(W, -21, 14.5, 4.2, 3.2);
  scene.add(B.build());
  var rsign = K.sign("TAUMOEBA RESERVOIR\nAUTHORIZED PERSONNEL", { w: 3, tw: 512, th: 192, size: 52, bg: "#2a4a3a", color: "#d8ffd8" }); rsign.position.set(RX - 6.4, 1.2, RZ + 4.6); rsign.rotation.y = 0.5; scene.add(rsign);
  // ---- the glowing reservoir
  var resM = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, glow: { value: 1 } }, transparent: true,
    vertexShader: "varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform float t; uniform float glow; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ float a = n(vU*1.6 + vec2(t*0.3, -t*0.2)) * 0.6 + n(vU*4.0 - vec2(t*0.5, t*0.4)) * 0.4; float sp = smoothstep(0.82, 0.95, n(vU*9.0 + t)); vec3 c = mix(vec3(0.05,0.25,0.18), vec3(0.3,1.0,0.6), a * glow) + vec3(0.7,1.0,0.8) * sp * glow; gl_FragColor = vec4(c, 0.92); }",
  });
  var res = new T.Mesh(new T.CircleGeometry(1, 64), resM); res.scale.set(RA, RB, 1); res.rotation.x = -Math.PI / 2; res.position.set(RX, -0.05, RZ); scene.add(res);
  var resLight = new T.PointLight("#5aff9a", 1.4, 22, 1.4); resLight.position.set(RX, 2, RZ); scene.add(resLight);
  var spores = C.field({ n: 160, r: 5, y0: 0, y1: 4, size: 0.16, color: "#8affb0", wander: 0.3, vy: 0.3, pulse: true }); spores.position.set(RX, 0, RZ); spores.scale.z = 0.7; scene.add(spores); K.tickable(W, spores);
  // ---- the rain, and lightning now and then
  var rain = C.field({ n: 1600, r: 34, y0: -2, y1: 20, size: 0.1, color: "#c8dce8", op: 0.5, wander: 0.05, vy: -17, vx: -3 }); rain.position.set(0, 0, 4); scene.add(rain); K.tickable(W, rain);
  var flash = new T.PointLight("#dfe8ff", 0, 200, 1); flash.position.set(-20, 40, -40); scene.add(flash);
  var nextBolt = 4;
  W.ticks.push(function (t, dt) {
    resM.uniforms.t.value = t; nextBolt -= dt;
    if (nextBolt < 0) { nextBolt = 5 + Math.random() * 7; flash.intensity = 3; AUDIO.sfx("rumble"); }
    flash.intensity = Math.max(0, flash.intensity - dt * 7);
  });

  // ======================================================================== A. the wetland walk: twelve lanterns along the boardwalk, and who lives near each
  var CRIT = ["🦎", "🐦", "🐸", "🦉", "🐌", "🦆", "🐛", "🦋", "🐿️", "🦗", "🐞", "🦌"];
  var lanterns = [];
  for (i = 0; i < 12; i++) {
    var lx = -21 + i * 3.8, lz = i % 2 ? 11.25 : 8.75, ly = Math.max(hFn(lx, 10), -0.2) + 0.36;
    var L = new T.Group(); L.position.set(lx, ly, lz); scene.add(L); K.round(W, lx, lz, 0.25);
    L.add(mesh(new T.CylinderGeometry(0.06, 0.08, 1.8, 8), std("#3a2a20"), 0, 0.9, 0));
    var bulb = mesh(new T.BoxGeometry(0.3, 0.4, 0.3), std("#fff0c0", { e: "#ffc060", ei: 0, op: 0.85 }), 0, 1.95, 0); L.add(bulb);
    (function (o) { o.rotation.y = Math.PI / 4; L.add(o); })(mesh(new T.ConeGeometry(0.28, 0.2, 4), std("#2a2a2a"), 0, 2.25, 0));
    var gl = C.glowSprite("#ffc060", 3, 0); gl.position.y = 1.95; L.add(gl);
    var ctex = K.paint(128, 128, (function (e) { return function (g, w, h) { g.font = "96px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, w / 2, h / 2 + 6); }; })(CRIT[i]));
    var cr = new T.Sprite(new T.SpriteMaterial({ map: ctex, transparent: true, depthWrite: false })); cr.scale.set(0.8, 0.8, 1); cr.position.set(0, 0.5, i % 2 ? 0.6 : -0.6); cr.visible = false; L.add(cr);
    L.userData = { bulb: bulb, gl: gl, cr: cr }; lanterns.push(L);
  }
  var stA = K.reveal(W, {
    items: lanterns, at: [-2, 14.6], face: [-2, 1.2, 10], cam: [-2, 8.6, 25.5, -2, 0.8, 7.4], lift: 2.0, color: "#ffc060", sfx: "hum",
    on: function (it, k) { it.userData.bulb.material.emissiveIntensity = k * 1.8; it.userData.gl.material.opacity = k * 0.9; it.userData.cr.visible = k > 0.5; it.userData.cr.position.y = 0.5 + Math.sin(k * Math.PI) * 0.6; },
    off: function (it) { it.userData.bulb.material.emissiveIntensity = 0; it.userData.gl.material.opacity = 0; it.userData.cr.visible = false; },
  });

  // ======================================================================== B. the sandbag wall: the river rises; every word stacks a sandbag
  var EMB_Z = -10.6;
  var BB = K.Batch({ r: 0.95 });
  for (i = 0; i < 22; i++) BB.add(new T.BoxGeometry(1.1, 0.5, 1.6), V(-8 + i * 1.05, -0.05, EMB_Z), [0, 0, 0], 1, "#6a5a40");   // the old low bank
  scene.add(BB.build());
  K.box(W, 3, EMB_Z, 24, 1.4);
  var bags = [];
  for (i = 0; i < 18; i++) {
    var row = i < 8 ? 0 : i < 14 ? 1 : 2, idx = row === 0 ? i : row === 1 ? i - 8 : i - 14, cnt = [8, 6, 4][row];
    var bg = new T.Group(); bg.position.set(3 + (idx - (cnt - 1) / 2) * 1.15, 0.45 + row * 0.42, EMB_Z + 0.1); scene.add(bg);
    var sb = mesh(new T.SphereGeometry(0.5, 14, 8), std(["#c8a870", "#bca064", "#d0b07a"][i % 3], { r: 1 }), 0, 0, 0); sb.scale.set(1.15, 0.45, 0.7); bg.add(sb);
    bg.userData.home = bg.position.clone(); bags.push(bg);
  }
  var flood = mesh(new T.PlaneGeometry(40, 8), std("#4a6a6a", { m: 0.5, r: 0.1, op: 0.85 }), 3, -0.6, EMB_Z - 4.6); flood.rotation.x = -Math.PI / 2; scene.add(flood);
  var floodT = 0, wallN = 0, floodOn = false;
  var stB = K.stage(W, {
    at: [3, -6.4], face: [3, 0.6, EMB_Z], cam: [5.4, 5.4, 1.8, 3, 0.4, EMB_Z - 2],
    begin: function () { floodOn = true; AUDIO.sfx("rumble"); return wait(0.4); },
    target: function (k) { return bags[Math.min(k, bags.length - 1)].userData.home.clone(); },
    hit: function (k) {
      var bgg = bags[Math.min(k - 1, bags.length - 1)], from = V(-4, 0.4, -5.6), to = bgg.userData.home.clone(); bgg.visible = true; wallN = k; AUDIO.sfx("splat");
      return tw(0.55, function (q) { bgg.position.lerpVectors(from, to, q); bgg.position.y += Math.sin(q * Math.PI) * 1.6; }).then(function () { C.burst(scene, to, { color: "#c8a870", n: 18, speed: 2, normal: true }); });
    },
    miss: function () { floodT += 0.08; AUDIO.sfx("splash"); C.burst(scene, V(3, 0.6, EMB_Z + 0.6), { color: "#9ac8d8", n: 50, speed: 4, normal: true }); return wait(0.6); },
    win: function () { floodOn = false; return wait(0.4); },
    reset: function () { bags.forEach(function (b) { b.visible = false; b.position.copy(b.userData.home); }); floodT = 0; wallN = 0; floodOn = false; flood.position.y = -0.6; },
    done: function () { bags.forEach(function (b) { b.visible = true; b.position.copy(b.userData.home); }); floodOn = false; flood.position.y = -0.4; },
  });
  W.ticks.push(function (t, dt) { if (floodOn) { floodT = Math.min(1, floodT + dt * 0.02); flood.position.y = -0.6 + floodT * 1.3 - Math.min(wallN, 14) * 0.02 + Math.sin(t * 2) * 0.05; } });

  // ======================================================================== C. the glowing harvest: twelve canisters, filled one by one
  var cans = [];
  var CB = K.Batch({ r: 0.4 });
  CB.add(new T.BoxGeometry(7.6, 0.2, 2.2), V(14, 0.1, 4), null, 1, "#5a6474"); CB.add(new T.BoxGeometry(7.6, 0.12, 2.2), V(14, 1.55, 4), null, 1, "#5a6474");
  [[10.3, 3], [17.7, 3], [10.3, 5], [17.7, 5]].forEach(function (p) { CB.add(new T.BoxGeometry(0.12, 1.6, 0.12), V(p[0], 0.8, p[1]), null, 1, "#4a5260"); });
  scene.add(CB.build()); K.box(W, 14, 4, 7.8, 2.4);
  for (i = 0; i < 12; i++) {
    var cg = new T.Group(); cg.position.set(10.9 + (i % 6) * 1.24, i < 6 ? 0.2 : 1.66, 4.4); scene.add(cg);
    cg.add(mesh(new T.CylinderGeometry(0.34, 0.34, 0.08, 18), std("#9aa4b4", { m: 0.8, r: 0.25 }), 0, 0.02, 0));
    cg.add(mesh(new T.CylinderGeometry(0.34, 0.34, 0.08, 18), std("#9aa4b4", { m: 0.8, r: 0.25 }), 0, 0.98, 0));
    cg.add(mesh(new T.CylinderGeometry(0.32, 0.32, 0.9, 18), new T.MeshStandardMaterial({ color: "#dfeff0", transparent: true, opacity: 0.32, roughness: 0.05, depthWrite: false }), 0, 0.5, 0));
    var fill = mesh(new T.CylinderGeometry(0.29, 0.29, 0.86, 18), std("#5aff9a", { e: "#2aff7a", ei: 1.3, op: 0.9 }), 0, 0.5, 0); cg.add(fill);
    var cgl = C.glowSprite("#5aff9a", 1.6, 0); cgl.position.y = 0.5; cg.add(cgl);
    cg.userData = { fill: fill, gl: cgl }; cans.push(cg);
  }
  var stC = K.reveal(W, {
    items: cans, at: [14, 8.4], face: [14, 0.9, 4], cam: [15.2, 3.2, 12.4, 14, 1.0, 4], lift: 0.6, color: "#5aff9a", sfx: "slurp",
    on: function (it, k) { it.userData.fill.visible = true; it.userData.fill.scale.y = Math.max(0.01, k); it.userData.fill.position.y = 0.07 + 0.43 * k; it.userData.gl.material.opacity = k * 0.7; },
    off: function (it) { it.userData.fill.visible = false; it.userData.gl.material.opacity = 0; },
    onHit: function (k) { resM.uniforms.glow.value = Math.max(0.35, 1 - k * 0.05); },
    reset: function () { resM.uniforms.glow.value = 1; }, done: function () { resM.uniforms.glow.value = 0.4; },
  });
  W.stages = [stA, stB, stC];
  W.spawn = { x: -2, z: 20, face: Math.PI };
  W.letterSpots = [[-24, 4], [-8, 18], [20, 10], [-10, -8], [8, 22]];
  W.hatSpot = [-26, 24];
  W.look = { bloom: 0.55, vig: 0.42, warm: -0.06 };
  W.objs = { res: res, resM: resM, rain: rain, flash: flash, cans: cans, bags: bags, RX: RX, RZ: RZ, hFn: hFn };
  return W;
});
