import {JUZ_NAMES} from '../data/catalogs';
import {AyahBound, AyahRecord, JuzInfo, SurahInfo, TafsirSource} from '../types/quran';

interface RawQuranJson {
  surahs: Array<{n: number; name: string; type: string; count: number; page: number}>;
  ayahs: Array<{
    g: number;
    s: number;
    a: number;
    p: number;
    j: number;
    h: number;
    sj?: boolean;
    u: string;
    c: string;
  }>;
}

type RawBoundsJson = Record<string, Array<[number, number, number, number, number, number]>>;

const DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export function normalizeArabic(input: string): string {
  return input
    .replace(DIACRITICS_REGEX, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/سوره\s*/g, '')
    .replace(/سورة\s*/g, '')
    .trim();
}

class QuranDataService {
  private initPromise: Promise<void> | null = null;
  private initialized = false;

  public surahs: SurahInfo[] = [];
  public allAyahs: AyahRecord[] = [];
  public juzList: JuzInfo[] = [];
  private ayahsByPage = new Map<number, AyahRecord[]>();
  private ayahsBySurah = new Map<number, AyahRecord[]>();
  private ayahByKey = new Map<string, AyahRecord>();
  private hizbQuarterStartGlobal = new Map<number, number>();
  private searchCorpus: Array<{ayah: AyahRecord; normalized: string}> = [];

  private boundsPromise: Promise<void> | null = null;
  private boundsByPage = new Map<number, AyahBound[]>();

  private tafsirCache = new Map<TafsirSource, Record<string, string>>();
  private tafsirPromises = new Map<TafsirSource, Promise<Record<string, string>>>();

