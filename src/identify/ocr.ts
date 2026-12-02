/* Reading tag letters with Tesseract.js. The worker, engine and English model are served from this site
   (vite.config.ts, selfHostedOcr) and loaded the first time text is read; nothing leaves the browser. */
import type { Worker } from 'tesseract.js';
import type { Bitmap } from './image.ts';

let worker: Promise<Worker> | null = null;

function getWorker(onStatus?: (s: string) => void): Promise<Worker> {
  worker ??= (async () => {
    const { createWorker, OEM, PSM } = await import('tesseract.js');
    const base = new URL(import.meta.env.BASE_URL + 'ocr/', location.href).href;
    const w = await createWorker('eng', OEM.LSTM_ONLY, {
      workerPath: base + 'worker.min.js',
      corePath: base,
      langPath: base.replace(/\/$/, ''),
      gzip: true,
      logger: m => { if (m.status && onStatus) onStatus(m.status); },
    });
    await w.setParameters({ tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-', tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    return w;
  })();
  worker.catch(() => { worker = null; });
  return worker;
}

/** Draw ink marks as dark text on white, scaled so a line of text is about 48 px high, with a margin. */
function toCanvas(b: Bitmap, lineHeight: number): HTMLCanvasElement {
  const s = Math.max(1, Math.min(8, 48 / Math.max(8, lineHeight))), pad = 24;
  const c = document.createElement('canvas');
  c.width = Math.round(b.w * s) + 2 * pad; c.height = Math.round(b.h * s) + 2 * pad;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (b.d[y * b.w + x]) g.fillRect(pad + x * s, pad + y * s, Math.ceil(s), Math.ceil(s));
  return c;
}

export interface TagReading { raw: string; tag: string | null; confidence: number }

const AS_LETTER: Record<string, string> = { '0': 'O', '1': 'I', '5': 'S', '8': 'B', '2': 'Z' };
const AS_DIGIT: Record<string, string> = { O: '0', D: '0', Q: '0', I: '1', L: '1', S: '5', B: '8', Z: '2', G: '6' };
const SUFFIX_OK = /[ABCEFHJKMNPRTUVWXY]/; // a loop number may end in a suffix letter (101A); look-alikes of digits are read as digits

/** Turn recognised text into a tag such as FIC-101: identification letters, then the loop number. Common
    misreadings between look-alike letters and digits are corrected by position. Null when no tag can be read. */
export function parseTag(text: string): string | null {
  const lines = text.toUpperCase().split(/\n+/).map(l => l.replace(/[^A-Z0-9-]/g, '')).filter(Boolean);
  if (!lines.length) return null;
  let letters: string, number: string;
  if (lines.length >= 2) { letters = lines[0].replace(/-/g, ''); number = lines.slice(1).join('').replace(/-/g, ''); }
  else if (lines[0].includes('-')) [letters, number] = lines[0].split('-', 2);
  else { const m = /^(.*?)([0-9][0-9A-Z]*)$/.exec(lines[0]); letters = m ? m[1] : lines[0]; number = m ? m[2] : ''; }
  letters = [...letters].map(ch => AS_LETTER[ch] ?? ch).join('');
  if (number) {
    const last = number.slice(-1), keep = number.length > 1 && SUFFIX_OK.test(last);
    number = [...(keep ? number.slice(0, -1) : number)].map(ch => AS_DIGIT[ch] ?? ch).join('') + (keep ? last : '');
  }
  if (!/^[A-Z]{1,6}$/.test(letters)) return null;
  return /^[0-9]{1,6}[A-Z]?$/.test(number) ? `${letters}-${number}` : letters;
}

/** Read the text in ink marks (for example the letters inside an instrument bubble). */
export async function readTag(marks: Bitmap, lineHeight: number, onStatus?: (s: string) => void): Promise<TagReading> {
  const w = await getWorker(onStatus);
  const { data } = await w.recognize(toCanvas(marks, lineHeight));
  const raw = (data.text || '').trim();
  return { raw, tag: parseTag(raw), confidence: data.confidence ?? 0 };
}
