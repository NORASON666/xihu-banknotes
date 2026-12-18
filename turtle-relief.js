import {
  AdditiveBlending, BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute,
  Group, Mesh, MeshStandardMaterial, Points, PointsMaterial,
} from "three";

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

const scutes = [
  [-.70, 0], [-.36, 0], [0, 0], [.36, 0], [.70, 0],
  [-.65, -.50], [-.20, -.51], [.25, -.52], [.63, -.49],
  [-.65, .50], [-.20, .51], [.25, .52], [.63, .49],
];
const shellColors = ["#9f9f57", "#78833d", "#c0a05c", "#83954b", "#b79b50"].map((hue) => new Color(hue));
const seam = new Color("#4b5530");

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
  const colors = [];
  const colorSample = new Color();
  const hueColor = new Color(hue);
  const bodyColor = new Color(name === "turtle" ? "#63876a" : hue);

  function joinRings(rings, sides, getColor, reverse = false) {
    const offset = vertices.length / 3;
    for (const ring of rings) {
      for (const [x, y, z, u, v] of ring) {
        vertices.push(x - center[0], center[1] - y, z);
        const color = getColor ? getColor(u, v, z) : bodyColor;
        colors.push(color.r, color.g, color.b);
      }
    }
    for (let row = 0; row < rings.length; row += 1) {
      for (let i = 0; i < sides; i += 1) {
        const a = offset + row * sides + i;
        const b = offset + row * sides + (i + 1) % sides;
        if (row === rings.length - 1) continue;
        if (reverse) indices.push(a, b, a + sides, b, b + sides, a + sides);
        else indices.push(a, a + sides, b, b, a + sides, b + sides);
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
    // 半球龜殼以經緯網建模。最外一圈接到有弧度的腹甲。
    const rings = [];
    const sides = 80;
    const latitudes = Array.from({ length: 36 }, (_, i) => 1.568 * (1 - i / 35)).concat([-.2, -.46, -.92, -1.56]);
    for (const latitude of latitudes) {
      rings.push(Array.from({ length: sides }, (_, i) => {
        const angle = i / sides * 2 * Math.PI;
        const u = 108 * Math.cos(latitude) * Math.cos(angle);
        const v = 61 * Math.cos(latitude) * Math.sin(angle);
        return [594 + u * .94 - v * .345, 138 + u * .345 + v * .94, Math.sin(latitude) * (latitude > 0 ? 62 : 24), u / 108, v / 61];
      }));
    }
    joinRings(rings, sides, (u, v, z) => {
      if (z < 0) return colorSample.set("#b4a271");
      let nearest = Infinity;
      let next = Infinity;
      let cell = 0;
      for (let i = 0; i < scutes.length; i += 1) {
        const [cx, cy] = scutes[i];
        const dist = (u - cx) ** 2 + .60 * (v - cy) ** 2;
        if (dist < nearest) {
          next = nearest;
          nearest = dist;
          cell = i;
        } else if (dist < next) next = dist;
      }
      const border = Math.min(1, (next - nearest) / .022);
      return colorSample.copy(seam).lerp(shellColors[cell % shellColors.length], border);
    }, true);
    // 深色的眼睛嵌入頭部表面，轉動時仍看得見眼球的弧度。
    const eye = [[427, 87, 15, 1, 1], [431, 89, 20, 5, 4], [437, 91, 21, 5, 4], [442, 92, 14, 1, 1]];
    joinRings(tube(eye, 12), 12, () => colorSample.set("#142923"));
  }
  for (const sections of parts) {
    const profile = name === "number" ? sections : smoothSections(sections);
    joinRings(tube(profile, 16), 16);
  }

  const surface = new BufferGeometry();
  surface.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  surface.setIndex(indices);
  surface.setAttribute("color", new Float32BufferAttribute(colors, 3));
  surface.computeVertexNormals();
  const skin = new MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: .52, metalness: .12 });
  const body = new Mesh(surface, skin);
  body.renderOrder = 5;
  object.add(body);

  const specks = new BufferGeometry();
  const stride = name === "number" ? 2 : 8;
  const targets = [];
  for (let i = 0; i < vertices.length; i += stride * 3) targets.push(...vertices.slice(i, i + 3));
  const particles = new Float32BufferAttribute(targets.length, 3).setUsage(DynamicDrawUsage);
  specks.setAttribute("position", particles);
  const light = new PointsMaterial({ color: hueColor, size: 5.8, sizeAttenuation: false, map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false });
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

  return { center, group, object, skin, light, particles, targets, incoming };
}

export function buildReliefs(glow) {
  return [
    buildFeature("turtle", [552, 155], turtleParts, "#75ffec", glow),
    buildFeature("coral", [540, 287], coralParts, "#efa352", glow),
    buildFeature("number", [100, 62], numeralPaths.map((path) => path.map(([x, y]) => [x, y, 0, 5.0, 12])), "#9cc9ed", glow),
  ];
}
