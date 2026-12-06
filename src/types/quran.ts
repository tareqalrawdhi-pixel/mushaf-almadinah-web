export type ReadingThemeMode = 'parchment' | 'sepia' | 'night';

export type ReadingDisplayMode = 'official_pages' | 'flexible_text';

export type PageFrameStyle = 'none' | 'classic_ornate' | 'slim_ornate';

export type TafsirSource = 'muyassar' | 'jalalayn' | 'word_meanings';

export type RepeatScope = 'continuous' | 'page' | 'surah';

export type ShareCardTheme = 'parchment_gold' | 'emerald_night' | 'royal_ivory';

export type AppSection = 'reader' | 'index' | 'bookmarks' | 'downloads' | 'android' | 'settings';

export interface SurahInfo {
  number: number;
  name: string;
  isMeccan: boolean;
  ayahCount: number;
  startPage: number;
}

export interface AyahRecord {
  globalNumber: number;
  surah: number;
  ayah: number;
  page: number;
  juz: number;
  hizbQuarter: number;
  hasSajda: boolean;
  textUthmani: string;
  textClean: string;
}

export interface AyahBound {
  surah: number;
  ayah: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface JuzInfo {
  number: number;
  arabicName: string;
  startSurah: number;
  startAyah: number;
  startPage: number;
}

export interface ReciterInfo {
  id: string;
  arabicName: string;
  styleLabel: string;
  everyAyahFolder: string;
  kbPerAyahEstimate: number;
}

export interface BookmarkItem {
  id: string;
  page: number;
  surah: number;
  ayah: number;
  surahName: string;
  label: string;
  colorHex: string;
  isKhatmahPin: boolean;
  createdAt: number;
}

export interface NoteItem {
  id: string;
  surah: number;
  ayah: number;
  page: number;
  surahName: string;
  title: string;
  body: string;
  tags: string;
  updatedAt: number;
}

export interface UserPreferences {
  lastPage: number;
  themeMode: ReadingThemeMode;
  displayMode: ReadingDisplayMode;
  pageFrameStyle: PageFrameStyle;
  flexibleFontSizePx: number;
  reversePageSwipe: boolean;
  selectedReciterId: string;
  favoriteReciterIds: string[];
  dailyReminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  fridayKahfReminderEnabled: boolean;
  offlineOnlyPlayback: boolean;
}

export interface DownloadedSurahRecord {
  reciterId: string;
  surahNumber: number;
  ayahCount: number;
  totalBytes: number;
  downloadedAt: number;
}

export interface PlaybackState {
  isPlaying: boolean;
  isBuffering: boolean;
  hasActiveQueue: boolean;
  currentSurah: number;
  currentAyah: number;
  currentPage: number;
  currentSurahName: string;
  reciterId: string;
  repeatScope: RepeatScope;
  scopeRepeatCount: number; // 0 = infinite
  currentScopeCycle: number;
  ayahRepeatCount: number; // 1 = no repeat, 0 = infinite
  currentAyahRepeat: number;
  isPlayingOffline: boolean | null;
  errorMessage: string | null;
}

export interface ReleaseInfo {
  apkDownloadUrl: string;
  repoUrl: string;
  releasesPageUrl: string;
  apkFileName: string;
  hasPublishedRelease: boolean;
  tagName: string | null;
  releaseName?: string | null;
  publishedAt: string | null;
  apkSizeBytes: number | null;
  apkReady: boolean;
}
