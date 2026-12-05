// ============================================================================
//  ISLA AND THE EQUATION — THE CUTSCENES
//  Eleven animated story scenes, staged in the real chapter worlds, in a
//  desert-highway set of their own ("road"), and in deep space ("space").
//  A small effects kit (FX) adds billowing smoke and exhaust, camera shake,
//  screen flashes, a dolly zoom and a real photograph taken in the scene.
// ============================================================================
(function () {
  var C = CORE, T = THREE, K = KIT, V = function (x, y, z) { return new T.Vector3(x || 0, y || 0, z || 0); };
  var cam = C.camera, U = 3.6, D = 4.5;
  function W(id) { return KIT.get(id); }
  function O(id) { return KIT.get(id).objs; }
  function M() { return GAME.M; }
  function who(id) { return id === "isla" ? GAME.isla : M()[id]; }
  function mode(id, m) { var f = who(id); if (f) f.userData.mode = m; }
  function faceTo(f, x, z) { f.rotation.y = Math.atan2(x - f.position.x, z - f.position.z); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function once(o, key, fn) { if (!o[key]) { o[key] = 1; fn(); } }

  // ======================================================================== the effects kit
  var FX = (function () {
    var parts = [], emitters = [], extras = [], quake = 0, baseFov = null, flashEl = null;
    function flash(color, sec, peak) {
      if (!flashEl) { flashEl = document.createElement("div"); flashEl.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:40;opacity:0"; document.body.appendChild(flashEl); }
      flashEl.style.background = color || "#ffffff"; flashEl.style.transition = "none"; flashEl.style.opacity = peak == null ? 1 : peak;
      void flashEl.offsetWidth; flashEl.style.transition = "opacity " + (sec || 0.8) + "s ease-out"; flashEl.style.opacity = 0;
    }
    // one puff of smoke (or, with add:true, a glowing spark of light)
    function puff(scene, at, o) {
      if (parts.length > (C.Q.high ? 560 : 320)) return;
      var col = new T.Color(o.color || "#d8d8dc");
      var m = new T.SpriteMaterial({ map: o.add ? C.glowTex : C.smokeTex, color: col.clone(), transparent: true, depthWrite: false, opacity: 0, blending: o.add ? T.AdditiveBlending : T.NormalBlending, fog: !o.nofog });
      m.rotation = Math.random() * 6.28;
      var s = new T.Sprite(m), g0 = o.size || 2; s.position.copy(at); s.scale.set(g0, g0, 1); scene.add(s);
      parts.push({ s: s, v: (o.v || V()).clone(), life: (o.life || 3) * rnd(0.8, 1.2), t: 0, g0: g0, g1: o.grow || g0 * 3, op: o.op == null ? 0.7 : o.op,
        spin: rnd(-0.4, 0.4), drag: o.drag == null ? 0.5 : o.drag, rise: o.rise || 0, scene: scene, c0: col, c1: o.fadeTo ? new T.Color(o.fadeTo) : null });
    }
    function emit(scene, rate, fn) { var e = { scene: scene, rate: rate, acc: 0, fn: fn, on: true }; emitters.push(e); return e; }
    function tick(dt) {
      emitters.forEach(function (e) { if (!e.on) return; e.acc += dt * e.rate; var n = 0; while (e.acc >= 1 && n++ < 24) { e.acc -= 1; var o = e.fn(); if (o) puff(e.scene, o.at, o); } });
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.t += dt; var k = p.t / p.life;
        if (k >= 1) { p.scene.remove(p.s); p.s.material.dispose(); parts.splice(i, 1); continue; }
        p.v.multiplyScalar(Math.max(0, 1 - p.drag * dt)); p.v.y += p.rise * dt; p.s.position.addScaledVector(p.v, dt);
        var g = p.g0 + (p.g1 - p.g0) * (1 - Math.pow(1 - k, 2.2)); p.s.scale.set(g, g, 1);
        p.s.material.opacity = p.op * (k < 0.08 ? k / 0.08 : Math.pow(1 - (k - 0.08) / 0.92, 1.4));
        p.s.material.rotation += p.spin * dt;
        if (p.c1) p.s.material.color.copy(p.c0).lerp(p.c1, Math.min(1, k * 1.6));
      }
      extras.forEach(function (f) { if (f.parent && f.visible) CAST.animate(f, dt); });
    }
    function applyShake() {
      if (quake > 0.001) { cam.position.x += rnd(-0.5, 0.5) * quake; cam.position.y += rnd(-0.5, 0.5) * quake; cam.position.z += rnd(-0.5, 0.5) * quake * 0.5; cam.rotation.z += rnd(-0.5, 0.5) * quake * 0.04; }
      quake = 0;
    }
    function fov(f) { if (baseFov == null) baseFov = cam.fov; cam.fov = f == null ? baseFov : f; cam.updateProjectionMatrix(); if (f == null) baseFov = null; }
    function clear() { parts.forEach(function (p) { p.scene.remove(p.s); p.s.material.dispose(); }); parts = []; emitters = []; quake = 0; }
    return { flash: flash, puff: puff, emit: emit, tick: tick, clear: clear, fov: fov, applyShake: applyShake, shake: function (a) { quake = Math.max(quake, a); },
      stop: function () { emitters.forEach(function (e) { e.on = false; }); }, extra: function (f) { if (extras.indexOf(f) < 0) extras.push(f); return f; } };
  })();
  window.FX = FX;
  var tick0 = CINE.tick, play0 = CINE.play;
  CINE.tick = function (dt) { tick0(dt); if (CINE.state.active) { FX.tick(dt); FX.applyShake(); } };
  CINE.play = function (n) { FX.clear(); return play0(n).then(function () { FX.clear(); FX.fov(null); if (GAME.isla) GAME.isla.visible = true; if (FX._restore) { FX._restore.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); FX._restore = null; } }); };
  function onEnd(fn) { (FX._restore = FX._restore || []).push(fn); }

  // camera helpers
  function orbit(c, r, h, a0, a1, look) { return function (k) { var a = C.lerp(a0, a1, k); cam.position.set(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r); cam.lookAt(look || c); }; }
  function chase(obj, off, lookOff) { var t = V(); return function () { cam.position.copy(obj.position).add(off); t.copy(obj.position).add(lookOff || V()); cam.lookAt(t); }; }
  function labelUp(scene, text, at, color, w) { K.flashLabel(scene, text, at, color, w); }

  // a photograph, really taken in the scene
  function snapshot(scene) {
    var R = C.renderer, rt = new T.WebGLRenderTarget(512, 512); rt.texture.encoding = T.sRGBEncoding;
    var a = cam.aspect; cam.aspect = 1; cam.updateProjectionMatrix();
    var old = R.getRenderTarget(); R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(old);
    cam.aspect = a; cam.updateProjectionMatrix(); return rt;
  }
  function polaroid(rt) {
    var g = new T.Group();
    var frame = new T.Mesh(new T.PlaneGeometry(1, 1.2), new T.MeshBasicMaterial({ color: "#f6f3ea", toneMapped: false, fog: false, depthTest: false, transparent: true }));
    var img = new T.Mesh(new T.PlaneGeometry(0.86, 0.86), new T.MeshBasicMaterial({ map: rt.texture, color: "#000000", toneMapped: false, fog: false, depthTest: false, transparent: true }));
    img.position.set(0, 0.09, 0.002); frame.renderOrder = 50; img.renderOrder = 51; g.add(frame); g.add(img); g.userData.img = img; g.userData.frame = frame;
    return g;
  }

  // ======================================================================== props the cutscenes need
  var mesh = C.mesh, std = C.std;
  var PAR = null;
  function parents() {
    if (!PAR) PAR = {
      mom: FX.extra(TEAM.buildPerson({ hair: "wavy", hairColor: "#5a3a22", top: "#c84a6a", eyes: "#4a6a3a", scale: 1.2 })),
      dad: FX.extra(TEAM.buildPerson({ hair: "messy", hairColor: "#4a3020", top: "#3a6a9a", glasses: "#2a2a2a", eyes: "#4a3a2a", scale: 1.25 })),
    };
    FX.extra(PAR.mom); FX.extra(PAR.dad);
    return PAR;
  }
  function putX(f, scene, x, y, z, face, m) { scene.add(f); f.visible = true; f.position.set(x, y, z); f.rotation.set(0, face || 0, 0); f.userData.mode = m || "idle"; return f; }
  var AIDES = null;
  function aides() {
    if (AIDES) { AIDES.forEach(FX.extra); return AIDES; }
    AIDES = [];
    for (var i = 0; i < 8; i++) {
      var a = TEAM.buildPerson({ hair: ["messy", "long", "bun", "messy", "poofy", "long", "messy", "bun"][i], hairColor: ["#2a1a14", "#1a1210", "#6a4a2a", "#c8a46a", "#1a1210", "#8a5a2a", "#3a2a1a", "#2a1a14"][i],
        top: "#26304a", bottom: "#26304a", skin: ["#f0d0b0", "#a8704a", "#e0b08a", "#c8946a", "#7a4a2a", "#f0d0b0", "#d8a47a", "#a8704a"][i], eyes: "#2a1a10", scale: 1.1 + (i % 3) * 0.04 });
      var clip = new T.Group(); clip.add(mesh(new T.BoxGeometry(0.28, 0.36, 0.03), std(i === 5 ? "#f4f0e8" : "#8a6a4a"))); clip.add(mesh(new T.BoxGeometry(0.24, 0.3, 0.01), std("#ffffff"), 0, -0.01, 0.02));
      if (i === 5) { clip = new T.Group(); clip.add(mesh(new T.CylinderGeometry(0.08, 0.065, 0.2, 14), std("#f4f0e8"))); clip.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.01, 14), std("#5a3a22"), 0, 0.1, 0)); a.userData.coffee = clip; }
      clip.position.set(0.22, 0.62, 0.22); a.add(clip);
      AIDES.push(FX.extra(a));
    }
    return AIDES;
  }
  function umbrella(color) {
    var g = new T.Group();
    var can = mesh(new T.ConeGeometry(0.85, 0.42, 14, 1, true), std(color, { side: T.DoubleSide, r: 0.5 }), 0, 2.05, 0); g.add(can);
    g.add(mesh(new T.CylinderGeometry(0.02, 0.02, 1.4, 6), std("#2a2a2e"), 0, 1.4, 0));
    g.position.set(0.22, 0, 0.08); return g;
  }
  function folder() {
    var g = K.picture(0.42, 0.3, 256, 184, function (c, w, h) {
      c.fillStyle = "#8a8a90"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c82a2a"; c.lineWidth = 7; c.strokeRect(22, 56, w - 44, 70);
      c.fillStyle = "#c82a2a"; c.font = "800 38px Fredoka, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TOP SECRET", w / 2, 92);
    }, { double: true });
    g.position.set(0.24, 0.62, 0.22); g.rotation.set(-0.5, 0, 0.12); return g;
  }
  function envelope() {
    var g = K.picture(0.6, 0.4, 256, 172, function (c, w, h) {
      c.fillStyle = "#fbf6e8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e0d4b8"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.55); c.lineTo(w, 0); c.stroke();
      c.fillStyle = "#1a2a5a"; c.font = "800 34px Fredoka, sans-serif"; c.textAlign = "center"; c.fillText("JPL", w / 2, h - 26);
      c.fillStyle = "#b8282a"; c.beginPath(); c.arc(w / 2, h * 0.55, 15, 0, 6.3); c.fill();
    }, { double: true, glow: true });
    return g;
  }
  function phone() { var g = new T.Group(); g.add(mesh(new T.BoxGeometry(0.07, 0.16, 0.03), std("#1a1a1e"))); g.position.set(0.2, 1.08, 0.1); return g; }
  var HELI = null;
  function heli() {
    if (HELI) return HELI;
    var g = new T.Group(), body = std("#e8ecf2", { m: 0.3, r: 0.35 }), red = std("#c83a3a");
    var b = mesh(C.sphere(1, 24, 16), body, 0, 0, 0); b.scale.set(1, 0.85, 1.5); g.add(b);
    var win = mesh(C.sphere(0.8, 20, 12), std("#1a2a4a", { m: 0.7, r: 0.1 }), 0, 0.15, 0.75); win.scale.set(0.95, 0.7, 0.8); g.add(win);
    (function (o) { o.rotation.x = Math.PI / 2; g.add(o); })(mesh(new T.CylinderGeometry(0.16, 0.26, 3.4, 10), body, 0, 0.2, -2.4));
    g.add(mesh(new T.BoxGeometry(0.08, 0.9, 0.5), red, 0, 0.55, -4));
    [-0.6, 0.6].forEach(function (x) { g.add(mesh(new T.BoxGeometry(0.08, 0.08, 2.4), std("#3a3a42"), x, -1.0, 0)); g.add(mesh(new T.BoxGeometry(0.05, 0.4, 0.05), std("#3a3a42"), x, -0.8, 0.5)); });
    g.add(mesh(new T.BoxGeometry(2.4, 0.06, 0.08), red, 0, -0.1, 0));
    var rot = new T.Group(); rot.position.y = 0.95; g.add(rot);
    rot.add(mesh(new T.BoxGeometry(7, 0.03, 0.22), std("#2a2a2e"))); rot.add(mesh(new T.BoxGeometry(0.22, 0.03, 7), std("#2a2a2e")));
    var tail = new T.Group(); tail.position.set(0.12, 0.55, -4); g.add(tail); tail.add(mesh(new T.BoxGeometry(0.02, 1.2, 0.12), std("#2a2a2e")));
    var blink = C.glowSprite("#ff3a3a", 0.9, 0.9); blink.position.set(0, -0.7, 0); g.add(blink);
    var beam = C.glowSprite("#ffffff", 1.6, 0.8); beam.position.set(0, -0.3, 1.4); g.add(beam);
    g.userData = { rot: rot, tail: tail, blink: blink };
    HELI = g; return g;
  }
  // the moon gets the lunar base's white domes, on the side the shuttle sees
  var domed = false;
  function moonDomes() {
    if (domed) return; domed = true;
    var mn = O("space").moon, dir = V(-0.6, 0.02, 0.8).normalize();
    for (var i = 0; i < 6; i++) {
      var d = dir.clone().add(V(rnd(-0.12, 0.12), rnd(-0.1, 0.1), rnd(-0.1, 0.1))).normalize();
      var dm = mesh(new T.SphereGeometry(0.6 + (i % 3) * 0.3, 16, 8, 0, 6.28, 0, Math.PI / 2), std("#f4f6fa", { e: "#a8c8ff", ei: 0.25 }), 0, 0, 0);
      dm.position.copy(d.clone().multiplyScalar(15.9)); dm.quaternion.setFromUnitVectors(V(0, 1, 0), d); mn.add(dm);
      var gl = C.glowSprite("#cfe0ff", 1.4, 0.7); gl.position.copy(d.clone().multiplyScalar(16.6)); mn.add(gl);
    }
  }

  // ======================================================================== the desert highway (its own little set)
  KIT.register("road", function () {
    var Wd = K.World("road");
    var B0 = Wd.B0 = K.base({
      fog: "#e8b8a0", fogNear: 70, fogFar: 420,
      sky: { top: "#3a4a8a", mid: "#f0a080", bot: "#ffd8a8", sunDir: V(0, 0.05, -1), sun: "#ffe0b0", sunSize: 1.6, stars: 0.1 },
      env: ["#f0d0b0", "#b89070", "#5a3a2a"],
      light: { sky: "#ffe8d0", ground: "#b88a5a", hemi: 0.6, sun: "#ffd0a0", sunI: 1.1, sunPos: V(10, 24, -60), shadowR: 30 },
    });
    var scene = Wd.scene = B0.scene; K.tickable(Wd, B0.sky);
    Wd.heightAt = function () { return 0; }; Wd.walkable = function () { return true; }; Wd.floors = [];
    var ground = Wd.ground = mesh(new T.PlaneGeometry(1800, 1800), std("#d8ae84", { r: 1 }), 0, 0, -300); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    var B = K.Batch({ r: 0.9 });
    B.add(new T.BoxGeometry(8, 0.06, 760), V(0, 0.03, -300), null, 1, "#3a3a40");
    [-3.7, 3.7].forEach(function (x) { B.add(new T.BoxGeometry(0.14, 0.07, 760), V(x, 0.04, -300), null, 1, "#e8e4d8"); });
    for (var z = 70; z > -670; z -= 7) B.add(new T.BoxGeometry(0.16, 0.07, 2.8), V(0, 0.045, z), null, 1, "#f0c840");
    for (var i = 0; i < 300; i++) {
      var sx = (Math.random() < 0.5 ? -1 : 1) * rnd(8, 110), sz = rnd(-660, 70), s = rnd(0.8, 1.7);
      if (i % 3) K.addCactus(B, sx, sz, s); else K.addRock(B, sx, 0, sz, rnd(0.4, 1.4), ["#b8805a", "#a8704a", "#c89a72"][i % 3], Math.random);
    }
    for (i = 0; i < 40; i++) { var bx = (Math.random() < 0.5 ? -1 : 1) * rnd(6, 40), bz = rnd(-660, 70); B.add(new T.SphereGeometry(rnd(0.4, 0.9), 8, 6), V(bx, 0.2, bz), null, [1.3, 0.6, 1.3], "#8a8a5a"); }
    for (z = 60; z > -660; z -= 26) { B.add(new T.CylinderGeometry(0.12, 0.16, 7, 6), V(7.5, 3.5, z), null, 1, "#6a4a32"); B.add(new T.BoxGeometry(2.2, 0.12, 0.12), V(7.5, 6.6, z), null, 1, "#6a4a32"); }
    // mesas and far mountains
    for (i = 0; i < 26; i++) { var mx = (i % 2 ? -1 : 1) * rnd(90, 260), mz = rnd(-700, -60), mw = rnd(20, 60), mh = rnd(10, 26); B.add(new T.CylinderGeometry(mw * 0.8, mw, mh, 7), V(mx, mh / 2, mz), [0, rnd(0, 3), 0], 1, ["#c0704a", "#b0603e", "#c8805a"][i % 3]); }
    [[-260, -760, 120], [-60, -800, 150], [170, -780, 130], [380, -720, 110]].forEach(function (m) { B.add(new T.SphereGeometry(m[2], 20, 12), V(m[0], -20, m[1]), null, [1.8, 0.55, 1], "#9a6a7a"); });
    scene.add(B.build());
    var car = K.car({ color: "#c84a3a", rack: true }); car.position.set(-1.8, 0, 40); car.rotation.y = Math.PI; scene.add(car);
    var TIMES = {
      dawn: { top: "#3a4a8a", mid: "#f0a080", bot: "#ffd8a8", sunSize: 1.4, sunI: 1.0, sunC: "#ffc8a0", hemi: 0.55, fog: "#e8b8a0", stars: 0.1 },
      sunset: { top: "#24245e", mid: "#ff7a4a", bot: "#ffc070", sunSize: 2.8, sunI: 1.2, sunC: "#ffa060", hemi: 0.5, fog: "#e8906a", stars: 0.25 },
    };
    Wd.stages = []; Wd.spawn = { x: 0, z: 0, face: 0 }; Wd.letterSpots = []; Wd.hatSpot = [0, 0];
    Wd.look = { bloom: 0.6, vig: 0.4, warm: 0.08 };
    Wd.objs = { car: car, setTime: function (n) { K.retime(Wd, TIMES[n]); } };
    return Wd;
  });

  // ======================================================================== 1. A Pale December Sun (new game)
  CINE.def("intro", function (h) {
    var H = h.env("home"), S = h.env("space");
    var PALE = { top: "#7a8aa8", mid: "#c8c4c0", bot: "#e8e0d8", sunSize: 0.5, sunI: 0.5, sunC: "#e8e0d0", hemi: 0.55, fog: "#d8d4d0", stars: 0, lamps: 0.4 };
    var env1 = null;
    return [
      // the pale sun over Scottsdale, the frost on the cactus
      { env: H, dur: 9, cap: 0, start: function () { K.retime(W("home"), PALE); h.actors(W("home").scene, -1, 0, 8, Math.PI, "idle", []); onEnd(function () { O("home").setTime("morning"); }); AUDIO.sfx("swell"); },
        update: function (k) { if (k > 0.6) mode("isla", "idle"); },
        cam: h.cm([26, 34, 52], [3, 3.2, 17], [-10, 24, -80], [-3, 1.6, 2]) },
      // ninety-three million miles away: the Astrophage, feeding
      { env: S, dur: 9.5, cap: 1, look: { bloom: 1.1, vig: 0.5 },
        start: function () { var o = O("space"), sun = o.sun; sun.userData.setDim(1); o.shuttle.visible = o.aeolus.visible = o.rocket.visible = false; o.spores.visible = false;
          var sp = sun.position;
          FX.emit(W("space").scene, 26, function () { var d = V(rnd(-1, 1), rnd(-0.6, 0.6), rnd(-0.2, 1)).normalize(), at = sp.clone().addScaledVector(d, rnd(60, 90));
            return { at: at, v: d.clone().multiplyScalar(-rnd(9, 16)), size: rnd(3, 5), grow: rnd(7, 12), life: 4.5, color: "#3a120c", op: 0.55, drag: 0 }; });
          AUDIO.sfx("heartbeat"); },
        update: function (k) { var sun = O("space").sun; sun.userData.setDim(1); if (Math.floor(k * 6) !== this._b) { this._b = Math.floor(k * 6); if (this._b % 2 === 0) AUDIO.sfx("heartbeat"); } },
        cam: function (k) { var sp = O("space").sun.position; cam.position.set(sp.x + 40 - 22 * k, sp.y + 14 - 8 * k, sp.z + 190 - 70 * k); cam.lookAt(sp.x, sp.y, sp.z); } },
      // a curious third grader, doing long division for fun
      { env: H, dur: 9, cap: 2, start: function () { FX.clear(); K.retime(W("home"), PALE); h.actors(W("home").scene, -16.4, U, -5.8, Math.PI, "sit", []); },
        update: function (k, dt) { this._t = (this._t || 0) + dt; if (this._t > 0.55) { this._t = 0; var s = ["7", "÷", "3", "=", "42", "×", "6", "√", "π", "12", "+", "%"][Math.floor(Math.random() * 12)];
          labelUp(W("home").scene, s, V(-16.4 + rnd(-0.9, 0.9), U + 1.4 + rnd(0, 0.5), -6.6 + rnd(-0.2, 0.3)), ["#ffe68a", "#9ad8ff", "#ffb0d0", "#a8ffb8"][Math.floor(Math.random() * 4)], 1.3); AUDIO.sfx("key"); } },
        cam: h.cm([-19.6, U + 2.5, -2.4], [-18.9, U + 2.1, -3.4], [-16.3, U + 1.1, -6.5], [-16.3, U + 1.2, -6.8]) },
      // the envelope, drifting down out of a pale sky
      { env: H, dur: 10, cap: 3, start: function () { var s = W("home").scene; h.actors(s, -1, 0, 9, 0, "idle", []); env1 = envelope(); s.add(env1); env1.position.set(-6, 9, 4); onEnd(function () { if (env1 && env1.parent) env1.parent.remove(env1); });
          FX.emit(s, 30, function () { return env1.position.y > 1.4 ? { at: env1.position.clone(), v: V(rnd(-0.3, 0.3), rnd(-0.2, 0.3), rnd(-0.3, 0.3)), size: 0.35, grow: 0.1, life: 1.6, color: "#ffe68a", add: true, op: 0.9 } : null; }); },
        update: function (k) {
          var q = Math.min(1, k / 0.72), a = q * 7.5;
          env1.position.set(-1 + Math.cos(a) * (1 - q) * 5, 9 - q * 8.1, 9.55 + Math.sin(a) * (1 - q) * 3.5);
          env1.rotation.set(Math.sin(a * 1.3) * 0.5 * (1 - q), a * 0.5 * (1 - q), Math.sin(a) * 0.4 * (1 - q));
          if (k > 0.72) once(this, "_c", function () { mode("isla", "cheer"); AUDIO.sfx("fanfare"); C.burst(W("home").scene, V(-1, 1.5, 9.4), { color: "#ffe68a", n: 140, speed: 6, life: 1.8 }); FX.flash("#fff4c8", 1.0, 0.5); });
        },
        cam: h.cm([-1.4, 0.9, 13.4], [-1.1, 1.2, 11.6], [-2.6, 4.2, 6], [-1, 1.3, 9]) },
    ];
  }, ["snow", "web", "school", "show"]);

  // ======================================================================== 2. The Road to Pasadena (end of chapter 1)
  CINE.def("drive", function (h) {
    var H = h.env("home"), R = h.env("road"), J = h.env("jpl");
    var DAWN = { top: "#1a2050", mid: "#6a5a8a", bot: "#e8a080", stars: 0.6, hemi: 0.35, sunI: 0.25, sunC: "#ffb890", fog: "#5a5070", sunSize: 0, lamps: 1.2 };
    var car0 = null, n = 0, ppl = [];
    function exhaust(scene, car, rate) { return FX.emit(scene, rate, function () { var b = V(0.5, 0.35, -2.3).applyEuler(car.rotation).add(car.position); return { at: b, v: V(rnd(-0.3, 0.3), rnd(0.2, 0.6), rnd(-0.3, 0.3)), size: 0.3, grow: 1.4, life: 1.8, color: "#c8c8d0", op: 0.35 }; }); }
    return [
      // before sunrise: the car backs out of the driveway
      { env: H, dur: 8, cap: 0, start: function () { var s = W("home").scene, car = O("home").car; car0 = car.position.clone(); K.retime(W("home"), DAWN); h.actors(s, -30, 0, -30, 0, "idle", []); GAME.isla.visible = false;
          onEnd(function () { car.position.copy(car0); car.rotation.y = 0; O("home").setTime("morning"); GAME.isla.visible = true; }); exhaust(s, car, 14); AUDIO.sfx("engine"); },
        update: function (k) { var car = O("home").car; car.position.set(-17, 0, 9.2 + C.ease(Math.min(1, k * 1.15)) * 15); },
        cam: h.cm([-21.4, 0.9, 24.5], [-20.6, 1.9, 29], [-17, 0.8, 10], [-17, 0.9, 22]) },
      // across the desert: saguaros in the pale light, counted in sixes
      { env: R, dur: 9.5, cap: 1, start: function () { var Rw = W("road"); O("road").setTime("dawn"); GAME.isla.visible = false; Rw.scene.add(GAME.isla); n = 0; exhaust(Rw.scene, O("road").car, 16); },
        update: function (k, dt) { var car = O("road").car; car.position.set(-1.8, 0, 40 - k * 150); car.position.y = Math.abs(Math.sin(k * 90)) * 0.02;
          this._t = (this._t || 0) + dt; if (this._t > 0.75) { this._t = 0; n += 6; labelUp(W("road").scene, String(n), V(-12 + rnd(-3, 3), 4.5, car.position.z - 16), "#fff4c8", 2.4); AUDIO.sfx("tick"); } },
        cam: function (k) { var c = O("road").car.position; cam.position.set(c.x + 7.5 - k * 2, 1.8 + k * 0.6, c.z + 3 + k * 3); cam.lookAt(c.x - 0.5, 0.9, c.z - 3 - k * 4); } },
      { env: R, dur: 7.5, cap: 1, update: function (k) { var car = O("road").car; car.position.set(-1.8, 0, -110 - k * 120); },
        cam: function (k) { var c = O("road").car.position; cam.position.set(c.x + 3 - k * 3, 16 - k * 8, c.z + 30 - k * 14); cam.lookAt(c.x, 2, c.z - 60); } },
      // Pasadena, in the rain
      { env: J, dur: 8.5, cap: 2, music: "tangled", start: function () { var Jw = W("jpl"), s = Jw.scene; O("jpl").sets.gate.enter(); FX.clear();
          var car = this._car = this._car || K.car({ color: "#c84a3a", rack: true }); s.add(car); car.rotation.y = Math.PI; onEnd(function () { if (car.parent) car.parent.remove(car); });
          h.actors(s, -40, 0, 40, 0, "idle", []); GAME.isla.visible = false; exhaust(s, car, 12); AUDIO.sfx("rain");
          FX.emit(s, 40, function () { return { at: V(car.position.x + rnd(-1.4, 1.4), 0.05, car.position.z + rnd(-2.6, 2.6)), v: V(rnd(-0.8, 0.8), rnd(0.6, 1.4), rnd(-0.8, 0.8)), size: 0.12, grow: 0.3, life: 0.5, color: "#e8f0ff", op: 0.6, rise: -4 }; }); },
        update: function (k) { this._car.position.set(1.6, 0, 56 - C.easeOut(k) * 43); },
        cam: h.cm([7.6, 0.7, 11.5], [6.4, 0.9, 10.4], [1.6, 1.4, 40], [1.6, 1.1, 15]) },
      // under the striped awning: the Jet Propulsion Laboratory
      { env: J, dur: 8, cap: 3, start: function () { var s = W("jpl").scene, P = parents(), I = GAME.isla; GAME.isla.visible = true;
          h.actors(s, 1.2, 0, 10.2, Math.PI, "idle", []); putX(P.mom, s, 2.6, 0, 10.9, Math.PI, "idle"); putX(P.dad, s, -0.2, 0, 10.9, Math.PI, "idle");
          var bd = O("jpl").badge; if (bd) { bd.visible = false; onEnd(function () { bd.visible = true; }); }
          ppl = [I, P.mom, P.dad]; var cols = ["#ffd84a", "#c84a6a", "#3a5a8a"];
          ppl.forEach(function (p, i) { var u = umbrella(cols[i]); p.add(u); p.userData.umb = u; });
          onEnd(function () { ppl.forEach(function (p) { if (p.userData.umb) { p.remove(p.userData.umb); p.userData.umb = null; } }); [P.mom, P.dad].forEach(function (p) { if (p.parent) p.parent.remove(p); }); }); },
        update: function (k) { if (k > 0.2) ppl.forEach(function (p) { p.userData.mode = "walk"; p.position.z -= 0.012; }); },
        cam: h.cm([1.4, 1.5, 14.6], [1.2, 7.5, 21], [1.2, 1.8, 9], [-1.5, 3.2, 3.5]) },
    ];
  }, ["home", "show", "show"]);

  // ======================================================================== 3. There Is No Math Camp (end of chapter 2)
  CINE.def("stratt", function (h) {
    var J = h.env("jpl"), fold = null;
    var SEAT = V(-1.2, -D, -19.0), DOOR = V(10, -D, -11.2), STOP = V(1.6, -D, -16.4);
    return [
      // twenty empty chairs, one girl, and footsteps on the stairs
      { env: J, dur: 9.5, cap: 0, music: "web", start: function () { var s = W("jpl").scene; O("jpl").sets.gate.enter(); h.actors(s, SEAT.x, SEAT.y, SEAT.z, Math.PI, "sit", []);
          var st = h.put("stratt", s, DOOR.x, DOOR.y, DOOR.z, -2.2, "idle"); st.visible = false; fold = folder(); st.add(fold); onEnd(function () { if (fold && fold.parent) fold.parent.remove(fold); });
          var g = this._door = C.glowSprite("#fff0c8", 0.1, 0.9); g.position.set(10, -D + 1.6, -10.2); s.add(g); onEnd(function () { if (g.parent) g.parent.remove(g); }); },
        update: function (k, dt) { var st = M().stratt;
          this._door.scale.setScalar(k > 0.3 ? Math.min(7, (k - 0.3) * 40) : 0.1);
          if (k > 0.3) { if (!st.visible) { st.visible = true; AUDIO.sfx("rumble"); } h.walk(st, DOOR, STOP, (k - 0.36) / 0.55); this._f = (this._f || 0) + dt; if (k < 0.91 && this._f > 0.42) { this._f = 0; AUDIO.sfx("tap"); } }
          if (k > 0.55) { var I = GAME.isla, want = Math.atan2(st.position.x - I.position.x, st.position.z - I.position.z); I.rotation.y += (want - I.rotation.y) * 0.04; } },
        cam: h.cm([-2.4, -1.4, -10.6], [-3.6, -2.4, -12.4], [0, -3.7, -19], [4.4, -3.1, -15.4]) },
      // the gray folder marked TOP SECRET
      { env: J, dur: 8, cap: 1, start: function () { var st = M().stratt; st.visible = true; st.position.copy(STOP); faceTo(st, SEAT.x, SEAT.z); st.userData.mode = "idle"; AUDIO.sfx("heartbeat"); },
        update: function (k) { if (k > 0.5) once(this, "_h", function () { AUDIO.sfx("heartbeat"); }); },
        cam: function (k) { var st = M().stratt, d = V(SEAT.x - STOP.x, 0, SEAT.z - STOP.z).normalize(), sd = V(d.z, 0, -d.x);
          cam.position.copy(st.position).addScaledVector(d, 2.6 - k * 0.8).addScaledVector(sd, 0.7).add(V(0, 0.25 + k * 0.1, 0)); cam.lookAt(st.position.x, st.position.y + 1.25 + k * 0.2, st.position.z); } },
      // "My name is Eva Stratt." (a dolly zoom: the room stretches away behind Isla)
      { env: J, dur: 8, cap: 2, start: function () { AUDIO.sfx("swell"); mode("isla", "idle"); },
        update: function (k) { var f = C.lerp(22, 64, C.ease(k)); FX.fov(f); },
        end: function () { FX.fov(null); },
        cam: function (k) { var I = GAME.isla, st = M().stratt, d = V(st.position.x - I.position.x, 0, st.position.z - I.position.z).normalize();
          var f = C.lerp(22, 64, k) * Math.PI / 180, dist = 1.7 / (2 * Math.tan(f / 2)), c = V(I.position.x, I.position.y + 1.1, I.position.z);
          cam.position.copy(c).addScaledVector(d, dist).add(V(0, 0.1, 0)); cam.lookAt(c); } },
    ];
  }, ["web", "guards", "show"]);

  // ======================================================================== 4. Meeting Rocky (end of chapter 3)
  CINE.def("rocky", function (h) {
    var L = h.env("lab"), TX = 10, TZ = -8.5;
    var chords = [[62, 66, 69, 74], [57, 64, 69, 73], [59, 62, 66, 71], [64, 68, 71, 76], [55, 62, 67, 71]];
    return [
      // down the long hallway, past the perimeter of glass doors
      { env: L, dur: 9.5, cap: 0, start: function () { var o = O("lab"), s = W("lab").scene; o.show("meet"); o.G.selection.visible = true;
          var ys = o.panels.map(function (p) { return p.position.y; }); o.panels.forEach(function (p) { p.position.y = 0; }); this._lift = {};
          onEnd(function () { o.panels.forEach(function (p, i) { p.position.y = ys[i]; }); o.G.selection.visible = false; });
          h.actors(s, -25, 0, -6.0, Math.PI / 2, "walk", []); h.put("stratt", s, -24.4, 0, -4.7, Math.PI / 2, "walk");
          if (o.model) { o.model.visible = false; onEnd(function () { o.model.visible = true; }); } },
        update: function (k) { var I = GAME.isla, st = M().stratt, x = -25 + k * 15; I.position.x = x; st.position.x = x + 0.6; I.userData.mode = st.userData.mode = "walk";
          var o = O("lab"), self = this; o.panels.forEach(function (p, i) { var pz = p.position.z; if (Math.abs(pz + 5.3) < 2.2 && x > -17.5) { if (!self._lift[i]) { self._lift[i] = 1; AUDIO.sfx("whoosh"); p.userData.lock.material.emissive.set("#2aff6a"); } p.position.y = Math.min(3.2, p.position.y + 0.08); } }); },
        cam: function (k) { var x = -25 + k * 15; cam.position.set(x + 5.2 - k * 1.2, 1.5, -5.9); cam.lookAt(x, 1.15, -5.3); } },
      // the giant clear box, and something moving inside
      { env: L, dur: 10, cap: 1, start: function () { var s = W("lab").scene; O("lab").G.selection.visible = false; h.actors(s, TX - 3.2, 0, TZ + 6.6, Math.PI - 0.4, "idle", []);
          h.put("stratt", s, TX - 4.6, 0, TZ + 7.2, Math.PI - 0.5, "idle"); h.put("grace", s, TX + 3.6, 0, TZ + 4.6, -Math.PI + 0.6, "idle");
          FX.emit(s, 7, function () { return { at: V(TX + rnd(-4, 4), rnd(0.6, 3.6), TZ + rnd(-2.2, 2.2)), v: V(rnd(-0.3, 0.3), 0.25, 0), size: 1.2, grow: 3, life: 3, color: "#ffc878", op: 0.25, add: true }; }); AUDIO.sfx("hum"); },
        update: function (k) { var r = O("lab").rocky; r.position.x = TX + 1.4 - Math.sin(k * 3.2) * 2.2; r.rotation.y = Math.cos(k * 3.2) * 0.8; r.userData.mode = "walk"; },
        cam: orbit(V(TX, 1.6, TZ), 12, 1.6, 0.85, -0.35, V(TX, 1.9, TZ)) },
      // five jointed legs, no face, and music
      { env: L, dur: 10, cap: 2, start: function () { var r = O("lab").rocky; r.position.set(TX + 0.4, 0.4, TZ + 1.2); r.rotation.y = -0.2; r.userData.mode = "idle"; },
        update: function (k, dt) { var s = W("lab").scene, r = O("lab").rocky; r.rotation.y = -0.2 + Math.sin(k * 9) * 0.12; r.position.y = 0.4 + Math.abs(Math.sin(k * 18)) * 0.06;
          this._t = (this._t || 0.8) + dt; if (this._t > 1.25) { this._t = 0; var ch = chords[Math.floor(Math.random() * chords.length)]; AUDIO.sfx("chord", ch);
            for (var j = 0; j < 3; j++) labelUp(s, ["♪", "♫", "♬"][j], V(TX + 0.4 + rnd(-1.2, 1.2), 1.6 + j * 0.3, TZ + 1.8), ["#ffe68a", "#9ad8ff", "#ffb0d0", "#a8ffb8"][(j + ch[0]) % 4], 1.4);
            var ring = C.glowSprite("#ffd890", 0.4, 0.8); ring.position.set(TX + 0.4, 1.0, TZ + 1.4); s.add(ring); C.tween(1.2, function (q) { ring.scale.setScalar(0.4 + q * 5); ring.material.opacity = 0.8 * (1 - q); }, function () { s.remove(ring); }); } },
        cam: h.cm([TX + 3.2, 1.5, TZ + 6.2], [TX + 1.6, 1.3, TZ + 4.6], [TX + 0.4, 1.0, TZ + 1.2], [TX + 0.4, 1.2, TZ + 1.2]) },
      // Isla does not scream: she is much too busy being amazed
      { env: L, dur: 9, cap: 3, start: function () { var I = GAME.isla; I.position.set(TX - 0.8, 0, TZ + 3.3); I.rotation.y = Math.PI; I.userData.mode = "happy";
          var r = O("lab").rocky; r.position.set(TX - 0.8, 0.4, TZ + 1.7); r.rotation.y = 0; AUDIO.sfx("star"); },
        update: function (k) { var r = O("lab").rocky; r.position.y = 0.4 + Math.abs(Math.sin(k * 12)) * 0.08; if (k > 0.45) once(this, "_s", function () { AUDIO.sfx("chord", [64, 68, 71, 76]); C.burst(W("lab").scene, V(TX - 0.8, 1.2, TZ + 2.7), { color: "#ffe68a", n: 60, speed: 2.5, grav: 0, life: 1.6 }); }); },
        cam: h.cm([TX + 3.4, 2.4, TZ + 7.6], [TX - 0.5, 1.1, TZ + 0.7], [TX - 0.8, 0.9, TZ + 2.4], [TX - 0.8, 1.05, TZ + 3.3]) },
    ];
  }, ["web", "web", "woven", "woven"]);

  // ======================================================================== 5. The Storm Warning (end of chapter 6)
  CINE.def("storm", function (h) {
    var L = h.env("lab"), WL = h.env("wetlands"), alarm = null, ph = null;
    var CR = null;
    function stormRain(s) {   // the world's rain is built for a far camera; up close it fogs the lens, so the cutscene brings its own
      var rn = O("wetlands").rain; rn.visible = false; onEnd(function () { rn.visible = true; if (CR && CR.parent) CR.parent.remove(CR); });
      if (!CR) {   // rain as thin falling streaks around the camera
        var n = 700, pos = new Float32Array(n * 6), g = new T.BufferGeometry();
        for (var q = 0; q < n; q++) { var x = rnd(-30, 30), y = rnd(-12, 24), z = rnd(-30, 30); pos.set([x, y, z, x - 0.12, y - 1.1, z], q * 6); }
        g.setAttribute("position", new T.BufferAttribute(pos, 3));
        CR = new T.LineSegments(g, new T.LineBasicMaterial({ color: "#aebccc", transparent: true, opacity: 0.38, depthWrite: false })); CR.frustumCulled = false;
        CR.userData.tick = function (t, dt) { for (var q = 0; q < n; q++) { var o = q * 6; pos[o + 1] -= 26 * dt; pos[o + 4] -= 26 * dt; pos[o] -= 3 * dt; pos[o + 3] -= 3 * dt; if (pos[o + 1] < -12) { pos[o + 1] += 36; pos[o + 4] += 36; } if (pos[o] < -30) { pos[o] += 60; pos[o + 3] += 60; } } g.attributes.position.needsUpdate = true; };
      }
      s.add(CR); FX.emit(s, 0.0001, function () { return null; });
    }
    function rainTick(dt, t) { if (CR && CR.parent) { CR.position.set(cam.position.x, cam.position.y - 8, cam.position.z); CR.userData.tick(t || 0, dt); } }
    function bolt(s, x, z) { var top = V(x, 60, z), bot = V(x + rnd(-6, 6), W("wetlands").heightAt(x, z), z + rnd(-4, 4)); var b = C.bolt(s, top, bot, "#cfe0ff", 0.4); FX.flash("#dfe8ff", 0.5, 0.55); AUDIO.sfx("thunder"); return b; }
    return [
      // a phone rings in the basement
      { env: L, dur: 8, cap: 0, start: function () { var s = W("lab").scene; O("lab").show("lunch"); h.actors(s, 6, 0, 8, Math.PI, "idle", []);
          var st = h.put("stratt", s, 4, 0, 4, 0.5, "idle"); ph = phone(); st.add(ph); onEnd(function () { if (ph.parent) ph.parent.remove(ph); });
          alarm = new T.PointLight("#ff2a2a", 0, 30, 1.4); alarm.position.set(4, 5, 2); s.add(alarm); onEnd(function () { if (alarm.parent) alarm.parent.remove(alarm); }); },
        update: function (k) { if (k < 0.4 && Math.floor(k * 12) !== this._r) { this._r = Math.floor(k * 12); if (this._r % 2 === 0) AUDIO.sfx("bell"); }
          alarm.intensity = k > 0.55 ? 2.2 * Math.max(0, Math.sin(k * 40)) : 0; },
        cam: h.cm([7.4, 1.8, 9.4], [5.6, 1.7, 6.6], [4, 1.5, 4]) },
      // a storm, heading for the Oregon wetlands, fast
      { env: WL, dur: 10, cap: 1, music: "guards", start: function () { var s = W("wetlands").scene; h.actors(s, -60, 0, -60, 0, "idle", []); GAME.isla.visible = false;
          FX.emit(s, 7, function () { return { at: V(rnd(-60, 60), rnd(10, 20), -90), v: V(rnd(-1, 1), 0, rnd(10, 16)), size: 20, grow: 34, life: 9, color: "#2a2c36", op: 0.8, drag: 0, nofog: true }; });
          stormRain(s);
          for (var i = 0; i < 18; i++) FX.puff(s, V(rnd(-60, 60), rnd(10, 20), rnd(-80, -10)), { v: V(0, 0, rnd(8, 12)), size: 28, grow: 42, life: 10, color: "#262a34", op: 0.75, drag: 0, nofog: true }); },
        update: function (k, dt) { rainTick(dt, k * 10); this._b = (this._b || 1.2) - dt; if (this._b < 0) { this._b = rnd(1.2, 2.6); bolt(W("wetlands").scene, rnd(-40, 40), rnd(-70, -30)); } FX.shake(0.02); },
        cam: function (k) { var x = 4, z = 7 - k * 3, y = W("wetlands").heightAt(x, z) + 1.6; cam.position.set(x + k * 2, y + k * 1.5, z); cam.lookAt(4 - k * 4, 6 + k * 4, -60); } },
      // Grace grabs his coat; Rocky rolls to the door
      { env: L, dur: 8, cap: 2, music: "tangled", start: function () { var s = W("lab").scene; h.actors(s, 2, 0, -2, 0, "walk", []); h.put("grace", s, 3.6, 0, -3, 0, "walk"); h.put("rocky", s, 0.4, 0, -3.4, 0, "walk"); h.put("stratt", s, 5.2, 0, -1.4, 0, "walk"); FX.clear(); },
        update: function (k) { var dz = k * 11; GAME.isla.position.z = -2 + dz; M().grace.position.z = -3 + dz * 1.05; M().rocky.position.z = -3.4 + dz * 1.1; M().stratt.position.z = -1.4 + dz; M().rocky.rotation.x = 0;
          ["isla", "grace", "rocky", "stratt"].forEach(function (id) { mode(id, "walk"); }); alarm.intensity = 2.2 * Math.max(0, Math.sin(k * 40)); },
        cam: function (k) { var z = -2 + k * 11; cam.position.set(2.6, 1.4, z + 5.2 - k * 1.2); cam.lookAt(2.4, 1.0, z - 1); } },
      // over a sea of dark firs, under clouds the color of bruises
      { env: WL, dur: 10, cap: 3, music: "woven", start: function () { var s = W("wetlands").scene, hc = heli(); stormRain(s); s.add(hc); hc.visible = true; onEnd(function () { if (hc.parent) hc.parent.remove(hc); }); FX.clear();
          for (var i = 0; i < 26; i++) FX.puff(s, V(rnd(-80, 80), rnd(26, 38), rnd(-80, 60)), { v: V(rnd(-1, 1), 0, rnd(-1, 1)), size: 26, grow: 36, life: 12, color: "#30343f", op: 0.55, drag: 0, nofog: true }); AUDIO.sfx("whoosh"); },
        update: function (k, dt) { rainTick(dt, k * 10); var hc = heli(); hc.position.set(-30 + k * 34, 20 - k * 8, 46 - k * 40); hc.rotation.set(0.12, Math.atan2(34, -40), Math.sin(k * 6) * 0.05);
          hc.userData.rot.rotation.y += dt * 28; hc.userData.tail.rotation.x += dt * 30; hc.userData.blink.material.opacity = Math.sin(k * 60) > 0 ? 0.9 : 0.1;
          this._b = (this._b || 2) - dt; if (this._b < 0) { this._b = rnd(1.6, 3); bolt(W("wetlands").scene, hc.position.x + rnd(-30, 30), hc.position.z - rnd(20, 50)); }
          this._w = (this._w || 0) - dt; if (this._w < 0) { this._w = 0.5; AUDIO.sfx("tap"); } },
        cam: function (k) { var hc = heli(); cam.position.set(hc.position.x - 8 + k * 2, hc.position.y + 3.5, hc.position.z + 14 - k * 4); cam.lookAt(hc.position.x + 4, hc.position.y - 4, hc.position.z - 14); } },
    ];
  }, ["web", "guards", "tangled", "woven"]);

  // ======================================================================== 6. The Admiral Arrives (end of chapter 7)
  CINE.def("voss", function (h) {
    var J = h.env("jpl"), car = null, van = null, A = null;
    function setup() {
      var s = W("jpl").scene, o = O("jpl");
      K.retime(W("jpl"), { top: "#6a7a98", mid: "#c8c8d0", bot: "#e8e4dc", stars: 0, hemi: 0.7, sunI: 0.9, sunC: "#f0e8d8", fog: "#c8ccd4", sunSize: 0.6 });
      o.rainG.visible = false; o.partyG.visible = false;
      if (!car) { car = K.car({ color: "#16161a", convertible: true }); van = K.car({ color: "#e8e8ec" }); van.scale.set(1.15, 1.35, 1.25); }
      s.add(car); s.add(van);
      onEnd(function () { if (car.parent) car.parent.remove(car); if (van.parent) van.parent.remove(van); o.sets.gate.enter(); });
    }
    return [
      // a shiny black convertible roars into the parking lot
      { env: J, dur: 8, cap: 0, start: function () { setup(); var s = W("jpl").scene; h.actors(s, -40, 0, 40, 0, "idle", []); GAME.isla.visible = false; car.rotation.y = -Math.PI / 2; van.position.set(80, 0, 13); van.rotation.y = -Math.PI / 2; AUDIO.sfx("engine");
          FX.emit(s, 34, function () { return car.position.x > 21.5 ? { at: V(car.position.x + 2, 0.3, car.position.z + rnd(-1, 1)), v: V(rnd(2, 5), rnd(0.6, 1.4), rnd(-1, 1)), size: 0.6, grow: 3.2, life: 1.6, color: "#d8ccb8", op: 0.5 } : null; }); },
        update: function (k) { var q = C.easeOut(Math.min(1, k / 0.75)); car.position.set(70 - q * 49, 0, 13); car.rotation.z = k > 0.6 && k < 0.8 ? Math.sin(k * 60) * 0.015 : 0;
          if (k > 0.72) once(this, "_s", function () { AUDIO.sfx("honk"); FX.shake(0.15); C.burst(W("jpl").scene, V(22, 0.4, 13), { color: "#d8ccb8", n: 80, speed: 5, normal: true, grav: 2, life: 1.4, size: 0.9 }); }); },
        cam: function (k) { cam.position.set(13.4 + k * 0.8, 0.5, 11.4); cam.lookAt(car.position.x, 0.8, 13); } },
      // two rows of gleaming buttons; a frown that could curdle milk
      { env: J, dur: 8, cap: 1, music: "guards", start: function () { var s = W("jpl").scene, v = h.put("voss", s, 20.4, 0, 11.0, Math.PI - 0.15, "idle"); AUDIO.sfx("rumble"); },
        update: function (k) { if (k > 0.65) once(this, "_g", function () { var s = W("jpl").scene, g = C.glowSprite("#fff4c0", 0.1, 1); g.position.set(20.33, 0.95 * 1.32 + 0.15, 11.25); s.add(g); AUDIO.sfx("flash");
          C.tween(0.6, function (q) { g.scale.setScalar(Math.sin(q * Math.PI) * 0.8); }, function () { s.remove(g); }); }); },
        cam: h.cm([20.6, 0.25, 7.8], [20.6, 1.25, 8.8], [20.4, 0.35, 11], [20.4, 1.7, 11]) },
      // a whole battalion of aides, and one very nervous coffee
      { env: J, dur: 9.5, cap: 2, start: function () { var s = W("jpl").scene; A = aides(); van.position.set(28, 0, 13);
          A.forEach(function (a, i) { putX(a, s, 29.5 + (i >> 1) * 1.5, 0, 11.6 + (i % 2) * 2.2, -Math.PI / 2, "walk"); });
          onEnd(function () { A.forEach(function (a) { if (a.parent) a.parent.remove(a); }); });
          M().voss.position.set(20.4, 0, 11.6); M().voss.rotation.y = -Math.PI / 2; mode("voss", "walk"); AUDIO.sfx("crowd"); },
        update: function (k, dt) { var s = W("jpl").scene;
          M().voss.position.x = 20.4 - k * 9;
          A.forEach(function (a, i) { a.position.x = 29.5 + (i >> 1) * 1.5 - k * 15; a.userData.mode = "walk"; if (a.userData.coffee) { a.userData.coffee.rotation.z = Math.sin(k * 40) * 0.35; } });
          this._p = (this._p || 0) - dt; if (this._p < 0) { this._p = 0.7; var a = A[Math.floor(Math.random() * A.length)]; C.burst(s, a.position.clone().add(V(0, 1.1, 0)), { color: "#ffffff", n: 6, speed: 2, normal: true, grav: 1.2, life: 1.6, size: 0.5 }); AUDIO.sfx("scribble"); }
          if (k > 0.6) once(this, "_c", function () { var c = A[5]; C.burst(s, c.position.clone().add(V(0.2, 0.9, 0)), { color: "#6a4a2a", n: 30, speed: 2.5, normal: true, grav: 6, life: 1, size: 0.25 }); AUDIO.sfx("splat"); }); },
        cam: function (k) { var x = 22 - k * 9; cam.position.set(x + 1, 1.8 + k * 1.5, 4.4 - k * 1.4); cam.lookAt(x + 3, 0.9, 12.4); } },
    ];
  }, ["guards", "guards", "mischief"]);

  // ======================================================================== 7. The Thimble (end of chapter 8)
  CINE.def("shuttle", function (h) {
    var Co = h.env("cosmo"), S = h.env("space"), sh = null, sp = null;
    var PAD = V(0, 0.8, -66), SC = 2.4, BASEY = 0.8 + 2.3 * SC;
    function padShuttle() {
      var s = W("cosmo").scene; if (!sh) { sh = CAST.buildShuttle(); sh.scale.setScalar(SC); sh.rotation.x = -Math.PI / 2; }
      s.add(sh); sh.position.set(0, BASEY, -66); sh.userData.flame.visible = false; O("cosmo").rocket.visible = false;
      onEnd(function () { if (sh.parent) sh.parent.remove(sh); O("cosmo").rocket.visible = true; });
    }
    return [
      // a small white shuttle on the pad, steaming in the cold
      { env: Co, dur: 9, cap: 0, start: function () { padShuttle(); var s = W("cosmo").scene; h.actors(s, -60, 0, 60, 0, "idle", []); GAME.isla.visible = false;
          FX.emit(s, 10, function () { return { at: V(rnd(-3, 3), 1.4, -66 + rnd(-3, 3)), v: V(rnd(-2, 2), rnd(0.5, 1.5), rnd(-2, 2)), size: 2, grow: 7, life: 4, color: "#eef2fa", op: 0.35, rise: 0.4 }; }); },
        cam: h.cm([34, 2.6, -24], [16, 9, -42], [0, 6, -66], [0, 9, -66]) },
      // "I've been to space twice. I don't recommend the first time."
      { env: Co, dur: 8.5, cap: 1, start: function () { var s = W("cosmo").scene; GAME.isla.visible = true; h.actors(s, 4.4, 0.8, -57.6, Math.PI + 0.4, "idle", []); h.put("grace", s, 6.0, 0.8, -58.2, Math.PI + 0.5, "idle"); },
        update: function (k) { var I = GAME.isla, G = M().grace; mode("grace", k > 0.45 ? "happy" : "idle"); faceTo(I, G.position.x, G.position.z); faceTo(G, I.position.x, I.position.z); I.rotation.y -= 0.6; G.rotation.y += 0.6; },
        cam: h.cm([5.6, 1.7, -53.0], [5.4, 1.6, -54.6], [5.2, 1.3, -58.2], [5.2, 1.4, -58.4]) },
      // the engines thrum; the ground shakes; and up
      { env: Co, dur: 9, cap: 2, music: "show", start: function () { var s = W("cosmo").scene; h.actors(s, -60, 0, 60, 0, "idle", []); GAME.isla.visible = false; FX.clear();
          var g = this._g = C.glowSprite("#ffb050", 1, 0.95); g.position.set(0, 2, -66); s.add(g); onEnd(function () { if (g.parent) g.parent.remove(g); });
          var L = this._L = new T.PointLight("#ffa040", 0, 120, 1.2); L.position.set(0, 4, -60); s.add(L); onEnd(function () { if (L.parent) L.parent.remove(L); });
          this._e = FX.emit(s, 0, function () { var a = Math.random() * 6.28, sp = rnd(7, 15); return { at: V(Math.cos(a) * 3, 1.6, -66 + Math.sin(a) * 3), v: V(Math.cos(a) * sp, rnd(0.6, 3), Math.sin(a) * sp), size: rnd(4, 6), grow: rnd(14, 22), life: 5, color: "#fff0e0", fadeTo: "#a8a8b0", op: 0.85, drag: 0.6, rise: 0.6 }; }); },
        update: function (k) { var go = Math.max(0, (k - 0.15) / 0.85);
          if (k > 0.1) once(this, "_i", function () { AUDIO.sfx("launch"); FX.flash("#ffd8a0", 0.9, 0.5); sh.userData.flame.visible = true; });
          this._e.rate = k > 0.1 ? 60 : 0; this._g.scale.setScalar(k > 0.1 ? 40 + Math.sin(k * 90) * 4 : 1); this._L.intensity = k > 0.1 ? 6 + Math.sin(k * 70) * 1.5 : 0;
          sh.position.y = BASEY + Math.pow(go, 2.4) * 70; sh.userData.flame.scale.set(1 + Math.sin(k * 80) * 0.1, 1 + Math.sin(k * 80) * 0.1, 1.4 + Math.sin(k * 50) * 0.3);
          FX.shake(k > 0.1 ? 0.4 * (1 - k * 0.6) : 0); },
        cam: function (k) { cam.position.set(50, 3, -20); cam.lookAt(0, 8 + Math.pow(Math.max(0, (k - 0.15) / 0.85), 2.4) * 62, -66); } },
      // Earth falls away below them, blue and white and very small
      { env: S, dur: 9, cap: 2, look: { bloom: 0.9, vig: 0.5 }, start: function () { var o = O("space"); FX.clear(); o.sun.userData.setDim(1); o.aeolus.visible = o.rocket.visible = false; sp = o.shuttle; sp.visible = true; sp.rotation.set(-Math.PI / 2, 0, 0); sp.userData.flame.visible = true; },
        update: function (k) { var a = V(6, 2, 20), b = V(30, 70, 120), q = C.easeOut(k); sp.position.copy(a.clone().lerp(b, q)); sp.lookAt(a.clone().lerp(b, Math.min(1, q + 0.05)).add(V(0, 0, 0.01))); sp.rotateZ(k * 1.4); },
        cam: function (k) { var p = sp.position; cam.position.set(p.x + 4, p.y + 4 + k * 3, p.z + 11 + k * 6); cam.lookAt(p.x - 2, p.y - 6 - (1 - k) * 6, p.z - 10); } },
      // three days later: the Moon, and the white domes of the lunar base
      { env: S, dur: 9.5, cap: 3, music: "web", start: function () { moonDomes(); sp.visible = true; sp.userData.flame.visible = false; },
        update: function (k) { var mn = O("space").moon.position, p = V(100, 28, -170).lerp(V(136, 31, -219), C.ease(k)); sp.position.copy(p.clone().lerp(mn, 0.07)); sp.lookAt(mn); },
        cam: function (k) { var mn = O("space").moon.position; cam.position.copy(V(97, 29.5, -165).lerp(V(132, 32.5, -214), C.ease(k))); cam.lookAt(mn); } },
    ];
  }, ["snow", "home", "show", "show", "web"]);

  // ======================================================================== 8. The Bullseye (end of chapter 9)
  CINE.def("bullseye", function (h) {
    var Mo = h.env("moon"), o = null;
    function ring(s, at, color) { var r = new T.Mesh(new T.RingGeometry(0.8, 1.2, 48), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.copy(at); s.add(r);
      C.tween(1.8, function (q) { r.scale.setScalar(1 + q * 26); r.material.opacity = 0.9 * (1 - q); }, function () { s.remove(r); }); }
    return [
      // Probe A drifts wide, wider, into the cemetery
      { env: Mo, dur: 9, cap: 0, start: function () { o = O("moon"); var s = W("moon").scene; var Wm = W("moon"); try { if (Wm.stages[1].done) Wm.stages[1].done(); if (Wm.stages[3].reset) Wm.stages[3].reset(); } catch (e) { console.error(e); } h.actors(s, 0, 0, -11.6, Math.PI, "idle", ["stratt", "grace", "rocky", "voss"]); o.setFlight(0.42);
          o.probeA.userData.flame.material.opacity = 0.9; o.probeB.userData.flame.material.opacity = 0; onEnd(function () { o.setFlight(1); o.probeA.userData.flame.material.opacity = 0; o.probeB.userData.flame.material.opacity = 0; }); },
        update: function (k) { var f = Math.min(1, 0.42 + k * 0.75); o.setFlight(f); o.probeB.position.copy(o.bez(o.pathB, 0.42));
          if (f >= 1) once(this, "_l", function () { var p = o.probeA.position; o.probeA.userData.flame.material.opacity = 0; C.burst(W("moon").scene, p.clone(), { color: "#a8a8b0", n: 160, speed: 6, normal: true, grav: 1.6, life: 2.4, size: 1.1 }); AUDIO.sfx("rumble"); FX.shake(0.2); });
          else if (Math.random() < 0.6) FX.puff(W("moon").scene, o.probeA.position, { size: 0.5, grow: 1.6, life: 1.8, color: "#ffb0a0", add: true, op: 0.6 }); },
        cam: function (k) { var p = o.probeA.position; cam.position.set(p.x - 9 + k * 2, p.y + 4, p.z + 12); cam.lookAt(p); } },
      // Probe B, in a perfect curve, right into the middle of the indigo crater
      { env: Mo, dur: 9.5, cap: 1, music: "show", start: function () { o.setFlight(0.3); o.probeB.userData.flame.material.opacity = 0.9; o.probeA.position.copy(o.pathA[2]); },
        update: function (k) { var f = Math.min(1, 0.3 + k * 0.85); o.setFlight(f); o.probeA.position.copy(o.pathA[2]);
          if (f < 1 && Math.random() < 0.7) FX.puff(W("moon").scene, o.probeB.position, { size: 0.5, grow: 1.8, life: 2, color: "#9ad8ff", add: true, op: 0.7 });
          if (f >= 1) once(this, "_l", function () { var s = W("moon").scene, at = V(o.CRX, o.hFn(o.CRX, o.CRZ) + 0.2, o.CRZ); o.probeB.userData.flame.material.opacity = 0;
            C.burst(s, at, { color: "#b8a8ff", n: 260, speed: 9, normal: true, grav: 1.4, life: 2.8, size: 1.3 }); ring(s, at, "#8a6aff"); ring(s, at.clone().add(V(0, 0.1, 0)), "#ffffff");
            FX.flash("#ffffff", 0.8, 0.7); AUDIO.sfx("rumble"); AUDIO.sfx("fanfare"); FX.shake(0.5); }); },
        cam: function (k) { var c = V(o.CRX + 16, 0, o.CRZ + 15); c.y = o.hFn(c.x, c.z) + 2.4; cam.position.copy(c); cam.lookAt(V(o.CRX, 2, o.CRZ).lerp(o.probeB.position, 0.55 * (1 - k))); } },
      // the whole base explodes with cheering
      { env: Mo, dur: 9.5, cap: 2, music: "show", start: function () { var s = W("moon").scene; h.actors(s, 0, 0, -11.6, 0, "cheer", ["stratt", "grace", "rocky", "voss"]); ["stratt", "grace", "voss"].forEach(function (id) { mode(id, "cheer"); }); AUDIO.sfx("crowd"); },
        update: function (k, dt) { var s = W("moon").scene; M().rocky.rotation.y += dt * 9; mode("isla", "cheer");
          this._f = (this._f || 0) - dt; if (this._f < 0) { this._f = rnd(0.35, 0.7); var at = V(rnd(-14, 14), rnd(12, 20), rnd(-24, -4)), col = ["#ffd84a", "#ff7ab8", "#7ab8ff", "#7ae0a0", "#c8a8ff"][Math.floor(Math.random() * 5)];
            C.burst(s, at, { color: col, n: 90, speed: 9, grav: 2, life: 1.8, size: 0.8 }); AUDIO.sfx(Math.random() < 0.5 ? "pop" : "star"); }
          if (Math.random() < 0.3) C.burst(s, V(rnd(-3, 3), 3.5, -11.6 + rnd(-2, 2)), { color: ["#ffd84a", "#ff7ab8", "#7ab8ff"][Math.floor(Math.random() * 3)], n: 4, speed: 2, normal: true, grav: 3, life: 2, size: 0.3 }); },
        cam: orbit(V(0, 1.2, -11.6), 8.5, 1.8, -0.7, 0.7, V(0, 2.4, -12.6)) },
      // "Moon dust," said Stratt, inside a dome. Nobody argued.
      { env: Mo, dur: 8.5, cap: 3, start: function () { var st = M().stratt; mode("stratt", "idle"); var e = O("moon").earth.position, d = V(-e.x, 0, -e.z).normalize(); this._d = d; st.rotation.y = Math.atan2(d.x, d.z); },
        update: function (k, dt) { var st = M().stratt, s = W("moon").scene; if (k > 0.55) mode("stratt", "happy");
          this._t = (this._t || 0) - dt; if (this._t < 0 && k < 0.6) { this._t = 0.6; var tr = C.glowSprite("#9ad8ff", 0.06, 0.9), p = st.position.clone().add(V(0, 1.38, 0)).addScaledVector(this._d, 0.22).add(V((Math.random() < 0.5 ? -1 : 1) * 0.09, 0, 0)); tr.position.copy(p); s.add(tr);
            C.tween(1, function (q) { tr.position.y = p.y - q * 0.5; tr.material.opacity = 0.9 * (1 - q); }, function () { s.remove(tr); }); } },
        cam: function (k) { var st = M().stratt, d = this._d || V(0, 0, 1); cam.position.copy(st.position).addScaledVector(d, 2.6 - k * 0.7).add(V(0.3, 0.8, 0)); cam.lookAt(st.position.x - d.x * 2, st.position.y + 1.9 + k * 0.4, st.position.z - d.z * 2); } },
    ];
  }, ["show", "show", "show", "home"]);

  // ======================================================================== 9. Aeolus Launches (end of chapter 10)
  CINE.def("launch", function (h) {
    var Co = h.env("cosmo"), S = h.env("space"), rk = null, y0 = 0.8, sc = 2.3, RH = 0;
    return [
      // before dawn: the rocket, in a cloud of frozen breath, lit like a lighthouse
      { env: Co, dur: 9, cap: 0, start: function () { rk = O("cosmo").rocket; rk.position.set(0, y0, -66); rk.userData.flame.visible = false; rk.visible = true; var s = W("cosmo").scene; h.actors(s, 0, 0, -17, Math.PI, "idle", ["stratt", "grace", "rocky", "voss"]);
          onEnd(function () { rk.position.set(0, y0, -66); rk.userData.flame.visible = false; });
          FX.emit(s, 9, function () { return { at: V(rnd(-4, 4), rnd(1, 8), -66 + rnd(-4, 4)), v: V(rnd(-1.5, 1.5), rnd(0.2, 1), rnd(-1.5, 1.5)), size: 3, grow: 9, life: 5, color: "#e8eef8", op: 0.3 }; }); },
        cam: h.cm([-44, 3, -16], [-26, 12, -38], [0, 14, -66], [0, 20, -66]) },
      // "Ignition," said Engineer Bek
      { env: Co, dur: 8, cap: 1, start: function () { var s = W("cosmo").scene; var g = this._g = C.glowSprite("#ff9a40", 1, 0.9); g.position.set(0, 2, -64); s.add(g); onEnd(function () { if (g.parent) g.parent.remove(g); }); AUDIO.sfx("tick"); },
        update: function (k) { this._g.scale.setScalar(k > 0.7 ? (k - 0.7) * 200 : 0.1); if (k > 0.72) { once(this, "_i", function () { AUDIO.sfx("launch"); FX.flash("#ffb060", 1.2, 0.35); rk.userData.flame.visible = true; }); FX.shake(0.12); } },
        cam: h.cm([0.4, 3.2, -10.4], [0.2, 3.0, -12.6], [0, 7, -66], [0, 10, -66]) },
      // fire blooms; slowly, then faster, Aeolus climbs
      { env: Co, dur: 10, cap: 2, music: "show", start: function () { var s = W("cosmo").scene; rk.userData.flame.visible = true;
          var g = this._g = C.glowSprite("#ffb050", 50, 0.9); g.position.set(0, 3, -66); s.add(g); onEnd(function () { if (g.parent) g.parent.remove(g); });
          var L = this._L = new T.PointLight("#ffa040", 7, 160, 1.1); L.position.set(0, 6, -58); s.add(L); onEnd(function () { if (L.parent) L.parent.remove(L); });
          FX.emit(s, 46, function () { var a = Math.random() * 6.28, v = rnd(6, 14); return { at: V(Math.cos(a) * 4, 1.8, -66 + Math.sin(a) * 4), v: V(Math.cos(a) * v, rnd(0.5, 3), Math.sin(a) * v), size: rnd(4, 6), grow: rnd(14, 22), life: 5, color: "#fff0dc", fadeTo: "#9a9aa4", op: 0.85, drag: 0.55, rise: 0.8 }; });
          FX.emit(s, 22, function () { return { at: V(rnd(-2, 2), rk.position.y - 2, -66 + rnd(-2, 2)), v: V(rnd(-1, 1), rnd(-6, -2), rnd(-1, 1)), size: 4, grow: 10, life: 1.4, color: "#ffc070", add: true, op: 0.8 }; }); },
        update: function (k) { var go = Math.max(0, (k - 0.25) / 0.75); rk.position.y = y0 + Math.pow(go, 2.6) * 60; RH = rk.position.y;
          rk.userData.flame.scale.set(1 + Math.sin(k * 90) * 0.12, 1.2 + Math.sin(k * 60) * 0.3 + go, 1 + Math.sin(k * 90) * 0.12);
          this._g.scale.setScalar(50 + Math.sin(k * 80) * 6); this._g.position.y = 3 + rk.position.y * 0.3; this._L.intensity = 7 + Math.sin(k * 70) * 2; FX.shake(0.5 * (1 - k * 0.5)); },
        cam: function (k) { cam.position.set(62, 3 + k * 3, -18); cam.lookAt(0, 14 + RH * 0.9, -66); } },
      { env: Co, dur: 8, cap: 2, start: function () { var s = W("cosmo").scene; this._tr = FX.emit(s, 40, function () { return { at: V(rnd(-1, 1), rk.position.y - 3, -66 + rnd(-1, 1)), v: V(rnd(-1, 1), rnd(-4, -1), rnd(-1, 1)), size: 2.5, grow: 9, life: 6, color: "#fff0e0", fadeTo: "#b8bcc8", op: 0.75, drag: 0.8 }; }); },
        update: function (k) { rk.position.y = 61 + Math.pow(k, 1.7) * 240; rk.userData.flame.scale.set(1.1, 2.2, 1.1); },
        cam: function (k) { cam.position.set(-70, 6 + k * 30, 30); cam.lookAt(0, rk.position.y, -66); } },
      // up through the clouds, past the blue, into the black
      { env: S, dur: 10, cap: 3, look: { bloom: 0.9, vig: 0.5 }, start: function () { var o = O("space"); FX.clear(); o.shuttle.visible = false; o.sun.userData.setDim(1);
          var r = o.rocket; r.visible = true; r.scale.setScalar(1); r.position.set(0, -6, 0); r.rotation.set(0, 0, -0.4); r.userData.flame.visible = true;
          var a = o.aeolus; a.visible = false; a.scale.setScalar(0.9);
          FX.emit(W("space").scene, 30, function () { return r.userData.flame.visible ? { at: V(0, -1.5, 0).applyEuler(r.rotation).add(r.position), v: V(rnd(-0.5, 0.5), rnd(-1, -0.2), rnd(-0.5, 0.5)), size: 1.2, grow: 4, life: 2, color: "#ffc070", add: true, op: 0.6 } : null; }); },
        update: function (k) { var o = O("space"), r = o.rocket, a = o.aeolus, up = V(0, 1, 0).applyEuler(r.rotation);
          r.position.copy(V(0, -6, 0).addScaledVector(up, Math.min(k, 0.55) * 60 + Math.max(0, k - 0.55) * 12));
          if (k > 0.55) { once(this, "_sep", function () { a.visible = true; FX.flash("#ffffff", 0.6, 0.6); AUDIO.sfx("whoosh"); AUDIO.sfx("flash"); r.userData.flame.visible = false; C.burst(W("space").scene, r.position.clone().addScaledVector(up, 14), { color: "#fff4c8", n: 120, speed: 8, grav: 0, life: 1.6 }); });
            a.position.copy(r.position).addScaledVector(up, 15 + (k - 0.55) * 70); a.lookAt(o.sun.position); r.rotation.z = -0.4 - (k - 0.55) * 0.6; } },
        cam: function (k) { var r = O("space").rocket.position; cam.position.set(20 - k * 4, 4 + k * 16, 38 - k * 4); cam.lookAt(r.x * 0.7, r.y - 6 + k * 6, r.z); } },
    ];
  }, ["snow", "web", "show", "show", "woven"]);

  // ======================================================================== 10. The Sun Comes Back (end of chapter 11)
  CINE.def("sunrise", function (h) {
    var S = h.env("space"), H = h.env("home"), J = h.env("jpl"), o = null, AP = null, dim = 1;
    function sunPos() { return O("space").sun.position; }
    return [
      // past Venus: the golden shield spreads; the tanks open; green sparks drift out
      { env: S, dur: 10, cap: 0, look: { bloom: 1.0, vig: 0.5 }, start: function () { o = O("space"); FX.clear(); o.rocket.visible = o.shuttle.visible = false; dim = 1; o.sun.userData.setDim(1);
          var sp = sunPos(); AP = sp.clone().add(V(80, 6, 110)); var a = o.aeolus; a.visible = true; a.scale.setScalar(1.4); a.position.copy(AP); a.lookAt(sp);
          o.spores.visible = true; o.spores.position.copy(AP); o.spores.scale.setScalar(0.05); onEnd(function () { o.spores.visible = false; o.spores.scale.setScalar(1); o.sun.userData.setDim(1); });
          var dir = sp.clone().sub(AP).normalize();
          FX.emit(W("space").scene, 34, function () { var t = V(0, 0, -1.05).applyQuaternion(a.quaternion).multiplyScalar(1.4).add(a.position); return { at: t, v: dir.clone().multiplyScalar(rnd(4, 10)).add(V(rnd(-2, 2), rnd(-2, 2), rnd(-2, 2))), size: 0.5, grow: 1.6, life: 5, color: "#7aff9a", add: true, op: 0.9, drag: 0 }; });
          AUDIO.sfx("swell"); },
        update: function (k) { o.spores.scale.setScalar(0.05 + k * 1.2); o.spores.position.copy(AP).addScaledVector(sunPos().clone().sub(AP).normalize(), k * 14); o.aeolus.userData.tank.material.emissiveIntensity = 0.8 + Math.sin(k * 30) * 0.4; },
        cam: function (k) { cam.position.copy(AP).add(V(9 - k * 5, 3 + k, 9 - k * 2)); cam.lookAt(AP.clone().lerp(sunPos(), 0.12 + k * 0.1)); } },
      // over the months, the Taumoeba spread through the Astrophage, patch by patch
      { env: S, dur: 10, cap: 1, start: function () { FX.clear(); var sp = sunPos(); o.spores.visible = false;
          FX.emit(W("space").scene, 22, function () { var d = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); if (d.z < -0.2) d.z = -d.z; return { at: sp.clone().addScaledVector(d, 41), v: d.clone().multiplyScalar(1.5), size: 3, grow: 9, life: 3, color: "#7aff9a", add: true, op: 0.75, drag: 0 }; }); },
        update: function (k) { dim = 1 - k * 0.45; o.sun.userData.setDim(dim); },
        cam: function (k) { var sp = sunPos(), a = -0.5 + k * 0.9; cam.position.set(sp.x + Math.sin(a) * 125, sp.y + 18 - k * 10, sp.z + Math.cos(a) * 125); cam.lookAt(sp); } },
      // and slowly, one week at a time, the sun grew bright again
      { env: S, dur: 10, cap: 2, look: { bloom: 1.3, vig: 0.4, warm: 0.08 }, start: function () { this._w = 0; },
        update: function (k) { dim = 0.55 * (1 - C.ease(k)); o.sun.userData.setDim(dim); var w = Math.floor(k * 7) + 1;
          if (w !== this._w && k < 0.92) { this._w = w; labelUp(W("space").scene, "WEEK " + (w * 3), sunPos().clone().add(V(-50 + w * 14, 58, 60)), "#fff4c8", 22); AUDIO.sfx("bell"); }
          if (k > 0.9) once(this, "_f", function () { FX.flash("#ffffff", 1.6, 1); AUDIO.sfx("fanfare"); }); },
        cam: function (k) { var sp = sunPos(); cam.position.set(sp.x + 20, sp.y + 10, sp.z + 130 + k * 80); cam.lookAt(sp); } },
      // in Scottsdale, the frost melted off the cactus
      { env: H, dur: 8.5, cap: 3, music: "home", start: function () { FX.clear(); var Hw = W("home"), s = Hw.scene, P = parents(); O("home").setTime("day");
          h.actors(s, -1, 0, 9.4, 0, "happy", []); putX(P.mom, s, 0.6, 0, 9.8, 0.2, "happy"); putX(P.dad, s, -2.6, 0, 9.8, -0.2, "happy");
          onEnd(function () { [P.mom, P.dad].forEach(function (p) { if (p.parent) p.parent.remove(p); }); O("home").setTime("morning"); });
          FX.emit(s, 18, function () { return { at: V(rnd(-14, 10), rnd(0.1, 1.2), rnd(2, 16)), v: V(0, rnd(0.4, 1), 0), size: 0.25, grow: 0.05, life: 1.6, color: "#ffffff", add: true, op: 0.8, drag: 0 }; }); },
        cam: h.cm([-1, 0.6, 14.4], [-1, 2.4, 13.2], [-1, 1.6, 9], [-1, 6, 0]) },
      // in Pasadena, the rain stopped
      { env: J, dur: 7.5, cap: 3, start: function () { var Jw = W("jpl"), o2 = O("jpl"); o2.sets.party.enter(); o2.partyG.visible = false; h.actors(Jw.scene, -40, 0, 40, 0, "idle", []); GAME.isla.visible = false; onEnd(function () { o2.sets.gate.enter(); GAME.isla.visible = true; }); AUDIO.sfx("crowd"); },
        cam: h.cm([6, 1.2, 22], [3, 5, 26], [-6, 2, 4], [-4, 9, -30]) },
      // everywhere on Earth, people turned their faces up, and felt warm
      { env: S, dur: 8.5, cap: 3, look: { bloom: 1.1, vig: 0.4, warm: 0.06 }, start: function () { GAME.isla.visible = true; o.aeolus.visible = false; o.sun.userData.setDim(0); },
        cam: h.cm([60, 6, 120], [30, 30, 170], [0, -60, 0], [-80, -30, -120]) },
    ];
  }, ["web", "woven", "show", "home", "home", "goodbye"]);

  // ======================================================================== 11. How Was Math Camp? (the end)
  CINE.def("finale", function (h) {
    var L = h.env("lab"), R = h.env("road"), TX = 10, TZ = -8.5, pol = null, rt = null;
    return [
      // a Polaroid: Isla, Grace, and Rocky's leg against the glass
      { env: L, dur: 10, cap: 0, music: "home", start: function () { var s = W("lab").scene, o = O("lab"); o.show("meet");
          h.actors(s, TX - 1.4, 0, TZ + 3.3, 0, "happy", []); h.put("grace", s, TX - 2.7, 0, TZ + 3.4, 0.15, "happy"); h.put("stratt", s, TX + 0.6, 0, TZ + 3.6, -0.2, "idle");
          o.rocky.position.set(TX - 1.6, 0.4, TZ + 2.1); o.rocky.rotation.y = 0; onEnd(function () { o.rocky.position.set(TX + 1.4, 0.4, TZ + 0.4); if (pol && pol.parent) pol.parent.remove(pol); if (rt) { rt.dispose(); rt = null; } pol = null; }); },
        update: function (k) { var s = W("lab").scene, self = this;
          [0.1, 0.25, 0.4].forEach(function (t, i) { if (k > t) once(self, "_n" + i, function () { labelUp(s, String(3 - i), V(TX - 1.4, 2.6, TZ + 4.2), "#ffe68a", 2.2); AUDIO.sfx("tick"); }); });
          if (k > 0.55) once(this, "_snap", function () { rt = snapshot(s); AUDIO.sfx("shutter"); FX.flash("#ffffff", 0.9, 1); pol = polaroid(rt); s.add(pol); });
          if (pol) { var q = Math.min(1, (k - 0.55) / 0.45), f = V(); cam.getWorldDirection(f);
            pol.position.copy(cam.position).addScaledVector(f, C.lerp(0.6, 1.35, C.easeOut(q))).add(V(0, C.lerp(-0.9, 0, C.easeOut(q)), 0)); pol.quaternion.copy(cam.quaternion); pol.rotateZ(0.08 - q * 0.04);
            pol.userData.img.material.color.setScalar(Math.min(1, q * 0.5)); } },
        cam: h.cm([TX - 1.4, 1.35, TZ + 9.2], [TX - 1.4, 1.3, TZ + 8.6], [TX - 1.4, 1.15, TZ + 3]) },
      // ... taped to her math notebook. Then her parents, in the doorway, grinning
      { env: L, dur: 9.5, cap: 1, start: function () { var s = W("lab").scene, P = parents(); putX(P.mom, s, 4.2, 0, 8.4, Math.PI, "idle"); putX(P.dad, s, 2.6, 0, 8.6, Math.PI, "idle"); P.mom.visible = P.dad.visible = false;
          onEnd(function () { [P.mom, P.dad].forEach(function (p) { if (p.parent) p.parent.remove(p); }); }); },
        update: function (k) { var P = parents(), s = W("lab").scene;
          if (pol) { var q = Math.min(1, k / 0.4), f = V(); cam.getWorldDirection(f); pol.position.copy(cam.position).addScaledVector(f, 1.35).add(V(0, -q * 1.4, 0)); pol.quaternion.copy(cam.quaternion); pol.rotateZ(0.04); pol.userData.img.material.color.setScalar(Math.min(1, 0.5 + k)); }
          if (k > 0.4) once(this, "_m", function () { [P.mom, P.dad].forEach(function (p) { p.visible = true; C.burst(s, p.position.clone().add(V(0, 1.2, 0)), { color: "#ffe68a", n: 90, speed: 4, grav: 0, life: 1.6 }); }); AUDIO.sfx("star"); P.mom.userData.mode = P.dad.userData.mode = "happy"; });
          if (k > 0.55) { var I = GAME.isla; h.walk(I, V(TX - 1.4, 0, TZ + 3.3), V(4.6, 0, 6.6), (k - 0.55) / 0.4); } },
        cam: h.cm([TX - 1.4, 1.3, TZ + 8.6], [12, 3.2, 12.4], [TX - 1.4, 1.2, TZ + 3], [3.6, 1.2, 7.4]) },
      // "So," said Dad. "How was math camp?"
      { env: L, dur: 7, cap: 2, start: function () { var I = GAME.isla, P = parents(); if (pol && pol.parent) pol.parent.remove(pol); I.position.set(3.4, 0, 6.8); faceTo(I, 2.6, 8.6); I.userData.mode = "idle"; faceTo(P.dad, 3.4, 6.8); P.dad.userData.mode = "idle"; faceTo(P.mom, 3.4, 6.8); },
        cam: h.cm([0.6, 1.25, 4.9], [1.2, 1.2, 5.6], [3.1, 1.05, 7.8]) },
      // home again, at sunset: the sun, bright and warm
      { env: R, dur: 10, cap: 3, music: "goodbye", start: function () { var s = W("road").scene, car = O("road").car; O("road").setTime("sunset"); s.add(GAME.isla); GAME.isla.visible = false; car.position.set(-1.8, 0, 30);
          FX.emit(s, 14, function () { return { at: V(0.5, 0.35, 2.3).applyEuler(car.rotation).add(car.position), v: V(rnd(-0.3, 0.3), rnd(0.2, 0.6), rnd(-0.3, 0.3)), size: 0.3, grow: 1.4, life: 1.8, color: "#e8c8b0", op: 0.3 }; }); onEnd(function () { GAME.isla.visible = true; }); },
        update: function (k) { O("road").car.position.z = 30 - k * 120; },
        cam: function (k) { var c = O("road").car.position; cam.position.set(c.x - 6 + k * 3, 1.6 + k * 2, c.z + 9 + k * 4); cam.lookAt(c.x, 1.2, c.z - 30); } },
      // "It was okay," she said. "There was a lot of math."
      { env: R, dur: 10, cap: 4, start: function () { AUDIO.sfx("swell"); },
        update: function (k, dt) { O("road").car.position.z = -90 - k * 110; if (Math.random() < 0.5) FX.puff(W("road").scene, V(rnd(-30, 30), rnd(4, 26), O("road").car.position.z - rnd(20, 80)), { size: 0.4, grow: 0.1, life: 2, color: "#fff0c8", add: true, op: 0.9, drag: 0 }); },
        cam: function (k) { var c = O("road").car.position; cam.position.set(c.x + 2, 3 + k * 26, c.z + 24 + k * 30); cam.lookAt(c.x, 6 + k * 10, c.z - 120); } },
    ];
  }, ["home", "home", "home", "goodbye", "goodbye"]);
})();
