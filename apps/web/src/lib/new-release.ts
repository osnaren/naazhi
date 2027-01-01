const KEY = 'naazhi.reloaded';

/**
 * A page left open across a release asks for scripts that are gone. Loading it again fixes that, but
 * only once a minute, so a script that is truly missing can't send anyone round in circles.
 * Says whether it did.
 */
export function reloadForNewRelease(error: Error): boolean {
  const gone =
    error.name === 'ChunkLoadError' ||
    /loading (css )?chunk|dynamically imported module|importing a module script/i.test(
      error.message,
    );
  if (!gone) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < 60_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Without a place to remember it, the button on the page is the safer way.
    return false;
  }
  window.location.reload();
  return true;
}
