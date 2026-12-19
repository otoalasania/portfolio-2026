import { useSyncExternalStore } from "react";

let docked = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setDropDocked(next: boolean) {
  if (next === docked) return;
  docked = next;
  listeners.forEach((l) => l());
}

export function useDropDocked() {
  return useSyncExternalStore(subscribe, () => docked, () => false);
}

export const DROP_TARGET = "data-drop-target";

export function heroProgress(track: HTMLElement) {
  const distance = track.offsetHeight - (track.firstElementChild as HTMLElement).offsetHeight;
  if (distance <= 0) return 0;
  const { top, height } = track.getBoundingClientRect();
  const scale = height / track.offsetHeight;
  return Math.min(Math.max(-top / (distance * scale), 0), 1);
}
