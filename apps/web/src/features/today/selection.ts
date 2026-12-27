import { DAYLIGHT_RULE, OBSERVATORY_CITIES, addDays } from '@naazhi/core';
export type TodayTab = 'panchangam' | 'week' | 'sheet';
export type Selection = { city: string; date: string | null; view: TodayTab };
export function savedCity() {
  const { selection } = parseSelection('');
  return OBSERVATORY_CITIES.find((c) => c.id === selection.city)!;
}
const storageKey = 'naazhi.city';
export function rememberCity(id: string) {
  try {
    localStorage.setItem(storageKey, id);
  } catch {
    /* URL remains authoritative */
  }
}
export function parseSelection(search: string) {
  const params = new URLSearchParams(search);
  let saved = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    /* optional preference */
  }
  const city = OBSERVATORY_CITIES.find((c) => c.id === (params.get('city') ?? saved));
  const date = params.get('date');
  const view = params.get('view') ?? 'panchangam';
  const method = params.get('method') ?? DAYLIGHT_RULE.id;
  let valid = true;
  if (date !== null) {
    try {
      valid =
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        date >= '1900-01-01' &&
        date <= '2100-12-31' &&
        addDays(date, 0) === date;
    } catch {
      valid = false;
    }
  }
  const selection: Selection = {
    city: city?.id ?? 'chennai',
    date: valid ? date : null,
    view: view === 'sheet' || view === 'week' ? view : 'panchangam',
  };
  return {
    selection,
    invalid:
      (!city && params.has('city')) ||
      !valid ||
      view !== selection.view ||
      method !== DAYLIGHT_RULE.id,
    revised: params.has('rev') && params.get('rev') !== DAYLIGHT_RULE.revision,
  };
}
export function publicQuery(s: Selection) {
  const params = new URLSearchParams({
    city: s.city,
    view: s.view,
    method: DAYLIGHT_RULE.id,
    rev: DAYLIGHT_RULE.revision,
  });
  if (s.date) params.set('date', s.date);
  return params;
}
export function localeQuery() {
  const { selection, invalid, revised } = parseSelection(window.location.search);
  if (invalid) return { city: 'unsupported' };
  if (revised) return { ...Object.fromEntries(publicQuery(selection)), rev: 'unavailable' };
  return Object.fromEntries(publicQuery(selection));
}
