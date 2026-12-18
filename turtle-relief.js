import {
  AdditiveBlending, BufferGeometry, Color, DoubleSide, DynamicDrawUsage,
  Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  Points, PointsMaterial,
} from "three";

// 控制點採用票樣圖上的像素。每個物件的三軸使用同一比例旋轉，再映射回票面。
const turtleParts = [
  // 頸部、頭與眼睛。
  [[485, 133, 0, 20, 10], [477, 113, 3, 20, 14], [453, 96, 4, 24, 20], [425, 92, 5, 10, 9], [404, 93, 7, 2, 2]],
  [[429, 84, 14, 1, 1], [436, 86, 17, 5, 4], [443, 90, 17, 5, 4], [446, 95, 14, 1, 1]],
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
];

const numeralPaths = [
  [[32, 44], [42, 33], [42, 88]],
  ...[85, 125, 165].map((x) => [
    [x - 8, 34], [x + 7, 34], [x + 13, 44], [x + 13, 78], [x + 6, 87],
    [x - 8, 87], [x - 14, 77], [x - 14, 45], [x - 8, 34],
  ]),
];

function buildFeature(name, center, parts, hue, glow, meshOpacity) {
  const group = new Group();
  const object = new Group();
  group.add(object);
  const vertices = [];
  const indices = [];
  const edges = [];

  function joinRings(rings, sides) {
    const offset = vertices.length / 3;
    for (const ring of rings) {
      for (const [x, y, z] of ring) vertices.push(x - center[0], center[1] - y, z);
    }
    for (let row = 0; row < rings.length; row += 1) {
      for (let i = 0; i < sides; i += 1) {
        const a = offset + row * sides + i;
        const b = offset + row * sides + (i + 1) % sides;
        edges.push(a, b);
        if (row === rings.length - 1) continue;
        edges.push(a, a + sides);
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
    // 半球龜殼以經緯網建模。最外一圈接到有弧度的腹甲。
    const rings = [];
    const sides = 28;
    for (const latitude of [1.56, 1.23, 1.00, .76, .50, .23, 0, -.34, -.78, -1.56]) {
      rings.push(Array.from({ length: sides }, (_, i) => {
        const angle = i / sides * 2 * Math.PI;
        const u = 108 * Math.cos(latitude) * Math.cos(angle);
        const v = 61 * Math.cos(latitude) * Math.sin(angle);
        return [594 + u * .94 - v * .345, 138 + u * .345 + v * .94, Math.sin(latitude) * (latitude > 0 ? 62 : 24)];
      }));
    }
    joinRings(rings, sides);
  }
  for (const sections of parts) joinRings(tube(sections, 10), 10);

  const surface = new BufferGeometry();
  surface.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  surface.setIndex(indices);
  const color = new Color(hue);
  const colors = [];
  for (let i = 0; i < vertices.length; i += 3) {
    const light = .04 + .32 * Math.max(0, Math.min(1, (vertices[i + 2] + 18) / 70));
    colors.push(color.r * light, color.g * light, color.b * light);
  }
  surface.setAttribute("color", new Float32BufferAttribute(colors, 3));
  const skin = new MeshBasicMaterial({ vertexColors: true, transparent: true, side: DoubleSide, depthWrite: false });
  const body = new Mesh(surface, skin);
  body.renderOrder = 5;
  object.add(body);

  const frame = new BufferGeometry();
  frame.setAttribute("position", new Float32BufferAttribute(edges.flatMap((index) => vertices.slice(index * 3, index * 3 + 3)), 3));
  const line = new LineBasicMaterial({ color, transparent: true, blending: AdditiveBlending, depthWrite: false });
  const grid = new LineSegments(frame, line);
  grid.renderOrder = 6;
  object.add(grid);

  const specks = new BufferGeometry();
  const particles = new Float32BufferAttribute(vertices.length, 3).setUsage(DynamicDrawUsage);
  specks.setAttribute("position", particles);
  const light = new PointsMaterial({ color, size: 4.5, sizeAttenuation: false, map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false });
  const points = new Points(specks, light);
  points.frustumCulled = false;
  points.renderOrder = 7;
  object.add(points);
  const incoming = [];
  for (let i = 0; i < vertices.length / 3; i += 1) {
    const angle = i * 2.39996;
    const distance = 130 + i * 43 % 215;
    incoming.push([Math.cos(angle) * distance, Math.sin(angle) * distance * .72, (i * 37 % 360) - 180, (i % 29) * .0028]);
  }

  return { center, group, object, skin, line, light, particles, vertices, incoming, meshOpacity };
}

export function buildReliefs(glow) {
  return [
    buildFeature("turtle", [552, 155], turtleParts, "#75ffec", glow, .90),
    buildFeature("coral", [540, 297], coralParts, "#ffd075", glow, .90),
    buildFeature("number", [100, 62], numeralPaths.map((path) => path.map(([x, y]) => [x, y, 0, 3.7, 9])), "#aadfff", glow, .92),
  ];
}
