import React, {useRef} from 'react';
import {
  Bell,
  Download,
  FileJson,
  Mail,
  Palette,
  RefreshCw,
  Upload,
} from 'lucide-react';
import {APK_DOWNLOAD_URL, SUPPORT_EMAIL} from '../data/catalogs';
import {exportSyncJsonPayload, parseImportedSyncJson} from '../services/storageService';
import {
  BookmarkItem,
  NoteItem,
  PageFrameStyle,
  ReadingDisplayMode,
  ReadingThemeMode,
  UserPreferences,
} from '../types/quran';

interface SettingsSyncViewProps {
  preferences: UserPreferences;
  currentPage: number;
  bookmarks: BookmarkItem[];
  notes: NoteItem[];
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onImportData: (data: {
    lastPage?: number;
    bookmarks: BookmarkItem[];
    notes: NoteItem[];
  }) => void;
  onNotify: (msg: string) => void;
}

export const SettingsSyncView: React.FC<SettingsSyncViewProps> = ({
  preferences,
  currentPage,
  bookmarks,
  notes,
  onUpdatePrefs,
  onImportData,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportSync = () => {
    const json = exportSyncJsonPayload(currentPage, bookmarks, notes);
    const blob = new Blob([json], {type: 'application/json;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mushaf_madinah_sync.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('تم تصدير ملف المزامنة mushaf_madinah_sync.json');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedSyncJson(text);
      onImportData(parsed);
      onNotify(
        `تم استيراد ${parsed.bookmarks.length} علامة و ${parsed.notes.length} ملاحظة بنجاح`
      );
    } catch {
      onNotify('تعذر قراءة ملف المزامنة؛ تأكد من اختيار ملف JSON صالح.');
    } finally {
      e.target.value = '';
    }
  };

  const handleToggleDailyReminder = async (enabled: boolean) => {
    if (enabled && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    onUpdatePrefs({dailyReminderEnabled: enabled});
    onNotify(enabled ? 'تم تفعيل التذكير اليومي للقراءة' : 'تم إيقاف التذكير اليومي');
  };

  const handleToggleKahfReminder = async (enabled: boolean) => {
    if (enabled && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    onUpdatePrefs({fridayKahfReminderEnabled: enabled});
    onNotify(enabled ? 'تم تفعيل تذكير سورة الكهف ليوم الجمعة' : 'تم إيقاف تذكير الجمعة');
  };

  const handleTestNotification = async () => {
    if (!('Notification' in window)) {
      onNotify('المتصفح الحالي لا يدعم إشعارات سطح المكتب');
      return;
    }
    const perm =
      Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
    if (perm === 'granted') {
      new Notification('القرآن - مصحف المدينة', {
        body: 'حان وقت وردك اليومي من القرآن الكريم',
      });
    } else {
      onNotify('يرجى السماح بالإشعارات من إعدادات المتصفح');
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[var(--mushaf-ink)]">
          الإعدادات والمزامنة والتذكيرات
        </h2>
        <p className="text-sm text-[var(--mushaf-secondary-ink)]">
          تخصيص مظهر القراءة، ومزامنة بياناتك بين الويب وتطبيق الأندرويد، وضبط تذكيرات الورد اليومي.
        </p>
      </div>

      {/* 1. Appearance */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/40 bg-[var(--mushaf-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2.5 text-[var(--mushaf-primary)]">
          <Palette className="w-5 h-5" />
          <h3 className="font-bold text-base">مظهر المصحف والتصفح</h3>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-xs font-bold text-[var(--mushaf-secondary-ink)] mb-2">
              نمط الألوان
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                {id: 'parchment' as ReadingThemeMode, label: 'ورقي', swatch: '#FAF6EE'},
                {id: 'sepia' as ReadingThemeMode, label: 'دافئ', swatch: '#EFE3C8'},
                {id: 'night' as ReadingThemeMode, label: 'ليلي', swatch: '#0E1412'},
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onUpdatePrefs({themeMode: m.id})}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 ${
                    preferences.themeMode === m.id
                      ? 'bg-[var(--mushaf-primary-container)] border-[var(--mushaf-primary)]'
                      : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-[var(--mushaf-gold)]"
                    style={{backgroundColor: m.swatch}}
                  />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[var(--mushaf-secondary-ink)] mb-2">
              وضع العرض
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                {id: 'official_pages' as ReadingDisplayMode, label: 'صفحات المصحف الرسمية (604)'},
                {id: 'flexible_text' as ReadingDisplayMode, label: 'الوضع المرن (تكبير الخط)'},
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onUpdatePrefs({displayMode: d.id})}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold ${
                    preferences.displayMode === d.id
                      ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                      : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[var(--mushaf-secondary-ink)] mb-2">
              برواز صفحة المصحف
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                {id: 'none' as PageFrameStyle, label: 'بدون برواز'},
                {id: 'slim_ornate' as PageFrameStyle, label: 'برواز نحيف'},
                {id: 'classic_ornate' as PageFrameStyle, label: 'برواز فاخر'},
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onUpdatePrefs({pageFrameStyle: f.id})}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold ${
                    preferences.pageFrameStyle === f.id
                      ? 'bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] border-transparent'
                      : 'border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Data Sync with Android App */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/40 bg-[var(--mushaf-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2.5 text-[var(--mushaf-primary)]">
          <RefreshCw className="w-5 h-5" />
          <h3 className="font-bold text-base">المزامنة مع تطبيق الأندرويد (JSON)</h3>
        </div>
        <p className="text-sm text-[var(--mushaf-secondary-ink)] leading-relaxed">
          تتوافق ملفات المزامنة هنا كلياً مع ملف <code className="font-mono text-xs">mushaf_madinah_sync.json</code> في تطبيق الأندرويد لنقل العلامات والملاحظات وآخر صفحة مقروءة بين الهاتف والمتصفح.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportSync}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center gap-2 text-sm font-semibold"
          >
            <FileJson className="w-4 h-4" />
            <span>تصدير بياناتي ({bookmarks.length} علامة · {notes.length} ملاحظة)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] inline-flex items-center gap-2 text-sm font-semibold"
          >
            <Upload className="w-4 h-4" />
            <span>استيراد ملف مزامنة من الأندرويد</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {/* 3. Reminders */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/40 bg-[var(--mushaf-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2.5 text-[var(--mushaf-primary)]">
          <Bell className="w-5 h-5" />
          <h3 className="font-bold text-base">تذكيرات القراءة والمراجعة</h3>
        </div>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="font-semibold text-sm">التذكير اليومي لقراءة الورد</p>
            <p className="text-xs text-[var(--mushaf-secondary-ink)]">
              إرسال إشعار متصفح يومي عند الساعة المحددة
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences.dailyReminderEnabled}
            onChange={(e) => handleToggleDailyReminder(e.target.checked)}
            className="w-5 h-5 accent-[var(--mushaf-primary)]"
          />
        </label>

        {preferences.dailyReminderEnabled && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="text-xs font-semibold">الساعة:</label>
            <select
              value={preferences.reminderHour}
              onChange={(e) =>
                onUpdatePrefs({reminderHour: Number.parseInt(e.target.value, 10)})
              }
              className="min-h-[40px] px-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm tabular-nums"
            >
              {Array.from({length: 24}, (_, h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}
                </option>
              ))}
            </select>

            <label className="text-xs font-semibold">الدقيقة:</label>
            <select
              value={preferences.reminderMinute}
              onChange={(e) =>
                onUpdatePrefs({reminderMinute: Number.parseInt(e.target.value, 10)})
              }
              className="min-h-[40px] px-3 rounded-lg bg-[var(--mushaf-bg)] border border-[var(--mushaf-outline)] text-sm tabular-nums"
            >
              {[0, 15, 30, 45].map((m) => (
                <option key={m} value={m}>
                  {String(m).padStart(2, '0')}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleTestNotification}
              className="min-h-[40px] px-3 rounded-lg border border-[var(--mushaf-outline)] hover:bg-[var(--mushaf-surface-variant)] text-xs font-semibold"
            >
              تجربة الإشعار
            </button>
          </div>
        )}

        <div className="border-t border-[var(--mushaf-outline)]/40 pt-3">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-semibold text-sm">تذكير سورة الكهف (يوم الجمعة)</p>
              <p className="text-xs text-[var(--mushaf-secondary-ink)]">
                تنبيه صباح كل جمعة لفتح صفحة سورة الكهف (صفحة 293)
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences.fridayKahfReminderEnabled}
              onChange={(e) => handleToggleKahfReminder(e.target.checked)}
              className="w-5 h-5 accent-[var(--mushaf-primary)]"
            />
          </label>
        </div>
      </div>

      {/* 4. About & Support */}
      <div className="rounded-2xl border border-[var(--mushaf-gold)]/40 bg-[var(--mushaf-surface)] p-5 space-y-3">
        <h3 className="font-amiri text-xl font-bold text-[var(--mushaf-primary)]">
          اللهم اغفر لي ولوالدي ولجميع المسلمين
        </h3>
        <p className="text-sm text-[var(--mushaf-secondary-ink)]">
          تطبيق ومنصة القرآن الكريم - مصحف المدينة المنورة برواية حفص.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('تطبيق القرآن - مصحف المدينة')}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--mushaf-primary)] hover:underline"
          >
            <Mail className="w-4 h-4" />
            <span>{SUPPORT_EMAIL}</span>
          </a>

          <a
            href={APK_DOWNLOAD_URL}
            download="mushaf-almadinah.apk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--mushaf-primary)] hover:underline"
          >
            <Download className="w-4 h-4" />
            <span>تنزيل تطبيق الأندرويد (APK)</span>
          </a>
        </div>
      </div>
    </section>
  );
};
