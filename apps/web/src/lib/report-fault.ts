import { createReporter, postTo } from '@naazhi/reporting';

const send = postTo('/api/fault');

/** Says which page broke and what kind of error it was. Never what was typed. */
export const reportFault = createReporter({
  release: process.env.NEXT_PUBLIC_RELEASE ?? 'dev',
  path: () => window.location.pathname,
  // A phone with no signal has nothing to tell us that we could fix.
  send: (report) => (navigator.onLine ? send(report) : undefined),
});

/** Faults that no page catches. */
export function watchForFaults() {
  const onError = (e: ErrorEvent) => e.error && reportFault(e.error);
  const onRejection = (e: PromiseRejectionEvent) => reportFault(e.reason);
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}
