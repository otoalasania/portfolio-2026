"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { motion, useInView, type Variants } from "motion/react";
import { Frame } from "../Frame/Frame";
import { ScrambleText } from "../ui";
import SpotifyLogo from "@assets/svgs/logos/spotify.svg";
import { personal } from "../../data";
import { useLocale } from "../../i18n/LocaleContext";
import { markNeurosisEnded, setNeurosisBeat, setNeurosisPhase, useNeurosisPhase, type NeurosisPhase } from "../../lib/neurosis";
import ui from "../ui.module.css";
import styles from "./Personal.module.css";

const { track, belt } = personal;
const clipLength = track.end - track.start;
const moments = [
  { id: "build", at: 0 },
  { id: "drop", at: track.moments.drop },
  { id: "peak", at: track.moments.peak },
  { id: "outro", at: track.moments.outro },
] as const;

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const beltUnroll: Variants = {
  hidden: { clipPath: "inset(-4px 100% -8px 0)" },
  visible: { clipPath: "inset(-4px -4px -8px 0)", transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const beltPop: Variants = {
  rest: { scale: 1, rotate: 0 },
  hover: { scale: 1.15, rotate: -8, transition: { type: "spring", stiffness: 400, damping: 12 } },
};

const stripeContainer: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.45, staggerChildren: 0.16 } },
};

const stripeVariants: Variants = {
  hidden: { scaleY: 0 },
  visible: { scaleY: 1, transition: { type: "spring", stiffness: 500, damping: 22 } },
};

function BeltTag() {
  const { t } = useLocale();
  const ref = useRef<HTMLButtonElement>(null);
  const inView = useInView(ref, { once: true, amount: 1 });
  const [run, setRun] = useState(0);

  return (
    <motion.button
      ref={ref}
      type="button"
      className={styles.beltTag}
      onClick={() => setRun((r) => r + 1)}
      aria-label={`${t.personal.blurbTag}, ${t.personal.beltAlt}`}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
    >
      {t.personal.blurbTag}
      <motion.span className={styles.beltPop} variants={beltPop}>
        <motion.span
          key={run}
          className={styles.belt}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={beltUnroll}
        >
          <motion.span
            className={styles.rankBar}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            variants={stripeContainer}
          >
            {Array.from({ length: belt.stripes }, (_, i) => (
              <motion.span key={i} className={styles.stripe} variants={stripeVariants} />
            ))}
          </motion.span>
        </motion.span>
      </motion.span>
    </motion.button>
  );
}

function phaseAt(t: number): NeurosisPhase {
  const { drop, peak, outro } = track.moments;
  if (t < drop) return "build";
  if (t < peak) return "drop";
  if (t < outro) return "peak";
  return "outro";
}

type Band = { prev: number; max: number };

function freshLevels() {
  return { low: { prev: 0, max: 0.01 }, high: { prev: 0, max: 0.01 }, beat: 0 };
}

function bandLevel(bins: Uint8Array, from: number, to: number) {
  let sum = 0;
  for (const v of bins.subarray(from, to)) sum += v;
  return sum / ((to - from) * 255);
}

function onset(band: Band, value: number) {
  const flux = Math.max(0, value - band.prev);
  band.prev = value;
  band.max = Math.max(flux, band.max * 0.985, 0.02);
  return Math.max(0, (flux / band.max - 0.3) / 0.7);
}

type AudioGraph = { ctx: AudioContext; analyser: AnalyserNode; bins: Uint8Array<ArrayBuffer> };

