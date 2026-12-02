/* Example pictures for visitors without a drawing at hand, drawn from OpenPID's own symbols: a control valve on a
   line, an instrument bubble with its tag, a pump with its pipework, and a gate valve made to look photographed. */
import { engine } from '../engine/index.ts';

type Api = { symbols: { symSVG(k: string, w: number, h: number): string }; studio: { instBody(i: object, plc: string): string } };
const api = () => engine as unknown as Api;

async function svgImage(svg: string, w: number, h: number): Promise<HTMLImageElement> {
  const src = svg.replace(/^<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ width="[^"]*" height="[^"]*"/, ` width="${w}" height="${h}"`)
    .replace(/currentColor/g, '#1b1f24');
  const url = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
  try { const img = new Image(); img.src = url; await img.decode(); return img; } finally { URL.revokeObjectURL(url); }
}

function sheet(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1b1f24'; g.lineCap = 'butt';
  return { c, g };
}
const line = (g: CanvasRenderingContext2D, pts: number[][], width: number, dash: number[] = []) => {
  g.lineWidth = width; g.setLineDash(dash); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); g.setLineDash([]);
};

export interface Example { id: string; label: string; make(): Promise<HTMLCanvasElement> }

export const EXAMPLES: Example[] = [
  {
    id: 'control-valve', label: 'Control valve on a line',
    async make() {
      const { c, g } = sheet(520, 300), s = 150, x = 185, y = 30; // symbol box; the pipe runs at 36/48 of its height
      line(g, [[0, y + s * 0.75], [520, y + s * 0.75]], 5);
      g.fillStyle = '#fff'; g.fillRect(x + 8, y + s * 0.55, s - 16, s * 0.4);
      g.drawImage(await svgImage(api().symbols.symSVG('v_globe_diaph', 48, 48), s, s), x, y);
      line(g, [[x + s / 2, 0], [x + s / 2, y + s * 0.2]], 2, [10, 7]);
      g.fillStyle = '#1b1f24'; g.font = '600 24px Arial, sans-serif'; g.fillText('FV-201', x + s + 18, y + 40);
      return c;
    },
  },
  {
    id: 'bubble', label: 'Instrument bubble with a tag',
    async make() {
      const { c, g } = sheet(360, 300);
      const svg = `<svg viewBox="0 0 48 48" width="48" height="48"><g fill="none" stroke="currentColor" stroke-width="1.4">${api().studio.instBody({ shape: 'shared', loc: 'primary', letters: 'FIC', loop: '101' }, 'diamond')}</g></svg>`;
      line(g, [[0, 150], [80, 150]], 2, [10, 7]); line(g, [[280, 150], [360, 150]], 2, [10, 7]);
      g.drawImage(await svgImage(svg, 220, 220), 70, 40);
      return c;
    },
  },
  {
    id: 'pump', label: 'Pump with its pipework',
    async make() {
      const { c, g } = sheet(420, 360), s = 220, x = 100, y = 40;
      g.drawImage(await svgImage(api().symbols.symSVG('eq_pump', 96, 96), s, s), x, y);
      line(g, [[0, y + s * 0.42], [x + s * 0.12, y + s * 0.42]], 5);           // suction
      line(g, [[x + s * 0.92, y + s * 0.235], [420, y + s * 0.235]], 5);       // discharge
      g.fillStyle = '#1b1f24'; g.font = '700 26px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('P-101A', x + s / 2, y + s + 40);
      return c;
    },
  },
  {
    id: 'photo', label: 'Gate valve, photographed',
    async make() {
      const { c, g } = sheet(460, 320);
      g.fillStyle = '#efe9da'; g.fillRect(0, 0, 460, 320);
      g.save(); g.translate(230, 160); g.rotate(-0.035); g.filter = 'blur(1.1px)';
      line(g, [[-260, 40], [260, 40]], 5);
      g.fillStyle = '#efe9da'; g.fillRect(-70, 8, 140, 64);
      g.drawImage(await svgImage(api().symbols.symSVG('v_gate_hw', 48, 48), 160, 160), -80, -80);
      g.restore();
      const img = g.getImageData(0, 0, 460, 320), d = img.data; // uneven light and sensor noise
      for (let i = 0; i < d.length; i += 4) {
        const x = (i / 4) % 460, y = Math.floor(i / 4 / 460), shade = 0.72 + 0.28 * (1 - Math.hypot(x - 300, y - 90) / 420);
        const n = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 22;
        for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, d[i + k] * shade + n));
      }
      g.putImageData(img, 0, 0);
      return c;
    },
  },
];
