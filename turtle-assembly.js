import {
  AdditiveBlending, BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshBasicMaterial, Points, PointsMaterial,
} from "three";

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

export const assemblyDuration = 2050;

export function ease(from, to, time) {
  const t = Math.min(1, Math.max(0, (time - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function buildTurtleAssembly(paperGeometry, glow) {
  const group = new Group();
  const plateMaterial = new MeshBasicMaterial({ color: 0x0a2639, transparent: true, depthWrite: false });
  const plate = new Mesh(paperGeometry, plateMaterial);
  plate.position.z = -.003;
  plate.renderOrder = 1;
  group.add(plate);

  const nodes = [];
  const links = [];
  let seed = 440;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (const [color, paths] of contours) {
    for (const [pathIndex, path] of paths.entries()) {
      const anchors = path.split(" ").map((pair) => pair.split(",").map(Number));
      const heading = random() * Math.PI * 2;
      const delay = random() * .24;
      const nodeColor = new Color(color);
      let previous = -1;
      function addPoint(px, py) {
        const angle = heading + (random() - .5) * 1.05;
        const distance = .46 + random() * .52;
        const x = px / 800 - .5;
        const y = .5 - py / 375;
        nodes.push({
          x, y, z: .0015,
          dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance * 1.25,
          dz: (random() - .65) * .85,
          delay: delay + random() * .07 + (pathIndex % 3) * .022,
          color: nodeColor,
        });
        const index = nodes.length - 1;
        if (previous >= 0) links.push(previous, index);
        previous = index;
      }
      addPoint(...anchors[0]);
      for (let i = 1; i < anchors.length; i += 1) {
        const [x, y] = anchors[i - 1];
        const [endX, endY] = anchors[i];
        const steps = Math.ceil(Math.hypot(endX - x, endY - y) / 9);
        for (let step = 1; step <= steps; step += 1) {
          addPoint(x + (endX - x) * step / steps, y + (endY - y) * step / steps);
        }
      }
    }
  }

  const points = new BufferGeometry();
  const positions = new Float32BufferAttribute(nodes.length * 3, 3).setUsage(DynamicDrawUsage);
  const pointColors = new Float32BufferAttribute(nodes.length * 4, 4).setUsage(DynamicDrawUsage);
  points.setAttribute("position", positions);
  points.setAttribute("color", pointColors);
  const pointMaterial = new PointsMaterial({ map: glow, size: 7, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const particles = new Points(points, pointMaterial);
  particles.renderOrder = 4;
  particles.frustumCulled = false;
  group.add(particles);

  const wires = new BufferGeometry();
  const edgeVertices = links.length + 2 * Math.ceil(nodes.length / 4);
  const edges = new Float32BufferAttribute(edgeVertices * 3, 3).setUsage(DynamicDrawUsage);
  const edgeColors = new Float32BufferAttribute(edgeVertices * 4, 4).setUsage(DynamicDrawUsage);
  wires.setAttribute("position", edges);
  wires.setAttribute("color", edgeColors);
  const wireMaterial = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const wireframe = new LineSegments(wires, wireMaterial);
  wireframe.renderOrder = 3;
  wireframe.frustumCulled = false;
  group.add(wireframe);
  group.visible = false;

  return {
    group,
    update(time, paper, direction) {
      const arrive = ease(0, .48, time);
      const tilt = ease(.43, .70, time) * (1 - ease(.70, .97, time));
      const settle = ease(.63, .98, time);
      paper.position.z = -paper.scale.y * (.64 * (1 - arrive) + .30 * tilt);
      paper.rotation.set(.12 * (1 - arrive) + .10 * tilt, direction * (.20 * (1 - arrive) - 1.02 * tilt), -.08 * (1 - arrive));
      group.position.copy(paper.position);
      group.rotation.copy(paper.rotation);
      group.scale.set(paper.scale.x, paper.scale.y, paper.scale.y);
      pointMaterial.size = Math.min(9, Math.max(5, paper.scale.x / 85));
      pointMaterial.opacity = ease(0, .065, time) * (1 - ease(.50, .83, time));
      wireMaterial.opacity = (1 - ease(.72, .94, time)) * .96;
      plateMaterial.opacity = ease(.22, .49, time) * .97;
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        const progress = ease(node.delay * .66, .36 + node.delay * .61, time);
        const rest = 1 - progress;
        const bend = Math.sin(progress * Math.PI) * .09;
        positions.setXYZ(index, node.x + node.dx * rest - node.dy * bend,
          node.y + node.dy * rest + node.dx * bend, node.z + node.dz * rest);
        const strength = ease(node.delay * .30, node.delay * .30 + .065, time);
        const { r, g, b } = node.color;
        pointColors.setXYZW(index, r, g, b, strength);
        if (index % 4 === 0) {
          const tail = links.length + index / 2;
          const length = rest * (1 - rest) * .31;
          edges.setXYZ(tail, positions.getX(index), positions.getY(index), positions.getZ(index));
          edges.setXYZ(tail + 1, positions.getX(index) + node.dx * length, positions.getY(index) + node.dy * length, positions.getZ(index) + node.dz * length);
          edgeColors.setXYZW(tail, r, g, b, strength * rest * .73);
          edgeColors.setXYZW(tail + 1, r, g, b, 0);
        }
      }
      for (let index = 0; index < links.length; index += 1) {
        const nodeIndex = links[index];
        const node = nodes[nodeIndex];
        const delay = Math.max(node.delay, nodes[links[index ^ 1]].delay);
        const strength = ease(.34 + delay * .61, .42 + delay * .61, time);
        edges.setXYZ(index, positions.getX(nodeIndex), positions.getY(nodeIndex), positions.getZ(nodeIndex));
        edgeColors.setXYZW(index, node.color.r, node.color.g, node.color.b, strength);
      }
      for (const attribute of [positions, pointColors, edges, edgeColors]) attribute.needsUpdate = true;
      return settle;
    },
  };
}
