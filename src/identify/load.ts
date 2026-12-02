/* Opening a picture for the identifier: images (PNG, JPEG, WebP, GIF, BMP, SVG) and the first page of a PDF, drawn
   onto a canvas in this browser. Large pictures are scaled down so selection and matching stay fast. */
const MAX_SIDE = 3200;

async function pdfFirstPage(file: Blob): Promise<HTMLCanvasElement> {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  try {
    const page = await (await task.promise).getPage(1), base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: Math.min(4, MAX_SIDE / Math.max(base.width, base.height)) });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await page.render({ canvas: c, viewport: vp }).promise;
    return c;
  } finally { task.destroy().catch(() => {}); }
}

async function image(file: Blob): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}

/** Open a file as a canvas. Throws an Error with a message for the visitor when the file cannot be read. */
export async function openPicture(file: Blob): Promise<HTMLCanvasElement> {
  const isPdf = file.type === 'application/pdf' || (file instanceof File && /\.pdf$/i.test(file.name));
  if (!isPdf && file.type && !file.type.startsWith('image/')) throw new Error('This file is not a picture or a PDF. Choose a PNG, JPEG, WebP or PDF file.');
  try { return isPdf ? await pdfFirstPage(file) : await image(file); }
  catch { throw new Error(isPdf ? 'This PDF could not be opened. It may be damaged or password-protected.' : 'This picture could not be opened. Try saving it as PNG or JPEG.'); }
}
