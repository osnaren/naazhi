/** Paper tooth as a small repeating picture: fine fibre over slow, cloudy pulp. No file to load. */
const pulp = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7 .9" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .5 0 0 0 -.235"/></filter><filter id="b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".3 .16" numOctaves="3" seed="19" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 .26 0 0 -.135"/></filter><filter id="c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0125" numOctaves="2" seed="8" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 .2 0 -.088"/></filter><rect width="320" height="320" filter="url(#c)"/><rect width="320" height="320" filter="url(#a)"/><rect width="320" height="320" filter="url(#b)"/></svg>`;

export const GRAIN = `data:image/svg+xml,${encodeURIComponent(pulp)}`;

/** The same fibre without the clouds, which look like damp on a wall or a leaf. */
const tooth = pulp.replace('<rect width="320" height="320" filter="url(#c)"/>', '');

/** A polished floor keeps only the faintest of it. */
const polish = tooth.replace('<rect width="320" height="320" filter="url(#b)"/>', '');

const star = (i: number) => {
  // A fixed scatter: far apart, many faint, a few bright.
  const x = (i * 197.3) % 400;
  const y = (i * 131.7 + (i % 5) * 37) % 400;
  const r = i % 11 === 0 ? 1.3 : i % 4 === 0 ? 0.85 : 0.5;
  const o = i % 11 === 0 ? 0.95 : 0.3 + ((i * 7) % 10) / 22;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff4dc" opacity="${o.toFixed(2)}"/>`;
};
const stars = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">${Array.from({ length: 74 }, (_, i) => star(i)).join('')}</svg>`;

/** What the grounds are made of, for the root of the page. */
export const TEXTURES = `:root{--nz-tooth:url("data:image/svg+xml,${encodeURIComponent(tooth)}");--nz-polish:url("data:image/svg+xml,${encodeURIComponent(polish)}");--nz-stars:url("data:image/svg+xml,${encodeURIComponent(stars)}")}`;
