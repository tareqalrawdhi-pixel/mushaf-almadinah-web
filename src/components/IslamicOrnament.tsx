import React from 'react';
import {PageFrameStyle} from '../types/quran';

export const EightPointStarMedallion: React.FC<{
  text: string | number;
  size?: number;
}> = ({text, size = 40}) => (
  <div
    className="relative inline-flex items-center justify-center shrink-0 select-none"
    style={{width: size, height: size}}
  >
    <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        fill="var(--mushaf-gold)"
        fillOpacity="0.12"
        stroke="var(--mushaf-gold)"
        strokeWidth="1.5"
      />
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        transform="rotate(45 24 24)"
        fill="var(--mushaf-gold)"
        fillOpacity="0.12"
        stroke="var(--mushaf-gold)"
        strokeWidth="1.5"
      />
      <circle
        cx="24"
        cy="24"
        r="11"
        fill="none"
        stroke="var(--mushaf-gold)"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums text-[var(--mushaf-ink)]">
      {text}
    </span>
  </div>
);

export const SurahOrnamentalBanner: React.FC<{
  surahName: string;
  subtitle?: string;
}> = ({surahName, subtitle}) => (
  <div className="w-full rounded-xl border border-[var(--mushaf-gold)]/55 bg-[var(--mushaf-gold-container)]/45 px-4 py-3 flex items-center justify-between gap-4 my-3">
    <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0 text-[var(--mushaf-gold)]" aria-hidden="true">
      <polygon
        points="14,2 18,10 26,14 18,18 14,26 10,18 2,14 10,10"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <circle cx="14" cy="14" r="2.2" fill="currentColor" />
    </svg>
    <div className="text-center min-w-0">
      <h3 className="font-amiri text-xl sm:text-2xl font-bold text-[var(--mushaf-ink)] truncate">
        {surahName}
      </h3>
      {subtitle && (
        <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums mt-0.5">{subtitle}</p>
      )}
    </div>
    <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0 text-[var(--mushaf-gold)]" aria-hidden="true">
      <polygon
        points="14,2 18,10 26,14 18,18 14,26 10,18 2,14 10,10"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <circle cx="14" cy="14" r="2.2" fill="currentColor" />
    </svg>
  </div>
);

export const MushafPageFrame: React.FC<{
  frameStyle: PageFrameStyle;
  children: React.ReactNode;
}> = ({frameStyle, children}) => {
  if (frameStyle === 'none') {
    return <div className="relative w-full">{children}</div>;
  }

  const isClassic = frameStyle === 'classic_ornate';

  return (
    <div
      className={`relative w-full rounded-xl transition-all ${
        isClassic
          ? 'p-3 sm:p-5 border-2 border-[var(--mushaf-gold)]/75 bg-[var(--mushaf-surface)]/45 shadow-sm'
          : 'p-1.5 sm:p-2.5 border border-[var(--mushaf-gold)]/60 bg-[var(--mushaf-surface)]/25'
      }`}
    >
      <div
        className={`relative rounded-lg ${
          isClassic
            ? 'p-2 sm:p-3 border border-[var(--mushaf-gold)]/45'
            : 'p-1 border border-[var(--mushaf-gold)]/30'
        }`}
      >
        {isClassic && (
          <>
            <span className="pointer-events-none absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-[var(--mushaf-gold)]" />
            <span className="pointer-events-none absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-[var(--mushaf-gold)]" />
            <span className="pointer-events-none absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-[var(--mushaf-gold)]" />
            <span className="pointer-events-none absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-[var(--mushaf-gold)]" />
          </>
        )}
        {children}
      </div>
    </div>
  );
};
