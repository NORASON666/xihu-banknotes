import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";

// 剪片沿票樣 800 × 375 的座標描邊，內部直接使用原圖的像素。
const outlines = [
  {
    bounds: [338, 58, 422, 284],
    paths: [
      "M479 136 C456 140 432 147 408 161 C383 177 366 193 351 208 C346 214 350 219 364 217 C391 210 414 191 438 179 C454 172 476 174 494 156 Z",
      "M401 93 C400 82 413 74 428 70 C442 66 457 69 470 74 C479 78 483 83 489 88 C514 78 539 73 564 71 C597 69 625 83 651 104 C670 119 683 135 696 151 C708 163 713 178 708 190 C704 204 680 212 656 213 C632 215 610 205 590 199 C559 198 534 187 517 173 C502 160 489 150 473 143 C457 138 440 126 426 115 C414 108 403 100 401 93 Z",
      "M523 156 C540 148 565 158 581 174 C600 190 613 215 638 237 C663 261 691 276 717 290 C731 297 744 310 749 322 C752 331 734 335 714 332 C682 328 646 315 617 292 C590 272 574 249 558 225 C548 209 542 192 529 177 C523 168 520 162 523 156 Z",
    ],
    border: 5,
  },
  {
    bounds: [462, 227, 160, 113],
    paths: ["M478 311 C474 304 479 298 486 297 C479 290 473 279 479 275 C484 269 491 276 498 284 C494 271 484 263 490 257 C496 251 505 261 512 273 C509 259 503 251 508 245 C513 240 520 245 527 257 C523 245 528 238 534 238 C540 237 544 245 545 253 C547 243 554 238 560 244 C564 248 561 257 561 263 C567 253 574 247 580 254 C584 260 579 269 575 275 C583 266 590 264 595 271 C599 277 590 287 583 293 C593 286 603 287 607 293 C609 298 601 303 591 307 C602 304 611 304 611 310 C605 316 596 320 587 322 C569 328 550 330 530 327 C509 328 489 322 478 311 Z"],
    border: 3.3,
    trim: 1.45,
  },
  {
    bounds: [15, 17, 175, 88],
    paths: [
      "M25 42 C25 33 30 27 38 27 H42 V92 H25 Z",
      ...[81, 120, 160].map((x) =>
        `M${x} 26 C${x + 15} 26 ${x + 18} 36 ${x + 18} 49 V72 C${x + 18} 85 ${x + 13} 93 ${x} 93 C${x - 13} 93 ${x - 18} 85 ${x - 18} 72 V49 C${x - 18} 36 ${x - 15} 26 ${x} 26 Z M${x} 41 C${x - 5} 41 ${x - 6} 45 ${x - 6} 52 V70 C${x - 6} 75 ${x - 4} 79 ${x} 79 C${x + 4} 79 ${x + 6} 75 ${x + 6} 70 V52 C${x + 6} 45 ${x + 5} 41 ${x} 41 Z`),
    ],
    border: 3.2,
  },
];

function makeLayer(img, bounds, paths, width, color, trim = 0) {
  const [x, y, w, h] = bounds;
  const canvas = document.createElement("canvas");
  canvas.width = w * 2;
  canvas.height = h * 2;
  const paint = canvas.getContext("2d");
  paint.scale(2, 2);
  paint.translate(-x, -y);
  paint.fillStyle = color || "#fff";
  paint.strokeStyle = paint.fillStyle;
  paint.lineWidth = width * 2;
  paint.lineJoin = "round";
  for (const path of paths) {
    paint.fill(path, "evenodd");
    if (width) paint.stroke(path);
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

function cutout(img, { bounds, paths, border, trim }) {
  const [x, y, w, h] = bounds;
  const frame = new Group();
  const silhouettes = paths.map((path) => new Path2D(path));
  const layers = [
    makeLayer(img, bounds, silhouettes, border, "#bac6bb"),
    makeLayer(img, bounds, silhouettes, border, "#fffdf4"),
    makeLayer(img, bounds, silhouettes, 0, undefined, trim),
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
  return { frame, center: [x + w / 2, y + h / 2], materials };
}

export function buildCutouts(img) {
  return outlines.map((outline) => cutout(img, outline));
}
