import { DateKolam } from '@naazhi/ui';

/** While a page is on its way, a kolam is drawn, again and again. */
export default function Loading() {
  return (
    <div className="nz-waiting" role="status" aria-busy>
      <DateKolam motion="loop" />
    </div>
  );
}
