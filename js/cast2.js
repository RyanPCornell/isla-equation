// ============================================================================
//  ISLA AND THE GREAT JUMBLE — NEW CHARACTERS
//  The Jumblies (giggly letter-sprites), the Jumble King (who becomes Ziggy),
//  My Melody, Kuromi's minions, Flat the blue mouse, and the friends from the
//  first game (Grace, Seven and Pepper, Rocky, Pikachu, the Clan cats) joining
//  the roster. Plus the new reward hats.
// ============================================================================
(function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere, capsule = C.capsule;
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function basic(c) { return new T.MeshBasicMaterial({ color: c }); }
  var LTEX = {};
  function letterFace(ch, col) {
    var k = ch + col; if (LTEX[k]) return LTEX[k];
    return (LTEX[k] = C.canvasTex(128, 128, function (g, w, h) { g.font = "900 96px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 10; g.strokeStyle = "#ffffff"; g.strokeText(ch, w / 2, h / 2 + 6); g.fillStyle = col; g.fillText(ch, w / 2, h / 2 + 6); }));
  }

  // ======================================================================== a JUMBLY
  // A bouncy little ball with a letter on its tummy, googly eyes and stubby legs.
  var JCOL = ["#ff6a8a", "#ffb03a", "#ffe04a", "#6ad86a", "#4ab8ff", "#a87aff", "#ff7ad8"];
  function buildJumbly(ch, col) {
    var root = new T.Group(), P = {};
    col = col || JCOL[Math.floor(Math.random() * JCOL.length)]; ch = ch || "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];
    var body = new T.Group(); body.position.y = 0.42; root.add(body); P.body = body;
    var ball = mesh(sphere(0.34, 22, 16), std(col, { r: 0.4, e: col, ei: 0.12 })); body.add(ball); P.ball = ball;
    var face = new T.Mesh(new T.CircleGeometry(0.2, 20), new T.MeshBasicMaterial({ map: letterFace(ch, "#2a1a3a"), transparent: true })); face.position.set(0, -0.06, 0.335); body.add(face); P.face = face;
    P.eyes = [];
    [-1, 1].forEach(function (s) {
      body.add(mesh(sphere(0.09, 12, 10), std("#ffffff", { r: 0.2 }), 0.12 * s, 0.17, 0.27));
      var pu = mesh(sphere(0.045, 10, 8), basic("#141414"), 0.12 * s, 0.17, 0.35); body.add(pu); P.eyes.push(pu);
      var ft = mesh(sphere(0.08, 10, 8), std(col), 0.13 * s, -0.34, 0.04); ft.scale.set(1, 0.6, 1.4); body.add(ft);
      var arm = mesh(capsule(0.035, 0.12, 6), std(col), 0.33 * s, 0.0, 0); arm.rotation.z = 0.9 * s; body.add(arm);
    });
    var tuft = mesh(new T.ConeGeometry(0.06, 0.18, 8), std(col), 0.05, 0.38, 0); tuft.rotation.z = -0.4; body.add(tuft);
    P.glow = C.glowSprite("#ffffff", 1.5, 0); P.glow.position.y = 0.42; root.add(P.glow);
    root.traverse(function (x) { if (x.isMesh && x !== face) x.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 6, kind: "jumbly", mode: "idle", ch: ch };
    return root;
  }

  // ======================================================================== the JUMBLE KING (and Ziggy)
  // Small and gray, with big eyes, a cape of scribbles, and a crooked crown of
  // letter-blocks. When he gets his name, he turns gold.
  function buildKing() {
    var root = new T.Group(), P = {};
    var grayM = std("#9a9aa8", { r: 0.5 }), capeM = std("#5a4a7a", { r: 0.9, side: T.DoubleSide });
    var body = new T.Group(); root.add(body); P.body = body; P.mats = [grayM];
    var tum = mesh(sphere(0.3, 24, 18), grayM, 0, 0.42, 0); tum.scale.set(1, 1.05, 0.9); body.add(tum);
    [-1, 1].forEach(function (s) { var f = mesh(sphere(0.1, 12, 10), grayM, 0.13 * s, 0.08, 0.05); f.scale.set(1, 0.6, 1.4); body.add(f); var a = mesh(capsule(0.05, 0.16, 8), grayM, 0.3 * s, 0.45, 0); a.rotation.z = 0.7 * s; body.add(a); });
    var cape = mesh(new T.ConeGeometry(0.42, 0.75, 20, 1, true), capeM, 0, 0.45, -0.06); body.add(cape); P.cape = cape;
    var head = new T.Group(); head.position.y = 0.95; body.add(head); P.head = head;
    head.add(mesh(sphere(0.3, 28, 20), grayM));
    P.eyes = [];
    [-1, 1].forEach(function (s) {
      head.add(mesh(sphere(0.1, 14, 12), std("#ffffff", { r: 0.2 }), 0.11 * s, 0.03, 0.22));
      var pu = mesh(sphere(0.055, 12, 10), basic("#1a1a2a"), 0.11 * s, 0.02, 0.31); head.add(pu); P.eyes.push(pu);
      head.add(mesh(sphere(0.018, 6, 4), basic("#ffffff"), 0.1 * s, 0.05, 0.36));
    });
    var mouth = mesh(new T.TorusGeometry(0.05, 0.012, 6, 16, Math.PI), basic("#2a1a2a"), 0, -0.12, 0.27); P.mouth = mouth; head.add(mouth);
    // the crooked crown of letter-blocks
    var crown = new T.Group(); crown.position.set(0.03, 0.27, 0); crown.rotation.z = -0.2; head.add(crown); P.crown = crown;
    var CL = "QXZJKW", CC = ["#c84a4a", "#4a8ac8", "#c8a83a", "#5aa85a", "#a85ac8", "#c87a3a"];
    for (var i = 0; i < 6; i++) {
      var a = i / 6 * Math.PI * 2, blk = new T.Group(); blk.position.set(Math.cos(a) * 0.2, 0.06 + (i % 2) * 0.05, Math.sin(a) * 0.2); blk.rotation.set(0.2 * (i % 3 - 1), -a, 0.15 * (i % 2 ? 1 : -1));
      var cube = mesh(new T.BoxGeometry(0.13, 0.13, 0.13), std(CC[i], { r: 0.5 })); blk.add(cube); P.mats.push(cube.material);
      var lt = new T.Mesh(new T.PlaneGeometry(0.11, 0.11), new T.MeshBasicMaterial({ map: letterFace(CL[i], "#ffffff"), transparent: true })); lt.position.z = 0.067; blk.add(lt);
      crown.add(blk);
    }
    P.halo = C.glowSprite("#ffe68a", 2.6, 0); P.halo.position.y = 0.8; root.add(P.halo);
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.userData = { parts: P, t: 0, kind: "king", mode: "idle", gold: 0 };
    return root;
  }
  // he becomes Ziggy: gold, with a straight crown that spells his name
  function kingGold(k, v) {
    var P = k.userData.parts; k.userData.gold = v;
    var g = new T.Color("#9a9aa8").lerp(new T.Color("#ffd04a"), v);
    P.mats[0].color.copy(g); P.mats[0].emissive = P.mats[0].emissive || new T.Color(); P.mats[0].emissive.set("#ff9a20").multiplyScalar(v * 0.25);
    P.cape.material.color.set("#5a4a7a").lerp(new T.Color("#e84a8a"), v);
    P.crown.rotation.z = -0.2 * (1 - v); P.halo.material.opacity = v * 0.6;
    P.mouth.rotation.z = v > 0.5 ? Math.PI : 0; P.mouth.position.y = v > 0.5 ? -0.08 : -0.12;
  }

  // ======================================================================== MY MELODY
  // A white rabbit in a pink hood with a flower on one ear.
  function buildMelody() {
    var k = CAST.buildKuromi(), P = k.userData.parts;
    k.traverse(function (x) { if (x.isMesh && x.material.color && x.material.color.getHexString() === "1c1a22") { x.material = x.material.clone(); x.material.color.set("#ff9ac8"); } });
    // remove the devil tail and the skull; add a flower
    P.tail.visible = false;
    P.head.children.forEach(function (c) { if (c.material && c.material.map && c.geometry.type === "PlaneGeometry") c.visible = false; });
    var fl = new T.Group(); fl.position.set(-0.2, 0.32, 0.08); P.head.add(fl);
    for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2; fl.add(mesh(sphere(0.045, 8, 6), std("#ffffff"), Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0.02)); }
    fl.add(mesh(sphere(0.035, 8, 6), std("#ffd84a"), 0, 0, 0.05));
    k.userData.kind = "kuromi";
    return k;
  }
  // Kuromi's minions: little round black-hooded helpers with brooms
  function buildMinion() {
    var g = new T.Group(), P = {}, blk = std("#2a2a32", { r: 0.6 }), wht = std("#f4f0ec");
    var b = mesh(sphere(0.28, 18, 14), blk, 0, 0.32, 0); g.add(b); P.body = b;
    g.add(mesh(sphere(0.18, 14, 10), wht, 0, 0.36, 0.16));
    [-1, 1].forEach(function (s) { g.add(mesh(sphere(0.035, 8, 6), basic("#141414"), 0.06 * s, 0.4, 0.31)); });
    var skull = CAST.decal(64, 64, 0.12, function (q, w, h) { q.fillStyle = "#ff4fa3"; q.beginPath(); q.arc(w / 2, h * 0.45, w * 0.32, 0, 7); q.fill(); }); skull.position.set(0, 0.55, 0.22); g.add(skull);
    var broom = mesh(new T.CylinderGeometry(0.02, 0.02, 0.7, 6), std("#8a6a3a"), 0.28, 0.35, 0.05); broom.rotation.z = 0.3; g.add(broom);
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    g.userData = { parts: P, t: Math.random() * 5, kind: "bouncer", mode: "idle" };
    return g;
  }
  // Flat, the blue mouse
  function buildFlat() {
    var g = new T.Group(), P = {}, blue = std("#4a8ae8", { r: 0.5 });
    var b = mesh(sphere(0.26, 18, 14), blue, 0, 0.3, 0); b.scale.set(1, 0.95, 1.1); g.add(b); P.body = b;
    var hd = mesh(sphere(0.2, 18, 14), blue, 0, 0.62, 0.05); g.add(hd);
    [-1, 1].forEach(function (s) { g.add(mesh(new T.CircleGeometry(0.13, 16), std("#4a8ae8", { side: T.DoubleSide }), 0.17 * s, 0.82, 0)); g.add(mesh(sphere(0.03, 8, 6), basic("#141414"), 0.07 * s, 0.66, 0.22)); });
    g.add(mesh(sphere(0.03, 8, 6), std("#ff7a9a"), 0, 0.6, 0.25));
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    g.userData = { parts: P, t: Math.random() * 5, kind: "bouncer", mode: "idle" };
    return g;
  }

  // ======================================================================== more hats (rewards for side quests)
  var buildHat0 = CAST.buildHat;
  CAST.buildHat = function (id) {
    var g = new T.Group();
    function M(geo, col, x, y, z, o) { var m = mesh(geo, std(col, o || { r: 0.7 }), x, y, z); g.add(m); return m; }
    if (id === "flowercrown") { for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; M(sphere(0.07, 8, 6), ["#ff7ab8", "#ffd84a", "#ffffff", "#a87aff"][i % 4], Math.cos(a) * 0.36, 0.26, Math.sin(a) * 0.36 - 0.02); } }
    else if (id === "chef" || id === "baker") { M(new T.CylinderGeometry(0.3, 0.3, 0.18, 20), "#ffffff", 0, 0.34, 0); for (var k = 0; k < 6; k++) { var b = k / 6 * Math.PI * 2; M(sphere(0.17, 12, 10), "#ffffff", Math.cos(b) * 0.15, 0.55, Math.sin(b) * 0.15); } M(sphere(0.18, 12, 10), "#ffffff", 0, 0.62, 0); if (id === "baker") M(new T.BoxGeometry(0.2, 0.06, 0.02), "#c8803a", 0, 0.35, 0.3); }
    else if (id === "wizard") { M(new T.CylinderGeometry(0.6, 0.6, 0.03, 24), "#2a2a6a", 0, 0.3, 0); var cn = M(new T.ConeGeometry(0.32, 0.9, 20), "#2a2a6a", 0, 0.75, 0); cn.rotation.z = 0.15; for (var s2 = 0; s2 < 5; s2++) M(sphere(0.035, 6, 4), "#ffe68a", Math.sin(s2) * 0.2, 0.5 + s2 * 0.1, 0.22, { e: "#ffd84a", ei: 0.8 }); }
    else if (id === "leafcrown") { for (var l = 0; l < 12; l++) { var c = l / 12 * Math.PI * 2, lf = M(sphere(0.08, 8, 6), l % 2 ? "#4a9a3a" : "#7ac04a", Math.cos(c) * 0.36, 0.24, Math.sin(c) * 0.36); lf.scale.set(0.5, 1, 1.6); lf.rotation.y = -c; } }
    else if (id === "antenna") { M(new T.TorusGeometry(0.36, 0.03, 6, 24), "#c8c8d0", 0, 0.3, 0, { m: 0.8, r: 0.3 }).rotation.x = Math.PI / 2; [-1, 1].forEach(function (s) { M(new T.CylinderGeometry(0.015, 0.015, 0.4, 6), "#c8c8d0", 0.2 * s, 0.5, 0); M(sphere(0.06, 10, 8), "#ff5a5a", 0.2 * s, 0.72, 0, { e: "#ff3a3a", ei: 0.8 }); }); }
    else if (id === "pirate") { var hb = M(new T.CylinderGeometry(0.45, 0.45, 0.25, 3), "#1a1a1e", 0, 0.38, 0); hb.rotation.y = Math.PI / 6; hb.scale.set(1.3, 1, 0.8); var sk = CAST.decal(64, 64, 0.14, function (q, w, h) { q.fillStyle = "#ffffff"; q.beginPath(); q.arc(w / 2, h * 0.45, w * 0.3, 0, 7); q.fill(); }); sk.position.set(0, 0.4, 0.3); g.add(sk); }
    else if (id === "melodyhood") { var hd2 = M(new T.SphereGeometry(0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), "#ff9ac8", 0, 0.04, -0.03); hd2.rotation.x = -0.3; [-1, 1].forEach(function (s) { var e = M(capsule(0.08, 0.35, 10), "#ff9ac8", 0.2 * s, 0.5, -0.05); e.rotation.z = -0.15 * s; }); }
    else if (id === "goldcrown") { M(new T.CylinderGeometry(0.3, 0.32, 0.2, 16, 1, true), "#e8c040", 0, 0.38, 0, { m: 0.9, r: 0.25, side: T.DoubleSide }); for (var p = 0; p < 6; p++) { var d = p / 6 * Math.PI * 2; M(new T.ConeGeometry(0.06, 0.18, 6), "#e8c040", Math.cos(d) * 0.3, 0.55, Math.sin(d) * 0.3, { m: 0.9, r: 0.25 }); M(sphere(0.035, 6, 4), ["#ff3a5a", "#3a8aff", "#3ac85a"][p % 3], Math.cos(d) * 0.31, 0.42, Math.sin(d) * 0.31, { r: 0.1 }); } }
    else return buildHat0(id);
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return g;
  };
  [{ id: "flowercrown", name: "Flower Crown", from: "Mrs. Ortega's garden" }, { id: "chef", name: "Chef's Hat", from: "the school lost and found" },
   { id: "wizard", name: "Wizard's Hat", from: "Professor Dumbledore" }, { id: "baker", name: "Baker's Hat", from: "Mr. Crumb's bakery" },
   { id: "leafcrown", name: "Leaf Crown", from: "the ThunderClan kits (and NOT Jayfeather)" }, { id: "antenna", name: "Robot Antennae", from: "Little Pip's robot" },
   { id: "pirate", name: "Pirate Hat", from: "James of Team Rocket" }, { id: "melodyhood", name: "My Melody's Hood", from: "My Melody" },
   { id: "goldcrown", name: "Golden Crown", from: "Bilbo (by way of a dragon's hoard)" }].forEach(function (h) { h.quest = true; CAST.HATS.push(h); });
  // the hidden souvenirs: one per chapter
  var HIDDEN = { cowboy: "home", goggles: "school", pilgrim: "hogwarts", egypt: "ravenskill", lion: "forest", space: "starlab", pizza: "sea", laurel: "mariland", bee: "park" };
  CAST.HATS.forEach(function (h) { if (HIDDEN[h.id]) { h.world = HIDDEN[h.id]; h.stars = 0; } else if (!h.quest && h.id !== "jester") { h.world = null; } });
  CAST.HATS.forEach(function (h) { if (h.id === "space") { h.from = "the Star Laboratory"; } if (h.id === "jester") { h.stars = 50; h.from = "House Kuromi (earn 50 stars)"; } });

  // ======================================================================== animation for the new kinds
  var anim0 = CAST.animate;
  CAST.animate = function (o, dt) {
    var U = o.userData, P = U.parts; if (!P) return;
    var k = U.kind;
    if (k === "pikachu" || k === "rocky" || k === "lapras") { TEAM.animate(o, dt); return; }
    if (k === "jumbly") {
      U.t += dt; var t = U.t, hop = Math.abs(Math.sin(t * (U.mode === "walk" ? 9 : 5)));
      P.body.position.y = 0.42 + hop * (U.mode === "caught" ? 0 : U.mode === "walk" ? 0.35 : 0.12);
      P.body.scale.set(1 + (1 - hop) * 0.1, 1 - (1 - hop) * 0.12, 1);
      P.eyes.forEach(function (e, i) { e.position.x = (i ? 1 : -1) * 0.12 + Math.sin(t * 11 + i) * 0.025; });
      P.glow.material.opacity = U.lit ? 0.7 + Math.sin(t * 8) * 0.25 : 0;
      return;
    }
    if (k === "king") {
      U.t += dt; var tk = U.t;
      P.body.position.y = Math.abs(Math.sin(tk * (U.mode === "walk" ? 8 : 2))) * (U.mode === "walk" ? 0.12 : 0.03);
      P.head.rotation.z = U.mode === "sad" ? 0.2 : Math.sin(tk * 1.4) * 0.08;
      P.head.rotation.x = U.mode === "sad" ? 0.35 : 0;
      P.cape.rotation.y = Math.sin(tk * 2) * 0.2;
      P.crown.children.forEach(function (b, i) { b.position.y = 0.06 + (i % 2) * 0.05 + (U.gold > 0.5 ? 0 : Math.sin(tk * 3 + i) * 0.015); });
      return;
    }
    if (k === "bouncer") { U.t += dt; P.body.position.y = 0.32 + Math.abs(Math.sin(U.t * (U.mode === "walk" ? 9 : 3))) * (U.mode === "walk" ? 0.12 : 0.03); return; }
    anim0(o, dt);
  };

  // ======================================================================== the bigger roster (friends from the first game join)
  var build0 = CAST.build;
  CAST.build = function () {
    var M = build0();
    M.grace = TEAM.buildPerson({ hair: "messy", hairColor: "#d8b070", glasses: "#1a1a22", bold: true, top: "#5a7a9a", labcoat: true, bottom: "#4a4a5a", shoes: "#5a3a22", eyes: "#4a7ab8", scale: 1.22 });
    M.seven = TEAM.buildPerson({ hair: "poofy", hairColor: "#2a1a14", skin: "#d8a47a", top: "#2f6a4a", bottom: "#3a2a4a", shoes: "#2a2a2a", eyes: "#5a3a1a", belt: "#6a3a1a" });
    var pep = TEAM.buildToad(); pep.position.set(0.24, 0.66, 0); pep.scale.setScalar(1.2); M.seven.userData.parts.torso.add(pep);
    M.rocky = TEAM.buildRocky(true);
    M.pikachu = TEAM.buildPikachu();
    CAST.bake(M.seven.userData.parts.hair);
    return M;
  };
  CAST.buildJumbly = buildJumbly; CAST.buildKing = buildKing; CAST.kingGold = kingGold;
  CAST.buildMelody = buildMelody; CAST.buildMinion = buildMinion; CAST.buildFlat = buildFlat; CAST.JCOL = JCOL;
})();
