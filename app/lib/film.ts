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
