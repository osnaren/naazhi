/** Right ascension in hours, declination in degrees (J2000) and brightness as seen from Earth. */
type Star = readonly [ra: number, dec: number, magnitude: number];

/**
 * The stars the Moon passes, as they really stand in the sky, in the order they are joined. North is
 * up and east is to the left, the way they look from a terrace facing south.
 */
export const STAR_GROUPS: readonly (readonly Star[])[] = [
  // Aswini: gamma, beta and alpha Arietis
  [
    [1.892, 19.29, 3.9],
    [1.911, 20.81, 2.6],
    [2.12, 23.46, 2.0],
  ],
  // Bharani: 35, 39 and 41 Arietis
  [
    [2.724, 27.71, 4.7],
    [2.799, 29.25, 4.5],
    [2.833, 27.26, 3.6],
    [2.724, 27.71, 4.7],
  ],
  // Krithigai: the Pleiades
  [
    [3.82, 24.05, 3.6],
    [3.791, 24.11, 2.9],
    [3.772, 23.95, 4.2],
    [3.748, 24.11, 3.7],
    [3.753, 24.47, 4.3],
    [3.763, 24.37, 3.9],
    [3.791, 24.11, 2.9],
  ],
  // Rohini: Aldebaran and the Hyades
  [
    [4.599, 16.51, 0.9],
    [4.478, 15.87, 3.4],
    [4.33, 15.63, 3.7],
    [4.382, 17.54, 3.8],
    [4.477, 19.18, 3.5],
  ],
  // Mirugasirisham: the head of Orion
  [
    [5.58, 9.49, 4.4],
    [5.585, 9.93, 3.5],
    [5.615, 9.29, 4.1],
    [5.58, 9.49, 4.4],
  ],
  // Thiruvathirai: Betelgeuse
  [[5.919, 7.41, 0.5]],
  // Punarpoosam: Castor and Pollux
  [
    [7.577, 31.89, 1.6],
    [7.755, 28.03, 1.1],
  ],
  // Poosam: gamma, delta and theta Cancri
  [
    [8.721, 21.47, 4.7],
    [8.745, 18.15, 3.9],
    [8.527, 18.09, 5.3],
  ],
  // Ayilyam: the head of Hydra
  [
    [8.923, 5.95, 3.1],
    [8.807, 5.84, 4.4],
    [8.78, 6.42, 3.4],
    [8.628, 5.7, 4.1],
    [8.646, 3.34, 4.4],
    [8.72, 3.4, 4.3],
    [8.807, 5.84, 4.4],
  ],
  // Magam: the sickle of Leo
  [
    [10.14, 11.97, 1.4],
    [10.122, 16.76, 3.5],
    [10.333, 19.84, 2.0],
    [10.278, 23.42, 3.4],
    [9.879, 26.01, 3.9],
    [9.764, 23.77, 3.0],
  ],
  // Pooram: delta and theta Leonis
  [
    [11.235, 20.52, 2.6],
    [11.237, 15.43, 3.3],
  ],
  // Uthiram: Denebola and 93 Leonis
  [
    [11.8, 20.22, 4.5],
    [11.818, 14.57, 2.1],
  ],
  // Hastham: the five of Corvus
  [
    [12.14, -24.73, 4.0],
    [12.169, -22.62, 3.0],
    [12.263, -17.54, 2.6],
    [12.498, -16.52, 2.9],
    [12.573, -23.4, 2.7],
    [12.169, -22.62, 3.0],
  ],
  // Chithirai: Spica
  [[13.42, -11.16, 1.0]],
  // Swathi: Arcturus
  [[14.261, 19.18, 0]],
  // Visagam: the four of Libra
  [
    [15.592, -14.79, 3.9],
    [15.283, -9.38, 2.6],
    [14.848, -16.04, 2.8],
    [15.204, -19.79, 4.5],
    [15.592, -14.79, 3.9],
  ],
  // Anusham: the brow of Scorpius
  [
    [16.091, -19.81, 2.6],
    [16.006, -22.62, 2.3],
    [15.981, -26.11, 2.9],
  ],
  // Kettai: Antares between its two
  [
    [16.353, -25.59, 2.9],
    [16.49, -26.43, 1.0],
    [16.598, -28.22, 2.8],
  ],
  // Moolam: the tail of Scorpius
  [
    [16.836, -34.29, 2.3],
    [16.865, -38.05, 3.0],
    [16.91, -42.36, 3.6],
    [17.203, -43.24, 3.3],
    [17.622, -43.0, 1.9],
    [17.793, -40.13, 3.0],
    [17.708, -39.03, 2.4],
    [17.56, -37.1, 1.6],
  ],
  // Pooradam: delta and epsilon Sagittarii
  [
    [18.35, -29.83, 2.7],
    [18.403, -34.38, 1.9],
  ],
  // Uthiradam: sigma and zeta Sagittarii
  [
    [18.921, -26.3, 2.1],
    [19.044, -29.88, 2.6],
  ],
  // Thiruvonam: Altair and its two
  [
    [19.771, 10.61, 2.7],
    [19.846, 8.87, 0.8],
    [19.922, 6.41, 3.7],
  ],
  // Avittam: the diamond of Delphinus
  [
    [20.625, 14.6, 3.6],
    [20.66, 15.91, 3.8],
    [20.777, 16.12, 3.9],
    [20.724, 15.07, 4.4],
    [20.625, 14.6, 3.6],
  ],
  // Sathayam: lambda Aquarii
  [[22.877, -7.58, 3.7]],
  // Poorattathi: alpha and beta Pegasi
  [
    [23.063, 28.08, 2.4],
    [23.079, 15.21, 2.5],
  ],
  // Uthirattathi: gamma Pegasi and alpha Andromedae
  [
    [0.14, 29.09, 2.1],
    [0.221, 15.18, 2.8],
  ],
  // Revathi: zeta Piscium
  [[1.229, 7.58, 5.2]],
];

export type FigureStar = readonly [x: number, y: number, r: number];

/** A group drawn to fill 120 by 80, with each star as large as it is bright. */
function figure(group: readonly Star[]): readonly FigureStar[] {
  const dec0 = group.reduce((sum, s) => sum + s[1], 0) / group.length;
  const flat = group.map(([ra, dec, mag]) => ({
    x: -ra * 15 * Math.cos((dec0 * Math.PI) / 180),
    y: -dec,
    r: 4.3 - 0.5 * mag,
  }));
  const xs = flat.map((p) => p.x);
  const ys = flat.map((p) => p.y);
  const [x1, x2] = [Math.min(...xs), Math.max(...xs)];
  const [y1, y2] = [Math.min(...ys), Math.max(...ys)];
  const scale = flat.length === 1 ? 0 : Math.min(88 / (x2 - x1 || 0.01), 56 / (y2 - y1 || 0.01));
  const round = (n: number) => Math.round(n * 10) / 10;
  return flat.map((p) => [
    round(60 + (p.x - (x1 + x2) / 2) * scale),
    round(40 + (p.y - (y1 + y2) / 2) * scale),
    round(Math.max(1.8, flat.length === 1 ? 4.6 : p.r)),
  ]);
}

/** The 27 star groups in order, Aswini first. */
export const ASTERISMS: readonly (readonly FigureStar[])[] = STAR_GROUPS.map(figure);
