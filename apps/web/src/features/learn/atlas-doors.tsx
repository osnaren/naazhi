import type { Locale } from '@naazhi/i18n';
import { DateKolam } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { NakshatraAsterism } from '@/components/illustrations/nakshatra-asterism';
import { Link } from '@/i18n/navigation';

/** The square chart, small: twelve houses round an open middle. */
function ChartMark() {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
      <path d="M8 8h84v84H8zM29 8v84M71 8v84M8 29h84M8 71h84M50 8v21M50 71v21M8 50h21M71 50h21" />
      <circle cx="39.5" cy="18.5" r="4" fill="#ffc452" stroke="none" />
    </svg>
  );
}

/** Ways out of the lessons: up into the sky, or down to the words and numbers. */
export async function AtlasDoors({ locale }: { locale: Locale }) {
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const doors = [
    {
      href: '/grahas',
      name: nav('grahas'),
      world: 'night',
      // eslint-disable-next-line @next/next/no-img-element -- a still portrait
      mark: <img src="/portraits/guru.webp" alt="" loading="lazy" />,
    },
    { href: '/rasis', name: nav('rasis'), world: 'night', mark: <ChartMark /> },
    {
      href: '/nakshatras',
      name: nav('nakshatras'),
      world: 'night',
      mark: <NakshatraAsterism index={3} />,
    },
    {
      href: '/journey',
      name: nav('journey'),
      world: 'night',
      // eslint-disable-next-line @next/next/no-img-element -- a still portrait
      mark: <img src="/portraits/sani.webp" alt="" loading="lazy" />,
    },
    {
      href: '/numbers',
      name: nav('numbers'),
      world: 'floor',
      mark: <span className="nz-door-nine">9</span>,
    },
    {
      href: '/glossary',
      name: nav('glossary'),
      world: 'paper',
      mark: <span className="nz-door-letter">அ</span>,
    },
  ] as const;
  return (
    <ul className="nz-doors">
      {doors.map((d) => (
        <li key={d.href}>
          <Link href={d.href} data-world={d.world}>
            {d.world === 'floor' && <DateKolam date={d.href} className="nz-door-kolam" />}
            <span className="nz-door-mark">{d.mark}</span>
            <b>{d.name}</b>
          </Link>
        </li>
      ))}
    </ul>
  );
}
