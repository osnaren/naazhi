/**
 * How large a person's letters are, against the room there is for them.
 *
 * Someone who sets their phone to larger text gets the whole page in larger text, so a layout made
 * for 22 letters across may have to stand with 11. `LETTERS_SCRIPT` says so on `<html>` before the
 * first paint, `Letters` keeps it true, and the styles take it from there.
 */
export type Letters = 'large' | 'huge' | undefined;

/** `width` and `rem` in pixels. A phone at normal size has at least 20rem across. */
export function lettersFor(width: number, rem: number): Letters {
  const room = width / rem;
  return room >= 19.4 ? undefined : room >= 13.6 ? 'large' : 'huge';
}

export const LETTERS_SCRIPT = `(()=>{const e=document.documentElement,r=e.clientWidth/parseFloat(getComputedStyle(e).fontSize);if(r<19.4)e.dataset.letters=r<13.6?'huge':'large'})()`;

let rem = 16;
const listeners = new Set<() => void>();
export const remNow = () => rem;
export const onRem = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export function setRem(next: number) {
  if (next === rem) return;
  rem = next;
  listeners.forEach((l) => l());
}

const BROKEN = /[^\s\-–—/·…\u200b]+/g;

/**
 * Tamil builds long words, and at twice the size one word can be wider than the screen. It is never
 * cut or broken in two: the line it stands on is set a little smaller, only as much as it needs.
 */
export function fitLongWords(root: HTMLElement, fitted: Set<HTMLElement>) {
  for (const el of fitted) el.style.fontSize = '';
  fitted.clear();
  // Letters do not shrink quite evenly, so look again at what was set.
  for (let i = 0; i < 4 && shrink(root, fitted); i++);
}

function shrink(root: HTMLElement, fitted: Set<HTMLElement>) {
  const range = document.createRange();
  const wanted = new Map<HTMLElement, number>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let next = walker.nextNode(); next; next = walker.nextNode()) {
    const node = next as Text;
    const el = node.parentElement;
    if (!el || !node.data.trim() || el.closest('script, style, svg, select, [data-letters-own]'))
      continue;
    for (const word of node.data.matchAll(BROKEN)) {
      if (word[0].length < 4) continue;
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const parts = range.getClientRects();
      if (parts.length < 2 || Math.abs(parts[0]!.top - parts[parts.length - 1]!.top) < 2) continue;
      const long = [...parts].reduce((sum, r) => sum + r.width, 0);
      // The widest piece is as wide as the column lets it be, less a letter.
      let box: HTMLElement = el;
      while (getComputedStyle(box).display === 'inline' && box.parentElement)
        box = box.parentElement;
      const style = getComputedStyle(box);
      const room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (room > 0)
        wanted.set(el, Math.min(wanted.get(el) ?? 1, Math.min(0.97, (room / long) * 0.985)));
    }
  }
  for (const [el, share] of wanted) {
    el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * Math.max(0.5, share)).toFixed(2)}px`;
    fitted.add(el);
  }
  return wanted.size > 0;
}
