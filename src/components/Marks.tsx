/* Small drawn marks, one per site section, plus the OpenPID brand mark and the GitHub icon. */
import { Link } from 'react-router';
import { config } from '../config.ts';

export function SectionMark({ id }: { id: string }) {
  switch (id) {
    case 'learn': return <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" /><path d="M5 16h22" /></svg>;
    case 'libraries': return <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="7" width="22" height="18" /><path d="M5 13h22M14 13v12" /></svg>;
    case 'tools': return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 22h8l4-8 4 8h8" /><path d="M12 16l8 8M20 16l-8 8" className="thin" /></svg>;
    case 'reference': return <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 10c3-4 7 0 10-3s7 1 10 3c3 3-1 6 1 9s-2 6-6 5-6 3-10 0-7-1-6-5 2-6 1-9z" /></svg>;
    default: return null;
  }
}

export function BrandMark() {
  return (
    <Link className="brandmark" to="/">
      <svg width="34" height="34" viewBox="0 0 38 38" aria-hidden="true">
        <circle cx="19" cy="19" r="16.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M2.5 19h33" stroke="currentColor" strokeWidth="1.7" />
        <text x="19" y="15" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="currentColor" fontFamily="IBM Plex Sans Condensed,sans-serif">PID</text>
        <text x="19" y="30" fontSize="7.5" textAnchor="middle" fill="currentColor" fontFamily="IBM Plex Mono,monospace">001</text>
      </svg>
      <span>{config.site.name}</span>
    </Link>
  );
}

export function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export function SearchIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>;
}
