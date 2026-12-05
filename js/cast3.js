// ============================================================================
//  ISLA AND THE EQUATION — the new cast and props.
//  Eva Stratt (tall, no-nonsense), Admiral Harlan Voss (two rows of gold
//  buttons), Dr. Grace (already in the roster), Rocky in his rolling xenonite
//  bubble, and the hardware: the little test probes, the Aeolus probe, and the
//  Aeolus rocket.
// ============================================================================
(function () {
  var C = CORE, T = THREE, V = function (x, y, z) { return new T.Vector3(x || 0, y || 0, z || 0); }, std = C.std, mesh = C.mesh, sphere = C.sphere;
  var build1 = CAST.build;
  CAST.build = function () {
    var M = build1();
    M.stratt = TEAM.buildPerson({ hair: "bun", hairColor: "#c8a46a", top: "#2a3448", bottom: "#2a3448", shoes: "#1a1a1e", eyes: "#4a6a8a", scale: 1.3 });
    M.voss = buildVoss();
    return M;
  };

  // the Admiral: navy uniform, cap, two rows of gleaming buttons and a row of ribbons
  function buildVoss() {
    var v = TEAM.buildPerson({ hair: "messy", hairColor: "#c8c8cc", top: "#1c2a4a", bottom: "#1c2a4a", shoes: "#0e0e12", eyes: "#3a3a3a", cap: "#1c2a4a", scale: 1.32 });
    var torso = v.userData.parts.torso;
    if (torso) {
      var gold = std("#e8c040", { m: 0.9, r: 0.25, e: "#5a4010", ei: 0.4 });
      for (var i = 0; i < 4; i++) [-1, 1].forEach(function (s) { torso.add(mesh(sphere(0.022, 8, 6), gold, 0.07 * s, 0.5 - i * 0.1, 0.188)); });
      ["#c83a3a", "#3a6ac8", "#e8c040", "#3a9a5a"].forEach(function (c, k) { torso.add(mesh(new T.BoxGeometry(0.05, 0.03, 0.02), std(c), -0.13 + (k % 2) * 0.05, 0.52 - Math.floor(k / 2) * 0.035, 0.18)); });
    }
    return v;
  }
  function buildStratt() { return TEAM.buildPerson({ hair: "bun", hairColor: "#c8a46a", top: "#2a3448", bottom: "#2a3448", shoes: "#1a1a1e", eyes: "#4a6a8a", scale: 1.3 }); }
  CAST.buildVoss = buildVoss; CAST.buildStratt = buildStratt;
  // ======================================================================== the hardware
  var hull = function () { return std("#e8ecf2", { m: 0.55, r: 0.28 }); }, foil = function () { return std("#e8b040", { m: 0.95, r: 0.22, e: "#3a2a08", ei: 0.25 }); };
  // a little test probe, the size of a microwave, with a helium tank and solar wings
  function buildProbe(color) {
    var g = new T.Group();
    g.add(mesh(new T.BoxGeometry(0.7, 0.45, 0.55), foil(), 0, 0, 0));
    g.add(mesh(sphere(0.16, 16, 12), hull(), 0, 0.3, 0));
    var stripe = mesh(new T.BoxGeometry(0.72, 0.08, 0.57), std(color || "#5a8aff", { e: color || "#5a8aff", ei: 0.4 }), 0, -0.12, 0); g.add(stripe);
    [-1, 1].forEach(function (s) { var w = mesh(new T.BoxGeometry(0.9, 0.02, 0.4), std("#2a3a7a", { m: 0.6, r: 0.25, e: "#1a2a6a", ei: 0.3 }), s * 0.82, 0, 0); g.add(w); });
    var noz = mesh(new T.ConeGeometry(0.12, 0.22, 14, 1, true), std("#8a8a92", { m: 0.8, r: 0.3, side: T.DoubleSide }), 0, 0, -0.38); noz.rotation.x = -Math.PI / 2; g.add(noz);
    var fl = C.glowSprite("#9ad8ff", 0.8, 0); fl.position.z = -0.55; g.add(fl); g.userData.flame = fl;
    return g;
  }
  // the Aeolus probe: a golden heat shield up front, a Taumoeba tank behind it
  function buildAeolus() {
    var g = new T.Group();
    var shield = mesh(new T.CylinderGeometry(0.05, 1.1, 0.35, 40), std("#d8d8e0", { m: 0.9, r: 0.18 }), 0, 0, 0.9); shield.rotation.x = Math.PI / 2; g.add(shield);
    var shieldFace = mesh(new T.CircleGeometry(1.1, 40), std("#c89a3a", { m: 0.95, r: 0.2, e: "#5a3008", ei: 0.4 }), 0, 0, 1.08); g.add(shieldFace); g.userData.shield = shieldFace;
    (function (o) { o.rotation.x = Math.PI / 2; g.add(o); })(mesh(new T.CylinderGeometry(0.42, 0.5, 1.4, 24), foil(), 0, 0, 0.05));
    var tank = mesh(sphere(0.38, 24, 16), new T.MeshStandardMaterial({ color: "#7af0c8", emissive: "#2aa880", emissiveIntensity: 0.8, transparent: true, opacity: 0.85, roughness: 0.1 }), 0, 0, -0.75); g.add(tank); g.userData.tank = tank;
    [-1, 1].forEach(function (s) {
      var arm = mesh(new T.BoxGeometry(0.9, 0.05, 0.05), hull(), s * 0.85, 0, -0.2); g.add(arm);
      var pan = mesh(new T.BoxGeometry(1.4, 0.03, 0.7), std("#2a3a8a", { m: 0.6, r: 0.2, e: "#18286a", ei: 0.35 }), s * 1.9, 0, -0.2); g.add(pan);
    });
    var dish = mesh(new T.SphereGeometry(0.3, 20, 10, 0, Math.PI * 2, 0, 0.9), hull(), 0, 0.55, -0.4); g.add(dish);
    var eng = C.glowSprite("#9ad8ff", 1.6, 0); eng.position.z = -1.3; g.add(eng); g.userData.flame = eng;
    return g;
  }
  // the Aeolus rocket on its pad (for the cosmodrome)
  function buildRocket() {
    var g = new T.Group(), white = std("#f2f2f4", { r: 0.4, m: 0.2 }), dark = std("#2a2c34", { r: 0.5 }), orange = std("#e8803a", { r: 0.5 });
    g.add(mesh(new T.CylinderGeometry(0.9, 0.9, 10, 32), white, 0, 5, 0));
    g.add(mesh(new T.CylinderGeometry(0.92, 0.92, 0.6, 32), dark, 0, 9.4, 0));
    g.add(mesh(new T.CylinderGeometry(0.75, 0.9, 3, 32), white, 0, 11.5, 0));
    var nose = mesh(new T.ConeGeometry(0.75, 2.4, 32), white, 0, 14.2, 0); g.add(nose);
    g.add(mesh(new T.CylinderGeometry(0.92, 0.92, 0.5, 32), orange, 0, 2.2, 0));
    for (var i = 0; i < 4; i++) {
      var a = i / 4 * Math.PI * 2, bx = Math.cos(a) * 1.25, bz = Math.sin(a) * 1.25;
      g.add(mesh(new T.CylinderGeometry(0.38, 0.42, 5.4, 18), white, bx, 2.9, bz));
      g.add(mesh(new T.ConeGeometry(0.38, 1.2, 18), white, bx, 6.2, bz));
      var fin = mesh(new T.BoxGeometry(0.06, 1.2, 0.8), dark, Math.cos(a) * 1.7, 0.9, Math.sin(a) * 1.7); fin.rotation.y = -a; g.add(fin);
    }
    var lbl = C.textTex("AEOLUS", { w: 512, h: 128, size: 92, color: "#1a2a5a", bg: "rgba(0,0,0,0)" });
    var tag = new T.Mesh(new T.PlaneGeometry(0.9, 3.6), new T.MeshStandardMaterial({ map: lbl, transparent: true })); tag.position.set(0, 6, 0.91); tag.rotation.z = Math.PI / 2; g.add(tag);
    var fl = new T.Group(); g.add(fl); g.userData.flame = fl;
    var flameM = new T.MeshBasicMaterial({ color: "#ffd27a", transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false });
    for (var f = 0; f < 5; f++) { var c = mesh(new T.ConeGeometry(f ? 0.4 : 0.7, f ? 3 : 5, 16, 1, true), flameM, f ? Math.cos(f / 4 * 6.28) * 1.25 : 0, f ? -1.4 : -2.3, f ? Math.sin(f / 4 * 6.28) * 1.25 : 0); c.rotation.x = Math.PI; c.castShadow = false; fl.add(c); }
    var glow = C.glowSprite("#ffb050", 14, 0.9); glow.position.y = -2; fl.add(glow);
    fl.visible = false;
    return g;
  }
  // a hand-sized Sputnik: a shiny ball with four long antennas
  function buildSputnik(s) {
    var g = new T.Group();
    g.add(mesh(sphere(0.6, 32, 24), std("#d8dce4", { m: 0.95, r: 0.12 }), 0, 0, 0));
    for (var i = 0; i < 4; i++) { var a = mesh(new T.CylinderGeometry(0.02, 0.02, 2.6, 6), std("#c8ccd4", { m: 0.9, r: 0.2 }), 0, 0, 0); var ang = (i - 1.5) * 0.25; a.rotation.set(Math.PI / 2 - 0.5 + ang * 0.4, 0, ang); a.position.set(Math.sin(ang) * 1.3, -0.4, -1.1); g.add(a); }
    g.scale.setScalar(s || 1);
    return g;
  }
  // the sun, with Astrophage dimming it: a glowing ball whose dark patches fade as it heals
  function buildSun(r) {
    var g = new T.Group();
    var mat = new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, dim: { value: 1 } },
      vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix*normal); vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: [
        "uniform float t; uniform float dim; varying vec3 vN; varying vec3 vP;",
        "float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }",
        "float n(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);",
        "  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }",
        "void main(){ vec3 p = normalize(vP);",
        "  float g = n(p*6.0+vec3(t*0.15)) * 0.6 + n(p*14.0-vec3(t*0.3)) * 0.4;",
        "  float rim = pow(1.0 - abs(dot(vN, vec3(0,0,1))), 1.6);",
        "  vec3 col = mix(vec3(1.0,0.55,0.12), vec3(1.0,0.92,0.55), g);",
        "  float spots = smoothstep(0.55, 0.75, n(p*3.0+vec3(2.0,t*0.05,1.0)));",
        "  col = mix(col, vec3(0.18,0.08,0.06), spots * dim * 0.85);",
        "  col += vec3(1.0,0.5,0.2) * rim * 0.8;",
        "  gl_FragColor = vec4(col * (1.6 - dim * 0.5), 1.0); }",
      ].join("\n"),
    });
    var ball = new T.Mesh(sphere(r, 64, 48), mat); g.add(ball);
    var corona = C.glowSprite("#ffb050", r * 4.2, 0.75); g.add(corona);
    var corona2 = C.glowSprite("#ffe0a0", r * 2.6, 0.6); g.add(corona2);
    g.userData = { mat: mat, corona: corona, corona2: corona2, setDim: function (d) { mat.uniforms.dim.value = d; corona.material.opacity = 0.85 - d * 0.45; corona2.material.opacity = 0.7 - d * 0.3; }, tick: function (t) { mat.uniforms.t.value = t; ball.rotation.y = t * 0.02; } };
    return g;
  }
  // the Thimble: the little white shuttle Grace named after Isla's lucky charm
  function buildShuttle() {
    var g = new T.Group(), white = std("#f4f6fa", { m: 0.3, r: 0.3 }), dark = std("#2a2c34", { r: 0.5 }), silver = std("#c8ccd4", { m: 0.9, r: 0.2 });
    var body = mesh(new T.CylinderGeometry(0.9, 1.0, 4.2, 28), white, 0, 0, 0); body.rotation.x = Math.PI / 2; g.add(body);
    var nose = mesh(new T.SphereGeometry(0.9, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 0, 2.1); nose.rotation.x = Math.PI / 2; g.add(nose);
    var cap = mesh(new T.SphereGeometry(0.92, 28, 16, 0, Math.PI * 2, 0, 0.5), silver, 0, 0, 2.15); cap.rotation.x = Math.PI / 2; g.add(cap);   // the shiny thimble cap
    for (var d = 0; d < 6; d++) for (var e = 0; e < 3; e++) { var dim = mesh(new T.SphereGeometry(0.06, 6, 4), std("#9aa0aa", { m: 0.9, r: 0.3 }), Math.cos(d / 6 * 6.28) * 0.5 * (e + 1) / 3, Math.sin(d / 6 * 6.28) * 0.5 * (e + 1) / 3, 2.96 - e * 0.08); g.add(dim); }
    var win = mesh(new T.BoxGeometry(0.9, 0.3, 0.6), std("#1a2a4a", { m: 0.6, r: 0.1, e: "#3a6ab8", ei: 0.4 }), 0, 0.62, 1.6); win.rotation.x = -0.3; g.add(win);
    [-1, 1].forEach(function (s) { var wg = mesh(new T.BoxGeometry(2.2, 0.08, 1.6), white, s * 1.6, -0.3, -0.8); wg.rotation.y = s * 0.35; g.add(wg); var tip = mesh(new T.BoxGeometry(0.1, 0.5, 0.6), std("#c83a3a"), s * 2.6, -0.1, -1.2); g.add(tip); });
    g.add(mesh(new T.BoxGeometry(0.08, 1.2, 1.2), white, 0, 0.9, -1.5));
    var tag = new T.Mesh(new T.PlaneGeometry(2.4, 0.5), new T.MeshStandardMaterial({ map: C.textTex("THE THIMBLE", { w: 512, h: 110, size: 72, color: "#1a2a5a" }), transparent: true })); tag.position.set(-1.02, 0, 0.2); tag.rotation.y = -Math.PI / 2; g.add(tag);
    var tag2 = tag.clone(); tag2.position.x = 1.02; tag2.rotation.y = Math.PI / 2; g.add(tag2);
    var eng = mesh(new T.CylinderGeometry(0.6, 0.8, 0.5, 20), dark, 0, 0, -2.3); eng.rotation.x = Math.PI / 2; g.add(eng);
    var fl = new T.Group(); fl.position.z = -2.6; g.add(fl); g.userData.flame = fl;
    var fm = new T.MeshBasicMaterial({ color: "#9ad8ff", transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
    var cone = mesh(new T.ConeGeometry(0.55, 3, 16, 1, true), fm, 0, 0, -1.5); cone.rotation.x = -Math.PI / 2; cone.castShadow = false; fl.add(cone);
    var gl = C.glowSprite("#9ad8ff", 4, 0.9); fl.add(gl);
    return g;
  }
  CAST.buildShuttle = buildShuttle;
  CAST.buildProbe = buildProbe; CAST.buildAeolus = buildAeolus; CAST.buildRocket = buildRocket; CAST.buildSputnik = buildSputnik; CAST.buildSun = buildSun;

  // ======================================================================== the souvenirs: one hidden in every chapter
  var SOUV = {
    home: ["baker", "Baker's Hat", "the bake-sale box in the kitchen"],
    gate: ["goggles", "Flight Goggles", "the JPL gift shop window"],
    selection: ["antenna", "Rover Antennae", "a model of a Mars rover"],
    meet: ["wizard", "Math Sorceress Hat", "Rocky, who made it out of a lab beaker cover"],
    board: ["cowboy", "Grace's Old Hat", "under a pile of whiteboard markers"],
    lunch: ["chef", "Chef's Hat", "the cafeteria kitchen"],
    wetlands: ["leafcrown", "Fern Crown", "the Oregon ferns"],
    admiral: ["pilgrim", "Paper Admiral's Hat", "a folded flight plan the Admiral threw away"],
    moon: ["space", "Space Helmet", "the lunar base airlock"],
    cosmo: ["lion", "Fur Steppe Hat", "the museum coat rack in Kazakhstan"],
    sun: ["goldcrown", "Sun Crown", "the mission control prize shelf"],
    party: ["flowercrown", "Flower Crown", "the party piñata"],
  };
  var byId = {}; Object.keys(SOUV).forEach(function (w) { byId[SOUV[w][0]] = w; });
  CAST.HATS.forEach(function (h) {
    var w = byId[h.id];
    if (w) { h.world = w; h.name = SOUV[w][1]; h.from = SOUV[w][2]; h.stars = 0; h.quest = false; }
    else { h.world = null; if (h.id === "jester") { h.name = "Jester's Hood"; h.stars = 60; h.from = "the team (earn 60 stars)"; } else if (h.quest) { h.stars = 100; h.from = "earn 100 stars"; } }
  });
})();
