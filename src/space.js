import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { planets } from "./planets.js";
import * as shaders from "./shaders.js";
gsap.registerPlugin(ScrollTrigger);
const $ = (id) => document.getElementById(id);
export async function createSpace({ motion = true } = {}) {
  let daylight = document.documentElement.dataset.theme === "light";
  const mobile = matchMedia("(max-width:700px)").matches;
  const renderer = new THREE.WebGLRenderer({
    canvas: $("universe"),
    antialias: !mobile,
    alpha: true,
    powerPreference: "high-performance",
  });
  let dpr = Math.min(devicePixelRatio, mobile ? 1.25 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const world = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(
      42,
      innerWidth / innerHeight,
      0.1,
      250,
    );
  camera.position.set(0, 0, 16);
  const daylightSky = new THREE.Color(0xe7eef5);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(world, camera));
  const grade = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uLens: { value: 0 },
      uCenter: { value: new THREE.Vector2(0.5, 0.5) },
    },
    vertexShader:
      "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "uniform sampler2D tDiffuse;uniform float uTime;uniform float uIntensity;uniform float uLens;uniform vec2 uCenter;varying vec2 vUv;void main(){vec2 p=vUv-.5;vec2 toHole=vUv-uCenter;float r=length(toHole);vec2 uv=vUv+toHole*exp(-r*9.)*.28*uLens;vec2 d=p*.0012*uIntensity;vec4 base=texture2D(tDiffuse,uv);vec3 c=vec3(texture2D(tDiffuse,uv+d).r,base.g,texture2D(tDiffuse,uv-d).b);vec3 bloom=vec3(0.);for(int i=0;i<4;i++){float a=float(i)*1.5708;vec3 light=texture2D(tDiffuse,uv+vec2(cos(a),sin(a))*.004).rgb;bloom+=max(light-vec3(.8),vec3(0.))*.075;}float v=1.-dot(p,p)*.55;gl_FragColor=vec4((c+bloom)*v,base.a);}",
  });
  composer.addPass(grade);
  world.add(new THREE.AmbientLight(0x7889a0, 0.8));
  const key = new THREE.DirectionalLight(0xffe0b0, 3.5);
  key.position.set(-6, 5, 5);
  world.add(key);
  const fill = new THREE.DirectionalLight(0x749dff, 0.5);
  fill.position.set(5, -2, -3);
  world.add(fill);
  const uniforms = () => ({ uTime: { value: 0 }, uIntensity: { value: 1 } });
  const animated = [];
  function shaderMat(fragment, extra = {}) {
    const m = new THREE.ShaderMaterial({
      vertexShader: shaders.vertex,
      fragmentShader: fragment,
      uniforms: uniforms(),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      ...extra,
    });
    animated.push(m);
    return m;
  }
  function bandTexture(seed = 0) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    for (let y = 0; y < 256; y++) {
      const v =
        Math.sin(y * 0.31 + seed) * 9 +
        Math.sin(y * 0.91) * 4 +
        Math.sin(y * 0.08) * 16;
      ctx.fillStyle = `rgb(${Math.floor(175 + v)},${Math.floor(146 + v)},${Math.floor(105 + v)})`;
      ctx.fillRect(0, y, 512, 1);
    }
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = `rgba(80,55,35,${Math.random() * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 512,
        Math.random() * 256,
        Math.random() * 30 + 5,
        Math.random() * 2 + 0.5,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const earthGroup = new THREE.Group();
  const earthBody = new THREE.Mesh(
    new THREE.SphereGeometry(4, 64, 48),
    shaderMat(shaders.earth, { transparent: false, depthWrite: true }),
  );
  earthGroup.add(earthBody);
  earthGroup.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(4.07, 48, 32),
      shaderMat(shaders.atmosphere, {
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  earthGroup.position.set(0, -3.5, 0);
  world.add(earthGroup);
  earthGroup.visible = false;
  const saturn = new THREE.Group();
  world.add(saturn);
  saturn.position.set(mobile ? 2.1 : 4.4, -0.1, 0);
  saturn.rotation.z = -0.35;
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(2.45, 64, 48),
    new THREE.MeshStandardMaterial({
      map: bandTexture(),
      roughness: 0.9,
      metalness: 0.03,
    }),
  );
  saturn.add(planet);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(2.51, 48, 32),
    shaderMat(shaders.atmosphere, {
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  saturn.add(glow);
  const ringMat = shaderMat(shaders.rings);
  ringMat.uniforms.uIntensity.value = 0.7;
  const rings = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), ringMat);
  rings.rotation.x = -1.18;
  saturn.add(rings);
  const moons = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.12 + i * 0.045, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 1 }),
    );
    saturn.add(m);
    moons.push(m);
  }
  const starCount = mobile ? 1400 : 4500,
    positions = new Float32Array(starCount * 3),
    sizes = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 150;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 160;
    sizes[i] = 0.5 + Math.random() * 1.7;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const starMat = new THREE.ShaderMaterial({
    vertexShader: shaders.starVertex,
    fragmentShader: shaders.starFragment,
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: 0.08 },
      uPixelRatio: { value: dpr },
      uDaylight: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  world.add(stars);
  const trailsGeo = new THREE.BufferGeometry();
  const trailPos = new Float32Array(300 * 6);
  for (let i = 0; i < 300; i++) {
    const x = (Math.random() - 0.5) * 100,
      y = (Math.random() - 0.5) * 70,
      z = -Math.random() * 100;
    trailPos.set([x, y, z, x, y, z - 8], i * 6);
  }
  trailsGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
  const trails = new THREE.LineSegments(
    trailsGeo,
    new THREE.LineBasicMaterial({
      color: 0x91aaff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    }),
  );
  world.add(trails);
  const asteroidGroup = new THREE.Group();
  world.add(asteroidGroup);
  const asteroidCount = mobile ? 80 : 220;
  const asteroidMesh = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.1, 0),
    new THREE.MeshStandardMaterial({ color: 0x918880, roughness: 1 }),
    asteroidCount,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < asteroidCount; i++) {
    const a = Math.random() * Math.PI * 2,
      r = 5 + Math.random() * 4;
    dummy.position.set(
      Math.cos(a) * r,
      (Math.random() - 0.5) * 2,
      Math.sin(a) * r,
    );
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    dummy.scale.setScalar(0.3 + Math.random() * 2);
    dummy.updateMatrix();
    asteroidMesh.setMatrixAt(i, dummy.matrix);
  }
  asteroidGroup.add(asteroidMesh);
  asteroidGroup.position.set(2, 0, -5);
  const nebula = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 26),
    shaderMat(shaders.nebula),
  );
  nebula.position.set(0, 0, -12);
  world.add(nebula);
  nebula.material.uniforms.uIntensity.value = 0.2;
  const galaxy = new THREE.Group();
  const galaxyCount = mobile ? 2000 : 6000;
  const gp = new Float32Array(galaxyCount * 3),
    gc = new Float32Array(galaxyCount * 3);
  for (let i = 0; i < galaxyCount; i++) {
    const r = Math.pow(Math.random(), 0.7) * 7,
      a = ((i % 3) * Math.PI * 2) / 3 + r * 0.65 + (Math.random() - 0.5) * 0.5;
    gp.set(
      [Math.cos(a) * r, (Math.random() - 0.5) * 0.3, Math.sin(a) * r],
      i * 3,
    );
    const color = new THREE.Color().lerpColors(
      new THREE.Color(0xffd3a5),
      new THREE.Color(0x7979e5),
      r / 7,
    );
    gc.set([color.r, color.g, color.b], i * 3);
  }
  const gg = new THREE.BufferGeometry();
  gg.setAttribute("position", new THREE.BufferAttribute(gp, 3));
  gg.setAttribute("color", new THREE.BufferAttribute(gc, 3));
  galaxy.add(
    new THREE.Points(
      gg,
      new THREE.PointsMaterial({
        size: 0.035,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  galaxy.position.set(3, 0, -3);
  galaxy.rotation.set(0.65, 0, -0.3);
  world.add(galaxy);
  galaxy.visible = false;
  const blackHole = new THREE.Group();
  blackHole.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0x000000 }),
    ),
  );
  const disk = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    shaderMat(shaders.disk),
  );
  disk.rotation.x = -1.1;
  disk.rotation.z = -0.25;
  blackHole.add(disk);
  const photon = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.025, 8, 120),
    new THREE.MeshBasicMaterial({ color: 0xffb05b }),
  );
  blackHole.add(photon);
  blackHole.position.set(-3, 0, 0);
  world.add(blackHole);
  blackHole.visible = false;
  const wormhole = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 28),
    shaderMat(shaders.tunnel),
  );
  wormhole.position.z = -3;
  world.add(wormhole);
  wormhole.visible = false;
  const shooting = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1, 0.3, 0),
      new THREE.Vector3(0, 0, 0),
    ]),
    new THREE.LineBasicMaterial({
      color: 0xb9d7ff,
      transparent: true,
      opacity: 0,
    }),
  );
  world.add(shooting);
  const solarGroup = new THREE.Group();
  world.add(solarGroup);
  solarGroup.visible = false;
  const bodies = [],
    labels = [];
  planets.forEach((p, i) => {
    const pivot = new THREE.Group();
    solarGroup.add(pivot);
    pivot.rotation.y = i * 0.83;
    const mat =
      i === 0
        ? shaderMat(shaders.solar, { transparent: false })
        : i === 3
          ? shaderMat(shaders.earth, { transparent: false, depthWrite: true })
          : new THREE.MeshStandardMaterial({
              color: p.color,
              roughness: 0.8,
              map: i === 5 || i === 6 ? bandTexture(i) : null,
            });
    const body = new THREE.Mesh(new THREE.SphereGeometry(p.size, 32, 24), mat);
    body.position.x = p.distance;
    pivot.add(body);
    bodies.push({ pivot, body, angle: i * 0.83 });
    if (i) {
      const pts = [];
      for (let j = 0; j <= 128; j++) {
        const a = (j / 128) * Math.PI * 2;
        pts.push(
          new THREE.Vector3(
            Math.cos(a) * p.distance,
            0,
            Math.sin(a) * p.distance,
          ),
        );
      }
      solarGroup.add(
        new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({
            color: 0x78859c,
            transparent: true,
            opacity: 0.19,
          }),
        ),
      );
    }
    if (i === 6) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.72, 1.12, 64),
        new THREE.MeshBasicMaterial({
          color: 0xd6c3a3,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      body.add(ring);
    }
    const label = document.createElement("span");
    label.className = "body-label";
    label.textContent = p.name.toUpperCase();
    $("planet-labels").append(label);
    labels.push(label);
  });
  const sunLight = new THREE.PointLight(0xffc58b, 12, 30, 1);
  solarGroup.add(sunLight);
  const hoverScene = new THREE.Scene(),
    hoverCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  hoverCamera.position.z = 1;
  const hoverMat = shaderMat(shaders.imageFragment);
  hoverMat.uniforms.uTexture = { value: null };
  hoverMat.uniforms.uMouse = { value: new THREE.Vector2(0.5, 0.5) };
  hoverMat.uniforms.uAspect = { value: 1 };
  hoverScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hoverMat));
  let hover = null;
  const textures = new Map();
  const hoverCanvas = document.createElement("canvas");
  hoverCanvas.className = "shader-overlay";
  hoverCanvas.setAttribute("aria-hidden", "true");
  const hoverContext = hoverCanvas.getContext("2d");
  let intro = -1,
    stage = -1,
    speed = 1,
    paused = false,
    selected = 6,
    focusPlanet = false,
    clockTime = 0,
    solarVisible = false,
    frameId = 0,
    disposed = false;
  const target = new THREE.Vector3(),
    look = new THREE.Vector3(),
    pointer = new THREE.Vector2();
  document.addEventListener(
    "pointermove",
    (e) => {
      pointer.set(
        (e.clientX / innerWidth - 0.5) * 2,
        (e.clientY / innerHeight - 0.5) * 2,
      );
    },
    { passive: true },
  );
  document.querySelectorAll(".journey-step").forEach((el, i) =>
    ScrollTrigger.create({
      trigger: el,
      start: "top 70%",
      end: "bottom 30%",
      onEnter: () => (stage = i),
      onEnterBack: () => (stage = i),
    }),
  );
  ScrollTrigger.create({
    trigger: $("home"),
    start: "top top",
    end: "bottom 50%",
    onEnterBack: () => (stage = -1),
  });
  const journey = { progress: 0 };
  gsap.to(journey, {
    progress: 1,
    ease: "none",
    scrollTrigger: {
      trigger: $("explore"),
      start: "top bottom",
      end: "bottom top",
      scrub: 1,
    },
  });
  let old = performance.now(),
    slowFrames = 0;
  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    render(performance.now(), true);
  }
  addEventListener("resize", resize);
  function frame(now) {
    if (disposed || document.hidden) return;
    render(now);
    if (motion) frameId = requestAnimationFrame(frame);
  }
  function render(now, single = false) {
    const dayScene = daylight && intro < 0;
    starMat.uniforms.uDaylight.value = dayScene ? 1 : 0;
    starMat.blending = dayScene ? THREE.NormalBlending : THREE.AdditiveBlending;
    galaxy.children[0].material.blending = dayScene
      ? THREE.NormalBlending
      : THREE.AdditiveBlending;
    galaxy.children[0].material.color.set(dayScene ? 0x6075a3 : 0xffffff);
    fill.intensity = dayScene ? 1.15 : 0.5;
    const dt = Math.min(0.05, (now - old) / 1000);
    old = now;
    if (motion) clockTime += dt;
    const t = clockTime;
    animated.forEach((m) => (m.uniforms.uTime.value = t));
    starMat.uniforms.uTime.value = t;
    grade.uniforms.uTime.value = t;
    if (dt > 0.035 && !single && motion) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 150 && dpr > 1) {
      dpr = 1;
      renderer.setPixelRatio(1);
      composer.setPixelRatio(1);
      starMat.uniforms.uPixelRatio.value = 1;
      slowFrames = 0;
      $("graphics-status").textContent =
        "Adaptive quality active · shared WebGL renderer.";
    }
    const r = $("solar-stage").getBoundingClientRect();
    solarVisible =
      intro < 0 && r.top < innerHeight * 0.9 && r.bottom > innerHeight * 0.1;
    const inArchive =
      $("gallery").getBoundingClientRect().top < innerHeight * 0.4 &&
      $("gallery").getBoundingClientRect().bottom > innerHeight * 0.1;
    solarGroup.visible = solarVisible;
    saturn.visible = !solarVisible && (stage < 1 || intro >= 8);
    asteroidGroup.visible = !solarVisible && stage === 0 && intro < 0;
    nebula.visible = !solarVisible && !inArchive;
    galaxy.visible = !solarVisible && stage === 2 && intro < 0;
    blackHole.visible =
      !solarVisible && (stage === 3 || (intro >= 4 && intro < 6)) && !inArchive;
    wormhole.visible = intro >= 6 && intro < 8;
    if (solarVisible) {
      camera.fov = 42;
      const distance = focusPlanet ? 11 : mobile ? 56 : 25;
      const focus = focusPlanet
        ? bodies[selected].body.getWorldPosition(new THREE.Vector3())
        : new THREE.Vector3();
      target.set(focus.x, distance * 0.65, focus.z + distance);
      look.lerp(focus, motion ? 0.055 : 1);
      solarGroup.position.y = 0;
      const center = (r.top + r.height * 0.5) / innerHeight;
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        (0.5 - center) * innerHeight,
        innerWidth,
        innerHeight,
      );
      bodies.forEach(({ pivot, body }, i) => {
        if (motion && !paused) {
          pivot.rotation.y += dt * speed * (i ? 0.45 / Math.sqrt(i) : 0);
          body.rotation.y += dt * 0.12;
        }
        const v = body.getWorldPosition(new THREE.Vector3());
        v.project(camera);
        labels[i].style.left = (v.x * 0.5 + 0.5) * innerWidth - r.left + "px";
        labels[i].style.top = (-v.y * 0.5 + 0.5) * innerHeight - r.top + "px";
        labels[i].style.color = i === selected ? "#ffcf8b" : "#abb3c4";
      });
    } else {
      camera.clearViewOffset();
      camera.fov = 42;
      target.set(
        pointer.x * 0.18,
        motion ? -pointer.y * 0.12 : 0,
        16 + journey.progress * 1.5,
      );
      look.set(0, 0, 0);
      saturn.position.set(mobile ? 2.2 : 4.6, -0.1, 0);
      if (stage === 1) {
        nebula.material.uniforms.uIntensity.value = 1;
        target.z = 12;
      } else nebula.material.uniforms.uIntensity.value = 0.25;
      if (stage === 2) target.z = 15;
      if (stage === 3) {
        blackHole.position.x = -3;
        target.z = 12;
      }
      if (inArchive) {
        saturn.visible = false;
        blackHole.visible = false;
        galaxy.visible = false;
        asteroidGroup.visible = false;
      }
    }
    if (intro >= 0) {
      camera.clearViewOffset();
      look.set(0, 0, 0);
      target.set(0, 0, 16);
      starMat.uniforms.uSpeed.value = intro >= 2 && intro < 4 ? 18 : 0.08;
      trails.material.opacity = intro >= 2 && intro < 4 ? 0.5 : 0;
      trails.position.z = (t * 25) % 30;
      saturn.visible = intro >= 8;
      blackHole.visible = intro >= 4 && intro < 6;
      blackHole.position.x = 0;
      nebula.visible = intro >= 6;
      galaxy.visible = false;
      asteroidGroup.visible = false;
      stars.visible = intro > 0.25;
      world.background = new THREE.Color(0x050508);
      if (intro < 2) {
        starMat.uniforms.uPixelRatio.value = dpr * Math.max(0.1, intro / 2);
        target.z = 20;
      }
      if (intro >= 4 && intro < 6) target.z = 16 - (intro - 4) * 4;
      if (intro >= 8) {
        saturn.position.set(mobile ? 1 : 3, 0, 0);
        target.z = 19 - (intro - 8) * 1.5;
      }
    } else {
      starMat.uniforms.uSpeed.value = 0.08;
      starMat.uniforms.uPixelRatio.value = dpr;
      trails.material.opacity = 0;
      stars.visible = true;
      world.background = daylight ? daylightSky : null;
    }
    const footerRect = document.querySelector("footer").getBoundingClientRect();
    const footerVisible = intro < 0 && footerRect.top < innerHeight * 0.55;
    earthGroup.visible = footerVisible;
    earthBody.rotation.y = t * 0.035;
    if (footerVisible) {
      saturn.visible = false;
      blackHole.visible = false;
      galaxy.visible = false;
      nebula.visible = false;
      asteroidGroup.visible = false;
      target.set(0, 0, 16);
      look.set(0, 0, 0);
    }
    const shootPhase = t % 18;
    shooting.visible = !solarVisible && intro < 0;
    shooting.position.set(-8 + shootPhase * 6, 5 - shootPhase * 2, -4);
    shooting.material.opacity =
      shootPhase < 2 ? Math.sin((shootPhase * Math.PI) / 2) * 0.6 : 0;
    camera.position.lerp(target, single || !motion ? 1 : 0.04);
    camera.lookAt(look);
    camera.updateProjectionMatrix();
    planet.rotation.y = t * 0.05;
    galaxy.rotation.y = t * 0.025;
    asteroidGroup.rotation.y = t * 0.025;
    saturn.rotation.y = Math.sin(t * 0.08) * 0.08;
    moons.forEach((m, i) => {
      const a = t * (0.08 + i * 0.03) + i * 2;
      m.position.set(
        Math.cos(a) * (4 + i * 0.6),
        Math.sin(a * 0.8) * 0.8,
        Math.sin(a) * (4 + i * 0.6),
      );
    });
    const holeScreen = blackHole
      .getWorldPosition(new THREE.Vector3())
      .project(camera);
    grade.uniforms.uCenter.value.set(
      holeScreen.x * 0.5 + 0.5,
      holeScreen.y * 0.5 + 0.5,
    );
    grade.uniforms.uLens.value = blackHole.visible ? 1 : 0;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, innerWidth, innerHeight);
    composer.render();
    if (hover && motion && !solarVisible && !dialogOpen()) {
      const rr = hover.el.getBoundingClientRect();
      if (rr.top < innerHeight && rr.bottom > 0) {
        renderer.autoClear = false;
        renderer.clearDepth();
        renderer.setScissorTest(true);
        renderer.setScissor(
          rr.left,
          innerHeight - rr.bottom,
          rr.width,
          rr.height,
        );
        renderer.setViewport(
          rr.left,
          innerHeight - rr.bottom,
          rr.width,
          rr.height,
        );
        renderer.render(hoverScene, hoverCamera);
        const scale = Math.min(1, 600 / rr.width);
        hoverCanvas.width = Math.round(rr.width * scale);
        hoverCanvas.height = Math.round(rr.height * scale);
        const pixel = renderer.getPixelRatio();
        hoverContext.drawImage(
          renderer.domElement,
          rr.left * pixel,
          rr.top * pixel,
          rr.width * pixel,
          rr.height * pixel,
          0,
          0,
          hoverCanvas.width,
          hoverCanvas.height,
        );
        renderer.setScissorTest(false);
        renderer.autoClear = true;
      }
    }
  }
  function dialogOpen() {
    return $("viewer").open;
  }
  function start() {
    cancelAnimationFrame(frameId);
    old = performance.now();
    frameId = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(frameId);
    if (!document.hidden) {
      old = performance.now();
      if (motion) start();
      else render(performance.now(), true);
    }
  });
  const scrollUpdate = () => {
    if (!motion) render(performance.now(), true);
  };
  addEventListener("scroll", scrollUpdate, { passive: true });
  const raycaster = new THREE.Raycaster();
  $("solar-stage").addEventListener("click", (e) => {
    const mouse = new THREE.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      (-e.clientY / innerHeight) * 2 + 1,
    );
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(
      bodies.map((b) => b.body),
      false,
    )[0];
    if (hit) {
      const i = bodies.findIndex((b) => b.body === hit.object);
      $("planet-buttons").children[i]?.click();
    }
  });
  const api = {
    setTheme(theme) {
      daylight = theme === "light";
      if (!motion) render(performance.now(), true);
    },
    setMotion(v) {
      motion = v;
      cancelAnimationFrame(frameId);
      if (v) start();
      else render(performance.now(), true);
    },
    setIntro(v) {
      intro = v;
      if (!motion) render(performance.now(), true);
    },
    setSpeed(v) {
      speed = v;
    },
    pauseOrbits(v) {
      paused = v;
    },
    selectPlanet(i) {
      selected = i;
      focusPlanet = i > 0;
      const body = bodies[i].body;
      gsap.fromTo(
        body.scale,
        { x: 1.25, y: 1.25, z: 1.25 },
        { x: 1, y: 1, z: 1, duration: motion ? 0.8 : 0 },
      );
      if (!motion) render(performance.now(), true);
    },
    hoverCard(el, img, x, y) {
      if (mobile || !motion) return;
      let texture = textures.get(img.src);
      if (!texture) {
        texture = new THREE.TextureLoader().load(img.src);
        texture.colorSpace = THREE.SRGBColorSpace;
        textures.set(img.src, texture);
      }
      hoverMat.uniforms.uTexture.value = texture;
      hoverMat.uniforms.uMouse.value.set(x + 0.5, 0.5 - y);
      hoverMat.uniforms.uIntensity.value = 0.7;
      if (hover?.el !== el) el.append(hoverCanvas);
      hover = { el };
    },
    clearHover() {
      hover = null;
      hoverCanvas.remove();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      removeEventListener("resize", resize);
      removeEventListener("scroll", scrollUpdate);
      ScrollTrigger.getAll().forEach((t) => t.kill());
      world.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) {
          const materials = Array.isArray(o.material)
            ? o.material
            : [o.material];
          materials.forEach((m) => {
            m.map?.dispose();
            m.dispose();
          });
        }
      });
      textures.forEach((t) => t.dispose());
      composer.dispose();
      renderer.dispose();
    },
  };
  addEventListener("pagehide", (e) => {
    if (!e.persisted) api.dispose();
  });
  $("universe").addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    $("graphics-status").textContent =
      "Graphics context interrupted. Static artwork and archive remain available.";
  });
  $("universe").addEventListener("webglcontextrestored", () => {
    if (motion) start();
  });
  document.body.classList.add("webgl");
  $("graphics-status").textContent =
    "Live WebGL observation · adaptive quality · artistic simulations.";
  start();
  return api;
}

// A single renderer powers both the main scene and all hover shaders.
