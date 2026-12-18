import {
  AdditiveBlending, BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute,
  Group, Points, ShaderMaterial,
} from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";

// 控制點採用票樣圖上的像素。每個物件的三軸使用同一比例旋轉，再映射回票面。
// 依海龜票樣描出圓頭、頸部和鰭緣。每節包含兩側鰭緣、離開紙面的高度與厚度。
const headOutline = [
  [402, 95, 27], [405, 86, 34], [415, 78, 40], [429, 72, 44], [443, 69, 42],
  [458, 70, 39], [473, 77, 34], [485, 88, 29], [499, 105, 18], [501, 121, 11],
  [492, 136, 7], [478, 140, 8], [462, 134, 13], [447, 127, 19], [431, 120, 24],
  [416, 112, 28], [406, 104, 27], [402, 95, 27],
];
const flippers = [
  [[514, 150, 546, 151, 14, 10], [535, 201, 585, 180, 11, 12], [562, 244, 622, 221, 3, 9],
    [595, 282, 661, 255, -7, 8], [637, 307, 706, 285, -5, 7], [692, 325, 738, 307, 3, 4], [737, 329, 745, 322, 8, 1]],
  [[503, 138, 510, 156, 0, 7], [474, 139, 495, 165, -3, 8],
    [447, 142, 475, 164, -6, 9], [424, 152, 452, 177, -14, 8], [396, 167, 422, 188, -16, 6],
    [369, 192, 391, 205, -12, 4], [350, 211, 360, 218, -5, 1]],
  [[643, 151, 655, 167, -12, 6], [680, 152, 687, 177, -13, 5], [708, 170, 716, 188, -7, 3], [726, 181, 728, 185, -4, 1]],
  [[630, 192, 640, 207, -19, 6], [657, 200, 665, 212, -14, 4], [681, 212, 685, 218, -8, 1]],
];

const coralParts = [
  [[541, 323, 0, 20, 8], [538, 301, 1, 13, 8], [542, 272, 3, 9, 7], [547, 249, 3, 5, 4], [542, 239, 3, 2, 2]],
  [[532, 322, 5, 11, 7], [524, 293, 15, 10, 6], [515, 267, 19, 8, 6], [510, 250, 22, 2, 2]],
  [[520, 321, -3, 11, 6], [509, 296, -10, 11, 7], [495, 276, -13, 7, 5], [495, 259, -10, 2, 2]],
  [[508, 321, 5, 10, 4], [494, 310, 10, 8, 5], [481, 296, 16, 6, 4], [479, 285, 17, 2, 2]],
  [[555, 322, 2, 10, 7], [561, 294, 16, 12, 7], [572, 271, 19, 7, 6], [570, 251, 20, 2, 2]],
  [[569, 322, -2, 11, 7], [581, 303, -7, 9, 6], [593, 283, -11, 6, 5], [588, 273, -12, 2, 2]],
  [[576, 320, 7, 9, 6], [590, 315, 15, 7, 5], [608, 302, 19, 2, 2]],
  [[490, 313, 1, 3, 3], [511, 317, 1, 11, 8], [545, 318, 0, 13, 12], [579, 317, 3, 10, 9], [602, 312, 5, 3, 3]],
  [[538, 292, 3, 7, 6], [530, 276, -1, 6, 5], [529, 263, -4, 5, 4], [534, 254, -3, 2, 2]],
  [[561, 294, 14, 5, 5], [552, 282, 23, 5, 4], [550, 267, 25, 3, 3], [555, 258, 26, 2, 2]],
];

const numeralPaths = [
  [[32, 44], [42, 33], [42, 88]],
  ...[85, 125, 165].map((x) => [
    [x - 8, 34], [x + 7, 34], [x + 13, 44], [x + 13, 78], [x + 6, 87],
    [x - 8, 87], [x - 14, 77], [x - 14, 45], [x - 8, 34],
  ]),
];

