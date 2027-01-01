// cspell:words Kalaprakasika porutham dina dinam gana Mahendra stree deergha deergham yoni vasya rajju vedha pada rasyadhipathi
import { NAKSHATRA_IDS, PADAS, RASI_IDS, type NakshatraId, type Pada, type RasiId } from './ids';
import { inclusiveStarCount, mahendraPorutham } from './porutham';

type Star = NakshatraId;
type Outcome = 'meets' | 'does-not-meet' | 'mixed' | 'review';

export interface PoruthamBirth {
  readonly star: Star;
  readonly pada?: Pada;
  readonly rasi?: RasiId;
}

export const CLASSICAL_PORUTHAM = {
  id: 'kalaprakasika-1917-factors-2',
  source: 'https://navapanchangam.com/ta/learn/matching/',
  edition: 'https://www.astrojyoti.com/wp-content/uploads/2019/09/Kalaprakasika_text.pdf',
} as const;

export interface ClassicalPoruthamOptions {
  readonly streeDeergha?: 'beyond-thirteenth' | 'beyond-seventh';
  readonly waiver?: 'review' | 'nava-any-condition';
}

const NINE = {
  dina: 'dinam-porutham',
  gana: 'ganam-porutham',
  mahendra: 'mahendram-porutham',
  streeDeergha: 'stree-deergham-porutham',
  yoni: 'yoni-porutham',
  rasi: 'rasi-porutham',
  rasiLord: 'rasyadhipathi-porutham',
  vasya: 'vasyam-porutham',
  rajju: 'rajju-porutham',
  vedha: 'vedhai-porutham',
} as const;

type Factor = keyof typeof NINE;

function result(id: Factor, outcome: Outcome, reason: string) {
  return { id, outcome, reason, source: CLASSICAL_PORUTHAM.source + NINE[id] };
}

function yesNo(value: boolean): Outcome {
  return value ? 'meets' : 'does-not-meet';
}

const DEVA: readonly Star[] = [
  'aswini',
  'mirugasirisham',
  'punarpoosam',
  'poosam',
  'hastham',
  'swathi',
  'anusham',
  'thiruvonam',
  'revathi',
];
const MANUSHYA: readonly Star[] = [
  'bharani',
  'rohini',
  'thiruvathirai',
  'pooram',
  'uthiram',
  'pooradam',
  'uthiradam',
  'poorattathi',
  'uthirattathi',
];

function ganaOf(star: Star): 'deva' | 'manushya' | 'rakshasa' {
  if (DEVA.includes(star)) return 'deva';
  if (MANUSHYA.includes(star)) return 'manushya';
  return 'rakshasa';
}

const YONI_GROUPS = {
  horse: ['aswini', 'sadhayam'],
  elephant: ['bharani', 'revathi'],
  goat: ['karthigai', 'poosam'],
  snake: ['rohini', 'mirugasirisham'],
  cat: ['punarpoosam', 'ayilyam'],
  rat: ['magam', 'pooram'],
  cow: ['uthiram', 'uthiradam', 'uthirattathi'],
  buffalo: ['hastham', 'swathi'],
  tiger: ['chithirai', 'visakam'],
  deer: ['anusham', 'kettai'],
  dog: ['thiruvathirai', 'moolam'],
  monkey: ['pooradam', 'thiruvonam'],
  lion: ['avittam', 'poorattathi'],
} as const satisfies Record<string, readonly Star[]>;

const YONI_ENEMIES = [
  ['monkey', 'goat'],
  ['deer', 'elephant'],
  ['horse', 'buffalo'],
  ['cow', 'tiger'],
  ['rat', 'cat'],
  ['snake', 'rat'],
  ['snake', 'mongoose'],
  ['dog', 'deer'],
] as const;

const RAJJU_GROUPS = {
  feet: ['aswini', 'ayilyam', 'magam', 'kettai', 'moolam', 'revathi'],
  thigh: ['bharani', 'poosam', 'pooram', 'anusham', 'pooradam', 'uthirattathi'],
  navel: ['karthigai', 'punarpoosam', 'uthiram', 'visakam', 'uthiradam', 'poorattathi'],
  neck: ['rohini', 'thiruvathirai', 'hastham', 'swathi', 'thiruvonam', 'sadhayam'],
  head: ['mirugasirisham', 'chithirai', 'avittam'],
} as const satisfies Record<string, readonly Star[]>;

