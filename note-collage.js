import { Group, Mesh, MeshBasicMaterial } from "three";
import { noteCutouts } from "./note-cutouts.js";
import { buildCutouts } from "./note-cutout-art.js";

const beat = 4.7;
const finishing = 4.5;

function motifs(img) {
  return noteCutouts[img.getAttribute("src").split("/").at(-1).split(".")[0]];
}

export function collageDuration(img) {
  const items = motifs(img);
  return items ? (items.length * beat + finishing) * 1000 : 0;
}

function ease(from, to, time) {
  const t = Math.min(1, Math.max(0, (time - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function mix(from, to, progress) {
  return from + (to - from) * progress;
}

export function buildCollage(paperGeometry) {
  const group = new Group();
  const cache = new Map();
  let active;
  let cue;
  let cueTitle;
  let cueDetail;
  let activeStep;

  const sheetInk = new MeshBasicMaterial({ color: 0xd4e5d9, transparent: true, depthWrite: false });
  const sheet = new Mesh(paperGeometry, sheetInk);
  sheet.renderOrder = 1;
  sheet.position.z = -.006;
  group.add(sheet);
  group.visible = false;

  return {
    group,
    ready(img) { return Boolean(cache.get(img)?.items); },
    prepare(img) {
      if (cache.has(img)) return cache.get(img).promise;
      const entry = {};
      cache.set(img, entry);
      entry.promise = buildCutouts(img, motifs(img)).then((items) => {
        entry.items = items.map((cutout, index) => {
          const holder = new Group();
          holder.scale.set(1 / 800, 1 / 375, 1 / 375);
          holder.add(cutout.frame);
          for (const layer of cutout.frame.children) layer.renderOrder += (items.length - index - 1) * 3;
          return { ...cutout, holder };
        });
      }).catch(() => cache.delete(img));
      return entry.promise;
    },
    release(img) {
      const entry = cache.get(img);
      cache.delete(img);
      entry?.promise.then(() => {
        for (const cutout of entry.items || []) {
          cutout.geometry.dispose();
          for (const material of cutout.materials) {
            material.map.dispose();
            material.dispose();
          }
        }
      });
    },
    activate(slide, img) {
      active = cache.get(img).items;
      cue = slide.querySelector(".assembly-cue");
      cueTitle = cue.querySelector("strong");
      cueDetail = cue.querySelector("span");
      for (const { holder } of active) group.add(holder);
      group.visible = true;
    },
    reset() {
      group.visible = false;
      if (cue) cue.hidden = true;
      if (active) for (const { holder } of active) holder.removeFromParent();
      cue = undefined;
      active = undefined;
      activeStep = undefined;
    },
    update(progress, paper, direction) {
      const count = active.length;
      const assembleAt = count * beat;
      const time = progress * (assembleAt + finishing);
      const step = Math.min(count, Math.floor(time / beat));
      if (step !== activeStep) {
        activeStep = step;
        cue.hidden = false;
        cueTitle.textContent = active[step]?.title ?? "把剪紙拼回鈔票";
        cueDetail.textContent = active[step]?.hint ?? "找到了嗎？看每張剪片回到票面的哪個位置。";
      }
      if (time >= assembleAt + 2.7) cue.hidden = true;

      const landing = ease(0, 2.1, time - assembleAt);
      const flatten = ease(.4, 2.2, time - assembleAt);
      const tilt = ease(2.2, 3.3, time - assembleAt) * (1 - ease(3.3, 4.46, time - assembleAt));
      const reveal = ease(2.95, 4.41, time - assembleAt);
      paper.position.z = -paper.scale.y * .17 * tilt;
      paper.rotation.set(.08 * tilt, direction * -.99 * tilt, 0);
      group.position.copy(paper.position);
      group.rotation.copy(paper.rotation);
      group.scale.set(paper.scale.x, paper.scale.y, paper.scale.y);
      sheetInk.opacity = ease(.15, 1.8, time - assembleAt);
      sheet.visible = sheetInk.opacity > 0;

      for (const [index, cutout] of active.entries()) {
        const { frame, center, width, height, materials, holder } = cutout;
        const localTime = time - index * beat;
        holder.visible = localTime >= 0 && reveal < 1;
        if (!holder.visible) continue;
        const entrance = ease(0, 1.10, localTime);
        const stepAside = ease(beat - .16, beat + 1.01, localTime);
        const turn = ease(.55, 4.15, localTime);
        const incoming = (1 - entrance) * (index % 2 ? 1 : -1);
        const float = Math.sin(localTime * 1.24) * .028 * (1 - stepAside);
        const parkCenter = (index / (count - 1) - .5) * .87;
        holder.position.set(
          mix(parkCenter * stepAside + .27 * incoming, center[0] / 800 - .5, landing),
          mix(mix(.035, -.43, stepAside) + float + .14 * (1 - entrance), .5 - center[1] / 375, landing),
          .18 * (1 - landing) * entrance + .007,
        );
        frame.rotation.set(
          mix(-.17, .16, turn) * (1 - flatten),
          (.35 * incoming + direction * mix(-.13, .22, turn)) * (1 - flatten),
          (.12 * incoming + mix(.04, -.04, turn)) * (1 - flatten),
        );
        const heroSize = Math.min(3.02, 500 / width, 263 / height);
        const parkSize = Math.min(.89, 660 / (count * width), 78 / height);
        const size = mix(mix(heroSize, parkSize, stepAside) * mix(.64, 1, entrance), 1, landing);
        frame.scale.set(size, size, mix(size, .12, flatten));
        const visibility = ease(0, .48, localTime) * (1 - reveal);
        for (const material of materials) material.opacity = visibility;
      }
      return reveal;
    },
  };
}
