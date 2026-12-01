/* A page drawn as an engineering sheet: content plus a drawing title block. */
import type { ReactNode } from 'react';
import type { TitleBlock } from '../engine/index.ts';

export function Sheet({ tb, children, className = '' }: { tb: TitleBlock; children: ReactNode; className?: string }) {
  const fields: [string, string][] = [
    ['Drawing no.', tb.number], ['Section', tb.module || '—'], ['Rev', tb.rev || 'B'], ['Issue date', tb.date || '2026-11-30'],
    ['Status', tb.status || 'Issued for reference'], ['Scale', tb.scale || 'NOT TO SCALE'], ['Prepared by', 'OpenPID'], ['Page', tb.page || '1 of 1'],
  ];
  return (
    <article className={`sheet ${className}`.trim()}>
      <div className="sheet-in">{children}</div>
      <footer className="tblock" aria-label="Title block">
        <div className="tb-title"><small>Drawing title</small><b>{tb.title}</b><span>{tb.desc || ''}</span></div>
        {fields.map(([k, v]) => <div key={k}><small>{k}</small><b className={k === 'Prepared by' || k === 'Status' ? undefined : 'mono'}>{v}</b></div>)}
      </footer>
    </article>
  );
}