  async ensureInitialized(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const response = await fetch('/api/assets/quran_data.json');
      if (!response.ok) {
        throw new Error('تعذر تحميل بيانات المصحف الشريف');
      }
      const raw = (await response.json()) as RawQuranJson;

      const parsedSurahs: SurahInfo[] = raw.surahs.map((s) => ({
        number: s.n,
        name: s.name,
        isMeccan: s.type === 'M',
        ayahCount: s.count,
        startPage: s.page,
      }));

      const parsedAyahs: AyahRecord[] = [];
      const juzStarts = new Map<number, AyahRecord>();

      for (const item of raw.ayahs) {
        const record: AyahRecord = {
          globalNumber: item.g,
          surah: item.s,
          ayah: item.a,
          page: item.p,
          juz: item.j,
          hizbQuarter: item.h,
          hasSajda: Boolean(item.sj),
          textUthmani: item.u,
          textClean: item.c,
        };
        parsedAyahs.push(record);

        const pageList = this.ayahsByPage.get(record.page);
        if (pageList) pageList.push(record);
        else this.ayahsByPage.set(record.page, [record]);

        const surahList = this.ayahsBySurah.get(record.surah);
        if (surahList) surahList.push(record);
        else this.ayahsBySurah.set(record.surah, [record]);

        this.ayahByKey.set(`${record.surah}:${record.ayah}`, record);
        this.searchCorpus.push({ayah: record, normalized: normalizeArabic(record.textClean)});

        if (!juzStarts.has(record.juz)) {
          juzStarts.set(record.juz, record);
        }
        if (!this.hizbQuarterStartGlobal.has(record.hizbQuarter)) {
          this.hizbQuarterStartGlobal.set(record.hizbQuarter, record.globalNumber);
        }
      }

      const juzItems: JuzInfo[] = [];
      for (let j = 1; j <= 30; j++) {
        const first = juzStarts.get(j);
        if (first) {
          juzItems.push({
            number: j,
            arabicName: JUZ_NAMES[j - 1] ?? `الجزء ${j}`,
            startSurah: first.surah,
            startAyah: first.ayah,
            startPage: first.page,
          });
        }
      }

      this.surahs = parsedSurahs;
      this.allAyahs = parsedAyahs;
      this.juzList = juzItems;
      this.initialized = true;
    })();

    return this.initPromise;
  }

  getSurahName(surahNumber: number): string {
    return this.surahs[surahNumber - 1]?.name ?? `سورة ${surahNumber}`;
  }

  getAyahsForPage(page: number): AyahRecord[] {
    return this.ayahsByPage.get(page) ?? [];
  }

  getAyahsForSurah(surah: number): AyahRecord[] {
    return this.ayahsBySurah.get(surah) ?? [];
  }

  getAyah(surah: number, ayah: number): AyahRecord | undefined {
    return this.ayahByKey.get(`${surah}:${ayah}`);
  }

  milestoneLabelForAyah(ayah: AyahRecord): string | null {
    if (this.hizbQuarterStartGlobal.get(ayah.hizbQuarter) !== ayah.globalNumber) {
      return null;
    }
    const h = Math.min(240, Math.max(1, ayah.hizbQuarter));
    const juz = Math.min(30, Math.max(1, ayah.juz));
    const hizb = Math.floor((h - 1) / 4) + 1;
    const quarterInHizb = (h - 1) % 4;
    const isJuzStart = (h - 1) % 8 === 0;

    if (quarterInHizb === 0) {
      return isJuzStart ? `الجزء ${juz}` : `الحزب ${hizb}`;
    }
    if (quarterInHizb === 1) return `ربع الحزب ${hizb}`;
    if (quarterInHizb === 2) return `نصف الحزب ${hizb}`;
    return `ثلاثة أرباع الحزب ${hizb}`;
  }

  getPageDivisionMilestone(page: number): string | null {
    const ayahs = this.getAyahsForPage(page);
    for (const a of ayahs) {
      const label = this.milestoneLabelForAyah(a);
      if (label) return label;
    }
    return null;
  }

  async getBoundsForPage(page: number): Promise<AyahBound[]> {
    if (this.boundsByPage.size > 0) {
      return this.boundsByPage.get(page) ?? [];
    }
    if (!this.boundsPromise) {
      this.boundsPromise = (async () => {
        const res = await fetch('/api/assets/ayah_bounds.json');
        if (!res.ok) return;
        const raw = (await res.json()) as RawBoundsJson;
        for (const [pgKey, list] of Object.entries(raw)) {
          const pg = Number.parseInt(pgKey, 10);
          if (!Number.isFinite(pg)) continue;
          this.boundsByPage.set(
            pg,
            list.map(([surah, ayah, minX, minY, maxX, maxY]) => ({
              surah,
              ayah,
              minX,
              minY,
              maxX,
              maxY,
            }))
          );
        }
      })();
    }
    await this.boundsPromise;
    return this.boundsByPage.get(page) ?? [];
  }

  async getTafsirText(source: TafsirSource, surah: number, ayah: number): Promise<string> {
    let map = this.tafsirCache.get(source);
    if (!map) {
      let pending = this.tafsirPromises.get(source);
      if (!pending) {
        const fileName =
          source === 'muyassar'
            ? 'tafsir_muyassar.json'
            : source === 'jalalayn'
              ? 'tafsir_jalalayn.json'
              : 'word_meanings.json';
        pending = fetch(`/api/assets/${fileName}`)
          .then((r) => {
            if (!r.ok) throw new Error('تعذر تحميل التفسير');
            return r.json() as Promise<Record<string, string>>;
          })
          .then((json) => {
            this.tafsirCache.set(source, json);
            return json;
          });
        this.tafsirPromises.set(source, pending);
      }
      map = await pending;
    }

    return map[`${surah}:${ayah}`] ?? '';
  }

  searchAyahs(query: string, limit = 80): AyahRecord[] {
    const clean = normalizeArabic(query);
    if (clean.length < 2) return [];
    const results: AyahRecord[] = [];
    for (const entry of this.searchCorpus) {
      if (entry.normalized.includes(clean)) {
        results.push(entry.ayah);
        if (results.length >= limit) break;
      }
    }
    return results;
  }
}

export const quranDataService = new QuranDataService();
