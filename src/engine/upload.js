/* Converted from the original OpenPID js/upload.js into an ES module. */
import { A } from './kernel.js';
/* Upload preview: local viewer (zoom, pan, select) with consent-based AI explanation of a selected area. Nothing is stored. */
{
const esc = A.esc;
/* PDF.js is bundled with the site and loaded only when a PDF is opened. */
const loadPdfjs = async () => {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs;
};
function init(root) {
  root.innerHTML = `<div class="upl"><div class="uptool"><label class="btn" for="upfile">Choose a drawing (PNG, JPG or PDF)</label><input type="file" id="upfile" accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf" class="sr">
   <div class="seg" role="group" aria-label="View"><button type="button" data-uz="out" aria-label="Zoom out" disabled>−</button><button type="button" data-uz="in" aria-label="Zoom in" disabled>+</button><button type="button" data-uz="fit" disabled>Fit</button><button type="button" data-usel="1" aria-pressed="false" disabled>Select area</button></div>
   <button type="button" class="btn danger" data-udel="1" disabled>Delete drawing</button></div>
   <div class="upcanvas" tabindex="0" aria-label="Uploaded drawing viewer"><canvas></canvas><div class="upsel" hidden></div><p class="upempty">No drawing open. Choose a file: it stays on this device.</p></div>
   <div class="upask"><label for="upq">Question about the selected area</label><textarea id="upq" rows="2" placeholder="What do these symbols show? What is this tag?"></textarea><div class="btnrow"><button type="button" class="btn" data-uask="1" disabled>Explain selected area</button></div><div class="upout" aria-live="polite"><p class="small">Select an area first. Answers are educational suggestions and may be uncertain; your project legend decides what a symbol means.</p></div></div></div>`;
  const cv = A.$('canvas', root), box = A.$('.upcanvas', root), selEl = A.$('.upsel', root), ctx = cv.getContext('2d');
  let img = null, z = 1, ox = 0, oy = 0, selMode = false, sel = null, drag = null;
  const btns = on => A.$$('[data-uz],[data-usel],[data-udel]', root).forEach(b => b.disabled = !on);
  const fit = () => { const W = box.clientWidth, H = box.clientHeight; z = Math.min(W / img.width, H / img.height); ox = (W - img.width * z) / 2; oy = (H - img.height * z) / 2; draw(); };
  const draw = () => { const W = box.clientWidth, H = box.clientHeight, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); if (img) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, ox, oy, img.width * z, img.height * z); } showSel(); };
  const showSel = () => { if (!sel) { selEl.hidden = true; return; } selEl.hidden = false; Object.assign(selEl.style, {left:(ox + sel.x * z) + 'px', top:(oy + sel.y * z) + 'px', width:sel.w * z + 'px', height:sel.h * z + 'px'}); };
  const toImg = (cx, cy) => { const r = box.getBoundingClientRect(); return {x:(cx - r.left - ox) / z, y:(cy - r.top - oy) / z}; };
  const load = async f => {
    clear(); A.$('.upempty', root).textContent = 'Opening…';
    try {
      if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
        const pdfjs = await loadPdfjs();
        const task = pdfjs.getDocument({data:await f.arrayBuffer()}), pdf = await task.promise, page = await pdf.getPage(1), vp = page.getViewport({scale:2});
        const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await page.render({canvas:c, viewport:vp}).promise; img = c;
        task.destroy().catch(() => {}); // the page is now pixels on the canvas: release the document and its worker
      } else { const url = URL.createObjectURL(f); img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; }); URL.revokeObjectURL(url); }
      A.$('.upempty', root).hidden = true; btns(true); fit(); A.log('Opened a drawing in the upload preview (kept on this device)', 'upload');
    } catch { img = null; A.$('.upempty', root).hidden = false; A.$('.upempty', root).textContent = 'This file could not be opened here. For a PDF, try exporting the page as PNG or JPG.'; }
  };
  const clear = () => { img = null; sel = null; z = 1; ox = oy = 0; draw(); btns(false); A.$('[data-uask]', root).disabled = true; A.$('.upempty', root).hidden = false; A.$('.upempty', root).textContent = 'No drawing open. Choose a file: it stays on this device.'; A.$('#upfile', root).value = ''; };
  A.$('#upfile', root).addEventListener('change', e => { const f = e.target.files[0]; if (f) load(f); });
  box.addEventListener('pointerdown', e => { if (!img) return; box.setPointerCapture(e.pointerId); const p = toImg(e.clientX, e.clientY); drag = {x:e.clientX, y:e.clientY, ox, oy, p}; if (selMode) sel = {x:p.x, y:p.y, w:0, h:0}; });
  box.addEventListener('pointermove', e => { if (!drag) return; if (selMode) { const p = toImg(e.clientX, e.clientY); sel = {x:Math.min(p.x, drag.p.x), y:Math.min(p.y, drag.p.y), w:Math.abs(p.x - drag.p.x), h:Math.abs(p.y - drag.p.y)}; showSel(); } else { ox = drag.ox + e.clientX - drag.x; oy = drag.oy + e.clientY - drag.y; draw(); } });
  box.addEventListener('pointerup', () => { drag = null; if (selMode && sel) { if (sel.w < 8 || sel.h < 8) sel = null; A.$('[data-uask]', root).disabled = !sel; showSel(); } });
  box.addEventListener('wheel', e => { if (!img || !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, {passive:false});
  const zoomAt = (f, cx, cy) => { const r = box.getBoundingClientRect(); cx = cx ?? r.left + r.width / 2; cy = cy ?? r.top + r.height / 2; const p = toImg(cx, cy); z = Math.max(0.05, Math.min(8, z * f)); ox = cx - r.left - p.x * z; oy = cy - r.top - p.y * z; draw(); };
  root.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.uz === 'in') zoomAt(1.3); if (b.dataset.uz === 'out') zoomAt(1 / 1.3); if (b.dataset.uz === 'fit') fit();
    if (b.dataset.usel) { selMode = !selMode; b.setAttribute('aria-pressed', String(selMode)); b.classList.toggle('on', selMode); box.classList.toggle('selecting', selMode); }
    if (b.dataset.udel) { clear(); A.$('.upout', root).innerHTML = '<p class="small">The drawing was removed from this page.</p>'; }
    if (b.dataset.uask) explainSel();
  });
  async function explainSel() {
    const out = A.$('.upout', root), q = A.$('#upq', root).value.trim() || 'What does this area of the drawing show?';
    const p = await A.mentor.activeProvider(); const imagesOK = p?.id === 'claude' && await p.imagesOK();
    if (!p || !imagesOK) { out.innerHTML = '<p><b>Image analysis is not available in this environment.</b> The viewer works fully on your device, but no image-capable AI service is connected. Nothing has left your device. You can still describe what you see to the <a href="#mentor">mentor</a> in words.</p>'; return; }
    if (!A.store.state.settings.consent['claude-image']) {
      const ok = await new Promise(res => A.ui.modal(`<h3>Send the selected area to Claude?</h3><p>Only the cropped area you selected (not the whole drawing) and your question will be sent to Claude, made by Anthropic, through the Claude app you are using, to produce an explanation. Drawings can contain confidential plant information: only continue if you are allowed to share this one.</p><div class="mbtns"><button type="button" class="btn" data-ok="1">Agree and send</button><button type="button" class="btn ghost" data-no="1">Cancel</button></div>`, m => m.addEventListener('click', e => { if (e.target.closest('[data-ok]')) { A.store.update(s => s.settings.consent['claude-image'] = Date.now()); A.ui.closeModal(); res(true); } if (e.target.closest('[data-no]')) { A.ui.closeModal(); res(false); } })));
      if (!ok) { out.innerHTML = '<p class="small">Nothing was sent.</p>'; return; }
    }
    const c = document.createElement('canvas'), sc = Math.min(1, 1600 / Math.max(sel.w, sel.h)); c.width = Math.max(1, sel.w * sc); c.height = Math.max(1, sel.h * sc); c.getContext('2d').drawImage(img, sel.x, sel.y, sel.w, sel.h, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    out.innerHTML = '<p class="think">Looking at the selected area…</p>';
    const prompt = `You are the educational mentor in OpenPID. A learner has uploaded part of a P&ID (attached image) and asks: "${q}". Explain what the selected area appears to show at a beginner-to-graduate level: possible equipment, valves, instruments, tags and lines. Be explicit about uncertainty: say "appears to be" and give alternatives where a symbol could mean different things, and tell them to confirm with the project's legend sheets and instrument index. Never treat the drawing as approved or verified, never give operating instructions, setpoints or advice on bypassing safety systems. Plain text, short paragraphs, **bold** allowed.`;
    try { const r = await p.ask([{role:'user', content:prompt}], {images:[blob], onText:({text}) => out.innerHTML = fmt(text)}); out.innerHTML = fmt(r.text) + '<p class="small">Educational suggestion only. Confirm every identification against the project legend and documents.</p>'; }
    catch (err) { out.innerHTML = `<p>${err?.code === 'not_granted' ? 'Permission to use the AI service was not granted.' : 'The AI service could not process the image.'} Nothing else was sent.</p>`; }
  }
  const fmt = s => esc(s || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  new ResizeObserver(() => img && draw()).observe(box);
}
A.upload = { init };
}
