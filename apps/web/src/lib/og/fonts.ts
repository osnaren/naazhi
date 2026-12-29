/**
 * Load a Google font as TTF for next/og, subset to the characters actually drawn.
 * Requesting the CSS without a modern user agent makes Google serve TrueType, which Satori reads.
 */
export async function loadGoogleFont(
  family: string,
  weight: number,
  text: string,
): Promise<ArrayBuffer | null> {
  try {
    const url = new URL('https://fonts.googleapis.com/css2');
    url.searchParams.set('family', `${family}:wght@${weight}`);
    url.searchParams.set('text', text);
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const css = await response.text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
    if (!src?.[1]) return null;
    const fontUrl = new URL(src[1]);
    if (fontUrl.origin !== 'https://fonts.gstatic.com' || fontUrl.username || fontUrl.password)
      return null;
    const res = await fetch(fontUrl, { redirect: 'error', signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}
