import {
  AdditiveBlending, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute,
  Group, Mesh, MeshBasicMaterial, Points, PointsMaterial,
} from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";

// 控制點採用票樣圖上的像素。每個物件的三軸使用同一比例旋轉，再映射回票面。
const turtleParts = [
  // 頸部、頭與眼睛。
  [[485, 133, 0, 20, 10], [477, 113, 3, 20, 14], [453, 96, 4, 24, 20], [425, 92, 5, 10, 9], [404, 93, 7, 2, 2]],
  // 兩支前鰭與後鰭，逐節縮小橫切面。
  [[557, 175, 0, 24, 13], [578, 230, -9, 27, 10], [622, 270, -11, 24, 7], [682, 304, -2, 20, 5], [728, 321, 6, 12, 3], [747, 325, 5, 1, 1]],
  [[495, 140, -10, 15, 9], [464, 149, -12, 17, 7], [414, 170, -10, 14, 5], [373, 198, -3, 10, 3], [351, 213, 1, 2, 1]],
  [[646, 156, -9, 21, 10], [675, 156, -10, 17, 6], [702, 176, -4, 13, 4], [718, 188, 1, 2, 1]],
  [[634, 188, -9, 10, 5], [657, 199, -4, 6, 3], [677, 208, 0, 1, 1]],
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

function buildFeature(name, center, parts, hue, glow) {
  const group = new Group();
  const object = new Group();
  group.add(object);
  const vertices = [];
  const indices = [];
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

  function connect(rings, sides) {
    const offset = vertices.length / 3;
    for (const ring of rings) {
      for (const point of ring) vertices.push(...relative(point));
    }
    for (let row = 0; row < rings.length - 1; row += 1) {
      for (let i = 0; i < sides; i += 1) {
        const a = offset + row * sides + i;
        const b = offset + row * sides + (i + 1) % sides;
        indices.push(a, a + sides, b, b, a + sides, b + sides);
      }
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
      return [594 + 108 * u * .94 - 61 * v * .345, 138 + 108 * u * .345 + 61 * v * .94, z];
    }
    const sides = 48;
    const angles = Array.from({ length: sides }, (_, i) => i / sides * 2 * Math.PI);
    const latitudes = [1.561, 1.38, 1.15, .9, .65, .42, .23, 0, -.22, -.46, -.77, -1.2, -1.56];
    const rings = latitudes.map((lat) => angles.map((angle) =>
      shellPoint(Math.cos(lat) * Math.cos(angle), Math.cos(lat) * Math.sin(angle), Math.sin(lat) * (lat > 0 ? 62 : 24))));
    connect(rings, sides);
    // 主輪廓用較亮的雙圈，較淡的縱線留出空間給龜殼上的甲片。
    for (const level of [4, 6, 7, 8, 9]) {
      const ring = rings[level];
      stroke([...ring, ring[0]], level === 7 ? 1 : .44, level === 7 ? 6 : 0);
    }
    for (let i = 0; i < sides; i += 6) stroke(rings.map((ring) => ring[i]), .29);
    const scuteOutline = [[-.20, -.10], [-.12, -.23], [.12, -.23], [.20, -.10], [.12, .18], [-.12, .18]];
    for (const [cx, cy] of [[-.53, 0], [-.18, 0], [.17, 0], [.52, 0], [-.35, -.39], [0, -.41], [.35, -.39],
      [-.35, .37], [0, .39], [.35, .37]]) {
      const path = [...scuteOutline, scuteOutline[0]].map(([dx, dy]) => {
        const u = cx + dx;
        const v = cy + dy;
        return shellPoint(u, v, 3 + 62 * Math.sqrt(1 - u ** 2 - v ** 2));
      });
      stroke(path, .85, 3);
    }
    const eye = Array.from({ length: 17 }, (_, i) => {
      const angle = i / 16 * 2 * Math.PI;
      return [437 + Math.cos(angle) * 7, 88 + Math.sin(angle) * 5, 23];
    });
    stroke(eye, 1);
    joints.push(...relative([437, 88, 25]));
  }
  for (const sections of parts) {
    const profile = name === "number" ? sections : smoothSections(sections);
    const sides = 12;
    const rings = tube(profile, sides);
    connect(rings, sides);
    for (let i = 0; i < sides; i += 3) stroke(rings.map((ring) => ring[i]), i === 3 || i === 9 ? 1 : .60, 6);
    const interval = name === "number" ? 2 : 4;
    for (let i = 1; i < rings.length; i += interval) stroke([...rings[i], rings[i][0]], .48);
  }

  // 深度遮罩只決定哪些線在前方，沒有可見的填色表面。
  const maskGeometry = new BufferGeometry();
  maskGeometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  maskGeometry.setIndex(indices);
  const occluder = new Mesh(maskGeometry, new MeshBasicMaterial({
    transparent: true, colorWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
  }));
  occluder.renderOrder = 4;
  object.add(occluder);

  const frame = new LineSegmentsGeometry();
  frame.setPositions(strokes);
  frame.setColors(strengths);
  const lineOptions = { color, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending };
  const front = new LineMaterial({ ...lineOptions, linewidth: 1.65 });
  const back = new LineMaterial({ ...lineOptions, linewidth: 1, depthTest: false });
  const visibleEdges = new LineSegments2(frame, front);
  const hiddenEdges = new LineSegments2(frame, back);
  visibleEdges.renderOrder = 6;
  hiddenEdges.renderOrder = 5;
  object.add(visibleEdges, hiddenEdges);

  const stars = new BufferGeometry();
  stars.setAttribute("position", new Float32BufferAttribute(joints, 3));
  const shine = new PointsMaterial({
    color, size: 7.4, sizeAttenuation: false, map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false,
  });
  const fixedPoints = new Points(stars, shine);
  fixedPoints.renderOrder = 7;
  object.add(fixedPoints);

  const specks = new BufferGeometry();
  const targets = [];
  const stride = name === "number" ? 2 : 3;
  for (let i = 0; i < vertices.length; i += stride * 3) targets.push(...vertices.slice(i, i + 3));
  const particles = new Float32BufferAttribute(targets.length, 3).setUsage(DynamicDrawUsage);
  specks.setAttribute("position", particles);
  const light = new PointsMaterial({
    color, size: 7.4, sizeAttenuation: false, map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false,
  });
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

  return { center, group, object, occluder, front, back, shine, light, particles, targets, incoming };
}

export function buildReliefs(glow) {
  return [
    buildFeature("turtle", [552, 155], turtleParts, "#7bffe7", glow),
    buildFeature("coral", [540, 287], coralParts, "#ffd076", glow),
    buildFeature("number", [100, 62], numeralPaths.map((path) => path.map(([x, y]) => [x, y, 0, 5.0, 12])), "#b6ddff", glow),
  ];
}
