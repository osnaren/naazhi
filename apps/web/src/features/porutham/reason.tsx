import {
  classicalPorutham,
  NAKSHATRA_IDS,
  RASI_IDS,
  rasiOfPada,
  type ClassicalPoruthamOptions,
  type NakshatraId,
  type Pada,
  type RasiId,
} from '@naazhi/core';

type Reading = ReturnType<typeof classicalPorutham>;
type FactorId = Reading['factors'][number]['id'];
type Agreeing = Readonly<Record<string, readonly boolean[]>>;
interface Side {
  readonly star: NakshatraId;
  readonly pada: Pada;
}

const PADAS: readonly Pada[] = [1, 2, 3, 4];
const meets = (reading: Reading, id: FactorId) =>
  reading.factors.find((f) => f.id === id)?.outcome === 'meets';

/** For this bride, which of the 27 stars and the 12 rasis agree, rule by rule. */
export function whoAgrees(bride: Side, options: ClassicalPoruthamOptions): Agreeing {
  const stars = NAKSHATRA_IDS.map((star) => classicalPorutham(bride, { star, pada: 1 }, options));
  const rasis = RASI_IDS.map((rasi) => {
    for (const star of NAKSHATRA_IDS)
      for (const pada of PADAS)
        if (star !== bride.star && rasiOfPada(star, pada) === rasi)
          return classicalPorutham(bride, { star, pada }, options);
    return stars[0]!;
  });
  return {
    ...Object.fromEntries(
      (['dina', 'mahendra', 'streeDeergha', 'vedha'] as const).map((id) => [
        id,
        stars.map((r) => meets(r, id)),
      ]),
    ),
    rasi: rasis.map((r) => meets(r, 'rasi')),
    vasya: rasis.map((r) => meets(r, 'vasya')),
  };
}

/** The 27 stars in a ring with the bride's at the top. The bright ones agree with it. */
function Ring({
  bride,
  groom,
  agree,
}: {
  bride: number;
  groom: number;
  agree: readonly boolean[];
}) {
  const spot = (star: number) => {
    const a = (((star - bride + 27) % 27) / 27) * Math.PI * 2 - Math.PI / 2;
    return {
      cx: Math.round((32 + Math.cos(a) * 25) * 100) / 100,
      cy: Math.round((32 + Math.sin(a) * 25) * 100) / 100,
    };
  };
  return (
    <>
      {agree.map((yes, i) => (
        <circle key={i} {...spot(i)} r={yes ? 1.9 : 1.1} className={yes ? 'rs-yes' : 'rs-no'} />
      ))}
      <circle {...spot(bride)} r="4.2" className="rs-bride" />
      <circle {...spot(groom)} r={bride === groom ? 7 : 4.6} className="rs-groom" />
    </>
  );
}

/** The twelve rasis as they sit in a square chart, Mesham second on the top row. */
const SEATS = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 3],
  [2, 3],
  [3, 3],
  [3, 2],
  [3, 1],
  [3, 0],
  [2, 0],
  [1, 0],
  [0, 0],
] as const;

function Square({
  bride,
  groom,
  agree,
}: {
  bride: number;
  groom: number;
  agree: readonly boolean[];
}) {
  const middle = (i: number) => ({ cx: SEATS[i]![1] * 14 + 11, cy: SEATS[i]![0] * 14 + 11 });
  return (
    <>
      {SEATS.map(([row, col], i) => (
        <rect
          key={i}
          x={col * 14 + 4.8}
          y={row * 14 + 4.8}
          width="12.4"
          height="12.4"
          className={agree[i] ? 'rs-cell-yes' : 'rs-cell'}
        />
      ))}
      <circle {...middle(bride)} r="3.6" className="rs-bride" />
      <circle {...middle(groom)} r={bride === groom ? 5.6 : 4} className="rs-groom" />
    </>
  );
}

const GANAS = ['deva', 'manushya', 'rakshasa'];
const RAJJUS = ['head', 'neck', 'navel', 'thigh', 'feet'];

/** Two dots on a few places, for the rules that sort the stars into kinds. */
function Kinds({
  places,
  bride,
  groom,
}: {
  places: readonly (readonly [x: number, y: number])[];
  bride: number;
  groom: number;
}) {
  const same = bride === groom;
  return (
    <>
      <polyline points={places.map((p) => p.join()).join(' ')} className="rs-line" />
      {places.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.9" className="rs-yes" />
      ))}
      <circle cx={places[bride]![0]} cy={places[bride]![1]} r="4.2" className="rs-bride" />
      <circle
        cx={places[groom]![0]}
        cy={places[groom]![1]}
        r={same ? 7 : 4.6}
        className="rs-groom"
      />
    </>
  );
}

/** Draws why one of the ten came out as it did, from the same numbers that decided it. */
export function Reason({
  id,
  bride,
  groom,
  traits,
  outcome,
  lords,
  agree,
}: {
  id: FactorId;
  bride: Side;
  groom: Side;
  traits: readonly [{ gana: string; rajju: string }, { gana: string; rajju: string }];
  outcome: string;
  /** The grahas that rule the two rasis. */
  lords: readonly [string, string];
  agree: Agreeing;
}) {
  const star = (s: Side) => NAKSHATRA_IDS.indexOf(s.star);
  const rasi = (s: Side) => RASI_IDS.indexOf(rasiOfPada(s.star, s.pada) as RasiId);
  let drawn;
  if (id === 'rasi' || id === 'vasya')
    drawn = <Square bride={rasi(bride)} groom={rasi(groom)} agree={agree[id]!} />;
  else if (id === 'gana')
    drawn = (
      <Kinds
        places={[
          [32, 11],
          [32, 32],
          [32, 53],
        ]}
        bride={GANAS.indexOf(traits[0].gana)}
        groom={GANAS.indexOf(traits[1].gana)}
      />
    );
  else if (id === 'rajju')
    drawn = (
      <Kinds
        places={RAJJUS.map((_, i) => [32, 8 + i * 12] as const)}
        bride={RAJJUS.indexOf(traits[0].rajju)}
        groom={RAJJUS.indexOf(traits[1].rajju)}
      />
    );
  else if (id === 'yoni') {
    // Side by side, or over one another where the two are of a kind.
    const gap = outcome === 'meets' ? 7 : outcome === 'mixed' ? 12 : 16;
    drawn = (
      <>
        <circle cx={32 - gap} cy="32" r="12" className="rs-disc" />
        <circle cx={32 + gap} cy="32" r="12" className="rs-hoop" />
      </>
    );
  } else if (id === 'rasiLord')
    drawn = (
      <>
        {lords.map((lord, i) => (
          <image
            key={i}
            href={`/portraits/${lord}.webp`}
            x={i ? 26 : 2}
            y={i ? 24 : 4}
            width="36"
            height="36"
          />
        ))}
      </>
    );
  else drawn = <Ring bride={star(bride)} groom={star(groom)} agree={agree[id]!} />;
  return (
    <svg viewBox="0 0 64 64" className="rs" aria-hidden>
      {drawn}
    </svg>
  );
}
