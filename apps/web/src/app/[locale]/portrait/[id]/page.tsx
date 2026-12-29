import { GRAHA_IDS, type GrahaId } from '@naazhi/core';
import { notFound } from 'next/navigation';
import { Planet } from '@/components/stage/planet';

/**
 * A bare planet for `pnpm portraits`, which photographs each graha into public/portraits.
 * Requires a development build and the local capture flag.
 */
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function PortraitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (
    process.env.NODE_ENV !== 'development' ||
    process.env.NAAZHI_PORTRAITS !== '1' ||
    !GRAHA_IDS.includes(id as GrahaId)
  )
    notFound();
  return (
    <div className="grid min-h-svh place-items-center">
      <Planet graha={id as GrahaId} fill={0.86} className="size-[768px]" />
    </div>
  );
}
