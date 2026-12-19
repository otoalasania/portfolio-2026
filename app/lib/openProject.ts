import { cssRect, pageZoom } from "./pageZoom";

type Frame = HTMLVideoElement | HTMLImageElement;

let layer: HTMLCanvasElement | null = null;
let startAt = 0;

function drop(element: HTMLElement | null) {
  if (!element) return;
  if (layer === element) layer = null;
  element.animate({ opacity: [1, 0] }, { duration: 260, fill: "forwards" }).finished.finally(() => element.remove());
}

export function canExpand() {
  return (
    window.matchMedia("(min-width: 1024px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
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
  const zoom = pageZoom();
  Object.assign(canvas.style, { position: "fixed", zIndex: "45", objectFit: "cover", borderRadius: "2px" });
  document.body.append(canvas);
  layer = canvas;

  canvas
    .animate(
      {
        left: [`${from.x}px`, "0px"],
        top: [`${from.y}px`, "0px"],
        width: [`${from.width}px`, `${window.innerWidth / zoom}px`],
        height: [`${from.height}px`, `${window.innerHeight / zoom}px`],
        filter: ["brightness(1)", "brightness(0.7)"],
      },
      { duration: 900, easing: "cubic-bezier(0.6, 0, 0.1, 1)", fill: "forwards" },
    )
    .finished.then(() => {
      navigate();
      setTimeout(() => drop(canvas), 4000);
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
