// ============================================================================
//  ISLA AND THE GREAT JUMBLE — THE CAST
//  Everyone new in the Tangled Times: Kuromi and Baku, Miffy, George the
//  Terrible and Shoe-mi, Luna, Manya and Katie (and their grown-up selves),
//  Bilbo, the ThunderClan warriors, the Zero (blue now), and the foes:
//  the Tangler, its gray guards, and the Homework Gobbler.
//  Plus Kuromi's souvenir hats, which Isla can wear.
//  Every model faces +z with its feet at y = 0.
// ============================================================================
window.CAST = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere, capsule = C.capsule;
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function basic(c) { return new T.MeshBasicMaterial({ color: c }); }

  // ---------------------------------------------------------------- merging (fewer draw calls on iPad)
  // Merge every mesh under `group` that shares a material into one mesh.
  function bake(group) {
    if (!group) return;
    group.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(group.matrixWorld).invert(), byMat = new Map(), kill = [];
    group.traverse(function (o) {
      if (!o.isMesh || o === group) return;
      var m4 = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      if (g.attributes.uv) g.deleteAttribute("uv");
      g.applyMatrix4(m4);
      if (!byMat.has(o.material)) byMat.set(o.material, []);
      byMat.get(o.material).push(g); kill.push(o);
    });
    kill.forEach(function (o) { o.parent.remove(o); });
    byMat.forEach(function (list, mat) {
      var n = 0; list.forEach(function (g) { n += g.attributes.position.count; });
      var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), o = 0;
      list.forEach(function (g) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; g.dispose(); });
      var bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(pos, 3)); bg.setAttribute("normal", new T.BufferAttribute(nor, 3));
      var m = new T.Mesh(bg, mat); m.castShadow = true; group.add(m);
    });
  }

  // a flat picture painted on a canvas, stuck onto something (faces, skulls, moons)
  function decal(w, h, size, draw, lit) {
    var tex = C.canvasTex(w, h, draw);
    var mat = lit ? new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false })
                  : new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    var m = new T.Mesh(new T.PlaneGeometry(size * w / h, size), mat); m.castShadow = false; m.renderOrder = 2;
    return m;
  }
  function skullDraw(g, w, h) {   // Kuromi's bright pink skull
    g.fillStyle = "#ff4fa3"; g.strokeStyle = "#a01e5e"; g.lineWidth = 5;
    g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.34, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillRect(w * 0.3, h * 0.58, w * 0.4, h * 0.2);
    g.fillStyle = "#2a0a1a";
    g.beginPath(); g.ellipse(w * 0.37, h * 0.43, w * 0.08, h * 0.1, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(w * 0.63, h * 0.43, w * 0.08, h * 0.1, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(w * 0.5, h * 0.52); g.lineTo(w * 0.46, h * 0.6); g.lineTo(w * 0.54, h * 0.6); g.fill();
    g.fillRect(w * 0.42, h * 0.66, 4, h * 0.1); g.fillRect(w * 0.5 - 2, h * 0.66, 4, h * 0.1); g.fillRect(w * 0.58 - 4, h * 0.66, 4, h * 0.1);
  }

  // ======================================================================== KUROMI
  // White and round as a marshmallow, a black jester hood with two long floppy
  // ears and a pink skull on the front, and a little black devil's tail.
  function buildKuromi() {
    var root = new T.Group(), P = {};
    var white = std("#fbf8f6", { r: 0.55 }), black = std("#1c1a22", { r: 0.5 }), pink = std("#ff7ab8", { r: 0.5 });
    var body = new T.Group(); root.add(body); P.body = body;
    var tum = mesh(sphere(0.26, 28, 20), white, 0, 0.3, 0); tum.scale.set(1, 1.02, 0.92); body.add(tum);
    var collar = mesh(new T.TorusGeometry(0.17, 0.05, 10, 24), black, 0, 0.5, 0); collar.rotation.x = Math.PI / 2; body.add(collar);
    P.feet = [];
    [-1, 1].forEach(function (s) {
      var f = mesh(sphere(0.1, 14, 10), white, 0.12 * s, 0.06, 0.04); f.scale.set(0.9, 0.6, 1.25); body.add(f); P.feet.push(f);
    });
    P.arms = [];
    [-1, 1].forEach(function (s) {
      var sh = new T.Group(); sh.position.set(0.22 * s, 0.42, 0); body.add(sh);
      var a = mesh(capsule(0.055, 0.12, 10), white, 0, -0.08, 0); sh.add(a);
      sh.rotation.z = 0.5 * s; P.arms.push({ sh: sh, s: s });
    });
    P.marker = mesh(new T.CylinderGeometry(0.03, 0.03, 0.22, 10), black, 0, -0.18, 0.05); P.marker.rotation.x = 1.3; P.arms[1].sh.add(P.marker); P.marker.visible = false;
    // the head, with a cheeky face
    var head = new T.Group(); head.position.y = 0.8; body.add(head); P.head = head;
    var face = mesh(sphere(0.3, 32, 24), white); face.scale.set(1.08, 0.95, 0.95); head.add(face);
    [-1, 1].forEach(function (s) {
      var e = mesh(sphere(0.05, 14, 10), black, 0.1 * s, 0.0, 0.26); e.scale.set(0.8, 1.25, 0.45); e.rotation.z = 0.35 * s; head.add(e);
      head.add(mesh(sphere(0.014, 8, 6), basic("#ffffff"), 0.088 * s, 0.03, 0.285));
      var blush = mesh(new T.CircleGeometry(0.04, 16), std("#ff9ac4", { op: 0.55 }), 0.17 * s, -0.08, 0.255); blush.rotation.y = 0.55 * s; blush.castShadow = false; head.add(blush);
    });
    head.add(mesh(sphere(0.022, 10, 8), pink, 0, -0.05, 0.29));
    var smirk = mesh(new T.TorusGeometry(0.05, 0.01, 6, 16, Math.PI * 0.8), black, 0.01, -0.1, 0.275); smirk.rotation.z = Math.PI * 1.1; head.add(smirk);
    var fang = mesh(new T.ConeGeometry(0.012, 0.03, 6), white, 0.03, -0.125, 0.28); fang.rotation.x = Math.PI; head.add(fang);
    // the jester hood: a black cap over the back and top of the head, then the ears
    var hood = mesh(new T.SphereGeometry(0.335, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), black, 0, 0.0, -0.02); hood.rotation.x = -0.5; hood.scale.set(1.07, 1.02, 1.03); head.add(hood);
    var skull = decal(128, 128, 0.15, skullDraw); skull.position.set(0, 0.2, 0.25); skull.rotation.x = -0.55; head.add(skull);
    P.ears = [];
    [-1, 1].forEach(function (s) {
      var ear = new T.Group(); ear.position.set(0.17 * s, 0.24, -0.05); head.add(ear);
      var prev = ear;
      for (var k = 0; k < 6; k++) {
        var seg = new T.Group(); seg.position.y = k ? 0.1 : 0; prev.add(seg);
        var piece = mesh(capsule(0.075 - k * 0.008, 0.07, 10), black, 0, 0.05, 0); seg.add(piece);
        seg.rotation.z = (k ? -0.28 : -0.55) * s * -1; prev = seg;
      }
      var tip = mesh(new T.ConeGeometry(0.03, 0.08, 8), black, 0, 0.12, 0); prev.add(tip);
      P.ears.push({ g: ear, s: s });
    });
    // the devil's tail
    var tail = new T.Group(); tail.position.set(0, 0.22, -0.24); body.add(tail); P.tail = tail;
    var pts = []; for (var i = 0; i <= 10; i++) { var k2 = i / 10; pts.push(V(Math.sin(k2 * 3) * 0.08, k2 * 0.28, -k2 * 0.2)); }
    tail.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.018, 6), black));
    var arrow = mesh(new T.ConeGeometry(0.05, 0.1, 4), black, pts[10].x, pts[10].y + 0.04, pts[10].z); arrow.scale.z = 0.4; tail.add(arrow);
    root.traverse(function (x) { if (x.isMesh && x !== skull) x.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "kuromi", mode: "idle" };
    return root;
  }

  // ======================================================================== BAKU
  // Round and purple, with little bat wings, a long droopy nose like a tiny
  // elephant, and a crescent moon on his forehead. He eats bad dreams.
  function buildBaku() {
    var root = new T.Group(), P = {};
    var purple = std("#8a5ad0", { r: 0.5 }), pale = std("#c8a8f0", { r: 0.6 }), dark = std("#4a2a7a", { r: 0.6, side: T.DoubleSide });
    var body = new T.Group(); body.position.y = 1.15; root.add(body); P.body = body;
    var b = mesh(sphere(0.3, 28, 20), purple); b.scale.set(1, 0.92, 0.95); body.add(b);
    var belly = mesh(sphere(0.2, 20, 14), pale, 0, -0.07, 0.15); belly.scale.set(1, 0.9, 0.6); body.add(belly);
    [-1, 1].forEach(function (s) {
      body.add(mesh(sphere(0.03, 10, 8), basic("#1a1024"), 0.1 * s, 0.08, 0.27));
      body.add(mesh(sphere(0.009, 6, 4), basic("#ffffff"), 0.093 * s, 0.095, 0.293));
      var ft = mesh(sphere(0.06, 10, 8), purple, 0.12 * s, -0.27, 0.04); ft.scale.set(1, 0.6, 1.3); body.add(ft);
      var ear = mesh(sphere(0.07, 12, 10), purple, 0.24 * s, 0.18, -0.02); ear.scale.set(0.5, 1, 1); body.add(ear);
    });
    // the long droopy nose
    var nose = new T.Group(); nose.position.set(0, 0.02, 0.27); body.add(nose); P.nose = [];
    var prev = nose;
    for (var k = 0; k < 6; k++) {
      var seg = new T.Group(); seg.position.z = k ? 0.06 : 0; prev.add(seg);
      seg.add(mesh(sphere(0.06 - k * 0.005, 12, 10), purple));
      seg.rotation.x = 0.35; P.nose.push(seg); prev = seg;
    }
    // the crescent moon
    var moon = mesh(new T.TorusGeometry(0.06, 0.018, 8, 20, Math.PI * 1.2), std("#ffd84a", { e: "#ffb020", ei: 0.6 }), 0, 0.2, 0.25); moon.rotation.z = -0.9; body.add(moon);
    // bat wings
    function wingGeo() {
      var sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.25, 0.22, 0.42, 0.12);
      sh.quadraticCurveTo(0.36, 0.02, 0.32, -0.04); sh.quadraticCurveTo(0.24, 0.02, 0.2, -0.06); sh.quadraticCurveTo(0.12, 0.0, 0.08, -0.06); sh.lineTo(0, 0);
      return new T.ShapeGeometry(sh, 10);
    }
    P.wings = [];
    [-1, 1].forEach(function (s) {
      var wg = new T.Group(); wg.position.set(0.18 * s, 0.1, -0.18); body.add(wg);
      var w = mesh(wingGeo(), dark); w.scale.set(s, 1, 1); wg.add(w); P.wings.push({ g: wg, s: s });
    });
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "baku", mode: "idle" };
    return root;
  }

  // ======================================================================== MIFFY
  // A little white rabbit: two long straight ears, dot eyes, an X for a mouth,
  // and a plain orange dress with two buttons.
  function buildMiffy() {
    var root = new T.Group(), P = {};
    var white = std("#fdfcf8", { r: 0.6 }), orange = std("#f07a1a", { r: 0.7 }), ink = basic("#141414");
    var body = new T.Group(); root.add(body); P.body = body;
    var prof = [[0, 0.06], [0.24, 0.06], [0.22, 0.2], [0.15, 0.46], [0.1, 0.52], [0, 0.53]];
    var dress = mesh(new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }), 28), orange); body.add(dress);
    [0.3, 0.4].forEach(function (y) { body.add(mesh(sphere(0.02, 8, 6), white, 0, y, 0.18 - (y - 0.3) * 0.35)); });
    [-1, 1].forEach(function (s) {
      var f = mesh(sphere(0.07, 12, 10), white, 0.08 * s, 0.05, 0.03); f.scale.set(0.9, 0.55, 1.2); body.add(f);
      var a = mesh(capsule(0.045, 0.1, 8), white, 0.15 * s, 0.38, 0.0); a.rotation.z = 0.45 * s; body.add(a);
    });
    var head = new T.Group(); head.position.y = 0.76; body.add(head); P.head = head;
    var hd = mesh(sphere(0.26, 30, 22), white); hd.scale.set(1.12, 0.92, 0.96); head.add(hd);
    [-1, 1].forEach(function (s) {
      head.add(mesh(sphere(0.022, 10, 8), ink, 0.09 * s, 0.02, 0.235));
      var ear = mesh(capsule(0.065, 0.34, 12), white, 0.1 * s, 0.38, -0.02); ear.rotation.z = -0.06 * s; ear.scale.z = 0.7; head.add(ear);
    });
    [-1, 1].forEach(function (s) { var bar = mesh(new T.BoxGeometry(0.06, 0.01, 0.01), ink, 0, -0.07, 0.25); bar.rotation.z = 0.8 * s; head.add(bar); });
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "miffy", mode: "idle" };
    return root;
  }

  // ======================================================================== GEORGE THE TERRIBLE
  // A very small orange dragon who is absolutely certain he is evil.
  function buildGeorge() {
    var root = new T.Group(), P = {};
    var orange = std("#f0782a", { r: 0.55 }), belly = std("#ffd06a", { r: 0.6 }), horn = std("#fff0c8", { r: 0.4 }), wingM = std("#d85a1a", { r: 0.6, side: T.DoubleSide });
    var body = new T.Group(); root.add(body); P.body = body;
    var torso = mesh(capsule(0.13, 0.16, 16), orange, 0, 0.3, 0); torso.scale.set(1, 1, 0.9); body.add(torso);
    var bel = mesh(sphere(0.11, 14, 10), belly, 0, 0.28, 0.07); bel.scale.set(0.95, 1.4, 0.6); body.add(bel);
    [-1, 1].forEach(function (s) {
      var leg = mesh(capsule(0.06, 0.06, 8), orange, 0.08 * s, 0.1, 0.01); body.add(leg);
      var ft = mesh(sphere(0.06, 10, 8), orange, 0.08 * s, 0.03, 0.05); ft.scale.set(1, 0.6, 1.4); body.add(ft);
      var arm = mesh(capsule(0.035, 0.08, 8), orange, 0.14 * s, 0.36, 0.06); arm.rotation.z = 0.7 * s; arm.rotation.x = -0.6; body.add(arm);
    });
    var head = new T.Group(); head.position.set(0, 0.58, 0.02); body.add(head); P.head = head;
    var hd = mesh(sphere(0.15, 22, 16), orange); hd.scale.set(1, 0.95, 1); head.add(hd);
    var snout = mesh(sphere(0.1, 16, 12), orange, 0, -0.04, 0.12); snout.scale.set(0.9, 0.7, 1); head.add(snout);
    [-1, 1].forEach(function (s) {
      head.add(mesh(sphere(0.012, 6, 4), basic("#3a1a0a"), 0.03 * s, -0.01, 0.21));
      var eye = mesh(sphere(0.04, 12, 10), std("#ffffff", { r: 0.3 }), 0.07 * s, 0.05, 0.11); head.add(eye);
      head.add(mesh(sphere(0.022, 10, 8), basic("#1a1010"), 0.075 * s, 0.05, 0.145));
      var brow = mesh(new T.BoxGeometry(0.07, 0.018, 0.02), std("#a8401a"), 0.07 * s, 0.1, 0.12); brow.rotation.z = -0.45 * s; head.add(brow);
      var h = mesh(new T.ConeGeometry(0.025, 0.09, 8), horn, 0.07 * s, 0.15, -0.03); h.rotation.z = -0.3 * s; head.add(h);
    });
    P.mouthGlow = C.glowSprite("#ffb040", 0.5, 0); P.mouthGlow.position.set(0, -0.05, 0.25); head.add(P.mouthGlow);
    // stubby wings
    P.wings = [];
    [-1, 1].forEach(function (s) {
      var sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0.16, 0.12); sh.lineTo(0.2, 0.02); sh.lineTo(0.13, 0.04); sh.lineTo(0.12, -0.04); sh.lineTo(0, 0);
      var wg = new T.Group(); wg.position.set(0.06 * s, 0.42, -0.1); body.add(wg);
      var w = mesh(new T.ShapeGeometry(sh), wingM); w.scale.set(s, 1, 1); w.rotation.y = 0.5 * s; wg.add(w); P.wings.push({ g: wg, s: s });
    });
    // tail with an arrow tip
    var pts = []; for (var i = 0; i <= 8; i++) { var k = i / 8; pts.push(V(Math.sin(k * 2) * 0.05, 0.18 - k * 0.12 + k * k * 0.2, -0.1 - k * 0.32)); }
    var tail = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, 0.035, 8), orange); body.add(tail);
    var tip = mesh(new T.ConeGeometry(0.06, 0.1, 4), std("#c8481a"), pts[8].x, pts[8].y, pts[8].z - 0.03); tip.rotation.x = -1.3; tip.scale.z = 0.4; body.add(tip);
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.scale.setScalar(1.15);
    root.userData = { parts: P, t: Math.random() * 4, kind: "george", mode: "idle" };
    return root;
  }

  // ======================================================================== SHOE-MI
  // A bright purple sneaker with green laces, a bouncy white sole, two skinny
  // arms, two skinny legs and two enormous googly eyes. She loves soup.
  function buildShoemi() {
    var root = new T.Group(), P = {};
    var purple = std("#9a3ad8", { r: 0.5 }), sole = std("#ffffff", { r: 0.7 }), lace = std("#3fd04a", { r: 0.5 }), limb = std("#5a1a8a", { r: 0.6 });
    var body = new T.Group(); body.position.y = 0.34; root.add(body); P.body = body;
    var shoe = new T.Group(); body.add(shoe); P.shoe = shoe;
    var sol = mesh(capsule(0.12, 0.32, 14), sole, 0, -0.08, 0); sol.rotation.x = Math.PI / 2; sol.scale.set(1.15, 1, 0.35); shoe.add(sol);
    var up = mesh(capsule(0.13, 0.22, 16), purple, 0, 0.03, -0.04); up.rotation.x = Math.PI / 2; up.scale.set(1, 1, 0.9); shoe.add(up);
    var toe = mesh(sphere(0.12, 16, 12), sole, 0, -0.02, 0.2); toe.scale.set(1, 0.55, 0.8); shoe.add(toe);
    var ankle = mesh(new T.CylinderGeometry(0.11, 0.13, 0.16, 18), purple, 0, 0.14, -0.13); shoe.add(ankle);
    var tongue = mesh(new T.BoxGeometry(0.1, 0.16, 0.03), purple, 0, 0.2, -0.04); tongue.rotation.x = 0.3; shoe.add(tongue);
    for (var i = 0; i < 3; i++) [-1, 1].forEach(function (s) { var l = mesh(new T.CylinderGeometry(0.008, 0.008, 0.16, 5), lace, 0, 0.12 - i * 0.025, 0.02 + i * 0.05); l.rotation.z = Math.PI / 2; l.rotation.y = 0.5 * s; shoe.add(l); });
    // the wildly lopsided bow
    [-1, 1].forEach(function (s) { var bw = mesh(new T.TorusGeometry(0.035, 0.009, 6, 12), lace, 0.04 * s, 0.17, 0.02); bw.rotation.y = 0.8 * s; bw.scale.setScalar(s > 0 ? 1.4 : 0.8); shoe.add(bw); });
    P.eyes = [];
    [-1, 1].forEach(function (s) {
      var e = mesh(sphere(0.075, 16, 12), std("#ffffff", { r: 0.2 }), 0.07 * s, 0.13, 0.13); shoe.add(e);
      var pu = mesh(sphere(0.032, 10, 8), basic("#141414"), 0.07 * s, 0.13, 0.2); shoe.add(pu); P.eyes.push(pu);
    });
    P.legs = []; P.arms = [];
    [-1, 1].forEach(function (s) {
      var lg = new T.Group(); lg.position.set(0.08 * s, -0.13, 0); body.add(lg);
      lg.add(mesh(new T.CylinderGeometry(0.014, 0.014, 0.2, 6), limb, 0, -0.1, 0));
      lg.add(mesh(sphere(0.035, 8, 6), sole, 0, -0.2, 0.02)); P.legs.push(lg);
      var ar = new T.Group(); ar.position.set(0.14 * s, 0.05, 0); body.add(ar);
      ar.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.18, 6), limb, 0, -0.09, 0));
      ar.add(mesh(sphere(0.03, 8, 6), sole, 0, -0.18, 0)); ar.rotation.z = 0.6 * s; P.arms.push({ g: ar, s: s });
    });
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.scale.setScalar(1.25);
    root.userData = { parts: P, t: Math.random() * 4, kind: "shoemi", mode: "idle" };
    return root;
  }

  // ======================================================================== THE TANGLER
  // Tall and thin and gray, a long smooth head with no face and far too many
  // arms, each ending in a long silver needle. A ragged gray cloak that turns
  // every colour in every world when it finally has a friend.
  function buildTangler() {
    var root = new T.Group(), P = {};
    var grayM = std("#7a7a86", { r: 0.55, m: 0.15 }), dkM = std("#4a4a54", { r: 0.7 }), needleM = std("#e8eef8", { r: 0.15, m: 0.95, e: "#8aa0c8", ei: 0.25 });
    // the ragged cloak (two of them: gray, and every colour, crossfaded)
    function cloakGeo() {
      var prof = [];
      for (var i = 0; i <= 14; i++) { var k = i / 14; prof.push(new T.Vector2(0.2 + Math.pow(1 - k, 1.4) * 1.05, k * 3.1)); }
      var g = new T.LatheGeometry(prof, 48), p = g.attributes.position;
      for (i = 0; i < p.count; i++) { var y = p.getY(i); if (y < 0.35) { var a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - (0.35 - y) * (0.5 + 0.5 * Math.sin(a * 17)) * 0.8); } }
      g.computeVertexNormals(); return g;
    }
    var gray = mesh(cloakGeo(), std("#6a6a74", { r: 0.95, side: T.DoubleSide, op: 1 })); gray.material.transparent = true; root.add(gray); P.gray = gray;
    var cg = cloakGeo(), cp = cg.attributes.position, cols = new Float32Array(cp.count * 3), cc = new T.Color();
    var RAIN = ["#ff5a5a", "#ffa03a", "#ffe04a", "#5ad86a", "#4ab8ff", "#7a5aff", "#ff6ad8"];
    for (var i = 0; i < cp.count; i++) { var a = Math.atan2(cp.getZ(i), cp.getX(i)), band = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 14 + cp.getY(i) * 1.3) % 7; cc.set(RAIN[(band + 7) % 7]); cols[i * 3] = cc.r; cols[i * 3 + 1] = cc.g; cols[i * 3 + 2] = cc.b; }
    cg.setAttribute("color", new T.BufferAttribute(cols, 3));
    var rainbow = mesh(cg, std("#ffffff", { vc: true, r: 0.8, side: T.DoubleSide, op: 0 })); rainbow.material.transparent = true; rainbow.scale.setScalar(1.004); root.add(rainbow); P.rainbow = rainbow;
    // the long faceless head on a thin neck, hunched forward
    var neck = new T.Group(); neck.position.set(0, 3.0, 0.15); neck.rotation.x = 0.35; root.add(neck); P.neck = neck;
    neck.add(mesh(new T.CylinderGeometry(0.09, 0.14, 0.5, 12), grayM, 0, 0.2, 0));
    var head = mesh(sphere(0.3, 28, 20), grayM, 0, 0.7, 0.08); head.scale.set(0.8, 1.45, 0.9); neck.add(head); P.head = head;
    // far too many arms (eight), each with a silver needle
    P.arms = [];
    for (var k = 0; k < 8; k++) {
      var s = k % 2 ? 1 : -1, row = Math.floor(k / 2);
      var sh = new T.Group(); sh.position.set(0.32 * s, 2.75 - row * 0.32, 0.1); root.add(sh);
      var up = mesh(new T.CylinderGeometry(0.035, 0.045, 0.9, 8), grayM, 0, -0.45, 0); sh.add(up);
      var el = new T.Group(); el.position.y = -0.9; sh.add(el);
      el.add(mesh(new T.CylinderGeometry(0.025, 0.035, 0.8, 8), grayM, 0, -0.4, 0));
      var nd = mesh(new T.ConeGeometry(0.02, 0.6, 8), needleM, 0, -1.08, 0); nd.rotation.x = Math.PI; el.add(nd);
      sh.rotation.set(-0.9 - row * 0.15, 0, (0.7 + row * 0.25) * s); el.rotation.x = -0.9;
      P.arms.push({ sh: sh, el: el, s: s, row: row, ph: k * 0.7 });
    }
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.userData = { parts: P, t: 0, kind: "tangler", mode: "weave", color: 0 };
    return root;
  }
  function tanglerColor(tg, k) {
    var P = tg.userData.parts; tg.userData.color = k;
    P.gray.material.opacity = 1 - k; P.gray.visible = k < 1; P.rainbow.material.opacity = k; P.rainbow.visible = k > 0;
    P.gray.material.depthWrite = k < 0.5; P.rainbow.material.depthWrite = k >= 0.5;
  }

  // ======================================================================== A GRAY GUARD
  // Tall and thin and faceless, in a long gray coat, on hard insect legs.
  // Kuromi can draw a face on one, and then it stops, utterly bewildered.
  var FACES = {};
  function faceTex(kind) {
    if (FACES[kind]) return FACES[kind];
    FACES[kind] = C.canvasTex(256, 256, function (g, w, h) {
      g.strokeStyle = "#141018"; g.fillStyle = "#141018"; g.lineWidth = 12; g.lineCap = "round";
      if (kind === "mustache") { g.beginPath(); g.moveTo(w * 0.5, h * 0.62); g.bezierCurveTo(w * 0.35, h * 0.52, w * 0.2, h * 0.72, w * 0.12, h * 0.58); g.moveTo(w * 0.5, h * 0.62); g.bezierCurveTo(w * 0.65, h * 0.52, w * 0.8, h * 0.72, w * 0.88, h * 0.58); g.stroke(); }
      if (kind === "glasses") { g.beginPath(); g.arc(w * 0.32, h * 0.42, w * 0.13, 0, 7); g.moveTo(w * 0.81, h * 0.42); g.arc(w * 0.68, h * 0.42, w * 0.13, 0, 7); g.moveTo(w * 0.45, h * 0.42); g.lineTo(w * 0.55, h * 0.42); g.stroke(); }
      if (kind === "smile") { g.beginPath(); g.arc(w * 0.5, h * 0.45, w * 0.28, 0.35, Math.PI - 0.35); g.stroke(); g.beginPath(); g.arc(w * 0.36, h * 0.36, 9, 0, 7); g.arc(w * 0.64, h * 0.36, 9, 0, 7); g.fill(); }
      if (kind === "brows") { g.beginPath(); g.moveTo(w * 0.2, h * 0.36); g.quadraticCurveTo(w * 0.32, h * 0.22, w * 0.44, h * 0.34); g.moveTo(w * 0.56, h * 0.34); g.quadraticCurveTo(w * 0.68, h * 0.22, w * 0.8, h * 0.36); g.stroke(); }
      if (kind === "heart") { g.fillStyle = "#ff3a7a"; g.beginPath(); g.moveTo(w * 0.5, h * 0.75); g.bezierCurveTo(w * 0.1, h * 0.45, w * 0.3, h * 0.18, w * 0.5, h * 0.38); g.bezierCurveTo(w * 0.7, h * 0.18, w * 0.9, h * 0.45, w * 0.5, h * 0.75); g.fill(); }
      if (kind === "eyes") { g.beginPath(); g.arc(w * 0.36, h * 0.42, 16, 0, 7); g.arc(w * 0.64, h * 0.42, 16, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(w * 0.38, h * 0.4, 5, 0, 7); g.arc(w * 0.66, h * 0.4, 5, 0, 7); g.fill(); }
      if (kind === "beard") { for (var i = 0; i < 9; i++) { g.beginPath(); g.moveTo(w * (0.25 + i * 0.0625), h * 0.6); g.lineTo(w * (0.27 + i * 0.06), h * 0.85); g.stroke(); } }
      if (kind === "star") { g.fillStyle = "#ffcc22"; g.beginPath(); for (var j = 0; j < 10; j++) { var r = j % 2 ? 30 : 70, a = j / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(w * 0.5 + Math.cos(a) * r, h * 0.45 + Math.sin(a) * r); } g.fill(); }
      if (kind === "tongue") { g.beginPath(); g.arc(w * 0.5, h * 0.58, w * 0.18, 0, Math.PI); g.stroke(); g.fillStyle = "#ff6a8a"; g.beginPath(); g.ellipse(w * 0.5, h * 0.72, 22, 30, 0, 0, 7); g.fill(); }
      if (kind === "monocle") { g.beginPath(); g.arc(w * 0.64, h * 0.42, w * 0.12, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.72, h * 0.52); g.lineTo(w * 0.78, h * 0.9); g.stroke(); g.beginPath(); g.arc(w * 0.34, h * 0.42, 9, 0, 7); g.fill(); }
    });
    return FACES[kind];
  }
  var FACE_KINDS = ["mustache", "glasses", "smile", "brows", "heart", "eyes", "beard", "star", "tongue", "monocle"];
  function buildGuard(o) {
    o = o || {};
    var root = new T.Group(), P = {};
    var coatM = std(o.color || "#8a8a94", { r: 0.85, side: T.DoubleSide }), skinM = std("#a8a8b2", { r: 0.4, m: 0.1 }), legM = std("#3a3a44", { r: 0.35, m: 0.3 });
    // chitinous legs, jointed like an insect's
    P.legs = [];
    [-1, 1].forEach(function (s) {
      var hip = new T.Group(); hip.position.set(0.14 * s, 1.1, 0); root.add(hip);
      C.put(hip, mesh(new T.CylinderGeometry(0.035, 0.05, 0.6, 8), legM, 0, -0.3, 0.04)).rotation.x = -0.15;
      var knee = new T.Group(); knee.position.set(0, -0.58, 0.1); hip.add(knee);
      knee.add(mesh(sphere(0.06, 8, 6), legM));
      C.put(knee, mesh(new T.CylinderGeometry(0.025, 0.04, 0.58, 8), legM, 0, -0.29, -0.05)).rotation.x = 0.2;
      C.put(knee, mesh(new T.ConeGeometry(0.04, 0.12, 6), legM, 0, -0.6, -0.08)).rotation.x = Math.PI;
      P.legs.push({ hip: hip, knee: knee, s: s });
    });
    // the long coat, with lapels
    var prof = [[0.0, 0.45], [0.36, 0.42], [0.3, 0.9], [0.24, 1.55], [0.22, 1.9], [0.16, 2.0], [0, 2.02]];
    var coat = mesh(new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }), 24), coatM); coat.scale.z = 0.8; root.add(coat);
    [-1, 1].forEach(function (s) { var lp = mesh(new T.BoxGeometry(0.1, 0.4, 0.02), std("#6a6a74", { r: 0.8 }), 0.08 * s, 1.72, 0.18); lp.rotation.z = 0.35 * s; lp.rotation.x = -0.1; root.add(lp); });
    P.arms = [];
    [-1, 1].forEach(function (s) {
      var sh = new T.Group(); sh.position.set(0.24 * s, 1.88, 0); root.add(sh);
      sh.add(mesh(new T.CylinderGeometry(0.05, 0.06, 0.75, 8), coatM, 0, -0.37, 0));
      var el = new T.Group(); el.position.y = -0.75; sh.add(el);
      el.add(mesh(new T.CylinderGeometry(0.03, 0.04, 0.6, 8), skinM, 0, -0.3, 0));
      el.add(mesh(sphere(0.05, 8, 6), skinM, 0, -0.62, 0));
      sh.rotation.z = 0.12 * s; P.arms.push({ sh: sh, el: el, s: s });
    });
    var neck = mesh(new T.CylinderGeometry(0.05, 0.07, 0.25, 10), skinM, 0, 2.12, 0); root.add(neck);
    var head = new T.Group(); head.position.set(0, 2.5, 0.02); root.add(head); P.head = head;
    var hd = mesh(sphere(0.22, 24, 18), skinM); hd.scale.set(0.85, 1.3, 0.9); head.add(hd);
    var face = new T.Mesh(new T.PlaneGeometry(0.36, 0.36), new T.MeshBasicMaterial({ map: faceTex("mustache"), transparent: true, depthWrite: false, opacity: 0 }));
    face.position.set(0, -0.02, 0.19); face.renderOrder = 3; head.add(face); P.face = face;
    root.traverse(function (x) { if (x.isMesh && x !== face) x.castShadow = true; });
    root.scale.setScalar(o.scale || 1);
    root.userData = { parts: P, t: Math.random() * 6, kind: "guard", mode: "idle" };
    return root;
  }
  function guardFace(g, kind) {
    var f = g.userData.parts.face;
    if (!kind) { f.material.opacity = 0; return; }
    f.material.map = faceTex(kind); f.material.needsUpdate = true; f.material.opacity = 1;
  }

  // ======================================================================== THE HOMEWORK GOBBLER
  // Isla's first story ever, from 1st grade: small, round and hairy, with big
  // teeth and a long purple tongue. It eats unfinished homework.
  function buildGobbler() {
    var root = new T.Group(), P = {};
    var fur = std("#6a8a3a", { r: 0.95 }), fur2 = std("#4a6a2a", { r: 0.95 }), tooth = std("#fffaf0", { r: 0.3 }), mouthM = basic("#2a0a14");
    var body = new T.Group(); body.position.y = 0.62; root.add(body); P.body = body;
    var core = mesh(sphere(0.58, 32, 24), fur); body.add(core);
    for (var i = 0; i < 140; i++) {
      var th = Math.acos(1 - Math.random() * 2), ph = Math.random() * Math.PI * 2;
      var n = V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
      if (n.z > 0.55 && n.y < 0.45 && n.y > -0.5) continue;
      var tuft = mesh(new T.ConeGeometry(0.07, 0.24, 5), i % 3 ? fur : fur2); tuft.position.copy(n).multiplyScalar(0.58);
      tuft.quaternion.setFromUnitVectors(V(0, 1, 0), n); body.add(tuft);
    }
    var mouth = mesh(new T.CircleGeometry(0.3, 28, 0, Math.PI), mouthM, 0, -0.08, 0.565); mouth.rotation.z = Math.PI; mouth.scale.y = 0.8; body.add(mouth); P.mouth = mouth;
    for (var k = 0; k < 7; k++) {
      var x = -0.24 + k * 0.08;
      var tt = mesh(new T.ConeGeometry(0.035, 0.11, 6), tooth, x, -0.11, 0.57); tt.rotation.x = Math.PI; body.add(tt);
      if (k % 2) { var bt = mesh(new T.ConeGeometry(0.03, 0.09, 6), tooth, x, -0.3 + Math.abs(x) * 0.3, 0.52); body.add(bt); }
    }
    var tongue = mesh(capsule(0.06, 0.38, 10), std("#a03ac8", { r: 0.4 }), 0, -0.32, 0.62); tongue.rotation.x = 1.25; tongue.scale.x = 1.6; body.add(tongue); P.tongue = tongue;
    [-1, 1].forEach(function (s) {
      var e = mesh(sphere(0.12, 16, 12), std("#fff8c0", { e: "#ffd040", ei: 0.5, r: 0.3 }), 0.2 * s, 0.22, 0.5); body.add(e);
      body.add(mesh(sphere(0.055, 10, 8), basic("#1a0a0a"), 0.2 * s, 0.22, 0.61));
      var ft = mesh(sphere(0.14, 12, 10), fur2, 0.25 * s, -0.55, 0.1); ft.scale.set(1, 0.5, 1.3); body.add(ft);
    });
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.userData = { parts: P, t: 0, kind: "gobbler", mode: "idle" };
    return root;
  }

  // ======================================================================== THE ZERO (blue now, with its marker mustache)
  function buildBlueZero(scale, mustache) {
    var z = TEAM.buildZero(scale || 0.55), P = z.userData.parts;
    P.ring.material = P.ring.material.clone(); P.ring.material.color.set("#3a8aff"); P.ring.material.emissive.set("#1a5ad8"); P.ring.material.emissiveIntensity = 0.9;
    P.void.material = new T.MeshBasicMaterial({ color: "#06122a" });
    z.children.forEach(function (c) { if (c.isMesh && c.geometry.type === "CircleGeometry") c.material = P.void.material; });
    P.rim.material.color.set("#6ab0ff"); P.rim.material.opacity = 0.5;
    P.swirl.children.forEach(function (s) { s.material.color.set("#4a7ad8"); });
    var stars = C.field({ n: 30, r: 0.8, y0: -0.8, y1: 0.8, size: 0.12, color: "#bcd8ff", wander: 0.15, pulse: true }); stars.scale.set(1, 1, 0.1); z.add(stars); P.stars = stars;
    if (mustache !== false) {
      var mu = decal(256, 128, 0.42, function (g, w, h) { g.strokeStyle = "#0a0a10"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(w * 0.5, h * 0.4); g.bezierCurveTo(w * 0.35, h * 0.1, w * 0.15, h * 0.7, w * 0.06, h * 0.35); g.moveTo(w * 0.5, h * 0.4); g.bezierCurveTo(w * 0.65, h * 0.1, w * 0.85, h * 0.7, w * 0.94, h * 0.35); g.stroke(); });
      mu.position.set(0.55, -1.0, 0.36); mu.rotation.z = 0.5; z.add(mu); P.mustache = mu;
    }
    z.userData.kind = "zero"; z.userData.fill = 0.6;
    return z;
  }

  // ======================================================================== KUROMI'S SOUVENIR HATS
  // She brought them back from her trips through time. Isla can wear them.
  var HATS = [
    { id: "cowboy", name: "Cowboy Hat", from: "the cactus in the music room", world: "school" },
    { id: "goggles", name: "Flying Goggles", from: "the old biplane", world: "forest" },
    { id: "pilgrim", name: "Paper Pilgrim Hat", from: "the Hogwarts Thanksgiving feast", world: "hall" },
    { id: "pizza", name: "Pizza Hat", from: "the hat store at Kierland", world: "kierland" },
    { id: "egypt", name: "Golden Headdress", from: "ancient Egypt", world: "house" },
    { id: "lion", name: "Luna's Lion Hat", from: "Luna, who has plenty", world: "snow" },
    { id: "laurel", name: "Roman Leaf Crown", from: "ancient Rome", world: "tapestry" },
    { id: "bee", name: "Bumblebee Hat", from: "Luna, in honor of the occasion", world: "gym" },
    { id: "jester", name: "Kuromi's Hood", from: "House Kuromi (earn 40 stars)", stars: 40 },
    { id: "space", name: "Space Helmet", from: "the moon (earn every star)", stars: 72 },
  ];
  function buildHat(id) {
    var g = new T.Group();
    if (id === "cowboy") {
      var br = std("#a8703a", { r: 0.8 });
      var brim = mesh(new T.CylinderGeometry(0.62, 0.62, 0.03, 28), br, 0, 0.32, 0); brim.scale.z = 0.85; g.add(brim);
      g.add(mesh(new T.CylinderGeometry(0.27, 0.32, 0.3, 20), br, 0, 0.48, 0));
      var band = mesh(new T.CylinderGeometry(0.325, 0.325, 0.06, 20), std("#5a2a1a"), 0, 0.37, 0); g.add(band);
      g.rotation.x = -0.12;
    } else if (id === "goggles") {
      var strap = mesh(new T.TorusGeometry(0.36, 0.035, 8, 30), std("#6a4a2a"), 0, 0.16, -0.02); strap.rotation.x = -0.3; g.add(strap);
      [-1, 1].forEach(function (s) { var lens = mesh(new T.CylinderGeometry(0.1, 0.1, 0.07, 16), std("#b8c8d8", { m: 0.8, r: 0.15 }), 0.12 * s, 0.3, 0.27); lens.rotation.x = 1.0; g.add(lens); });
      var scarf = mesh(new T.TorusGeometry(0.2, 0.06, 8, 20), std("#f8f6f0", { r: 0.9 }), 0, -0.6, 0); scarf.rotation.x = Math.PI / 2; g.add(scarf);
    } else if (id === "pilgrim") {
      var bk = std("#1e1e24", { r: 0.8 });
      g.add(mesh(new T.CylinderGeometry(0.5, 0.5, 0.03, 24), bk, 0, 0.33, 0));
      g.add(mesh(new T.CylinderGeometry(0.24, 0.3, 0.42, 20), bk, 0, 0.55, 0));
      g.add(mesh(new T.BoxGeometry(0.16, 0.12, 0.02), std("#e8c04a", { m: 0.7, r: 0.3 }), 0, 0.42, 0.3));
    } else if (id === "pizza") {
      var sl = new T.Shape(); sl.moveTo(-0.35, 0); sl.lineTo(0.35, 0); sl.lineTo(0, 0.7); sl.lineTo(-0.35, 0);
      var pz = mesh(new T.ExtrudeGeometry(sl, { depth: 0.05, bevelEnabled: false }), std("#ffc84a", { r: 0.7 }), 0, 0.3, 0.02); g.add(pz);
      g.add(mesh(new T.BoxGeometry(0.74, 0.08, 0.08), std("#c8803a"), 0, 0.31, 0.04));
      [[-0.1, 0.45], [0.1, 0.38], [0, 0.6], [-0.05, 0.75]].forEach(function (p) { C.put(g, mesh(new T.CylinderGeometry(0.05, 0.05, 0.02, 12), std("#c82a2a"), p[0], p[1], 0.08)).rotation.x = Math.PI / 2; });
    } else if (id === "egypt") {
      var gold = std("#e8b83a", { m: 0.8, r: 0.3 }), blue = std("#2a4ab8", { r: 0.5 });
      var cap = mesh(new T.SphereGeometry(0.4, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), gold, 0, 0.05, -0.02); g.add(cap);
      [-1, 1].forEach(function (s) { for (var i = 0; i < 4; i++) C.put(g, mesh(new T.BoxGeometry(0.16, 0.12, 0.04), i % 2 ? blue : gold, 0.33 * s, -0.08 - i * 0.12, 0.05)).rotation.z = 0.12 * s; });
      C.put(g, mesh(new T.ConeGeometry(0.05, 0.14, 8), gold, 0, 0.36, 0.3)).rotation.x = 0.6;
    } else if (id === "lion") {
      var mane = std("#d88a2a", { r: 0.95 }), face = std("#f0b84a", { r: 0.8 });
      for (var i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 2; g.add(mesh(sphere(0.12, 8, 6), mane, Math.cos(a) * 0.28, 0.4 + Math.sin(a) * 0.22, -0.05)); }
      g.add(mesh(sphere(0.25, 16, 12), face, 0, 0.42, 0.02));
      [-1, 1].forEach(function (s) { g.add(mesh(sphere(0.03, 8, 6), basic("#1a1a1a"), 0.08 * s, 0.48, 0.24)); g.add(mesh(sphere(0.07, 8, 6), face, 0.2 * s, 0.62, 0)); });
      g.add(mesh(sphere(0.04, 8, 6), basic("#3a1a0a"), 0, 0.4, 0.26));
    } else if (id === "laurel") {
      var leaf = std("#e0b830", { m: 0.75, r: 0.35 });
      [-1, 1].forEach(function (s) { for (var i = 0; i < 7; i++) { var a = -0.3 + i * 0.36; var l = mesh(sphere(0.06, 8, 6), leaf, Math.sin(a) * 0.37 * s, 0.22 + i * 0.012, Math.cos(a) * 0.37 - 0.02); l.scale.set(0.5, 1, 1.7); l.rotation.y = a * s; g.add(l); } });
    } else if (id === "bee") {
      var yl = std("#ffd02a", { r: 0.7 }), bk2 = std("#1a1a1a", { r: 0.7 });
      var dome = mesh(new T.SphereGeometry(0.42, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), yl, 0, 0.08, -0.02); g.add(dome);
      [0.2, 0.33].forEach(function (y) { var st = mesh(new T.TorusGeometry(0.4 - (y - 0.2) * 0.9, 0.035, 6, 24), bk2, 0, y, -0.02); st.rotation.x = Math.PI / 2; g.add(st); });
      [-1, 1].forEach(function (s) { C.put(g, mesh(new T.CylinderGeometry(0.012, 0.012, 0.3, 6), bk2, 0.12 * s, 0.6, 0)).rotation.z = -0.3 * s; g.add(mesh(sphere(0.05, 8, 6), bk2, 0.17 * s, 0.75, 0)); var w = mesh(sphere(0.16, 12, 8), std("#e8f4ff", { op: 0.6 }), 0.32 * s, 0.45, -0.25); w.scale.set(1, 0.6, 0.2); g.add(w); });
    } else if (id === "jester") {
      var blk = std("#1c1a22", { r: 0.5 });
      var hd = mesh(new T.SphereGeometry(0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), blk, 0, 0.04, -0.03); hd.rotation.x = -0.3; g.add(hd);
      [-1, 1].forEach(function (s) { var e = mesh(capsule(0.07, 0.4, 10), blk, 0.3 * s, 0.35, -0.05); e.rotation.z = -0.9 * s; g.add(e); });
      var sk = decal(128, 128, 0.18, skullDraw); sk.position.set(0, 0.32, 0.32); sk.rotation.x = -0.5; g.add(sk);
    } else if (id === "space") {
      var bowl = mesh(sphere(0.56, 28, 20), new T.MeshStandardMaterial({ color: "#dff0ff", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.5, depthWrite: false }), 0, 0.02, 0.02); bowl.castShadow = false; g.add(bowl);
      var ringH = mesh(new T.TorusGeometry(0.4, 0.06, 10, 28), std("#f4f4f8", { m: 0.6, r: 0.3 }), 0, -0.45, 0); ringH.rotation.x = Math.PI / 2; g.add(ringH);
    }
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return g;
  }
  function wearHat(isla, id) {
    var head = isla.userData.parts.head;
    if (isla.userData.hat) { head.remove(isla.userData.hat); isla.userData.hat = null; }
    if (id) { var h = buildHat(id); head.add(h); isla.userData.hat = h; }
  }

  // ======================================================================== animation
  function animate(o, dt) {
    var U = o.userData, P = U.parts; if (!P) return;
    var k = U.kind;
    if (k === "person" || k === "cat" || k === "stranger") { TEAM.animate(o, dt); return; }
    if (k === "zero") { TEAM.animZero(o, dt); if (P.stars) P.stars.userData.tick(U.t, dt); return; }
    U.t += dt; var t = U.t, walk = U.mode === "walk", m = U.mode;
    if (k === "kuromi") {
      var hop = walk ? Math.abs(Math.sin(t * 9)) * 0.14 : m === "happy" || m === "cheer" ? Math.abs(Math.sin(t * 8)) * 0.3 : Math.sin(t * 2) * 0.01;
      P.body.position.y = hop;
      P.ears.forEach(function (e, i) { e.g.rotation.z = e.s * (0.05 + Math.sin(t * (walk ? 9 : 2.4) + i) * (walk ? 0.18 : 0.08)); e.g.rotation.x = -0.25 + Math.sin(t * 1.7 + i) * 0.06; });
      P.tail.rotation.y = Math.sin(t * 3) * 0.4;
      var cast = m === "cast" || m === "draw";
      P.arms.forEach(function (a) { a.sh.rotation.z = a.s * (cast && a.s > 0 ? 2.4 + Math.sin(t * 14) * 0.3 : m === "cheer" ? 2.6 : 0.5 + Math.sin(t * 2 + a.s) * 0.08); });
      P.marker.visible = cast || !!U.marker;
      P.head.rotation.z = m === "sulk" ? 0.25 : Math.sin(t * 1.3) * 0.05;
      return;
    }
    if (k === "baku") {
      P.body.position.y = (U.low ? 0.55 : 1.15) + Math.sin(t * 2.2) * 0.08;
      P.wings.forEach(function (w) { w.g.rotation.y = w.s * (0.3 + Math.sin(t * (m === "walk" ? 16 : 9)) * 0.55); });
      var sl = m === "slurp";
      P.nose.forEach(function (s, i) { s.rotation.x = sl ? -0.05 : 0.32 + Math.sin(t * 2 + i * 0.6) * 0.08; });
      P.body.rotation.x = sl ? -0.25 : 0;
      return;
    }
    if (k === "miffy") {
      P.body.position.y = walk ? Math.abs(Math.sin(t * 7)) * 0.06 : 0;
      P.head.rotation.z = Math.sin(t * 0.9) * 0.05; P.body.rotation.y = walk ? 0 : Math.sin(t * 0.4) * 0.1;
      return;
    }
    if (k === "george") {
      var proud = m === "roar" || m === "cast";
      P.body.position.y = walk ? Math.abs(Math.sin(t * 10)) * 0.06 : m === "happy" ? Math.abs(Math.sin(t * 8)) * 0.15 : 0;
      P.wings.forEach(function (w) { w.g.rotation.y = w.s * (proud ? 0.9 + Math.sin(t * 20) * 0.3 : 0.2 + Math.sin(t * 3) * 0.1); });
      P.head.rotation.x = proud ? -0.3 : Math.sin(t * 1.2) * 0.05;
      P.mouthGlow.material.opacity = proud ? 0.7 + Math.random() * 0.3 : Math.max(0, (P.mouthGlow.material.opacity || 0) - dt * 2);
      P.body.scale.setScalar(m === "roar" ? 1.08 : 1);
      return;
    }
    if (k === "shoemi") {
      var b = Math.abs(Math.sin(t * (walk ? 8 : 4.5))), big = walk || m === "happy" || m === "cast";
      P.body.position.y = 0.34 + b * (big ? 0.4 : 0.12);
      P.shoe.scale.set(1 + (1 - b) * 0.12, 1 - (1 - b) * 0.14, 1);
      P.shoe.rotation.x = Math.sin(t * 4) * 0.12;
      P.eyes.forEach(function (e, i) { e.position.x = (i ? 1 : -1) * 0.07 + Math.sin(t * 13 + i * 2) * 0.02; e.position.y = 0.13 + Math.cos(t * 11 + i) * 0.02; });
      P.arms.forEach(function (a) { a.g.rotation.z = a.s * (0.6 + Math.sin(t * 6 + a.s) * 0.5); });
      P.legs.forEach(function (l, i) { l.rotation.x = Math.sin(t * 9 + i * 3) * 0.6; });
      return;
    }
    if (k === "tangler") {
      var sp = m === "weave" ? 3 : m === "frantic" ? 9 : 0.8;
      P.arms.forEach(function (a) {
        a.sh.rotation.x = -0.9 - a.row * 0.15 + Math.sin(t * sp + a.ph) * 0.25;
        a.el.rotation.x = -0.9 + Math.cos(t * sp + a.ph) * 0.3;
      });
      P.neck.rotation.x = 0.35 + Math.sin(t * 0.7) * 0.05 + (m === "sad" ? 0.25 : 0);
      o.position.y = (U.baseY || 0) + Math.sin(t * 0.9) * 0.06;
      return;
    }
    if (k === "guard") {
      var ph = t * 5;
      P.legs.forEach(function (l, i) { l.hip.rotation.x = walk ? Math.sin(ph + i * Math.PI) * 0.35 : 0; l.knee.rotation.x = walk ? Math.max(0, Math.sin(ph + i * Math.PI)) * 0.5 : 0; });
      var conf = m === "confused", calm = m === "calm";
      P.arms.forEach(function (a) {
        var touch = conf && a.s > 0;
        a.sh.rotation.x = touch ? -2.3 : walk ? Math.sin(ph + (a.s > 0 ? Math.PI : 0)) * 0.3 : m === "reach" ? -1.3 : Math.sin(t * 0.8 + a.s) * 0.05;
        a.sh.rotation.z = a.s * (touch ? 0.6 : 0.12); a.el.rotation.x = touch ? -1.2 : m === "reach" ? -0.2 : -0.1;
      });
      P.head.rotation.z = conf ? Math.sin(t * 1.6) * 0.3 : calm ? 0.15 : 0;
      P.head.rotation.y = conf ? Math.sin(t * 0.7) * 0.4 : 0;
      o.position.y = (U.baseY || 0) + (walk ? Math.abs(Math.sin(ph)) * 0.04 : 0);
      return;
    }
    if (k === "gobbler") {
      var bb = Math.abs(Math.sin(t * (m === "walk" ? 7 : 3)));
      P.body.position.y = 0.62 + bb * (m === "walk" || m === "chomp" ? 0.35 : 0.08);
      P.body.scale.set(1 + (1 - bb) * 0.08, 1 - (1 - bb) * 0.1, 1);
      var ch = m === "chomp" ? Math.abs(Math.sin(t * 12)) : 0.3;
      P.mouth.scale.y = 0.5 + ch * 0.6; P.tongue.rotation.x = 1.25 + Math.sin(t * 5) * 0.15;
      return;
    }
  }

  // ======================================================================== the whole roster, built once
  var M = {};
  function build() {
    M.kuromi = buildKuromi();
    M.baku = buildBaku();
    M.miffy = buildMiffy();
    M.george = buildGeorge();
    M.shoemi = buildShoemi();
    M.hermione = TEAM.buildPerson({ hair: "wavy", hairColor: "#7a4a26", top: "#8a2a3a", top2: "#ffd36b", cardigan: true, shirt: "#2f5aa8", bottom: "#3a5a9a", eyes: "#6b4226", wand: true, scarf: ["#8a1a24", "#e8b030"] });
    M.luna = TEAM.buildPerson({ hair: "long", hairColor: "#d8c088", top: "#2a2438", robe: true, eyes: "#b8c4d8", skin: "#f8e0cc", scarf: ["#2a5aa8", "#c8a040"], wand: true });
    // radish earrings and a necklace of butterbeer corks
    (function () {
      var h = M.luna.userData.parts.head;
      [-1, 1].forEach(function (s) { h.add(mesh(sphere(0.04, 10, 8), std("#d83a5a"), 0.34 * s, -0.12, 0.02)); h.add(mesh(new T.ConeGeometry(0.02, 0.06, 6), std("#3a9a3a"), 0.34 * s, -0.06, 0.02)); });
      var tor = M.luna.userData.parts.torso;
      for (var i = 0; i < 9; i++) { var a = -0.9 + i * 0.22; tor.add(mesh(new T.CylinderGeometry(0.025, 0.025, 0.05, 8), std("#c8a070"), Math.sin(a) * 0.17, 0.56 - Math.cos(a) * 0.08 + 0.08, Math.cos(a) * 0.17 + 0.02)); }
      // the Spectrespecs (switched on when she's looking for threads)
      var sp = new T.Group(); h.add(sp); sp.visible = false; M.luna.userData.parts.specs = sp;
      [["#ff4fa0", -1], ["#4ad0ff", 1]].forEach(function (e) { var r = mesh(new T.TorusGeometry(0.11, 0.03, 8, 20), std(e[0], { e: e[0], ei: 0.4 }), 0.13 * e[1], -0.0, 0.34); sp.add(r); var ln = mesh(new T.CircleGeometry(0.1, 20), new T.MeshBasicMaterial({ color: e[0], transparent: true, opacity: 0.35, depthWrite: false }), 0.13 * e[1], 0, 0.345); sp.add(ln); });
    })();
    M.manya = TEAM.buildPerson({ hair: "braid", hairColor: "#9a7450", skin: "#f6dcc6", top: "#1e2a5a", dress: true, bottom: "#f2d8c2", shoes: "#2a2a2a", eyes: "#8a949e", collar: "#ffffff", ribbon: "#c83a4a", scale: 0.95 });
    M.katie = TEAM.buildPerson({ hair: "neat", hairColor: "#16100e", skin: "#7a4a30", top: "#f2c63a", dress: true, bottom: "#7a4a30", shoes: "#5a3a2a", eyes: "#3a2a1a", collar: "#ffffff", scale: 0.95 });
    M.marie = TEAM.buildPerson({ hair: "bun", hairColor: "#7a6248", skin: "#f2dcc8", top: "#18181e", robe: true, collar: "#18181e", eyes: "#8a949e", scale: 1.2 });
    M.katherine = TEAM.buildPerson({ hair: "neat", hairColor: "#24201e", skin: "#7a4a30", top: "#2f5aa8", dress: true, bottom: "#7a4a30", collar: "#ffffff", glasses: "#2a2a2a", eyes: "#3a2a1a", shoes: "#1a1a2a", scale: 1.2 });
    M.bilbo = TEAM.buildPerson({ hair: "curls", hairColor: "#6a4422", top: "#3f6a3a", waistcoat: "#e8c040", bottom: "#7a5a3a", shoes: "#e8b896", eyes: "#4a3a2a", scale: 0.92 });
    M.squirrelflight = TEAM.buildCat({ fur: "#b8501e", stripe: "#8a3a16", white: "#f0d8c0", eye: "#46d36a", bushy: true, scale: 1.25 });
    M.lionblaze = TEAM.buildCat({ fur: "#d8a640", stripe: "#a87a28", white: "#f4e4c0", eye: "#f0a830", scale: 1.5 });
    M.dovewing = TEAM.buildCat({ fur: "#b8bcc8", stripe: "#9aa0ae", white: "#eef0f4", eye: "#5a9ae8", scale: 1.15 });
    M.jayfeather = TEAM.buildCat({ fur: "#7a7e88", stripe: "#5a5e68", white: "#c8ccd4", eye: "#b8d4f4", blind: true, scale: 1.05 });
    M.brambleclaw = TEAM.buildCat({ fur: "#6a4a2e", stripe: "#3a2614", white: "#c8a888", eye: "#f0a830", scale: 1.5 });
    M.ivypool = TEAM.buildCat({ fur: "#c8ccd8", stripe: "#8a90a0", white: "#ffffff", eye: "#5a9ae8", scale: 1.15 });
    M.zero = buildBlueZero(0.5);
    // fewer draw calls: merge the hair of everyone who has lots of little curls
    ["hermione", "luna", "katie", "katherine", "bilbo"].forEach(function (id) { bake(M[id].userData.parts.hair); });
    return M;
  }

  // the ground followers: how they move about the world
  var FLY = { baku: true, zero: true };
  return {
    build: build, M: M, animate: animate, bake: bake, decal: decal,
    buildKuromi: buildKuromi, buildBaku: buildBaku, buildMiffy: buildMiffy, buildGeorge: buildGeorge, buildShoemi: buildShoemi,
    buildTangler: buildTangler, tanglerColor: tanglerColor, buildGuard: buildGuard, guardFace: guardFace, FACE_KINDS: FACE_KINDS,
    buildGobbler: buildGobbler, buildBlueZero: buildBlueZero, HATS: HATS, buildHat: buildHat, wearHat: wearHat, FLY: FLY,
  };
})();
