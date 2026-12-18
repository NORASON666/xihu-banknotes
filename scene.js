import {
  BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, Group, IcosahedronGeometry, LineBasicMaterial,
  LineLoop, LineSegments, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry,
  Points, PointsMaterial, Scene, SRGBColorSpace, Texture, Vector3, WebGLRenderer, WireframeGeometry,
} from "three";
import { buildCollage, collageDuration } from "./note-collage.js";

const effects = {
  dive: (w, h, dir) => [w * .16 * dir, -h * .11, -w * .95, .2, -.45 * dir, .16 * dir],
  flip: (w, h, dir) => [w * .18 * dir, h * .04, -w * .3, -.1, 1.05 * dir, -.16 * dir],
  drift: (w, h, dir) => [-w * .32 * dir, h * .57, -w * .2, .6, -.6 * dir, .48 * dir],
  orbit: (w, h, dir) => [w * .54 * dir, h * .18, -w * .33, -.24, -.65 * dir, -.63 * dir],
  lift: (w, h, dir) => [-w * .12 * dir, -h * .56, -w * .16, .92, -.08 * dir, .22 * dir],
  sweep: (w, h, dir) => [w * .8 * dir, -h * .05, -w * .06, -.08, -.91 * dir, .21 * dir],
};

function buildScene(stage) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.15));
  renderer.domElement.className = "world-scene";
  renderer.domElement.setAttribute("aria-hidden", "true");
  stage.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 1, 15000);
  const world = new Group();
  scene.add(world);
  const planetGeometry = new IcosahedronGeometry(1, 3);
  const planetMaterial = new LineBasicMaterial({ color: 0x65f9ff, transparent: true, opacity: .28, depthWrite: false });
  const planet = new LineSegments(new WireframeGeometry(planetGeometry), planetMaterial);
  planetGeometry.dispose();
  world.add(planet);

  const rings = new Group();
  const ringShape = new BufferGeometry().setFromPoints(Array.from({ length: 160 }, (_, i) => {
    const angle = (i / 160) * Math.PI * 2;
    return new Vector3(Math.cos(angle), Math.sin(angle), 0);
  }));
  for (let index = 0; index < 6; index += 1) {
    const ring = new LineLoop(ringShape, new LineBasicMaterial({ color: 0x8bfdfa, transparent: true, opacity: .32 - index * .035, depthWrite: false }));
    ring.scale.setScalar(1.24 + index * .24);
    ring.rotation.set(.76 + index * .09, .34 - index * .17, .22);
    rings.add(ring);
  }
  world.add(rings);

  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const paint = sprite.getContext("2d");
  const glow = paint.createRadialGradient(16, 16, 1, 16, 16, 16);
  glow.addColorStop(0, "white");
  glow.addColorStop(.24, "#ffffffcf");
  glow.addColorStop(1, "#ffffff00");
  paint.fillStyle = glow;
  paint.fillRect(0, 0, 32, 32);
  const sparkPositions = new Float32Array(180 * 3);
  for (let i = 0; i < sparkPositions.length; i += 3) {
    sparkPositions[i] = (Math.random() - .5) * 2.65;
    sparkPositions[i + 1] = (Math.random() - .5) * 2.05;
    sparkPositions[i + 2] = (Math.random() - .95) * 1.35;
  }
  const sparkGeometry = new BufferGeometry();
  sparkGeometry.setAttribute("position", new Float32BufferAttribute(sparkPositions, 3));
  const sparkMaterial = new PointsMaterial({ color: 0xa7fdff, size: 8, map: new CanvasTexture(sprite), transparent: true, opacity: .78, depthWrite: false });
  const sparks = new Points(sparkGeometry, sparkMaterial);
  scene.add(sparks);

  const paperGeometry = new PlaneGeometry(1, 1);
  const paperMaterial = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const paper = new Mesh(paperGeometry, paperMaterial);
  paper.renderOrder = 2;
  paper.visible = false;
  scene.add(paper);
  const assembly = buildCollage(paperGeometry);
  scene.add(assembly.group);
  const textures = new Map();
  const deferredUploads = new Set();
  let preparation = 0;

  const oldMaterial = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const oldPaper = new Mesh(paperGeometry, oldMaterial);
  oldPaper.renderOrder = 1;
  oldPaper.visible = false;
  scene.add(oldPaper);


  const targetColor = new Color("#77ffdf");
  let width = 1;
  let height = 1;
  let active;
  let flight;
  let frame;
  let lastFrame = 0;
  let inMotion = false;
  let unavailable = false;

  function endFlight() {
    if (flight) flight.slide.classList.remove("is-flying");
    flight = undefined;
    paper.visible = false;
    oldPaper.visible = false;
    assembly.reset();
    planetMaterial.opacity = .28;
    sparkMaterial.opacity = .7;
    rings.children.forEach((ring, index) => { ring.material.opacity = .32 - index * .035; });
    for (const upload of deferredUploads) queueUpload(upload);
    deferredUploads.clear();
  }

  function draw(now) {
    if (unavailable || document.hidden) return;
    if (flight || now - lastFrame > 36 || !inMotion) {
      lastFrame = now;
      planetMaterial.color.lerp(targetColor, .16);
      sparkMaterial.color.lerp(targetColor, .15);
      for (const ring of rings.children) ring.material.color.lerp(targetColor, .13);
      if (inMotion) {
        planet.rotation.y = now * .00016;
        planet.rotation.x = .22;
        rings.rotation.y = now * .00011;
        rings.rotation.z = now * .00009;
        sparks.rotation.z = .14 * Math.sin(now * .00036);
      }
      if (flight) {
        const { start, origin, previous, enter, direction, assemble, duration } = flight;
        const t = Math.max(0, Math.min((now - start) / duration, 1));
        const remaining = (1 - t) ** 2;
        const swing = Math.sin(Math.PI * t) * (1 - t);
        const [x, y, z, rx, ry, rz] = enter;
        paper.position.set(origin.x + x * remaining, origin.y + y * remaining + height * .052 * swing, z * remaining);
        paper.rotation.set(rx * remaining, ry * remaining, rz * remaining);
        paper.scale.set(origin.w, origin.h, 1);
        paperMaterial.opacity = assemble ? assembly.update(t, paper, direction) : Math.min(1, .25 + t * 6);
        const exit = Math.min(assemble ? t * duration / 650 : t * 2.3, 1);
        if (previous && exit < 1) {
          oldPaper.position.set(previous.x - direction * width * .44 * exit, previous.y + height * .12 * exit, -width * .23 * exit);
          oldPaper.rotation.set(-exit * .26, -direction * exit * .67, direction * exit * .14);
          oldPaper.scale.set(previous.w, previous.h, 1);
          oldMaterial.opacity = (1 - exit) ** 1.5;
        } else {
          oldPaper.visible = false;
        }
        world.position.z = -110 + remaining * -270;
        const ambience = assemble ? 1 - .75 * Math.min(1, t * 32, (1 - t) * 8) : 1;
        planetMaterial.opacity = .28 * ambience;
        sparkMaterial.opacity = (.7 + .28 * swing) * ambience;
        rings.children.forEach((ring, index) => { ring.material.opacity = (.32 - index * .035) * ambience; });
        if (t === 1) endFlight();
      }
      renderer.render(scene, camera);
    }
    frame = (inMotion || flight) ? requestAnimationFrame(draw) : undefined;
  }

  function refresh() {
    if (!frame && !unavailable && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function resize() {
    if (unavailable) return;
    endFlight();
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    camera.position.z = height / (2 * Math.tan(camera.fov * Math.PI / 360));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const size = Math.min(width, height);
    world.position.set(width * .37, height * .13, -110);
    world.scale.setScalar(size * .36);
    sparks.scale.set(width, height, size);
    renderer.setSize(width, height, false);
    refresh();
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  function locate(slide) {
    const img = slide.querySelector("img");
    if (!img.complete || !img.naturalWidth) return;
    // 以固定的圖框定位，避免讀到 CSS 備援動畫剛旋轉過的票面。
    const mat = img.parentElement.getBoundingClientRect();
    const box = stage.getBoundingClientRect();
    const left = slide.getBoundingClientRect().left;
    return {
      img, w: img.offsetWidth, h: img.offsetHeight,
      x: mat.left - left + mat.width / 2 - width / 2,
      y: height / 2 - (mat.top - box.top + mat.height / 2),
    };
  }

  function prepare(slides, onReady) {
    const batch = ++preparation;
    deferredUploads.clear();
    for (const slide of slides) {
      const img = slide.querySelector("img");
      const assemble = collageDuration(img) > 0;
      if (textures.has(img) && (!assemble || assembly.ready(img))) {
        onReady?.(slide);
        continue;
      }
      img.decode().then(() => {
        if (batch !== preparation || unavailable || document.hidden) return;
        async function upload() {
          if (batch !== preparation || unavailable || document.hidden) return;
          if (flight) {
            deferredUploads.add(upload);
            return;
          }
          if (assemble) await assembly.prepare(img);
          if (batch !== preparation || unavailable || document.hidden) return;
          if (textures.has(img)) {
            onReady?.(slide);
            return;
          }
          const texture = new Texture(img);
          texture.colorSpace = SRGBColorSpace;
          texture.needsUpdate = true;
          renderer.initTexture(texture);
          textures.set(img, texture);
          if (textures.size > 6) {
            const oldest = [...textures].find(([, item]) => item !== paperMaterial.map && item !== oldMaterial.map);
            if (oldest) {
              oldest[1].dispose();
              textures.delete(oldest[0]);
              assembly.release(oldest[0]);
            }
          }
          onReady?.(slide);
        }
        queueUpload(upload);
      }).catch(() => {});
    }
  }

  function queueUpload(upload) {
    if (window.requestIdleCallback) window.requestIdleCallback(upload, { timeout: 400 });
    else setTimeout(upload, 90);
  }

  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    unavailable = true;
    cancelAnimationFrame(frame);
    endFlight();
    renderer.domElement.hidden = true;
  });

  return {
    prepare,
    duration(slide) { return unavailable ? 0 : collageDuration(slide.querySelector("img")); },
    display(slide, direction, animate) {
      if (unavailable) return;
      endFlight();
      targetColor.set(getComputedStyle(slide).getPropertyValue("--accent").trim());
      const previous = active && active !== slide && locate(active);
      active = slide;
      const origin = locate(slide);
      const texture = origin && textures.get(origin.img);
      const assemblyTime = origin && collageDuration(origin.img);
      let started = false;
      if (animate && texture && width > 1 && (!assemblyTime || assembly.ready(origin.img))) {
        const assemble = Boolean(assemblyTime);
        paperMaterial.map = texture;
        paperMaterial.needsUpdate = true;
        paper.visible = true;
        if (assemble) assembly.activate(slide, origin.img);
        const previousTexture = previous && textures.get(previous.img);
        if (previousTexture) {
          oldMaterial.map = previousTexture;
          oldMaterial.needsUpdate = true;
          oldPaper.visible = true;
        }
        // 台上的原圖持續保留，動畫完成後以同一個位置接回清晰票面。
        slide.classList.add("is-flying", "has-flown");
        flight = {
          slide, start: performance.now(), origin, previous: previousTexture && previous, direction, assemble,
          duration: assemblyTime || 740,
          enter: assemble ? [0, 0, 0, 0, 0, 0] : (effects[slide.dataset.effect] || effects.dive)(width, height, direction),
        };
        started = true;
      }
      refresh();
      return started;
    },
    motion(enabled, reduced) {
      if (unavailable) return;
      inMotion = enabled && !reduced;
      renderer.domElement.hidden = reduced;
      if (reduced || document.hidden) endFlight();
      cancelAnimationFrame(frame);
      frame = undefined;
      if (!reduced) refresh();
    },
  };
}

window.createCurrencyScene = (stage) => {
  if (!window.WebGL2RenderingContext || !window.ResizeObserver) return;
  try {
    return buildScene(stage);
  } catch {
    // 舊瀏覽器或裝置停用 WebGL 時，保留原生輪播和 CSS 轉場。
    stage.querySelector(".world-scene")?.remove();
  }
};
