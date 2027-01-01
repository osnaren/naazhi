# `@naazhi/reporting`

Tells us that something broke on a page, without telling us anything about the reader.

A report holds the kind of error, the page, the build, the place in our own scripts and React's error number. It never
holds the error's message, the page's query, a cookie or anything typed. The receiver checks every field again, because
anyone can post to it.

## How the web app uses it

This is in place: the route is `app/api/fault`, the reporter is `lib/report-fault.ts`, and the privacy page says so.

1. Add `@naazhi/reporting` to the app's dependencies and to `transpilePackages`.
2. Receive reports in a route handler, such as `app/api/fault/route.ts`:

   ```ts
   import { MAX_REPORT_BYTES, readReport } from '@naazhi/reporting';

   export async function POST(request: Request) {
     if (Number(request.headers.get('content-length')) > MAX_REPORT_BYTES)
       return new Response(null, { status: 413 });
     const report = readReport(await request.text());
     if (report) console.error('fault', JSON.stringify(report));
     // The answer is the same either way, so it teaches nothing to someone who is probing.
     return new Response(null, { status: 204 });
   }
   ```

3. Make one reporter and give it to the error pages, `window`'s `error` and `unhandledrejection` events, and every `catch`
   that a reader would otherwise never hear about, such as a failed save:

   ```ts
   export const reportFault = createReporter({
     release: process.env.NEXT_PUBLIC_RELEASE ?? 'dev',
     path: () => window.location.pathname,
     send: postTo('/api/fault'),
   });
   ```

4. Say so on the privacy page, in both languages: when a page breaks, Naazhi is told which page and which kind of error, and
   nothing that was typed.

## Where the reports go

The log of the hosting plan. Vercel Hobby keeps it for [one hour](https://vercel.com/docs/logs/runtime) and Pro for a
day, so on Hobby it shows a fault while someone is looking, and gives no history and no alert. Changing that means another
service, and only the route handler changes: it passes the same checked report on.
