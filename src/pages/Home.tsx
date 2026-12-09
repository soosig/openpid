import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { config } from '../config.ts';
import { engine } from '../engine/index.ts';
import { heroDrawing } from '../engine/hero.js';
import { counts, n, pathOf, sections, site } from '../app/site.ts';
import { useUi } from '../app/ui-state.tsx';
import { GitHubIcon } from '../components/Marks.tsx';
import { TESTS } from './Project.tsx';

const BASE = import.meta.env.BASE_URL;

interface HeroTag { kind: string; name?: string; tag?: string; text: string; href?: string }
const HERO_TAGS: Record<string, HeroTag> = {
  'V-101': { kind: 'Equipment', name: 'Feed drum', text: 'A horizontal vessel that receives the feed through its top nozzle and gives the pump a steady supply. The tag letter V is a common prefix for vessels; the project equipment list confirms it.', href: 'eqtype-core-hdrum' },
  'P-101': { kind: 'Equipment', name: 'Centrifugal pump', text: 'Draws liquid from the drum and pushes it on to the next unit. A real P&ID would also show the spare pump, suction strainer, discharge check valve and minimum-flow line.', href: 'equipment-centrifugal-pump' },
  'PSV-101': { kind: 'Safety device', name: 'Pressure safety valve', text: 'Opens on its own if the drum pressure reaches its set pressure. Its outlet goes to the flare header, not to an open end: where relief goes is part of the design.', href: 'vtype-psv' },
  'LT-101': { kind: 'Instrument', tag: 'LT-101', text: 'Measures the liquid level in the drum. It sits on a top nozzle, as a radar or guided-wave radar transmitter would, so one solid line, its process connection, joins it to the drum; a differential-pressure transmitter would need two, one above and one below the liquid. The dashed line with an arrow is its wired 4–20 mA signal to the controller. Its range must cover abnormal levels, not just normal operation.' },
  'LIC-101': { kind: 'Instrument', tag: 'LIC-101', text: 'The level controller, a circle in a square because it is a function in the control system. Its output sets the flow controller\'s setpoint (SP): a cascade. Both controllers run in the same system, so a software link (the line with small circles) joins them, not a wire.' },
  'FT-101': { kind: 'Instrument', tag: 'FT-101', text: 'Measures the flow leaving the pump from the pressure drop across the orifice plate (FE), to which it is joined by a solid process connection. Its signal to FIC-101 is wired: a dashed line with an arrow.' },
  'FE-101': { kind: 'Instrument', tag: 'FE-101', text: 'The orifice plate, clamped between two flanges in the pump discharge. It is the primary element of the flow loop: the transmitter above it measures the pressure drop across the plate through its impulse lines, drawn here as one solid process connection.' },
  'FIC-101': { kind: 'Instrument', tag: 'FIC-101', text: 'Compares the measured flow with the setpoint it receives from the level controller and sends its output down a wired signal to the control valve.' },
  'FV-101': { kind: 'Instrument', tag: 'FV-101', text: 'The control valve the flow controller positions. Its tag balloon is tied to the valve with a solid line, and the signal from FIC-101 arrives as a dashed line with an arrow. The FC note means it fails closed if air or signal is lost.' },
};

function HeroPanel({ tag }: { tag: string | null }) {
  const t = tag ? HERO_TAGS[tag] : null;
  if (!t || !tag) return <><p className="hp-k">Interactive</p><p className="hp-h">Select any tag on the drawing</p><p>Every tag is read the way an engineer reads it: what the letters mean, what the item does and what to check.</p></>;
  if (t.kind === 'Instrument' && t.tag) {
    const d = engine.decoder.decode(t.tag);
    return <>
      <p className="hp-k">Instrument · ISA-5.1 reading</p>
      <p className="hp-h"><span className="mono">{t.tag}</span> {d.name || ''}</p>
      <p className="hp-letters">{(d.parts || []).map(p => <span key={p.l + p.role}><b className="mono">{p.l}</b>{p.m}</span>)}</p>
      <p>{t.text}</p>
      <Link to="/decoder" data-dectag={t.tag} onClick={() => { site.decodeTag = t.tag!; }}>Open it in the tag decoder</Link>
    </>;
  }
  return <><p className="hp-k">{t.kind}</p><p className="hp-h"><span className="mono">{tag}</span> {t.name}</p><p>{t.text}</p><Link to={pathOf(t.href!)}>Read the full entry</Link></>;
}

const TOOLSHOT: [string, string, string, string][] = [
  ['studio', 'Drafting studio', 'Place equipment, valves and instruments that connect through real ports. Tag them, number the lines, and let the rule checks flag missing tags, open line ends, wrong line types and spec mismatches. Registers build themselves; export to SVG, PNG, PDF, DXF, JSON or CSV.', 'screens/studio.png'],
  ['drawing', 'Drawing explorer', 'A complete sample P&ID you can take apart: select any pump, valve, line or instrument to see its connections and role, and switch process, valve, control and safety layers on and off.', 'screens/explorer.png'],
  ['field-guide', 'Field guide', 'What design reviews catch: ten incident investigations redrawn as before-and-after P&IDs, nineteen edge cases with their sources, and checklists for common equipment.', 'screens/fieldguide.png'],
];

