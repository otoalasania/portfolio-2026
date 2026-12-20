import { useSyncExternalStore } from "react";

let paused = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleFilms() {
  paused = !paused;
  listeners.forEach((l) => l());
}

export function useFilmsPaused() {
  return useSyncExternalStore(subscribe, () => paused, () => false);
}

export function filmSrc(slug: string) {
  const small = window.matchMedia("(max-width: 1023px)").matches;
  return `/media/${slug}/${small ? "film-small" : "film"}.mp4`;
}
