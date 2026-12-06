import React, {useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  ListMusic,
  Moon,
  Pause,
  Play,
  Repeat,
  Search,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Sun,
  User,
} from 'lucide-react';
import {
  MUSHAF_PAGE_HEIGHT,
  MUSHAF_PAGE_WIDTH,
  getReciterById,
} from '../data/catalogs';
import {quranDataService} from '../services/quranDataService';
import {
  AyahBound,
  AyahRecord,
  BookmarkItem,
  PageFrameStyle,
  PlaybackState,
  ReadingDisplayMode,
  ReadingThemeMode,
  SurahInfo,
  UserPreferences,
} from '../types/quran';
import {MushafPageFrame, SurahOrnamentalBanner} from './IslamicOrnament';

interface MushafReaderViewProps {
  currentPage: number;
  preferences: UserPreferences;
  playbackState: PlaybackState;
  bookmarks: BookmarkItem[];
  downloadedSurahNumbers: Set<number>;
  selectedAyah: AyahRecord | null;
  onChangePage: (page: number) => void;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onSelectAyah: (ayah: AyahRecord) => void;
  onOpenIndex: () => void;
  onOpenBookmarks: () => void;
  onRequestAddBookmark: (page: number, surah: number, ayah: number) => void;
  onOpenReciterPicker: () => void;
  onOpenSurahAudioPicker: () => void;
  onOpenRepeatModal: () => void;
  onTogglePlayPause: () => void;
  onSkipPrevAyah: () => void;
  onSkipNextAyah: () => void;
  onSkipPrevSurah: () => void;
  onSkipNextSurah: () => void;
  onStopPlayback: () => void;
}