export function Home() {
  const c = counts(), si = config.site, au = config.author;
  const ui = useUi();
  const [sel, setSel] = useState<string | null>(null);
  const hero = useMemo(() => ({ __html: heroDrawing().svg }), []);
  const draw = useRef<HTMLDivElement>(null);
  useEffect(() => { draw.current?.querySelectorAll<SVGGElement>('.hz').forEach(g => g.classList.toggle('on', g.dataset.tag === sel)); }, [sel]);
  const pick = (target: EventTarget) => { const g = (target as Element).closest<SVGGElement>('.hz'); if (g?.dataset.tag) setSel(g.dataset.tag); };

  const REG: [string, string, string, string][] = [
    ['LIB-EQC', 'Equipment library', `${n(c.eq)} equipment types in 25 families, each with its symbol, tag prefix and how it appears on a P&ID`, 'equipment'],
    ['LIB-VVC', 'Valve library', `${c.v} valve designs described in 17 fields, a four-way comparison and actuator fail positions`, 'valves'],
    ['LIB-SYM', 'Symbol legend', 'Every symbol in the project, grouped like the panels of a legend sheet', 'legend'],
    ['LIB-PIP', 'Piping and ASME reference', `${c.codes} codes and standards, pipe sizes and schedules, pressure classes, materials, fittings, flanges, blinds and insulation`, 'piping'],
    ['LIB-FG', 'Field guide', `10 incident investigations, ${c.fg} edge cases, terminology traps and equipment checklists`, 'field-guide'],
    ['LIB-ABR', 'Abbreviations', `${c.ab} abbreviations grouped by topic, with ambiguous ones flagged`, 'abbreviations'],
    ['LIB-GLO', 'Glossary', `${c.gl} engineering terms in plain language`, 'glossary'],
  ];
  const tools = sections().find(s => s.id === 'tools')!.items.filter(i => !['studio', 'drawing'].includes(i[0]));
  return (
    <div className="page">
      <div className="home">
        <section className="hero">
          <div className="hero-copy">
            <p className="hero-name">{si.name}</p>
            <h1>{si.tagline}.</h1>
            <p className="lead">Draft P&amp;IDs with tag and line-number checks, decode any instrument tag or line number, and look up {n(c.eq)} equipment types, {c.v} valve designs and {c.codes} piping standards, with the design-review lessons behind them. Free, open source, and it runs in any browser.</p>
            <div className="btnrow">
              <Link className="btn" to="/studio">Open the drafting studio</Link>
              <button type="button" className="btn ghost" data-search onClick={() => ui.setSearchOpen(true)}>Search the reference</button>
              {si.repo && <a className="btn ghost ghlink" href={si.repo} target="_blank" rel="noopener"><GitHubIcon /> View the source</a>}
            </div>
          </div>
          <figure className="hero-fig">
            <div className="hero-draw" ref={draw} dangerouslySetInnerHTML={hero}
              onClick={e => pick(e.target)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { if ((e.target as Element).closest('.hz')) { e.preventDefault(); pick(e.target); } } }} />
            <figcaption className="hero-panel" aria-live="polite"><HeroPanel tag={sel} /></figcaption>
          </figure>
        </section>

        <section className="hsec">
          <div className="hsec-h"><h2>Tools</h2><p>Working tools for drawings, not just pages to read.</p></div>
          <div className="showcase">
            {TOOLSHOT.map((t, i) => (
              <article key={t[0]} className={`show ${i % 2 ? 'rev' : ''}`}>
                <Link className="shot" to={pathOf(t[0])} tabIndex={-1} aria-hidden="true"><img src={BASE + t[3]} alt="" loading="lazy" /></Link>
                <div><h3><Link to={pathOf(t[0])}>{t[1]}</Link></h3><p>{t[2]}</p><Link className="more" to={pathOf(t[0])}>Open the {t[1].toLowerCase()}</Link></div>
              </article>
            ))}
          </div>
          <ul className="tools">{tools.map(i => <li key={i[0]}><Link to={pathOf(i[0])}><b>{i[1]}</b><span>{i[2]}</span></Link></li>)}</ul>
        </section>

        <section className="hsec">
          <div className="hsec-h"><h2>Reference libraries</h2><p>Listed the way a project lists its documents: a register you can open in any order.</p></div>
          <div className="scroll"><table className="docreg"><thead><tr><th scope="col">Document</th><th scope="col">Title</th><th scope="col">Contents</th></tr></thead>
            <tbody>{REG.map(r => <tr key={r[0]}><td className="mono">{r[0]}</td><td><Link to={pathOf(r[3])}><b>{r[1]}</b></Link></td><td>{r[2]}</td></tr>)}</tbody></table></div>
        </section>

        <section className="hsec split">
          <div><h2>New to P&amp;IDs?</h2><p>A structured learning path is built in: {c.mods} modules from your first look at a drawing to explaining a complete P&amp;ID, with a guided walkthrough, drills and self-checks.</p><Link className="btn ghost" to="/modules">Open the learning path</Link></div>
          <div><h2>About the project</h2><p>{au.name && <>Designed and built by {au.name}{au.role && `, ${au.role.toLowerCase()}`}. </>}Built with React, TypeScript and Vite: {n(452)} converted draw.io stencils, a parametric symbol generator, a DXF writer and {TESTS} automated checks.</p><Link className="btn ghost" to="/project">Read how it was built</Link></div>
        </section>
      </div>
    </div>
  );
}
