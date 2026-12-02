/* Symbol identifier: a visitor adds a picture of a P&ID symbol, selects it, and gets the closest symbols in OpenPID's
   library plus, for an instrument bubble, its tag read and decoded. Everything runs in the browser. */
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router';
import { Sheet } from '../components/Sheet.tsx';
import { engine } from '../engine/index.ts';
import { pathOf } from '../app/site.ts';
import { cautionFor } from '../app/cautions.ts';
import { components, type Bitmap } from '../identify/image.ts';
import { prepare, rank, strength, type Prepared } from '../identify/match.ts';
import { loadTemplates, type Template } from '../identify/templates.ts';
import { readTag } from '../identify/ocr.ts';
import { openPicture } from '../identify/load.ts';
import { EXAMPLES } from '../identify/examples.ts';
import '../identify/index.ts';

interface Sel { x: number; y: number; w: number; h: number }
interface Match { t: Template; d: number }
type Tag = { state: 'reading' } | { state: 'read'; tag: string; name: string; status: string } | { state: 'unread'; raw: string } | null;

const MAX_WORK = 1200; // longest side the matcher works on; bigger selections are scaled down first

/** '#vtype-gate' or '#piping' with an anchor → the in-app address. */
const refTo = (t: Template) => {
  const r = (t.href ?? '').replace(/^#/, '');
  return r ? { pathname: pathOf(r), hash: t.anchor ? '#' + t.anchor : '' } : null;
};

function inkCanvas(b: Bitmap, max = 220) {
  const s = Math.min(4, max / Math.max(b.w, b.h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b.w * s)); c.height = Math.max(1, Math.round(b.h * s));
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#16191e';
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) g.fillRect(x * s, y * s, Math.max(1, s), Math.max(1, s));
  return c.toDataURL();
}

/** Typical height of the marks in a bitmap (one line of text). */
function lineHeight(b: Bitmap) {
  const hs = components(b).stats.slice(1).map(s => s.box.y1 - s.box.y0 + 1).filter(h => h >= 3).sort((a, c) => a - c);
  return hs.length ? hs[hs.length >> 1] : b.h / 2;
}

