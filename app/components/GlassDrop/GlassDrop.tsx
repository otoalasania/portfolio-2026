"use client";

import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import dynamic from "next/dynamic";
import { useInView, useReducedMotion } from "motion/react";
import styles from "./GlassDrop.module.css";

const GlassScene = dynamic(() => import("./GlassScene"), { ssr: false });

export type DropVariant = "hero" | "footer";

type Mode = "waiting" | "scene" | "static";

function supportsGlass() {
  const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

function whenIdle(run: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(run, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 300);
  return () => window.clearTimeout(id);
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function GlassDrop({
  variant,
  textRef,
  trackRef,
}: {
  variant: DropVariant;
  textRef: RefObject<HTMLElement | null>;
  trackRef?: RefObject<HTMLElement | null>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const near = useInView(stageRef, { once: true, margin: "200px 0px" });
  const visible = useInView(stageRef);
  const reduce = useReducedMotion() ?? false;
  const [mode, setMode] = useState<Mode>("waiting");

  useEffect(() => {
    if (!near) return;
    let cancelIdle = () => {};
    const start = () => {
      cancelIdle = whenIdle(() => setMode(supportsGlass() ? "scene" : "static"));
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      cancelIdle();
    };
  }, [near]);

  return (
    <div ref={stageRef} className={styles.stage} data-variant={variant} data-mode={mode} aria-hidden="true">
      {mode === "static" && <span className={styles.glass} />}
      {mode === "scene" && (
        <SceneBoundary onError={() => setMode("static")}>
          <GlassScene
            variant={variant}
            stageRef={stageRef}
            textRef={textRef}
            trackRef={trackRef}
            active={visible}
            still={reduce}
            onLost={() => setMode("static")}
          />
        </SceneBoundary>
      )}
    </div>
  );
}
