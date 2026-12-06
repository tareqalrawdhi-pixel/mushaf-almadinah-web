import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  Bookmark,
  Download,
  Headphones,
  Search,
  Settings,
  Smartphone,
} from 'lucide-react';
import {AndroidAppShowcaseView} from './components/AndroidAppShowcaseView';
import {
  AddBookmarkModal,
  AddNoteModal,
  AyahActionModal,
  ReciterPickerModal,
  RepeatSettingsModal,
  ShareAyahCardModal,
  SurahAudioPickerModal,
  TafsirModal,
} from './components/AyahModals';
import {BookmarksNotesView} from './components/BookmarksNotesView';
import {DownloadsAudioView} from './components/DownloadsAudioView';
import {IndexSearchView} from './components/IndexSearchView';
import {MushafReaderView} from './components/MushafReaderView';
import {SettingsSyncView} from './components/SettingsSyncView';
import {APK_DOWNLOAD_URL, GITHUB_REPO_URL} from './data/catalogs';
import {useRecitationPlayer} from './hooks/useRecitationPlayer';
import {getDownloadedIndex} from './services/audioCacheService';
import {quranDataService} from './services/quranDataService';
import {
  loadBookmarks,
  loadNotes,
  loadPreferences,
  saveBookmarks,
  saveNotes,
  savePreferences,
} from './services/storageService';
import {
  AppSection,
  AyahRecord,
  BookmarkItem,
  DownloadedSurahRecord,
  NoteItem,
  TafsirSource,
  UserPreferences,
} from './types/quran';

