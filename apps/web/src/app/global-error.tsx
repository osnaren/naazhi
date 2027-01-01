'use client';

import { useEffect } from 'react';
import { reloadForNewRelease } from '@/lib/new-release';
import { reportFault } from '@/lib/report-fault';

/**
 * The last page standing, when even the layout could not be drawn. It leans on nothing else: no
 * fonts, no messages and no stylesheet of ours.
 */
export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => {
    if (!reloadForNewRelease(error)) reportFault(error);
  }, [error]);
  const again = {
    minHeight: 52,
    marginTop: 28,
    padding: '10px 22px',
    border: 0,
    borderRadius: 4,
    background: '#ffc452',
    color: '#26160a',
    font: 'inherit',
    fontWeight: 700,
    cursor: 'pointer',
  } as const;
  return (
    <html lang="ta">
      <body
        style={{
          display: 'grid',
          minHeight: '100svh',
          margin: 0,
          padding: 24,
          boxSizing: 'border-box',
          placeContent: 'center start',
          background: '#7d2417',
          color: '#fff3dc',
          font: '500 1.15rem/1.6 system-ui, sans-serif',
        }}
      >
        <title>நாழி · Naazhi</title>
        <h1 style={{ margin: 0, fontSize: '1.9rem', lineHeight: 1.3 }}>
          இந்தப் பக்கத்தைத் திறக்க முடியவில்லை
        </h1>
        <p style={{ margin: '8px 0 0' }}>நீங்கள் வைத்திருப்பது எதுவும் போகவில்லை.</p>
        <p lang="en" style={{ margin: '18px 0 0', maxWidth: '34ch' }}>
          This page could not be opened. Nothing you kept is lost.
        </p>
        <div>
          <button type="button" style={again} onClick={() => window.location.reload()}>
            மீண்டும் திற · <span lang="en">Open again</span>
          </button>
        </div>
      </body>
    </html>
  );
}
