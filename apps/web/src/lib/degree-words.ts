/** How far along its rasi a longitude is, in degrees and minutes: 14° 05′. */
export function degreeWords(longitude: number): string {
  const inSign = ((longitude % 30) + 30) % 30;
  const degrees = Math.floor(inSign);
  const minutes = Math.floor((inSign - degrees) * 60);
  return `${degrees}° ${String(minutes).padStart(2, '0')}′`;
}
