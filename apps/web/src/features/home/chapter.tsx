import type { CosmosShot } from '@naazhi/three';
import { Container, Eyebrow, Heading } from '@naazhi/ui';
import { Reveal } from '@naazhi/motion';
import type { ReactNode } from 'react';

/**
 * A tall scroll chapter: the text card stays pinned while the sky moves behind it.
 * `align` puts the card on the left or right so the scene stays visible.
 */
export function Chapter({
  shot,
  eyebrow,
  title,
  children,
  align = 'left',
  scrubNakshatra,
}: {
  shot: CosmosShot;
  eyebrow: string;
  title: string;
  children: ReactNode;
  align?: 'left' | 'right';
  scrubNakshatra?: boolean;
}) {
  return (
    <section
      data-shot={shot}
      data-nakshatra-scrub={scrubNakshatra ? '' : undefined}
      className="pointer-events-none relative min-h-[150vh]"
    >
      <div className="sticky top-[14vh] py-12">
        <Container size="wide" className={align === 'right' ? 'flex justify-end' : 'flex'}>
          <Reveal className="glass pointer-events-auto w-full max-w-xl space-y-6 rounded-[2rem] bg-surface p-8 sm:p-10">
            <Eyebrow>{eyebrow}</Eyebrow>
            <Heading
              size="xl"
              className="lang-ta:text-[clamp(1.9rem,3.6vw,3rem)] lang-ta:leading-[1.25]"
            >
              {title}
            </Heading>
            {children}
          </Reveal>
        </Container>
      </div>
    </section>
  );
}
