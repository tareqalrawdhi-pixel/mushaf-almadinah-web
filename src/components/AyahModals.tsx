import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  Heart,
  Play,
  Repeat,
  Search,
  Share2,
  X,
} from 'lucide-react';
import {
  BOOKMARK_COLORS,
  RECITERS,
  SHARE_CARD_THEMES,
  TAFSIR_LABELS,
  getReciterById,
} from '../data/catalogs';
import {quranDataService} from '../services/quranDataService';
import {
  AyahRecord,
  PlaybackState,
  RepeatScope,
  ShareCardTheme,
  SurahInfo,
  TafsirSource,
} from '../types/quran';
import {EightPointStarMedallion} from './IslamicOrnament';

const ModalShell: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({title, subtitle, onClose, children, maxWidthClass = 'max-w-xl'}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[var(--mushaf-surface)] text-[var(--mushaf-ink)] border border-[var(--mushaf-gold)]/40 shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--mushaf-outline)]/60">
          <div className="min-w-0">
            <h3 className="font-amiri text-xl font-bold text-[var(--mushaf-primary)] truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[var(--mushaf-secondary-ink)] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
};

export const AyahActionModal: React.FC<{
  ayah: AyahRecord;
  surahName: string;
  onClose: () => void;
  onPlayFromHere: () => void;
  onOpenTafsir: (source: TafsirSource) => void;
  onAddBookmark: () => void;
  onAddNote: () => void;
  onShare: () => void;
}> = ({
  ayah,
  surahName,
  onClose,
  onPlayFromHere,
  onOpenTafsir,
  onAddBookmark,
  onAddNote,
  onShare,
}) => (
  <ModalShell
    title={`${surahName} · الآية ${ayah.ayah}`}
    subtitle={`الصفحة ${ayah.page} · الجزء ${ayah.juz}`}
    onClose={onClose}
  >
    <div className="rounded-xl border border-[var(--mushaf-gold)]/35 bg-[var(--mushaf-bg)] p-4 mb-4">
      <p className="font-scheherazade text-xl sm:text-2xl leading-loose text-right text-[var(--mushaf-ink)]">
        ﴿ {ayah.textUthmani} ﴾
      </p>
    </div>

    <div className="divide-y divide-[var(--mushaf-outline)]/40">
      {[
        {icon: Play, label: 'الاستماع بدءاً من هذه الآية', onClick: onPlayFromHere},
        {icon: BookOpen, label: 'التفسير الميسر وتفسير الجلالين', onClick: () => onOpenTafsir('muyassar')},
        {icon: BookOpen, label: 'معاني الكلمات (السراج)', onClick: () => onOpenTafsir('word_meanings')},
        {icon: Bookmark, label: 'إضافة علامة مرجعية عند هذه الآية', onClick: onAddBookmark},
        {icon: Edit3, label: 'إضافة ملاحظة أو خاطرة شخصية', onClick: onAddNote},
        {icon: Share2, label: 'مشاركة الآية (نص أو بطاقة فنية)', onClick: onShare},
      ].map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className="w-full min-h-[48px] px-3 py-3 flex items-center gap-3 text-right hover:bg-[var(--mushaf-surface-variant)]/60 rounded-lg transition-colors"
          >
            <Icon className="w-5 h-5 text-[var(--mushaf-primary)] shrink-0" />
            <span className="text-sm sm:text-base font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  </ModalShell>
);

export const TafsirModal: React.FC<{
  ayah: AyahRecord;
  source: TafsirSource;
  onSelectSource: (source: TafsirSource) => void;
  onNavigateAyah: (delta: number) => void;
  onShareCard: (tafsirText: string) => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}> = ({ayah, source, onSelectSource, onNavigateAyah, onShareCard, onNotify, onClose}) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const surahName = quranDataService.getSurahName(ayah.surah);

  useEffect(() => {
    let active = true;
    setLoading(true);
    quranDataService
      .getTafsirText(source, ayah.surah, ayah.ayah)
      .then((res) => {
        if (active) {
          setText(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setText('');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [source, ayah.surah, ayah.ayah]);

  const formattedFull = `﴿ ${ayah.textUthmani} ﴾\n[${surahName} - الآية ${ayah.ayah}]\n\n${TAFSIR_LABELS[source]}:\n${text}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedFull);
      onNotify('تم نسخ الآية والتفسير إلى الحافظة');
    } catch {
      onNotify('تعذر النسخ التلقائي');
    }
  };

  return (
    <ModalShell
      title={`${surahName} · الآية ${ayah.ayah}`}
      subtitle={`الصفحة ${ayah.page} · الجزء ${ayah.juz}`}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={() => onNavigateAyah(-1)}
          className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap"
        >
          <ChevronRight className="w-4 h-4" />
          <span>الآية السابقة</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateAyah(1)}
          className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap"
        >
          <span>الآية التالية</span>
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)]/60 mb-4">
        {(['muyassar', 'jalalayn', 'word_meanings'] as TafsirSource[]).map((src) => {
          const active = source === src;
          return (
            <button
              key={src}
              type="button"
              onClick={() => onSelectSource(src)}
              className={`flex-1 min-w-[120px] min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)]'
                  : 'text-[var(--mushaf-secondary-ink)] hover:text-[var(--mushaf-ink)]'
              }`}
            >
              {TAFSIR_LABELS[src]}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--mushaf-gold)]/40 bg-[var(--mushaf-bg)] p-4 mb-4">
        <p className="font-scheherazade text-xl sm:text-2xl leading-loose text-[var(--mushaf-ink)]">
          ﴿ {ayah.textUthmani} ﴾
        </p>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-[var(--mushaf-secondary-ink)]">
          جاري تحميل {TAFSIR_LABELS[source]}...
        </div>
      ) : (
        <p className="text-base leading-8 text-[var(--mushaf-ink)] whitespace-pre-line">
          {text || 'لا يوجد نص إضافي لهذه الآية في هذا المصدر.'}
        </p>
      )}

      <div className="mt-6 pt-4 border-t border-[var(--mushaf-outline)]/60 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleCopy}
          disabled={loading || !text}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap disabled:opacity-50"
        >
          <Copy className="w-4 h-4" />
          <span>نسخ التفسير</span>
        </button>
        <button
          type="button"
          onClick={() => onShareCard(text)}
          disabled={loading}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap disabled:opacity-50"
        >
          <Share2 className="w-4 h-4" />
          <span>مشاركة كبطاقة فنية</span>
        </button>
      </div>
    </ModalShell>
  );
};

export const ShareAyahCardModal: React.FC<{
  ayah: AyahRecord;
  initialExtraText?: string;
  onNotify: (msg: string) => void;
  onClose: () => void;
}> = ({ayah, initialExtraText = '', onNotify, onClose}) => {
  const [theme, setTheme] = useState<ShareCardTheme>('parchment_gold');
  const [includeTafsir, setIncludeTafsir] = useState(Boolean(initialExtraText));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const surahName = quranDataService.getSurahName(ayah.surah);

  const palette = SHARE_CARD_THEMES[theme];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1080;
    const h = 1080;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    // Ornate double border
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.lineWidth = 2;
    ctx.strokeRect(52, 52, w - 104, h - 104);

    // Header
    ctx.fillStyle = palette.accent;
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Amiri, serif';
    ctx.fillText(`${surahName} · الآية ${ayah.ayah}`, w / 2, 130);

    // Ayah text wrap
    ctx.fillStyle = palette.text;
    ctx.font = '46px "Scheherazade New", Amiri, serif';
    const fullText = `﴿ ${ayah.textUthmani} ﴾`;
    const words = fullText.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > w - 180) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    const startY = includeTafsir && initialExtraText ? 260 : Math.max(240, 520 - (lines.length * 68) / 2);
    lines.slice(0, 8).forEach((line, idx) => {
      ctx.fillText(line, w / 2, startY + idx * 68);
    });

    if (includeTafsir && initialExtraText) {
      ctx.fillStyle = palette.accent;
      ctx.font = '26px Cairo, sans-serif';
      const tafWords = initialExtraText.slice(0, 220).split(' ');
      const tafLines: string[] = [];
      let tLine = '';
      for (const word of tafWords) {
        const next = tLine ? `${tLine} ${word}` : word;
        if (ctx.measureText(next).width > w - 200) {
          tafLines.push(tLine);
          tLine = word;
        } else {
          tLine = next;
        }
      }
      if (tLine) tafLines.push(tLine);
      const tStart = Math.min(760, startY + lines.slice(0, 8).length * 68 + 40);
      tafLines.slice(0, 4).forEach((line, idx) => {
        ctx.fillText(line, w / 2, tStart + idx * 42);
      });
    }

    // Footer
    ctx.fillStyle = palette.border;
    ctx.font = 'bold 24px Cairo, sans-serif';
    ctx.fillText(`القرآن - مصحف المدينة المنورة · الصفحة ${ayah.page}`, w / 2, h - 88);
  }, [ayah, surahName, palette, includeTafsir, initialExtraText]);

  const handleDownloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `ayah-${ayah.surah}-${ayah.ayah}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onNotify('تم حفظ بطاقة الآية كصورة PNG');
  };

  const handleCopyText = async () => {
    const txt = `﴿ ${ayah.textUthmani} ﴾\n[${surahName} - آية ${ayah.ayah}]${
      includeTafsir && initialExtraText ? `\n\n${initialExtraText}` : ''
    }`;
    try {
      await navigator.clipboard.writeText(txt);
      onNotify('تم نسخ نص الآية');
    } catch {
      onNotify('تعذر النسخ التلقائي');
    }
  };

  return (
    <ModalShell
      title="مشاركة الآية كبطاقة فنية"
      subtitle={`${surahName} · الآية ${ayah.ayah}`}
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="flex flex-wrap gap-2 mb-4">
        {(['parchment_gold', 'emerald_night', 'royal_ivory'] as ShareCardTheme[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTheme(t)}
            className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
              theme === t
                ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                : 'border-[var(--mushaf-outline)] text-[var(--mushaf-ink)] hover:bg-[var(--mushaf-surface-variant)]'
            }`}
          >
            {SHARE_CARD_THEMES[t].label}
          </button>
        ))}
      </div>

      {initialExtraText && (
        <label className="flex items-center gap-2 text-sm mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={includeTafsir}
            onChange={(e) => setIncludeTafsir(e.target.checked)}
            className="w-4 h-4 accent-[var(--mushaf-primary)]"
          />
          <span>تضمين التفسير أسفل الآية في البطاقة</span>
        </label>
      )}

      <div className="rounded-xl overflow-hidden border border-[var(--mushaf-outline)] bg-black/5 mb-4">
        <canvas ref={canvasRef} className="w-full h-auto block" />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleCopyText}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center justify-center gap-2 text-sm font-semibold"
        >
          <Copy className="w-4 h-4" />
          <span>نسخ النص</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadImage}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center justify-center gap-2 text-sm font-semibold"
        >
          <Download className="w-4 h-4" />
          <span>حفظ البطاقة صورة PNG</span>
        </button>
      </div>
    </ModalShell>
  );
};

export const RepeatSettingsModal: React.FC<{
  playbackState: PlaybackState;
  currentPage: number;
  currentSurahName: string;
  onApply: (
    scope: RepeatScope,
    scopeCount: number,
    ayahCount: number,
    startIfIdle: boolean
  ) => void;
  onDisableAll: () => void;
  onClose: () => void;
}> = ({playbackState, currentPage, currentSurahName, onApply, onDisableAll, onClose}) => {
  const [scope, setScope] = useState<RepeatScope>(playbackState.repeatScope);
  const [scopeCount, setScopeCount] = useState<number>(
    playbackState.repeatScope === 'continuous'
      ? 3
      : playbackState.scopeRepeatCount
  );
  const [ayahCount, setAyahCount] = useState<number>(playbackState.ayahRepeatCount);

  const effectiveScopeCount = scope === 'continuous' ? 1 : scopeCount;

  const summary = useMemo(() => {
    const ayahDesc =
      ayahCount === 0
        ? 'تكرار كل آية باستمرار ∞'
        : ayahCount > 1
          ? `تكرار كل آية ${ayahCount} مرات`
          : 'قراءة كل آية مرة واحدة';
    if (scope === 'continuous') {
      return ayahCount === 1
        ? 'تلاوة متصلة عادية بدون تكرار'
        : `تلاوة متصلة مع ${ayahDesc}`;
    }
    const target = scope === 'page' ? `الصفحة ${currentPage}` : currentSurahName;
    const cycleDesc =
      effectiveScopeCount === 0
        ? `تكرار ${target} باستمرار ∞`
        : `تكرار ${target} ${effectiveScopeCount} مرات`;
    return ayahCount === 1 ? cycleDesc : `${cycleDesc} · مع ${ayahDesc}`;
  }, [scope, effectiveScopeCount, ayahCount, currentPage, currentSurahName]);

  return (
    <ModalShell
      title="تكرار السماع للحفظ"
      subtitle={`تثبيت الحفظ والمراجعة (${currentSurahName} · صفحة ${currentPage})`}
      onClose={onClose}
    >
      <div className="space-y-5">
        <div>
          <p className="text-sm font-bold mb-2">1. نطاق التكرار:</p>
          <div className="flex flex-wrap gap-2">
            {[
              {id: 'continuous' as RepeatScope, label: 'تلاوة متصلة'},
              {id: 'page' as RepeatScope, label: `تكرار الصفحة (${currentPage})`},
              {id: 'surah' as RepeatScope, label: `تكرار ${currentSurahName}`},
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScope(item.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                  scope === item.id
                    ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                    : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {scope !== 'continuous' && (
          <div>
            <p className="text-sm font-bold text-[var(--mushaf-primary)] mb-2">
              {scope === 'page' ? 'عدد مرات تكرار الصفحة:' : 'عدد مرات تكرار السورة:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                {val: 0, label: 'مستمر ∞'},
                {val: 2, label: '×2'},
                {val: 3, label: '×3'},
                {val: 5, label: '×5'},
                {val: 7, label: '×7'},
                {val: 10, label: '×10'},
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setScopeCount(opt.val)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-semibold border tabular-nums ${
                    scopeCount === opt.val
                      ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                      : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-[var(--mushaf-outline)]/50 pt-4">
          <p className="text-sm font-bold mb-2">2. تكرار كل آية أثناء التلاوة:</p>
          <div className="flex flex-wrap gap-2">
            {[
              {val: 1, label: 'بدون'},
              {val: 3, label: '×3'},
              {val: 5, label: '×5'},
              {val: 7, label: '×7'},
              {val: 0, label: 'مستمر ∞'},
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setAyahCount(opt.val)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-semibold border tabular-nums ${
                  ayahCount === opt.val
                    ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                    : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)]/60 p-3 text-sm text-[var(--mushaf-secondary-ink)]">
          {summary}
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              onDisableAll();
              onClose();
            }}
            className="flex-1 min-h-[46px] px-4 py-2 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] text-sm font-semibold"
          >
            إيقاف التكرار
          </button>
          <button
            type="button"
            onClick={() => {
              const shouldStart = !playbackState.isPlaying && (scope !== 'continuous' || ayahCount !== 1);
              onApply(scope, effectiveScopeCount, ayahCount, shouldStart);
              onClose();
            }}
            className="flex-[1.3] min-h-[46px] px-4 py-2 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center justify-center gap-2 text-sm font-semibold"
          >
            <Repeat className="w-4 h-4" />
            <span>{playbackState.isPlaying ? 'تطبيق الإعدادات' : 'تشغيل بالتكرار'}</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export const ReciterPickerModal: React.FC<{
  selectedReciterId: string;
  favoriteIds: string[];
  onSelect: (reciterId: string) => void;
  onToggleFavorite: (reciterId: string) => void;
  onClose: () => void;
}> = ({selectedReciterId, favoriteIds, onSelect, onToggleFavorite, onClose}) => {
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim();
    return RECITERS.filter((r) => {
      if (favoritesOnly && !favoriteIds.includes(r.id)) return false;
      if (!q) return true;
      return r.arabicName.includes(q) || r.styleLabel.includes(q);
    });
  }, [query, favoritesOnly, favoriteIds]);

  return (
    <ModalShell
      title="اختيار القارئ"
      subtitle={`قائمة تضم ${RECITERS.length} قارئاً بروايتي حفص وورش`}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mushaf-secondary-ink)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم القارئ..."
            className="w-full min-h-[44px] pr-9 pl-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm focus:outline-none focus:border-[var(--mushaf-primary)]"
          />
        </div>
        <button
          type="button"
          onClick={() => setFavoritesOnly((v) => !v)}
          className={`min-h-[44px] px-4 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap ${
            favoritesOnly
              ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
              : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>المفضلة ({favoriteIds.length})</span>
        </button>
      </div>

      <div className="divide-y divide-[var(--mushaf-outline)]/40 max-h-[55vh] overflow-y-auto">
        {filtered.map((reciter) => {
          const isSelected = reciter.id === selectedReciterId;
          const isFav = favoriteIds.includes(reciter.id);
          return (
            <div
              key={reciter.id}
              className={`flex items-center justify-between gap-3 py-2.5 px-2 rounded-lg ${
                isSelected ? 'bg-[var(--mushaf-primary-container)]/55' : 'hover:bg-[var(--mushaf-surface-variant)]/40'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onSelect(reciter.id);
                  onClose();
                }}
                className="flex-1 min-h-[44px] text-right flex items-center gap-3"
              >
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  {isSelected && <Check className="w-4 h-4 text-[var(--mushaf-primary)]" />}
                </div>
                <div>
                  <p className="font-amiri text-lg font-bold leading-snug">{reciter.arabicName}</p>
                  <p className="text-xs text-[var(--mushaf-secondary-ink)]">{reciter.styleLabel}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(reciter.id)}
                aria-label="تفضيل القارئ"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFav ? 'fill-[var(--mushaf-gold)] text-[var(--mushaf-gold)]' : 'text-[var(--mushaf-secondary-ink)]'
                  }`}
                />
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-[var(--mushaf-secondary-ink)]">
            لا يوجد قارئ مطابق للبحث الحالي.
          </p>
        )}
      </div>
    </ModalShell>
  );
};

export const SurahAudioPickerModal: React.FC<{
  surahs: SurahInfo[];
  currentSurahNumber: number;
  selectedReciterId: string;
  downloadedSurahNumbers: Set<number>;
  onSelectSurah: (surah: SurahInfo) => void;
  onClose: () => void;
}> = ({
  surahs,
  currentSurahNumber,
  selectedReciterId,
  downloadedSurahNumbers,
  onSelectSurah,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const reciter = getReciterById(selectedReciterId);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return surahs;
    const num = Number.parseInt(q, 10);
    return surahs.filter(
      (s) => (Number.isFinite(num) && s.number === num) || s.name.includes(q)
    );
  }, [surahs, query]);

  return (
    <ModalShell
      title="اختر سورة للاستماع (١١٤ سورة)"
      subtitle={`القارئ: ${reciter.arabicName}`}
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mushaf-secondary-ink)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم السورة أو رقمها..."
          className="w-full min-h-[44px] pr-9 pl-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm focus:outline-none focus:border-[var(--mushaf-primary)]"
        />
      </div>

      <div className="space-y-2 max-h-[55vh] overflow-y-auto">
        {filtered.map((surah) => {
          const isCurrent = surah.number === currentSurahNumber;
          const isOffline = downloadedSurahNumbers.has(surah.number);
          return (
            <button
              key={surah.number}
              type="button"
              onClick={() => {
                onSelectSurah(surah);
                onClose();
              }}
              className={`w-full min-h-[56px] px-3 py-2 rounded-xl border flex items-center justify-between gap-3 text-right transition-colors ${
                isCurrent
                  ? 'bg-[var(--mushaf-primary-container)]/65 border-[var(--mushaf-gold)]'
                  : 'bg-[var(--mushaf-bg)]/70 border-[var(--mushaf-outline)]/60 hover:bg-[var(--mushaf-surface-variant)]/50'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <EightPointStarMedallion text={surah.number} size={36} />
                <div className="min-w-0">
                  <p className="font-amiri text-lg font-bold truncate">{surah.name}</p>
                  <p className="text-xs text-[var(--mushaf-secondary-ink)] tabular-nums">
                    {surah.ayahCount} آية · {surah.isMeccan ? 'مكية' : 'مدنية'} · ص {surah.startPage}
                    {isOffline ? ' · محفوظة أوفلاين' : ''}
                  </p>
                </div>
              </div>
              <Play className="w-5 h-5 text-[var(--mushaf-primary)] shrink-0" />
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
};

export const AddBookmarkModal: React.FC<{
  page: number;
  surah: number;
  ayah: number;
  surahName: string;
  onSave: (label: string, colorHex: string, isKhatmahPin: boolean) => void;
  onClose: () => void;
}> = ({page, surahName, ayah, onSave, onClose}) => {
  const [label, setLabel] = useState(`وقوف عند ${surahName}`);
  const [colorHex, setColorHex] = useState(BOOKMARK_COLORS[0].hex);
  const [isKhatmah, setIsKhatmah] = useState(false);

  return (
    <ModalShell
      title="حفظ علامة مرجعية"
      subtitle={`${surahName} · آية ${ayah} · الصفحة ${page}`}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1.5">عنوان العلامة</label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm focus:outline-none focus:border-[var(--mushaf-primary)]"
          />
        </div>

        <div>
          <p className="text-sm font-semibold mb-2">لون العلامة</p>
          <div className="flex gap-3">
            {BOOKMARK_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColorHex(c.hex)}
                aria-label={c.name}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-transform ${
                  colorHex === c.hex ? 'scale-110 border-[var(--mushaf-ink)]' : 'border-transparent'
                }`}
                style={{backgroundColor: c.hex}}
              >
                {colorHex === c.hex && <Check className="w-4 h-4 text-white" />}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isKhatmah}
            onChange={(e) => setIsKhatmah(e.target.checked)}
            className="w-4 h-4 accent-[var(--mushaf-primary)]"
          />
          <span>تعيين هذه العلامة كـ «علامة الختمة» الرئيسية</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-lg border border-[var(--mushaf-outline)] text-sm font-semibold"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(label.trim() || `صفحة ${page}`, colorHex, isKhatmah);
              onClose();
            }}
            className="flex-1 min-h-[44px] rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] text-sm font-semibold"
          >
            حفظ العلامة
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

export const AddNoteModal: React.FC<{
  surahName: string;
  ayah: number;
  page: number;
  initialTitle?: string;
  initialBody?: string;
  initialTags?: string;
  onSave: (title: string, body: string, tags: string) => void;
  onClose: () => void;
}> = ({
  surahName,
  ayah,
  page,
  initialTitle = '',
  initialBody = '',
  initialTags = '',
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [tags, setTags] = useState(initialTags);

  return (
    <ModalShell
      title={initialBody ? 'تعديل الملاحظة' : 'إضافة ملاحظة وتدبر'}
      subtitle={`${surahName} · آية ${ayah} · الصفحة ${page}`}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1.5">عنوان الملاحظة (اختياري)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: فائدة لغوية أو وقفة تدبرية"
            className="w-full min-h-[44px] px-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm focus:outline-none focus:border-[var(--mushaf-primary)]"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5">نص الملاحظة</label>
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="اكتب ملاحظتك أو تدبرك للآية الكريمة..."
            className="w-full p-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm focus:outline-none focus:border-[var(--mushaf-primary)]"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5">الوسوم (اختياري)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="مثال: تدبر، دعاء، حفظ"
            className="w-full min-h-[44px] px-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm focus:outline-none focus:border-[var(--mushaf-primary)]"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-lg border border-[var(--mushaf-outline)] text-sm font-semibold"
          >
            إلغاء
          </button>
          <button
            type="button"
            disabled={!body.trim()}
            onClick={() => {
              if (!body.trim()) return;
              onSave(title.trim(), body.trim(), tags.trim());
              onClose();
            }}
            className="flex-1 min-h-[44px] rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] text-sm font-semibold disabled:opacity-50"
          >
            حفظ الملاحظة
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
