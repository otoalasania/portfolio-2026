"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "motion/react";
import type { Project } from "../../data";
import { useFilmsPaused } from "../../lib/film";
import { Screen } from "../Screen/Screen";
import { createReelScene, type ReelScene } from "./reelScene";
import styles from "./Reel.module.css";

export type ReelHandle = { go: (index: number) => void };

const DESKTOP = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

export function Reel({
  projects,
  active,
  onActive,
  onProgress,
  ref,
}: {
  projects: Project[];
  active: number;
  onActive: (index: number) => void;
  onProgress: (progress: number) => void;
  ref: React.Ref<ReelHandle>;
}) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const paused = useFilmsPaused();
  const reelRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ReelScene | null>(null);
  const pausedRef = useRef(paused);
  const [live, setLive] = useState(false);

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
      if (!canvas || !surface || !strip || sceneRef.current) return;
      strip.scrollLeft = 0;
      sceneRef.current = createReelScene({
        canvas,
        surface,
        posters: Array.from(strip.querySelectorAll("img")),
        films: projects.map((p) => `/media/${p.slug}/film.mp4`),
        paused: pausedRef.current,
        onReady: () => setLive(true),
        onLost: stop,
        onActive,
        onProgress,
        onOpen: (index) => router.push(`/work/${projects[index]!.slug}`, { scroll: false }),
      });
    }

    function stop() {
      sceneRef.current?.destroy();
      sceneRef.current = null;
      setLive(false);
    }

    function sync() {
      if (query.matches) start();
      else stop();
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.metaKey || e.ctrlKey || e.altKey || reelRef.current?.closest("[inert]")) return;
      sceneRef.current?.step(e.key === "ArrowRight" ? 1 : -1);
    }

    sync();
    query.addEventListener("change", sync);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      query.removeEventListener("change", sync);
      window.removeEventListener("keydown", onKeyDown);
      stop();
    };
  }, [reduce, projects, onActive, onProgress, router]);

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
    <div ref={reelRef} className={styles.reel} data-live={live} aria-hidden="true" data-lenis-prevent>
      <ul ref={stripRef} className={styles.strip} onScroll={onScroll}>
        {projects.map((p, i) => (
          <li key={p.slug} className={styles.tile}>
            <Link href={`/work/${p.slug}`} scroll={false} tabIndex={-1} draggable={false}>
              <span className={styles.picture} data-active={i === active}>
                <Screen project={p} play={!live && i === active} priority={i === 0} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
