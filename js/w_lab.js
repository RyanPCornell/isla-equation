// ============================================================================
//  THE SECRET LAB UNDER THE JET PROPULSION LABORATORY (chapters 3, 4, 5, 6, 8)
//  An underground dollhouse: the briefing room (sun photos, Isla's history
//  report), a perimeter of glass doors, the main lab with Rocky's giant
//  xenonite tank and the whiteboard wall, the engineering bay, and the
//  cafeteria. Each chapter is a "set" with its own challenges.
// ============================================================================
KIT.register("lab", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh, tw = K.tw, wait = K.wait;
  var W = K.World("lab"), r = C.rng(64), i;
  var B0 = W.B0 = K.base({
    fog: "#1a2230", fogNear: 50, fogFar: 140,
    sky: { top: "#0c1018", mid: "#182030", bot: "#202838", sunDir: V(0, 1, 0), sun: "#ffffff", sunSize: 0 },
    env: ["#c8d8f0", "#8a92a0", "#3a3a44"],
    light: { sky: "#e8f0ff", ground: "#5a5a64", hemi: 0.7, sun: "#f4f8ff", sunI: 0.95, sunPos: V(6, 40, 18), shadowR: 40 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  W.heightAt = function () { return 0; };
  W.walkable = function (x, z) { return x > -27.6 && x < 27.6 && z > -14.2 && z < 26; };
  var ground = W.ground = mesh(new T.PlaneGeometry(60, 44), std("#c8ccd4", { r: 0.6 }), 0, -0.06, 6); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  W.floors = [ground];
  var B = K.Batch({ r: 0.55 });
  // floors: speckled lab tile; a warm wood floor in the briefing room; checkerboard in the cafeteria
  for (var x0 = -28; x0 < 28; x0 += 2) for (var z0 = -15; z0 < 26; z0 += 2) {
    var cx = x0 + 1, cz = z0 + 1, col;
    if (cx < -12 && cz < 2) col = (Math.floor(cx / 2) % 2) ? "#9a7454" : "#a47c5a";
    else if (cx > 0 && cz > 12) col = (x0 + z0) % 4 ? "#f0ece4" : "#3a5a8a";
    else col = (x0 + z0) % 4 ? "#d4d8e0" : "#c8ccd6";
    B.add(new T.BoxGeometry(1.97, 0.06, 1.97), V(cx, 0.0, cz), null, 1, col);
  }
  // walls: a tall back wall, side walls, and the rock of the deep basement above them
  B.add(new T.BoxGeometry(56.6, 6.4, 0.4), V(0, 3.2, -15.1), null, 1, "#e4e8ee");
  B.add(new T.BoxGeometry(16, 6.4, 0.42), V(-20, 3.2, -15.08), null, 1, "#d8c8b0");
  [-28.3, 28.3].forEach(function (x) { B.add(new T.BoxGeometry(0.4, 6.4, 41.4), V(x, 3.2, 5.6), null, 1, "#dfe4ea"); });
  B.add(new T.BoxGeometry(57, 0.3, 0.6), V(0, 0.15, -14.8), null, 1, "#7a8494");
  // hanging light strips (they make the whole basement glow)
  var stripM = std("#ffffff", { e: "#eaf4ff", ei: 1.6 });
  for (i = 0; i < 7; i++) for (var j = 0; j < 4; j++) { var ls = mesh(new T.BoxGeometry(5, 0.12, 0.4), stripM, -21 + i * 7, 6.6, -10 + j * 9); ls.castShadow = false; scene.add(ls); }

  // ---- the briefing room (west): a long table, the folder, chairs
  K.table(B, W, -20, -6, 5, 1.8, 0.8, "#3a2a22");
  [[-22, -7.3, 0], [-20, -7.3, 0], [-18, -7.3, 0], [-22, -4.7, Math.PI], [-20, -4.7, Math.PI], [-18, -4.7, Math.PI]].forEach(function (c) { K.chair(B, c[0], c[1], c[2], "#2a2a32"); });
  B.add(new T.BoxGeometry(0.7, 0.06, 0.5), V(-20, 0.88, -6), null, 1, "#8a8a90");   // the gray folder
  B.add(new T.BoxGeometry(13, 2.4, 0.12), V(-20, 2.4, -14.8), null, 1, "#b88a5a");   // the corkboard
  for (i = 0; i < 12; i++) B.add(new T.BoxGeometry(1.32, 1.04, 0.08), V(-27.15 + i * 1.3, 5.0, -14.82), null, 1, "#1a1a20");   // photo frames (filled below)
  // ---- the perimeter: a wall of glass between the briefing room and the lab
  B.add(new T.BoxGeometry(0.3, 0.3, 14.6), V(-12, 3.6, -7.3), null, 1, "#5a6474"); B.add(new T.BoxGeometry(0.3, 0.2, 14.6), V(-12, 0.1, -7.3), null, 1, "#5a6474");
  K.box(W, -12, -7.4, 0.5, 14.4);
  // ---- the main lab: the xenonite tank
  var TX = 10, TZ = -8.5;
  B.add(new T.BoxGeometry(9.6, 0.4, 5.6), V(TX, 0.2, TZ), null, 1, "#4a5260");
  B.add(new T.BoxGeometry(9.6, 0.3, 5.6), V(TX, 4.75, TZ), null, 1, "#4a5260");
  [[-4.7, -2.7], [4.7, -2.7], [-4.7, 2.7], [4.7, 2.7]].forEach(function (p) { B.add(new T.BoxGeometry(0.3, 4.6, 0.3), V(TX + p[0], 2.4, TZ + p[1]), null, 1, "#6a7484"); });
  B.add(new T.BoxGeometry(1.4, 1.6, 1.2), V(TX - 5.4, 0.8, TZ + 1.6), null, 1, "#8a94a4"); B.add(new T.BoxGeometry(0.9, 1.1, 0.05), V(TX - 5.4, 0.8, TZ + 2.21), null, 1, "#ffb060");   // the food airlock
  B.add(new T.BoxGeometry(2.4, 0.9, 1.0), V(TX, 0.85, TZ - 1.2), null, 1, "#7a6a5a");   // Rocky's workbench inside
  K.box(W, TX, TZ, 10, 6); K.box(W, TX - 5.4, TZ + 1.6, 1.6, 1.4);
  // translator console in front of the tank
  B.add(new T.BoxGeometry(2.4, 1.0, 0.8), V(TX, 0.5, TZ + 4.4), [0.0, 0, 0], 1, "#3a4252"); B.add(new T.BoxGeometry(2.2, 0.06, 0.7), V(TX, 1.04, TZ + 4.4), [-0.3, 0, 0], 1, "#1a2a4a");
  K.box(W, TX, TZ + 4.4, 2.6, 1.0);
  // the whiteboard wall
  B.add(new T.BoxGeometry(14.4, 3.8, 0.1), V(-3, 2.6, -14.86), null, 1, "#fbfbf8"); B.add(new T.BoxGeometry(14.6, 0.12, 0.35), V(-3, 0.66, -14.7), null, 1, "#a8a8b0");
  // the farm model table
  K.table(B, W, -6, -3, 3.8, 2.6, 0.8, "#6a5a4a");
  B.add(new T.BoxGeometry(3.6, 0.1, 2.4), V(-6, 0.86, -3), null, 1, "#7ab85a");
  // the engineering bay (east): a long bench
  K.table(B, W, 20, -6, 5.2, 1.6, 0.95, "#5a6474");
  for (i = 0; i < 3; i++) K.shelf(B, W, 17 + i * 3.2, -14.2, 3, 3.2, 0, r);
  // ---- the cafeteria (south-east): tables, a serving counter on the east wall
  [[6, 16], [6, 22], [12, 20.6], [18, 23], [16, 13.5]].forEach(function (p) { K.table(B, W, p[0], p[1], 3.2, 1.4, 0.8, "#f4f0e8"); });
  B.add(new T.BoxGeometry(1.4, 1.1, 12), V(26.8, 0.55, 19), null, 1, "#c8ccd4"); B.add(new T.BoxGeometry(1.5, 0.08, 12.1), V(26.8, 1.12, 19), null, 1, "#8a8a90"); K.box(W, 26.8, 19, 1.6, 12);
  // concourse benches and plants
  [[-22, 6], [-4, 12]].forEach(function (p) { B.add(new T.BoxGeometry(3, 0.45, 0.8), V(p[0], 0.25, p[1]), null, 1, "#5a6a8a"); K.box(W, p[0], p[1], 3, 0.8); });
  [[-27, 1], [-27, 24], [-10, 24], [27, 4]].forEach(function (p) { B.add(new T.CylinderGeometry(0.4, 0.32, 0.7, 12), V(p[0], 0.35, p[1]), null, 1, "#c8a080"); B.add(new T.SphereGeometry(0.8, 12, 10), V(p[0], 1.3, p[1]), null, 1, "#3a8a4a"); K.round(W, p[0], p[1], 0.6); });
  scene.add(B.build());
  // the xenonite walls (a faint amber glass), and the haze of hot ammonia inside
  var xen = new T.Mesh(new T.BoxGeometry(9.2, 4.2, 5.2), new T.MeshStandardMaterial({ color: "#ffe0b0", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  xen.position.set(TX, 2.5, TZ); scene.add(xen);
  for (i = 0; i < 6; i++) { var hz = C.glowSprite("#ffcf7a", 3.4, 0.18); hz.position.set(TX - 3.5 + i * 1.4, 1.4 + (i % 2) * 1.4, TZ - 0.6); scene.add(hz); }
  var tankLight = new T.PointLight("#ffc070", 0.9, 12, 1.6); tankLight.position.set(TX, 3.4, TZ); scene.add(tankLight);
  var rocky = TEAM.buildRocky(false); rocky.position.set(TX + 1.4, 0.4, TZ + 0.4); rocky.rotation.y = 0.2; scene.add(rocky);
  var cafeLight = new T.PointLight("#ffe0b0", 0.6, 22, 1.6); cafeLight.position.set(14, 4.5, 19); scene.add(cafeLight);
  var signs = [["BRIEFING", -20, 5.9], ["MAIN LAB", 2, 5.9], ["ENGINEERING", 20, 5.9]].map(function (s) { var m = K.sign(s[0], { w: 3.4, tw: 512, th: 96, size: 56, bg: "#1a2a4a", color: "#cfe0ff" }); m.position.set(s[1], s[2], -14.86); scene.add(m); return m; });
  var cafeSign = K.sign("CAFETERIA", { w: 3.4, tw: 512, th: 96, size: 56, bg: "#c83a3a", color: "#ffffff" }); cafeSign.position.set(27.1, 3.6, 19); cafeSign.rotation.y = -Math.PI / 2; scene.add(cafeSign);
  W.ticks.push(function (t, dt) { CAST.animate(rocky, dt); tankLight.intensity = 0.8 + Math.sin(t * 1.3) * 0.15; });

  // one group of props per chapter (shown only when that chapter is on)
  var G = {}; ["selection", "meet", "board", "lunch", "admiral"].forEach(function (k) { G[k] = new T.Group(); scene.add(G[k]); });
  var B3 = function (w, h, d) { return new T.BoxGeometry(w, h, d); };
  function textPlane(txt, w, h, o) {
    o = o || {}; return K.picture(w, h, o.tw || 512, o.th || Math.round(512 * h / w), function (g, cw, ch) {
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, cw, ch); }
      g.fillStyle = o.color || "#1a2a5a"; g.font = (o.weight || 700) + " " + (o.size || 48) + "px " + (o.font || "Fredoka, sans-serif"); g.textAlign = "center"; g.textBaseline = "middle";
      String(txt).split("\n").forEach(function (L, k, arr) { g.fillText(L, cw / 2, ch / 2 + (k - (arr.length - 1) / 2) * (o.size || 48) * 1.15); });
    }, { transparent: !o.bg, basic: o.basic });
  }

  // ======================================================================== SELECTION A. the dimming sun: twelve photos, each dimmer than the last
  var photos = [];
  for (i = 0; i < 12; i++) {
    var dimK = i / 11;
    var ph = K.picture(1.2, 0.92, 256, 194, (function (dk, k) { return function (g, w, h) {
      g.fillStyle = "#06070c"; g.fillRect(0, 0, w, h);
      var gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, 80); gr.addColorStop(0, "rgba(255," + Math.round(240 - dk * 90) + "," + Math.round(160 - dk * 110) + ",1)"); gr.addColorStop(0.55, "rgba(255," + Math.round(150 - dk * 80) + ",40," + (1 - dk * 0.55) + ")"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 6.28); g.fill();
      g.fillStyle = "rgba(30,10,6," + (0.15 + dk * 0.75) + ")"; for (var s = 0; s < 3 + Math.round(dk * 9); s++) { g.beginPath(); g.arc(w / 2 + Math.cos(s * 2.3 + k) * 34, h / 2 + Math.sin(s * 1.7 + k) * 28, 6 + (s % 3) * 4, 0, 6.28); g.fill(); }
      g.fillStyle = "#ffffff"; g.font = "600 18px Fredoka"; g.fillText("WEEK " + (k + 1), 10, h - 10);
    }; })(dimK, i), { basic: true });
    ph.position.set(-27.15 + i * 1.3, 5.0, -14.74); G.selection.add(ph); photos.push(ph);
  }
  var stSA = K.reveal(W, { items: photos, at: [-20, -3.2], face: [-20, 4.4, -14.8], cam: [-20, 4.2, 1.6, -20, 4.4, -14.6], lift: 0, color: "#ffb060", sfx: "flash" });
  // ======================================================================== SELECTION B. one person choosing to help: Isla's history report on the corkboard
  var PAGES = ["The Montgomery\nBus Boycott", "1955", "Rosa Parks\nsaid NO", "381 days", "People\nwalked", "Carpools!", "Prejudice\nis wrong", "Solidarity", "Integrity", "One person\nchose to help", "Then\neveryone", "THE END\nby Isla"];
  var pages = PAGES.map(function (txt, k) {
    var p = textPlane(txt, 1.3, 0.9, { bg: k % 3 === 0 ? "#fffaf0" : k % 3 === 1 ? "#fff4c8" : "#e8f4ff", size: 46, color: "#2a2040", tw: 300, th: 208 });
    p.position.set(-25.2 + (k % 6) * 2.08, 3.0 - Math.floor(k / 6) * 1.1, -14.72); p.rotation.z = (r() - 0.5) * 0.12; G.selection.add(p); return p;
  });
  var stSB = K.reveal(W, { items: pages, at: [-20, -3.4], face: [-20, 2.4, -14.8], cam: [-20, 3.0, 0.8, -20, 2.5, -14.6], lift: 0, color: "#ffe68a", sfx: "place" });
  // ======================================================================== SELECTION C. the perimeter: twelve glass panels slide up
  var panels = [];
  for (i = 0; i < 12; i++) {
    var pn = new T.Group(); pn.position.set(-12, 0, -13.9 + i * 1.2); G.selection.add(pn);
    var gl = new T.Mesh(new T.BoxGeometry(0.1, 3.3, 1.12), new T.MeshStandardMaterial({ color: "#9ad8ff", transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.3, emissive: "#3a8ac8", emissiveIntensity: 0.2 })); gl.position.y = 1.85; pn.add(gl);
    var lock = mesh(B3(0.14, 0.24, 0.2), std("#ff4a4a", { e: "#ff2a2a", ei: 1.2 }), 0.08, 1.4, 0); pn.add(lock); pn.userData.lock = lock; pn.userData.y0 = 0;
    panels.push(pn);
  }
  var stSC = K.reveal(W, {
    items: panels, at: [-8.4, -9.6], face: [-12, 1.8, -7], cam: [-4.2, 3.6, -10.4, -12, 2.0, -6.4], lift: 1.8, color: "#9ad8ff", sfx: "whoosh",
    on: function (it, k) { it.position.y = 3.2 * C.easeOut(k); it.userData.lock.material.color.set("#4aff8a"); it.userData.lock.material.emissive.set("#2aff6a"); },
    off: function (it) { it.position.y = 0; it.userData.lock.material.color.set("#ff4a4a"); it.userData.lock.material.emissive.set("#ff2a2a"); },
  });

  // ======================================================================== MEET A. hello, small human: twelve chords on the translator display
  var CH = ["#ff6a6a", "#ffa04a", "#ffe04a", "#6ad86a", "#4ad8c8", "#4ab8ff", "#6a7aff", "#a87aff", "#ff7ad8", "#ffffff", "#ffd36b", "#9ad8ff"];
  var chords = CH.map(function (c, k) {
    var g = new T.Group(); g.position.set(TX - 3.3 + k * 0.6, 4.95, TZ + 2.7); G.meet.add(g);
    var bar = mesh(B3(0.4, 1, 0.12), std(c, { e: c, ei: 0.9, r: 0.3 }), 0, 0.5, 0); g.add(bar); bar.scale.y = 0.3 + Math.abs(Math.sin(k * 1.7)) * 0.9; bar.position.y = bar.scale.y / 2;
    var ring = C.glowSprite(c, 0.8, 0.6); ring.position.y = bar.scale.y + 0.15; g.add(ring); g.userData.bar = bar; return g;
  });
  var stMA = K.reveal(W, { items: chords, at: [TX - 1.4, -1.8], face: [TX, 2, TZ], cam: [TX + 0.6, 3.8, 4.4, TX, 3.0, TZ], lift: 0.8, color: "#ffb060", sfx: "hum" });
  // ======================================================================== MEET B. xenonite: test every panel of the tank
  var xpan = [];
  var hexTex = K.paint(128, 128, function (g, w, h) { g.strokeStyle = "rgba(160,255,220,0.9)"; g.lineWidth = 3; for (var yy = -1; yy < 5; yy++) for (var xx = -1; xx < 5; xx++) { var hx = xx * 30 + (yy % 2) * 15, hy = yy * 26; g.beginPath(); for (var a = 0; a < 6; a++) g.lineTo(hx + Math.cos(a / 6 * 6.28) * 16, hy + Math.sin(a / 6 * 6.28) * 16); g.closePath(); g.stroke(); } });
  for (i = 0; i < 12; i++) {
    var xp = new T.Mesh(new T.PlaneGeometry(1.5, 2.0), new T.MeshBasicMaterial({ map: hexTex, color: "#7affd0", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    xp.position.set(TX - 3.75 + (i % 6) * 1.5, 1.45 + Math.floor(i / 6) * 2.05, TZ + 2.62); G.meet.add(xp); xpan.push(xp);
  }
  var stMB = K.reveal(W, {
    items: xpan, at: [TX, -1.2], face: [TX, 2.4, TZ], cam: [TX - 1, 3.0, 3.4, TX, 2.4, TZ], lift: 0, color: "#7affd0", sfx: "flash",
    on: function (it, k) { it.material.opacity = k < 0.5 ? k * 1.8 : 0.9 - (k - 0.5) * 1.64; },
    off: function (it) { it.material.opacity = 0; },
  });
  // ======================================================================== MEET C. Rocky's workshop: a model Aeolus, one part at a time
  var model = CAST.buildAeolus(); model.scale.setScalar(0.55); model.position.set(TX, 1.85, TZ - 1.2); model.rotation.y = 0.6; G.meet.add(model);
  var modelParts = model.children.filter(function (o) { return o.isMesh; });
  var stMC = K.reveal(W, { items: modelParts, at: [TX - 3.8, -3.6], face: [TX, 1.6, TZ - 1.2], cam: [TX + 3.4, 3.6, -2.4, TX, 1.8, TZ - 1.0], lift: 0, color: "#ffd36b", sfx: "place" });

  // ======================================================================== BOARD A. Grace versus Rocky: pop every argument bubble
  var ARG = ["WRONG!", "Base six!", "Base ten!", "Fickle!", "Persnickety!", "Check again!", "Rebuttal!", "No!", "YES!", "Tuba voice!", "I'm careful!", "Amaze... no!"];
  var bubbles = ARG.map(function (txt, k) {
    var tex = K.paint(320, 200, function (g, w, h) {
      g.fillStyle = k % 2 ? "#ffe0c0" : "#d0e8ff"; g.strokeStyle = k % 2 ? "#c86a2a" : "#2a6ac8"; g.lineWidth = 8;
      g.beginPath(); g.ellipse(w / 2, h / 2 - 14, w / 2 - 12, h / 2 - 34, 0, 0, 6.28); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(w / 2 - 20, h - 46); g.lineTo(w / 2 + (k % 2 ? 50 : -50), h - 6); g.lineTo(w / 2 + 16, h - 50); g.fill();
      g.fillStyle = "#2a2030"; g.font = "800 44px Fredoka"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 - 14);
    });
    var s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.scale.set(2.0, 1.25, 1);
    s.position.set(-3 + (k % 6) * 2.6 + (Math.floor(k / 6) ? 1.2 : 0), 3.0 + Math.floor(k / 6) * 1.5 + (k % 2) * 0.4, -4.6 + (k % 3) * 0.5); G.board.add(s); return s;
  });
  var stBA = K.reveal(W, {
    items: bubbles, at: [4, 1.6], face: [4, 3.4, -5], cam: [4, 4.6, 9.4, 4, 3.6, -5], lift: 0, color: "#ffffff", sfx: "pop",
    on: function (it, k) { it.visible = k < 0.98; it.scale.set(2.0 * (1 + k * 0.6), 1.25 * (1 + k * 0.6), 1); it.material.opacity = 1 - k; },
    off: function (it) { it.visible = true; it.scale.set(2.0, 1.25, 1); it.material.opacity = 1; },
  });
  W.ticks.push(function (t) { bubbles.forEach(function (b, k) { b.position.y += Math.sin(t * 2 + k) * 0.002; }); });
  // ======================================================================== BOARD B. the Incident: fix the farm model
  function farmBit(parts) { var g = new T.Group(); parts.forEach(function (p) { var m = mesh(p[0], std(p[1]), p[2][0], p[2][1], p[2][2]); if (p[3]) m.rotation.set(p[3][0], p[3][1], p[3][2]); g.add(m); }); return g; }
  var FX = -6, FZ = -3, FY = 0.92;
  var crater = mesh(new T.CylinderGeometry(0.7, 0.4, 0.05, 20), std("#5a4030"), FX + 0.2, FY + 0.01, FZ + 0.1); G.board.add(crater);
  var FARM = [
    farmBit([[B3(0.9, 0.6, 0.6), "#c83a3a", [0, 0.3, 0]], [new T.ConeGeometry(0.62, 0.4, 4), "#5a3a2a", [0, 0.8, 0], [0, Math.PI / 4, 0]]]),   // the barn
    farmBit([[B3(0.35, 0.2, 0.22), "#3a9a3a", [0, 0.16, 0]], [new T.CylinderGeometry(0.1, 0.1, 0.06, 10), "#2a2a2a", [-0.12, 0.1, 0.13], [Math.PI / 2, 0, 0]], [new T.CylinderGeometry(0.1, 0.1, 0.06, 10), "#2a2a2a", [-0.12, 0.1, -0.13], [Math.PI / 2, 0, 0]]]),   // the tractor
    farmBit([[new T.CylinderGeometry(0.2, 0.2, 0.9, 12), "#d8d8e0", [0, 0.45, 0]], [new T.SphereGeometry(0.2, 12, 8), "#c8c8d0", [0, 0.9, 0]]]),   // the silo
    farmBit([[B3(0.5, 0.35, 0.4), "#e8c878", [0, 0.17, 0]]]),   // the fertilizer shed
    farmBit([[B3(1.4, 0.12, 0.03), "#f4f0e8", [0, 0.12, 0]], [B3(0.03, 0.2, 0.03), "#f4f0e8", [-0.6, 0.1, 0]], [B3(0.03, 0.2, 0.03), "#f4f0e8", [0.6, 0.1, 0]]]),   // a fence
    farmBit([[new T.CylinderGeometry(0.03, 0.04, 0.3, 6), "#7a5a3a", [0, 0.15, 0]], [new T.SphereGeometry(0.2, 10, 8), "#3a8a3a", [0, 0.4, 0]]]),
    farmBit([[new T.CylinderGeometry(0.03, 0.04, 0.3, 6), "#7a5a3a", [0, 0.15, 0]], [new T.SphereGeometry(0.22, 10, 8), "#4a9a3a", [0, 0.42, 0]]]),
    farmBit([[B3(0.8, 0.06, 0.12), "#e8d84a", [0, 0.04, -0.12]], [B3(0.8, 0.06, 0.12), "#e8d84a", [0, 0.04, 0.12]]]),   // rows of corn
    farmBit([[new T.CylinderGeometry(0.16, 0.16, 0.16, 12), "#e8c050", [0, 0.08, 0], [0, 0, Math.PI / 2]]]),   // a hay bale
    farmBit([[B3(0.24, 0.14, 0.12), "#f4f4f4", [0, 0.12, 0]], [B3(0.08, 0.08, 0.08), "#2a2a2a", [0.14, 0.18, 0]]]),   // a cow
    farmBit([[new T.CylinderGeometry(0.02, 0.02, 0.7, 6), "#d8d8e0", [0, 0.35, 0]], [B3(0.5, 0.04, 0.06), "#ffffff", [0, 0.7, 0.04]], [B3(0.06, 0.5, 0.04), "#ffffff", [0, 0.7, 0.04]]]),   // a windmill
    farmBit([[new T.CylinderGeometry(0.34, 0.34, 0.02, 18), "#4a8ad8", [0, 0.02, 0]]]),   // the pond
  ];
  [[-1.1, -0.7], [0.2, 0.1], [-1.45, 0.6], [-0.4, -0.75], [0.6, 1.0], [1.4, -0.8], [1.5, 0.5], [0.9, -0.2], [-0.6, 0.6], [0.0, 0.8], [1.6, -0.1], [-1.3, -0.1]].forEach(function (p, k) { FARM[k].position.set(FX + p[0], FY, FZ + p[1]); G.board.add(FARM[k]); });
  var stBB = K.reveal(W, {
    items: FARM, at: [-2.8, -0.4], face: [-6, 0.9, -3], cam: [-7.2, 4.2, 2.0, -6, 0.8, -3.2], lift: 0.4, color: "#7ae0a0", sfx: "place",
    onHit: function (k) { crater.scale.setScalar(Math.max(0.01, 1 - k / 10)); }, reset: function () { crater.scale.setScalar(1); crater.visible = true; }, done: function () { crater.visible = false; },
  });
  // ======================================================================== BOARD C. base six (math): six conversions on the left of the whiteboard
  var CONV = ["12 (six) = 8", "20 (six) = 12", "35 (six) = 23", "100 (six) = 36", "54 (six) = 34", "54 - 34 = 20"];
  var cards = CONV.map(function (txt, k) { var p = textPlane(txt, 2.0, 0.7, { size: 56, weight: 800, color: k === 5 ? "#c83a3a" : "#1a2a8a", tw: 512, th: 180 }); p.position.set(-9.2 + (k % 3) * 2.15, 3.6 - Math.floor(k / 3) * 1.1, -14.78); G.board.add(p); return p; });
  var stBC = K.reveal(W, { items: cards, at: [-7, -10.6], face: [-7, 2.8, -14.8], cam: [-6.4, 3.5, -6.4, -6.8, 3.0, -14.6], lift: 0, color: "#9ad8ff", sfx: "scribble" });
  // ======================================================================== BOARD D. find the mistake: twelve red lines turn green
  var EQ = ["speed = 54 (six)", "  = 34, not 54", "burn 1 = 13 (six)", "  = 9 seconds", "angle = 23 (six)", "  = 15 degrees", "mass = 104 (six)", "  = 40 kg", "path: ellipse", "closest: 0.2 AU", "Taumoeba: ready", "CHECKED by Isla"];
  var eqs = EQ.map(function (txt, k) {
    var g = new T.Group(); g.position.set(-1.2 + Math.floor(k / 6) * 3.1, 3.95 - (k % 6) * 0.52, -14.78); G.board.add(g);
    var red = textPlane(txt, 3.0, 0.46, { size: 44, weight: 800, color: "#c83a3a", tw: 512, th: 80 }), grn = textPlane(txt + "  ✓", 3.0, 0.46, { size: 44, weight: 800, color: "#1a8a4a", tw: 512, th: 80 });
    grn.position.z = 0.01; g.add(red); g.add(grn); g.userData.red = red; g.userData.grn = grn; return g;
  });
  var stBD = K.reveal(W, {
    items: eqs, at: [-1.6, -10.6], face: [0.6, 2.8, -14.8], cam: [1.0, 3.5, -6.4, 1.0, 3.0, -14.6], lift: 0, color: "#7ae0a0", sfx: "scribble",
    on: function (it, k) { it.userData.grn.visible = k > 0.3; it.userData.red.visible = k <= 0.3; it.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.1); },
    off: function (it) { it.userData.grn.visible = false; it.userData.red.visible = true; },
  });

  // ======================================================================== LUNCH A. the lunch tray
  function dish(parts) { var g = new T.Group(); parts.forEach(function (p) { var m = mesh(p[0], std(p[1], p[3] || { r: 0.5 }), p[2][0], p[2][1], p[2][2]); g.add(m); }); return g; }
  var CY = function (a, b, h) { return new T.CylinderGeometry(a, b, h, 16); }, SP = function (rr) { return new T.SphereGeometry(rr, 14, 10); };
  var plate = function (c) { return [CY(0.22, 0.18, 0.03), c || "#ffffff", [0, 0.015, 0]]; };
  var LUNCH = [
    dish([plate(), [CY(0.18, 0.18, 0.08), "#f0dca0", [0, 0.07, 0]]]),   // tortillas
    dish([plate(), [C.capsule(0.06, 0.24, 8), "#d89a4a", [0, 0.08, 0]]]),   // haddock
    dish([plate(), [CY(0.04, 0.04, 0.32), "#a8502a", [0, 0.06, 0]]]),   // bratwurst
    dish([[B3(0.03, 0.01, 0.28), "#d8dce4", [-0.06, 0.01, 0], { m: 0.9, r: 0.2 }], [B3(0.03, 0.01, 0.28), "#d8dce4", [0.06, 0.01, 0], { m: 0.9, r: 0.2 }]]),   // cutlery
    dish([[CY(0.14, 0.1, 0.1), "#f4f0e8", [0, 0.05, 0]], [CY(0.12, 0.12, 0.02), "#8a3a2a", [0, 0.1, 0]]]),   // beans
    dish([plate(), [CY(0.16, 0.16, 0.06), "#f0c860", [0, 0.05, 0]]]),   // quiche
    dish([[CY(0.16, 0.12, 0.08), "#f4f0e8", [0, 0.04, 0]], [SP(0.12), "#4a9a3a", [0, 0.1, 0]]]),   // arugula
    dish([plate(), [B3(0.24, 0.02, 0.14), "#e88a8a", [0, 0.04, 0]]]),   // prosciutto
    dish([[CY(0.07, 0.07, 0.16), "#fffaf0", [0, 0.08, 0]], [CY(0.075, 0.075, 0.04), "#3a6ac8", [0, 0.18, 0]]]),   // mayonnaise
    dish([plate(), [B3(0.22, 0.06, 0.07), "#d8a050", [0, 0.05, 0]], [B3(0.22, 0.02, 0.07), "#5a2a1a", [0, 0.09, 0]]]),   // éclair
    dish([[CY(0.05, 0.05, 0.2), "#ff9a3a", [0, 0.1, 0], { op: 0.7 }]]),   // juice
    dish([plate("#ffe0e0"), [SP(0.08), "#ff5a5a", [0, 0.07, 0]]]),   // an apple
  ];
  var tray = mesh(B3(1.4, 0.04, 0.9), std("#c8a070"), 12, 0.84, 20.6); G.lunch.add(tray);
  LUNCH.forEach(function (d, k) { d.position.set(11.35 + (k % 4) * 0.43, 0.86, 20.3 + Math.floor(k / 4) * 0.3); G.lunch.add(d); });
  var stLA = K.reveal(W, { items: LUNCH, at: [12, 23.2], face: [12, 0.9, 20.6], cam: [13.2, 3.2, 27.4, 12, 0.9, 20.4], lift: 0.3, color: "#ffe14a", sfx: "pop" });
  // ======================================================================== LUNCH B. Grace's dictionary: hologram animals
  var ANIMALS = [["🐈", "CALICO"], ["🐦", "QUAIL"], ["🦃", "PHEASANT"], ["🦎", "SALAMANDER"], ["🐒", "CHIMPANZEE"], ["🐟", "MARLIN"], ["🌿", "KELP"], ["🦅", "VULTURE"], ["🐕", "DACHSHUND"], ["🐊", "ALBINO ALLIGATOR"], ["🐩", "SCHNAUZER"], ["🐢", "TORTOISE"]];
  var PJX = 20, PJZ = 15.6;
  var proj = new T.Group(); proj.position.set(PJX, 0, PJZ); G.lunch.add(proj); K.round(W, PJX, PJZ, 1.1);
  proj.add(mesh(CY(0.9, 1.0, 0.4), std("#3a4252", { m: 0.6, r: 0.3 }), 0, 0.2, 0)); proj.add(mesh(CY(0.6, 0.6, 0.04), std("#9ad8ff", { e: "#4ab8ff", ei: 1.4 }), 0, 0.42, 0));
  var beam = new T.Mesh(new T.CylinderGeometry(2.6, 0.6, 2.8, 32, 1, true), new T.MeshBasicMaterial({ color: "#4ab8ff", transparent: true, opacity: 0.08, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); beam.position.y = 1.85; proj.add(beam);
  var holos = ANIMALS.map(function (a, k) {
    var tex = K.paint(256, 300, function (g, w, h) { g.font = "150px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(a[0], w / 2, 120); g.fillStyle = "#cfefff"; g.font = "700 30px Fredoka"; g.fillText(a[1], w / 2, 262); });
    var s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.92 })); s.scale.set(1.1, 1.3, 1);
    var ang = k / 12 * Math.PI * 2; s.position.set(Math.cos(ang) * 2.2, 2.4 + (k % 2) * 0.5, Math.sin(ang) * 2.2); proj.add(s); return s;
  });
  var stLB = K.reveal(W, { items: holos, at: [PJX, 20.2], face: [PJX, 2.2, PJZ], cam: [PJX, 3.6, 26.6, PJX, 2.4, PJZ], lift: 0, color: "#9ad8ff", sfx: "flash" });
  W.ticks.push(function (t) { if (G.lunch.visible) { holos.forEach(function (s, k) { var ang = k / 12 * Math.PI * 2 + t * 0.25; s.position.x = Math.cos(ang) * 2.2; s.position.z = Math.sin(ang) * 2.2; }); beam.material.opacity = 0.07 + Math.sin(t * 3) * 0.02; } });
  // ======================================================================== LUNCH C. two lullabies: notes arch between Isla and Rocky's tank
  var NOTEG = ["♪", "♫", "♩", "♬"];
  var notes = [];
  for (i = 0; i < 12; i++) {
    var nt = K.paint(128, 128, (function (k) { return function (g, w, h) { g.font = "100px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = k < 6 ? "#ffd36b" : "#9ad8ff"; g.shadowColor = g.fillStyle; g.shadowBlur = 18; g.fillText(NOTEG[k % 4], w / 2, h / 2); }; })(i));
    var ns = new T.Sprite(new T.SpriteMaterial({ map: nt, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); ns.scale.set(0.8, 0.8, 1);
    var tt = (i + 0.5) / 12, ax = TX + Math.sin(tt * 9) * 0.9; ns.position.set(ax, 1.6 + Math.sin(tt * Math.PI) * 2.6, C.lerp(-1.4, TZ + 2.8, i < 6 ? tt * 2 * 0.5 + 0.0 : 1 - (tt - 0.5) * 2 * 0.5));
    ns.position.z = C.lerp(-1.8, TZ + 3, tt); G.lunch.add(ns); notes.push(ns);
  }
  var stLC = K.reveal(W, { items: notes, at: [TX, -1.2], face: [TX, 2.4, TZ], cam: [TX + 4.6, 3.4, 1.4, TX, 2.6, -3.8], lift: 0, color: "#ffe68a", sfx: "bell" });
  W.ticks.push(function (t) { if (G.lunch.visible) notes.forEach(function (n, k) { n.position.y += Math.sin(t * 2 + k) * 0.003; }); });

  // ======================================================================== ADMIRAL: the Admiral, his battalion of aides, papers everywhere
  var voss = CAST.buildVoss(); voss.position.set(4.6, 0, -2.6); voss.rotation.y = -0.5; G.admiral.add(voss);
  var aides = [];
  for (i = 0; i < 4; i++) { var ad = TEAM.buildPerson({ hair: ["messy", "long", "bun", "messy"][i], hairColor: ["#2a1a14", "#1a1210", "#6a4a2a", "#c8a46a"][i], top: "#26304a", bottom: "#26304a", skin: ["#f0d0b0", "#a8704a", "#e0b08a", "#c8946a"][i], eyes: "#2a1a10", scale: 1.15 }); ad.userData.ph = i * 1.6; G.admiral.add(ad); aides.push(ad); }
  var PAPERS = [];
  var paperTex = K.paint(128, 160, function (g, w, h) { g.fillStyle = "#fbfbf8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a9aba"; for (var l = 0; l < 9; l++) g.fillRect(14, 20 + l * 14, 60 + (l * 37) % 40, 4); g.strokeStyle = "#2a6ad8"; g.lineWidth = 3; g.beginPath(); g.ellipse(80, 120, 26, 14, 0.2, 0, 6.28); g.stroke(); });
  for (i = 0; i < 12; i++) {
    var pg = new T.Group(); pg.userData.home = V(-7 + (i % 6) * 3.4 + r() * 0.8, 1.4 + r() * 2.2, -6.5 + Math.floor(i / 6) * 4.4 + r()); pg.position.copy(pg.userData.home); G.admiral.add(pg);
    var sheet = new T.Mesh(new T.PlaneGeometry(0.5, 0.64), new T.MeshStandardMaterial({ map: paperTex, side: T.DoubleSide, roughness: 0.8 })); pg.add(sheet); pg.userData.sheet = sheet; pg.userData.ph = r() * 6;
    PAPERS.push(pg);
  }
  var stack = mesh(B3(0.6, 0.02, 0.75), std("#fbfbf8"), -1, 0.9, 0.4); G.admiral.add(stack);
  var stackTable = mesh(B3(1.4, 0.06, 1.0), std("#5a6474"), -1, 0.82, 0.4); G.admiral.add(stackTable);
  var wk = K.whack(W, PAPERS, { label: "Tap the GLOWING page!", again: "Not that one! Catch the glowing page!", r: 0.7, color: "#ffe68a", gs: 1.8 });
  var caught = 0;
  var stAA = K.stage(W, {
    at: [2, 4.6], face: [2, 2, -4], cam: [2, 7.2, 13.4, 2, 1.8, -3.6],
    choose: wk.choose,
    target: function () { return wk.current ? wk.current.it.position.clone() : V(2, 2, -4); },
    hit: function (i2) {
      var q = wk.current, from = q.it.position.clone(), to = V(-1, 0.95 + caught * 0.03, 0.4); caught++; AUDIO.sfx("whoosh");
      return tw(0.7, function (k) { q.it.position.lerpVectors(from, to, C.easeOut(k)); q.it.position.y += Math.sin(k * Math.PI) * 1.2; q.it.rotation.set(-Math.PI / 2 * k, 0, 0); }).then(function () { q.it.visible = false; stack.scale.y = 1 + caught * 2; stack.position.y = 0.9 + caught * 0.02; });
    },
    reset: function () { wk.reset(); caught = 0; stack.scale.y = 1; stack.position.y = 0.9; PAPERS.forEach(function (p) { p.visible = true; p.position.copy(p.userData.home); p.rotation.set(0, 0, 0); }); },
    done: function () { wk.finish(); PAPERS.forEach(function (p) { p.visible = false; }); stack.scale.y = 25; stack.position.y = 1.15; },
  });
  W.ticks.push(function (t, dt) {
    if (!G.admiral.visible) return;
    CAST.animate(voss, dt);
    aides.forEach(function (a, k) { var ang = t * 0.35 + a.userData.ph; a.position.set(3 + Math.cos(ang) * (6 + k), 0, -3.5 + Math.sin(ang) * 2.6); a.rotation.y = ang + Math.PI; a.userData.mode = "walk"; CAST.animate(a, dt); });
    PAPERS.forEach(function (p) { if (!p.visible || p.userData.home.distanceTo(p.position) > 0.6) return; p.position.y = p.userData.home.y + Math.sin(t * 1.6 + p.userData.ph) * 0.25; p.rotation.set(Math.sin(t * 2 + p.userData.ph) * 0.5, t * 0.8 + p.userData.ph, Math.cos(t * 1.4 + p.userData.ph) * 0.4); });
  });
  // ======================================================================== ADMIRAL B. every precedent starts somewhere: Isla builds her case, block by block
  var CASE = ["CHECK", "THE", "MATH", "ANY", "ONE", "CAN", "BE", "RIGHT", "SCIENCE", "IS", "FOR", "ALL"];
  var BCOL = ["#ff7a8a", "#ffb04a", "#ffe14a", "#7ae0a0", "#4ad8c8", "#7ab8ff", "#a87aff", "#ff7ad8"];
  var blocks = CASE.map(function (w2, k) {
    var lvl = k < 5 ? 0 : k < 9 ? 1 : k < 11 ? 2 : 3, idx = k < 5 ? k : k < 9 ? k - 5 : k < 11 ? k - 9 : 0, n = [5, 4, 2, 1][lvl];
    var g = new T.Group(); g.position.set(-3 + (idx - (n - 1) / 2) * 0.86, 0.42 + lvl * 0.82, -5); G.admiral.add(g); g.userData.y0 = g.position.y;
    g.add(mesh(B3(0.8, 0.8, 0.8), std(BCOL[k % 8], { r: 0.45 }), 0, 0, 0));
    var lb = textPlane(w2, 0.76, 0.3, { size: 60, color: "#2a2030", tw: 256, th: 100 }); lb.position.z = 0.41; g.add(lb);
    return g;
  });
  K.box(W, -3, -5, 4.4, 1);
  var stAB = K.reveal(W, {
    items: blocks, at: [-3, -0.8], face: [-3, 1.2, -5], cam: [-1.2, 3.6, 4.6, -3, 1.4, -5], lift: 0.5, color: "#ffe68a", sfx: "place",
    on: function (it, k) { it.visible = true; it.position.y = it.userData.y0 + (1 - C.easeOut(k)) * 4; it.rotation.y = (1 - k) * 1.5; },
  });
  // ======================================================================== ADMIRAL C. the compromise: Probe A and Probe B, part by part
  var probeA = CAST.buildProbe("#ff5a4a"), probeB = CAST.buildProbe("#4a8aff");
  probeA.position.set(18.4, 1.35, -6); probeB.position.set(21.6, 1.35, -6); probeA.scale.setScalar(1.25); probeB.scale.setScalar(1.25); G.admiral.add(probeA); G.admiral.add(probeB);
  var tagA = K.label("PROBE A: the Admiral's numbers", "#ffb0a0", 3.4), tagB = K.label("PROBE B: Isla's numbers", "#a8c8ff", 3.0); tagA.position.set(18.4, 2.6, -6); tagB.position.set(21.6, 2.6, -6); G.admiral.add(tagA); G.admiral.add(tagB);
  var pA = probeA.children.filter(function (o) { return o.isMesh; }), pB = probeB.children.filter(function (o) { return o.isMesh; });
  var probeParts = []; for (i = 0; i < Math.max(pA.length, pB.length); i++) { if (pA[i]) probeParts.push(pA[i]); if (pB[i]) probeParts.push(pB[i]); }
  var stAC = K.reveal(W, { items: probeParts, at: [20, -2.4], face: [20, 1.3, -6], cam: [21.2, 3.0, 1.8, 20, 1.3, -6], lift: 0, color: "#ffe68a", sfx: "place" });

  // ---- the sets
  function show(k) { Object.keys(G).forEach(function (n) { G[n].visible = n === k; }); }
  W.sets = {
    selection: { stages: [stSA, stSB, stSC], spawn: { x: -20, z: 8, face: Math.PI }, letterSpots: [[-26, -10], [-15, 6], [-4, 0], [6, 10], [-22, 12], [17, 4]], hatSpot: [-26.5, -1], enter: function () { show("selection"); }, look: { bloom: 0.45, vig: 0.34 } },
    meet: { stages: [stMA, stMB, stMC], spawn: { x: 6, z: 6, face: Math.PI }, letterSpots: [[2, -12], [17, -10], [-6, -6], [20, 8], [-16, 8]], hatSpot: [16.5, -12.5], enter: function () { show("meet"); }, look: { bloom: 0.5, vig: 0.34 } },
    board: { stages: [stBA, stBB, stBC, stBD], spawn: { x: 4, z: 6, face: Math.PI }, letterSpots: [[-9, -10], [15, -2], [-14, 4], [6, 14], [23, -12]], hatSpot: [-9.6, -13], enter: function () { show("board"); }, look: { bloom: 0.45, vig: 0.34 } },
    lunch: { stages: [stLA, stLB, stLC], spawn: { x: 12, z: 9, face: Math.PI }, letterSpots: [[4, 24.5], [24, 13], [-8, 10], [18, 6], [2, 13]], hatSpot: [25, 24.5], enter: function () { show("lunch"); }, look: { bloom: 0.5, vig: 0.3, warm: 0.04 } },
    admiral: { stages: [stAA, stAB, stAC], spawn: { x: 2, z: 9, face: Math.PI }, letterSpots: [[-10, -2], [25, -10], [-18, 6], [8, 12], [26, 4]], hatSpot: [24, 0], enter: function () { show("admiral"); }, look: { bloom: 0.4, vig: 0.38 } },
  };
  W.stages = W.sets.selection.stages; W.spawn = W.sets.selection.spawn; show("selection");
  W.objs = { rocky: rocky, xen: xen, TX: TX, TZ: TZ, voss: voss, aides: aides, G: G, show: show, probeA: probeA, probeB: probeB, model: model, photos: photos, panels: panels };
  return W;
});
