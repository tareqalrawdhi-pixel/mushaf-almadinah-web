import {getReciterById} from '../data/catalogs';
import {AyahRecord, DownloadedSurahRecord} from '../types/quran';

const AUDIO_CACHE_NAME = 'mushaf-almadinah-audio-v1';
const DOWNLOADED_INDEX_KEY = 'mushaf_downloaded_surahs_v1';

export function buildEveryAyahUrl(folder: string, surah: number, ayah: number): string {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  return `https://everyayah.com/data/${folder}/${s}${a}.mp3`;
}

export function getDownloadedIndex(): DownloadedSurahRecord[] {
  try {
    const raw = localStorage.getItem(DOWNLOADED_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DownloadedSurahRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDownloadedIndex(records: DownloadedSurahRecord[]): void {
  localStorage.setItem(DOWNLOADED_INDEX_KEY, JSON.stringify(records));
}

export async function resolvePlayableAudioUrl(
  reciterId: string,
  surah: number,
  ayah: number,
  offlineOnly: boolean
): Promise<{url: string; isOffline: boolean} | null> {
  const reciter = getReciterById(reciterId);
  const remoteUrl = buildEveryAyahUrl(reciter.everyAyahFolder, surah, ayah);

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const cached = await cache.match(remoteUrl);
      if (cached) {
        const blob = await cached.blob();
        return {url: URL.createObjectURL(blob), isOffline: true};
      }
    } catch {
      // Cache API unavailable or blocked; fall back to remote URL
    }
  }

  if (offlineOnly) {
    return null;
  }

  return {url: remoteUrl, isOffline: false};
}

export async function downloadSurahToCache(
  reciterId: string,
  surahNumber: number,
  ayahs: AyahRecord[],
  onProgress: (completed: number, total: number) => void,
  signal?: AbortSignal
): Promise<DownloadedSurahRecord> {
  const reciter = getReciterById(reciterId);
  const cache = typeof caches !== 'undefined' ? await caches.open(AUDIO_CACHE_NAME) : null;
  let totalBytes = 0;
  const total = ayahs.length;

  for (let i = 0; i < total; i++) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const ayah = ayahs[i];
    const url = buildEveryAyahUrl(reciter.everyAyahFolder, ayah.surah, ayah.ayah);

    if (cache) {
      const existing = await cache.match(url);
      if (existing) {
        const buf = await existing.clone().arrayBuffer();
        totalBytes += buf.byteLength;
        onProgress(i + 1, total);
        continue;
      }
    }

    const res = await fetch(url, {signal});
    if (!res.ok) {
      throw new Error(`فشل تنزيل الآية ${ayah.ayah}`);
    }
    const clone = res.clone();
    const buf = await res.arrayBuffer();
    totalBytes += buf.byteLength;
    if (cache) {
      await cache.put(url, clone);
    }
    onProgress(i + 1, total);
  }

  const record: DownloadedSurahRecord = {
    reciterId,
    surahNumber,
    ayahCount: total,
    totalBytes,
    downloadedAt: Date.now(),
  };

  const current = getDownloadedIndex().filter(
    (item) => !(item.reciterId === reciterId && item.surahNumber === surahNumber)
  );
  current.push(record);
  saveDownloadedIndex(current);
  return record;
}

export async function deleteSurahFromCache(
  reciterId: string,
  surahNumber: number,
  ayahs: AyahRecord[]
): Promise<void> {
  const reciter = getReciterById(reciterId);
  if (typeof caches !== 'undefined') {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    await Promise.all(
      ayahs.map((a) => cache.delete(buildEveryAyahUrl(reciter.everyAyahFolder, a.surah, a.ayah)))
    );
  }
  const current = getDownloadedIndex().filter(
    (item) => !(item.reciterId === reciterId && item.surahNumber === surahNumber)
  );
  saveDownloadedIndex(current);
}

export async function deleteAllForReciterFromCache(reciterId: string): Promise<void> {
  const reciter = getReciterById(reciterId);
  if (typeof caches !== 'undefined') {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const keys = await cache.keys();
    await Promise.all(
      keys
        .filter((req) => req.url.includes(`/${reciter.everyAyahFolder}/`))
        .map((req) => cache.delete(req))
    );
  }
  const current = getDownloadedIndex().filter((item) => item.reciterId !== reciterId);
  saveDownloadedIndex(current);
}

export function formatBytesArabic(bytes: number): string {
  if (bytes <= 0) return '0 ك.ب';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} م.ب`;
  const kb = bytes / 1024;
  return `${Math.round(kb)} ك.ب`;
}
