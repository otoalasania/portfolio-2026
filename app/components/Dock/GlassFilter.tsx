"use client";

import { useEffect, useState, type RefObject } from "react";
import { pageZoom } from "../../lib/pageZoom";

const BEZEL = 16;
const STRENGTH = 34;

type Map = { href: string; width: number; height: number; scale: number };

function edgeMap(width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(width, height);
  const innerX = width / 2 - radius;
  const innerY = height / 2 - radius;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - width / 2;
      const py = y + 0.5 - height / 2;
      const dx = Math.sign(px) * Math.max(Math.abs(px) - innerX, 0);
      const dy = Math.sign(py) * Math.max(Math.abs(py) - innerY, 0);
      const length = Math.hypot(dx, dy) || 1;
      const depth = Math.max(radius - length, 0);
      const bend = Math.max(1 - depth / BEZEL, 0) ** 2;
      const i = (y * width + x) * 4;
      image.data[i] = 128 - (dx / length) * bend * 127;
      image.data[i + 1] = 128 - (dy / length) * bend * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export function GlassFilter({ id, target }: { id: string; target: RefObject<HTMLElement | null> }) {
  const [map, setMap] = useState<Map | null>(null);

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const build = () => {
      const zoom = pageZoom();
      const width = Math.round(el.offsetWidth * zoom);
      const height = Math.round(el.offsetHeight * zoom);
      const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, height / 2);
      const href = edgeMap(width, height, Math.max(radius, BEZEL));
      if (href) setMap({ href, width, height, scale: STRENGTH * zoom });
    };
    const observer = new ResizeObserver(build);
    observer.observe(el);
    window.addEventListener("resize", build);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", build);
    };
  }, [target]);

  if (!map) return null;
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <filter
        id={id}
        x="0"
        y="0"
        width={map.width}
        height={map.height}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="soft" />
        <feImage href={map.href} x="0" y="0" width={map.width} height={map.height} result="map" />
        <feDisplacementMap in="soft" in2="map" scale={map.scale} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
