import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";

// 剪片沿票樣 800 × 375 的座標描邊，內部直接使用原圖的像素。
const turtleOutlines = {
  turtle: {
    bounds: [338, 58, 422, 284],
    paths: [
      "M479 136 C456 140 432 147 408 161 C383 177 366 193 351 208 C346 214 350 219 364 217 C391 210 414 191 438 179 C454 172 476 174 494 156 Z",
      "M401 93 C400 82 413 74 428 70 C442 66 457 69 470 74 C479 78 483 83 489 88 C514 78 539 73 564 71 C597 69 625 83 651 104 C670 119 683 135 696 151 C708 163 713 178 708 190 C704 204 680 212 656 213 C632 215 610 205 590 199 C559 198 534 187 517 173 C502 160 489 150 473 143 C457 138 440 126 426 115 C414 108 403 100 401 93 Z",
      "M523 156 C540 148 565 158 581 174 C600 190 613 215 638 237 C663 261 691 276 717 290 C731 297 744 310 749 322 C752 331 734 335 714 332 C682 328 646 315 617 292 C590 272 574 249 558 225 C548 209 542 192 529 177 C523 168 520 162 523 156 Z",
    ],
    paper: [
      "M393 96 L398 83 L411 72 L430 62 L455 63 L475 69 L490 82 L515 73 L540 66 L563 65 L581 66 L603 69 L624 79 L647 92 L661 105 L678 116 L692 137 L705 150 L717 170 L718 183 L715 196 L702 209 L682 217 L658 221 L633 218 L613 214 L594 207 L570 207 L544 199 L524 186 L503 167 L488 155 L474 151 L449 138 L427 123 L405 111 Z",
      "M462 136 L478 129 L489 132 L504 147 L501 159 L483 175 L460 181 L439 185 L416 200 L393 212 L373 220 L355 224 L344 219 L341 211 L356 195 L376 181 L391 168 L415 150 L439 142 Z",
      "M518 151 L533 145 L551 148 L573 158 L587 171 L608 193 L620 211 L646 234 L671 254 L698 269 L724 285 L740 298 L751 308 L756 322 L750 334 L725 339 L699 335 L672 329 L649 319 L625 305 L606 290 L592 277 L569 251 L556 231 L542 211 L531 189 L518 170 Z",
    ],
  },
  coral: {
    bounds: [462, 227, 160, 113],
    paths: ["M478 311 C474 304 479 298 486 297 C479 290 473 279 479 275 C484 269 491 276 498 284 C494 271 484 263 490 257 C496 251 505 261 512 273 C509 259 503 251 508 245 C513 240 520 245 527 257 C523 245 528 238 534 238 C540 237 544 245 545 253 C547 243 554 238 560 244 C564 248 561 257 561 263 C567 253 574 247 580 254 C584 260 579 269 575 275 C583 266 590 264 595 271 C599 277 590 287 583 293 C593 286 603 287 607 293 C609 298 601 303 591 307 C602 304 611 304 611 310 C605 316 596 320 587 322 C569 328 550 330 530 327 C509 328 489 322 478 311 Z"],
    paper: ["M470 308 L473 301 L479 298 L471 290 L469 279 L475 271 L484 269 L490 272 L484 264 L484 256 L490 250 L499 253 L504 258 L502 247 L506 241 L514 237 L521 242 L522 235 L532 232 L541 237 L545 242 L553 235 L561 238 L567 246 L565 253 L572 248 L581 249 L587 255 L584 266 L594 264 L601 269 L601 280 L595 287 L608 285 L613 293 L609 301 L617 304 L617 311 L609 318 L591 326 L574 330 L554 334 L532 333 L517 334 L502 329 L488 325 L477 319 Z"],
    trim: 1.45,
  },
  digits: {
    bounds: [15, 17, 175, 88],
    paths: [
      "M25 42 C25 33 30 27 38 27 H42 V92 H25 Z",
      ...[81, 120, 160].map((x) =>
        `M${x} 26 C${x + 15} 26 ${x + 18} 36 ${x + 18} 49 V72 C${x + 18} 85 ${x + 13} 93 ${x} 93 C${x - 13} 93 ${x - 18} 85 ${x - 18} 72 V49 C${x - 18} 36 ${x - 15} 26 ${x} 26 Z M${x} 41 C${x - 5} 41 ${x - 6} 45 ${x - 6} 52 V70 C${x - 6} 75 ${x - 4} 79 ${x} 79 C${x + 4} 79 ${x + 6} 75 ${x + 6} 70 V52 C${x + 6} 45 ${x + 5} 41 ${x} 41 Z`),
    ],
    paper: [
      "M20 43 L22 32 L33 23 L46 22 L47 36 L46 51 L48 68 L46 81 L47 95 L33 97 L20 95 L20 81 L22 67 L20 55 Z",
      ...[81, 120, 160].map((x, i) =>
        `M${x - 22} 46 L${x - 19} ${32 + i} L${x - 11} 24 L${x + 2} ${21 + (i % 2) * 2} L${x + 14} 25 L${x + 20} 34 L${x + 23} 49 L${x + 22} 68 L${x + 20} 84 L${x + 14} ${93 + i} L${x + 2} 97 L${x - 12} 95 L${x - 20} 86 L${x - 23} 72 Z M${x - 3} 51 L${x + 3} 49 L${x + 4} 68 L${x + 1} 75 L${x - 3} 70 Z`),
    ],
  },
};

