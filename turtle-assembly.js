import { Group, Mesh, MeshBasicMaterial } from "three";
import { buildCutouts } from "./turtle-relief.js";

export const assemblyDuration = 19000;

const steps = [
  { start: 0, title: "海龜", hint: "找一找，哪兩支鰭像船槳？", x: -.04, y: -.03, size: 1.42, parkX: -.34, parkY: -.01, parkSize: .58 },
  { start: 5.4, title: "珊瑚", hint: "看看珊瑚朝哪些方向長。", x: .06, y: -.11, size: 2.76, parkX: .37, parkY: -.22, parkSize: 1.15 },
  { start: 10, title: "面額 1,000", hint: "找找大大的「1000」，它在鈔票哪裡？", x: .045, y: -.04, size: 2.02, parkX: .045, parkY: .10, parkSize: 1.44 },
  { start: 14.5, title: "把剪紙拼回鈔票", hint: "看看海龜、珊瑚和數字各落在哪裡。" },
];

function ease(from, to, time) {
  const t = Math.min(1, Math.max(0, (time - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function mix(from, to, progress) {
  return from + (to - from) * progress;
}

export function buildTurtleAssembly(paperGeometry, cue) {
  const group = new Group();
  const cueTitle = cue.querySelector("strong");
  const cueDetail = cue.querySelector("span");
  let activeStep;

  const sheetInk = new MeshBasicMaterial({ color: 0xd4e5d9, transparent: true, depthWrite: false });
  const sheet = new Mesh(paperGeometry, sheetInk);
  sheet.renderOrder = 1;
  sheet.position.z = -.006;
  group.add(sheet);

  let cutouts;
  let preparation;
  group.visible = false;

  return {
    group,
    get ready() { return Boolean(cutouts); },
    prepare(img) {
      preparation ??= buildCutouts(img).then((items) => {
        cutouts = items.map((cutout) => {
          const holder = new Group();
          holder.scale.set(1 / 800, 1 / 375, 1 / 375);
          holder.add(cutout.frame);
          group.add(holder);
          return { ...cutout, holder };
        });
      }).catch(() => {
        // 讓票面在修補圖載入失敗時仍可播放，並允許稍後重試。
        preparation = undefined;
      });
      return preparation;
    },
    reset() {
      group.visible = false;
      cue.hidden = true;
      activeStep = undefined;
    },
    update(progress, paper, direction) {
      const time = progress * assemblyDuration / 1000;
      let step = steps[0];
      for (const next of steps) {
        if (time < next.start) break;
        step = next;
      }
      if (step !== activeStep) {
        activeStep = step;
        cue.hidden = false;
        cueTitle.textContent = step.title;
        cueDetail.textContent = step.hint;
      }
      if (time >= 17.18) cue.hidden = true;

      const landing = ease(14.5, 16.6, time);
      const flatten = ease(14.9, 16.7, time);
      const tilt = ease(16.7, 17.8, time) * (1 - ease(17.8, 18.96, time));
      const reveal = ease(17.45, 18.91, time);
      paper.position.z = -paper.scale.y * .17 * tilt;
      paper.rotation.set(.08 * tilt, direction * -.99 * tilt, 0);
      group.position.copy(paper.position);
      group.rotation.copy(paper.rotation);
      group.scale.set(paper.scale.x, paper.scale.y, paper.scale.y);
      sheetInk.opacity = ease(14.66, 16.3, time);
      sheet.visible = sheetInk.opacity > 0;

      for (const [index, cutout] of cutouts.entries()) {
        const { frame, center, materials, holder } = cutout;
        const current = steps[index];
        const localTime = time - current.start;
        holder.visible = localTime >= 0 && reveal < 1;
        if (!holder.visible) continue;
        const entrance = ease(0, 1.16, localTime);
        const stepAside = ease(steps[index + 1].start - .18, steps[index + 1].start + 1.24, time);
        const turn = ease(.55, 4.2, localTime);
        const incoming = (1 - entrance) * (index === 1 ? 1 : -1);
        const float = Math.sin(localTime * 1.24) * .032 * (1 - stepAside);
        holder.position.set(
          mix(mix(current.x, current.parkX, stepAside) + .30 * incoming, center[0] / 800 - .5, landing),
          mix(mix(current.y, current.parkY, stepAside) + float + .18 * (1 - entrance), .5 - center[1] / 375, landing),
          .18 * (1 - landing) * entrance + .007,
        );
        frame.rotation.set(
          mix(-.17, .16, turn) * (1 - flatten),
          (.35 * incoming + direction * mix(-.13, .22, turn)) * (1 - flatten),
          (.12 * incoming + mix(.04, -.04, turn)) * (1 - flatten),
        );
        const size = mix(mix(current.size, current.parkSize, stepAside) * mix(.65, 1, entrance), 1, landing);
        frame.scale.set(size, size, mix(size, .12, flatten));
        const visibility = ease(0, .53, localTime) * (1 - reveal);
        for (const material of materials) material.opacity = visibility;
      }
      return reveal;
    },
  };
}
