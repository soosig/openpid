/* Section headings for the "On this page" rail. Shared by the rail component and by EnginePage, which sets the rail's
   space before an engine page initialises, so tools that measure their container (the drawing explorer, the
   simulator) see the final layout, as they did in the original router. */
const slug = (t: string) => 's-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

/** [section id, label] for each section heading on the page; empty when the page is too short for a rail. */
export function railItems(view: HTMLElement | null, route: string): [string, string][] {
  if (!view || ['home', 'studio'].includes(route)) return [];
  const hs = [...view.querySelectorAll<HTMLElement>('.sheet-in h2')]
    .filter(h => h.offsetParent !== null && !h.closest('.mega,.modal,details:not([open]),.fgcase,.fitcard,.legpanel'));
  if (hs.length < 3) return [];
  return hs.slice(0, 30).map(h => {
    const sec = h.parentElement?.id ? h.parentElement : null;
    const id = sec ? sec.id : (h.id || (h.id = slug(h.textContent || '')));
    return [id, (h.textContent || '').replace(/^\s*\d+(\.\d+)?\s*/, '').trim()];
  });
}

/** Reserve (or release) the rail's column for the page now in #view. */
export const syncRailSpace = (route: string) =>
  document.body.classList.toggle('has-rail', railItems(document.getElementById('view'), route).length > 0);
