import React, {useMemo, useState} from 'react';
import {BookOpen, Search, X} from 'lucide-react';
import {normalizeArabic, quranDataService} from '../services/quranDataService';
import {AyahRecord, JuzInfo, SurahInfo} from '../types/quran';
import {EightPointStarMedallion} from './IslamicOrnament';

type IndexTab = 'surahs' | 'juzs' | 'pages' | 'ayahs';

interface IndexSearchViewProps {
  surahs: SurahInfo[];
  juzList: JuzInfo[];
  onNavigateToPage: (page: number) => void;
  onNavigateToAyah: (ayah: AyahRecord) => void;
}

export const IndexSearchView: React.FC<IndexSearchViewProps> = ({
  surahs,
  juzList,
  onNavigateToPage,
  onNavigateToAyah,
}) => {
  const [tab, setTab] = useState<IndexTab>('surahs');
  const [query, setQuery] = useState('');

  const numericQuery = useMemo(() => {
    const cleaned = query
      .replace(/صفحة|صفحه|الجزء|جزء|سورة|سوره/g, '')
      .trim();
    const num = Number.parseInt(cleaned, 10);
    return Number.isFinite(num) ? num : null;
  }, [query]);

  const filteredSurahs = useMemo(() => {
    if (!query.trim()) return surahs;
    const norm = normalizeArabic(query);
    return surahs.filter(
      (s) =>
        (numericQuery !== null && s.number === numericQuery) ||
        normalizeArabic(s.name).includes(norm)
    );
  }, [surahs, query, numericQuery]);

  const filteredJuzs = useMemo(() => {
    if (!query.trim()) return juzList;
    const norm = normalizeArabic(query);
    return juzList.filter(
      (j) =>
        (numericQuery !== null && j.number === numericQuery) ||
        normalizeArabic(j.arabicName).includes(norm)
    );
  }, [juzList, query, numericQuery]);

  const filteredPages = useMemo(() => {
    if (numericQuery !== null && numericQuery >= 1 && numericQuery <= 604) {
      return [numericQuery];
    }
    return Array.from({length: 604}, (_, i) => i + 1);
  }, [numericQuery]);

  const verseResults = useMemo(() => {
    if (query.trim().length < 2) return [];
    return quranDataService.searchAyahs(query, 80);
  }, [query]);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="space-y-1">
        <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[var(--mushaf-ink)]">
          فهرس المصحف الشريف والبحث الشامل
        </h2>
        <p className="text-sm text-[var(--mushaf-secondary-ink)]">
          تصفح جميع السور الـ 114 والأجزاء الـ 30 والصفحات الـ 604، أو ابحث عن أي آية في القرآن الكريم.
        </p>
      </div>

      {/* Smart Multi-Search Input */}
      <div className="relative">
        <Search className="w-5 h-5 absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--mushaf-secondary-ink)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم السورة، رقمها، الجزء، رقم الصفحة (1-604)، أو كلمات من آية..."
          className="w-full min-h-[48px] pr-11 pl-11 rounded-xl bg-[var(--mushaf-surface)] border border-[var(--mushaf-gold)]/45 text-sm sm:text-base focus:outline-none focus:border-[var(--mushaf-primary)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="مسح البحث"
            className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Page Jump Suggestion */}
      {numericQuery !== null && numericQuery >= 1 && numericQuery <= 604 && (
        <button
          type="button"
          onClick={() => onNavigateToPage(numericQuery)}
          className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[var(--mushaf-primary-container)]/65 border border-[var(--mushaf-primary)]/40 flex items-center justify-between text-right hover:opacity-90 transition-opacity"
        >
          <span className="text-sm font-bold text-[var(--mushaf-ink)]">
            انتقال مباشر إلى الصفحة {numericQuery}
          </span>
          <BookOpen className="w-4 h-4 text-[var(--mushaf-primary)]" />
        </button>
      )}

      {/* Segmented Tabs */}
      <div className="flex gap-1.5 p-1.5 rounded-xl bg-[var(--mushaf-surface)] border border-[var(--mushaf-outline)]/60 overflow-x-auto">
        {[
          {id: 'surahs' as IndexTab, label: `السور (${filteredSurahs.length})`},
          {id: 'juzs' as IndexTab, label: `الأجزاء (${filteredJuzs.length})`},
          {id: 'pages' as IndexTab, label: 'الصفحات (604)'},
          {id: 'ayahs' as IndexTab, label: `الآيات${verseResults.length ? ` (${verseResults.length})` : ''}`},
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 min-w-[96px] min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              tab === item.id
                ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)]'
                : 'text-[var(--mushaf-secondary-ink)] hover:text-[var(--mushaf-ink)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'surahs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredSurahs.map((surah) => (
            <button
              key={surah.number}
              type="button"
              onClick={() => onNavigateToPage(surah.startPage)}
              className="w-full min-h-[68px] p-3.5 rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] hover:bg-[var(--mushaf-surface-variant)]/55 flex items-center justify-between gap-3 text-right transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <EightPointStarMedallion text={surah.number} size={42} />
                <div className="min-w-0">
                  <p className="font-amiri text-xl font-bold text-[var(--mushaf-ink)] truncate">
                    {surah.name}
                  </p>
                  <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
                    {surah.isMeccan ? 'مكية' : 'مدنية'} · {surah.ayahCount} آية
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[var(--mushaf-primary)] tabular-nums shrink-0">
                ص {surah.startPage}
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === 'juzs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredJuzs.map((juz) => (
            <button
              key={juz.number}
              type="button"
              onClick={() => onNavigateToPage(juz.startPage)}
              className="w-full min-h-[68px] p-3.5 rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] hover:bg-[var(--mushaf-surface-variant)]/55 flex items-center justify-between gap-3 text-right transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <EightPointStarMedallion text={juz.number} size={42} />
                <div className="min-w-0">
                  <p className="font-amiri text-xl font-bold text-[var(--mushaf-ink)] truncate">
                    {juz.arabicName}
                  </p>
                  <p className="text-xs text-[var(--mushaf-secondary-ink)] truncate tabular-nums">
                    يبدأ من {quranDataService.getSurahName(juz.startSurah)} · آية {juz.startAyah}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[var(--mushaf-primary)] tabular-nums shrink-0">
                ص {juz.startPage}
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === 'pages' && (
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
          {filteredPages.map((pg) => (
            <button
              key={pg}
              type="button"
              onClick={() => onNavigateToPage(pg)}
              className="min-h-[48px] rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] hover:bg-[var(--mushaf-primary)] hover:text-[var(--mushaf-primary-fg)] text-sm font-bold tabular-nums transition-colors"
            >
              {pg}
            </button>
          ))}
        </div>
      )}

      {tab === 'ayahs' && (
        <div className="space-y-3">
          {query.trim().length < 2 ? (
            <div className="rounded-2xl border border-[var(--mushaf-outline)]/60 bg-[var(--mushaf-surface)] p-8 text-center text-sm text-[var(--mushaf-secondary-ink)]">
              اكتب كلمتين أو جزءاً من آية في مربع البحث بالأعلى للوصول الفوري إلى الآيات في كامل المصحف.
            </div>
          ) : verseResults.length === 0 ? (
            <div className="rounded-2xl border border-[var(--mushaf-outline)]/60 bg-[var(--mushaf-surface)] p-8 text-center text-sm text-[var(--mushaf-secondary-ink)]">
              لم يتم العثور على آيات مطابقة لـ «{query}».
            </div>
          ) : (
            verseResults.map((ayah) => (
              <button
                key={ayah.globalNumber}
                type="button"
                onClick={() => onNavigateToAyah(ayah)}
                className="w-full p-4 rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] hover:bg-[var(--mushaf-surface-variant)]/55 text-right space-y-2 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-[var(--mushaf-primary)]">
                    {quranDataService.getSurahName(ayah.surah)} · الآية {ayah.ayah}
                  </span>
                  <span className="text-[var(--mushaf-secondary-ink)] tabular-nums">
                    الصفحة {ayah.page}
                  </span>
                </div>
                <p className="font-scheherazade text-xl leading-loose text-[var(--mushaf-ink)]">
                  ﴿ {ayah.textUthmani} ﴾
                </p>
              </button>
            ))
          )}
        </div>
      )}
    </section>
  );
};
