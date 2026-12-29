/**
 * Finds words that do not fit: past the edge of the screen, or cut by a box that hides what runs
 * over. Runs in the page. Tamil runs wider than English, so every layout is checked in both.
 */
export function wordsThatDoNotFit(): string[] {
  const found: string[] = [];
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > width + 1)
    found.push(`page is ${document.documentElement.scrollWidth}px wide on ${width}px`);

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let next = walker.nextNode(); next; next = walker.nextNode()) {
    const node = next as Text;
    const text = node.data.trim();
    const parent = node.parentElement;
    if (!text || !parent) continue;
    if (parent.closest('script, style, noscript, .sr-only, [aria-hidden="true"], [inert], title'))
      continue;
    if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    // A word that starts on one line and ends on the next was wider than its column.
    for (const word of node.data.matchAll(/[^\s\-–—/·…]+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
      if (lines.size > 1)
        found.push(`"${word[0]}" is broken across lines (.${parent.className || parent.tagName})`);
    }
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const say = (why: string) =>
        found.push(`"${text.slice(0, 44)}" ${why} (.${parent.className || parent.tagName})`);
      let scrolls = false;
      let cut = false;
      for (let box: HTMLElement | null = parent; box; box = box.parentElement) {
        const style = getComputedStyle(box);
        const b = box.getBoundingClientRect();
        if (/auto|scroll/.test(style.overflowX)) {
          scrolls = true;
          break;
        }
        if (/hidden|clip/.test(style.overflowX) && (r.right > b.right + 2 || r.left < b.left - 2))
          cut = true;
        // Line boxes are taller than letters, so allow a third of a line before calling it cut.
        if (
          /hidden|clip/.test(style.overflowY) &&
          box !== document.body &&
          (r.bottom > b.bottom + r.height * 0.34 || r.top < b.top - r.height * 0.34)
        )
          cut = true;
        if (style.position === 'fixed') break;
      }
      if (cut) say('is cut');
      else if (!scrolls && (r.right > width + 1 || r.left < -1)) say('runs off the screen');
      else continue;
      break;
    }
  }
  return found;
}
