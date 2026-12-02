import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { config } from '../config.ts';
import { engine } from '../engine/index.ts';
import { symAt } from '../engine/symbols/index.js';
import { counts, n, pathOf, sections, site } from '../app/site.ts';
import { useUi } from '../app/ui-state.tsx';
import { GitHubIcon } from '../components/Marks.tsx';
import { TESTS } from './Project.tsx';

const BASE = import.meta.env.BASE_URL;

interface HeroTag { kind: string; name?: string; tag?: string; text: string; href?: string }
const HERO_TAGS: Record<string, HeroTag> = {
  'V-101': { kind: 'Equipment', name: 'Feed drum', text: 'A horizontal vessel that receives the feed and gives the pump a steady supply. The tag letter V is a common prefix for vessels; the project equipment list confirms it.', href: 'eqtype-core-hdrum' },
  'P-101': { kind: 'Equipment', name: 'Centrifugal pump', text: 'Draws liquid from the drum and pushes it on to the next unit. A real P&ID would also show the spare pump, suction strainer, discharge check valve and minimum-flow line.', href: 'equipment-centrifugal-pump' },
  'PSV-101': { kind: 'Safety device', name: 'Pressure safety valve', text: 'Opens on its own if the drum pressure reaches its set pressure. Its outlet goes to the flare header, not to an open end: where relief goes is part of the design.', href: 'vtype-psv' },
  'LT-101': { kind: 'Instrument', tag: 'LT-101', text: 'Measures the liquid level in the drum and sends the signal to the controller. Its range must cover abnormal levels, not just normal operation.' },
  'LIC-101': { kind: 'Instrument', tag: 'LIC-101', text: 'The level controller, shown as a circle in a square because it is a function in the control system. Here it sets the target for the flow controller: a cascade.' },
  'FT-101': { kind: 'Instrument', tag: 'FT-101', text: 'Measures the flow leaving the pump, here with an orifice plate in the line.' },
  'FIC-101': { kind: 'Instrument', tag: 'FIC-101', text: 'Compares the measured flow with the target from the level controller and moves the control valve.' },
  'FV-101': { kind: 'Instrument', tag: 'FV-101', text: 'The control valve that the flow controller positions. The FC note means it fails closed if air or signal is lost.' },
};

/** The small interactive P&ID in the hero, drawn with the OpenPID symbol engine (SVG markup). */
function heroSVG() {
  const sa = (k: string, x: number, y: number, w: number, h: number, r = 0) => symAt(k, x, y, w, h, r);
  const bub = (x: number, y: number, tag: string, dcs = false) => {
    const [a, b] = tag.split('-');
    return `<g class="hz" data-tag="${tag}" tabindex="0" role="button" aria-label="${a} ${b}, explain this tag">${dcs ? `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" class="dcs"/>` : ''}<circle cx="${x}" cy="${y}" r="17"/>${dcs ? `<path d="M${x - 17} ${y}h34" class="mid"/>` : ''}<text x="${x}" y="${y - 4}">${a}</text> <text x="${x}" y="${y + 12}" class="n">${b}</text></g>`;
  };
  const tagt = (x: number, y: number, tag: string, anchor = 'start') => `<g class="hz eqt" data-tag="${tag}" tabindex="0" role="button" aria-label="Explain ${tag}"><rect x="${anchor === 'middle' ? x - 30 : x - 4}" y="${y - 13}" width="60" height="19" rx="2"/><text x="${anchor === 'middle' ? x : x + 26}" y="${y + 1}">${tag}</text></g>`;
  return `<svg viewBox="0 10 600 300" class="herosvg" role="group" aria-label="A small P&amp;ID: feed drum, pump and flow control with a level cascade. Select a tag to read about it.">
  <path d="M8 120 H93.2" class="ln"/><text x="10" y="110" class="lt">FEED</text><path d="M60 114 l10 6 l-10 6" class="ar"/>
  ${sa('hdrum', 170, 130, 170, 77)}${tagt(124, 190, 'V-101', 'middle')}
  <path d="M170 93.5 V63.5" class="ln"/>${sa('r_psv', 170, 50, 30, 30)}<g class="hz sym" data-tag="PSV-101" tabindex="0" role="button" aria-label="Explain PSV-101"><rect x="150" y="30" width="40" height="40" fill="transparent" stroke="none"/></g>
  <path d="M180 54.4 H194 V47 H303.8" class="ln"/>${sa('l_offpage', 345, 47, 90, 30)}<text x="306" y="74" class="lt">TO FLARE</text>
  <text x="92" y="54" class="tg">PSV-101</text>
  <path d="M243.4 112 H263" class="sig"/>${bub(280, 112, 'LT-101')}
  <path d="M280 129 V160" class="sig"/>${bub(280, 178, 'LIC-101', true)}
  <path d="M297 178 H306 V160 H430 V179" class="sig"/>
  <path d="M204 166.6 V210 H170 V246 H203.1" class="ln"/>${sa('eq_pump', 222, 250, 52, 52)}${tagt(222, 296, 'P-101', 'middle')}
  <path d="M243.6 231 H258 V250 H580" class="ln"/><path d="M566 244 l10 6 l-10 6" class="ar"/><text x="520" y="240" class="lt">TO COLUMN</text>
  ${sa('x_orifice', 330, 250, 26, 26)}<path d="M330 213 V244.6" class="sig"/>${bub(330, 196, 'FT-101')}
  <path d="M347 196 H413" class="sig"/>${bub(430, 196, 'FIC-101', true)}
  ${sa('v_globe_diaph_fFC', 470, 245.7, 36, 36)}<path d="M447 196 H503" class="sig"/>${bub(520, 196, 'FV-101')}<path d="M520 213 V220 H470 V233.3" class="sig"/>
  </svg>`;
}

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
  ['studio', 'Drafting studio', 'Place equipment, valves and instruments that connect through real ports. Tag them, number the lines, and let the rule checks flag missing tags, open line ends and spec mismatches. Registers build themselves; export to SVG, PNG, PDF, DXF, JSON or CSV.', 'screens/studio.png'],
  ['drawing', 'Drawing explorer', 'A complete sample P&ID you can take apart: select any pump, valve, line or instrument to see its connections and role, and switch process, valve, control and safety layers on and off.', 'screens/explorer.png'],
  ['field-guide', 'Field guide', 'What design reviews catch: ten incident investigations redrawn as before-and-after P&IDs, nineteen edge cases with their sources, and checklists for common equipment.', 'screens/fieldguide.png'],
];

export function Home() {
  const c = counts(), si = config.site, au = config.author;
  const ui = useUi();
  const [sel, setSel] = useState<string | null>(null);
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
            <div className="hero-draw" ref={draw} dangerouslySetInnerHTML={{ __html: heroSVG() }}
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
