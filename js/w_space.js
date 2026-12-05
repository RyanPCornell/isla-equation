// ============================================================================
//  SPACE (cutscenes only): Earth, the Moon, the sun with its Astrophage, the
//  Thimble shuttle, the Aeolus rocket's upper stage and the Aeolus probe, and
//  a cloud of green Taumoeba sparks. Each cutscene moves these as it needs.
// ============================================================================
KIT.register("space", function () {
  var C = CORE, T = THREE, K = KIT, V = K.V, std = C.std, mesh = C.mesh;
  var W = K.World("space");
  var B0 = W.B0 = K.base({
    fog: "#000000", fogNear: 2000, fogFar: 4000,
    sky: { top: "#000000", mid: "#02030a", bot: "#000000", sunDir: V(-0.6, 0.1, -0.8), sun: "#ffe8c0", sunSize: 0, stars: 2.2 },
    env: ["#8a8a9a", "#2a2a34", "#0a0a10"],
    light: { sky: "#9ab0e8", ground: "#101018", hemi: 0.35, sun: "#fff4e0", sunI: 2.2, sunPos: V(-200, 30, -300), shadowR: 30 },
  });
  var scene = W.scene = B0.scene; K.tickable(W, B0.sky);
  W.heightAt = function () { return 0; }; W.walkable = function () { return true; };
  W.ground = new T.Object3D(); W.floors = [];
  var stars = C.field({ n: 900, r: 400, y0: -300, y1: 300, size: 1.6, color: "#e8eeff", wander: 0.01, pulse: true }); stars.position.z = -100; scene.add(stars);
  var earth = new T.Mesh(new T.SphereGeometry(60, 96, 64), new T.MeshStandardMaterial({ map: K.earthTex(), roughness: 0.65, emissive: "#0a1a3a", emissiveIntensity: 0.25 }));
  earth.position.set(0, -70, 0); scene.add(earth);
  var atmo = new T.Mesh(new T.SphereGeometry(62.5, 64, 40), new T.MeshBasicMaterial({ color: "#6ab0ff", transparent: true, opacity: 0.16, blending: T.AdditiveBlending, side: T.BackSide, depthWrite: false })); atmo.position.copy(earth.position); scene.add(atmo);
  var moon = mesh(new T.SphereGeometry(16, 64, 40), std("#a8a8b0", { r: 0.95 }), 160, 30, -260); scene.add(moon);
  var MB = K.Batch({ r: 1 }); for (var i = 0; i < 26; i++) { var a = Math.random() * 6.28, b = Math.random() * 3.1; MB.add(new T.CylinderGeometry(0.8 + Math.random() * 2, 0.5, 0.4, 14), V(Math.sin(b) * Math.cos(a) * 16, Math.cos(b) * 16, Math.sin(b) * Math.sin(a) * 16), [b, a, 0], 1, "#88888f"); }
  var mb = MB.build(); moon.add(mb);
  var sun = CAST.buildSun(40); sun.position.set(-260, 40, -420); scene.add(sun); sun.userData.setDim(1);
  var shuttle = CAST.buildShuttle(); scene.add(shuttle); shuttle.visible = false;
  var aeolus = CAST.buildAeolus(); scene.add(aeolus); aeolus.visible = false;
  var rocket = CAST.buildRocket(); scene.add(rocket); rocket.visible = false;
  var spores = C.field({ n: 400, r: 14, y0: -10, y1: 10, size: 0.5, color: "#7aff9a", wander: 0.8, pulse: true }); scene.add(spores); spores.visible = false;
  W.ticks.push(function (t, dt) {
    stars.userData.tick(t, dt); sun.userData.tick(t); earth.rotation.y += dt * 0.01; moon.rotation.y += dt * 0.004;
    if (spores.visible) spores.userData.tick(t, dt);
  });
  W.stages = []; W.spawn = { x: 0, z: 0, face: 0 }; W.letterSpots = []; W.hatSpot = [0, 0];
  W.look = { bloom: 0.8, vig: 0.45 };
  W.objs = { earth: earth, atmo: atmo, moon: moon, sun: sun, shuttle: shuttle, aeolus: aeolus, rocket: rocket, spores: spores, stars: stars };
  return W;
});
