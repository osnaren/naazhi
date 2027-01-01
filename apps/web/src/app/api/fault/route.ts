import { MAX_REPORT_BYTES, readReport } from '@naazhi/reporting';

/** Hears that a page broke. What it may hear is fixed in `@naazhi/reporting`, and nothing typed is in it. */
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > MAX_REPORT_BYTES)
    return new Response(null, { status: 413 });
  const report = readReport(await request.text());
  if (report) console.error('fault', JSON.stringify(report));
  // The answer is the same either way, so it teaches nothing to someone who is probing.
  return new Response(null, { status: 204 });
}
