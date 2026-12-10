import { useEffect, useState } from 'react';
import { ProductBrand } from '../types/store';

interface ProductVisualProps {
  src: string;
  alt: string;
  brand?: ProductBrand | string;
  className?: string;
  compact?: boolean;
  onImageError?: () => void;
  onImageLoad?: () => void;
}

function StudioSvgPart({ kind }: { kind: string }) {
  if (kind === 'svg:engine-oil') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="oilGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#262b34" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
          <linearGradient id="bottleBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#262930" />
            <stop offset="50%" stopColor="#17191e" />
            <stop offset="100%" stopColor="#0d0f12" />
          </linearGradient>
          <linearGradient id="amberLiquid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#oilGlow)" />
        <ellipse cx="200" cy="248" rx="95" ry="14" fill="#000000" opacity="0.55" />
        <path
          d="M150 96 L176 74 L224 74 L232 96 L252 114 L252 232 C252 240 245 246 237 246 L163 246 C155 246 148 240 148 232 L148 114 Z"
          fill="url(#bottleBody)"
          stroke="#3a414d"
          strokeWidth="2"
        />
        <path
          d="M222 106 L236 118 L236 156 L222 148 Z"
          fill="#0f1217"
          stroke="#2d333d"
          strokeWidth="1.5"
        />
        <rect x="180" y="54" width="40" height="20" rx="3" fill="#dc2626" />
        <rect x="178" y="68" width="44" height="6" rx="1.5" fill="#991b1b" />
        <rect x="160" y="132" width="76" height="88" rx="4" fill="#11141a" stroke="#ef4444" strokeWidth="1.2" />
        <rect x="160" y="132" width="76" height="20" rx="2" fill="#dc2626" />
        <text x="198" y="146" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
          MOTUL SCOOTER
        </text>
        <text x="198" y="176" textAnchor="middle" fill="#f3f4f6" fontSize="14" fontWeight="700" fontFamily="monospace">
          10W-30
        </text>
        <text x="198" y="194" textAnchor="middle" fill="#9ca3af" fontSize="9" fontFamily="sans-serif">
          FULL SYN · 1L
        </text>
        <rect x="241" y="150" width="6" height="64" rx="3" fill="url(#amberLiquid)" opacity="0.9" />
      </svg>
    );
  }

  if (kind === 'svg:motul-5100') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="m5100Glow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#262b34" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
          <linearGradient id="m5100Body" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2c313b" />
            <stop offset="50%" stopColor="#191c22" />
            <stop offset="100%" stopColor="#0e1014" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#m5100Glow)" />
        <ellipse cx="200" cy="248" rx="95" ry="14" fill="#000000" opacity="0.55" />
        <path
          d="M148 98 L176 74 L224 74 L234 98 L254 118 L254 232 C254 240 247 246 239 246 L161 246 C153 246 146 240 146 232 L146 118 Z"
          fill="url(#m5100Body)"
          stroke="#475569"
          strokeWidth="2"
        />
        <rect x="180" y="54" width="40" height="20" rx="3" fill="#dc2626" />
        <rect x="158" y="130" width="84" height="90" rx="4" fill="#101319" stroke="#f97316" strokeWidth="1.2" />
        <rect x="158" y="130" width="84" height="22" rx="2" fill="#dc2626" />
        <text x="200" y="145" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
          MOTUL 5100
        </text>
        <text x="200" y="176" textAnchor="middle" fill="#fb923c" fontSize="15" fontWeight="700" fontFamily="monospace">
          10W-40
        </text>
        <text x="200" y="196" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="sans-serif">
          ESTER · JASO MA2
        </text>
      </svg>
    );
  }

  if (kind === 'svg:gear-oil') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="gearOilBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#242933" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#gearOilBg)" />
        <ellipse cx="200" cy="246" rx="85" ry="12" fill="#000000" opacity="0.55" />
        <path d="M188 52 L212 52 L218 96 L182 96 Z" fill="#dc2626" />
        <rect x="193" y="38" width="14" height="16" rx="2" fill="#991b1b" />
        <path
          d="M156 96 L244 96 L252 232 C252 239 246 244 239 244 L161 244 C154 244 148 239 148 232 Z"
          fill="#1b2028"
          stroke="#4b5563"
          strokeWidth="2"
        />
        <rect x="164" y="122" width="72" height="96" rx="4" fill="#101319" stroke="#dc2626" strokeWidth="1.2" />
        <rect x="164" y="122" width="72" height="20" rx="2" fill="#dc2626" />
        <text x="200" y="136" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700" fontFamily="sans-serif">
          MOTUL GEAR
        </text>
        <text x="200" y="166" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="700" fontFamily="monospace">
          80W-90
        </text>
        <text x="200" y="186" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="sans-serif">
          SCOOTER 150ML
        </text>
      </svg>
    );
  }

  if (kind === 'svg:cvt-spring-roller') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="springBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#262b34" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#springBg)" />
        <ellipse cx="200" cy="246" rx="120" ry="12" fill="#000000" opacity="0.55" />
        <g transform="translate(105, 62)">
          {[0, 26, 52, 78, 104, 130, 156].map((y) => (
            <ellipse
              key={y}
              cx="45"
              cy={y + 14}
              rx="42"
              ry="12"
              fill="none"
              stroke="#ef4444"
              strokeWidth="10"
            />
          ))}
          <text x="45" y="198" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700" fontFamily="monospace">
            1500 RPM
          </text>
        </g>
        {[
          { x: 240, y: 95, label: '9g' },
          { x: 300, y: 95, label: '10g' },
          { x: 240, y: 152, label: '9g' },
          { x: 300, y: 152, label: '10g' },
          { x: 240, y: 209, label: '9g' },
          { x: 300, y: 209, label: '10g' },
        ].map((r, i) => (
          <g key={i} transform={`translate(${r.x}, ${r.y})`}>
            <circle r="22" fill="#f97316" stroke="#fdba74" strokeWidth="2" />
            <circle r="11" fill="#181c24" stroke="#d97706" strokeWidth="3" />
            <text y="3" textAnchor="middle" fill="#ffffff" fontSize="8.5" fontWeight="700" fontFamily="monospace">
              {r.label}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (kind === 'svg:clutch-shoe') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="clutchBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#252932" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#clutchBg)" />
        <ellipse cx="200" cy="248" rx="110" ry="12" fill="#000000" opacity="0.55" />
        <g transform="translate(200, 146)">
          <circle r="86" fill="#1b2028" stroke="#475569" strokeWidth="3" />
          <circle r="26" fill="#0f1217" stroke="#64748b" strokeWidth="3" />
          {[0, 120, 240].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path
                d="M-36 -66 A76 76 0 0 1 36 -66 L26 -46 A54 54 0 0 0 -26 -46 Z"
                fill="#111318"
                stroke="#f59e0b"
                strokeWidth="2.5"
              />
              <path
                d="M-30 -62 A68 68 0 0 1 30 -62"
                fill="none"
                stroke="#d97706"
                strokeWidth="4"
                strokeDasharray="6 4"
              />
              <circle cx="0" cy="-42" r="5" fill="#94a3b8" />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  if (kind === 'svg:iridium-plug') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="plugBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#232830" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
          <linearGradient id="steelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="45%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#plugBg)" />
        <ellipse cx="200" cy="246" rx="115" ry="12" fill="#000000" opacity="0.55" />
        <rect x="92" y="110" width="84" height="96" rx="8" fill="#181c22" stroke="#374151" strokeWidth="2" />
        <rect x="106" y="124" width="56" height="44" rx="4" fill="#dc2626" />
        <text x="134" y="150" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="monospace">
          45kV
        </text>
        <path d="M176 154 L212 154 L212 222" fill="none" stroke="#f97316" strokeWidth="6" strokeLinecap="round" />
        <g transform="translate(248, 52)">
          <rect x="20" y="6" width="12" height="16" rx="3" fill="url(#steelGrad)" />
          <rect x="12" y="22" width="28" height="62" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="12" y1="36" x2="40" y2="36" stroke="#dc2626" strokeWidth="3" />
          <line x1="12" y1="46" x2="40" y2="46" stroke="#dc2626" strokeWidth="2" />
          <rect x="6" y="84" width="40" height="24" rx="2" fill="url(#steelGrad)" />
          <rect x="10" y="108" width="32" height="46" fill="#94a3b8" />
          <rect x="23" y="154" width="6" height="14" fill="#e2e8f0" />
          <path d="M18 154 L18 176 L30 176" fill="none" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="26" cy="171" r="4" fill="#fb923c" opacity="0.9" />
        </g>
      </svg>
    );
  }

  if (kind === 'svg:chain-sprocket') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="gearBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#252932" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
          <linearGradient id="goldMetal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#gearBg)" />
        <ellipse cx="200" cy="248" rx="125" ry="12" fill="#000000" opacity="0.55" />
        <g transform="translate(175, 145)">
          <circle r="76" fill="none" stroke="#64748b" strokeWidth="18" strokeDasharray="10 8" />
          <circle r="66" fill="#181c23" stroke="#94a3b8" strokeWidth="3" />
          <circle r="24" fill="#0f1217" stroke="#475569" strokeWidth="3" />
        </g>
        <path
          d="M175 74 L298 104 A38 38 0 0 1 298 186 L175 216"
          fill="none"
          stroke="url(#goldMetal)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="14 6"
        />
        <g transform="translate(298, 145)">
          <circle r="30" fill="#1f242d" stroke="#cbd5e1" strokeWidth="4" strokeDasharray="7 5" />
          <circle r="11" fill="#0f1217" stroke="#64748b" strokeWidth="2" />
        </g>
      </svg>
    );
  }

  if (kind === 'svg:wrx-oval') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="wrxBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#262b34" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
          <linearGradient id="wrxBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="45%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="wrxBlueTip" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#wrxBg)" />
        <ellipse cx="200" cy="245" rx="135" ry="12" fill="#000000" opacity="0.55" />
        <path
          d="M58 206 C95 206 112 162 152 154"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <g transform="translate(132, 114) rotate(-11)">
          <rect x="0" y="0" width="186" height="62" rx="12" fill="url(#wrxBody)" stroke="#64748b" strokeWidth="2" />
          <rect x="172" y="4" width="32" height="54" rx="8" fill="url(#wrxBlueTip)" />
          <rect x="44" y="16" width="84" height="28" rx="4" fill="#0b0d10" stroke="#dc2626" strokeWidth="1.5" />
          <text x="86" y="34" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700" fontFamily="monospace">
            WRX K2
          </text>
        </g>
      </svg>
    );
  }

  if (kind === 'svg:arumi-footstep') {
    return (
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="arumiBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#262b34" />
            <stop offset="100%" stopColor="#0f1217" />
          </radialGradient>
          <linearGradient id="cncAlloy" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#arumiBg)" />
        <ellipse cx="200" cy="245" rx="120" ry="12" fill="#000000" opacity="0.55" />
        <g transform="translate(95, 76)">
          <path
            d="M20 90 L76 28 L168 38 L150 96 L88 128 Z"
            fill="url(#cncAlloy)"
            stroke="#94a3b8"
            strokeWidth="2.5"
          />
          <circle cx="62" cy="78" r="11" fill="#0f1217" stroke="#f97316" strokeWidth="3" />
          <circle cx="118" cy="64" r="9" fill="#0f1217" stroke="#e2e8f0" strokeWidth="2" />
          <rect x="138" y="84" width="76" height="18" rx="5" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.5" />
          <path d="M52 122 L28 164 L96 164" fill="none" stroke="#cbd5e1" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="86" y="156" width="26" height="14" rx="4" fill="#f97316" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="gripBg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#262b34" />
          <stop offset="100%" stopColor="#0f1217" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="url(#gripBg)" />
      <ellipse cx="200" cy="245" rx="120" ry="12" fill="#000000" opacity="0.55" />
      <g transform="translate(115, 130)">
        <circle cx="0" cy="-22" r="44" fill="#181c22" stroke="#4b5563" strokeWidth="4" />
        <circle cx="0" cy="-22" r="36" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" opacity="0.85" />
        <rect x="-7" y="22" width="14" height="46" rx="3" fill="#374151" />
        <circle cx="0" cy="70" r="11" fill="#dc2626" />
      </g>
      <g transform="translate(185, 155) rotate(-14)">
        <rect x="0" y="0" width="136" height="42" rx="8" fill="#171a20" stroke="#3f4652" strokeWidth="2" />
        <rect x="-12" y="-5" width="14" height="52" rx="4" fill="#dc2626" />
        <rect x="134" y="3" width="16" height="36" rx="4" fill="#9ca3af" />
      </g>
    </svg>
  );
}

