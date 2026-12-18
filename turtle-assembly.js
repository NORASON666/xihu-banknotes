import {
  AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshBasicMaterial,
} from "three";
import { buildReliefs } from "./turtle-relief.js";

// 路徑以 800 × 375 的票樣為座標，沿原圖的海龜、珊瑚與面額描線。
const contours = [
  ["#78fff3", [
    "403,94 409,82 425,74 444,69 463,71 479,78 489,88 518,79 546,73 572,71 596,77 624,90 654,114 675,139 693,158 704,179 695,196 672,208 637,211 612,199 588,201",
    "489,88 500,101 510,119 516,135 535,153 550,165 576,178 597,196 615,216 643,244 662,261 690,281 724,296 743,313 745,324 729,330 701,327 674,322 649,312 626,300 600,282 579,262 562,242 547,219 532,195 518,174 502,155 480,142 455,129 429,117 414,107 403,94",
    "485,138 459,140 429,149 402,163 386,176 361,199 350,211 356,216 373,215 401,201 422,188 445,176 460,178 480,168 499,151",
    "421,90 428,82 440,80 453,83 461,90 464,99 458,106 448,108 439,105 431,100 421,90",
    "431,88 439,86 445,91 441,97 433,95 431,88",
    "465,76 455,85 463,97 477,101 482,114 474,124 460,120 451,110",
    "502,98 526,92 550,103 576,123 599,126 620,147 642,169 653,192 670,206",
    "526,92 531,80 553,75 577,77 601,91 611,112 599,126 598,147 608,171 625,188 637,211",
    "550,103 548,120 561,138 558,153 573,167 595,171 608,171",
    "611,112 633,111 652,124 665,143 674,164 686,178 695,196",
    "642,169 663,163 674,164",
    "548,219 569,207 587,214 607,224 615,239 638,249 647,267 677,276 695,293 718,303 727,325",
    "579,262 594,248 615,239 632,233 657,251 661,263 647,267 637,279 650,296 674,300 683,319",
    "606,285 616,269 637,279 664,283 674,300 694,306 695,293 702,287",
    "562,235 577,225 594,248 616,269 621,290",
  ]],
  ["#ffd484", [
    "478,311 474,296 482,292 482,280 489,276 488,263 494,258 505,263 498,252 502,247 513,255 511,244 518,244 526,253 531,266 532,245 540,240 548,247 548,261 557,246 565,248 570,255 565,270 579,260 587,268 579,281 594,281 602,288 589,299 608,300 610,306 600,312 586,312 598,318 585,322 561,326 529,328 500,323 478,311",
    "505,320 502,303 489,285 504,292 515,312 508,280 503,267 519,285 529,322 528,286 538,268 542,252 546,270 542,290 544,318 553,293 565,271 564,286 554,319 565,306 588,289 579,305 563,322",
    "658,240 652,219 657,214 669,242 668,218 674,211 683,238 687,214 694,210 696,235 707,215 712,211 712,222 706,246 723,223 730,220 730,230 718,249 735,237 742,240 735,249 717,265 731,259 736,265 723,276 710,286",
  ]],
  ["#a9e9ff", [
    "26,43 35,30 43,29 43,91 33,91 33,42 26,46 26,43",
    "68,40 74,31 85,28 96,30 102,38 105,54 105,70 102,82 96,90 85,92 74,91 67,82 64,69 64,52 68,40",
    "76,46 80,39 90,39 94,47 95,67 92,79 85,82 78,78 76,66 76,46",
    "108,40 114,31 125,28 136,30 142,38 145,54 145,70 142,82 136,90 125,92 114,91 107,82 104,69 104,52 108,40",
    "116,46 120,39 130,39 134,47 135,67 132,79 125,82 118,78 116,66 116,46",
    "148,40 154,31 165,28 176,30 182,38 185,54 185,70 182,82 176,90 165,92 154,91 147,82 144,69 144,52 148,40",
    "156,46 160,39 170,39 174,47 175,67 172,79 165,82 158,78 156,66 156,46",
    "118,174 127,158 143,149 161,147 181,150 200,160 213,181 216,201 211,220 197,237 180,246 157,248 137,240 121,225 113,204 118,174",
  ]],
  ["#408eaf", [
    "2,2 798,2 798,373 2,373 2,2",
    "15,15 785,15 785,360 15,360 15,15",
    "203,229 243,211 286,202 321,202 352,210 383,211 434,200",
    "194,252 246,233 284,229 312,229 363,237 407,230 456,220",
    "184,267 226,257 283,247 325,249 365,260 404,260 455,251",
    "196,326 324,326 364,336 696,336 719,344",
  ]],
];

export const assemblyDuration = 19000;

const cues = [
  [0, "海龜", "找一找鼓起的龜殼和像槳的前鰭。"],
  [5.4, "珊瑚", "看看珊瑚朝哪些方向長。"],
  [10, "面額 1,000", "這張鈔票是 1,000 拉菲亞。"],
  [14.5, "圖案回到鈔票上", "看看海龜、珊瑚和數字各落在哪裡。"],
];

