"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "motion/react";
import type { Project } from "../../data";
import { expand } from "../../lib/openProject";
import { filmSrc, useFilmsPaused } from "../../lib/film";
import { useOpenProject } from "../../lib/useOpenProject";
import { Screen } from "../Screen/Screen";
import { createReelScene, type ReelScene } from "./reelScene";
import styles from "./Reel.module.css";

export type ReelHandle = { go: (index: number) => void };

const DESKTOP = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const intro = getImageProps({ src: "/backdrops/helmet.webp", alt: "", width: 2560, height: 1440, sizes: "(min-width: 1024px) 100vw, 120vh" }).props;

export function Reel({
  projects,
  active,
  onActive,
  children,
  ref,
}: {
  projects: Project[];
  active: number;
  onActive: (index: number) => void;
  children: React.ReactNode;
  ref: React.Ref<ReelHandle>;
}) {
  const router = useRouter();
  const open = useOpenProject();
  const reduce = useReducedMotion();
  const paused = useFilmsPaused();
  const reelRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLImageElement>(null);
  const sceneRef = useRef<ReelScene | null>(null);
  const pausedRef = useRef(paused);
  const [live, setLive] = useState<"pending" | "on" | "off">("pending");

  useImperativeHandle(ref, () => ({
    go(index) {
      if (sceneRef.current) {
        sceneRef.current.go(index);
        return;
      }
      const strip = stripRef.current;
      const tile = strip?.children[index];
      if (!strip || !(tile instanceof HTMLElement)) return;
      strip.scrollTo({
        left: tile.offsetLeft - (strip.clientWidth - tile.offsetWidth) / 2,
        behavior: reduce ? "instant" : "smooth",
      });
    },
  }));

  useEffect(() => {
    pausedRef.current = paused;
    sceneRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    if (reduce) return;
    const query = window.matchMedia(DESKTOP);

    function start() {
      const canvas = canvasRef.current;
      const surface = reelRef.current;
      const strip = stripRef.current;
      const introImage = introRef.current;
      if (!canvas || !surface || !strip || !introImage || sceneRef.current) return;
      strip.scrollLeft = 0;
      surface.dataset.intro = "";
      sceneRef.current = createReelScene({
        canvas,
        surface,
        intro: introImage,
        posters: Array.from(strip.querySelectorAll("img")),
        films: projects.map((p) => filmSrc(p.slug)),
        paused: pausedRef.current,
        introOnly: !query.matches,
        onDone: stop,
        onReady: () => setLive("on"),
        onLost: stop,
        onActive,
        onShift: (tiles) => surface.style.setProperty("--shift", tiles.toFixed(4)),
        onLanded: () => delete surface.dataset.intro,
        onOpen: (index, frame, box) =>
          expand(frame, { getBoundingClientRect: () => box }, () => router.push(`/work/${projects[index]!.slug}`)),
      });
      if (!sceneRef.current) stop();
    }

    function stop() {
      sceneRef.current?.destroy();
      sceneRef.current = null;
      delete reelRef.current?.dataset.intro;
      reelRef.current?.style.removeProperty("--shift");
      setLive("off");
    }

    function restart() {
      stop();
      if (query.matches) start();
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      sceneRef.current?.step(e.key === "ArrowRight" ? 1 : -1);
    }

    start();
    query.addEventListener("change", restart);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      query.removeEventListener("change", restart);
      window.removeEventListener("keydown", onKeyDown);
      stop();
    };
  }, [reduce, projects, onActive, router]);

  function onScroll() {
    const strip = stripRef.current;
    if (!strip || sceneRef.current) return;
    const middle = strip.scrollLeft + strip.clientWidth / 2;
    const distances = Array.from(strip.children, (tile) =>
      tile instanceof HTMLElement ? Math.abs(tile.offsetLeft + tile.offsetWidth / 2 - middle) : Infinity,
    );
    onActive(distances.indexOf(Math.min(...distances)));
  }

  return (
    <div ref={reelRef} className={styles.reel} data-live={live} data-intro data-reel aria-hidden="true" data-lenis-prevent>
      <ul ref={stripRef} className={styles.strip} onScroll={onScroll}>
        {projects.map((p, i) => (
          <li key={p.slug} className={styles.tile} data-active={i === active}>
            <Link
              href={`/work/${p.slug}`}
              tabIndex={-1}
              draggable={false}
              onClick={(e) => open(e, p.slug, e.currentTarget)}
            >
              <Screen
                project={p}
                play={live === "off" && i === active}
                priority={i === 0}
              />
            </Link>
          </li>
        ))}
      </ul>
      <picture>
        <source media="(prefers-reduced-motion: no-preference)" srcSet={intro.srcSet} sizes={intro.sizes} />
        <img ref={introRef} src={BLANK} alt="" fetchPriority="high" className={styles.intro} />
      </picture>
      <canvas ref={canvasRef} className={styles.canvas} />
      {children}
    </div>
  );
}
