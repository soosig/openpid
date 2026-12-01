/* The engineering assistant in a side drawer. The chat itself is the assistant engine (src/engine/assistant.js). */
import { useEffect, useRef } from 'react';
import { engine } from '../engine/index.ts';
import { useUi } from '../app/ui-state.tsx';

export function AssistantDrawer() {
  const ui = useUi();
  const ref = useRef<HTMLElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    if (ref.current && !mounted.current) { mounted.current = true; engine.mentor.mount(ref.current, false); }
  }, []);
  useEffect(() => {
    document.body.classList.toggle('draweropen', ui.drawerOpen);
    if (ui.drawerOpen) setTimeout(() => ref.current?.querySelector('textarea')?.focus({ preventScroll: true }), 60);
  }, [ui.drawerOpen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ui.drawerOpen && (document.getElementById('modal') as HTMLElement | null)?.hidden !== false) {
        ui.setDrawerOpen(false); document.getElementById('mentorbtn')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [ui]);

  return <aside id="drawer" ref={ref} className={`drawer ${ui.drawerOpen ? 'open' : ''}`} aria-label="Engineering assistant" aria-hidden={!ui.drawerOpen} />;
}