export const MushafReaderView: React.FC<MushafReaderViewProps> = ({
  currentPage,
  preferences,
  playbackState,
  bookmarks,
  downloadedSurahNumbers,
  selectedAyah,
  onChangePage,
  onUpdatePrefs,
  onSelectAyah,
  onOpenIndex,
  onOpenBookmarks,
  onRequestAddBookmark,
  onOpenReciterPicker,
  onOpenSurahAudioPicker,
  onOpenRepeatModal,
  onTogglePlayPause,
  onSkipPrevAyah,
  onSkipNextAyah,
  onSkipPrevSurah,
  onSkipNextSurah,
  onStopPlayback,
}) => {
  const [bounds, setBounds] = useState<AyahBound[]>([]);
  const [pageInput, setPageInput] = useState(String(currentPage));
  const [showAppearancePanel, setShowAppearancePanel] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [divisionToast, setDivisionToast] = useState<string | null>(null);

  useEffect(() => {
    setPageInput(String(currentPage));
    setImageError(false);
    let active = true;
    quranDataService.getBoundsForPage(currentPage).then((res) => {
      if (active) setBounds(res);
    });

    const milestone = quranDataService.getPageDivisionMilestone(currentPage);
    if (milestone) {
      setDivisionToast(milestone);
      const t = window.setTimeout(() => setDivisionToast(null), 2400);
      return () => {
        active = false;
        window.clearTimeout(t);
      };
    }
    setDivisionToast(null);
    return () => {
      active = false;
    };
  }, [currentPage]);

  // Keyboard navigation in RTL: ArrowLeft advances page (+1), ArrowRight goes back (-1)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft') {
        if (currentPage < 604) onChangePage(currentPage + 1);
      } else if (e.key === 'ArrowRight') {
        if (currentPage > 1) onChangePage(currentPage - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentPage, onChangePage]);

  const pageAyahs = useMemo(() => quranDataService.getAyahsForPage(currentPage), [currentPage]);

  const primarySurah = pageAyahs[0]?.surah ?? 1;
  const primarySurahName = quranDataService.getSurahName(primarySurah);
  const juzNumber = pageAyahs[0]?.juz ?? 1;
  const isBookmarked = useMemo(
    () => bookmarks.some((b) => b.page === currentPage),
    [bookmarks, currentPage]
  );

  const activeHighlightKey = useMemo(() => {
    if (playbackState.hasActiveQueue && playbackState.currentPage === currentPage) {
      return `${playbackState.currentSurah}:${playbackState.currentAyah}`;
    }
    if (selectedAyah && selectedAyah.page === currentPage) {
      return `${selectedAyah.surah}:${selectedAyah.ayah}`;
    }
    return null;
  }, [playbackState, selectedAyah, currentPage]);

  const groupedFlexibleAyahs = useMemo(() => {
    const groups: Array<{surah: number; ayahs: AyahRecord[]}> = [];
    for (const a of pageAyahs) {
      const last = groups[groups.length - 1];
      if (!last || last.surah !== a.surah) {
        groups.push({surah: a.surah, ayahs: [a]});
      } else {
        last.ayahs.push(a);
      }
    }
    return groups;
  }, [pageAyahs]);

  const activeReciter = getReciterById(preferences.selectedReciterId);
  const isOfflineSource =
    playbackState.hasActiveQueue && playbackState.isPlayingOffline !== null
      ? playbackState.isPlayingOffline
      : downloadedSurahNumbers.has(primarySurah);

  const pageFilterClass =
    preferences.themeMode === 'night'
      ? 'mushaf-page-night'
      : preferences.themeMode === 'sepia'
        ? 'mushaf-page-sepia'
        : 'mushaf-page-parchment';

  const handleJumpPage = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(pageInput, 10);
    if (Number.isFinite(num)) {
      onChangePage(Math.min(604, Math.max(1, num)));
    }
  };

  const handleBoundClick = (bound: AyahBound) => {
    const record = quranDataService.getAyah(bound.surah, bound.ayah);
    if (record) onSelectAyah(record);
  };

  const nextPage = () => {
    if (currentPage < 604) onChangePage(currentPage + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) onChangePage(currentPage - 1);
  };

  const repeatLabel = useMemo(() => {
    if (
      playbackState.repeatScope === 'continuous' &&
      playbackState.ayahRepeatCount === 1
    ) {
      return 'التكرار';
    }
    const parts: string[] = [];
    if (playbackState.repeatScope === 'page') {
      parts.push(
        playbackState.scopeRepeatCount === 0
          ? 'صفحة ∞'
          : `صفحة ×${playbackState.scopeRepeatCount}`
      );
    } else if (playbackState.repeatScope === 'surah') {
      parts.push(
        playbackState.scopeRepeatCount === 0
          ? 'سورة ∞'
          : `سورة ×${playbackState.scopeRepeatCount}`
      );
    }
    if (playbackState.ayahRepeatCount === 0) parts.push('آية ∞');
    else if (playbackState.ayahRepeatCount > 1) parts.push(`آية ×${playbackState.ayahRepeatCount}`);
    return parts.join(' · ');
  }, [playbackState]);

  const handleThemeCycle = () => {
    const order: ReadingThemeMode[] = ['sepia', 'parchment', 'night'];
    const idx = order.indexOf(preferences.themeMode);
    onUpdatePrefs({themeMode: order[(idx + 1) % order.length]});
  };

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Reader Control Strip */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)]/95 px-3 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenIndex}
            className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--mushaf-outline)]/70 hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            <Search className="w-4 h-4 text-[var(--mushaf-primary)]" />
            <span>الفهرس والبحث</span>
          </button>

          <button
            type="button"
            onClick={onOpenBookmarks}
            className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--mushaf-outline)]/70 hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
          >
            <Bookmark className="w-4 h-4 text-[var(--mushaf-gold)]" />
            <span className="hidden sm:inline">العلامات والملاحظات</span>
          </button>
        </div>

        <div className="text-center flex-1 min-w-[160px]">
          <h2 className="font-amiri text-xl sm:text-2xl font-bold text-[var(--mushaf-ink)] truncate">
            {primarySurahName}
          </h2>
          <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
            الجزء {juzNumber} · الصفحة {currentPage} من 604
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const first = pageAyahs[0];
              onRequestAddBookmark(currentPage, first?.surah ?? primarySurah, first?.ayah ?? 1);
            }}
            aria-label="إضافة علامة مرجعية"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--mushaf-outline)]/70 hover:bg-[var(--mushaf-surface-variant)]"
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-5 h-5 text-[var(--mushaf-gold)]" />
            ) : (
              <Bookmark className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleThemeCycle}
            aria-label="تبديل نمط القراءة"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--mushaf-outline)]/70 hover:bg-[var(--mushaf-surface-variant)]"
          >
            {preferences.themeMode === 'night' ? (
              <Sun className="w-5 h-5 text-[var(--mushaf-gold)]" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowAppearancePanel((v) => !v)}
            aria-label="إعدادات العرض والخط"
            className={`min-h-[44px] px-3 py-2 rounded-lg border inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap ${
              showAppearancePanel
                ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                : 'border-[var(--mushaf-outline)]/70 hover:bg-[var(--mushaf-surface-variant)]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">العرض والخط</span>
          </button>
        </div>
      </div>

      {/* Expandable Appearance & Display Panel */}
      {showAppearancePanel && (
        <div className="rounded-2xl border border-[var(--mushaf-gold)]/40 bg-[var(--mushaf-surface)] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <p className="text-xs font-bold text-[var(--mushaf-secondary-ink)] mb-2">
              نمط الألوان المريح للعين
            </p>
            <div className="flex gap-2">
              {[
                {id: 'sepia' as ReadingThemeMode, label: 'دافئ', swatch: '#EFE3C8'},
                {id: 'parchment' as ReadingThemeMode, label: 'ورقي', swatch: '#FAF6EE'},
                {id: 'night' as ReadingThemeMode, label: 'ليلي', swatch: '#0E1412'},
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdatePrefs({themeMode: t.id})}
                  className={`flex-1 min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-2 ${
                    preferences.themeMode === t.id
                      ? 'bg-[var(--mushaf-primary-container)] border-[var(--mushaf-primary)] text-[var(--mushaf-ink)]'
                      : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-[var(--mushaf-gold)]"
                    style={{backgroundColor: t.swatch}}
                  />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[var(--mushaf-secondary-ink)] mb-2">
              وضع عرض المصحف
            </p>
            <div className="flex gap-2">
              {[
                {id: 'official_pages' as ReadingDisplayMode, label: 'الصفحات الرسمية'},
                {id: 'flexible_text' as ReadingDisplayMode, label: 'النص المرن'},
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onUpdatePrefs({displayMode: m.id})}
                  className={`flex-1 min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold ${
                    preferences.displayMode === m.id
                      ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                      : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[var(--mushaf-secondary-ink)] mb-2">
              {preferences.displayMode === 'flexible_text'
                ? `حجم الخط المرن (${preferences.flexibleFontSizePx}px)`
                : 'برواز صفحة المصحف'}
            </p>
            {preferences.displayMode === 'flexible_text' ? (
              <div className="flex items-center gap-3 min-h-[42px]">
                <input
                  type="range"
                  min={18}
                  max={38}
                  value={preferences.flexibleFontSizePx}
                  onChange={(e) =>
                    onUpdatePrefs({flexibleFontSizePx: Number.parseInt(e.target.value, 10)})
                  }
                  className="w-full accent-[var(--mushaf-primary)]"
                />
              </div>
            ) : (
              <div className="flex gap-2">
                {[
                  {id: 'none' as PageFrameStyle, label: 'بدون'},
                  {id: 'slim_ornate' as PageFrameStyle, label: 'نحيف'},
                  {id: 'classic_ornate' as PageFrameStyle, label: 'فاخر'},
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onUpdatePrefs({pageFrameStyle: f.id})}
                    className={`flex-1 min-h-[42px] px-2 py-2 rounded-lg border text-xs font-semibold ${
                      preferences.pageFrameStyle === f.id
                        ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                        : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Mushaf Page Viewport + Side Pagination Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
        <div className="relative flex flex-col items-center">
          {/* Division Milestone Floating Hint */}
          {divisionToast && (
            <div className="mb-3 px-6 py-2 rounded-xl bg-[var(--mushaf-gold-container)]/90 border border-[var(--mushaf-gold)]/60 text-[var(--mushaf-primary)] font-amiri text-lg font-bold shadow-sm">
              {divisionToast}
            </div>
          )}

          <div className="w-full max-w-[660px] mx-auto">
            <MushafPageFrame frameStyle={preferences.pageFrameStyle}>
              {preferences.displayMode === 'official_pages' ? (
                <div className="relative w-full overflow-hidden rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)]/45">
                  {!imageError ? (
                    <>
                      <img
                        src={`/api/pages/${currentPage}`}
                        alt={`صفحة ${currentPage} من مصحف المدينة المنورة`}
                        referrerPolicy="no-referrer"
                        onError={() => setImageError(true)}
                        className={`w-full h-auto block select-none ${pageFilterClass}`}
                      />
                      {/* Interactive SVG Bounding Box Overlay */}
                      <svg
                        viewBox={`0 0 ${MUSHAF_PAGE_WIDTH} ${MUSHAF_PAGE_HEIGHT}`}
                        className="absolute inset-0 w-full h-full"
                        aria-label="تحديد الآيات التفاعلي"
                      >
                        {bounds.map((b, idx) => {
                          const key = `${b.surah}:${b.ayah}`;
                          const isHighlighted = activeHighlightKey === key;
                          return (
                            <rect
                              key={`${key}-${idx}`}
                              x={b.minX}
                              y={b.minY}
                              width={Math.max(10, b.maxX - b.minX)}
                              height={Math.max(10, b.maxY - b.minY)}
                              rx={8}
                              onClick={() => handleBoundClick(b)}
                              className="cursor-pointer transition-colors"
                              fill={
                                isHighlighted
                                  ? 'var(--mushaf-highlight-fill)'
                                  : 'transparent'
                              }
                              stroke={
                                isHighlighted ? 'var(--mushaf-gold)' : 'transparent'
                              }
                              strokeWidth={isHighlighted ? 2.2 : 0}
                            />
                          );
                        })}
                      </svg>
                    </>
                  ) : (
                    /* Fallback to crisp Uthmani text if official page PNG fails */
                    <div className="p-6 text-right space-y-4">
                      <p className="text-xs text-[var(--mushaf-secondary-ink)] text-center">
                        تم التبديل تلقائياً إلى النص العثماني لهذه الصفحة
                      </p>
                      {groupedFlexibleAyahs.map((grp) => (
                        <div key={grp.surah}>
                          {grp.ayahs[0]?.ayah === 1 && (
                            <SurahOrnamentalBanner
                              surahName={quranDataService.getSurahName(grp.surah)}
                              subtitle={`الصفحة ${currentPage}`}
                            />
                          )}
                          <p className="font-scheherazade text-2xl leading-[2.2] text-[var(--mushaf-ink)]">
                            {grp.ayahs.map((a) => (
                              <span
                                key={a.globalNumber}
                                onClick={() => onSelectAyah(a)}
                                className={`cursor-pointer rounded px-1 transition-colors hover:bg-[var(--mushaf-highlight-fill)] ${
                                  activeHighlightKey === `${a.surah}:${a.ayah}`
                                    ? 'bg-[var(--mushaf-highlight-fill)]'
                                    : ''
                                }`}
                              >
                                {a.textUthmani}{' '}
                                <span className="text-[var(--mushaf-gold)] font-amiri text-lg">
                                  ﴿{a.ayah}﴾
                                </span>{' '}
                              </span>
                            ))}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Flexible Text Mode */
                <div className="w-full rounded-xl border border-[var(--mushaf-gold)]/45 bg-[var(--mushaf-bg)] px-5 sm:px-8 py-6 space-y-5">
                  {groupedFlexibleAyahs.map((grp) => (
                    <div key={grp.surah} className="space-y-3">
                      {grp.ayahs[0]?.ayah === 1 && (
                        <>
                          <SurahOrnamentalBanner
                            surahName={quranDataService.getSurahName(grp.surah)}
                            subtitle={`الصفحة ${currentPage} · ${grp.ayahs.length} آيات`}
                          />
                          {grp.surah !== 1 && grp.surah !== 9 && (
                            <p className="font-scheherazade text-center text-2xl text-[var(--mushaf-primary)] py-1">
                              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                            </p>
                          )}
                        </>
                      )}
                      <div
                        className="font-scheherazade text-justify text-[var(--mushaf-ink)]"
                        style={{
                          fontSize: `${preferences.flexibleFontSizePx}px`,
                          lineHeight: 2.15,
                        }}
                      >
                        {grp.ayahs.map((a) => {
                          const isHighlighted = activeHighlightKey === `${a.surah}:${a.ayah}`;
                          return (
                            <span
                              key={a.globalNumber}
                              onClick={() => onSelectAyah(a)}
                              className={`cursor-pointer rounded-md px-1 transition-colors hover:bg-[var(--mushaf-highlight-fill)] ${
                                isHighlighted
                                  ? 'bg-[var(--mushaf-highlight-fill)] ring-1 ring-[var(--mushaf-gold)]'
                                  : ''
                              }`}
                            >
                              {a.textUthmani}{' '}
                              <span className="inline-block text-[var(--mushaf-gold)] font-amiri text-[0.8em] mx-0.5 tabular-nums">
                                ﴿{a.ayah}﴾
                              </span>
                              {a.hasSajda && (
                                <span
                                  title="موضع سجدة"
                                  className="inline-block text-[var(--mushaf-primary)] text-[0.75em] mx-0.5"
                                >
                                  ۩
                                </span>
                              )}{' '}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </MushafPageFrame>

            {/* Page Navigation Footer */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--mushaf-outline)]/60 bg-[var(--mushaf-surface)] px-4 py-2.5">
              <button
                type="button"
                onClick={prevPage}
                disabled={currentPage <= 1}
                className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-1.5 text-sm font-semibold disabled:opacity-40 whitespace-nowrap"
              >
                <ChevronRight className="w-4 h-4" />
                <span>الصفحة السابقة</span>
              </button>

              <form onSubmit={handleJumpPage} className="flex items-center gap-2">
                <label htmlFor="mushaf-page-jump" className="text-xs text-[var(--mushaf-secondary-ink)]">
                  صفحة
                </label>
                <input
                  id="mushaf-page-jump"
                  type="number"
                  min={1}
                  max={604}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  className="w-16 min-h-[38px] px-2 text-center rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm font-bold tabular-nums"
                />
                <button
                  type="submit"
                  className="min-h-[38px] px-3 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] text-xs font-semibold"
                >
                  انتقال
                </button>
              </form>

              <button
                type="button"
                onClick={nextPage}
                disabled={currentPage >= 604}
                className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-1.5 text-sm font-semibold disabled:opacity-40 whitespace-nowrap"
              >
                <span>الصفحة التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Side Panel: Audio Player, Page Ayahs Quick Inspector & Tips */}
        <aside className="space-y-4 lg:sticky lg:top-20">
          {/* Audio Recitation Dock */}
          <div className="rounded-2xl border border-[var(--mushaf-gold)]/45 bg-[var(--mushaf-surface)] p-4 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={onOpenReciterPicker}
                className="text-right flex-1 min-w-0 rounded-lg p-1.5 -m-1.5 hover:bg-[var(--mushaf-surface-variant)]/60 transition-colors"
              >
                <p className="font-bold text-sm text-[var(--mushaf-ink)] truncate">
                  {playbackState.hasActiveQueue
                    ? `${playbackState.currentSurahName} · آية ${playbackState.currentAyah}`
                    : `${primarySurahName} · صفحة ${currentPage}`}
                </p>
                <p className="text-xs text-[var(--mushaf-secondary-ink)] mt-0.5 flex items-center gap-1.5 truncate">
                  <User className="w-3.5 h-3.5 text-[var(--mushaf-primary)] shrink-0" />
                  <span className="truncate">{activeReciter.arabicName}</span>
                </p>
                <p className="text-[11px] text-[var(--mushaf-primary)] mt-0.5">
                  {isOfflineSource ? 'مصدر التشغيل: محفوظ أوفلاين' : 'مصدر التشغيل: بث مباشر'}
                </p>
              </button>

              <button
                type="button"
                onClick={onOpenSurahAudioPicker}
                title="قائمة 114 سورة"
                className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-1 text-xs font-semibold shrink-0"
              >
                <ListMusic className="w-4 h-4 text-[var(--mushaf-primary)]" />
                <span>السور</span>
              </button>
            </div>

            {playbackState.errorMessage && (
              <p className="text-xs text-red-700 dark:text-red-300 bg-red-500/10 rounded-lg px-3 py-2">
                {playbackState.errorMessage}
              </p>
            )}

            {/* Playback Buttons */}
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={onSkipPrevSurah}
                title="السورة السابقة"
                aria-label="السورة السابقة"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onSkipPrevAyah}
                title="الآية السابقة"
                aria-label="الآية السابقة"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onTogglePlayPause}
                aria-label={playbackState.isPlaying ? 'إيقاف مؤقت' : 'تشغيل التلاوة'}
                className="min-w-[52px] min-h-[52px] rounded-full bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center justify-center shadow-md"
              >
                {playbackState.isBuffering ? (
                  <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : playbackState.isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 mr-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onSkipNextAyah}
                title="الآية التالية"
                aria-label="الآية التالية"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onSkipNextSurah}
                title="السورة التالية"
                aria-label="السورة التالية"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
              >
                <SkipBack className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1 border-t border-[var(--mushaf-outline)]/45">
              <button
                type="button"
                onClick={onOpenRepeatModal}
                className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  playbackState.repeatScope !== 'continuous' || playbackState.ayahRepeatCount !== 1
                    ? 'bg-[var(--mushaf-primary-container)] border-[var(--mushaf-primary)] text-[var(--mushaf-ink)]'
                    : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span className="truncate">{repeatLabel}</span>
              </button>

              {playbackState.hasActiveQueue && (
                <button
                  type="button"
                  onClick={onStopPlayback}
                  aria-label="إيقاف التلاوة"
                  className="min-w-[40px] min-h-[40px] rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center justify-center"
                >
                  <Square className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Ayah List for Current Page (great for quick Tafsir/Play access) */}
          <div className="rounded-2xl border border-[var(--mushaf-outline)]/70 bg-[var(--mushaf-surface)] p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[var(--mushaf-primary)]" />
                <span>آيات الصفحة ({pageAyahs.length})</span>
              </h3>
              <span className="text-xs text-[var(--mushaf-secondary-ink)]">اضغط على أي آية</span>
            </div>

            <div className="max-h-[300px] overflow-y-auto divide-y divide-[var(--mushaf-outline)]/35">
              {pageAyahs.map((ayah) => {
                const isHighlighted = activeHighlightKey === `${ayah.surah}:${ayah.ayah}`;
                return (
                  <button
                    key={ayah.globalNumber}
                    type="button"
                    onClick={() => onSelectAyah(ayah)}
                    className={`w-full py-2.5 px-2 text-right transition-colors rounded-md ${
                      isHighlighted
                        ? 'bg-[var(--mushaf-highlight-fill)]'
                        : 'hover:bg-[var(--mushaf-surface-variant)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-[var(--mushaf-primary)] font-semibold mb-1">
                      <span>{quranDataService.getSurahName(ayah.surah)}</span>
                      <span className="tabular-nums">آية {ayah.ayah}</span>
                    </div>
                    <p className="font-scheherazade text-base leading-relaxed line-clamp-2 text-[var(--mushaf-ink)]">
                      {ayah.textUthmani}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
