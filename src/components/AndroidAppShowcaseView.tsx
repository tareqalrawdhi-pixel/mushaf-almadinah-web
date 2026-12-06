import React, {useEffect, useState} from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Headphones,
  Repeat,
  Share2,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {APK_DOWNLOAD_URL, GITHUB_RELEASES_URL, GITHUB_REPO_URL, WEB_APP_URL} from '../data/catalogs';
import {formatBytesArabic} from '../services/audioCacheService';
import {ReleaseInfo} from '../types/quran';

interface AndroidAppShowcaseViewProps {
  onOpenReader: () => void;
  onNotify: (msg: string) => void;
}

export const AndroidAppShowcaseView: React.FC<AndroidAppShowcaseViewProps> = ({
  onOpenReader,
  onNotify,
}) => {
  const [releaseInfo, setReleaseInfo] = useState<ReleaseInfo | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    fetch('/api/release-info')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ReleaseInfo | null) => {
        if (data) setReleaseInfo(data);
      })
      .catch(() => {});
  }, []);

  const handleCopyApkLink = async () => {
    try {
      await navigator.clipboard.writeText(APK_DOWNLOAD_URL);
      setCopiedUrl(true);
      onNotify('تم نسخ رابط تنزيل APK المباشر');
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      onNotify('تعذر النسخ التلقائي');
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-12">
      {/* Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/mushaf_app_emblem_1796589805221.jpg"
              alt="شعار مصحف المدينة المنورة"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover border border-[var(--mushaf-gold)]/60 shrink-0"
            />
            <div className="text-xs sm:text-sm text-[var(--mushaf-secondary-ink)]">
              <span>مصحف المدينة المنورة</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>رواية حفص عن عاصم</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>تطبيق أندرويد ومنصة ويب</span>
            </div>
          </div>

          <h1
            className="font-amiri font-bold text-[var(--mushaf-ink)] leading-tight"
            style={{fontSize: 'clamp(2.2rem, 4vw, 3.6rem)', textWrap: 'balance'}}
          >
            القرآن الكريم برسم مصحف المدينة، تلاوةً وتفسيراً وحفظاً في كل شاشة
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-[var(--mushaf-secondary-ink)] max-w-2xl">
            اقرأ الصفحات الرسمية الـ 604 أو بالخط العثماني المرن، استمع لـ 48 قارئاً مع نظام تكرار الحفظ، وتصفح التفسير الميسر والجلالين ومعاني الكلمات — مباشرة عبر المتصفح أو بتنزيل تطبيق الأندرويد.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={APK_DOWNLOAD_URL}
              download="mushaf-almadinah.apk"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[50px] px-6 py-3 rounded-xl bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center justify-center gap-2.5 text-sm sm:text-base font-bold whitespace-nowrap shadow-md transition-opacity"
            >
              <Download className="w-5 h-5" />
              <span>تنزيل تطبيق الأندرويد (APK)</span>
            </a>

            <button
              type="button"
              onClick={onOpenReader}
              className="min-h-[50px] px-5 py-3 rounded-xl border border-[var(--mushaf-gold)]/70 bg-[var(--mushaf-surface)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold whitespace-nowrap transition-colors"
            >
              <BookOpen className="w-5 h-5 text-[var(--mushaf-primary)]" />
              <span>فتح المصحف على الويب</span>
            </button>
            <a
              href={WEB_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[50px] px-5 py-3 rounded-xl border border-[var(--mushaf-gold)]/70 bg-[var(--mushaf-surface)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold whitespace-nowrap transition-colors"
            >
              <ExternalLink className="w-5 h-5 text-[var(--mushaf-primary)]" />
              <span>فتح الموقع الرسمي</span>
            </a>
          </div>

          <div className="text-xs text-[var(--mushaf-secondary-ink)] space-y-1 pt-1">
            <p className="tabular-nums">
              {releaseInfo?.hasPublishedRelease
                ? `أحدث إصدار على GitHub: ${releaseInfo.tagName ?? 'متاح'}${
                    releaseInfo.apkSizeBytes ? ` · الحجم ${formatBytesArabic(releaseInfo.apkSizeBytes)}` : ''
                  }`
                : 'رابط التنزيل الرسمي المباشر: mushaf-almadinah.apk عبر GitHub Releases'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-[var(--mushaf-gold)]/45 bg-[var(--mushaf-surface)] relative">
            <img
              src="/src/assets/images/hero_mushaf_showcase_1796589805483.jpg"
              alt="مصحف المدينة المنورة على حامل خشبي"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
              <p className="font-amiri text-xl font-bold">اللهم اغفر لي ولوالدي ولجميع المسلمين</p>
              <p className="text-xs text-white/85 mt-0.5">
                صدقة جارية ومشروع مفتوح المصدر لخدمة كتاب الله
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Direct APK Download Details Strip */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/45 bg-[var(--mushaf-surface)] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4">
          <div className="rounded-xl overflow-hidden border border-[var(--mushaf-outline)]/60 aspect-[4/3] bg-[var(--mushaf-bg)]">
            <img
              src="/src/assets/images/android_mushaf_devices_1796589805737.jpg"
              alt="معاينة تطبيق مصحف المدينة للأندرويد"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--mushaf-primary)]">
            <Smartphone className="w-4 h-4" />
            <span>التثبيت المباشر على أجهزة الأندرويد</span>
          </div>
          <h2 className="font-amiri text-2xl sm:text-3xl font-bold">
            حزمة التطبيق الرسمية mushaf-almadinah.apk
          </h2>
          <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
            يعمل تطبيق الأندرويد دون الحاجة لاتصال دائم بالإنترنت بعد التحميل، إذ يحتوي بداخله على جميع صفحات المصحف الـ 604، ونصوص القرآن، والتفسير الميسر والجلالين، ومعاني الكلمات، بالإضافة إلى المزامنة القريبة بين الأجهزة.
          </p>

          <div className="rounded-xl bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)]/70 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <code
              dir="ltr"
              className="text-xs text-[var(--mushaf-ink)] break-all font-mono select-all"
            >
              {APK_DOWNLOAD_URL}
            </code>
            <button
              type="button"
              onClick={handleCopyApkLink}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 whitespace-nowrap"
            >
              {copiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedUrl ? 'تم النسخ' : 'نسخ الرابط'}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={APK_DOWNLOAD_URL}
              download="mushaf-almadinah.apk"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>تحميل mushaf-almadinah.apk</span>
            </a>

            <a
              href={GITHUB_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              <span>صفحة الإصدارات في GitHub</span>
            </a>

            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              <span>المستودع البرمجي</span>
            </a>
          </div>
        </div>
      </div>

      {/* Asymmetric Bento Capabilities Grid */}
      <div className="space-y-4">
        <h2 className="font-amiri text-2xl sm:text-3xl font-bold">
          كل مميزات التطبيق متاحة الآن عبر الويب والأندرويد
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 rounded-2xl border border-[var(--mushaf-outline)]/70 bg-[var(--mushaf-surface)] p-5 space-y-2">
            <BookOpen className="w-6 h-6 text-[var(--mushaf-primary)]" />
            <h3 className="font-amiri text-xl font-bold">01. قراءة مطابقة لمصحف المدينة المنورة</h3>
            <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
              تصفح الصفحات الرسمية الـ 604 مع تحديد تفاعلي دقيق لمواضع الآيات بالضغط على أي آية، أو التبديل إلى الوضع المرن بالخط العثماني القابل للتكبير، مع 3 أنماط لونية مريحة للعين (الدافئ، الورقي، الليلي الزمردي) و3 أشكال للبراويز.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--mushaf-outline)]/70 bg-[var(--mushaf-surface)] p-5 space-y-2">
            <Headphones className="w-6 h-6 text-[var(--mushaf-primary)]" />
            <h3 className="font-amiri text-xl font-bold">02. مكتبة 48 قارئاً</h3>
            <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
              استماع فوري بروايتي حفص وورش مع إمكانية تنزيل السور والأجزاء محلياً للتشغيل بدون إنترنت.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--mushaf-outline)]/70 bg-[var(--mushaf-surface)] p-5 space-y-2">
            <Repeat className="w-6 h-6 text-[var(--mushaf-primary)]" />
            <h3 className="font-amiri text-xl font-bold">03. محرك التكرار للحفظ</h3>
            <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
              تكرار مخصص لكل آية، أو تكرار الصفحة كاملة، أو تكرار السورة حتى 10 مرات أو باستمرار لتثبيت الحفظ.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--mushaf-outline)]/70 bg-[var(--mushaf-surface)] p-5 space-y-2">
            <Sparkles className="w-6 h-6 text-[var(--mushaf-primary)]" />
            <h3 className="font-amiri text-xl font-bold">04. التفسير ومعاني الكلمات</h3>
            <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
              التفسير الميسر، وتفسير الجلالين، وغريب القرآن (السراج في بيان غريب القرآن) لكل آية على حدة.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--mushaf-outline)]/70 bg-[var(--mushaf-surface)] p-5 space-y-2">
            <Share2 className="w-6 h-6 text-[var(--mushaf-primary)]" />
            <h3 className="font-amiri text-xl font-bold">05. الختمة وبطاقات المشاركة</h3>
            <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
              علامات مرجعية ملونة، ملاحظات تدبرية، تصدير واستيراد ملف المزامنة JSON، وتوليد بطاقات آيات فنية للتحميل.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