const VEDHA_GROUPS: readonly (readonly Star[])[] = [
  ['aswini', 'kettai'],
  ['bharani', 'anusham'],
  ['karthigai', 'visakam'],
  ['rohini', 'swathi'],
  ['thiruvathirai', 'thiruvonam'],
  ['punarpoosam', 'uthiradam'],
  ['poosam', 'pooradam'],
  ['ayilyam', 'moolam'],
  ['magam', 'revathi'],
  ['pooram', 'uthirattathi'],
  ['uthiram', 'poorattathi'],
  ['hastham', 'sadhayam'],
  ['mirugasirisham', 'chithirai', 'avittam'],
];

const SIGN_LORDS = [
  'mars',
  'venus',
  'mercury',
  'moon',
  'sun',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'saturn',
  'jupiter',
] as const;
type Lord = (typeof SIGN_LORDS)[number];

const FRIENDS: Readonly<Record<Lord, readonly Lord[]>> = {
  sun: ['jupiter'],
  moon: ['mercury', 'jupiter'],
  mars: ['mercury', 'venus'],
  mercury: ['moon', 'mars', 'venus', 'jupiter', 'saturn'],
  jupiter: ['sun', 'moon', 'mercury', 'venus', 'saturn'],
  venus: ['mars', 'mercury', 'jupiter', 'saturn'],
  saturn: [],
};

const VASYA: Readonly<Record<RasiId, readonly RasiId[]>> = {
  mesham: ['simmam', 'viruchigam'],
  rishabam: ['kadagam', 'simmam'],
  mithunam: ['kanni'],
  kadagam: ['viruchigam', 'dhanusu'],
  simmam: ['thulam'],
  kanni: ['mithunam', 'meenam'],
  thulam: ['magaram'],
  viruchigam: ['kanni', 'kadagam'],
  dhanusu: ['meenam'],
  magaram: ['kumbam', 'mesham'],
  kumbam: ['mesham'],
  meenam: ['magaram'],
};

// The named directional sixth-sign exceptions from the edition.
const SIXTH_EXCEPTIONS: readonly RasiId[] = [
  'mesham',
  'dhanusu',
  'thulam',
  'kumbam',
  'simmam',
  'mithunam',
];
const SAME_STAR_GOOD: readonly Star[] = [
  'rohini',
  'thiruvathirai',
  'magam',
  'hastham',
  'visakam',
  'thiruvonam',
  'uthirattathi',
  'revathi',
];
const SAME_STAR_MIXED: readonly Star[] = [
  'aswini',
  'karthigai',
  'mirugasirisham',
  'punarpoosam',
  'poosam',
  'pooram',
  'uthiram',
  'chithirai',
  'anusham',
  'pooradam',
  'uthiradam',
];
const DINA_PAIR_EXCEPTIONS: readonly (readonly [Star, Star])[] = [
  ['thiruvathirai', 'uthiram'],
  ['pooram', 'anusham'],
  ['chithirai', 'poosam'],
  ['punarpoosam', 'hastham'],
];
const SECOND_CYCLE_EXCLUSIONS: Readonly<Partial<Record<number, Pada>>> = { 12: 1, 14: 4, 16: 3 };

function signOptions(star: Star): readonly RasiId[] {
  const start = NAKSHATRA_IDS.indexOf(star) * 4;
  return Array.from(new Set(PADAS.map((pada) => RASI_IDS[Math.floor((start + pada - 1) / 9)]!)));
}

function resolveSign(input: PoruthamBirth): RasiId | undefined {
  const index = NAKSHATRA_IDS.indexOf(input.star);
  if (index < 0 || (input.pada !== undefined && !PADAS.includes(input.pada))) {
    throw new RangeError('Invalid birth star or pada');
  }
  const signs = signOptions(input.star);
  const sign =
    input.pada === undefined
      ? signs.length === 1
        ? signs[0]
        : undefined
      : RASI_IDS[Math.floor((index * 4 + input.pada - 1) / 9)];
  if (input.rasi !== undefined && (!signs.includes(input.rasi) || (sign && input.rasi !== sign))) {
    throw new RangeError('Birth sign is inconsistent with the given star or pada');
  }
  return input.rasi ?? sign;
}

