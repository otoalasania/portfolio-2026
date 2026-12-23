"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { useFilmsPaused } from "../../lib/film";
import { cssRect, pageZoom } from "../../lib/pageZoom";
import styles from "./Snow.module.css";

type Point = { x: number; y: number };
type Flake = Point & { vx: number; vy: number; depth: number; phase: number; angle: number; spin: number; shape: Point[] };

const AREA_PER_FLAKE = 9000;
const MAX_FLAKES = 180;
const CORNERS = 6;
const EDGE = 20;
const WIND_RADIUS = 260;
const MAX_POINTER_SPEED = 2400;

function createFlake(): Flake {
  return {
    x: Math.random(),
    y: Math.random(),
    vx: 0,
    vy: 0,
    depth: Math.random() ** 1.6,
    phase: Math.random() * Math.PI * 2,
    angle: Math.random() * Math.PI * 2,
    spin: Math.random() * 1.6 - 0.8,
    shape: Array.from({ length: CORNERS }, (_, i) => {
      const turn = (i / CORNERS) * Math.PI * 2;
      const radius = 0.65 + Math.random() * 0.45;
      return { x: Math.cos(turn) * radius, y: Math.sin(turn) * radius * 0.65 };
    }),
  };
}

export function Snow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flakesRef = useRef<Flake[]>([]);
  const reduce = useReducedMotion();
  const paused = useFilmsPaused();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || reduce) return;
    const flakes = flakesRef.current;
    let width = 0;
    let height = 0;
    let zoom = 1;
    let scale = 1;
    let frame = 0;
    let last = 0;
    let pointer: Point | null = null;
    let previous: Point | null = null;

    function place(flake: Flake): Point {
      return { x: flake.x * (width + EDGE * 2) - EDGE, y: flake.y * (height + EDGE) - EDGE / 2 };
    }

    function draw() {
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = "#ffffff";
      for (const flake of flakes) {
        const size = 1 + flake.depth * 1.6;
        const { x, y } = place(flake);
        ctx!.save();
        ctx!.globalAlpha = (0.4 + flake.depth * 0.45) * Math.max(0, Math.min(1, flake.y * 8));
        ctx!.translate(x, y);
        ctx!.rotate(flake.angle);
        ctx!.beginPath();
        for (const corner of flake.shape) ctx!.lineTo(corner.x * size, corner.y * size);
        ctx!.fill();
        ctx!.restore();
      }
    }

    function resize() {
      const rect = cssRect(canvas!);
      width = rect.width;
      height = rect.height;
      zoom = pageZoom();
      scale = zoom * Math.min(window.devicePixelRatio, 2);
      canvas!.width = Math.round(width * scale);
      canvas!.height = Math.round(height * scale);
      const count = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));
      while (flakes.length < count) flakes.push(createFlake());
      flakes.length = count;
      draw();
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!width || !height || dt <= 0) return;

      let windX = 0;
      let windY = 0;
      if (pointer && previous) {
        windX = (pointer.x - previous.x) / dt;
        windY = (pointer.y - previous.y) / dt;
        const limit = Math.min(1, MAX_POINTER_SPEED / (Math.hypot(windX, windY) || 1));
        windX *= limit;
        windY *= limit;
      }
      previous = pointer;

      const calm = Math.exp(-dt * 1.5);
      for (const flake of flakes) {
        const weight = 0.5 + flake.depth * 0.5;
        if (pointer && (windX || windY)) {
          const at = place(flake);
          const dx = at.x - pointer.x;
          const dy = at.y - pointer.y;
          const near = Math.exp(-(dx * dx + dy * dy) / (WIND_RADIUS * WIND_RADIUS));
          const push = (0.04 + near) * weight * dt * 2.2;
          flake.vx += windX * push;
          flake.vy += windY * push * 0.7;
        }
        flake.vx *= calm;
        flake.vy *= calm;
        flake.phase += dt * (0.5 + flake.depth * 0.5);
        flake.angle += dt * (flake.spin + flake.vx * 0.01);
        const drift = 4 + flake.depth * 8 + Math.sin(flake.phase) * 9;
        const x = flake.x + (dt * (drift + flake.vx)) / (width + EDGE * 2);
        flake.x = x - Math.floor(x);
        flake.y = Math.max(0, flake.y + (dt * (18 + flake.depth * 38 + flake.vy)) / (height + EDGE));
        if (flake.y > 1) {
          flake.y = 0;
          flake.x = Math.random();
          flake.vx = 0;
          flake.vy = 0;
        }
      }
      draw();
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX / zoom, y: e.clientY / zoom };
    }

    function onPointerLeave() {
      pointer = null;
    }

    resize();
    window.addEventListener("resize", resize);
    if (!paused) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reduce, paused]);

  return <canvas ref={canvasRef} className={styles.snow} aria-hidden="true" />;
}
