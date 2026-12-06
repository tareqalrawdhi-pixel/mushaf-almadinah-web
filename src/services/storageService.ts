import {RECITERS} from '../data/catalogs';
import {BookmarkItem, NoteItem, UserPreferences} from '../types/quran';

const PREFS_KEY = 'mushaf_almadinah_prefs_v1';
const BOOKMARKS_KEY = 'mushaf_almadinah_bookmarks_v1';
const NOTES_KEY = 'mushaf_almadinah_notes_v1';

export const DEFAULT_PREFERENCES: UserPreferences = {
  lastPage: 1,
  themeMode: 'sepia',
  displayMode: 'official_pages',
  pageFrameStyle: 'none',
  flexibleFontSizePx: 24,
  reversePageSwipe: false,
  selectedReciterId: RECITERS[0].id,
  favoriteReciterIds: [],
  dailyReminderEnabled: false,
  reminderHour: 20,
  reminderMinute: 0,
  fridayKahfReminderEnabled: false,
  offlineOnlyPlayback: false,
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return {...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<UserPreferences>)};
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

export function loadBookmarks(): BookmarkItem[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BookmarkItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(items: BookmarkItem[]): void {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(items));
}

export function loadNotes(): NoteItem[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as NoteItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotes(items: NoteItem[]): void {
  localStorage.setItem(NOTES_KEY, JSON.stringify(items));
}

export interface MushafSyncPayload {
  version: number;
  exportedAt: number;
  lastPage: number;
  bookmarks: Array<{
    page: number;
    surah: number;
    ayah: number;
    surahName: string;
    label: string;
    colorHex: string;
    isKhatmahPin: boolean;
    createdAt: number;
  }>;
  notes: Array<{
    surah: number;
    ayah: number;
    page: number;
    surahName: string;
    title: string;
    body: string;
    tags: string;
    updatedAt: number;
  }>;
}

export function exportSyncJsonPayload(
  lastPage: number,
  bookmarks: BookmarkItem[],
  notes: NoteItem[]
): string {
  const payload: MushafSyncPayload = {
    version: 1,
    exportedAt: Date.now(),
    lastPage,
    bookmarks: bookmarks.map((b) => ({
      page: b.page,
      surah: b.surah,
      ayah: b.ayah,
      surahName: b.surahName,
      label: b.label,
      colorHex: b.colorHex,
      isKhatmahPin: b.isKhatmahPin,
      createdAt: b.createdAt,
    })),
    notes: notes.map((n) => ({
      surah: n.surah,
      ayah: n.ayah,
      page: n.page,
      surahName: n.surahName,
      title: n.title,
      body: n.body,
      tags: n.tags,
      updatedAt: n.updatedAt,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedSyncJson(rawJson: string): {
  lastPage?: number;
  bookmarks: BookmarkItem[];
  notes: NoteItem[];
} {
  const parsed = JSON.parse(rawJson) as Partial<MushafSyncPayload>;
  if (!parsed || (!Array.isArray(parsed.bookmarks) && !Array.isArray(parsed.notes))) {
    throw new Error('صيغة ملف المزامنة غير صالحة');
  }

  const bookmarks: BookmarkItem[] = (parsed.bookmarks ?? []).map((b, idx) => ({
    id: `imp_bm_${Date.now()}_${idx}`,
    page: Math.min(604, Math.max(1, Number(b.page) || 1)),
    surah: Number(b.surah) || 1,
    ayah: Number(b.ayah) || 1,
    surahName: String(b.surahName || 'سورة الفاتحة'),
    label: String(b.label || 'علامة مرجعية'),
    colorHex: String(b.colorHex || '#C89B3C'),
    isKhatmahPin: Boolean(b.isKhatmahPin),
    createdAt: Number(b.createdAt) || Date.now(),
  }));

  const notes: NoteItem[] = (parsed.notes ?? []).map((n, idx) => ({
    id: `imp_note_${Date.now()}_${idx}`,
    surah: Number(n.surah) || 1,
    ayah: Number(n.ayah) || 1,
    page: Math.min(604, Math.max(1, Number(n.page) || 1)),
    surahName: String(n.surahName || 'سورة الفاتحة'),
    title: String(n.title || ''),
    body: String(n.body || ''),
    tags: String(n.tags || ''),
    updatedAt: Number(n.updatedAt) || Date.now(),
  }));

  return {
    lastPage: typeof parsed.lastPage === 'number' ? Math.min(604, Math.max(1, parsed.lastPage)) : undefined,
    bookmarks,
    notes,
  };
}