export default function Identify() {
  const [templates, setTemplates] = useState<Template[] | null>(null);
  const [progress, setProgress] = useState('');
  const [picture, setPicture] = useState<HTMLCanvasElement | null>(null);
  const [error, setError] = useState('');
  const [sel, setSel] = useState<Sel | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ matches: Match[]; seen: string; prepared: Prepared } | 'empty' | null>(null);
  const [tag, setTag] = useState<Tag>(null);
  const [finished, setFinished] = useState(0); // number of the last finished run, so a new answer is told from an old one
  const shown = useRef<HTMLCanvasElement>(null), file = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null), run = useRef(0);

  useEffect(() => {
    let live = true;
    loadTemplates((done, total) => { if (live && total > 0) setProgress(`Preparing the symbol library: ${done} of ${total}`); })
      .then(t => { if (live) { setTemplates(t); setProgress(''); } })
      .catch(() => { if (live) setProgress('The symbol library could not be prepared. Reload the page to try again.'); });
    return () => { live = false; };
  }, []);

  /* draw the picture */
  useEffect(() => {
    const c = shown.current; if (!c || !picture) return;
    c.width = picture.width; c.height = picture.height; c.getContext('2d')!.drawImage(picture, 0, 0);
  }, [picture]);

  const identify = useCallback(async (area: Sel, pic: HTMLCanvasElement) => {
    if (area.w < 4 || area.h < 4) return;
    const id = ++run.current;
    setBusy(true); setTag(null); setResult(null); // never show matches for an earlier selection beside a new one
    try {
      const T = templates ?? await loadTemplates();
      const s = Math.min(1, MAX_WORK / Math.max(area.w, area.h)), w = Math.max(1, Math.round(area.w * s)), h = Math.max(1, Math.round(area.h * s));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      g.drawImage(pic, area.x, area.y, area.w, area.h, 0, 0, w, h);
      const p = prepare(g.getImageData(0, 0, w, h));
      if (id !== run.current) return;
      if (!p) { setResult('empty'); return; }
      const matches: Match[] = [];
      for (const r of rank(p, T)) {
        if (!matches.some(m => m.t.name === r.item.name)) matches.push({ t: r.item, d: r.d });
        if (matches.length === 5) break;
      }
      setResult({ matches, seen: inkCanvas(p.crop), prepared: p });
      // a bubble with marks inside: read them as a tag
      if (p.enclosed && matches.slice(0, 3).some(m => m.t.bubble)) {
        setTag({ state: 'reading' });
        try {
          const r = await readTag(p.enclosed, lineHeight(p.enclosed));
          if (id !== run.current) return;
          const dec = r.tag ? engine.decoder.decode(r.tag) : null;
          setTag(r.tag && dec && ['ok', 'partial', 'company'].includes(dec.status) ? { state: 'read', tag: r.tag, name: dec.name || '', status: dec.status } : { state: 'unread', raw: r.raw });
        } catch { if (id === run.current) setTag({ state: 'unread', raw: '' }); }
      }
    } finally { if (id === run.current) { setBusy(false); setFinished(id); } }
  }, [templates]);

  const open = useCallback(async (blob: Blob) => {
    setError(''); setResult(null); setTag(null); setSel(null);
    try {
      const pic = await openPicture(blob);
      setPicture(pic);
      // a picture of a single symbol: identify it straight away
      if (pic.width <= 640 && pic.height <= 640) { const all = { x: 0, y: 0, w: pic.width, h: pic.height }; setSel(all); identify(all, pic); }
    } catch (e) { setError((e as Error).message); setPicture(null); }
  }, [identify]);

  /* paste a picture from the clipboard */
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find(x => x.type.startsWith('image/') || x.type === 'application/pdf');
      if (f) { e.preventDefault(); open(f); }
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [open]);

  /* selecting with the mouse, pen or a finger */
  const toPicture = (e: ReactPointerEvent) => {
    const c = shown.current!, r = c.getBoundingClientRect(), k = c.width / r.width;
    return { x: Math.max(0, Math.min(c.width, (e.clientX - r.left) * k)), y: Math.max(0, Math.min(c.height, (e.clientY - r.top) * k)) };
  };
  const down = (e: ReactPointerEvent) => { if (!picture) return; e.preventDefault(); (e.target as Element).setPointerCapture(e.pointerId); drag.current = toPicture(e); setSel(null); };
  const move = (e: ReactPointerEvent) => {
    if (!drag.current) return; const p = toPicture(e), a = drag.current;
    setSel({ x: Math.round(Math.min(a.x, p.x)), y: Math.round(Math.min(a.y, p.y)), w: Math.round(Math.abs(p.x - a.x)), h: Math.round(Math.abs(p.y - a.y)) });
  };
  const up = () => { if (!drag.current) return; drag.current = null; if (sel && picture && sel.w > 6 && sel.h > 6) identify(sel, picture); };
  const whole = () => { if (!picture) return; const all = { x: 0, y: 0, w: picture.width, h: picture.height }; setSel(all); identify(all, picture); };
  const readSelection = async () => {
    if (!result || result === 'empty') return;
    setTag({ state: 'reading' });
    try {
      const r = await readTag(result.prepared.crop, lineHeight(result.prepared.crop)), dec = r.tag ? engine.decoder.decode(r.tag) : null;
      setTag(r.tag && dec && ['ok', 'partial', 'company'].includes(dec.status) ? { state: 'read', tag: r.tag, name: dec.name || '', status: dec.status } : { state: 'unread', raw: r.raw });
    } catch { setTag({ state: 'unread', raw: '' }); }
  };

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const box = sel && picture ? { left: pct(sel.x, picture.width), top: pct(sel.y, picture.height), width: pct(sel.w, picture.width), height: pct(sel.h, picture.height) } : null;
  const best = result && result !== 'empty' ? result.matches[0] : null;
  const bubble = result && result !== 'empty' ? result.matches.slice(0, 3).find(m => m.t.bubble) : undefined;

  return (
    <div className="page">
      <Sheet tb={{ title: 'Symbol identifier', desc: 'Find a P&ID symbol from a picture', number: 'PEA-IDF-001' }} className="idf">
        <header className="phead">
          <h1>Symbol identifier</h1>
          <p className="lead">Add a picture of a P&amp;ID symbol: a photo of a print, a scan or a screenshot. OpenPID compares it with the {templates ? templates.length.toLocaleString('en-GB') : 'hundreds of'} symbols in its library and reads the tag inside an instrument bubble. Your picture stays in this browser; nothing is uploaded.</p>
        </header>
        <div dangerouslySetInnerHTML={{ __html: cautionFor('identify') ?? '' }} />

        <section className="lesson" aria-labelledby="idf-add">
          <h2 id="idf-add">1. Add a picture</h2>
          <div className={`idf-drop${picture ? ' has' : ''}`}
            onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('over'); }}
            onDragLeave={e => e.currentTarget.classList.remove('over')}
            onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) open(f); }}>
            <p><button type="button" className="btn" onClick={() => file.current?.click()}>Choose a picture or PDF</button>{' '}
              <span className="small">or drop it here, or paste it with Ctrl+V. For a PDF, the first page is used.</span></p>
            <input id="idf-file" ref={file} hidden type="file" accept="image/*,application/pdf" onChange={e => { const f = e.target.files?.[0]; if (f) open(f); e.target.value = ''; }} />
            <p className="small idf-try">No drawing at hand? Try an example:{' '}
              {EXAMPLES.map(x => <button key={x.id} type="button" className="linkbtn" data-example={x.id} onClick={async () => { setResult(null); setTag(null); const c = await x.make(); c.toBlob(b => { if (b) open(b); }); }}>{x.label}</button>)}
            </p>
          </div>
          {error && <p className="note warn" role="alert">{error}</p>}
          {progress && <p className="small" aria-live="polite">{progress}</p>}
        </section>

        {picture && (
          <section className="lesson" aria-labelledby="idf-select">
            <h2 id="idf-select">2. Select the symbol</h2>
            <p className="small">Drag a box around one symbol. Include its own lines; pipes and tag text around it are ignored. A picture of one symbol is used whole.</p>
            <div className="idf-stage">
              <canvas ref={shown} className="idf-pic" aria-label="Your picture. Drag to select a symbol." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
              {box && <div className="idf-box" style={box} aria-hidden="true" />}
            </div>
            <div className="btnrow">
              <button type="button" className="btn ghost sm" data-whole onClick={whole}>Use the whole picture</button>
              <button type="button" className="btn ghost sm" onClick={() => { setPicture(null); setSel(null); setResult(null); setTag(null); }}>Remove the picture</button>
            </div>
          </section>
        )}

        {(busy || result) && (
          <section className="lesson idf-results" aria-labelledby="idf-res" aria-live="polite" aria-busy={busy} data-run={finished}>
            <h2 id="idf-res">3. Closest symbols</h2>
            {busy && !result && <p className="small">Comparing with the library…</p>}
            {result === 'empty' && <p className="note">No lines were found in the selection. Select an area that contains the symbol's lines.</p>}
            {result && result !== 'empty' && (
              <>
                <div className="idf-seen">
                  <figure><img src={result.seen} alt="The lines OpenPID compared, after removing pipes, text and specks" /><figcaption className="small">What was compared</figcaption></figure>
                  <div>
                    <p>{best && best.d <= 1.6
                      ? <>Most likely <b>{best.t.name}</b> <span className={`pill ${best.d <= 0.9 ? 'good' : 'warn'}`}>{strength(best.d)}</span></>
                      : <>No close match. The symbol may be drawn in a style OpenPID does not include, or the selection may need to be tighter. Check the legend sheet of the drawing set, or browse the <Link to={pathOf('legend')}>symbol legend</Link>.</>}</p>
                    <p className="small">Similar symbols often differ by a single detail, such as a dot, a bar or a filled shape. Compare the candidates below before deciding.</p>
                  </div>
                </div>
                {tag && bubble && (
                  <div className="note idf-tag" data-tag-state={tag.state}>
                    {tag.state === 'reading' && <p>Reading the letters in the bubble…</p>}
                    {tag.state === 'read' && <p><b>Tag {tag.tag}: {tag.name}.</b>{tag.status === 'partial' ? ' Part of this tag could not be read with confidence.' : ''} {bubble.t.name.replace(/^[^,]+, /, 'Location: ')}.{' '}
                      <Link to={{ pathname: pathOf('decoder'), search: '?tag=' + encodeURIComponent(tag.tag) }}>Open it in the tag decoder</Link></p>}
                    {tag.state === 'unread' && <p>The letters in the bubble could not be read{tag.raw ? <> (read as “{tag.raw.replace(/\s+/g, ' ')}”)</> : ''}. Type them into the <Link to={pathOf('decoder')}>tag decoder</Link>.</p>}
                  </div>
                )}
                {tag && !bubble && (
                  <div className="note idf-tag" data-tag-state={tag.state}>
                    {tag.state === 'reading' && <p>Reading the text…</p>}
                    {tag.state === 'read' && <p><b>Text read as tag {tag.tag}: {tag.name}.</b> <Link to={{ pathname: pathOf('decoder'), search: '?tag=' + encodeURIComponent(tag.tag) }}>Open it in the tag decoder</Link></p>}
                    {tag.state === 'unread' && <p>No tag could be read from the selection{tag.raw ? <> (read as “{tag.raw.replace(/\s+/g, ' ')}”)</> : ''}.</p>}
                  </div>
                )}
                <ol className="idf-list">
                  {result.matches.map((m, i) => {
                    const to = refTo(m.t), inLegend = !m.t.key.startsWith('bubble:');
                    return (
                      <li key={m.t.key} className="idf-card" data-key={m.t.key}>
                        <div className="idf-sym" dangerouslySetInnerHTML={{ __html: m.t.svg }} />
                        <div>
                          <p className="eyebrow">{m.t.kind} · {m.t.group}</p>
                          <h3>{i + 1}. {m.t.name}</h3>
                          <p className="idf-score">{i === 0 && <span className={`pill ${m.d <= 0.9 ? 'good' : m.d <= 1.6 ? 'warn' : ''}`}>{strength(m.d)}</span>}
                            <span className="idf-bar" role="img" aria-label={`Shape similarity ${Math.round(Math.max(4, Math.min(100, 100 - m.d * 32)))} out of 100`}><span style={{ width: `${Math.max(4, Math.min(100, 100 - m.d * 32))}%` }} /></span></p>
                          {m.t.desc && <p className="small">{m.t.desc.length > 220 ? m.t.desc.slice(0, m.t.desc.lastIndexOf(' ', 217)) + '…' : m.t.desc}</p>}
                          <p className="idf-acts">
                            {inLegend && <button type="button" className="linkbtn" data-sym={m.t.key}>Symbol details</button>}
                            {to && <Link to={to}>Open the reference entry</Link>}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                {!bubble && <p><button type="button" className="btn ghost sm" data-readtext onClick={readSelection}>Read the text in the selection as a tag</button></p>}
              </>
            )}
          </section>
        )}

        <section className="lesson" aria-labelledby="idf-how">
          <h2 id="idf-how">How it works</h2>
          <p>The picture is turned into black lines on white. Pipes running in from the edges, tag text and specks are removed, and the remaining lines are thinned to one pixel and scaled to a fixed grid. They are then compared with every symbol in OpenPID's library, drawn the same way, in all eight orientations a symbol can take on a drawing (four turns, each mirrored). The score is the average distance between the two sets of lines, so a close match has almost every line of one lying on a line of the other.</p>
          <p>Letters inside an instrument bubble are read with Tesseract, an open-source text recogniser, and passed to the <Link to={pathOf('decoder')}>tag decoder</Link>. The recogniser and its English model (about 7 MB) are served by this site and load the first time a tag is read.</p>
          <p className="small">Works best on a clear picture with the symbol at least 60 pixels across. Hand-drawn marks, heavy shadows and steep camera angles reduce accuracy. Symbols differ between companies: a match shows how a symbol is usually drawn, and the drawing set's own legend decides what it means.</p>
        </section>
      </Sheet>
    </div>
  );
}