function useNeurosis(audioRef: RefObject<HTMLAudioElement | null>) {
  const graph = useRef<AudioGraph | null>(null);
  const frame = useRef(0);
  const ending = useRef(false);
  const glitchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const levels = useRef(freshLevels());

  const connect = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!graph.current) {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.3;
      ctx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(ctx.destination);
      graph.current = { ctx, analyser, bins: new Uint8Array(analyser.frequencyBinCount) };
    }
    graph.current.ctx.resume().catch(() => {});
  };

  const tick = () => {
    const audio = audioRef.current;
    const g = graph.current;
    if (!audio || !g) return;
    g.analyser.getByteFrequencyData(g.bins);
    const l = levels.current;
    const low = bandLevel(g.bins, 2, 5);
    const high = bandLevel(g.bins, 46, 140);
    const kick = onset(l.low, low);
    const snap = onset(l.high, high);
    l.beat = Math.max(kick, snap * 0.7, l.beat * 0.85);
    setNeurosisBeat(l.beat);
    setNeurosisPhase(phaseAt(audio.currentTime - track.start));
    frame.current = requestAnimationFrame(tick);
  };

  const halt = () => {
    cancelAnimationFrame(frame.current);
    levels.current = freshLevels();
    setNeurosisBeat(0);
  };

  const start = () => {
    clearTimeout(glitchTimer.current);
    ending.current = false;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  };

  const stop = () => {
    halt();
    if (!ending.current) setNeurosisPhase("off");
  };

  const finish = () => {
    if (ending.current) return;
    ending.current = true;
    halt();
    setNeurosisPhase("glitch");
    markNeurosisEnded();
    glitchTimer.current = setTimeout(() => {
      ending.current = false;
      setNeurosisPhase("off");
    }, 700);
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(glitchTimer.current);
      setNeurosisBeat(0);
      setNeurosisPhase("off");
    },
    [],
  );

  return { connect, start, stop, finish };
}

function Player() {
  const { t } = useLocale();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const neurosis = useNeurosis(audioRef);
  const phase = useNeurosisPhase();

  const playFrom = (time: number | null) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (time !== null) audio.currentTime = track.start + time;
    else if (audio.currentTime < track.start || audio.currentTime >= track.end) audio.currentTime = track.start;
    neurosis.connect();
    audio.play().catch(() => setPlaying(false));
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) playFrom(null);
    else audio.pause();
  };

  const end = () => {
    const audio = audioRef.current;
    neurosis.finish();
    if (!audio) return;
    audio.pause();
    audio.currentTime = track.start;
    setElapsed(0);
  };

  const onTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.currentTime >= track.end) {
      end();
      return;
    }
    setElapsed(audio.currentTime - track.start);
  };

  return (
    <section className={styles.player} aria-labelledby="track-title">
      <audio
        ref={audioRef}
        src={track.audio}
        preload="none"
        onPlay={() => {
          setPlaying(true);
          neurosis.start();
        }}
        onPause={() => {
          setPlaying(false);
          neurosis.stop();
        }}
        onEnded={end}
        onTimeUpdate={onTimeUpdate}
      />

      <div className={styles.cover}>
        <Image src={track.cover} alt="" width={300} height={300} priority className={styles.coverImage} />
      </div>

      <div className={styles.panel}>
        <div>
          <h2 id="track-title" className={styles.trackTitle} aria-label={track.title}>
            <ScrambleText text={track.title} />
          </h2>
          <p className={styles.soft}>{track.artist}</p>
          <p className={styles.hint}>{t.personal.musicHint}</p>
        </div>

        <ul aria-label={t.personal.momentsLabel}>
          {moments.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                className={`${ui.row} ${styles.moment}`}
                data-active={playing && phase === m.id}
                onClick={() => playFrom(m.at)}
              >
                <span>{t.personal.moments[m.id]}</span>
                <span className={styles.time}>{formatTime(m.at)}</span>
              </button>
            </li>
          ))}
        </ul>

        <div>
          <span className={styles.progress} aria-hidden="true">
            <span className={styles.progressFill} style={{ transform: `scaleX(${elapsed / clipLength})` }} />
          </span>
          <div className={styles.controls}>
            <button type="button" className={styles.play} onClick={toggle}>
              {playing ? t.personal.pause : t.personal.play}
            </button>
            <span className={styles.time}>
              {formatTime(elapsed)} / {formatTime(clipLength)}
            </span>
            <a className={styles.spotify} href={track.spotifyUrl} target="_blank" rel="noopener noreferrer">
              {t.personal.listenOn}
              <SpotifyLogo width={16} height={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Personal() {
  const { t } = useLocale();

  return (
    <Frame
      side={
        <section className={ui.block}>
          <h1 className={ui.label}>{t.personal.title}</h1>
          <p className={ui.prose}>
            {t.personal.blurbBefore} <BeltTag />
            {t.personal.blurbAfter}
          </p>
        </section>
      }
    >
      <Player />
    </Frame>
  );
}
