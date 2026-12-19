"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei/core/MeshTransmissionMaterial";
import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  type Group,
  type WebGLRenderer,
} from "three";
import { DROP_TARGET, heroProgress } from "../../lib/glassDrop";
import { cssRect, pageZoom } from "../../lib/pageZoom";
import { paintText, readPaint, type TextPaint } from "./paintText";
import type { DropVariant } from "./GlassDrop";

const COLOR_FADE_MS = 1500;
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

type SceneProps = {
  variant: DropVariant;
  stageRef: RefObject<HTMLDivElement | null>;
  textRef: RefObject<HTMLElement | null>;
  trackRef?: RefObject<HTMLElement | null>;
  active: boolean;
  still: boolean;
  onLost: () => void;
};

function dropRadius(d: Vector3) {
  return (
    1 +
    0.05 * Math.sin(d.x * 2.1 + d.y * 1.3) +
    0.045 * Math.sin(d.y * 2.6 - d.z * 1.7 + 1.1) +
    0.035 * Math.cos(d.z * 2.3 + d.x * 1.9 + 0.4)
  );
}

function createDropGeometry(detail: number) {
  const geometry = new SphereGeometry(1, detail, Math.round(detail * 0.66));
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const d = new Vector3();
  const probe = new Vector3();
  const gradient = new Vector3();
  const step = 0.001;
  for (let i = 0; i < position.count; i++) {
    d.fromBufferAttribute(position, i).normalize();
    const r = dropRadius(d);
    gradient
      .set(
        dropRadius(probe.copy(d).setX(d.x + step)) - r,
        dropRadius(probe.copy(d).setY(d.y + step)) - r,
        dropRadius(probe.copy(d).setZ(d.z + step)) - r
      )
      .divideScalar(step);
    gradient.addScaledVector(d, -gradient.dot(d));
    probe.copy(d).multiplyScalar(r).sub(gradient).normalize();
    position.setXYZ(i, d.x * r, d.y * r, d.z * r);
    normal.setXYZ(i, probe.x, probe.y, probe.z);
  }
  return geometry;
}

function createStudio(gl: WebGLRenderer) {
  const studio = new Scene();
  const box = new BoxGeometry();
  const panel = (color: Color, position: [number, number, number], scale: [number, number, number]) => {
    const mesh = new Mesh(box, new MeshBasicMaterial({ color }));
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  const room = new Mesh(box, new MeshBasicMaterial({ color: new Color(0.1, 0.11, 0.13), side: BackSide }));
  room.scale.setScalar(20);
  studio.add(room);
  panel(new Color(9, 9, 9), [-4, 6, 5], [5, 2.4, 0.1]);
  panel(new Color(3.4, 3.8, 4.4), [7, -1, 3], [1, 6, 0.1]);
  panel(new Color(1.6, 1.5, 1.5), [0, -7, 2], [7, 1.2, 0.1]);

  const pmrem = new PMREMGenerator(gl);
  const target = pmrem.fromScene(studio, 0.02);
  pmrem.dispose();
  studio.traverse((child) => {
    if (child instanceof Mesh && child.material instanceof MeshBasicMaterial) child.material.dispose();
  });
  box.dispose();
  return target;
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function uploadText(texture: CanvasTexture, resized: boolean, paint: () => void) {
  if (resized) texture.dispose();
  paint();
  texture.needsUpdate = true;
}

function useTextTexture({ stageRef, textRef }: Pick<SceneProps, "stageRef" | "textRef">, scale: number) {
  const invalidate = useThree((state) => state.invalidate);
  const size = useThree((state) => state.size);
  const [texture] = useState(() => {
    const next = new CanvasTexture(document.createElement("canvas"));
    next.colorSpace = SRGBColorSpace;
    next.generateMipmaps = false;
    return next;
  });
  const painted = useRef<TextPaint | null>(null);
  const fadingUntil = useRef(0);

  const refresh = useRef((force: boolean) => {
    const stage = stageRef.current;
    const text = textRef.current;
    if (!stage || !text) return;
    const paint = readPaint(text);
    const last = painted.current;
    if (!force && last?.background === paint.background && last.color === paint.color) return;
    painted.current = paint;
    uploadText(texture, force, () => paintText(texture.image, stage, text, scale, paint));
  });

  useEffect(() => {
    let cancelled = false;
    const repaint = () => {
      if (cancelled) return;
      refresh.current(true);
      invalidate();
    };
    repaint();
    document.fonts.ready.then(repaint);
    document.fonts.addEventListener("loadingdone", repaint);
    return () => {
      cancelled = true;
      document.fonts.removeEventListener("loadingdone", repaint);
    };
  }, [size, invalidate]);

  useEffect(() => {
    let timer = 0;
    const onColors = () => {
      fadingUntil.current = performance.now() + COLOR_FADE_MS;
      invalidate();
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        refresh.current(false);
        invalidate();
      }, COLOR_FADE_MS);
    };
    const observer = new MutationObserver(onColors);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-neurosis"] });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", onColors);
    return () => {
      observer.disconnect();
      scheme.removeEventListener("change", onColors);
      window.clearTimeout(timer);
    };
  }, [invalidate]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(() => {
    const changing = performance.now() < fadingUntil.current || "neurosis" in document.documentElement.dataset;
    if (changing) refresh.current(false);
  });

  return texture;
}

function usePointer(enabled: boolean) {
  const pointer = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!enabled || !window.matchMedia(FINE_POINTER).matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.current = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      pointer.current = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);
  return pointer;
}

