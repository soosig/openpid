/* Re-render when saved progress changes (lessons, quizzes, drills): the engines emit 'progress' on every update. */
import { useSyncExternalStore } from 'react';
import { engine } from '../engine/index.ts';

let version = 0;
const listeners = new Set<() => void>();
engine.on('progress', () => { version++; listeners.forEach(l => l()); });

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Returns a number that changes whenever progress is saved; use it to recompute derived values. */
export function useProgressVersion() {
  return useSyncExternalStore(subscribe, () => version, () => version);
}

/** The learning-path summary, recomputed when progress changes. */
export function useProgressSummary() {
  useProgressVersion();
  return engine.progress.summary();
}