function smoothSections(sections) {
  const result = [sections[0]];
  for (let i = 0; i < sections.length - 1; i += 1) {
    const before = sections[Math.max(0, i - 1)];
    const start = sections[i];
    const end = sections[i + 1];
    const after = sections[Math.min(i + 2, sections.length - 1)];
    for (const t of [1 / 3, 2 / 3, 1]) {
      const t2 = t * t;
      const t3 = t2 * t;
      result.push(start.map((value, axis) => {
        const v0 = before[axis];
        const v2 = end[axis];
        const v3 = after[axis];
        const sample = .5 * (2 * value + (v2 - v0) * t
          + (2 * v0 - 5 * value + 4 * v2 - v3) * t2
          + (-v0 + 3 * value - 3 * v2 + v3) * t3);
        return axis < 3 ? sample : Math.max(.8, sample);
      }));
    }
  }
  return result;
}

function dotMaterial(color, size) {
  // 點的圓形和光暈直接由座標計算，不載入貼圖。
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { hue: { value: color }, alpha: { value: 0 }, size: { value: size } },
    vertexShader: `
      uniform float size;
      void main() {
        gl_PointSize = size;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 hue;
      uniform float alpha;
      void main() {
        float r = length(gl_PointCoord - vec2(0.5)) * 2.0;
        float core = 1.0 - smoothstep(0.16, 0.46, r);
        float halo = 1.0 - smoothstep(0.18, 1.0, r);
        gl_FragColor = vec4(hue, (core * 0.73 + halo * 0.27) * alpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

function buildFeature(name, center, parts, hue) {
  const group = new Group();
  const object = new Group();
  group.add(object);
  const strokes = [];
  const strengths = [];
  const joints = [];
  const color = new Color(hue);
  const relative = ([x, y, z]) => [x - center[0], center[1] - y, z];

  function stroke(path, strength, markEvery = 0) {
    const points = path.map(relative);
    for (let i = 1; i < points.length; i += 1) {
      strokes.push(...points[i - 1], ...points[i]);
      for (let j = 0; j < 2; j += 1) strengths.push(strength, strength, strength);
    }
    if (markEvery) {
      for (let i = 0; i < points.length; i += markEvery) joints.push(...points[i]);
    }
  }

  function tube(sections, sides) {
    return sections.map(([x, y, z, radius, depth], index) => {
      const before = sections[Math.max(index - 1, 0)];
      const after = sections[Math.min(index + 1, sections.length - 1)];
      const cross = Math.atan2(after[1] - before[1], after[0] - before[0]) + Math.PI / 2;
      return Array.from({ length: sides }, (_, i) => {
        const angle = i / sides * 2 * Math.PI;
        const r = radius * Math.cos(angle);
        return [x + r * Math.cos(cross), y + r * Math.sin(cross), z + depth * Math.sin(angle)];
      });
    });
  }

  if (name === "turtle") {
    function shellPoint(u, v, z) {
      const x = 109 * u;
      const y = 62 * v * (1 - .16 * u);
      return [595 + x * .952 - y * .306, 138 + x * .306 + y * .952, z];
    }
    const sides = 48;
    const angles = Array.from({ length: sides }, (_, i) => i / sides * 2 * Math.PI);
    const latitudes = [1.42, 1.17, .91, .67, .43, .20, 0, -.26, -.63, -1.15];
    const rings = latitudes.map((lat) => angles.map((angle) =>
      shellPoint(Math.cos(lat) * Math.cos(angle), Math.cos(lat) * Math.sin(angle), Math.sin(lat) * (lat > 0 ? 58 : 25))));
    // 前緣、腹甲和甲片分出線條亮度，保留弧面深度與海龜輪廓。
    for (const [level, strength] of [[3, .23], [5, .32], [6, .97], [7, .46], [8, .25]]) {
      const ring = rings[level];
      stroke([...ring, ring[0]], strength, level === 6 ? 8 : 0);
    }
    for (let i = 0; i < sides; i += 8) stroke(rings.map((ring) => ring[i]), .25);
    const scuteOutline = [[-.20, -.05], [-.13, -.22], [.10, -.22], [.21, -.07], [.13, .18], [-.10, .18]];
    for (const [cx, cy] of [[-.54, 0], [-.18, 0], [.17, 0], [.53, 0], [-.36, -.40], [0, -.39], [.37, -.38],
      [-.36, .37], [0, .38], [.37, .37]]) {
      const path = [...scuteOutline, scuteOutline[0]].map(([dx, dy]) => {
        const u = cx + dx;
        const v = cy + dy;
        return shellPoint(u, v, 1 + 58 * Math.sqrt(1 - u ** 2 - v ** 2));
      });
      stroke(path, .72, 3);
    }

    stroke(smoothSections(headOutline), .98);
    const lowerHead = headOutline.slice(8).map(([x, y, z]) => [x + 3, y + 3, z - 21]);
    stroke(smoothSections(lowerHead), .44);
    for (const i of [1, 4, 7]) stroke([lowerHead[i], headOutline[i + 8]], .44);
    stroke(smoothSections([[404, 100, 28], [416, 106, 32], [429, 110, 33], [442, 113, 29], [450, 114, 24]]), .87);
    stroke([[449, 72, 42], [454, 83, 47], [468, 88, 39], [476, 102, 34], [469, 116, 25], [476, 134, 13]], .48);
    const eye = Array.from({ length: 21 }, (_, i) => {
      const angle = i / 20 * 2 * Math.PI;
      return [434 + Math.cos(angle) * 8, 87 + Math.sin(angle) * 5, 47];
    });
    stroke(eye, 1);
    joints.push(...relative([435, 87, 49]));

    for (const [index, sections] of flippers.entries()) {
      const near = index === 0;
      const strength = index < 2 ? .94 : .47;
      const ring = sections.map(([lx, ly, rx, ry, z, depth]) => [
        [lx, ly, z], [rx, ry, z - 2],
        [(lx + rx) / 2, (ly + ry) / 2, z + depth],
        [(lx + rx) / 2, (ly + ry) / 2, z - depth],
      ]);
      stroke(smoothSections(ring.map((section) => section[0])), strength, near ? 6 : 0);
      stroke(smoothSections(ring.map((section) => section[1])), strength, near ? 6 : 0);
      stroke(smoothSections(ring.map((section) => section[2])), strength * .58);
      stroke(smoothSections(ring.map((section) => section[3])), strength * .29);
      for (let i = 1; i < ring.length; i += 1) {
        const [left, right, ridge, keel] = ring[i];
        stroke([left, ridge, right, keel, left], strength * .35);
      }
    }
  }
  for (const sections of parts) {
    const profile = name === "number" ? sections : smoothSections(sections);
    const sides = 12;
    const rings = tube(profile, sides);
    for (let i = 0; i < sides; i += 3) stroke(rings.map((ring) => ring[i]), i === 3 || i === 9 ? 1 : .60, 6);
    const interval = name === "number" ? 2 : 4;
    for (let i = 1; i < rings.length; i += interval) stroke([...rings[i], rings[i][0]], .48);
  }

  const frame = new LineSegmentsGeometry();
  frame.setPositions(strokes);
  frame.setColors(strengths);
  const lines = new LineMaterial({
    color, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, linewidth: 1.60,
  });
  const wire = new LineSegments2(frame, lines);
  wire.renderOrder = 6;
  object.add(wire);

  const stars = new BufferGeometry();
  stars.setAttribute("position", new Float32BufferAttribute(joints, 3));
  const shine = dotMaterial(color, 7.0);
  const fixedPoints = new Points(stars, shine);
  fixedPoints.renderOrder = 7;
  object.add(fixedPoints);

  const specks = new BufferGeometry();
  const targets = [];
  const stride = Math.max(3, Math.ceil(strokes.length / (3 * 330)));
  for (let i = 0; i < strokes.length; i += stride * 3) targets.push(...strokes.slice(i, i + 3));
  const particles = new Float32BufferAttribute(targets.length, 3).setUsage(DynamicDrawUsage);
  specks.setAttribute("position", particles);
  const light = dotMaterial(color, 7.0);
  const points = new Points(specks, light);
  points.frustumCulled = false;
  points.renderOrder = 7;
  object.add(points);
  const incoming = [];
  for (let i = 0; i < targets.length / 3; i += 1) {
    const angle = i * 2.39996;
    const distance = 130 + i * 43 % 215;
    incoming.push([Math.cos(angle) * distance, Math.sin(angle) * distance * .72, (i * 37 % 360) - 180, (i % 29) * .018]);
  }

  return { center, group, object, lines, shine, light, particles, targets, incoming };
}

export function buildReliefs() {
  return [
    buildFeature("turtle", [552, 155], [], "#7bffe7"),
    buildFeature("coral", [540, 287], coralParts, "#ffd076"),
    buildFeature("number", [100, 62], numeralPaths.map((path) => path.map(([x, y]) => [x, y, 0, 5.0, 12])), "#b6ddff"),
  ];
}
