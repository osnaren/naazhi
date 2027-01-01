import { DateKolam } from '@naazhi/ui';

/** Shown while something is on its way: a kolam drawn again and again. */
export function Waiting({ label }: { label: string }) {
  return (
    <div className="nz-waiting" role="status" aria-busy>
      <span className="sr-only">{label}</span>
      <DateKolam motion="loop" />
    </div>
  );
}