function samePair<T>(a: T, b: T, pair: readonly T[]) {
  return (pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a);
}

function dina(bride: PoruthamBirth, groom: PoruthamBirth, count: number, a?: RasiId, b?: RasiId) {
  if (bride.star === groom.star) {
    const good = SAME_STAR_GOOD.includes(bride.star);
    if (!good && !SAME_STAR_MIXED.includes(bride.star))
      return result('dina', 'does-not-meet', 'same-star-listed-adverse');
    if (signOptions(bride.star).length > 1) {
      // For a two-and-two split both printed ordering passages agree on the earlier sign.
      const equalSplit = (NAKSHATRA_IDS.indexOf(bride.star) * 4) % 9 === 7;
      if (!(equalSplit && a && b && a !== b)) {
        return result('dina', 'review', 'conflicting-split-star-order');
      }
      if (b !== signOptions(bride.star)[0]) {
        return result('dina', 'does-not-meet', 'same-star-ordered-signs');
      }
    }
    return result(
      'dina',
      good ? 'meets' : 'mixed',
      good ? 'same-star-listed-good' : 'same-star-listed-mixed',
    );
  }
  if (DINA_PAIR_EXCEPTIONS.some((pair) => samePair(bride.star, groom.star, pair))) {
    return result('dina', 'meets', 'named-pair-exception');
  }
  if (count === 22 || inclusiveStarCount(groom.star, bride.star) === 22) {
    return result('dina', 'does-not-meet', 'twenty-second-star');
  }
  if (count === 27) {
    return result(
      'dina',
      !a || !b ? 'review' : a === b ? 'mixed' : 'does-not-meet',
      'twenty-seventh-star',
    );
  }
  const excludedPada = SECOND_CYCLE_EXCLUSIONS[count];
  if (excludedPada !== undefined) {
    return result(
      'dina',
      groom.pada === undefined ? 'review' : yesNo(groom.pada !== excludedPada),
      'second-cycle-pada',
    );
  }
  if (count === 9) return result('dina', 'review', 'ninth-step-unspecified');
  return result('dina', yesNo(![3, 5, 7].includes(count)), 'cycle-count');
}

function gana(bride: Star, groom: Star) {
  const a = ganaOf(bride);
  const b = ganaOf(groom);
  if (a === b) return result('gana', 'meets', 'same-group');
  if (a === 'rakshasa' || b === 'rakshasa') {
    return result(
      'gana',
      inclusiveStarCount(groom, bride) > 14 ? 'mixed' : 'does-not-meet',
      'rakshasa-distance',
    );
  }
  return result('gana', a === 'manushya' ? 'mixed' : 'review', 'ordered-group-pair');
}

function byGroup<T extends string>(groups: Readonly<Record<T, readonly Star[]>>, star: Star) {
  return (Object.keys(groups) as T[]).find((key) => groups[key].includes(star))!;
}

function signFactors(a?: RasiId, b?: RasiId) {
  if (!a || !b)
    return (['rasi', 'rasiLord', 'vasya'] as const).map((id) =>
      result(id, 'review', 'birth-sign-required'),
    );
  const brideIndex = RASI_IDS.indexOf(a);
  const groomIndex = RASI_IDS.indexOf(b);
  const count = ((groomIndex - brideIndex + 12) % 12) + 1;
  const rasi = result(
    'rasi',
    count === 1
      ? 'review'
      : yesNo(
          count >= 7 ||
            (count === 2 && (groomIndex + 1) % 2 === 0) ||
            (count === 6 && SIXTH_EXCEPTIONS.includes(a)),
        ),
    'ordered-sign-count',
  );
  const brideLord = SIGN_LORDS[brideIndex]!;
  const groomLord = SIGN_LORDS[groomIndex]!;
  const forward = FRIENDS[brideLord].includes(groomLord);
  const reverse = FRIENDS[groomLord].includes(brideLord);
  const lord = result(
    'rasiLord',
    brideLord === groomLord || forward !== reverse ? 'review' : yesNo(forward),
    brideLord === groomLord
      ? 'same-lord-unspecified'
      : forward !== reverse
        ? 'one-way-friendship'
        : 'paired-friendship',
  );
  return [
    rasi,
    lord,
    result('vasya', yesNo(VASYA[a].includes(b) || VASYA[b].includes(a)), 'sign-table'),
  ];
}