const clipShapes = {
  box: [[4, 1], [31, 0], [65, 1], [96, 0], [100, 12], [99, 47], [100, 91], [96, 100], [64, 99], [30, 100], [3, 98], [0, 85], [1, 45], [0, 13]],
  oval: Array.from({ length: 28 }, (_, index) => {
    const angle = index / 28 * 2 * Math.PI;
    return [50 + 50 * Math.cos(angle), 50 + 50 * Math.sin(angle)];
  }),
  arch: [[3, 98], [0, 40], [6, 24], [21, 9], [39, 2], [62, 0], [79, 8], [93, 23], [100, 40], [97, 98], [68, 100], [28, 99]],
};

function normal([x, y], [right, bottom]) {
  const width = right - x;
  const height = bottom - y;
  const length = Math.hypot(width, height);
  return [height / length, -width / length];
}

function polygonPath(points) {
  return `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
}

function noteOutline([x, y, w, h, kind, custom]) {
  const points = (custom || clipShapes[kind]).map(([u, v]) => [
    (x + w * u / 100) * 2,
    (y + h * v / 100) * 375 / 188,
  ]);
  const clockwise = points.reduce((sum, [px, py], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + px * ny - nx * py;
  }, 0) > 0;
  const rim = points.map(([px, py], i) => {
    const before = normal(points[(i + points.length - 1) % points.length], points[i]);
    const after = normal(points[i], points[(i + 1) % points.length]);
    const rounding = Math.max(.6, 1 + before[0] * after[0] + before[1] * after[1]);
    const extra = (2.6 + ((i * 7 + w + h) % 5) * .79) / rounding * (clockwise ? 1 : -1);
    return [px + (before[0] + after[0]) * extra, py + (before[1] + after[1]) * extra];
  });
  return {
    bounds: [Math.floor(x * 2) - 12, Math.floor(y * 375 / 188) - 12, Math.ceil(w * 2) + 24, Math.ceil(h * 375 / 188) + 24],
    paths: [polygonPath(points)],
    paper: [polygonPath(rim)],
  };
}

function makeLayer(img, bounds, paths, color, trim = 0) {
  const [x, y, w, h] = bounds;
  const canvas = document.createElement("canvas");
  const resolution = img.naturalWidth > 1500 ? 2 : 1.25;
  canvas.width = Math.ceil(w * resolution);
  canvas.height = Math.ceil(h * resolution);
  const paint = canvas.getContext("2d");
  paint.scale(canvas.width / w, canvas.height / h);
  paint.translate(-x, -y);
  paint.fillStyle = color || "#fff";
  paint.strokeStyle = paint.fillStyle;
  paint.lineJoin = "round";
  for (const path of paths) {
    paint.fill(path, "evenodd");
  }
  if (!color) {
    if (trim) {
      paint.globalCompositeOperation = "destination-out";
      paint.lineWidth = trim * 2;
      for (const path of paths) paint.stroke(path);
    }
    paint.globalCompositeOperation = "source-in";
    paint.drawImage(img, 0, 0, 800, 375);
  }
  return canvas;
}

function restoreTurtle(art, repair) {
  const paint = art.getContext("2d");
  const { width, height } = repair;
  const sample = document.createElement("canvas");
  sample.width = width;
  sample.height = height;
  const source = sample.getContext("2d");
  source.drawImage(repair, 0, 0);
  const restored = source.getImageData(0, 0, width, height).data;
  const patch = paint.getImageData(0, 0, width, height);
  const pixels = patch.data;
  const mask = new Float32Array(width * height);

  // 只修補紅色字痕及周邊過渡像素，保留原剪片的透明邊和其餘印刷細節。
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      if (!pixels[i + 3] || pixels[i] < pixels[i + 1] * 1.19 + 11 || pixels[i] < pixels[i + 2] * 1.08 + 7) continue;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (y + dy < 0 || y + dy >= height || x + dx < 0 || x + dx >= width) continue;
          const at = (y + dy) * width + x + dx;
          const amount = Math.min(1, (4.5 - Math.hypot(dx, dy)) / 2.2);
          mask[at] = Math.max(mask[at], amount);
        }
      }
    }
  }

  const near = [[4, 0], [-4, 0], [0, 4], [0, -4], [6, 4], [4, -6], [-6, 4], [-4, -6]];
  const fallback = [111, 162, 168];
  for (let index = 0; index < mask.length; index += 1) {
    const i = index * 4;
    if (!mask[index] || !pixels[i + 3]) continue;
    let donor = i;
    if (restored[donor + 3] < 120) {
      const column = index % width;
      const row = Math.floor(index / width);
      for (const [dx, dy] of near) {
        if (column + dx < 0 || column + dx >= width || row + dy < 0 || row + dy >= height) continue;
        const candidate = (index + dy * width + dx) * 4;
        if (restored[candidate + 3] > restored[donor + 3]) donor = candidate;
      }
    }
    for (let channel = 0; channel < 3; channel += 1) {
      const value = restored[donor + 3] >= 120 ? restored[donor + channel] : fallback[channel];
      pixels[i + channel] += (value - pixels[i + channel]) * mask[index];
    }
  }
  paint.putImageData(patch, 0, 0);
}

function cutout(img, { bounds, paths, paper, trim }, repair) {
  const [x, y, w, h] = bounds;
  const frame = new Group();
  const silhouettes = paths.map((path) => new Path2D(path));
  const cutEdges = paper.map((path) => new Path2D(path));
  const art = makeLayer(img, bounds, silhouettes, undefined, trim);
  if (repair) restoreTurtle(art, repair);
  const layers = [
    makeLayer(img, bounds, cutEdges, "#bac6bb"),
    makeLayer(img, bounds, cutEdges, "#fffdf4"),
    art,
  ];
  const geometry = new PlaneGeometry(w, h);
  const materials = layers.map((canvas, i) => {
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    const ink = new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
    const face = new Mesh(geometry, ink);
    // 露出窄窄的紙邊，讓剪片轉動時看得到疊層。
    face.position.set(i === 0 ? 1.5 : 0, i === 0 ? -1.4 : 0, (i - 2) * 1.15);
    face.renderOrder = 3 + i;
    frame.add(face);
    return ink;
  });
  return { frame, center: [x + w / 2, y + h / 2], width: w, height: h, materials, geometry };
}

let repairImage;

export async function buildCutouts(img, items) {
  if (items.some(([, , key]) => key === "turtle") && !repairImage) {
    const repair = new Image();
    repair.src = new URL("assets/mvr-turtle-letter-repair.webp", document.baseURI);
    await repair.decode();
    repairImage = repair;
  }
  return items.map(([title, hint, shape]) => ({
    title, hint,
    ...cutout(img, typeof shape === "string" ? turtleOutlines[shape] : noteOutline(shape),
      shape === "turtle" ? repairImage : undefined),
  }));
}
