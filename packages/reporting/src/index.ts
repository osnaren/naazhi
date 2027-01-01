/**
 * Says that something broke, and never what the reader typed.
 *
 * A report is built from a short list of safe facts. An error's message is never one of them,
 * because a message can quote a name or a birth date. The receiver checks every field again.
 */

export interface ErrorReport {
  /** The kind of error, such as TypeError. */
  readonly name: string;
  /** The page, without its query and without anything after the tool's own name. */
  readonly page: string;
  /** Which build it was. */
  readonly release: string;
  /** Where in our own scripts, as file:line:column. */
  readonly at?: string;
  /** The number React gives an error in production. */
  readonly react?: number;
}

const NAME = /^[A-Z][A-Za-z]{2,39}$/;
const PAGE = /^\/(?:(?:ta|en)(?:\/[a-z]+(?:-[a-z]+)*(?:\/\*)?)?)?$/;
const RELEASE = /^[\w.-]{1,40}$/;
const PLACE = /^[\w.~-]{1,80}\.(?:js|mjs):\d{1,7}:\d{1,7}$/;
const UNKNOWN = 'unknown';

/** `/ta/learn/tamil-months?name=…` becomes `/ta/learn/*`. */
export function safePage(path: string): string {
  const [, locale, tool, ...rest] = path.split(/[?#]/, 1)[0]!.split('/');
  if (locale !== 'ta' && locale !== 'en') return '/';
  if (!tool) return `/${locale}`;
  const page = `/${locale}/${tool}${rest.some(Boolean) ? '/*' : ''}`;
  return PAGE.test(page) ? page : `/${locale}`;
}

/** The first line of a stack that is in our own built scripts. */
function placeIn(stack: unknown): string | undefined {
  if (typeof stack !== 'string') return undefined;
  const found = /\/_next\/static\/(?:[\w.~-]+\/)*([\w.~-]{1,80}\.js):(\d{1,7}):(\d{1,7})/.exec(
    stack,
  );
  return found ? `${found[1]}:${found[2]}:${found[3]}` : undefined;
}

/** What may be told about an error. Anything can be thrown, so nothing about it is trusted. */
export function describeError(
  error: unknown,
  { path, release }: { readonly path: string; readonly release: string },
): ErrorReport {
  const thrown = error instanceof Error ? error : null;
  const at = placeIn(thrown?.stack);
  const react = /^Minified React error #(\d{1,4});/.exec(thrown?.message ?? '')?.[1];
  return {
    name: thrown && NAME.test(thrown.name) ? thrown.name : UNKNOWN,
    page: safePage(path),
    release: RELEASE.test(release) ? release : UNKNOWN,
    ...(at ? { at } : {}),
    ...(react ? { react: Number(react) } : {}),
  };
}

export interface ReporterOptions {
  readonly release: string;
  /** Delivers one report. It may fail, and the reader must never notice. */
  readonly send: (report: ErrorReport) => unknown;
  /** The page the reader is on. */
  readonly path: () => string;
  /** The most to send in one visit, so a loop cannot flood the receiver. */
  readonly limit?: number;
}

/** Sends each different error once per visit. */
export function createReporter({ release, send, path, limit = 5 }: ReporterOptions) {
  const sent = new Set<string>();
  return (error: unknown): void => {
    try {
      const report = describeError(error, { path: path(), release });
      const key = JSON.stringify(report);
      if (sent.has(key) || sent.size >= limit) return;
      sent.add(key);
      Promise.resolve(send(report)).catch(() => undefined);
    } catch {
      // Reporting a fault must never cause another.
    }
  };
}

/** A `send` that posts to our own address, without cookies, and survives the page closing. */
export const postTo =
  (address: string) =>
  (report: ErrorReport): Promise<unknown> =>
    fetch(address, {
      method: 'POST',
      body: JSON.stringify(report),
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    });

/** More than any true report needs. */
export const MAX_REPORT_BYTES = 512;

/**
 * Reads what arrived at the receiver. Anyone can post there, so a field that does not have the
 * exact shape of a report refuses the whole of it, and nothing extra is ever passed on.
 */
export function readReport(body: string): ErrorReport | null {
  if (body.length > MAX_REPORT_BYTES) return null;
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const { name, page, release, at, react } = value as Record<string, unknown>;
  const fits = (field: unknown, shape: RegExp): field is string =>
    typeof field === 'string' && shape.test(field);
  if (name !== UNKNOWN && !fits(name, NAME)) return null;
  if (!fits(page, PAGE) || !fits(release, RELEASE)) return null;
  const place = fits(at, PLACE) ? at : undefined;
  if (at !== undefined && place === undefined) return null;
  const isNumber = typeof react === 'number' && Number.isInteger(react);
  if (react !== undefined && !(isNumber && react > 0 && react < 10_000)) return null;
  return {
    name: name as string,
    page,
    release,
    ...(place === undefined ? {} : { at: place }),
    ...(react === undefined ? {} : { react: react as number }),
  };
}
