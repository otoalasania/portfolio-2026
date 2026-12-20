"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./About.module.css";

const PHOTO = "/profile.webp";
const ACROSS = 24 * Math.SQRT2;
const DOWN = 30 * Math.SQRT2;
const CELL = 8;
const WIDTH = Math.round(ACROSS * CELL);
const HEIGHT = Math.round(DOWN * CELL);
const FIRST = 4000;
const GAP = 11000;
const BURST = 5200;

type Dot = { x: number; y: number; delay: number; angle: number; speed: number; orbit: number };

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

async function loadInk() {
  const photo = new Image();
  photo.src = PHOTO;
  await photo.decode();
  const ink = document.createElement("canvas");
  ink.width = WIDTH;
  ink.height = HEIGHT;
  const context = ink.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.imageSmoothingQuality = "high";
  context.drawImage(photo, 0, 0, WIDTH, HEIGHT);
  const pixels = context.getImageData(0, 0, WIDTH, HEIGHT);
  const { data } = pixels;
  const weight = new Map<number, number>();
  const columns = Math.ceil(ACROSS) + 1;
  for (let i = 0; i < data.length; i += 4) {
    const dark = 255 - data[i]!;
    data[i] = data[i + 1] = data[i + 2] = 0;
    data[i + 3] = dark;
    const pixel = i / 4;
    const column = Math.floor(((pixel % WIDTH) + CELL / 2) / CELL);
    const row = Math.floor((Math.floor(pixel / WIDTH) + CELL / 2) / CELL);
    const key = row * columns + column;
    weight.set(key, (weight.get(key) ?? 0) + dark);
  }
  context.putImageData(pixels, 0, 0);
  const dots: Dot[] = [];
  for (const [key, dark] of weight) {
    if (dark < 255) continue;
    dots.push({
      x: (key % columns) * CELL,
      y: Math.floor(key / columns) * CELL,
      delay: Math.random(),
      angle: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random(),
      orbit: (5 + Math.random() * 15) * CELL,
    });
  }
  return { ink, dots };
}

export function DustPhoto() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (reduce || !canvas || !context) return;
    let frame = 0;
    let timer = 0;
    let seen = false;
    let loaded: Awaited<ReturnType<typeof loadInk>> = null;

    function wait(delay: number) {
      clearTimeout(timer);
      timer = window.setTimeout(burst, delay);
    }

    async function burst() {
      loaded ??= await loadInk().catch(() => null);
      if (!loaded || !seen) return;
      const { ink, dots } = loaded;
      let startedAt = 0;

      function draw(now: number) {
        startedAt ||= now;
        const passed = now - startedAt;
        if (passed >= BURST) {
          canvas!.style.visibility = "hidden";
          wait(GAP);
          return;
        }
        frame = requestAnimationFrame(draw);
        const time = passed / 1000;
        context!.globalAlpha = 1;
        context!.fillStyle = "#ffffff";
        context!.fillRect(0, 0, WIDTH, HEIGHT);
        for (const dot of dots) {
          const late = dot.delay * 700;
          const loose = smooth(late, late + 1300, passed) * (1 - smooth(BURST - 2100 + late, BURST - 750 + late, passed));
          const turn = dot.angle + time * dot.speed;
          const x = dot.x + (WIDTH / 2 + Math.cos(turn) * dot.orbit - dot.x) * loose;
          const y = dot.y + (HEIGHT / 2 + Math.sin(turn) * dot.orbit * 1.2 - dot.y) * loose;
          const size = CELL * (1 - loose * 0.2);
          context!.drawImage(ink, dot.x - CELL / 2, dot.y - CELL / 2, CELL, CELL, x - size / 2, y - size / 2, size, size);
        }
        canvas!.style.visibility = "visible";
      }

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }

    const observer = new IntersectionObserver(([entry]) => {
      seen = entry?.isIntersecting ?? false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      canvas.style.visibility = "hidden";
      if (seen) wait(FIRST);
    });
    observer.observe(canvas);
    return () => {
      seen = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [reduce]);

  return (
    <span className={styles.avatar}>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className={styles.dust} />
    </span>
  );
}
