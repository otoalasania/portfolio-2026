import { cssRect } from "./pageZoom";

type Frame = HTMLVideoElement | HTMLImageElement;

let layer: HTMLElement | null = null;
let startAt = 0;

function drop(element: HTMLElement | null) {
  if (!element) return;
  if (layer === element) layer = null;
  element.animate({ opacity: [1, 0] }, { duration: 260, fill: "forwards" }).finished.finally(() => element.remove());
}

export function canExpand() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function currentFrame(plate: Element): Frame | null {
  const video = plate.querySelector("video");
  if (video && video.readyState >= 2) return video;
  return plate.querySelector("img");
}

export function expand(frame: Frame, box: Pick<Element, "getBoundingClientRect">, navigate: () => void) {
  if (layer) return;
  const isVideo = frame instanceof HTMLVideoElement;
  const canvas = document.createElement("canvas");
  canvas.width = isVideo ? frame.videoWidth : frame.naturalWidth;
  canvas.height = isVideo ? frame.videoHeight : frame.naturalHeight;
  canvas.getContext("2d")?.drawImage(frame, 0, 0);
  startAt = isVideo ? frame.currentTime : 0;

  const from = cssRect(box);
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  const cover = document.createElement("div");
  const plate = document.createElement("div");
  const shade = document.createElement("div");
  Object.assign(cover.style, { position: "fixed", inset: "0 0 auto", height: wide ? "var(--screen)" : "100svh", zIndex: "45", overflow: "hidden" });
  Object.assign(plate.style, { position: "absolute", transformOrigin: "0 0", willChange: "transform" });
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  Object.assign(shade.style, { position: "absolute", inset: "0", background: wide ? "var(--hero-shade)" : "var(--page)" });
  plate.append(canvas);
  if (wide) plate.append(shade);
  else cover.append(shade);
  cover.append(plate);
  document.body.append(cover);
  layer = cover;

  const width = wide ? Math.max(cover.offsetWidth, (cover.offsetHeight * 16) / 9) : cover.offsetWidth;
  const height = (width * 9) / 16;
  const left = (cover.offsetWidth - width) / 2;
  const top = (cover.offsetHeight - height) / 2;
  Object.assign(plate.style, { width: `${width}px`, height: `${height}px` });
  shade.animate({ opacity: [0, 1] }, { duration: wide ? 900 : 450, easing: "ease-in-out", fill: "both" });
  plate
    .animate(
      {
        transform: [
          `translate(${from.x}px, ${from.y}px) scale(${from.width / width}, ${from.height / height})`,
          `translate(${left}px, ${top}px) scale(1, 1)`,
        ],
      },
      { duration: wide ? 900 : 700, easing: "cubic-bezier(0.6, 0, 0.1, 1)", fill: "forwards" },
    )
    .finished.then(() => {
      navigate();
      setTimeout(() => drop(cover), 4000);
    })
    .catch(() => {});
}

export function takeStart() {
  const time = startAt;
  startAt = 0;
  return time;
}

export function settle() {
  drop(layer);
}
