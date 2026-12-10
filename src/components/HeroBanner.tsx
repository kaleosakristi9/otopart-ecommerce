import { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { DEFAULT_HERO_BANNER_IMAGE } from '../data/seedProducts';

interface HeroBannerProps {
  bannerImage?: string;
  onExploreCatalog: () => void;
}

export function HeroBanner({ bannerImage, onExploreCatalog }: HeroBannerProps) {
  const resolvedInput = bannerImage?.trim() || DEFAULT_HERO_BANNER_IMAGE;
  const [activeSrc, setActiveSrc] = useState(resolvedInput);
  const [fallbackExhausted, setFallbackExhausted] = useState(false);

  useEffect(() => {
    setActiveSrc(resolvedInput);
    setFallbackExhausted(false);
  }, [resolvedInput]);

  const handleImageError = () => {
    if (activeSrc !== DEFAULT_HERO_BANNER_IMAGE) {
      setActiveSrc(DEFAULT_HERO_BANNER_IMAGE);
    } else {
      setFallbackExhausted(true);
    }
  };

  return (
    <section
      id="top"
      data-testid="hero-banner-section"
      className="relative overflow-hidden border-b border-white/10 bg-[#0E1116]"
      aria-label="Promosi Performa MotoPart Store"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
        {/* Copy Column */}
        <div className="relative z-10 flex flex-col justify-center bg-gradient-to-r from-[#0E1116] via-[#0E1116]/95 to-transparent px-4 py-10 sm:px-6 lg:col-span-6 lg:py-14">
          <p className="text-xs font-semibold tracking-wide text-orange-400">
            Harian &amp; Spesifikasi Balap
          </p>
          <h1
            className="font-display mt-3 max-w-xl text-4xl leading-[1.04] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
            style={{ textWrap: 'balance' }}
          >
            Upgrade Performa Motor Dengan Part Presisi
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
            Knalpot racing, paket CVT CNC, velg forged, hingga pengereman sintered siap pasang
            untuk motor matic dan sport 150cc–250cc.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-red-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-500"
            >
              <span>Lihat Katalog Spare Part</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <span>Garansi Kompatibilitas</span>
              <span aria-hidden="true">·</span>
              <span>Stok Real-Time</span>
            </div>
          </div>
        </div>

        {/* Visual Column */}
        <div className="relative min-h-[220px] bg-gradient-to-br from-[#171B24] via-[#101319] to-[#0B0D10] lg:col-span-6 lg:min-h-[340px]">
          {!fallbackExhausted && (
            <img
              data-testid="hero-banner-img"
              src={activeSrc}
              alt="Motor sport karbon kustom dengan knalpot titanium dan suspensi balap di bengkel MotoPart"
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
          )}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1116] via-[#0E1116]/45 to-[#0E1116]/20 lg:bg-gradient-to-r lg:from-[#0E1116] lg:via-[#0E1116]/45 lg:to-[#0E1116]/15"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
