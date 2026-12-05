// ============================================================================
//  ISLA AND THE FIVE WORLDS — THE WORLDS
//  Each builder returns a world object:
//    scene, ground (for tap raycasts), heightAt(x,z), walkable(x,z),
//    obstacles [{x,z,r}], spawn {x,z,face}, letterSpots [[x,z]...],
//    encSpot {x,z}, enc {islaAt, face, cam, target(i), begin(), hit(i), miss(), win()},
//    vivid (colour drain), tick(t,dt), objs (things cutscenes use)
// ============================================================================
window.LEGACY = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere;
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function sstep(a, b, x) { var t = C.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  // ---------------------------------------------------------------- batching
  // Static props are merged into one vertex-coloured mesh per material kind,
  // which keeps the draw-call count low enough for an iPad.
  function Batch(opts) {
    var parts = [], m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color();
    return {
      add: function (geo, pos, rot, scl, color) {
        var g = geo.index ? geo.toNonIndexed() : geo.clone();
        e.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
        q.setFromEuler(e);
        var s = typeof scl === "number" ? V(scl, scl, scl) : scl ? V(scl[0], scl[1], scl[2]) : V(1, 1, 1);
        m4.compose(pos, q, s);
        g.applyMatrix4(m4);
        if (!g.attributes.normal) g.computeVertexNormals();
        var n = g.attributes.position.count, cols = new Float32Array(n * 3);
        if (typeof color === "function") {
          var p = g.attributes.position;
          for (var i = 0; i < n; i++) { col.set(color(p.getX(i), p.getY(i), p.getZ(i))); cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b; }
        } else {
          col.set(color);
          for (var j = 0; j < n; j++) { cols[j * 3] = col.r; cols[j * 3 + 1] = col.g; cols[j * 3 + 2] = col.b; }
        }
        g.setAttribute("color", new T.BufferAttribute(cols, 3));
        if (g.attributes.uv) g.deleteAttribute("uv");
        parts.push(g);
      },
      build: function () {
        if (!parts.length) return new T.Group();
        var total = 0; parts.forEach(function (g) { total += g.attributes.position.count; });
        var pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), cl = new Float32Array(total * 3), o = 0;
        parts.forEach(function (g) {
          pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); cl.set(g.attributes.color.array, o);
          o += g.attributes.position.count * 3; g.dispose();
        });
        var bg = new T.BufferGeometry();
        bg.setAttribute("position", new T.BufferAttribute(pos, 3));
        bg.setAttribute("normal", new T.BufferAttribute(nor, 3));
        bg.setAttribute("color", new T.BufferAttribute(cl, 3));
        var m = new T.Mesh(bg, std("#ffffff", Object.assign({ vc: true }, opts || {})));
        m.castShadow = true; m.receiveShadow = true;
        return m;
      },
    };
  }

  // ---------------------------------------------------------------- water
  var waterNormal = (function () {
    var N = 256, c = document.createElement("canvas"); c.width = c.height = N;
    var g = c.getContext("2d"), img = g.createImageData(N, N), H = new Float32Array(N * N);
    var waves = [[3, 2, 0.5], [5, -3, 0.3], [-7, 4, 0.2], [11, 9, 0.12], [-13, 17, 0.08], [19, -15, 0.05]];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var h = 0; waves.forEach(function (w) { h += Math.sin((x * w[0] + y * w[1]) / N * Math.PI * 2 + w[0]) * w[2]; });
      H[y * N + x] = h;
    }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var dx = H[y * N + (x + 1) % N] - H[y * N + (x - 1 + N) % N], dy = H[((y + 1) % N) * N + x] - H[((y - 1 + N) % N) * N + x];
      var nx = -dx * 2.5, ny = -dy * 2.5, nz = 1, l = Math.sqrt(nx * nx + ny * ny + nz * nz), i = (y * N + x) * 4;
      img.data[i] = (nx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[i + 2] = (nz / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  })();
  function water(w, h, color, o) {
    o = o || {};
    var nm = waterNormal.clone(); nm.needsUpdate = true; nm.repeat.set(w / 10, h / 10);
    var mat = new T.MeshStandardMaterial({ color: color, roughness: o.r != null ? o.r : 0.08, metalness: 0.15, normalMap: nm,
      normalScale: new T.Vector2(0.6, 0.6), transparent: true, opacity: o.op || 0.86, emissive: o.e || "#000000", emissiveIntensity: o.ei || 1 });
    var m = new T.Mesh(new T.PlaneGeometry(w, h, 1, 1), mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
    m.userData.tick = function (t) { nm.offset.set(t * 0.012, t * 0.02); };
    return m;
  }
  function lavaTex() {
    var t = C.canvasTex(256, 256, function (g, w, h) {
      var img = g.createImageData(w, h);
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var u = x / w, v = y / h;
        var n = 0.5 + 0.25 * Math.sin(u * Math.PI * 6 + Math.sin(v * Math.PI * 4) * 2) + 0.25 * Math.sin(v * Math.PI * 8 + Math.sin(u * Math.PI * 6) * 1.5);
        var crust = Math.pow(Math.abs(Math.sin(u * Math.PI * 10 + Math.sin(v * Math.PI * 6) * 3) * Math.sin(v * Math.PI * 10 + Math.cos(u * Math.PI * 4) * 2)), 0.5);
        var heat = C.clamp(n * 1.2 - crust * 0.6, 0, 1), i = (y * w + x) * 4;
        img.data[i] = 60 + heat * 195; img.data[i + 1] = 10 + Math.pow(heat, 1.6) * 190; img.data[i + 2] = 5 + Math.pow(heat, 4) * 90; img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  // ---------------------------------------------------------------- shared props
  function addTree(B, x, y, z, s, palette, r) {
    var trunkH = 3.2 * s;
    B.add(new T.CylinderGeometry(0.28 * s, 0.5 * s, trunkH, 8), V(x, y + trunkH / 2 - 0.2, z), [0, r() * 6, (r() - 0.5) * 0.1], 1, "#6e4a2c");
    // roots
    for (var k = 0; k < 4; k++) {
      var a = k * 1.57 + r();
      B.add(new T.ConeGeometry(0.22 * s, 1.2 * s, 6), V(x + Math.cos(a) * 0.45 * s, y + 0.15, z + Math.sin(a) * 0.45 * s), [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2], 1, "#5d3d22");
    }
    var n = 5 + Math.floor(r() * 3);
    for (var i = 0; i < n; i++) {
      var ang = r() * Math.PI * 2, rad = (i ? 1.2 : 0) * s * (0.6 + r() * 0.6);
      var cy = y + trunkH + (i ? (r() - 0.3) * 1.4 * s : 0.8 * s), sz = (i ? 1.3 + r() * 0.7 : 2.1) * s;
      B.add(new T.IcosahedronGeometry(sz, 1), V(x + Math.cos(ang) * rad, cy, z + Math.sin(ang) * rad), [r(), r(), r()], [1, 0.82, 1], palette[Math.floor(r() * palette.length)]);
    }
  }
  function addPine(B, x, y, z, s, snow, r) {
    B.add(new T.CylinderGeometry(0.16 * s, 0.26 * s, 1.4 * s, 7), V(x, y + 0.6 * s, z), null, 1, "#5a3d27");
    for (var i = 0; i < 4; i++) {
      var w = (1.7 - i * 0.36) * s, h = 1.7 * s, yy = y + (1.3 + i * 1.05) * s;
      B.add(new T.ConeGeometry(w, h, 9), V(x, yy, z), [0, r() * 3, 0], 1, function (px, py) { return snow && py > yy + h * 0.05 ? "#f4f9ff" : i % 2 ? "#2f6b4f" : "#275c45"; });
    }
  }
  function addRock(B, x, y, z, s, color, r) {
    var g = new T.DodecahedronGeometry(s, 0);
    B.add(g, V(x, y + s * 0.3, z), [r() * 3, r() * 3, r() * 3], [1 + r() * 0.5, 0.6 + r() * 0.4, 1 + r() * 0.3], color);
  }
  function addMushroom(B, x, y, z, s, cap, r) {
    B.add(new T.CylinderGeometry(0.12 * s, 0.16 * s, 0.6 * s, 8), V(x, y + 0.3 * s, z), null, 1, "#f2e8d2");
    B.add(new T.SphereGeometry(0.42 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), V(x, y + 0.55 * s, z), [r() * 0.3, 0, r() * 0.3], [1, 0.75, 1], cap);
    for (var i = 0; i < 4; i++) {
      var a = r() * 6.28;
      B.add(new T.SphereGeometry(0.06 * s, 6, 4), V(x + Math.cos(a) * 0.25 * s, y + 0.75 * s, z + Math.sin(a) * 0.25 * s), null, 1, "#ffffff");
    }
  }
  function addFlower(B, x, y, z, color, r) {
    B.add(new T.CylinderGeometry(0.02, 0.02, 0.4, 4), V(x, y + 0.2, z), null, 1, "#3f8a35");
    for (var i = 0; i < 5; i++) {
      var a = i * 1.256;
      B.add(new T.SphereGeometry(0.08, 6, 4), V(x + Math.cos(a) * 0.1, y + 0.42, z + Math.sin(a) * 0.1), null, [1, 0.4, 1], color);
    }
    B.add(new T.SphereGeometry(0.06, 6, 4), V(x, y + 0.44, z), null, 1, "#ffd23f");
  }
  function addGrass(B, x, y, z, color, r) {
    for (var i = 0; i < 3; i++) {
      B.add(new T.ConeGeometry(0.05, 0.5 + r() * 0.3, 3), V(x + (r() - 0.5) * 0.3, y + 0.22, z + (r() - 0.5) * 0.3), [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5], 1, color);
    }
  }
  function addCrystal(B, x, y, z, s, color, r) {
    var n = 3 + Math.floor(r() * 3);
    for (var i = 0; i < n; i++) {
      var h = (1 + r() * 1.6) * s;
      B.add(new T.CylinderGeometry(0, 0.25 * s, h, 6), V(x + (r() - 0.5) * s, y + h / 2 - 0.1, z + (r() - 0.5) * s), [(r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.9], 1, color);
    }
  }

  // fog + background
  function base(o) {
    var scene = new T.Scene();
    scene.fog = new T.Fog(o.fog, o.fogNear || 40, o.fogFar || 150);
    var sky = C.sky(o.sky); scene.add(sky);
    scene.environment = C.envFrom(o.env[0], o.env[1], o.env[2]);
    var L = C.lights(scene, o.light);
    return { scene: scene, sky: sky, L: L };
  }

  // a common skeleton every world fills in
  function World(id) {
    var W = { id: id, ticks: [], obstacles: [], objs: {}, vivid: C.Vivid() };
    W.tick = function (t, dt) { W.ticks.forEach(function (f) { f(t, dt); }); };
    W.blocked = function (x, z, pad) {
      if (!W.walkable(x, z)) return true;
      for (var i = 0; i < W.obstacles.length; i++) { var o = W.obstacles[i], dx = x - o.x, dz = z - o.z; if (dx * dx + dz * dz < (o.r + (pad || 0.4)) * (o.r + (pad || 0.4))) return true; }
      return false;
    };
    return W;
  }
  function tickable(W, o) { if (o.userData && o.userData.tick) W.ticks.push(o.userData.tick); return o; }


  // ---------------------------------------------------------------- more shared props
  function addTower(B, x, y, z, r, h, stone, roof, roofH) {
    B.add(new T.CylinderGeometry(r, r * 1.08, h, 20), V(x, y + h / 2, z), null, 1, stone);
    B.add(new T.CylinderGeometry(r * 1.12, r * 1.12, 0.6, 20), V(x, y + h, z), null, 1, "#7a746a");
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; B.add(new T.BoxGeometry(0.5, 0.6, 0.5), V(x + Math.cos(a) * r * 1.05, y + h + 0.55, z + Math.sin(a) * r * 1.05), [0, -a, 0], 1, stone); }
    B.add(new T.ConeGeometry(r * 1.2, roofH || r * 2.6, 20), V(x, y + h + (roofH || r * 2.6) / 2 + 0.3, z), null, 1, roof);
  }
  function addWall(B, x1, z1, x2, z2, h, stone) {
    var dx = x2 - x1, dz = z2 - z1, len = Math.sqrt(dx * dx + dz * dz), a = Math.atan2(dz, dx);
    B.add(new T.BoxGeometry(len, h, 1.4), V((x1 + x2) / 2, h / 2, (z1 + z2) / 2), [0, -a, 0], 1, stone);
    for (var k = 0; k < len / 1.6; k++) {
      var t = (k + 0.5) / (len / 1.6);
      B.add(new T.BoxGeometry(0.8, 0.7, 1.5), V(x1 + dx * t, h + 0.35, z1 + dz * t), [0, -a, 0], 1, stone);
    }
  }
  function addHouse(B, x, z, w, d, h, wall, roof, lean, r) {
    B.add(new T.BoxGeometry(w, h, d), V(x, h / 2, z), [0, 0, lean], 1, wall);
    var rf = new T.ConeGeometry(Math.max(w, d) * 0.78, h * 0.7, 4); B.add(rf, V(x + lean * h * 0.5, h + h * 0.35, z), [0, Math.PI / 4, lean * 1.5], [w / Math.max(w, d), 1, d / Math.max(w, d)], roof);
    B.add(new T.BoxGeometry(0.4, 1.4, 0.4), V(x + w * 0.25, h + h * 0.55, z), null, 1, "#5a4a44");
  }
  function windows(scene, x, z, w, h, face, rows, cols, color, op) {
    // little glowing windows on one side of a building (face = angle the side looks toward)
    var cx = Math.sin(face), cz = Math.cos(face), px = Math.cos(face), pz = -Math.sin(face);
    for (var i = 0; i < rows; i++) for (var j = 0; j < cols; j++) {
      if (Math.random() < 0.25) continue;
      var u = (j + 0.5) / cols - 0.5, y = 1.2 + i * (h - 1.6) / Math.max(1, rows - 1);
      var g = C.glowSprite(color || "#ffc870", 1.0, op || 0.85); g.position.set(x + cx * 0.05 + px * u * w, y, z + cz * 0.05 + pz * u * w); scene.add(g);
    }
  }
  function lamp(scene, x, z, color) {
    scene.add(mesh(new T.CylinderGeometry(0.07, 0.1, 3.2, 8), std("#2a2a30", { m: 0.6, r: 0.4 }), x, 1.6, z));
    scene.add(mesh(new T.BoxGeometry(0.4, 0.5, 0.4), std("#ffe0a0", { e: "#ffb050", ei: 1.4 }), x, 3.35, z));
    var g = C.glowSprite(color || "#ffc070", 3, 0.75); g.position.set(x, 3.35, z); scene.add(g);
  }
  function addPalm(B, x, y, z, s, r) {
    var lean = (r() - 0.5) * 0.4;
    for (var i = 0; i < 6; i++) B.add(new T.CylinderGeometry(0.2 * s, 0.24 * s, 1.0 * s, 8), V(x + lean * i * 0.6 * s, y + 0.5 * s + i * 0.95 * s, z), [0, 0, -lean], 1, i % 2 ? "#8a6a42" : "#7a5a36");
    var tx = x + lean * 6 * 0.6 * s, ty = y + 6 * s;
    for (var k = 0; k < 7; k++) { var a = k / 7 * Math.PI * 2; B.add(new T.ConeGeometry(0.35 * s, 2.6 * s, 4), V(tx + Math.cos(a) * 1.1 * s, ty - 0.3 * s, z + Math.sin(a) * 1.1 * s), [Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9], [1, 1, 0.25], k % 2 ? "#3f9a4a" : "#4fae52"); }
  }
  function numberPlaque(n, color) {
    var g = new T.Group();
    var slab = mesh(new T.BoxGeometry(1.1, 1.1, 0.25), std("#3a3e5a", { r: 0.6, m: 0.3, e: "#2a3a9a", ei: 0 })); g.add(slab);
    var spr = C.letterSprite(String(n), "#ffe68a", 0.95); spr.position.z = 0.2; spr.material.opacity = 0.15; g.add(spr);
    var glow = C.glowSprite(color, 2.0, 0); glow.position.z = 0.05; g.add(glow);
    g.userData = { slab: slab, spr: spr, glow: glow };
    return g;
  }
  function lightPlaque(p, k) { p.userData.slab.material.emissiveIntensity = k * 0.8; p.userData.spr.material.opacity = 0.15 + k * 0.85; p.userData.glow.material.opacity = k * 0.35; }

  // ========================================================================
  //  1. HOGWARTS — candles at the wrong heights, the Astronomy Tower
  // ========================================================================
  function hogwarts() {
    var W = World("hogwarts"), r = C.rng(101);
    var B0 = base({
      fog: "#1a2142", fogNear: 50, fogFar: 170,
      sky: { top: "#04061a", mid: "#1c2a5a", bot: "#2a2a4a", stars: 1.3 },
      env: ["#20306a", "#5a6aa8", "#1a1a2a"],
      light: { sky: "#8fa8ff", ground: "#3a3040", hemi: 0.6, sun: "#c8d8ff", sunI: 1.1, sunPos: V(-30, 50, 20) },
    });
    var scene = W.scene = B0.scene; tickable(W, B0.sky);
    var TZ = -27;
    W.heightAt = function (x, z) {
      var d = Math.hypot(x, z - 2);
      return d > 42 ? (d - 42) * 0.5 : 0;
    };
    W.walkable = function (x, z) { return Math.hypot(x, z - 2) < 27 && Math.hypot(x, z - TZ) > 6.5; };
    var ground = W.ground = C.terrain(160, 120, W.heightAt, function (x, z, y) {
      var d = Math.hypot(x, z - 2);
      if (d > 40) return C.noise(x * 0.3, z * 0.3) > 0.5 ? "#3a5a32" : "#2f4e2c";
      if (d > 30) return C.noise(x * 0.4, z * 0.4) > 0.5 ? "#4a6a3a" : "#5a7a42";
      var tx = Math.floor((x + 200) / 2.2), tz = Math.floor((z + 200) / 2.2), n = C.noise(tx * 1.7, tz * 1.3);
      if (Math.abs(x) < 2.5) return (tx + tz) % 2 ? "#a49a8a" : "#968c7c";
      return n > 0.66 ? "#8a8478" : n > 0.33 ? "#7c766a" : "#9a9284";
    });
    scene.add(ground);
    var B = Batch({ r: 0.9 }), stone = "#8a8478", stone2 = "#7a7468", roof = "#2e3a6a";
    // the castle walls around the courtyard, with towers
    var ring = 43, segs = 16;
    for (var i = 0; i < segs; i++) {
      var a1 = i / segs * Math.PI * 2, a2 = (i + 1) / segs * Math.PI * 2;
      var x1 = Math.cos(a1) * ring, z1 = Math.sin(a1) * ring + 2, x2 = Math.cos(a2) * ring, z2 = Math.sin(a2) * ring + 2;
      addWall(B, x1, z1, x2, z2, 9 + (i % 3) * 2, i % 2 ? stone : stone2);
      if (i % 2 === 0) addTower(B, x1, 0, z1, 2.6, 14 + r() * 8, stone, roof);
    }
    // the Great Hall, with tall glowing windows
    B.add(new T.BoxGeometry(26, 13, 10), V(-24, 6.5, -24), [0, 0.7, 0], 1, stone2);
    B.add(new T.ConeGeometry(18, 7, 4), V(-24, 16, -24), [0, 0.7 + Math.PI / 4, 0], [1, 1, 0.4], roof);
    // the Astronomy Tower (tallest in the castle; its staircase never moves)
    addTower(B, 0, 0, TZ, 5.2, 30, "#9a9488", "#26326a", 12);
    B.add(new T.BoxGeometry(3, 4.6, 1), V(0, 2.3, TZ + 5.1), null, 1, "#4a3a2a");
    // a fountain in the courtyard
    B.add(new T.CylinderGeometry(3, 3.3, 0.8, 24), V(-12, 0.4, 8), null, 1, "#9a9488");
    B.add(new T.CylinderGeometry(0.4, 0.6, 2.4, 12), V(-12, 1.2, 8), null, 1, "#8a8478");
    W.obstacles.push({ x: -12, z: 8, r: 3.4 });
    // benches and statues
    [[12, 10], [14, -2], [-14, -4]].forEach(function (p) {
      B.add(new T.BoxGeometry(2.4, 0.3, 0.7), V(p[0], 0.6, p[1]), null, 1, "#6a5a4a");
      B.add(new T.BoxGeometry(0.3, 0.6, 0.6), V(p[0] - 1, 0.3, p[1]), null, 1, "#5a4a3a"); B.add(new T.BoxGeometry(0.3, 0.6, 0.6), V(p[0] + 1, 0.3, p[1]), null, 1, "#5a4a3a");
      W.obstacles.push({ x: p[0], z: p[1], r: 1.3 });
    });
    [[18, 18], [-18, 18]].forEach(function (p) {
      B.add(new T.BoxGeometry(1.6, 1.4, 1.6), V(p[0], 0.7, p[1]), null, 1, "#7a746a");
      B.add(new T.CylinderGeometry(0.4, 0.6, 2.2, 10), V(p[0], 2.5, p[1]), null, 1, "#8a8a8a");
      B.add(new T.SphereGeometry(0.5, 12, 10), V(p[0], 4, p[1]), null, 1, "#8a8a8a");
      W.obstacles.push({ x: p[0], z: p[1], r: 1.2 });
    });
    // the Forbidden Forest beyond the walls
    for (i = 0; i < 40; i++) { var a = r() * 6.28, d = 50 + r() * 30; addPine(B, Math.cos(a) * d, W.heightAt(Math.cos(a) * d, Math.sin(a) * d + 2) - 0.5, Math.sin(a) * d + 2, 1.5 + r(), false, r); }
    scene.add(B.build());
    // glowing windows
    for (i = 0; i < 70; i++) {
      var aa = r() * Math.PI * 2, rr = ring - 0.9, g = C.glowSprite("#ffc870", 1.2, 0.85);
      g.position.set(Math.cos(aa) * rr, 2.5 + r() * 9, Math.sin(aa) * rr + 2); scene.add(g);
    }
    for (i = 0; i < 9; i++) { var gw = C.glowSprite("#ffd890", 2.2, 0.8); gw.position.set(-24 + Math.cos(0.7) * 5.2 + (i - 4) * 2.2 * Math.cos(0.7), 7, -24 + 5.2 * Math.sin(0.7) - (i - 4) * 2.2 * Math.sin(0.7) + 4); scene.add(gw); }
    // the moon
    var moon = mesh(sphere(7, 24, 16), new T.MeshBasicMaterial({ color: "#f4f0e0", fog: false }), 70, 85, -170); scene.add(moon);
    var mg = C.glowSprite("#e8e4ff", 40, 0.6); mg.position.copy(moon.position); scene.add(mg);
    // floating candles, at all the wrong heights
    var n = CORE.Q.high ? 130 : 70, candleG = new T.CylinderGeometry(0.07, 0.07, 0.5, 8);
    var candles = new T.InstancedMesh(candleG, std("#f6f0e0", { e: "#ffe8b0", ei: 0.3 }), n); scene.add(candles);
    var cpos = [], fg = new T.BufferGeometry(), fp = new Float32Array(n * 3);
    for (i = 0; i < n; i++) cpos.push({ x: (r() - 0.5) * 56, y: 0.5 + r() * 12, z: r() * 50 - 22, ph: r() * 6 });
    fg.setAttribute("position", new T.BufferAttribute(fp, 3));
    var flames = new T.Points(fg, new T.PointsMaterial({ map: C.glowTex, color: "#ffc060", size: 0.7, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    flames.frustumCulled = false; scene.add(flames);
    var dm = new T.Object3D();
    W.ticks.push(function (t) {
      for (var j = 0; j < n; j++) {
        var c = cpos[j], y = c.y + Math.sin(t * 0.8 + c.ph) * 0.25;
        dm.position.set(c.x, y, c.z); dm.updateMatrix(); candles.setMatrixAt(j, dm.matrix);
        fp[j * 3] = c.x; fp[j * 3 + 1] = y + 0.35; fp[j * 3 + 2] = c.z;
      }
      candles.instanceMatrix.needsUpdate = true; fg.attributes.position.needsUpdate = true;
    });
    var motes = tickable(W, C.field({ n: 80, r: 34, y0: 0.5, y1: 14, size: 0.18, color: "#cfd8ff", wander: 0.3, pulse: true })); scene.add(motes);
    // warm torches around the courtyard
    for (i = 0; i < 8; i++) {
      var ta = i / 8 * Math.PI * 2 + 0.2, tx = Math.cos(ta) * 30, tz = Math.sin(ta) * 30 + 2;
      lamp(scene, tx, tz, "#ffb060");
      if (i % 2 === 0) { var tl = new T.PointLight("#ffb060", 1.6, 22, 2); tl.position.set(tx, 3.5, tz); scene.add(tl); }
    }

    W.vivid.add(scene);

    // ---- the challenge: tap the Fibonacci numbers up the Astronomy Tower
    var FIB = [1, 1, 2, 3, 5, 8, 13, 21], plaques = [];
    for (i = 0; i < 8; i++) {
      var p = numberPlaque(FIB[i], "#bcd0ff"), ang = (i - 3.5) * 0.17;
      p.position.set(Math.sin(ang) * 5.5, 1.6 + i * 1.05, TZ + Math.cos(ang) * 5.5); p.rotation.y = ang;
      scene.add(p); plaques.push(p);
    }
    var ost = numberPlaque("O", "#e8f0ff"); ost.position.set(0, 10.4, TZ + 5.55); scene.add(ost); plaques.push(ost);
    var stoneN = TEAM.buildNumber(1, "#e8eeff"); stoneN.visible = false; scene.add(stoneN); W.objs.stone = stoneN;
    W.ticks.push(function (t) { stoneN.userData.tick(t); });
    W.objs.plaques = plaques; W.objs.TZ = TZ; W.objs.moon = moon;
    W.reset = function () { plaques.forEach(function (p) { lightPlaque(p, 0); }); stoneN.visible = false; };
    W.reset();
    W.spawn = { x: 0, z: 27, face: Math.PI };
    W.letterSpots = [[-15, 20], [16, 16], [-19, -6], [17, -9], [6, 4]];
    W.encSpot = { x: 0, z: -15 };
    W.enc = {
      islaAt: { x: 0, z: -16.5 }, face: V(0, 4, TZ),
      cam: { pos: V(4, 4.2, -1.5), look: V(-0.4, 5.0, TZ) },
      target: function (i) { var p = plaques[Math.min(i, 8)]; return p.position.clone(); },
      begin: function () { return C.wait(0.3); },
      hit: function (i) {
        AUDIO.sfx("place");
        W.vivid.set(0.65 + i * 0.035);
        if (i <= 9) {
          var p = plaques[i - 1];
          C.burst(scene, p.position, { color: "#cfe0ff", n: 50, speed: 6 });
          return new Promise(function (res) { C.tween(0.6, function (k) { lightPlaque(p, k); }, res); });
        }
        // the tenth: the stone slides back
        stoneN.visible = true; stoneN.position.set(0, 2.6, TZ + 6.2); stoneN.scale.setScalar(0.01);
        C.burst(scene, stoneN.position, { color: "#ffffff", n: 120, speed: 9 });
        AUDIO.sfx("fanfare");
        return new Promise(function (res) { C.tween(1, function (k) { stoneN.scale.setScalar(Math.max(0.01, k)); }, res, C.easeOut); });
      },
      miss: function () { AUDIO.sfx("fizzle"); C.burst(scene, V(0, 5, TZ + 5.5), { color: "#6a6a7a", n: 30, speed: 3 }); return C.wait(0.6); },
      win: function () { return C.wait(0.2); },
    };
    return W;
  }

  // ========================================================================
  //  2. RAVENSKILL — the Moon Clock running backward
  // ========================================================================
  function ravenskill() {
    var W = World("ravenskill"), r = C.rng(202);
    var B0 = base({
      fog: "#231a3a", fogNear: 40, fogFar: 150,
      sky: { top: "#0a0618", mid: "#2a1e4a", bot: "#3a2a4a", stars: 1.1 },
      env: ["#2a2050", "#6a5a8a", "#1a1420"],
      light: { sky: "#9a8aff", ground: "#3a2a30", hemi: 0.6, sun: "#cfd8ff", sunI: 1.0, sunPos: V(30, 45, 10) },
    });
    var scene = W.scene = B0.scene; tickable(W, B0.sky);
    var CZ = -25;
    W.heightAt = function (x, z) { var d = Math.hypot(x, z - 3); return d > 30 ? (d - 30) * 0.25 : 0; };
    W.walkable = function (x, z) { return Math.hypot(x, z - 3) < 25 && !(Math.abs(x) < 5 && z < CZ + 4.5); };
    var ground = W.ground = C.terrain(140, 110, W.heightAt, function (x, z) {
      var d = Math.hypot(x, z - 3);
      if (d > 27) return C.noise(x * 0.2, z * 0.2) > 0.5 ? "#3a4a34" : "#2e3e2c";
      var n = C.noise(x * 1.6, z * 1.6);
      return n > 0.66 ? "#7a7068" : n > 0.33 ? "#6a625a" : "#5c544e";
    });
    scene.add(ground);
    var B = Batch({ r: 0.9 });
    // crooked houses all around the square
    var walls = ["#c8b89a", "#b8a890", "#d4c4a4", "#a89880", "#c0a890"], roofs = ["#4a3a4a", "#5a3a34", "#3a3a4a", "#4a4234"];
    for (var i = 0; i < 18; i++) {
      var a = Math.PI * (0.15 + i / 17 * 1.7) + Math.PI / 2, d = 26 + r() * 3;
      var x = Math.cos(a) * d, z = Math.sin(a) * d + 3;
      if (z < CZ + 6 && Math.abs(x) < 9) continue;
      var w = 4 + r() * 3, h = 5 + r() * 4;
      addHouse(B, x, z, w, 4 + r() * 2, h, walls[i % 5], roofs[i % 4], (r() - 0.5) * 0.12, r);
      windows(scene, x - Math.cos(a) * 2.6, z - Math.sin(a) * 2.6, w, h, a + Math.PI, 2, 2, "#ffc870", 0.8);
    }
    // round green Toad houses by the wetlands, with mossy awnings
    [[-17, 14], [-21, 6], [-19, -3]].forEach(function (p) {
      B.add(new T.CylinderGeometry(2.4, 2.6, 3.2, 20), V(p[0], 1.6, p[1]), null, 1, "#5a8a4a");
      B.add(new T.SphereGeometry(2.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), V(p[0], 3.1, p[1]), null, [1, 0.7, 1], "#3f6a34");
      B.add(new T.BoxGeometry(2.4, 0.15, 1.2), V(p[0] + 2.4, 2.6, p[1]), [0, 0, -0.3], 1, "#4f7a3a");
      W.obstacles.push({ x: p[0], z: p[1], r: 2.8 });
      var gw = C.glowSprite("#ffc870", 1.4, 0.9); gw.position.set(p[0] + 2.5, 1.5, p[1]); scene.add(gw);
    });
    // a row of quiet scarecrows
    for (i = 0; i < 5; i++) {
      var sx = 14 + i * 1.6, sz = 14 - i * 1.2;
      B.add(new T.CylinderGeometry(0.06, 0.06, 2.4, 6), V(sx, 1.2, sz), null, 1, "#6a4a2a");
      B.add(new T.BoxGeometry(1.4, 0.08, 0.08), V(sx, 1.8, sz), null, 1, "#6a4a2a");
      B.add(new T.BoxGeometry(0.7, 0.9, 0.4), V(sx, 1.6, sz), null, 1, "#8a6a3a");
      B.add(new T.SphereGeometry(0.28, 10, 8), V(sx, 2.35, sz), null, 1, "#d8c090");
      B.add(new T.ConeGeometry(0.4, 0.5, 10), V(sx, 2.7, sz), null, 1, "#4a3a2a");
      W.obstacles.push({ x: sx, z: sz, r: 0.6 });
    }
    // the clock tower, with the Vane of Aeolus on top
    B.add(new T.BoxGeometry(9, 22, 7), V(0, 11, CZ - 1), null, 1, "#9a8a78");
    B.add(new T.BoxGeometry(9.6, 1, 7.6), V(0, 22, CZ - 1), null, 1, "#7a6a5a");
    B.add(new T.ConeGeometry(6.6, 8, 4), V(0, 26.5, CZ - 1), [0, Math.PI / 4, 0], [1, 1, 0.8], "#3a2a3a");
    B.add(new T.CylinderGeometry(0.06, 0.06, 2.5, 6), V(0, 31.5, CZ - 1), null, 1, "#2a2a2a");
    B.add(new T.BoxGeometry(3.4, 4.4, 0.5), V(0, 2.2, CZ + 2.6), null, 1, "#4a3424");
    // a little cemetery fence + the old reservoir wall
    for (i = 0; i < 12; i++) B.add(new T.BoxGeometry(0.12, 1.2, 0.12), V(20 + i * 0.6, 0.6, -14 + i * 0.4), null, 1, "#2a2a2e");
    for (i = 0; i < 6; i++) B.add(new T.BoxGeometry(0.8, 1.1, 0.25), V(21 + i * 1.3, 0.55, -10 + (i % 2) * 1.5), [0, 0, (r() - 0.5) * 0.3], 1, "#8a8a8a");
    W.obstacles.push({ x: 23, z: -10, r: 4 });
    scene.add(B.build());
    for (i = 0; i < 8; i++) { var la = Math.PI * (0.3 + i / 7 * 1.4) + Math.PI / 2; lamp(scene, Math.cos(la) * 18, Math.sin(la) * 18 + 3); W.obstacles.push({ x: Math.cos(la) * 18, z: Math.sin(la) * 18 + 3, r: 0.4 }); }
    // the backward moon
    var moon = mesh(sphere(6, 24, 16), new T.MeshBasicMaterial({ color: "#f4f0e0", fog: false }), 0, 0, 0); scene.add(moon);
    var mg = C.glowSprite("#e8e4ff", 34, 0.6); scene.add(mg);
    var moonDir = -1, moonA = 0.4;
    W.ticks.push(function (t, dt) {
      moonA += dt * 0.04 * moonDir;
      if (moonA < -0.9) moonA = 0.9; if (moonA > 0.9) moonA = -0.9;
      moon.position.set(Math.sin(moonA) * 150, 70 + Math.cos(moonA) * 30, -170); mg.position.copy(moon.position);
    });
    W.objs.setMoonForward = function () { moonDir = 1; };
    var mist = tickable(W, C.field({ n: 40, r: 30, y0: 0, y1: 2, size: 4, color: "#6a5a8a", tex: C.smokeTex, normal: true, op: 0.25, wander: 0.3 })); scene.add(mist);
    var flies = tickable(W, C.field({ n: 70, r: 26, y0: 0.5, y1: 5, size: 0.3, color: "#b8ff8a", wander: 0.7, pulse: true })); scene.add(flies);

    W.vivid.add(scene);

    // ---- the Moon Wheel: thirty silver stars, ten of them prime
    var wheel = new T.Group(); wheel.position.set(0, 6.9, CZ + 2.6); scene.add(wheel);
    var disc = mesh(new T.CylinderGeometry(3.4, 3.4, 0.3, 48), std("#2a2a6a", { r: 0.4, m: 0.3, e: "#1a1a5a", ei: 0.4 }));
    disc.rotation.x = Math.PI / 2; wheel.add(disc);
    var rim = mesh(new T.TorusGeometry(3.45, 0.14, 10, 60), std("#c8a050", { m: 0.85, r: 0.3 })); wheel.add(rim);
    var spin = new T.Group(); spin.position.z = 0.2; wheel.add(spin);
    var stars = [], PRIMES = [17, 19, 23, 29, 2, 3, 5, 7, 11, 13];
    for (i = 1; i <= 30; i++) {
      var ang = -(i - 1) / 30 * Math.PI * 2 + Math.PI / 2, sg = new T.Group();
      sg.position.set(Math.cos(ang) * 2.75, Math.sin(ang) * 2.75, 0);
      var sm = mesh(new T.OctahedronGeometry(0.2, 0), std("#d8dce8", { m: 0.8, r: 0.2, e: "#ffc840", ei: 0 })); sm.scale.z = 0.4; sg.add(sm);
      var lbl = new T.Sprite(new T.SpriteMaterial({ map: C.textTex(i, { w: 128, h: 128, size: 80, color: "#e8ecff" }), transparent: true, depthWrite: false }));
      lbl.scale.set(0.5, 0.5, 1); lbl.position.set(-Math.cos(ang) * 0.5, -Math.sin(ang) * 0.5, 0.05); sg.add(lbl);
      var gl = C.glowSprite("#ffd060", 1.1, 0); sg.add(gl);
      sg.userData = { n: i, m: sm, g: gl }; spin.add(sg); stars[i] = sg;
    }
    var hub = mesh(new T.CylinderGeometry(0.6, 0.6, 0.5, 20), std("#c8a050", { m: 0.85, r: 0.3 })); hub.rotation.x = Math.PI / 2; hub.position.z = 0.3; wheel.add(hub);
    var hand = mesh(new T.BoxGeometry(0.16, 2.6, 0.08), std("#e8ecf2", { m: 0.9, r: 0.2 }), 0, 1.3, 0.5); var handG = new T.Group(); handG.position.z = 0.1; handG.add(hand); wheel.add(handG);
    // gears around the wheel
    var gears = [];
    [[-5.2, 1.5, 1.4], [5.1, -1.4, 1.2], [4.6, 2.6, 0.8], [-4.4, -2.6, 0.9]].forEach(function (gp) {
      var gg = new T.Group(); gg.position.set(gp[0], gp[1], -0.1); wheel.add(gg);
      C.put(gg, mesh(new T.CylinderGeometry(gp[2], gp[2], 0.2, 20), std("#b08a40", { m: 0.8, r: 0.35 }))).rotation.x = Math.PI / 2;
      for (var k = 0; k < 12; k++) { var ka = k / 12 * Math.PI * 2; C.put(gg, mesh(new T.BoxGeometry(0.28, 0.3, 0.2), std("#b08a40", { m: 0.8, r: 0.35 }), Math.cos(ka) * (gp[2] + 0.12), Math.sin(ka) * (gp[2] + 0.12), 0)).rotation.z = ka; }
      gg.userData.r = gp[2]; gears.push(gg);
    });
    var wheelSpeed = -0.6;
    W.ticks.push(function (t, dt) {
      spin.rotation.z += dt * wheelSpeed; handG.rotation.z += dt * wheelSpeed * 2;
      gears.forEach(function (g, j) { g.rotation.z -= dt * wheelSpeed * (j % 2 ? 1.5 : -1.5) / g.userData.r; });
    });
    var stranger = TEAM.buildStranger(); stranger.visible = false; stranger.position.set(6.5, 0, CZ + 4); stranger.rotation.y = -0.6; scene.add(stranger);
    W.ticks.push(function (t, dt) { if (stranger.visible) TEAM.animate(stranger, dt); });
    var stoneN = TEAM.buildNumber(2, "#c8d8ff"); stoneN.visible = false; scene.add(stoneN); W.objs.stone = stoneN;
    W.ticks.push(function (t) { stoneN.userData.tick(t); });
    W.objs.wheel = wheel; W.objs.stranger = stranger; W.objs.CZ = CZ;
    W.objs.setWheel = function (s) { wheelSpeed = s; };
    function lightStar(n, k) { var s = stars[n]; s.userData.m.material.emissiveIntensity = k * 1.4; s.userData.g.material.opacity = k * 0.9; }
    W.reset = function () { for (var j = 1; j <= 30; j++) lightStar(j, 0); wheelSpeed = -0.6; moonDir = -1; stranger.visible = false; stoneN.visible = false; };
    W.reset();
    W.spawn = { x: 0, z: 24, face: Math.PI };
    W.letterSpots = [[-12, 18], [13, 16], [-14, 0], [12, -4], [4, 7]];
    W.encSpot = { x: 0, z: -13 };
    W.enc = {
      islaAt: { x: 0, z: -14.5 }, face: V(0, 4, CZ),
      cam: { pos: V(3, 3.4, 1.5), look: V(-0.3, 5.6, CZ) },
      target: function (i) { var s = stars[PRIMES[Math.min(i, 9)]]; return s.getWorldPosition(V()); },
      begin: function () { wheelSpeed = -0.18; return C.wait(0.3); },   // Rocky and Pikachu slow the gears
      hit: function (i) {
        var n = PRIMES[i - 1], s = stars[n];
        AUDIO.sfx("place");
        C.burst(scene, s.getWorldPosition(V()), { color: "#ffd060", n: 40, speed: 5 });
        W.vivid.set(0.65 + i * 0.035);
        var p = new Promise(function (res) { C.tween(0.5, function (k) { lightStar(n, k); }, res); });
        if (i === 5) {   // the Gray Stranger steps out of the cold, and the stars begin to fade
          stranger.visible = true; stranger.userData.baseY = 0;
          C.burst(scene, stranger.position.clone().add(V(0, 1.4, 0)), { color: "#9aa0b0", n: 50, speed: 4, normal: true, tex: C.smokeTex, size: 1.2, grav: -1 });
          AUDIO.sfx("rumble");
        }
        if (i === 6) {   // Pikachu's Thunderbolt, and the Stranger vanishes like an erased number
          var pk = TEAM.M.pikachu, from = V(); pk.getWorldPosition(from);
          C.bolt(scene, from, stranger.position.clone().add(V(0, 1.4, 0)), "#fff27a", 0.6);
          AUDIO.sfx("hit");
          setTimeout(function () { stranger.visible = false; C.burst(scene, stranger.position.clone().add(V(0, 1.2, 0)), { color: "#cfd4e0", n: 70, speed: 6 }); }, 350);
        }
        if (i === 10) {
          setTimeout(function () {
            for (var j = 0; j < 10; j++) C.burst(scene, stars[PRIMES[j]].getWorldPosition(V()), { color: "#fff0a0", n: 30, speed: 6 });
            AUDIO.sfx("fanfare"); wheelSpeed = 0.35; moonDir = 1;
          }, 500);
        }
        return p;
      },
      miss: function () { AUDIO.sfx("fizzle"); return C.wait(0.6); },
      win: function () { return C.wait(0.3); },
    };
    return W;
  }

  // ========================================================================
  //  3. THE SILVER FOREST — Fourtrees, where every season happens at once
  // ========================================================================
  function forest() {
    var W = World("forest"), r = C.rng(303);
    var B0 = base({
      fog: "#c8b8a0", fogNear: 40, fogFar: 140,
      sky: { top: "#4a5a9a", mid: "#ffc890", bot: "#d8b890", sunDir: V(-0.6, 0.08, -1), sun: "#ffb060", sunSize: 2 },
      env: ["#8a9ad8", "#ffd0a0", "#5a6a3a"],
      light: { sky: "#ffe0c0", ground: "#5a5a3a", hemi: 0.7, sun: "#ffc890", sunI: 1.5, sunPos: V(-35, 28, -30) },
    });
    var scene = W.scene = B0.scene; tickable(W, B0.sky);
    var FZ = -25;
    W.heightAt = function (x, z) {
      var h = (C.fbm(x * 0.035 + 5, z * 0.035, 4) - 0.5) * 4;
      var d = Math.hypot(x, z - 6); h += Math.pow(Math.max(0, d - 32), 1.4) * 0.35;
      var fd = Math.hypot(x, z - FZ); h = C.lerp(h, -1.6, sstep(14, 8, fd));    // the hollow at Fourtrees
      var path = sstep(3.2, 1.2, Math.abs(x - Math.sin(z * 0.12) * 2.5)) * (z > FZ ? 1 : 0);
      return C.lerp(h, h * 0.4, path);
    };
    W.walkable = function (x, z) { return Math.hypot(x, z - 6) < 31 && Math.hypot(x, z - FZ) > 11.5; };
    // three seasons at once: snow, summer grass and autumn leaves, in patches
    function season(x, z) { return C.fbm(x * 0.045 + 11, z * 0.045 - 3, 3); }
    var ground = W.ground = C.terrain(200, 150, W.heightAt, function (x, z, y) {
      var path = Math.abs(x - Math.sin(z * 0.12) * 2.5) < 1.5 && z > FZ + 8 && z < 34;
      if (path) return C.noise(x, z) > 0.5 ? "#a8875a" : "#9a7a4e";
      var s = season(x, z), n = C.noise(x * 0.5, z * 0.5);
      if (s > 0.6) return n > 0.5 ? "#f4f8ff" : "#e4ecf6";
      if (s > 0.44) return n > 0.5 ? "#6db546" : "#58a43f";
      return n > 0.5 ? "#d8823a" : "#c86a2a";
    });
    scene.add(ground);
    var B = Batch({ r: 0.85 });
    var greens = ["#4e9a3c", "#64b347", "#3d8a37"], autumn = ["#e0602a", "#f0a030", "#c8402a", "#e8c040"], snowy = ["#eef4ff", "#dfe8f4", "#f8fbff"];
    for (var i = 0; i < 110; i++) {
      var a = r() * Math.PI * 2, d = 13 + r() * 70, x = Math.cos(a) * d, z = Math.sin(a) * d + 4;
      if (Math.abs(x) < 5 && z > FZ && z < 36) continue;
      if (Math.hypot(x, z - FZ) < 15) continue;
      var s = season(x, z), pal = s > 0.6 ? snowy : s > 0.44 ? greens : autumn;
      var sc = 0.9 + r() * 0.9;
      addTree(B, x, W.heightAt(x, z), z, sc, pal, r);
      if (Math.hypot(x, z - 6) < 34) W.obstacles.push({ x: x, z: z, r: 0.7 * sc });
    }
    var flowers = ["#ff7fb0", "#ffd23f", "#ffffff", "#a98bff"];
    for (i = 0; i < 220; i++) {
      x = (r() - 0.5) * 66; z = r() * 46 - 12;
      if (!W.walkable(x, z)) continue;
      var se = season(x, z);
      if (se > 0.6) { if (r() < 0.3) addRock(B, x, W.heightAt(x, z), z, 0.3 + r() * 0.3, "#eef2f8", r); continue; }
      if (r() < 0.4) addFlower(B, x, W.heightAt(x, z), z, flowers[Math.floor(r() * 4)], r);
      else addGrass(B, x, W.heightAt(x, z), z, se > 0.44 ? "#5aa83f" : "#c8782a", r);
    }
    for (i = 0; i < 18; i++) { x = (r() - 0.5) * 60; z = r() * 40 - 8; if (!W.walkable(x, z) || Math.abs(x) < 3) continue; addMushroom(B, x, W.heightAt(x, z), z, 0.6 + r() * 0.6, "#c8402a", r); }
    // Fourtrees: four great oaks in a square, forty tail-lengths on every side
    var corners = [[-8, FZ - 8], [8, FZ - 8], [8, FZ + 8], [-8, FZ + 8]];
    corners.forEach(function (c, k) {
      var y = W.heightAt(c[0], c[1]);
      B.add(new T.CylinderGeometry(1.3, 2.4, 13, 12), V(c[0], y + 6.5, c[1]), null, 1, "#6a4528");
      for (var j = 0; j < 5; j++) { var ra = j * 1.25; B.add(new T.ConeGeometry(0.7, 4, 7), V(c[0] + Math.cos(ra) * 2, y + 0.8, c[1] + Math.sin(ra) * 2), [Math.sin(ra) * 1.0, 0, -Math.cos(ra) * 1.0], 1, "#5a3a20"); }
      var pal2 = [greens, autumn, snowy, autumn][k];
      for (j = 0; j < 9; j++) { var ca = r() * 6.28, cd = r() * 5; B.add(new T.IcosahedronGeometry(2.8 + r() * 1.8, 1), V(c[0] + Math.cos(ca) * cd, y + 14 + r() * 4, c[1] + Math.sin(ca) * cd), [r(), r(), r()], [1, 0.8, 1], pal2[j % pal2.length]); }
    });
    // the Great Rock in the middle, where the four Clan leaders stand
    var gy = W.heightAt(0, FZ);
    scene.add(B.build());
    var rock = mesh(new T.DodecahedronGeometry(3, 1), std("#8a8a8e", { r: 0.9, flat: true }), 0, gy + 1.3, FZ); rock.rotation.set(0.2, 0.5, 0.1); rock.scale.set(1.25, 0.75, 1.1); scene.add(rock);
    W.objs.rock = rock; W.objs.rockY = gy + 1.3; W.objs.snow = null;
    // falling snow and butterflies, drifting past each other
    var snow = tickable(W, C.field({ n: 200, r: 36, y0: 0, y1: 20, size: 0.25, color: "#ffffff", vy: -1, vx: 0.3, wander: 0.5 })); snow.position.z = 0; scene.add(snow); W.objs.snowField = snow;
    var bflies = tickable(W, C.field({ n: 50, r: 30, y0: 0.5, y1: 4, size: 0.4, color: "#ffb0e8", wander: 1.4, pulse: true })); scene.add(bflies);
    var ff = tickable(W, C.field({ n: 90, r: 32, y0: 0.4, y1: 5, size: 0.4, color: "#fff27a", wander: 0.9, pulse: true })); ff.position.z = 4; scene.add(ff);
    var moon = C.glowSprite("#f4f0ff", 22, 0.6); moon.position.set(60, 60, -150); scene.add(moon);

    W.vivid.add(scene);

    // ---- the night at Fourtrees: the black circle, and the Stranger holding it back
    var zero = TEAM.buildZero(2.1); zero.position.set(0, 7.8, FZ - 3); scene.add(zero); zero.visible = false;
    W.ticks.push(function (t, dt) { if (zero.visible) TEAM.animZero(zero, dt); });
    var stranger = TEAM.buildStranger(); stranger.position.set(0, gy + 2.6, FZ); stranger.userData.baseY = gy + 2.6; stranger.rotation.y = Math.PI; stranger.visible = false; scene.add(stranger);
    W.ticks.push(function (t, dt) { if (stranger.visible) TEAM.animate(stranger, dt); });
    var stoneN = TEAM.buildNumber(3, "#ffe7a0"); stoneN.visible = false; scene.add(stoneN); W.objs.stone = stoneN;
    W.ticks.push(function (t) { stoneN.userData.tick(t); });
    var pull = tickable(W, C.field({ n: 60, r: 10, y0: 1, y1: 12, size: 0.6, color: "#d88a3a", vy: 2.5, wander: 1, op: 0.9 })); pull.position.set(0, 0, FZ); pull.visible = false; scene.add(pull);
    W.objs.zero = zero; W.objs.stranger = stranger; W.objs.FZ = FZ; W.objs.pull = pull;
    W.reset = function () { zero.visible = false; zero.scale.setScalar(2.1); zero.userData.fill = 0; stranger.visible = false; stoneN.visible = false; pull.visible = false; rock.position.set(0, gy + 1.3, FZ); snow.visible = true; };
    W.spawn = { x: 0, z: 30, face: Math.PI };
    W.letterSpots = [[-14, 22], [15, 15], [-17, 2], [13, -3], [-5, 9]];
    W.encSpot = { x: 0, z: -12 };
    W.enc = {
      islaAt: { x: 0, z: -13.5 }, face: V(0, 4, FZ),
      cam: { pos: V(-4.5, 4.6, 3.5), look: V(0.5, 5.4, FZ) },
      target: function () { return zero.position.clone(); },
      begin: function () {
        zero.visible = true; zero.scale.setScalar(0.1); pull.visible = true; AUDIO.sfx("rumble");
        return new Promise(function (res) {
          C.tween(1.6, function (k) { zero.scale.setScalar(C.lerp(0.1, 2.1, k)); }, function () {
            stranger.visible = true; stranger.userData.hold = true;
            C.burst(scene, stranger.position.clone().add(V(0, 1.5, 0)), { color: "#b8bcc8", n: 50, speed: 4 });
            res();
          });
        });
      },
      hit: function (i) {
        AUDIO.sfx("hit");
        C.burst(scene, zero.position, { color: "#fff2c0", n: 80, speed: 9 });
        var from = zero.scale.x, to = 2.1 * (1 - i / 10) + 0.15;
        W.vivid.set(0.65 + i * 0.035);
        return new Promise(function (res) { C.tween(0.8, function (k) { zero.scale.setScalar(C.lerp(from, to, k)); zero.userData.fill = i / 10; }, res); });
      },
      miss: function () {
        AUDIO.sfx("whoosh");
        return new Promise(function (res) { var s0 = zero.scale.x; C.tween(0.6, function (k) { zero.scale.setScalar(s0 * (1 + Math.sin(k * Math.PI) * 0.25)); }, res); });
      },
      win: function () {
        pull.visible = false;
        return new Promise(function (res) { C.tween(0.8, function (k) { zero.scale.setScalar(Math.max(0.01, 0.15 * (1 - k))); }, function () { zero.visible = false; res(); }); });
      },
    };
    return W;
  }

  // ========================================================================
  //  4. THE STAR LABORATORY — high above Erid
  // ========================================================================
  function starlab() {
    var W = World("starlab"), r = C.rng(404);
    var B0 = base({
      fog: "#0a0a18", fogNear: 80, fogFar: 400,
      sky: { top: "#000006", mid: "#0a0a1e", bot: "#1a1208", stars: 1.5 },
      env: ["#2a3a6a", "#c8d0e0", "#3a2a18"],
      light: { sky: "#cfe0ff", ground: "#8a6a4a", hemi: 0.75, sun: "#fff4e0", sunI: 1.4, sunPos: V(40, 40, 30) },
    });
    var scene = W.scene = B0.scene; tickable(W, B0.sky);
    var WZ = -17;  // the xenonite wall between the human side and the hot Eridian side
    W.heightAt = function (x, z) { return Math.hypot(x * 0.85, z - 3) > 27 ? -6 : 0; };
    W.walkable = function (x, z) { return Math.hypot(x * 0.85, z - 3) < 24 && z > WZ + 2.2; };
    var ground = W.ground = C.terrain(90, 90, W.heightAt, function (x, z, y) {
      if (y < -1) return "#5a5e6a";
      var tx = Math.floor((x + 100) / 3), tz = Math.floor((z + 100) / 3);
      if (z < WZ) return (tx + tz) % 2 ? "#6a5240" : "#5e4838";
      var line = (Math.abs(((x + 100) % 3) - 1.5) > 1.42) || (Math.abs(((z + 100) % 3) - 1.5) > 1.42);
      return line ? "#9aa4b4" : (tx + tz) % 2 ? "#e8ecf2" : "#dde2ea";
    });
    scene.add(ground);
    // the planet Erid, wrapped in clouds the colour of rust and honey
    var eridTex = C.canvasTex(512, 256, function (g, w, h) {
      for (var y = 0; y < h; y++) {
        var b = Math.sin(y * 0.11) * 0.5 + Math.sin(y * 0.37 + 2) * 0.3 + Math.sin(y * 0.05) * 0.4;
        var c1 = b > 0.2 ? [214, 140, 70] : b > -0.3 ? [232, 190, 110] : [168, 92, 48];
        g.fillStyle = "rgb(" + c1.join(",") + ")"; g.fillRect(0, y, w, 1);
      }
      for (var i = 0; i < 400; i++) { g.fillStyle = "rgba(255,240,200," + Math.random() * 0.15 + ")"; g.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 2); }
    });
    var erid = mesh(new T.SphereGeometry(140, 64, 32), new T.MeshStandardMaterial({ map: eridTex, roughness: 0.9, emissive: "#3a2008", emissiveIntensity: 0.4 }), -60, -150, -230);
    erid.rotation.z = 0.3; erid.castShadow = false; erid.receiveShadow = false; scene.add(erid);
    var atm = C.glowSprite("#ffb060", 380, 0.35); atm.position.copy(erid.position); scene.add(atm);
    W.ticks.push(function (t) { erid.rotation.y = t * 0.01; });
    var sunS = C.glowSprite("#fff6e0", 50, 0.9); sunS.position.set(160, 80, -220); scene.add(sunS);
    var B = Batch({ r: 0.4, m: 0.2 });
    // white station modules around the deck
    var modM = std("#eef1f6", { r: 0.4, m: 0.2 }), ringM = std("#9aa4b4", { r: 0.4, m: 0.5 }), winM = std("#2a4a7a", { e: "#5ab0ff", ei: 0.6 });
    [[-26, -6, 0.3], [26, -4, -0.3], [-24, 16, 0.6], [25, 17, -0.6]].forEach(function (m) {
      var mod = new T.Group(); mod.position.set(m[0], 3.6, m[1]); mod.rotation.y = m[2]; scene.add(mod);
      var body = mesh(new T.CylinderGeometry(3.4, 3.4, 12, 24), modM); body.rotation.x = Math.PI / 2; mod.add(body);
      [-4, 0, 4].forEach(function (z) { mod.add(mesh(new T.TorusGeometry(3.45, 0.2, 8, 30), ringM, 0, 0, z)); });
      var win = mesh(new T.BoxGeometry(0.2, 0.8, 9), winM, (m[0] > 0 ? -1 : 1) * 3.38, 0.6, 0); mod.add(win);
      W.obstacles.push({ x: m[0], z: m[1], r: 5 });
    });
    // the curved monorail track around the deck, with its stopped little car
    for (var i = 0; i < 48; i++) {
      var a = i / 48 * Math.PI * 2, x = Math.cos(a) * 25 / 0.85, z = Math.sin(a) * 25 + 3;
      if (z < WZ + 1) continue;
      B.add(new T.BoxGeometry(2.2, 0.25, 0.5), V(x, 2.4, z), [0, -a + Math.PI / 2, 0], 1, "#8a94a4");
      if (i % 4 === 0) B.add(new T.CylinderGeometry(0.15, 0.2, 2.4, 8), V(x, 1.2, z), null, 1, "#9aa4b4");
    }
    B.add(new T.BoxGeometry(2.4, 1.4, 1.6), V(24 / 0.85, 3.3, 3), null, 1, "#4a8ad8");
    // the hot Eridian side: Astrophage tanks and the lockers (number thirty-six!)
    for (i = 0; i < 12; i++) B.add(new T.BoxGeometry(1.2, 3, 0.8), V(-7.8 + i * 1.4, 1.5, WZ - 9), null, 1, i === 7 ? "#c8a060" : "#8a7a6a");
    scene.add(B.build());
    [-12, 12].forEach(function (x) {
      var tank = mesh(new T.CylinderGeometry(1.4, 1.4, 5, 24), new T.MeshStandardMaterial({ color: "#5a3aff", emissive: "#4a2ad8", emissiveIntensity: 0.9, transparent: true, opacity: 0.85, roughness: 0.1 }), x, 2.5, WZ - 5);
      scene.add(tank); var tg = C.glowSprite("#7a5aff", 7, 0.5); tg.position.set(x, 2.5, WZ - 5); scene.add(tg);
    });
    var hot = new T.PointLight("#ff8a3a", 2, 30, 2); hot.position.set(0, 5, WZ - 6); scene.add(hot);
    var haze = tickable(W, C.field({ n: 50, r: 14, y0: 0, y1: 6, size: 4, color: "#ff9a5a", tex: C.smokeTex, normal: true, op: 0.22, wander: 0.4 })); haze.position.set(0, 0, WZ - 7); scene.add(haze);
    // the clear xenonite wall
    var wall = mesh(new T.BoxGeometry(44, 9, 0.3), new T.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.16, roughness: 0.02, metalness: 0.3, depthWrite: false }), 0, 4.5, WZ);
    wall.castShadow = false; scene.add(wall);
    scene.add(mesh(new T.BoxGeometry(44, 0.3, 0.6), std("#9aa4b4", { m: 0.6 }), 0, 9, WZ));
    // screens full of numbers (the computer that's losing them)
    var screens = [];
    function screenTex(v) { return C.textTex(v, { w: 512, h: 256, size: 92, color: "#7fe8ff", glow: "#3fb8ff", bg: "#061428", font: "monospace" }); }
    [[-9, 3.4, WZ + 0.6, 0], [9, 3.4, WZ + 0.6, 0], [-16, 2.6, 13.5, 1.9], [16, 2.6, 13.5, -1.9]].forEach(function (p) {
      var sm = new T.MeshBasicMaterial({ map: screenTex("0 0 0 0"), toneMapped: false });
      var sc = mesh(new T.PlaneGeometry(4.6, 2.3), sm, p[0], p[1], p[2]); sc.rotation.y = p[3]; sc.castShadow = false; scene.add(sc);
      C.put(scene, mesh(new T.BoxGeometry(4.9, 2.6, 0.2), std("#3a4250", { m: 0.5 }), p[0] - Math.sin(p[3]) * 0.12, p[1], p[2] - Math.cos(p[3]) * 0.12)).rotation.y = p[3];
      screens.push(sc);
    });
    var altScreen = mesh(new T.PlaneGeometry(7, 2.4), new T.MeshBasicMaterial({ map: screenTex("HEIGHT 500 km"), toneMapped: false }), 0, 7.4, WZ + 0.5); altScreen.castShadow = false; scene.add(altScreen);
    function setScreens(k) {
      var digits = function () { var s = ""; for (var j = 0; j < 4; j++) s += (Math.random() < k ? Math.floor(Math.random() * 10) : 0) + (j < 3 ? " " : ""); return s; };
      screens.forEach(function (sc) { sc.material.map.dispose(); sc.material.map = screenTex(digits()); });
      altScreen.material.map.dispose(); altScreen.material.map = screenTex("HEIGHT " + Math.round(500 + 400 * k) + " km");
    }
    var dust = tickable(W, C.field({ n: 60, r: 26, y0: 0.5, y1: 8, size: 0.15, color: "#cfe0ff", wander: 0.2, pulse: true })); scene.add(dust);

    W.vivid.add(scene);

    // ---- two Rockys: the false one waits on the Eridian side
    var fake = TEAM.buildRocky(false); fake.position.set(0, 0, WZ - 3); fake.rotation.y = 0; scene.add(fake);
    W.ticks.push(function (t, dt) { if (fake.visible) TEAM.animate(fake, dt); });
    var zero = TEAM.buildZero(1.5); zero.position.set(0, 4, WZ - 3.5); zero.visible = false; scene.add(zero);
    W.ticks.push(function (t, dt) { if (zero.visible) TEAM.animZero(zero, dt); });
    var column = tickable(W, C.field({ n: 70, r: 2.4, y0: 0, y1: 8, size: 2.4, color: "#6a6a78", tex: C.smokeTex, normal: true, op: 0.5, vy: 1.2, wander: 0.8 }));
    column.position.set(0, 0, WZ - 3.5); column.visible = false; scene.add(column);
    var stoneN = TEAM.buildNumber(4, "#9fd0ff"); stoneN.visible = false; scene.add(stoneN); W.objs.stone = stoneN;
    W.ticks.push(function (t) { stoneN.userData.tick(t); });
    W.objs.fake = fake; W.objs.zero = zero; W.objs.column = column; W.objs.WZ = WZ; W.objs.setScreens = setScreens;
    W.reset = function () {
      fake.visible = true; fake.userData.melt = null; fake.userData.parts.body.scale.set(1, 1, 1);
      fake.traverse(function (x) { if (x.isMesh) { x.material.opacity = 1; x.material.transparent = false; } });
      zero.visible = false; zero.scale.setScalar(1.5); column.visible = false; stoneN.visible = false; setScreens(0.1);
    };
    W.reset();
    W.spawn = { x: 0, z: 22, face: Math.PI };
    W.letterSpots = [[-12, 16], [12, 13], [-14, 2], [13, -4], [-4, 6]];
    W.encSpot = { x: 0, z: -9.5 };
    W.enc = {
      islaAt: { x: 0, z: -11 }, face: V(0, 3, WZ - 3),
      cam: { pos: V(4.2, 3.4, -1), look: V(-0.6, 3.2, WZ - 3) },
      target: function () { return zero.position.clone(); },
      begin: function () {
        AUDIO.sfx("rumble"); fake.userData.melt = 0;
        return new Promise(function (res) {
          C.tween(2, function (k) { fake.userData.melt = k; }, function () {
            fake.visible = false; zero.visible = true; column.visible = true; setScreens(0);
            C.burst(scene, zero.position, { color: "#5a5a68", n: 80, speed: 6, normal: true, tex: C.smokeTex, size: 1.6, grav: -1 });
            res();
          });
        });
      },
      hit: function (i) {
        AUDIO.sfx("hit");
        C.burst(scene, zero.position, { color: "#bff0ff", n: 80, speed: 9 });
        setScreens(i / 10);
        W.vivid.set(0.65 + i * 0.035);
        var from = zero.scale.x, to = 1.5 * (1 - i / 10) + 0.2;
        return new Promise(function (res) { C.tween(0.8, function (k) { zero.scale.setScalar(C.lerp(from, to, k)); zero.userData.fill = i / 10; }, res); });
      },
      miss: function () { AUDIO.sfx("whoosh"); setScreens(0.05); return C.wait(0.7); },
      win: function () {
        return new Promise(function (res) { C.tween(0.8, function (k) { zero.scale.setScalar(Math.max(0.01, 0.2 * (1 - k))); }, function () { zero.visible = false; column.visible = false; res(); }); });
      },
    };
    return W;
  }

  // ========================================================================
  //  5. THE SEVENTH SEA — the gray, silent sea and the lighthouse
  // ========================================================================
  function sea() {
    var W = World("sea"), r = C.rng(505);
    var B0 = base({
      fog: "#bcd8e8", fogNear: 60, fogFar: 220,
      sky: { top: "#3a8ad8", mid: "#bfe4f8", bot: "#e8f4f8", sunDir: V(0.5, 0.35, -1), sun: "#fff4d0", sunSize: 2 },
      env: ["#8ac8f8", "#e8f4ff", "#c8b88a"],
      light: { sky: "#d8f0ff", ground: "#c8b88a", hemi: 0.8, sun: "#fff4dc", sunI: 1.6, sunPos: V(30, 45, 25) },
    });
    var scene = W.scene = B0.scene; tickable(W, B0.sky);
    var LZ = -29;
    W.heightAt = function (x, z) {
      var island = 1.6 - Math.pow(Math.hypot(x * 0.8, z - 8) / 22, 2) * 3.2;
      var bar = (Math.abs(x) < 3.2 && z < -4 && z > LZ) ? 0.4 : -3;
      var lh = 1.2 - Math.pow(Math.hypot(x, z - LZ) / 8, 2) * 2.2;
      return Math.max(island, bar, lh) + C.noise(x * 0.2, z * 0.2) * 0.25;
    };
    W.walkable = function (x, z) { return W.heightAt(x, z) > 0.15 && Math.hypot(x, z - LZ) > 4.2 && !(z < LZ + 7.5 && Math.abs(x) < 4 && z > LZ + 3); };
    var ground = W.ground = C.terrain(220, 200, W.heightAt, function (x, z, y) {
      if (y < -0.4) return "#c8b890";
      if (y < 0.35) return "#e8d8a8";
      var n = C.noise(x * 0.4, z * 0.4);
      if (y > 1.1 && Math.hypot(x * 0.8, z - 8) < 12) return n > 0.5 ? "#7ab84a" : "#6aa83f";
      return n > 0.5 ? "#f2e4b8" : "#e8d8a8";
    });
    scene.add(ground);
    var seaM = water(400, 400, "#3aa0c8", { op: 0.9, r: 0.04 }); seaM.position.y = 0; scene.add(seaM); tickable(W, seaM);
    W.objs.sea = seaM;
    var B = Batch({ r: 0.8 });
    for (var i = 0; i < 14; i++) {
      var a = r() * Math.PI * 2, d = 9 + r() * 10, x = Math.cos(a) * d / 0.8, z = Math.sin(a) * d + 8;
      if (W.heightAt(x, z) < 0.6 || Math.abs(x) < 4) continue;
      addPalm(B, x, W.heightAt(x, z) - 0.2, z, 0.8 + r() * 0.4, r);
      W.obstacles.push({ x: x, z: z, r: 0.6 });
    }
    for (i = 0; i < 30; i++) {
      x = (r() - 0.5) * 36; z = r() * 30 - 6;
      if (!W.walkable(x, z)) continue;
      if (r() < 0.4) addRock(B, x, W.heightAt(x, z) - 0.2, z, 0.4 + r() * 0.6, "#9a9488", r);
      else B.add(new T.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), V(x, W.heightAt(x, z), z), null, [1, 0.6, 1.3], r() < 0.5 ? "#ffe6d0" : "#ffb8a8");
    }
    // kelp drying on the sand
    for (i = 0; i < 16; i++) { x = (r() - 0.5) * 30; z = r() * 24 - 6; if (!W.walkable(x, z)) continue; B.add(new T.BoxGeometry(1.6, 0.04, 0.25), V(x, W.heightAt(x, z) + 0.03, z), [0, r() * 3, 0], 1, "#4a6a2a"); }
    // the seven green islands, far out
    for (i = 0; i < 7; i++) {
      a = Math.PI * (1.15 + i / 6 * 0.7); d = 90 + r() * 40;
      B.add(new T.ConeGeometry(10 + r() * 10, 8 + r() * 10, 9), V(Math.cos(a) * d, 2, Math.sin(a) * d), null, [1, 1, 0.8], i % 2 ? "#4a8a3a" : "#5a9a44");
    }
    // the lighthouse on its rocky islet
    var lx = 0, lz = LZ;
    for (i = 0; i < 6; i++) B.add(new T.CylinderGeometry(2.6 - i * 0.18, 2.8 - i * 0.18, 2.4, 24), V(lx, 1 + i * 2.4, lz), null, 1, i % 2 ? "#d84a3a" : "#f4f2ee");
    B.add(new T.CylinderGeometry(2.0, 2.0, 0.4, 24), V(lx, 15.4, lz), null, 1, "#3a3a44");
    B.add(new T.ConeGeometry(1.9, 1.8, 24), V(lx, 18.6, lz), null, 1, "#3a3a44");
    B.add(new T.BoxGeometry(1.4, 2.4, 0.4), V(lx, 2.2, lz + 2.6), null, 1, "#4a3a2a");
    scene.add(B.build());
    var lampGlass = mesh(new T.CylinderGeometry(1.5, 1.5, 2.2, 20, 1, true), new T.MeshStandardMaterial({ color: "#e8f4ff", transparent: true, opacity: 0.3, roughness: 0.05, emissive: "#fff0b0", emissiveIntensity: 0 }), lx, 16.7, lz); scene.add(lampGlass);
    var beam = new T.Mesh(new T.ConeGeometry(4, 40, 24, 1, true), new T.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    beam.rotation.z = Math.PI / 2; beam.position.x = 20; var beamG = new T.Group(); beamG.position.set(lx, 16.7, lz); beamG.add(beam); scene.add(beamG);
    var lampGlow = C.glowSprite("#fff0b0", 10, 0); lampGlow.position.set(lx, 16.7, lz); scene.add(lampGlow);
    W.ticks.push(function (t, dt) { beamG.rotation.y += dt * 0.5; });
    var gulls = tickable(W, C.field({ n: 12, r: 40, y0: 12, y1: 22, size: 0.9, color: "#ffffff", wander: 2, op: 0.8 })); scene.add(gulls);
    var spray = tickable(W, C.field({ n: 60, r: 30, y0: 0, y1: 2, size: 0.3, color: "#e8fbff", wander: 0.6, pulse: true })); scene.add(spray);

    W.vivid.add(scene);

    // ---- the magic square, in front of the lighthouse
    var SQ = [[2, 7, 6], [9, 5, 1], [4, 3, 8]], tiles = {}, TS = 1.35;
    var sqZ = LZ + 5.8, slab = mesh(new T.BoxGeometry(TS * 3 + 0.5, 0.2, TS * 3 + 0.5), std("#9a9488", { r: 0.8 }), 0, W.heightAt(0, sqZ) + 0.08, sqZ); scene.add(slab);
    var sy = slab.position.y + 0.12;
    for (var row = 0; row < 3; row++) for (var col = 0; col < 3; col++) {
      var v = SQ[row][col], tg = new T.Group();
      tg.position.set((col - 1) * TS, sy, sqZ + (row - 1) * TS);
      var tile = mesh(new T.BoxGeometry(TS - 0.1, 0.12, TS - 0.1), std("#f4f2ee", { r: 0.5, e: "#7fe0ff", ei: 0 })); tg.add(tile);
      var lbl = mesh(new T.PlaneGeometry(TS * 0.8, TS * 0.8), new T.MeshBasicMaterial({ map: C.textTex(v, { w: 256, h: 256, size: 190, color: "#2a3a6a" }), transparent: true, opacity: 0 }), 0, 0.08, 0);
      lbl.rotation.x = -Math.PI / 2; lbl.castShadow = false; tg.add(lbl);
      tg.userData = { tile: tile, lbl: lbl }; scene.add(tg); tiles[v] = tg;
    }
    // the order the team places them in (from the story), with Isla taking the middle
    var ORDER = [2, 7, 6, 9, 1, 4, 3, 8, 5], PLACER = ["hermione", "grace", "seven", "firepaw", "fireheart", "rocky", "pikachu", "pepper", "isla"];
    var stranger = TEAM.buildStranger(); stranger.position.set(-4.2, W.heightAt(-4.2, LZ + 8), LZ + 8); stranger.userData.baseY = stranger.position.y; stranger.rotation.y = 0.9; scene.add(stranger); stranger.visible = false;
    W.ticks.push(function (t, dt) { if (stranger.visible) TEAM.animate(stranger, dt); });
    var lapras = TEAM.buildLapras(); lapras.position.set(14, -4, LZ + 4); lapras.rotation.y = -1.2; lapras.userData.baseY = 0.2; lapras.visible = false; scene.add(lapras);
    W.ticks.push(function (t, dt) { if (lapras.visible) TEAM.animate(lapras, dt); });
    var stoneN = TEAM.buildNumber(5, "#7fe0ff"); stoneN.visible = false; scene.add(stoneN); W.objs.stone = stoneN;
    W.ticks.push(function (t) { stoneN.userData.tick(t); });
    W.objs.lamp = function (k) { lampGlass.material.emissiveIntensity = k * 1.5; beam.material.opacity = k * 0.18; lampGlow.material.opacity = k * 0.9; };
    W.objs.stranger = stranger; W.objs.lapras = lapras; W.objs.LZ = LZ; W.objs.sqZ = sqZ; W.objs.sy = sy;
    W.objs.waves = function (k) { seaM.material.normalScale.set(0.05 + k * 0.9, 0.05 + k * 0.9); };
    W.reset = function () {
      Object.keys(tiles).forEach(function (v) { tiles[v].userData.lbl.material.opacity = 0; tiles[v].userData.tile.material.emissiveIntensity = 0; });
      W.objs.lamp(0); W.objs.waves(0); stranger.visible = true; TEAM.unhood(stranger, false); lapras.visible = false; stoneN.visible = false;
    };
    W.reset();
    W.spawn = { x: 0, z: 22, face: Math.PI };
    W.letterSpots = [[-11, 17], [11, 13], [-13, 4], [12, 2], [0, -10]];
    W.encSpot = { x: 0, z: -14.5 };
    W.enc = {
      islaAt: { x: 0, z: sqZ + 4.3 }, face: V(0, 0, sqZ),
      cam: { pos: V(0.8, 6.8, sqZ + 12.5), look: V(0, 0.4, sqZ - 0.6) },
      target: function (i) { var v = ORDER[Math.min(i, 8)]; return tiles[v].position.clone().add(V(0, 0.2, 0)); },
      assister: function (i) { return PLACER[Math.min(i, 8)]; },
      begin: function () { return C.wait(0.3); },
      hit: function (i) {
        W.vivid.set(0.55 + i * 0.03);
        if (i <= 9) {
          var t = tiles[ORDER[i - 1]];
          AUDIO.sfx("place");
          C.burst(scene, t.position.clone().add(V(0, 0.3, 0)), { color: "#bff0ff", n: 40, speed: 5 });
          return new Promise(function (res) { C.tween(0.6, function (k) { t.userData.lbl.material.opacity = k; t.userData.tile.material.emissiveIntensity = k * 0.35; }, res); });
        }
        // every line makes fifteen: the square blazes and the lighthouse lights
        AUDIO.sfx("fanfare");
        Object.keys(tiles).forEach(function (v) { C.burst(scene, tiles[v].position.clone().add(V(0, 0.3, 0)), { color: "#ffffff", n: 20, speed: 6 }); });
        stoneN.visible = true; stoneN.position.set(0, sy + 0.4, sqZ);
        return new Promise(function (res) {
          C.tween(1.4, function (k) { Object.keys(tiles).forEach(function (v) { tiles[v].userData.tile.material.emissiveIntensity = 0.35 + k * 1.2; }); stoneN.position.y = sy + 0.4 + k * 1.6; W.objs.lamp(k); }, res);
        });
      },
      miss: function () { AUDIO.sfx("fizzle"); return C.wait(0.6); },
      win: function () { return C.wait(0.2); },
    };
    return W;
  }

  // (the Space Between and the finale, The Number Ten, are built in finale.js)

  var BUILDERS = { hogwarts: hogwarts, ravenskill: ravenskill, forest: forest, starlab: starlab, sea: sea };
  var cache = {};
  function get(id) {
    if (!cache[id]) {
      var W = cache[id] = BUILDERS[id]();
      if (window.STAGES) STAGES.attach(W);
      if (!W.stages) W.stages = [{ spot: W.encSpot, enc: W.enc }];
    }
    return cache[id];
  }
  function register(id, fn) { BUILDERS[id] = fn; }
  function drop(id) { delete cache[id]; }
  return { BUILDERS: BUILDERS, get: get, drop: drop, register: register, World: World, base: base, tickable: tickable, addHouse: addHouse, lamp: lamp, Batch: Batch, water: water, addTree: addTree, addRock: addRock, addPine: addPine, addPalm: addPalm, addTower: addTower, numberPlaque: numberPlaque, lightPlaque: lightPlaque };
})();