export type Gana = 'deva' | 'manushya' | 'rakshasa';
export type Yoni = keyof typeof YONI_GROUPS;
export type Rajju = keyof typeof RAJJU_GROUPS;

/** What each star brings to the table, so a reading can say why it came out as it did. */
export function poruthamTraits(star: NakshatraId): { gana: Gana; yoni: Yoni; rajju: Rajju } {
  return {
    gana: ganaOf(star),
    yoni: byGroup(YONI_GROUPS, star),
    rajju: byGroup(RAJJU_GROUPS, star),
  };
}

/** The rasi a star and its padam fall in. */
export const rasiOfPada = (star: NakshatraId, pada: Pada): RasiId =>
  RASI_IDS[Math.floor((NAKSHATRA_IDS.indexOf(star) * 4 + pada - 1) / 9)]!;

/** Ten factor-level readings under one named edition, with unresolved cases explicit. */
export function classicalPorutham(
  bride: PoruthamBirth,
  groom: PoruthamBirth,
  options: ClassicalPoruthamOptions = {},
) {
  const a = resolveSign(bride);
  const b = resolveSign(groom);
  const count = inclusiveStarCount(bride.star, groom.star);
  const deergha = options.streeDeergha ?? 'beyond-thirteenth';
  const waiver = options.waiver ?? 'review';
  if (deergha !== 'beyond-thirteenth' && deergha !== 'beyond-seventh') {
    throw new RangeError('Unknown Stree Deergha threshold');
  }
  if (waiver !== 'review' && waiver !== 'nava-any-condition') {
    throw new RangeError('Unknown Porutham waiver interpretation');
  }
  const signReadings = signFactors(a, b);
  const conditions: string[] = [];
  if (a && b) {
    const brideSign = RASI_IDS.indexOf(a);
    const groomSign = RASI_IDS.indexOf(b);
    if (SIGN_LORDS[brideSign] === SIGN_LORDS[groomSign]) conditions.push('same-sign-lord');
    if (signReadings.find((factor) => factor.id === 'rasiLord')?.outcome === 'meets') {
      conditions.push('mutually-friendly-sign-lords');
    }
    if (Math.abs(brideSign - groomSign) === 6) conditions.push('opposite-signs');
  }
  const brideYoni = byGroup(YONI_GROUPS, bride.star);
  const groomYoni = byGroup(YONI_GROUPS, groom.star);
  const enemy = YONI_ENEMIES.some((pair) => samePair(brideYoni, groomYoni, pair));
  const rajju = byGroup(RAJJU_GROUPS, bride.star) !== byGroup(RAJJU_GROUPS, groom.star);
  const opposed = VEDHA_GROUPS.some(
    (group) => group.includes(bride.star) && group.includes(groom.star),
  );
  return {
    rule: CLASSICAL_PORUTHAM.id,
    count,
    waiverReview: conditions.length
      ? {
          outcome: waiver === 'nava-any-condition' ? ('applies' as const) : ('review' as const),
          conditions,
          affectedFactors: ['rajju', 'vedha', 'gana', 'rasi'] as const,
          source:
            waiver === 'nava-any-condition'
              ? CLASSICAL_PORUTHAM.source + 'porutham-exception-four-cancelled'
              : CLASSICAL_PORUTHAM.edition,
        }
      : null,
    factors: [
      dina(bride, groom, count, a, b),
      gana(bride.star, groom.star),
      result(
        'mahendra',
        yesNo(mahendraPorutham(bride.star, groom.star).matches),
        'inclusive-count',
      ),
      result('streeDeergha', yesNo(count > (deergha === 'beyond-seventh' ? 7 : 13)), deergha),
      result(
        'yoni',
        brideYoni === groomYoni ? 'meets' : enemy ? 'does-not-meet' : 'mixed',
        'animal-pair',
      ),
      ...signReadings,
      result('rajju', yesNo(rajju), 'body-group'),
      result(
        'vedha',
        bride.star === groom.star ? 'review' : yesNo(!opposed),
        bride.star === groom.star ? 'same-star-separate-rules' : 'opposing-group',
      ),
    ],
  };
}
