import { SplitText } from '@naazhi/motion';
import { Container, Eyebrow, Lead } from '@naazhi/ui';
import type { ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  lead,
  locale,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  locale: string;
  children?: ReactNode;
}) {
  return (
    <Container as="header" className="space-y-6 pt-40 pb-16 sm:pt-48">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="max-w-4xl font-display text-[clamp(2.5rem,6vw,5.25rem)] leading-[1] font-light tracking-[-0.02em] text-balance text-ink lang-ta:text-[clamp(2rem,4.6vw,3.75rem)] lang-ta:leading-[1.25]">
        <SplitText
          text={title}
          by={locale === 'ta' ? 'words' : 'letters'}
          immediate
          lang={locale}
        />
      </h1>
      {lead && <Lead>{lead}</Lead>}
      {children}
    </Container>
  );
}