export default function App() {
  const [dataReady, setDataReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<AppSection>('reader');

  const [preferences, setPreferences] = useState<UserPreferences>(() => loadPreferences());
  const [currentPage, setCurrentPage] = useState<number>(() => loadPreferences().lastPage);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => loadBookmarks());
  const [notes, setNotes] = useState<NoteItem[]>(() => loadNotes());
  const [downloadedRecords, setDownloadedRecords] = useState<DownloadedSurahRecord[]>(() =>
    getDownloadedIndex()
  );

  // Interactive Modal States
  const [selectedAyah, setSelectedAyah] = useState<AyahRecord | null>(null);
  const [actionAyah, setActionAyah] = useState<AyahRecord | null>(null);
  const [tafsirState, setTafsirState] = useState<{
    ayah: AyahRecord;
    source: TafsirSource;
  } | null>(null);
  const [shareModal, setShareModal] = useState<{
    ayah: AyahRecord;
    extraText?: string;
  } | null>(null);
  const [bookmarkPrompt, setBookmarkPrompt] = useState<{
    page: number;
    surah: number;
    ayah: number;
  } | null>(null);
  const [notePrompt, setNotePrompt] = useState<{
    ayah: AyahRecord;
    editing?: NoteItem;
  } | null>(null);
  const [showReciterPicker, setShowReciterPicker] = useState(false);
  const [showSurahAudioPicker, setShowSurahAudioPicker] = useState(false);
  const [showRepeatModal, setShowRepeatModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-sepia', 'theme-parchment', 'theme-night', 'dark');
    if (preferences.themeMode === 'night') {
      root.classList.add('theme-night', 'dark');
    } else if (preferences.themeMode === 'parchment') {
      root.classList.add('theme-parchment');
    } else {
      root.classList.add('theme-sepia');
    }
  }, [preferences.themeMode]);

  const initQuranData = useCallback(() => {
    setLoadError(null);
    quranDataService
      .ensureInitialized()
      .then(() => setDataReady(true))
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'تعذر تحميل بيانات المصحف');
      });
  }, []);

  useEffect(() => {
    initQuranData();
  }, [initQuranData]);

  const updatePrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = {...prev, ...patch};
      savePreferences(next);
      return next;
    });
  }, []);

  const handleChangePage = useCallback(
    (page: number) => {
      const safe = Math.min(604, Math.max(1, page));
      setCurrentPage(safe);
      updatePrefs({lastPage: safe});
    },
    [updatePrefs]
  );

  const {
    playbackState,
    playPage,
    playFromAyah,
    playSurah,
    togglePlayPause,
    skipToNextAyah,
    skipToPreviousAyah,
    skipToNextSurah,
    skipToPreviousSurah,
    stopPlayback,
    setReciter,
    applyRepeatSettings,
  } = useRecitationPlayer(
    preferences.selectedReciterId,
    preferences.offlineOnlyPlayback,
    (newPage) => {
      handleChangePage(newPage);
    }
  );

  // Check Reminders while web app is open
  useEffect(() => {
    if (!preferences.dailyReminderEnabled && !preferences.fridayKahfReminderEnabled) return;
    const interval = window.setInterval(() => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const now = new Date();
      const dateKey = now.toISOString().slice(0, 10);

      if (
        preferences.dailyReminderEnabled &&
        now.getHours() === preferences.reminderHour &&
        now.getMinutes() === preferences.reminderMinute
      ) {
        const sentKey = `mushaf_daily_notified_${dateKey}`;
        if (!sessionStorage.getItem(sentKey)) {
          sessionStorage.setItem(sentKey, '1');
          new Notification('القرآن - مصحف المدينة', {
            body: 'تذكير بقراءة وردك اليومي من القرآن الكريم.',
          });
        }
      }

      if (
        preferences.fridayKahfReminderEnabled &&
        now.getDay() === 5 &&
        now.getHours() === 9 &&
        now.getMinutes() === 0
      ) {
        const kahfKey = `mushaf_kahf_notified_${dateKey}`;
        if (!sessionStorage.getItem(kahfKey)) {
          sessionStorage.setItem(kahfKey, '1');
          new Notification('الجمعة · سورة الكهف', {
            body: 'لا تنس قراءة سورة الكهف اليوم (صفحة 293).',
          });
        }
      }
    }, 30000);
    return () => window.clearInterval(interval);
  }, [
    preferences.dailyReminderEnabled,
    preferences.reminderHour,
    preferences.reminderMinute,
    preferences.fridayKahfReminderEnabled,
  ]);

  const downloadedSurahNumbers = useMemo(() => {
    const set = new Set<number>();
    for (const item of downloadedRecords) {
      if (item.reciterId === preferences.selectedReciterId) {
        set.add(item.surahNumber);
      }
    }
    return set;
  }, [downloadedRecords, preferences.selectedReciterId]);

  const handleSaveBookmark = (
    page: number,
    surah: number,
    ayah: number,
    label: string,
    colorHex: string,
    isKhatmahPin: boolean
  ) => {
    const surahName = quranDataService.getSurahName(surah);
    const nextItem: BookmarkItem = {
      id: `bm_${Date.now()}`,
      page,
      surah,
      ayah,
      surahName,
      label,
      colorHex,
      isKhatmahPin,
      createdAt: Date.now(),
    };
    setBookmarks((prev) => {
      const cleaned = isKhatmahPin
        ? prev.map((b) => ({...b, isKhatmahPin: false}))
        : prev;
      const updated = [nextItem, ...cleaned];
      saveBookmarks(updated);
      return updated;
    });
    notify('تم حفظ العلامة المرجعية');
  };

  const handleDeleteBookmark = (id: string) => {
    setBookmarks((prev) => {
      const updated = prev.filter((b) => b.id !== id);
      saveBookmarks(updated);
      return updated;
    });
  };

  const handleSaveNote = (
    ayah: AyahRecord,
    title: string,
    body: string,
    tags: string,
    editingId?: string
  ) => {
    const surahName = quranDataService.getSurahName(ayah.surah);
    setNotes((prev) => {
      let updated: NoteItem[];
      if (editingId) {
        updated = prev.map((n) =>
          n.id === editingId ? {...n, title, body, tags, updatedAt: Date.now()} : n
        );
      } else {
        const created: NoteItem = {
          id: `note_${Date.now()}`,
          surah: ayah.surah,
          ayah: ayah.ayah,
          page: ayah.page,
          surahName,
          title,
          body,
          tags,
          updatedAt: Date.now(),
        };
        updated = [created, ...prev];
      }
      saveNotes(updated);
      return updated;
    });
    notify(editingId ? 'تم تحديث الملاحظة' : 'تم حفظ الملاحظة');
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      saveNotes(updated);
      return updated;
    });
  };

  const handleToggleFavoriteReciter = (reciterId: string) => {
    const exists = preferences.favoriteReciterIds.includes(reciterId);
    const updated = exists
      ? preferences.favoriteReciterIds.filter((id) => id !== reciterId)
      : [...preferences.favoriteReciterIds, reciterId];
    updatePrefs({favoriteReciterIds: updated});
  };

  const handleImportData = (data: {
    lastPage?: number;
    bookmarks: BookmarkItem[];
    notes: NoteItem[];
  }) => {
    if (data.lastPage) {
      handleChangePage(data.lastPage);
    }
    if (data.bookmarks.length > 0) {
      setBookmarks((prev) => {
        const merged = [...data.bookmarks, ...prev];
        saveBookmarks(merged);
        return merged;
      });
    }
    if (data.notes.length > 0) {
      setNotes((prev) => {
        const merged = [...data.notes, ...prev];
        saveNotes(merged);
        return merged;
      });
    }
  };

  const handleNavigateTafsirAyah = (delta: number) => {
    if (!tafsirState) return;
    const nextGlobal = tafsirState.ayah.globalNumber + delta;
    const found = quranDataService.allAyahs.find((a) => a.globalNumber === nextGlobal);
    if (found) {
      setTafsirState({...tafsirState, ayah: found});
      setSelectedAyah(found);
      handleChangePage(found.page);
    }
  };

  const navItems: Array<{id: AppSection; label: string; icon: React.ComponentType<{className?: string}>}> = [
    {id: 'reader', label: 'المصحف', icon: BookOpen},
    {id: 'index', label: 'الفهرس', icon: Search},
    {id: 'bookmarks', label: 'العلامات', icon: Bookmark},
    {id: 'downloads', label: 'التلاوات', icon: Headphones},
    {id: 'android', label: 'التطبيق', icon: Smartphone},
  ];

  const pageSurahName = useMemo(() => {
    if (!dataReady) return 'سورة الفاتحة';
    const first = quranDataService.getAyahsForPage(currentPage)[0];
    return quranDataService.getSurahName(first?.surah ?? 1);
  }, [dataReady, currentPage]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--mushaf-bg)] text-[var(--mushaf-ink)] transition-colors">
      {/* Top Bar: Clean 3-Zone Contract */}
      <header className="sticky top-0 z-40 border-b border-[var(--mushaf-outline)]/70 bg-[var(--mushaf-toolbar)] backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('reader')}
            className="font-amiri text-xl sm:text-2xl font-bold text-[var(--mushaf-primary)] whitespace-nowrap shrink-0"
          >
            مصحف المدينة
          </button>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {[
              {id: 'reader' as AppSection, label: 'المصحف'},
              {id: 'index' as AppSection, label: 'الفهرس والبحث'},
              {id: 'bookmarks' as AppSection, label: 'العلامات والختمة'},
              {id: 'downloads' as AppSection, label: 'التلاوات'},
              {id: 'android' as AppSection, label: 'تطبيق الأندرويد'},
              {id: 'settings' as AppSection, label: 'الإعدادات'},
            ].map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[var(--mushaf-primary)] border-[var(--mushaf-primary)]'
                      : 'text-[var(--mushaf-secondary-ink)] border-transparent hover:text-[var(--mushaf-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('settings')}
              aria-label="الإعدادات"
              className="md:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[var(--mushaf-surface-variant)]"
            >
              <Settings className="w-5 h-5" />
            </button>
            <a
              href={APK_DOWNLOAD_URL}
              download="mushaf-almadinah.apk"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 py-2 rounded-lg bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] hover:opacity-90 inline-flex items-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>تنزيل APK</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-8">
        {!dataReady ? (
          <div className="max-w-lg mx-auto px-6 py-24 text-center space-y-5">
            <img
              src="/src/assets/images/mushaf_app_emblem_1796589805221.jpg"
              alt="شعار مصحف المدينة المنورة"
              referrerPolicy="no-referrer"
              className="w-20 h-20 mx-auto rounded-2xl object-cover border border-[var(--mushaf-gold)]/60"
            />
            <h1 className="font-amiri text-3xl font-bold text-[var(--mushaf-primary)]">
              القرآن - مصحف المدينة المنورة
            </h1>
            {loadError ? (
              <div className="space-y-3">
                <p className="text-sm text-red-700 dark:text-red-300">{loadError}</p>
                <button
                  type="button"
                  onClick={initQuranData}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--mushaf-primary)] text-[var(--mushaf-primary-fg)] text-sm font-bold"
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[var(--mushaf-secondary-ink)]">
                  جاري تجهيز آيات وسور مصحف المدينة المنورة...
                </p>
                <div className="w-48 h-1.5 mx-auto rounded-full bg-[var(--mushaf-surface-variant)] overflow-hidden">
                  <div className="w-1/2 h-full bg-[var(--mushaf-primary)] animate-pulse rounded-full" />
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {activeSection === 'reader' && (
              <MushafReaderView
                currentPage={currentPage}
                preferences={preferences}
                playbackState={playbackState}
                bookmarks={bookmarks}
                downloadedSurahNumbers={downloadedSurahNumbers}
                selectedAyah={selectedAyah}
                onChangePage={handleChangePage}
                onUpdatePrefs={updatePrefs}
                onSelectAyah={(ayah) => {
                  setSelectedAyah(ayah);
                  setActionAyah(ayah);
                }}
                onOpenIndex={() => setActiveSection('index')}
                onOpenBookmarks={() => setActiveSection('bookmarks')}
                onRequestAddBookmark={(page, surah, ayah) =>
                  setBookmarkPrompt({page, surah, ayah})
                }
                onOpenReciterPicker={() => setShowReciterPicker(true)}
                onOpenSurahAudioPicker={() => setShowSurahAudioPicker(true)}
                onOpenRepeatModal={() => setShowRepeatModal(true)}
                onTogglePlayPause={() => void togglePlayPause(currentPage)}
                onSkipPrevAyah={() => void skipToPreviousAyah()}
                onSkipNextAyah={() => void skipToNextAyah()}
                onSkipPrevSurah={() => void skipToPreviousSurah()}
                onSkipNextSurah={() => void skipToNextSurah()}
                onStopPlayback={stopPlayback}
              />
            )}

            {activeSection === 'index' && (
              <IndexSearchView
                surahs={quranDataService.surahs}
                juzList={quranDataService.juzList}
                onNavigateToPage={(pg) => {
                  handleChangePage(pg);
                  setActiveSection('reader');
                }}
                onNavigateToAyah={(ayah) => {
                  setSelectedAyah(ayah);
                  handleChangePage(ayah.page);
                  setActiveSection('reader');
                }}
              />
            )}

            {activeSection === 'bookmarks' && (
              <BookmarksNotesView
                currentPage={currentPage}
                bookmarks={bookmarks}
                notes={notes}
                onOpenPage={(pg) => {
                  handleChangePage(pg);
                  setActiveSection('reader');
                }}
                onAddBookmarkForCurrentPage={() => {
                  const first = quranDataService.getAyahsForPage(currentPage)[0];
                  setBookmarkPrompt({
                    page: currentPage,
                    surah: first?.surah ?? 1,
                    ayah: first?.ayah ?? 1,
                  });
                }}
                onDeleteBookmark={handleDeleteBookmark}
                onEditNote={(note) => {
                  const found =
                    quranDataService.getAyah(note.surah, note.ayah) ??
                    quranDataService.allAyahs[0];
                  setNotePrompt({ayah: found, editing: note});
                }}
                onDeleteNote={handleDeleteNote}
              />
            )}

            {activeSection === 'downloads' && (
              <DownloadsAudioView
                surahs={quranDataService.surahs}
                juzList={quranDataService.juzList}
                selectedReciterId={preferences.selectedReciterId}
                favoriteReciterIds={preferences.favoriteReciterIds}
                offlineOnlyPlayback={preferences.offlineOnlyPlayback}
                downloadedRecords={downloadedRecords}
                onOpenReciterPicker={() => setShowReciterPicker(true)}
                onToggleFavoriteReciter={handleToggleFavoriteReciter}
                onToggleOfflineOnly={(val) => updatePrefs({offlineOnlyPlayback: val})}
                onPlaySurah={(surahNum) => {
                  const s = quranDataService.surahs[surahNum - 1];
                  if (s) handleChangePage(s.startPage);
                  void playSurah(surahNum);
                  setActiveSection('reader');
                }}
                onRefreshDownloads={() => setDownloadedRecords(getDownloadedIndex())}
                onNotify={notify}
              />
            )}

            {activeSection === 'android' && (
              <AndroidAppShowcaseView
                onOpenReader={() => setActiveSection('reader')}
                onNotify={notify}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsSyncView
                preferences={preferences}
                currentPage={currentPage}
                bookmarks={bookmarks}
                notes={notes}
                onUpdatePrefs={updatePrefs}
                onImportData={handleImportData}
                onNotify={notify}
              />
            )}
          </>
        )}
      </main>

      {/* Quiet Footer with Direct APK & Repo Links */}
      <footer className="hidden md:block border-t border-[var(--mushaf-outline)]/60 bg-[var(--mushaf-surface)]/70 py-5">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--mushaf-secondary-ink)]">
          <p className="font-amiri text-base text-[var(--mushaf-ink)]">
            القرآن الكريم · مصحف المدينة المنورة برواية حفص
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={APK_DOWNLOAD_URL}
              download="mushaf-almadinah.apk"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--mushaf-primary)] font-semibold"
            >
              تنزيل تطبيق الأندرويد (mushaf-almadinah.apk)
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--mushaf-primary)]"
            >
              مستودع المشروع على GitHub
            </a>
            <button
              type="button"
              onClick={() => setActiveSection('settings')}
              className="hover:text-[var(--mushaf-primary)]"
            >
              الإعدادات والمزامنة
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (<= 15% sticky height cap) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-[var(--mushaf-outline)] bg-[var(--mushaf-toolbar)] backdrop-blur-md grid grid-cols-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                active ? 'text-[var(--mushaf-primary)]' : 'text-[var(--mushaf-secondary-ink)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Bottom Sheets */}
      {actionAyah && (
        <AyahActionModal
          ayah={actionAyah}
          surahName={quranDataService.getSurahName(actionAyah.surah)}
          onClose={() => setActionAyah(null)}
          onPlayFromHere={() => {
            const target = actionAyah;
            setActionAyah(null);
            void playFromAyah(target.surah, target.ayah);
          }}
          onOpenTafsir={(source) => {
            const target = actionAyah;
            setActionAyah(null);
            setTafsirState({ayah: target, source});
          }}
          onAddBookmark={() => {
            const target = actionAyah;
            setActionAyah(null);
            setBookmarkPrompt({page: target.page, surah: target.surah, ayah: target.ayah});
          }}
          onAddNote={() => {
            const target = actionAyah;
            setActionAyah(null);
            setNotePrompt({ayah: target});
          }}
          onShare={() => {
            const target = actionAyah;
            setActionAyah(null);
            setShareModal({ayah: target});
          }}
        />
      )}

      {tafsirState && (
        <TafsirModal
          ayah={tafsirState.ayah}
          source={tafsirState.source}
          onSelectSource={(source) => setTafsirState({...tafsirState, source})}
          onNavigateAyah={handleNavigateTafsirAyah}
          onShareCard={(tafsirText) => {
            const target = tafsirState.ayah;
            setTafsirState(null);
            setShareModal({ayah: target, extraText: tafsirText});
          }}
          onNotify={notify}
          onClose={() => setTafsirState(null)}
        />
      )}

      {shareModal && (
        <ShareAyahCardModal
          ayah={shareModal.ayah}
          initialExtraText={shareModal.extraText}
          onNotify={notify}
          onClose={() => setShareModal(null)}
        />
      )}

      {bookmarkPrompt && (
        <AddBookmarkModal
          page={bookmarkPrompt.page}
          surah={bookmarkPrompt.surah}
          ayah={bookmarkPrompt.ayah}
          surahName={quranDataService.getSurahName(bookmarkPrompt.surah)}
          onSave={(label, colorHex, isKhatmahPin) =>
            handleSaveBookmark(
              bookmarkPrompt.page,
              bookmarkPrompt.surah,
              bookmarkPrompt.ayah,
              label,
              colorHex,
              isKhatmahPin
            )
          }
          onClose={() => setBookmarkPrompt(null)}
        />
      )}

      {notePrompt && (
        <AddNoteModal
          surahName={quranDataService.getSurahName(notePrompt.ayah.surah)}
          ayah={notePrompt.ayah.ayah}
          page={notePrompt.ayah.page}
          initialTitle={notePrompt.editing?.title}
          initialBody={notePrompt.editing?.body}
          initialTags={notePrompt.editing?.tags}
          onSave={(title, body, tags) =>
            handleSaveNote(notePrompt.ayah, title, body, tags, notePrompt.editing?.id)
          }
          onClose={() => setNotePrompt(null)}
        />
      )}

      {showReciterPicker && (
        <ReciterPickerModal
          selectedReciterId={preferences.selectedReciterId}
          favoriteIds={preferences.favoriteReciterIds}
          onSelect={(reciterId) => {
            updatePrefs({selectedReciterId: reciterId});
            void setReciter(reciterId);
          }}
          onToggleFavorite={handleToggleFavoriteReciter}
          onClose={() => setShowReciterPicker(false)}
        />
      )}

      {showSurahAudioPicker && (
        <SurahAudioPickerModal
          surahs={quranDataService.surahs}
          currentSurahNumber={
            playbackState.hasActiveQueue
              ? playbackState.currentSurah
              : quranDataService.getAyahsForPage(currentPage)[0]?.surah ?? 1
          }
          selectedReciterId={preferences.selectedReciterId}
          downloadedSurahNumbers={downloadedSurahNumbers}
          onSelectSurah={(surah) => {
            handleChangePage(surah.startPage);
            void playSurah(surah.number);
          }}
          onClose={() => setShowSurahAudioPicker(false)}
        />
      )}

      {showRepeatModal && (
        <RepeatSettingsModal
          playbackState={playbackState}
          currentPage={currentPage}
          currentSurahName={pageSurahName}
          onApply={(scope, scopeCount, ayahCount, startIfIdle) =>
            void applyRepeatSettings(scope, scopeCount, ayahCount, startIfIdle, currentPage)
          }
          onDisableAll={() =>
            void applyRepeatSettings('continuous', 1, 1, false, currentPage)
          }
          onClose={() => setShowRepeatModal(false)}
        />
      )}

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[var(--mushaf-ink)] text-[var(--mushaf-bg)] text-xs sm:text-sm font-semibold shadow-xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
