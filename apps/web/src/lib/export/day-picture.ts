import { pick, type Locale } from '@naazhi/i18n';
import { dayNames, type Day } from '@/features/paper/day';
import { dateWords, spanWords } from '@/features/paper/words';
import { drawDayCard } from './card';

/** The day's sheet as a picture. `nameOf` gives the name of a timing in the reader's language. */
export function dayPicture(day: Day, locale: Locale, nameOf: (id: string) => string) {
  const names = dayNames(day);
  const { tamilMonth, tamilDay } = day.reading;
  return drawDayCard({
    date: day.date,
    special: day.look.days.length > 0,
    paper: day.paper,
    number: day.number,
    weekday: dateWords(day.date, locale, { weekday: 'long' }),
    month: dateWords(day.date, locale, { month: 'long', year: 'numeric' }),
    tamilDate: `${pick(tamilMonth.name, locale)} ${tamilDay}`,
    title: names[0] ? pick(names[0], locale) : null,
    star: pick(day.star, locale),
    times: [day.good, day.rahu].map((x) => ({
      name: nameOf(x.id),
      text: x.windows
        .map((w) => spanWords(w.start, w.end, day.city.timeZone, locale).text)
        .join(', '),
      rahu: x.id === 'rahu',
    })),
    foot: `${pick(day.city.name, locale)}, ${locale === 'ta' ? 'நாழி' : 'Naazhi'}`,
  });
}

export const dayFile = (day: Day) => `naazhi-${day.city.id}-${day.date}.png`;