function ease(from, to, time) {
  const t = Math.min(1, Math.max(0, (time - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function buildTurtleAssembly(paperGeometry, glow, cue) {
  const group = new Group();
  const cueTitle = cue.querySelector("strong");
  const cueDetail = cue.querySelector("span");
  let activeCue;
  const plateMaterial = new MeshBasicMaterial({ color: 0x0a2639, transparent: true, depthWrite: false });
  const plate = new Mesh(paperGeometry, plateMaterial);
  plate.position.z = -.003;
  plate.renderOrder = 1;
  group.add(plate);

  const vertices = [];
  const colors = [];
  for (const [hue, paths] of contours) {
    const color = new Color(hue);
    for (const path of paths) {
      const anchors = path.split(" ").map((pair) => pair.split(",").map(Number));
      for (let i = 1; i < anchors.length; i += 1) {
        for (const [x, y] of [anchors[i - 1], anchors[i]]) {
          vertices.push(x / 800 - .5, .5 - y / 375, .0015);
          colors.push(color.r, color.g, color.b);
        }
      }
    }
  }
  const wires = new BufferGeometry();
  wires.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  wires.setAttribute("color", new Float32BufferAttribute(colors, 3));
  const wireMaterial = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const wireframe = new LineSegments(wires, wireMaterial);
  wireframe.renderOrder = 3;
  group.add(wireframe);

  const reliefs = buildReliefs(glow);
  const positions = [
    { x: -.04, y: -.08, scale: 1.53, endX: -.29, endY: -.02, endScale: .69 },
    { x: .06, y: -.11, scale: 2.85, endX: .32, endY: -.17, endScale: 1.40 },
    { x: .045, y: -.04, scale: 2.00, endX: .045, endY: .10, endScale: 1.44 },
  ];
  for (const relief of reliefs) {
    relief.group.scale.set(1 / 800, 1 / 375, 1 / 375);
    group.add(relief.group);
  }
  group.visible = false;

  return {
    group,
    reset() {
      group.visible = false;
      cue.hidden = true;
      activeCue = undefined;
    },
    update(progress, paper, direction) {
      const time = progress * assemblyDuration / 1000;
      let step = cues[0];
      for (const next of cues) {
        if (time < next[0]) break;
        step = next;
      }
      if (step !== activeCue) {
        activeCue = step;
        cue.hidden = false;
        cueTitle.textContent = step[1];
        cueDetail.textContent = step[2];
      }
      if (time >= 17.3) cue.hidden = true;
      const landing = ease(14.5, 16.65, time);
      const flatten = ease(15.15, 16.9, time);
      const tilt = ease(16.9, 17.75, time) * (1 - ease(17.75, 18.95, time));
      paper.position.z = -paper.scale.y * (.19 * tilt);
      paper.rotation.set(.12 * tilt, direction * -.97 * tilt, 0);
      group.position.copy(paper.position);
      group.rotation.copy(paper.rotation);
      group.scale.set(paper.scale.x, paper.scale.y, paper.scale.y);
      plateMaterial.opacity = ease(15.15, 16.65, time) * .97;
      wireMaterial.opacity = ease(16.05, 16.95, time) * (1 - ease(17.8, 18.9, time));

      for (const [index, relief] of reliefs.entries()) {
        const { x, y, scale, endX, endY, endScale } = positions[index];
        const { center, object, occluder, front, back, shine, light, particles, targets, incoming } = relief;
        const localTime = time - cues[index][0];
        const next = cues[index + 1][0];
        const stepAside = ease(next - .15, next + 1.25, time);
        relief.group.visible = localTime >= 0 && time < 16.95;
        if (!relief.group.visible) continue;
        const turn = ease(.65, 4.2, localTime);
        const float = Math.sin(localTime * 1.15) * .045 * (1 - stepAside);
        relief.group.position.set(
          (x + (endX - x) * stepAside) * (1 - landing) + (center[0] / 800 - .5) * landing,
          (y + (endY - y) * stepAside + float) * (1 - landing) + (.5 - center[1] / 375) * landing,
          (.27 - stepAside * .10) * (1 - landing) + .006,
        );
        object.rotation.set(
          (-.39 + .87 * turn) * (1 - flatten),
          direction * (-.62 + 1.17 * turn) * (1 - flatten),
          (.13 - .27 * turn) * (1 - flatten),
        );
        const displaySize = scale + (endScale - scale) * stepAside;
        const size = displaySize + (1 - displaySize) * landing;
        object.scale.set(size, size, size * (1 - flatten * .994));
        const visibility = ease(.30, 1.37, localTime) * (1 - ease(16.22, 16.98, time));
        front.opacity = visibility * .84;
        back.opacity = visibility * .31;
        shine.opacity = visibility * .88;
        occluder.visible = visibility > .12;
        light.opacity = ease(0, .20, localTime) * (1 - ease(.85, 1.6, localTime));
        if (!light.opacity) continue;
        for (let i = 0; i < incoming.length; i += 1) {
          const [dx, dy, dz, stagger] = incoming[i];
          const rest = 1 - ease(stagger, .85 + stagger * .45, localTime);
          particles.setXYZ(i, targets[i * 3] + dx * rest,
            targets[i * 3 + 1] + dy * rest, targets[i * 3 + 2] + dz * rest);
        }
        particles.needsUpdate = true;
      }
      return ease(17.2, 18.98, time);
    },
  };
}
