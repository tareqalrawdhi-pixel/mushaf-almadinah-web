import React, {useMemo, useRef, useState} from 'react';
import {
  CheckCircle2,
  Download,
  Heart,
  Play,
  Search,
  Trash2,
  Users,
  WifiOff,
} from 'lucide-react';
import {getReciterById} from '../data/catalogs';
import {
  deleteAllForReciterFromCache,
  deleteSurahFromCache,
  downloadSurahToCache,
  formatBytesArabic,
} from '../services/audioCacheService';
import {quranDataService} from '../services/quranDataService';
import {DownloadedSurahRecord, JuzInfo, SurahInfo} from '../types/quran';
import {EightPointStarMedallion} from './IslamicOrnament';

interface DownloadsAudioViewProps {
  surahs: SurahInfo[];
  juzList: JuzInfo[];
  selectedReciterId: string;
  favoriteReciterIds: string[];
  offlineOnlyPlayback: boolean;
  downloadedRecords: DownloadedSurahRecord[];
  onOpenReciterPicker: () => void;
  onToggleFavoriteReciter: (reciterId: string) => void;
  onToggleOfflineOnly: (value: boolean) => void;
  onPlaySurah: (surahNumber: number) => void;
  onRefreshDownloads: () => void;
  onNotify: (msg: string) => void;
}

