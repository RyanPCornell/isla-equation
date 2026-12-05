// ============================================================================
//  ISLA AND THE GREAT JUMBLE — THE KEEPERS' TEAM (and friends and foe)
//  Hermione, Rocky in his travel bubble, Dr. Grace, Seven with Pepper the toad,
//  Firepaw and Fireheart, Pikachu, the Gray Stranger / Ottoline Thrum, the
//  Great Zero, the Number stones and the mother Lapras. Every model faces +z
//  with its feet at y = 0. People share Isla's skeleton, so CHARS.animIsla
//  animates all of them.
// ============================================================================
window.TEAM = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere, capsule = C.capsule;
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function basic(c) { return new T.MeshBasicMaterial({ color: c }); }

  // ======================================================================== PEOPLE
  // o: { skin, hair, hairColor, hair2, top, top2, bottom, shoes, eyes, glasses, scale, robe }
  function buildPerson(o) {
    var root = new T.Group(), P = { locks: [] };
    root.userData.parts = P;
    var skin = std(o.skin || "#f6cfae", { r: 0.62 });
    var topM = std(o.top || "#7a4a8a", { r: 0.7 }), top2 = std(o.top2 || "#ffd36b", { r: 0.35, m: 0.6 });
    var legM = std(o.bottom || "#3a4a7a", { r: 0.75 }), shoeM = std(o.shoes || "#f2f2f2", { r: 0.5 });
    var hairM = std(o.hairColor || "#6b4226", { r: 0.7 });
    var body = new T.Group(); root.add(body); P.body = body;
    function leg(s) {
      var hip = new T.Group(); hip.position.set(0.11 * s, 0.66, 0); body.add(hip);
      hip.add(mesh(capsule(0.085, 0.2), legM, 0, -0.14, 0));
      var knee = new T.Group(); knee.position.y = -0.3; hip.add(knee);
      knee.add(mesh(capsule(0.08, 0.18), o.robe ? topM : legM, 0, -0.12, 0));
      var shoe = mesh(sphere(0.11, 18, 12), shoeM, 0, -0.29, 0.045); shoe.scale.set(0.95, 0.7, 1.35); knee.add(shoe);
      return { hip: hip, knee: knee };
    }
    P.lLeg = leg(-1); P.rLeg = leg(1);
    var torso = new T.Group(); torso.position.y = 0.66; body.add(torso); P.torso = torso;
    var flare = o.robe ? 0.42 : o.dress ? 0.37 : 0.3, low = o.robe ? -0.62 : o.dress ? -0.38 : -0.1;
    var prof = [[0.0, low], [flare, low - 0.02], [flare * 0.95, low + 0.12], [0.24, 0.12], [0.21, 0.3], [0.21, 0.42], [0.22, 0.52], [0.2, 0.6], [0.11, 0.66], [0.0, 0.67]];
    var tg = new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }), 32);
    var tunic = mesh(tg, topM); tunic.scale.set(1, 1, 0.86); torso.add(tunic);
    if (o.cardigan) {   // open cardigan over a T-shirt, with shiny gold buttons
      torso.add(mesh(new T.PlaneGeometry(0.13, 0.44), std(o.shirt || "#2f5aa8"), 0, 0.33, 0.19));
      [0.22, 0.32, 0.42, 0.52].forEach(function (y) { torso.add(mesh(sphere(0.02, 10, 8), top2, 0.08, y, 0.185)); });
    }
    if (o.labcoat) {
      var coat = mesh(new T.CylinderGeometry(0.235, 0.34, 0.75, 24, 1, true), std("#f4f6f8", { r: 0.7, side: T.DoubleSide }), 0, 0.16, -0.01);
      coat.scale.z = 0.88; torso.add(coat);
    }
    if (o.collar) { var cl = mesh(new T.TorusGeometry(0.12, 0.035, 8, 24), std(o.collar, { r: 0.6 }), 0, 0.64, 0.02); cl.rotation.x = Math.PI / 2 - 0.25; cl.scale.set(1.1, 1, 0.6); torso.add(cl); }
    if (o.apron) torso.add(mesh(new T.PlaneGeometry(0.3, 0.5), std(o.apron, { r: 0.8, side: T.DoubleSide }), 0, 0.05, 0.26));
    if (o.waistcoat) {   // Bilbo's yellow waistcoat with brass buttons, under a green coat
      torso.add(mesh(new T.PlaneGeometry(0.2, 0.42), std(o.waistcoat, { r: 0.6, side: T.DoubleSide }), 0, 0.3, 0.205));
      [0.2, 0.3, 0.4].forEach(function (y, i) { torso.add(mesh(sphere(0.022, 10, 8), std("#d8a83a", { m: 0.8, r: 0.3 }), 0.02 + i * 0.006, y, 0.215)); });
      torso.add(mesh(new T.BoxGeometry(0.07, 0.05, 0.02), std("#c8302a"), -0.14, 0.42, 0.2));   // a red handkerchief
    }
    if (o.belt) { var b = mesh(new T.TorusGeometry(0.225, 0.03, 10, 30), std(o.belt), 0, 0.15, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 0.86, 1.4); torso.add(b); }
    if (o.scarf) {   // Hogwarts-style striped scarf
      var sc = mesh(new T.TorusGeometry(0.15, 0.06, 12, 28), std(o.scarf[0], { r: 0.85 }), 0, 0.6, 0); sc.rotation.x = Math.PI / 2 - 0.15; torso.add(sc);
      for (var k = 0; k < 3; k++) {
        var st = mesh(new T.BoxGeometry(0.1, 0.06, 0.04), std(k % 2 ? o.scarf[1] : o.scarf[0], { r: 0.85 }), 0.08, 0.5 - k * 0.07, 0.18); torso.add(st);
      }
    }
    if (o.backpack) torso.add(mesh(new T.BoxGeometry(0.34, 0.38, 0.16), std(o.backpack, { r: 0.7 }), 0, 0.34, -0.25));
    function arm(s) {
      var sh = new T.Group(); sh.position.set(0.25 * s, 0.56, 0); torso.add(sh);
      sh.add(mesh(capsule(0.075, 0.16), topM, 0, -0.1, 0));
      var elbow = new T.Group(); elbow.position.y = -0.24; sh.add(elbow);
      elbow.add(mesh(capsule(0.068, 0.12), o.labcoat ? std("#f4f6f8") : topM, 0, -0.08, 0));
      var hand = mesh(sphere(0.07, 14, 10), o.gloves ? std(o.gloves) : skin, 0, -0.22, 0.01); elbow.add(hand);
      var grip = new T.Group(); grip.position.set(0, -0.25, 0.04); elbow.add(grip);
      return { sh: sh, elbow: elbow, grip: grip, hand: hand };
    }
    P.lArm = arm(-1); P.rArm = arm(1);
    torso.add(mesh(new T.CylinderGeometry(0.065, 0.07, 0.1, 14), skin, 0, 0.7, 0));
    // head
    var head = new T.Group(); head.position.y = 1.38; body.add(head); P.head = head;
    var skull = mesh(sphere(0.34, 40, 30), skin); skull.scale.set(1, 0.97, 0.95); head.add(skull);
    var jaw = mesh(sphere(0.26, 24, 18), skin, 0, -0.1, 0.06); jaw.scale.set(1.02, 0.85, 0.9); head.add(jaw);
    [-1, 1].forEach(function (s) { var ear = mesh(sphere(0.06, 12, 10), skin, 0.33 * s, -0.03, 0); ear.scale.set(0.55, 1, 0.8); head.add(ear); });
    P.eyes = [];
    var white = std("#ffffff", { r: 0.2 }), iris = std(o.eyes || "#6b4a2a", { r: 0.25 }), pupil = std("#1a1410", { r: 0.2 });
    [-1, 1].forEach(function (s) {
      var e = new T.Group(); e.position.set(0.125 * s, -0.01, 0.285); e.rotation.y = 0.2 * s;
      var w = mesh(sphere(0.068, 18, 12), white); w.scale.set(1, 1.15, 0.5); e.add(w);
      var ir = mesh(sphere(0.05, 16, 12), iris, 0, -0.008, 0.026); ir.scale.set(1, 1.1, 0.45); e.add(ir);
      var pu = mesh(sphere(0.028, 12, 8), pupil, 0, -0.008, 0.042); pu.scale.set(1, 1.1, 0.45); e.add(pu);
      e.add(mesh(sphere(0.015, 8, 6), basic("#ffffff"), 0.02, 0.024, 0.05));
      var brow = mesh(capsule(0.012, 0.07, 8), hairM, 0, 0.12, 0.02); brow.rotation.z = Math.PI / 2 + 0.15 * s; e.add(brow);
      head.add(e); P.eyes.push(e);
      var cheek = mesh(new T.CircleGeometry(0.045, 18), std("#ff8c9e", { op: 0.4, r: 1 }), 0.2 * s, -0.11, 0.28); cheek.rotation.y = 0.6 * s; cheek.castShadow = false; head.add(cheek);
    });
    var nose = mesh(sphere(0.028, 12, 10), skin, 0, -0.07, 0.33); nose.scale.set(1.1, 0.85, 0.8); head.add(nose);
    var mouth = mesh(new T.TorusGeometry(0.048, 0.011, 8, 20, Math.PI), std("#9b3344", { r: 0.5 }), 0, -0.145, 0.305);
    mouth.rotation.z = Math.PI; mouth.rotation.x = -0.25; head.add(mouth); P.mouth = mouth;
    var openM = mesh(new T.CircleGeometry(0.043, 20, Math.PI, Math.PI), std("#7a2236"), 0, -0.14, 0.312); openM.visible = false; head.add(openM); P.openMouth = openM;
    if (o.glasses) {
      var fr = std(o.glasses, { r: 0.3, m: 0.5 });
      var th = o.bold ? 0.022 : 0.012, rad = o.bold ? 0.095 : (o.half ? 0.07 : 0.08);
      [-1, 1].forEach(function (s) {
        C.put(head, mesh(new T.TorusGeometry(rad, th, 8, 24, o.half ? Math.PI : Math.PI * 2), fr, 0.125 * s, -0.02, 0.335)).rotation.z = o.half ? Math.PI : 0;
        if (o.bold) { var lens = mesh(new T.CircleGeometry(rad, 24), new T.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.4, depthWrite: false }), 0.125 * s, -0.02, 0.338); lens.castShadow = false; head.add(lens);
          var arm2 = mesh(new T.BoxGeometry(0.018, 0.018, 0.3), fr, 0.215 * s, -0.01, 0.2); arm2.rotation.y = -0.12 * s; head.add(arm2); }
      });
      head.add(mesh(new T.BoxGeometry(o.bold ? 0.05 : 0.06, th, th), fr, 0, 0, 0.34));
    }
    buildHair(head, o, hairM, P);
    if (o.cap) {   // a baseball cap that doesn't quite fit
      var capM = std(o.cap, { r: 0.6 });
      var cp = mesh(new T.SphereGeometry(0.33, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM, 0, 0.18, 0.02); cp.rotation.x = -0.25; head.add(cp);
      var brim = mesh(new T.CylinderGeometry(0.22, 0.22, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), capM, 0, 0.17, 0.25); brim.rotation.x = 0.15; head.add(brim);
    }
    if (o.wand) {
      var wand = mesh(new T.CylinderGeometry(0.012, 0.018, 0.34, 8), std("#5a3a22"), 0, 0.14, 0); wand.rotation.x = 1.2;
      P.rArm.grip.add(wand); P.wandTip = new T.Group(); P.wandTip.position.set(0, 0.3, 0); wand.add(P.wandTip);
    }
    if (o.hold) P.lArm.grip.add(o.hold);
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    if (o.scale) root.scale.setScalar(o.scale);
    root.userData.t = Math.random() * 4; root.userData.mode = "idle"; root.userData.speed = 0; root.userData.cast = 0; root.userData.kind = "person";
    return root;
  }
  function buildHair(head, o, m, P) {
    var style = o.hair;
    if (style === "bushy") {   // Hermione: very bushy, puffy brown hair
      var g = new T.Group();
      for (var i = 0; i < 110; i++) {
        var th = Math.acos(1 - Math.random() * 1.55), ph = Math.random() * Math.PI * 2;
        var x = Math.sin(th) * Math.cos(ph), z = Math.sin(th) * Math.sin(ph), y = Math.cos(th);
        if (z > 0.45 && y < 0.6 && y > -0.55) continue;      // keep the face clear
        var rr = 0.47 + Math.random() * 0.12 + (y < 0 ? 0.08 : 0);
        var b = mesh(sphere(0.13 + Math.random() * 0.07, 12, 9), m, x * rr, y * rr * 0.95 + 0.02, z * rr - 0.04);
        g.add(b);
      }
      head.add(g); P.hair = g; return;
    }
    if (style === "poofy") {   // Seven: a big, round, poofy cloud of dark curls
      var g3 = new T.Group();
      for (var q = 0; q < 190; q++) {
        var th3 = Math.acos(1 - Math.random() * 1.62), ph3 = Math.random() * Math.PI * 2;
        var x3 = Math.sin(th3) * Math.cos(ph3), z3 = Math.sin(th3) * Math.sin(ph3), y3 = Math.cos(th3);
        if (z3 > 0.42 && y3 < 0.55 && y3 > -0.62) continue;
        var r3 = 0.5 + Math.random() * 0.14 + (y3 < 0.2 ? 0.05 : 0);
        var cc = mesh(new T.TorusGeometry(0.085, 0.045, 6, 12), m, x3 * r3 * 1.08, y3 * r3 * 0.92 + 0.08, z3 * r3 - 0.06);
        cc.rotation.set(Math.random() * 3, Math.random() * 3, 0); g3.add(cc);
      }
      var core = mesh(sphere(0.5, 24, 18), m, 0, 0.09, -0.08); core.scale.set(1.08, 0.95, 1); g3.add(core);
      head.add(g3); P.hair = g3; return;
    }
    if (style === "curls") {   // dark curls
      var g2 = new T.Group();
      for (var j = 0; j < 80; j++) {
        var th2 = Math.acos(1 - Math.random() * 1.4), ph2 = Math.random() * Math.PI * 2;
        var x2 = Math.sin(th2) * Math.cos(ph2), z2 = Math.sin(th2) * Math.sin(ph2), y2 = Math.cos(th2);
        if (z2 > 0.5 && y2 < 0.6 && y2 > -0.6) continue;
        var r2 = 0.4 + Math.random() * 0.06;
        var c = mesh(new T.TorusGeometry(0.07, 0.035, 6, 12), m, x2 * r2, y2 * r2 * 0.95, z2 * r2 - 0.03);
        c.rotation.set(Math.random() * 3, Math.random() * 3, 0); g2.add(c);
      }
      g2.add(mesh(sphere(0.36, 24, 18), m, 0, 0.04, -0.04));
      head.add(g2); P.hair = g2; return;
    }
    // a cap of hair for the other styles
    var cap = mesh(new T.SphereGeometry(0.365, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), m, 0, 0.0, -0.01);
    cap.rotation.x = -0.3; cap.scale.set(1.04, 1.02, 1.05); head.add(cap);
    if (style === "wavy") {   // Hermione: straighter, shoulder-length, with just a little wave at the ends
      var gw = new T.Group(); head.add(gw); P.hair = gw;
      var crown = mesh(new T.SphereGeometry(0.39, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), m, 0, 0.0, -0.03); crown.scale.set(1.06, 1.05, 1.06); gw.add(crown);
      for (var sk = 0; sk < 40; sk++) {
        var a4 = -0.78 * Math.PI + sk / 39 * 1.56 * Math.PI;   // all the way round the back, leaving the face clear
        var front = Math.abs(a4) > 0.6 * Math.PI, n4 = front ? 6 : 7;
        for (var sj = 0; sj < n4; sj++) {
          var wave = Math.sin(sj * 1.1 + sk * 0.7) * 0.018 + (sj >= n4 - 2 ? 0.03 : 0);
          var rad4 = 0.385 + sj * 0.016 + wave;
          var lock = mesh(sphere(0.07, 10, 8), m, Math.sin(a4) * rad4, 0.06 - sj * 0.095, -Math.cos(a4) * rad4 - 0.03);
          lock.scale.set(0.9, 1.75, 0.75); lock.rotation.y = -a4; gw.add(lock);
        }
      }
    }
    if (style === "long") {   // Luna: long, straggly, dirty-blond hair, uneven at the ends
      var gl = new T.Group(); head.add(gl); P.hair = gl;
      for (var lk = 0; lk < 34; lk++) {
        var al = -0.8 * Math.PI + lk / 33 * 1.6 * Math.PI, len = 0.75 + ((lk * 37) % 11) / 11 * 0.45;
        var st2 = mesh(capsule(0.045, len, 6), m, Math.sin(al) * 0.37, -len / 2 + 0.08, -Math.cos(al) * 0.37 - 0.05);
        st2.rotation.z = Math.sin(al) * 0.12; st2.rotation.x = Math.cos(al) * 0.1; gl.add(st2);
      }
    }
    if (style === "bun") {   // Madame Curie: pulled back tight into a bun
      head.add(mesh(sphere(0.15, 16, 12), m, 0, 0.12, -0.36));
    }
    if (style === "braid") {   // little Manya: one long braid with a ribbon
      var prevB = new T.Group(); prevB.position.set(0, -0.05, -0.34); head.add(prevB);
      for (var bk = 0; bk < 7; bk++) { var sB = mesh(sphere(0.075 - bk * 0.004, 10, 8), m, (bk % 2 ? 0.02 : -0.02), -bk * 0.09, -0.02 - bk * 0.01); sB.scale.set(1, 1.25, 1); prevB.add(sB); }
      var rib = mesh(new T.TorusGeometry(0.05, 0.02, 6, 12), std(o.ribbon || "#3a5ab8"), 0, -0.6, -0.08); prevB.add(rib);
    }
    if (style === "neat") {   // Mrs. Johnson: short, neatly curled
      var gn = new T.Group(); head.add(gn);
      for (var nk = 0; nk < 46; nk++) {
        var thn = Math.acos(1 - Math.random() * 1.2), phn = Math.random() * Math.PI * 2;
        var xn = Math.sin(thn) * Math.cos(phn), zn = Math.sin(thn) * Math.sin(phn), yn = Math.cos(thn);
        if (zn > 0.55 && yn < 0.55) continue;
        gn.add(mesh(sphere(0.07, 8, 6), m, xn * 0.37, yn * 0.36 + 0.02, zn * 0.37 - 0.03));
      }
    }
    if (style === "messy") {   // Grace: short, sticking up in every direction
      for (var k = 0; k < 14; k++) {
        var a = Math.random() * Math.PI * 2, sp = mesh(new T.ConeGeometry(0.06, 0.2, 6), m, Math.cos(a) * 0.2, 0.33, Math.sin(a) * 0.18 - 0.04);
        sp.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); head.add(sp);
      }
    }
    if (style === "silver") {   // Ottoline: long silver hair that was once dark and curly
      var back = mesh(new T.SphereGeometry(0.38, 30, 18, Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.2, Math.PI * 0.6), m, 0, 0, -0.01);
      back.material = m.clone(); back.material.side = T.DoubleSide; head.add(back);
      var curtain = mesh(capsule(0.28, 0.5), m, 0, -0.5, -0.16); curtain.scale.set(1.2, 1, 0.45); head.add(curtain);
      var bun = mesh(sphere(0.14, 16, 12), m, 0, 0.18, -0.34); head.add(bun);
    }
  }

  // ======================================================================== ROCKY
  // An Eridian: a rocky carapace and five jointed legs, no eyes. Usually inside
  // his xenonite travel bubble (hot Eridian air), on tractor-sturdy wheels.
  function buildRocky(withBubble) {
    var root = new T.Group(), P = { legs: [] };
    var rockM = std("#6e645a", { r: 0.9, flat: true }), dark = std("#4a423a", { r: 0.9, flat: true });
    var body = new T.Group(); root.add(body); P.body = body;
    var shell = mesh(new T.DodecahedronGeometry(0.34, 1), rockM); shell.scale.set(1.15, 0.62, 1.15); body.add(shell);
    // rough bumps
    for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2; body.add(mesh(new T.DodecahedronGeometry(0.08, 0), dark, Math.cos(a) * 0.28, 0.12, Math.sin(a) * 0.28)); }
    var vent = mesh(new T.CylinderGeometry(0.05, 0.07, 0.06, 5), dark, 0, 0.22, 0); body.add(vent);
    for (var L = 0; L < 5; L++) {
      var ang = L / 5 * Math.PI * 2 + Math.PI / 2;
      var hip = new T.Group(); hip.position.set(Math.cos(ang) * 0.34, -0.02, Math.sin(ang) * 0.34); hip.rotation.y = -ang; body.add(hip);
      var up = new T.Group(); up.rotation.z = 0.7; hip.add(up);
      var seg1 = mesh(new T.CylinderGeometry(0.05, 0.06, 0.38, 6), rockM, 0.19, 0, 0); seg1.rotation.z = Math.PI / 2; up.add(seg1);
      var knee = new T.Group(); knee.position.x = 0.38; up.add(knee);
      var lower = new T.Group(); lower.rotation.z = -1.7; knee.add(lower);
      var seg2 = mesh(new T.CylinderGeometry(0.035, 0.05, 0.42, 6), rockM, 0.21, 0, 0); seg2.rotation.z = Math.PI / 2; lower.add(seg2);
      // three-fingered hand
      for (var f = 0; f < 3; f++) { var fg = mesh(new T.ConeGeometry(0.02, 0.09, 5), dark, 0.45, 0, (f - 1) * 0.035); fg.rotation.z = -Math.PI / 2; lower.add(fg); }
      P.legs.push({ up: up, lower: lower, ph: L * 1.3 });
    }
    body.position.y = 0.58;
    if (withBubble) {
      var bub = new T.Group(); root.add(bub); P.bubble = bub;
      var glass = mesh(sphere(0.98, 40, 28), new T.MeshStandardMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.3, roughness: 0.03, metalness: 0.5, depthWrite: false }), 0, 0.95, 0);
      glass.castShadow = false; bub.add(glass); P.glass = glass;
      var edge = mesh(sphere(1.0, 40, 28), new T.MeshBasicMaterial({ color: "#bfe4ff", transparent: true, opacity: 0.26, side: T.BackSide, blending: T.AdditiveBlending, depthWrite: false }), 0, 0.95, 0);
      edge.castShadow = false; bub.add(edge);
      var frame = std("#c8ccd4", { m: 0.85, r: 0.3 });
      var ring = mesh(new T.TorusGeometry(0.99, 0.035, 10, 48), frame, 0, 0.95, 0); ring.rotation.x = Math.PI / 2; bub.add(ring);
      var ring2 = mesh(new T.TorusGeometry(0.99, 0.03, 10, 48), frame, 0, 0.95, 0); bub.add(ring2);
      var base = mesh(new T.CylinderGeometry(0.7, 0.62, 0.14, 24), std("#8a8f98", { m: 0.7, r: 0.4 }), 0, 0.12, 0); bub.add(base);
      P.wheels = [];
      [[0.62, 0.5], [-0.62, 0.5], [0.62, -0.5], [-0.62, -0.5]].forEach(function (w) {
        var wh = mesh(new T.CylinderGeometry(0.2, 0.2, 0.14, 16), std("#2a2a30", { r: 0.8 }), w[0], 0.2, w[1]); wh.rotation.z = Math.PI / 2; bub.add(wh); P.wheels.push(wh);
        C.put(bub, mesh(new T.CylinderGeometry(0.08, 0.08, 0.16, 10), frame, w[0], 0.2, w[1])).rotation.z = Math.PI / 2;
      });
      var heat = C.glowSprite("#ff8a3a", 1.2, 0.6); heat.position.set(0, 0.3, 0); bub.add(heat); P.heat = heat;
      C.put(bub, mesh(new T.CylinderGeometry(0.08, 0.08, 0.05, 14), std("#3a3a44"), 0, 0.55, 0.92)).rotation.x = Math.PI / 2;   // little speaker
      // glove holes
      for (var gH = 0; gH < 5; gH++) { var ga = gH / 5 * Math.PI * 2; var gr = mesh(new T.TorusGeometry(0.09, 0.02, 6, 16), frame, Math.cos(ga) * 0.86, 1.1, Math.sin(ga) * 0.86); gr.lookAt(0, 1.1, 0); bub.add(gr); }
      var haze = C.glowSprite("#ffb070", 1.8, 0.18); haze.position.y = 0.9; bub.add(haze);
      var floor = mesh(new T.CylinderGeometry(0.74, 0.7, 0.06, 32), std("#9aa0aa", { m: 0.75, r: 0.35 }), 0, 0.27, 0); bub.add(floor);
      for (var gq = 0; gq < 5; gq++) bub.add(mesh(new T.BoxGeometry(1.3 - Math.abs(gq - 2) * 0.24, 0.012, 0.03), std("#6a707a", { m: 0.6 }), 0, 0.305, (gq - 2) * 0.24));
      body.position.y = 0.47; body.scale.setScalar(0.72);
    }
    root.traverse(function (x) { if (x.isMesh && x !== P.glass) x.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "rocky", mode: "idle" };
    return root;
  }

  // ======================================================================== CATS
  function buildCat(o) {
    o = o || {};
    var root = new T.Group(), P = {};
    var fur = std(o.fur || "#e8782a", { r: 0.8 }), stripe = std(o.stripe || "#b8501a", { r: 0.8 }), white = std(o.white || "#fff0e0", { r: 0.8 });
    var body = new T.Group(); body.position.y = 0.36; root.add(body); P.body = body;
    var torso = mesh(capsule(0.15, 0.32, 16), fur); torso.rotation.x = Math.PI / 2; body.add(torso);
    for (var i = 0; i < 4; i++) { var st = mesh(new T.TorusGeometry(0.15, 0.022, 6, 16, Math.PI), stripe, 0, 0.02, -0.14 + i * 0.09); st.rotation.y = Math.PI / 2; st.rotation.z = 0; st.rotation.x = Math.PI; body.add(st); }
    var chest = mesh(sphere(0.11, 14, 10), white, 0, -0.03, 0.17); chest.scale.set(1.05, 1.1, 0.7); body.add(chest);
    P.legs = [];
    [[-0.085, 0.18], [0.085, 0.18], [-0.085, -0.18], [0.085, -0.18]].forEach(function (l) {
      var hip = new T.Group(); hip.position.set(l[0], -0.06, l[1]); body.add(hip);
      hip.add(mesh(capsule(0.045, 0.2, 10), fur, 0, -0.14, 0));
      hip.add(mesh(sphere(0.05, 10, 8), fur, 0, -0.28, 0.02));
      P.legs.push(hip);
    });
    var head = new T.Group(); head.position.set(0, 0.17, 0.3); body.add(head); P.head = head;
    var skull = mesh(sphere(0.17, 24, 18), fur); skull.scale.set(1.12, 0.95, 1); head.add(skull);
    var muzzle = mesh(sphere(0.08, 14, 10), white, 0, -0.05, 0.13); muzzle.scale.set(1.2, 0.8, 0.8); head.add(muzzle);
    head.add(mesh(sphere(0.022, 8, 6), std("#d86a7a"), 0, -0.02, 0.2));
    [-1, 1].forEach(function (s) {
      var ear = mesh(new T.ConeGeometry(0.068, 0.21, 4), fur, 0.105 * s, 0.2, -0.02); ear.rotation.z = -0.32 * s; ear.rotation.y = Math.PI / 4; head.add(ear);
      var inner = mesh(new T.ConeGeometry(0.035, 0.13, 4), std("#d88a8a", { r: 0.9 }), 0.103 * s, 0.19, 0.0); inner.rotation.z = -0.32 * s; inner.rotation.y = Math.PI / 4; head.add(inner);
      var eye = mesh(sphere(0.042, 14, 10), std(o.eye || "#46d36a", { e: o.eye || "#1f8a3a", ei: o.blind ? 0.2 : 0.35, r: 0.2 }), 0.075 * s, 0.03, 0.14); eye.scale.set(1.1, 0.6, 0.6); eye.rotation.z = 0.38 * s; head.add(eye);
      if (!o.blind) C.put(head, mesh(sphere(0.02, 8, 6), basic("#102010"), 0.077 * s, 0.03, 0.164)).scale.set(0.32, 0.95, 0.6);
      var brow = mesh(new T.BoxGeometry(0.1, 0.022, 0.035), stripe, 0.07 * s, 0.082, 0.15); brow.rotation.z = -0.5 * s; head.add(brow);
      var fang = mesh(new T.ConeGeometry(0.012, 0.045, 6), std("#ffffff", { r: 0.3 }), 0.024 * s, -0.112, 0.175); fang.rotation.x = Math.PI; head.add(fang);
      head.add(mesh(sphere(0.008, 6, 4), basic("#ffffff"), 0.088 * s, 0.045, 0.172));
      for (var w = 0; w < 3; w++) { var wh = mesh(new T.CylinderGeometry(0.003, 0.003, 0.2, 3), basic("#fff8ee"), 0.13 * s, -0.04 - w * 0.015, 0.14); wh.rotation.z = Math.PI / 2 + (w - 1) * 0.15 * s; head.add(wh); }
    });
    if (o && o.scar) {
      var sc = mesh(new T.BoxGeometry(0.02, 0.18, 0.02), std("#f2a0a0"), 0.15, 0.06, 0.12); sc.rotation.z = 0.5; body.add(sc);
      var nick = mesh(new T.BoxGeometry(0.03, 0.04, 0.03), fur, 0, 0, 0); nick.visible = false;
    }
    var tail = new T.Group(); tail.position.set(0, 0.06, -0.3); body.add(tail); P.tail = [];
    var prev = tail;
    for (var t = 0; t < 7; t++) {
      var seg = new T.Group(); seg.position.z = t ? -0.07 : 0; prev.add(seg);
      seg.add(mesh(sphere((0.045 - t * 0.003) * (o.bushy ? 1.5 : 1), 10, 8), t > 4 ? stripe : fur));
      P.tail.push(seg); prev = seg;
    }
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    if (o && o.scale) root.scale.setScalar(o.scale);
    root.userData = { parts: P, t: Math.random() * 4, kind: "cat", mode: "idle" };
    return root;
  }

  // ======================================================================== PIKACHU
  function buildPikachu() {
    var root = new T.Group(), P = {};
    var yel = std("#ffd93a", { r: 0.6 }), blk = std("#2a2420", { r: 0.5 }), red = std("#ff4a3a", { r: 0.5 }), brown = std("#a8682a", { r: 0.7 });
    var body = new T.Group(); body.position.y = 0.22; root.add(body); P.body = body;
    var b = mesh(sphere(0.2, 24, 18), yel); b.scale.set(1, 1.15, 0.95); body.add(b);
    [0.06, -0.04].forEach(function (y) { var st = mesh(new T.BoxGeometry(0.2, 0.035, 0.05), brown, 0, y + 0.05, -0.18); st.rotation.x = 0.2; body.add(st); });
    [-1, 1].forEach(function (s) {
      C.put(body, mesh(sphere(0.07, 12, 10), yel, 0.1 * s, -0.2, 0.06)).scale.set(1, 0.6, 1.4);   // feet
      var arm = mesh(capsule(0.035, 0.06, 8), yel, 0.15 * s, 0.02, 0.12); arm.rotation.x = -1.1; body.add(arm);
    });
    var head = new T.Group(); head.position.y = 0.32; body.add(head); P.head = head;
    var hd = mesh(sphere(0.2, 28, 20), yel); hd.scale.set(1.12, 0.95, 1); head.add(hd);
    P.ears = [];
    [-1, 1].forEach(function (s) {
      var ear = new T.Group(); ear.position.set(0.11 * s, 0.13, 0); ear.rotation.z = -0.35 * s; head.add(ear);
      var e1 = mesh(new T.ConeGeometry(0.06, 0.3, 12), yel, 0, 0.15, 0); e1.scale.z = 0.6; ear.add(e1);
      var tip = mesh(new T.ConeGeometry(0.035, 0.11, 12), blk, 0, 0.26, 0); tip.scale.z = 0.6; ear.add(tip);
      P.ears.push(ear);
      C.put(head, mesh(sphere(0.035, 12, 10), blk, 0.08 * s, 0.03, 0.17)).scale.set(1, 1.15, 0.6);
      head.add(mesh(sphere(0.012, 6, 4), basic("#ffffff"), 0.088 * s, 0.045, 0.192));
      var ch = mesh(sphere(0.048, 14, 10), red, 0.15 * s, -0.06, 0.12); ch.scale.set(1, 1, 0.5); head.add(ch);
    });
    head.add(mesh(sphere(0.01, 6, 4), blk, 0, -0.02, 0.2));
    var sm = mesh(new T.TorusGeometry(0.03, 0.007, 6, 12, Math.PI), blk, 0, -0.06, 0.19); sm.rotation.z = Math.PI; head.add(sm);
    // lightning-bolt tail
    var s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.06, 0.1); s.lineTo(0.0, 0.14); s.lineTo(0.12, 0.3); s.lineTo(0.06, 0.32); s.lineTo(0.2, 0.5); s.lineTo(-0.02, 0.36); s.lineTo(0.04, 0.33); s.lineTo(-0.06, 0.17); s.lineTo(0.0, 0.14); s.lineTo(-0.05, 0.05); s.lineTo(0, 0);
    var tail = mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), yel, 0, -0.08, -0.17);
    tail.rotation.y = Math.PI / 2; body.add(tail); P.tail = tail;
    tail.add(mesh(new T.BoxGeometry(0.03, 0.06, 0.04), brown, 0.0, 0.02, 0.015));
    var spark = C.glowSprite("#fff27a", 0.4, 0); spark.position.set(0, 0.25, 0.12); body.add(spark); P.spark = spark;
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "pikachu", mode: "idle" };
    return root;
  }

  // ======================================================================== PEPPER (albino toad)
  function buildToad() {
    var g = new T.Group(), m = std("#fbeef0", { r: 0.7 });
    var b = mesh(sphere(0.07, 14, 10), m); b.scale.set(1.1, 0.7, 1); g.add(b);
    [-1, 1].forEach(function (s) {
      g.add(mesh(sphere(0.025, 8, 6), std("#e04a5a", { e: "#a02030", ei: 0.4 }), 0.035 * s, 0.04, 0.045));
      C.put(g, mesh(sphere(0.03, 8, 6), m, 0.06 * s, -0.03, 0.03)).scale.set(1, 0.6, 1.4);
    });
    g.userData = { kind: "toad" };
    return g;
  }

  // ======================================================================== THE GRAY STRANGER / OTTOLINE
  function buildStranger() {
    var root = new T.Group(), P = {};
    var cloakM = std("#8a8a90", { r: 0.95, side: T.DoubleSide });
    var prof = [];
    for (var i = 0; i <= 12; i++) { var k = i / 12; prof.push(new T.Vector2(0.12 + Math.pow(1 - k, 1.5) * 0.55, k * 1.85)); }
    var g = new T.LatheGeometry(prof, 32), p = g.attributes.position;
    for (i = 0; i < p.count; i++) { var y = p.getY(i); if (y < 0.2) { var a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - (0.2 - y) * (0.5 + 0.5 * Math.sin(a * 11)) * 0.6); } }
    g.computeVertexNormals();
    var cloak = mesh(g, cloakM); root.add(cloak); P.cloak = cloak;
    var hood = new T.Group(); hood.position.set(0, 1.95, 0); root.add(hood); P.hood = hood;
    var h = mesh(new T.SphereGeometry(0.3, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.68), cloakM); h.scale.set(1, 1.2, 1.1); hood.add(h);
    var tip = mesh(new T.ConeGeometry(0.16, 0.4, 14), cloakM, 0, 0.32, -0.16); tip.rotation.x = -0.6; hood.add(tip);
    var dark = mesh(sphere(0.24, 20, 16), basic("#0a0a10"), 0, -0.04, 0.12); dark.scale.set(1, 1.1, 0.6); hood.add(dark);
    P.eyes = [];
    [-1, 1].forEach(function (s) { var e = C.glowSprite("#e8f0ff", 0.12, 0.9); e.position.set(0.07 * s, 0, 0.3); hood.add(e); P.eyes.push(e); });
    P.arms = [];
    [-1, 1].forEach(function (s) {
      var sh = new T.Group(); sh.position.set(0.3 * s, 1.55, 0); root.add(sh);
      var sl = mesh(new T.ConeGeometry(0.13, 0.65, 12, 1, true), cloakM, 0, -0.3, 0); sl.rotation.x = Math.PI; sh.add(sl);
      sh.add(mesh(sphere(0.07, 10, 8), std("#6a6a72", { r: 0.8 }), 0, -0.63, 0));   // gray gloves
      sh.rotation.z = 0.2 * s; P.arms.push({ sh: sh, s: s });
    });
    // Ottoline's face, revealed when the hood comes down
    var face = buildPerson({ skin: "#f2dcc8", hair: "silver", hairColor: "#dfe3ea", eyes: "#2fae55", top: "#8a8a90" });
    var fh = face.userData.parts.head; face.remove(fh); fh.scale.setScalar(0.72); fh.position.set(0, 1.92, 0.02);
    fh.visible = false; root.add(fh); P.face = fh; P.faceParts = face.userData.parts;
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "stranger", unhooded: false };
    return root;
  }
  function unhood(st, on) {
    var P = st.userData.parts; st.userData.unhooded = on;
    P.face.visible = on; P.hood.visible = !on;
  }

  // ======================================================================== THE GREAT ZERO
  // A swirling column of gray emptiness with a perfect black circle at its center.
  function buildZero(scale) {
    var root = new T.Group(), P = {};
    var ringM = new T.MeshStandardMaterial({ color: "#3a3a44", roughness: 0.25, metalness: 0.6, emissive: "#14141c" });
    var ring = mesh(new T.TorusGeometry(1.2, 0.32, 24, 64), ringM); ring.castShadow = false; root.add(ring); P.ring = ring;
    var voidM = new T.MeshBasicMaterial({ color: "#000000" });
    var vd = mesh(new T.CircleGeometry(1.0, 48), voidM); vd.castShadow = false; root.add(vd); P.void = vd;
    var back = mesh(new T.CircleGeometry(1.0, 48), voidM); back.rotation.y = Math.PI; back.castShadow = false; root.add(back);
    var rim = C.glowSprite("#9aa0b8", 4.4, 0.35); root.add(rim); P.rim = rim;
    // gray swirls
    var swirl = new T.Group(); root.add(swirl); P.swirl = swirl;
    var smokeM = new T.SpriteMaterial({ map: C.smokeTex, color: "#7a7a88", transparent: true, opacity: 0.5, depthWrite: false });
    for (var i = 0; i < 30; i++) {
      var s = new T.Sprite(smokeM.clone()); var a = Math.random() * 6.28, r = 1.4 + Math.random() * 1.2;
      s.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 2.4, Math.sin(a) * r * 0.5);
      var sz = 1 + Math.random() * 1.4; s.scale.set(sz, sz, 1); s.userData = { a: a, r: r, y: s.position.y, sp: 0.3 + Math.random() * 0.6 };
      swirl.add(s);
    }
    root.scale.setScalar(scale || 1);
    root.userData = { parts: P, t: 0, kind: "zero", fill: 0 };
    return root;
  }
  function animZero(z, dt) {
    var U = z.userData, P = U.parts; U.t += dt; var t = U.t;
    P.ring.rotation.z = t * 0.3;
    P.swirl.children.forEach(function (s) {
      var u = s.userData; u.a += dt * u.sp * (1 + U.fill);
      s.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t + u.a) * 0.2, Math.sin(u.a) * u.r * 0.5);
      s.material.opacity = 0.45 * (1 - U.fill * 0.7);
    });
    P.rim.material.opacity = 0.3 + Math.sin(t * 2) * 0.08;
  }

  // ======================================================================== NUMBER STONE
  function buildNumber(n, color) {
    var g = new T.Group();
    var st = mesh(sphere(0.32, 32, 24), new T.MeshStandardMaterial({ color: "#e8ecf4", emissive: color || "#c8d8ff", emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.5 }));
    st.scale.set(1, 1, 0.55); g.add(st);
    var num = C.letterSprite(String(n), "#ffffff", 0.7); num.position.z = 0.2; g.add(num);
    var halo = C.glowSprite(color || "#c8d8ff", 2.6, 0.85); g.add(halo);
    var L = new T.PointLight(color || "#c8d8ff", 1.8, 10, 2); g.add(L);
    g.userData.tick = function (t) { g.rotation.y = Math.sin(t * 1.2) * 0.5; halo.material.opacity = 0.7 + Math.sin(t * 3) * 0.15; };
    return g;
  }

  // ======================================================================== LAPRAS
  function buildLapras() {
    var root = new T.Group(), P = {};
    var blue = std("#4aa8e8", { r: 0.5 }), cream = std("#f4e8c8", { r: 0.6 }), shell = std("#6a7a9a", { r: 0.6 }), knob = std("#4a5672", { r: 0.6 });
    var body = mesh(sphere(1.2, 32, 24), blue); body.scale.set(1, 0.6, 1.3); root.add(body);
    var belly = mesh(sphere(1.05, 28, 20), cream, 0, -0.18, 0.15); belly.scale.set(0.95, 0.5, 1.25); root.add(belly);
    var sh = mesh(new T.SphereGeometry(1.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), shell, 0, 0.25, -0.2); sh.scale.set(1, 0.7, 1.15); root.add(sh);
    for (var i = 0; i < 7; i++) { var a = i / 7 * Math.PI * 2; root.add(mesh(new T.ConeGeometry(0.14, 0.32, 8), knob, Math.cos(a) * 0.65, 0.95, Math.sin(a) * 0.75 - 0.2)); }
    var neck = new T.Group(); neck.position.set(0, 0.4, 1.1); root.add(neck); P.neck = neck;
    var prev = neck;
    for (var k = 0; k < 6; k++) { var seg = new T.Group(); seg.position.y = k ? 0.32 : 0; seg.rotation.x = -0.1; prev.add(seg); seg.add(mesh(sphere(0.3 - k * 0.012, 16, 12), blue)); prev = seg; }
    var head = new T.Group(); head.position.y = 0.36; prev.add(head); P.head = head;
    var hd = mesh(sphere(0.38, 24, 18), blue); hd.scale.set(1, 0.85, 1.15); head.add(hd);
    head.add(mesh(new T.ConeGeometry(0.08, 0.3, 10), blue, 0, 0.36, 0.05));
    [-1, 1].forEach(function (s) {
      head.add(mesh(sphere(0.06, 10, 8), basic("#1a1a24"), 0.2 * s, 0.06, 0.3));
      C.put(head, mesh(new T.ConeGeometry(0.08, 0.18, 6), blue, 0.32 * s, 0.1, -0.05)).rotation.z = -1.3 * s;
      var fl = mesh(sphere(0.45, 16, 10), blue, 1.0 * s, -0.2, 0.6); fl.scale.set(1, 0.2, 0.55); fl.rotation.y = 0.5 * s; root.add(fl);
    });
    root.userData = { parts: P, t: 0, kind: "lapras" };
    return root;
  }

  // ======================================================================== animation
  function animate(o, dt) {
    var U = o.userData, P = U.parts; if (!P) return;
    if (U.kind === "person") { CHARS.animIsla(o, dt); return; }
    U.t += dt; var t = U.t, walk = U.mode === "walk";
    if (U.kind === "cat") {
      var ph = t * 12;
      P.legs.forEach(function (l, i) { l.rotation.x = walk ? Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI * 0.5 : 0)) * 0.7 : 0; });
      P.body.position.y = 0.36 + (walk ? Math.abs(Math.sin(ph)) * 0.04 : 0) + (U.mode === "happy" ? Math.abs(Math.sin(t * 7)) * 0.2 : 0);
      P.tail.forEach(function (s, i) { s.rotation.x = -0.32 + Math.sin(t * 2 + i * 0.5) * 0.06; s.rotation.y = Math.sin(t * (U.mode === "happy" ? 9 : 2.2) - i * 0.4) * 0.18; });
      P.head.rotation.y = walk ? 0 : Math.sin(t * 0.6) * 0.35;
      P.head.rotation.x = U.mode === "sniff" ? 0.5 : Math.sin(t * 1.1) * 0.05;
      if (U.fade != null) o.traverse(function (x) { if (x.isMesh) { x.material.transparent = U.fade < 1; x.material.opacity = U.fade; } });
      return;
    }
    if (U.kind === "pikachu") {
      var hop = walk ? Math.abs(Math.sin(t * 10)) * 0.08 : 0;
      P.body.position.y = 0.22 + hop + (U.mode === "happy" ? Math.abs(Math.sin(t * 8)) * 0.15 : 0);
      P.ears.forEach(function (e, i) { e.rotation.z = (i ? 1 : -1) * (-0.35 + Math.sin(t * 3 + i) * 0.06); });
      P.tail.rotation.z = Math.sin(t * 4) * 0.15;
      P.head.rotation.y = Math.sin(t * 0.8) * 0.3;
      var spk = U.spark || 0; U.spark = Math.max(0, spk - dt * 1.5);
      P.spark.material.opacity = Math.max(U.spark, Math.random() < 0.02 ? 0.6 : 0);
      return;
    }
    if (U.kind === "rocky") {
      P.legs.forEach(function (l) {
        var w = walk ? Math.sin(t * 8 + l.ph) * 0.25 : Math.sin(t * 1.5 + l.ph) * 0.05;
        l.up.rotation.z = 0.7 + w; l.lower.rotation.z = -1.7 - w * 0.5;
      });
      P.body.rotation.y = Math.sin(t * 0.5) * 0.2;
      if (P.wheels && walk) P.wheels.forEach(function (wh) { wh.rotation.x += dt * 6; });
      if (P.heat) P.heat.material.opacity = 0.5 + Math.sin(t * 3) * 0.12;
      if (U.melt != null) {  // the false Rocky's face falling away
        o.traverse(function (x) { if (x.isMesh) { x.material.transparent = true; x.material.opacity = 1 - U.melt; } });
        P.body.scale.set(1 - U.melt * 0.5, 1 + U.melt * 3, 1 - U.melt * 0.5);
      }
      return;
    }
    if (U.kind === "stranger") {
      o.position.y = (U.baseY || 0) + Math.sin(t * 1.2) * 0.05;
      P.arms.forEach(function (a) { a.sh.rotation.z = a.s * (0.2 + (U.hold ? 2.2 : 0) + Math.sin(t + a.s) * 0.05); });
      P.eyes.forEach(function (e) { e.material.opacity = 0.6 + Math.sin(t * 3) * 0.3; });
      return;
    }
    if (U.kind === "lapras") {
      P.neck.rotation.x = Math.sin(t * 0.8) * 0.08 - (U.sing ? 0.35 : 0);
      P.head.rotation.x = U.sing ? -0.5 : Math.sin(t) * 0.1;
      o.position.y = (U.baseY || 0) + Math.sin(t * 1.3) * 0.12;
    }
  }

  // ======================================================================== the team, built once
  var M = {};
  function build() {
    M.hermione = buildPerson({ hair: "wavy", hairColor: "#7a4a26", top: "#8a2a3a", top2: "#ffd36b", cardigan: true, shirt: "#2f5aa8", bottom: "#3a5a9a", eyes: "#6b4226", wand: true, scarf: ["#8a1a24", "#e8b030"] });
    M.grace = buildPerson({ hair: "messy", hairColor: "#d8b070", glasses: "#1a1a22", bold: true, top: "#5a7a9a", labcoat: true, bottom: "#4a4a5a", shoes: "#5a3a22", eyes: "#4a7ab8", scale: 1.22, backpack: "#6a5a3a" });
    M.seven = buildPerson({ hair: "poofy", hairColor: "#2a1a14", skin: "#d8a47a", top: "#2f6a4a", bottom: "#3a2a4a", shoes: "#2a2a2a", eyes: "#5a3a1a", belt: "#6a3a1a" });
    M.pepper = buildToad(); M.pepper.position.set(0.24, 0.66, 0); M.pepper.scale.setScalar(1.2);
    M.seven.userData.parts.torso.add(M.pepper);
    M.rocky = buildRocky(true);
    M.firepaw = buildCat({ scale: 1.0 });
    M.fireheart = buildCat({ scale: 1.32, scar: true });
    M.pikachu = buildPikachu();
    return M;
  }

  return {
    buildPerson: buildPerson, buildRocky: buildRocky, buildCat: buildCat, buildPikachu: buildPikachu, buildToad: buildToad,
    buildStranger: buildStranger, unhood: unhood, buildZero: buildZero, animZero: animZero, buildNumber: buildNumber, buildLapras: buildLapras,
    animate: animate, build: build, M: M,
  };
})();