function Drop({ variant, stageRef, textRef, trackRef, still, light }: SceneProps & { light: boolean }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const texture = useTextTexture({ stageRef, textRef }, light ? 1.5 : 2);
  const studio = useMemo(() => createStudio(gl), [gl]);
  const geometry = useMemo(() => createDropGeometry(light ? 56 : 96), [light]);
  const pointer = usePointer(!still);
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const ready = useRef(false);
  const motion = useRef({ x: 0, y: 0, vx: 0, vy: 0, grow: still ? 1 : 0, time: 0, placed: false });

  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera).then(() => {
      if (cancelled) return;
      ready.current = true;
      invalidate();
    });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, invalidate]);

  useEffect(
    () => () => {
      studio.dispose();
      geometry.dispose();
    },
    [studio, geometry]
  );

  useFrame((state, delta) => {
    const group = groupRef.current;
    const mesh = meshRef.current;
    const stage = stageRef.current;
    const text = textRef.current;
    if (!group || !mesh || !stage || !text) return;
    const progress = !still && trackRef?.current ? heroProgress(trackRef.current) : 0;
    group.visible = ready.current && progress < 1;
    if (!group.visible) return;

    const m = motion.current;
    const dt = Math.min(delta, 0.05);
    if (!still) m.time += dt;
    const origin = cssRect(stage);
    const name = cssRect(text);
    const left = name.left - origin.left;
    const top = name.top - origin.top;
    const radius =
      variant === "hero"
        ? Math.min(Math.max(state.size.width * 0.115, 64), 190)
        : Math.min(Math.max(state.size.width * 0.055, 30), 72);

    const stacked = name.height > name.width * 0.3;
    let targetX = left + name.width * ((stacked ? 0.5 : 0.64) + 0.22 * Math.sin(m.time * 0.23));
    let targetY = top + name.height * ((stacked ? 0.62 : 0.5) + 0.2 * Math.sin(m.time * 0.31 + 1));
    if (pointer.current) {
      const zoom = pageZoom();
      targetX = pointer.current.x / zoom - origin.left;
      targetY = pointer.current.y / zoom - origin.top;
    }
    targetX = Math.min(Math.max(targetX, left), left + name.width);
    targetY = Math.min(Math.max(targetY, top), top + name.height);
    if (!m.placed) {
      m.x = targetX;
      m.y = targetY;
      m.placed = true;
    }

    const follow = 1 - Math.exp(-dt * 2.6);
    const previousX = m.x;
    const previousY = m.y;
    if (!still) {
      m.x += (targetX - m.x) * follow;
      m.y += (targetY - m.y) * follow;
      const settle = 1 - Math.exp(-dt * 5);
      m.vx += ((m.x - previousX) / Math.max(dt, 0.001) - m.vx) * settle;
      m.vy += ((m.y - previousY) / Math.max(dt, 0.001) - m.vy) * settle;
      m.grow += (1 - m.grow) * (1 - Math.exp(-dt * 2.2));
    }

    let x = m.x;
    let y = m.y + Math.sin(m.time * 0.8) * radius * 0.05;
    let size = radius * m.grow;
    if (progress > 0) {
      const slot = document.querySelector(`[${DROP_TARGET}]`);
      if (slot) {
        const box = cssRect(slot);
        const t = smooth(progress);
        x = mix(x, box.left - origin.left + box.width / 2, t);
        y = mix(y, box.top - origin.top + box.height / 2, t * t);
        size = mix(size, box.width * 0.42, 1 - (1 - t) * (1 - t));
      }
    }

    const speed = Math.hypot(m.vx, m.vy);
    const stretch = Math.min(speed / 2600, 0.16) * (1 - progress);
    group.position.set(x - state.size.width / 2, state.size.height / 2 - y, 0);
    group.rotation.z = -Math.atan2(m.vy, m.vx);
    group.scale.set(size * (1 + stretch), size * (1 - stretch * 0.6), size * 0.8);
    mesh.rotation.set(m.time * 0.13, m.time * 0.17, -group.rotation.z + 0.2);
  });

  return (
    <>
      <primitive object={studio.texture} attach="environment" />
      <group ref={groupRef} visible={false}>
        <mesh ref={meshRef} geometry={geometry}>
          <MeshTransmissionMaterial
            buffer={texture}
            resolution={16}
            samples={light ? 3 : 6}
            transmission={1}
            thickness={1.1}
            ior={1.28}
            roughness={0}
            chromaticAberration={0.035}
            anisotropicBlur={0.015}
            attenuationDistance={1400}
            attenuationColor="#b9cbe6"
            envMapIntensity={1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </>
  );
}

export default function GlassScene(props: SceneProps) {
  const { active, still, onLost } = props;
  const [light] = useState(() => !window.matchMedia(FINE_POINTER).matches || window.innerWidth < 1024);
  const [dpr] = useState(() => Math.min(window.devicePixelRatio, light ? 1.5 : 2) * pageZoom());
  const lost = useRef(onLost);

  useEffect(() => {
    lost.current = onLost;
  }, [onLost]);

  return (
    <Canvas
      flat
      orthographic
      dpr={dpr}
      frameloop={still ? "demand" : active ? "always" : "never"}
      resize={{ offsetSize: true, scroll: false }}
      camera={{ position: [0, 0, 4000], near: 1, far: 8000, zoom: 1 }}
      gl={{ alpha: true, antialias: true, powerPreference: light ? "default" : "high-performance", stencil: false }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.addEventListener("webglcontextlost", () => {
          if (canvas.isConnected) lost.current();
        });
      }}
    >
      <Drop {...props} light={light} />
    </Canvas>
  );
}