export function ProductVisual({
  src,
  alt,
  brand,
  className = '',
  compact = false,
  onImageError,
  onImageLoad,
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  // Critical: reset error state whenever src changes (e.g. live admin edit)
  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (src.startsWith('svg:')) {
    return (
      <div className={`relative overflow-hidden bg-[#111419] ${className}`}>
        <StudioSvgPart kind={src} />
      </div>
    );
  }

  if (imgError || !src.trim()) {
    return (
      <div
        data-testid="product-visual-placeholder"
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#191E26] via-[#13171D] to-[#0D1015] text-center ${
          compact ? 'p-1.5' : 'p-5'
        } ${className}`}
      >
        {brand && !compact && (
          <span className="font-mono-num text-[11px] font-bold tracking-wider text-orange-400">
            {brand}
          </span>
        )}
        <span
          className={`font-semibold text-zinc-200 ${
            compact
              ? 'line-clamp-2 text-[10px] leading-tight'
              : 'mt-1.5 line-clamp-3 max-w-[85%] text-sm leading-snug'
          }`}
        >
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-[#111419] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onLoad={() => {
          setImgError(false);
          onImageLoad?.();
        }}
        onError={() => {
          setImgError(true);
          onImageError?.();
        }}
        className={`h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03] ${
          compact ? 'p-0.5' : 'p-1.5'
        }`}
      />
    </div>
  );
}
