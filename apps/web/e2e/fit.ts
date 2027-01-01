/** Every kind of page there is, and one that is not there. The home sheet is read by the day. */
export const PAGES = [
  '/today',
  '/calendar',
  '/calendar/star-dates',
  '/tools',
  '/dasa',
  '/jathagam',
  '/porutham',
  '/muhurtham',
  '/naming',
  '/lagnam',
  '/kolam',
  '/sky',
  '/learn',
  '/learn/what-is-josiyam',
  '/learn/graha-friendships',
  '/learn/sixty-tamil-years-and-seasons',
  '/learn/the-twelve-bhavas',
  '/learn/dasa-and-peyarchi',
  '/numerology',
  '/numbers',
  '/numbers/5',
  '/grahas',
  '/grahas/guru',
  '/rasis',
  '/rasis/mesham',
  '/nakshatras',
  '/nakshatras/uthiram',
  '/glossary',
  '/journey',
  '/sources',
  '/privacy',
  '/roadmap',
  '/nowhere',
];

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

/** Sets letters as a reader's own settings do. It wins over the page, and nothing else changes. */
export const enlarge = (percent: number) => {
  document.documentElement.style.setProperty('font-size', `${percent}%`, 'important');
};

/** Controls that are off the screen, with the ring that shows where the keyboard is, or that overlap. */
export function controlsThatDoNotFit(inside: string): string[] {
  const found: string[] = [];
  const RING = 4;
  const { clientWidth: w, clientHeight: h } = document.documentElement;
  const controls = [...document.querySelectorAll<HTMLElement>(`${inside} :is(button, input, a)`)];
  const boxes = controls.map((el) => {
    // On its side a phone is so low that very large controls have to scroll.
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const b = el.getBoundingClientRect();
    const name = el.textContent?.trim() || el.getAttribute('aria-label') || el.tagName;
    if (b.left < RING || b.right > w - RING || b.top < RING || b.bottom > h - RING)
      found.push(`"${name}" ${[b.left, b.top, b.right, b.bottom].map(Math.round)} of ${w}x${h}`);
    if (b.width < 44 || b.height < 44) found.push(`"${name}" is too small for a finger`);
    return { el, name };
  });
  for (const [i, one] of boxes.entries())
    for (const two of boxes.slice(i + 1)) {
      const [a, b] = [one.el.getBoundingClientRect(), two.el.getBoundingClientRect()];
      if (
        a.left < b.right - 1 &&
        b.left < a.right - 1 &&
        a.top < b.bottom - 1 &&
        b.top < a.bottom - 1
      )
        found.push(`"${one.name}" lies over "${two.name}"`);
    }
  return found;
}