export const DownloadsAudioView: React.FC<DownloadsAudioViewProps> = ({
  surahs,
  juzList,
  selectedReciterId,
  favoriteReciterIds,
  offlineOnlyPlayback,
  downloadedRecords,
  onOpenReciterPicker,
  onToggleFavoriteReciter,
  onToggleOfflineOnly,
  onPlaySurah,
  onRefreshDownloads,
  onNotify,
}) => {
  const [tab, setTab] = useState<'surahs' | 'juzs' | 'full'>('surahs');
  const [query, setQuery] = useState('');
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [progress, setProgress] = useState<{done: number; total: number}>({done: 0, total: 0});
  const abortRef = useRef<AbortController | null>(null);

  const reciter = getReciterById(selectedReciterId);
  const isFav = favoriteReciterIds.includes(selectedReciterId);

  const reciterDownloads = useMemo(
    () => downloadedRecords.filter((d) => d.reciterId === selectedReciterId),
    [downloadedRecords, selectedReciterId]
  );

  const downloadedMap = useMemo(() => {
    const map = new Map<number, DownloadedSurahRecord>();
    for (const item of reciterDownloads) map.set(item.surahNumber, item);
    return map;
  }, [reciterDownloads]);

  const totalBytesForReciter = useMemo(
    () => reciterDownloads.reduce((acc, item) => acc + item.totalBytes, 0),
    [reciterDownloads]
  );

  const filteredSurahs = useMemo(() => {
    const q = query.trim();
    if (!q) return surahs;
    const num = Number.parseInt(q, 10);
    return surahs.filter(
      (s) => (Number.isFinite(num) && s.number === num) || s.name.includes(q)
    );
  }, [surahs, query]);

  const handleDownloadSurah = async (surah: SurahInfo) => {
    if (downloadingKey) return;
    const ayahs = quranDataService.getAyahsForSurah(surah.number);
    if (ayahs.length === 0) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setDownloadingKey(`surah-${surah.number}`);
    setProgress({done: 0, total: ayahs.length});

    try {
      await downloadSurahToCache(
        selectedReciterId,
        surah.number,
        ayahs,
        (done, total) => setProgress({done, total}),
        controller.signal
      );
      onRefreshDownloads();
      onNotify(`تم حفظ ${surah.name} للاستماع بدون إنترنت`);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        onNotify(`تعذر تنزيل ${surah.name}`);
      }
    } finally {
      setDownloadingKey(null);
      abortRef.current = null;
    }
  };

  const handleDownloadJuz = async (juz: JuzInfo) => {
    if (downloadingKey) return;
    const juzAyahs = quranDataService.allAyahs.filter((a) => a.juz === juz.number);
    const surahNums = Array.from(new Set(juzAyahs.map((a) => a.surah)));
    const controller = new AbortController();
    abortRef.current = controller;
    setDownloadingKey(`juz-${juz.number}`);
    let totalCount = 0;
    for (const sn of surahNums) {
      totalCount += quranDataService.getAyahsForSurah(sn).length;
    }
    let completedBefore = 0;
    setProgress({done: 0, total: totalCount});

    try {
      for (const sn of surahNums) {
        const sAyahs = quranDataService.getAyahsForSurah(sn);
        await downloadSurahToCache(
          selectedReciterId,
          sn,
          sAyahs,
          (done) => setProgress({done: completedBefore + done, total: totalCount}),
          controller.signal
        );
        completedBefore += sAyahs.length;
      }
      onRefreshDownloads();
      onNotify(`تم تنزيل سور ${juz.arabicName} بالكامل`);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        onNotify(`توقف تنزيل ${juz.arabicName}`);
      }
    } finally {
      setDownloadingKey(null);
      abortRef.current = null;
    }
  };

  const handleDownloadRemaining = async () => {
    if (downloadingKey) return;
    const remaining = surahs.filter((s) => !downloadedMap.has(s.number));
    if (remaining.length === 0) {
      onNotify('المصحف محمل بالكامل لهذا القارئ');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setDownloadingKey('full-mushaf');
    const totalAyahs = remaining.reduce((acc, s) => acc + s.ayahCount, 0);
    let completedBefore = 0;
    setProgress({done: 0, total: totalAyahs});

    try {
      for (const s of remaining) {
        const sAyahs = quranDataService.getAyahsForSurah(s.number);
        await downloadSurahToCache(
          selectedReciterId,
          s.number,
          sAyahs,
          (done) => setProgress({done: completedBefore + done, total: totalAyahs}),
          controller.signal
        );
        completedBefore += sAyahs.length;
        onRefreshDownloads();
      }
      onNotify(`اكتمل تحميل المصحف بصوت ${reciter.arabicName}`);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        onNotify('تم إيقاف التحميل أو تعذر الاتصال');
      }
    } finally {
      setDownloadingKey(null);
      abortRef.current = null;
    }
  };

  const handleDeleteSurah = async (surah: SurahInfo) => {
    const ayahs = quranDataService.getAyahsForSurah(surah.number);
    await deleteSurahFromCache(selectedReciterId, surah.number, ayahs);
    onRefreshDownloads();
    onNotify(`تم حذف ملفات ${surah.name}`);
  };

  const handleDeleteAllReciter = async () => {
    await deleteAllForReciterFromCache(selectedReciterId);
    onRefreshDownloads();
    onNotify(`تم مسح تنزيلات ${reciter.arabicName}`);
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[var(--mushaf-ink)]">
            التلاوات الصوتية والحفظ بدون إنترنت
          </h2>
          <p className="text-sm text-[var(--mushaf-secondary-ink)]">
            اختر من بين 48 قارئاً بروايتي حفص وورش وحمّل السور أو الأجزاء محلياً في متصفحك للاستماع أوفلاين.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenReciterPicker}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap"
        >
          <Users className="w-4 h-4" />
          <span>تغيير القارئ (48 قارئاً)</span>
        </button>
      </div>

      {/* Active Reciter & Cache Summary Card */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/45 bg-[var(--mushaf-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleFavoriteReciter(selectedReciterId)}
              aria-label="تفضيل القارئ"
              className="w-11 h-11 rounded-xl border border-[var(--mushaf-outline)] flex items-center justify-center hover:bg-[var(--mushaf-surface-variant)]"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFav
                    ? 'fill-[var(--mushaf-gold)] text-[var(--mushaf-gold)]'
                    : 'text-[var(--mushaf-secondary-ink)]'
                }`}
              />
            </button>
            <div>
              <h3 className="font-amiri text-xl font-bold">{reciter.arabicName}</h3>
              <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
                {reciter.styleLabel} · محفوظ {reciterDownloads.length} من 114 سورة (
                {formatBytesArabic(totalBytesForReciter)})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer px-3 py-2 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)]/60">
              <input
                type="checkbox"
                checked={offlineOnlyPlayback}
                onChange={(e) => onToggleOfflineOnly(e.target.checked)}
                className="w-4 h-4 accent-[var(--mushaf-primary)]"
              />
              <WifiOff className="w-4 h-4 text-[var(--mushaf-primary)]" />
              <span>التشغيل أوفلاين فقط</span>
            </label>

            {reciterDownloads.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteAllReciter}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-red-500/40 text-red-700 dark:text-red-300 hover:bg-red-500/10 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>مسح المحفوظات</span>
              </button>
            )}
          </div>
        </div>

        {downloadingKey && (
          <div className="rounded-xl bg-[var(--mushaf-bg)] border border-[var(--mushaf-gold)]/45 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>جاري تنزيل التلاوات...</span>
              <span className="tabular-nums">
                {progress.done} / {progress.total} آية
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--mushaf-surface-variant)] overflow-hidden">
              <div
                className="h-full bg-[var(--mushaf-primary)] transition-all"
                style={{
                  width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%`,
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="text-xs font-semibold text-red-600 dark:text-red-300 hover:underline"
            >
              إلغاء التنزيل الحالي
            </button>
          </div>
        )}
      </div>

      {/* Mode Tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-1.5 p-1.5 rounded-xl bg-[var(--mushaf-surface)] border border-[var(--mushaf-outline)]/60 flex-1">
          {[
            {id: 'surahs' as const, label: 'السور (114)'},
            {id: 'juzs' as const, label: 'الأجزاء (30)'},
            {id: 'full' as const, label: 'المصحف كاملاً'},
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)]'
                  : 'text-[var(--mushaf-secondary-ink)] hover:text-[var(--mushaf-ink)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'surahs' && (
          <div className="relative sm:w-72">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mushaf-secondary-ink)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="بحث عن سورة..."
              className="w-full min-h-[48px] pr-9 pl-3 rounded-xl bg-[var(--mushaf-surface)] border border-[var(--mushaf-outline)] text-sm focus:outline-none focus:border-[var(--mushaf-primary)]"
            />
          </div>
        )}
      </div>

      {tab === 'surahs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredSurahs.map((surah) => {
            const downloaded = downloadedMap.get(surah.number);
            const estimatedKb = surah.ayahCount * reciter.kbPerAyahEstimate;
            const estLabel =
              estimatedKb >= 1024
                ? `${(estimatedKb / 1024).toFixed(1)} م.ب`
                : `${estimatedKb} ك.ب`;
            return (
              <div
                key={surah.number}
                className="rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <EightPointStarMedallion text={surah.number} size={40} />
                  <div className="min-w-0">
                    <p className="font-amiri text-lg font-bold truncate">{surah.name}</p>
                    <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
                      {surah.ayahCount} آية ·{' '}
                      {downloaded
                        ? `محفوظ (${formatBytesArabic(downloaded.totalBytes)})`
                        : `تقديري ${estLabel}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlaySurah(surah.number)}
                    aria-label={`تشغيل ${surah.name}`}
                    className="min-w-[42px] min-h-[42px] rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center justify-center text-[var(--mushaf-primary)]"
                  >
                    <Play className="w-4 h-4" />
                  </button>

                  {downloaded ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteSurah(surah)}
                      aria-label={`حذف ${surah.name}`}
                      className="min-w-[42px] min-h-[42px] rounded-lg border border-[var(--mushaf-outline)] hover:bg-red-500/10 inline-flex items-center justify-center text-emerald-700 dark:text-emerald-400"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(downloadingKey)}
                      onClick={() => handleDownloadSurah(surah)}
                      aria-label={`تنزيل ${surah.name}`}
                      className="min-w-[42px] min-h-[42px] rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center justify-center disabled:opacity-40"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'juzs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {juzList.map((juz) => (
            <div
              key={juz.number}
              className="rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-surface)] p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <EightPointStarMedallion text={juz.number} size={40} />
                <div className="min-w-0">
                  <p className="font-amiri text-lg font-bold truncate">{juz.arabicName}</p>
                  <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
                    يبدأ من صفحة {juz.startPage}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={Boolean(downloadingKey)}
                onClick={() => handleDownloadJuz(juz)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تنزيل</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'full' && (
        <div className="rounded-2xl border border-[var(--mushaf-gold)]/45 bg-[var(--mushaf-surface)] p-6 space-y-4">
          <h3 className="font-amiri text-2xl font-bold">
            تحميل المصحف كاملاً بصوت {reciter.arabicName}
          </h3>
          <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
            سيتم تنزيل السور المتبقية ({114 - reciterDownloads.length} سورة) وحفظها داخل ذاكرة التخزين المحلي في متصفحك لتعمل التلاوة مباشرة دون اتصال بالإنترنت.
          </p>
          <button
            type="button"
            disabled={Boolean(downloadingKey) || reciterDownloads.length === 114}
            onClick={handleDownloadRemaining}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>
              {reciterDownloads.length === 114
                ? 'تم تحميل المصحف كاملاً'
                : `بدء تنزيل ${114 - reciterDownloads.length} سورة متبقية`}
            </span>
          </button>
        </div>
      )}
    </section>
  );
};
