import {useCallback, useEffect, useRef, useState} from 'react';
import {RECITERS} from '../data/catalogs';
import {resolvePlayableAudioUrl} from '../services/audioCacheService';
import {quranDataService} from '../services/quranDataService';
import {AyahRecord, PlaybackState, RepeatScope} from '../types/quran';

interface QueueItem {
  ayah: AyahRecord;
  repeatIndex: number;
  totalAyahRepeats: number;
}

export function useRecitationPlayer(
  initialReciterId: string,
  offlineOnlyPlayback: boolean,
  onAyahPageChange?: (page: number) => void
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<QueueItem[]>([]);
  const queueIdxRef = useRef<number>(0);
  const objectUrlRef = useRef<string | null>(null);
  const offlineOnlyRef = useRef(offlineOnlyPlayback);
  offlineOnlyRef.current = offlineOnlyPlayback;

  const onAyahPageChangeRef = useRef(onAyahPageChange);
  onAyahPageChangeRef.current = onAyahPageChange;

  const [state, setState] = useState<PlaybackState>({
    isPlaying: false,
    isBuffering: false,
    hasActiveQueue: false,
    currentSurah: 1,
    currentAyah: 1,
    currentPage: 1,
    currentSurahName: 'سورة الفاتحة',
    reciterId: initialReciterId || RECITERS[0].id,
    repeatScope: 'continuous',
    scopeRepeatCount: 1,
    currentScopeCycle: 1,
    ayahRepeatCount: 1,
    currentAyahRepeat: 0,
    isPlayingOffline: null,
    errorMessage: null,
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  const cleanupObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const playQueueIndex = useCallback(async (idx: number) => {
    const audio = audioRef.current;
    const queue = queueRef.current;
    if (!audio || idx < 0 || idx >= queue.length) return;

    queueIdxRef.current = idx;
    const item = queue[idx];
    const st = stateRef.current;
    const surahName = quranDataService.getSurahName(item.ayah.surah);

    setState((prev) => ({
      ...prev,
      hasActiveQueue: true,
      isBuffering: true,
      currentSurah: item.ayah.surah,
      currentAyah: item.ayah.ayah,
      currentPage: item.ayah.page,
      currentSurahName: surahName,
      currentAyahRepeat:
        prev.ayahRepeatCount === 0
          ? 1
          : prev.ayahRepeatCount > 1
            ? Math.min(prev.ayahRepeatCount, Math.max(1, item.repeatIndex))
            : 0,
      errorMessage: null,
    }));

    onAyahPageChangeRef.current?.(item.ayah.page);

    try {
      const resolved = await resolvePlayableAudioUrl(
        st.reciterId,
        item.ayah.surah,
        item.ayah.ayah,
        offlineOnlyRef.current
      );

      if (!resolved) {
        audio.pause();
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          isBuffering: false,
          errorMessage: 'الوضع الأوفلاين مفعّل وهذه السورة غير محملة محلياً بعد.',
        }));
        return;
      }

      cleanupObjectUrl();
      if (resolved.isOffline) {
        objectUrlRef.current = resolved.url;
      }

      audio.src = resolved.url;
      setState((prev) => ({
        ...prev,
        isPlayingOffline: resolved.isOffline,
      }));
      await audio.play();
    } catch {
      setState((prev) => ({
        ...prev,
        isPlaying: false,
        isBuffering: false,
        errorMessage: 'تعذر تشغيل التلاوة. تحقق من الاتصال أو اختر قارئاً آخر.',
      }));
    }
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    const handlePlay = () => {
      setState((prev) => ({...prev, isPlaying: true, isBuffering: false, errorMessage: null}));
    };

    const handlePause = () => {
      setState((prev) => ({...prev, isPlaying: false}));
    };

    const handleWaiting = () => {
      setState((prev) => ({...prev, isBuffering: true}));
    };

    const handlePlaying = () => {
      setState((prev) => ({...prev, isPlaying: true, isBuffering: false}));
    };

    const handleEnded = () => {
      const st = stateRef.current;
      // Infinite single ayah repeat
      if (st.ayahRepeatCount === 0) {
        setState((prev) => ({...prev, currentAyahRepeat: prev.currentAyahRepeat + 1}));
        audio.currentTime = 0;
        void audio.play();
        return;
      }

      const nextIdx = queueIdxRef.current + 1;
      if (nextIdx < queueRef.current.length) {
        void playQueueIndex(nextIdx);
        return;
      }

      // Queue ended; check scope repeat
      if (st.repeatScope !== 'continuous') {
        const infiniteScope = st.scopeRepeatCount === 0;
        const canRepeatScope = infiniteScope || st.currentScopeCycle < st.scopeRepeatCount;
        if (canRepeatScope) {
          setState((prev) => ({...prev, currentScopeCycle: prev.currentScopeCycle + 1}));
          void playQueueIndex(0);
          return;
        }
      }

      setState((prev) => ({...prev, isPlaying: false, isBuffering: false}));
    };

    const handleError = () => {
      setState((prev) => ({
        ...prev,
        isPlaying: false,
        isBuffering: false,
        errorMessage: 'تعذر تحميل ملف التلاوة الصوتي لهذه الآية.',
      }));
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      cleanupObjectUrl();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [playQueueIndex]);

  const buildQueue = (ayahs: AyahRecord[], ayahRepeatCount: number): QueueItem[] => {
    const repeats = ayahRepeatCount === 0 ? 1 : Math.max(1, ayahRepeatCount);
    const result: QueueItem[] = [];
    for (const a of ayahs) {
      for (let r = 1; r <= repeats; r++) {
        result.push({ayah: a, repeatIndex: r, totalAyahRepeats: repeats});
      }
    }
    return result;
  };

  const startQueue = useCallback(
    async (ayahs: AyahRecord[], reciterIdOverride?: string) => {
      if (ayahs.length === 0) return;
      const targetReciter = reciterIdOverride ?? stateRef.current.reciterId;
      setState((prev) => ({
        ...prev,
        reciterId: targetReciter,
        currentScopeCycle: 1,
      }));
      stateRef.current = {
        ...stateRef.current,
        reciterId: targetReciter,
        currentScopeCycle: 1,
      };
      queueRef.current = buildQueue(ayahs, stateRef.current.ayahRepeatCount);
      await playQueueIndex(0);
    },
    [playQueueIndex]
  );

  const playPage = useCallback(
    async (page: number, reciterIdOverride?: string) => {
      await quranDataService.ensureInitialized();
      const st = stateRef.current;
      let targetAyahs: AyahRecord[];
      if (st.repeatScope === 'page') {
        targetAyahs = quranDataService.getAyahsForPage(page);
      } else if (st.repeatScope === 'surah') {
        const pageAyahs = quranDataService.getAyahsForPage(page);
        const targetSurah = pageAyahs[0]?.surah ?? 1;
        targetAyahs = quranDataService.getAyahsForSurah(targetSurah);
      } else {
        const pageAyahs = quranDataService.getAyahsForPage(page);
        const firstGlobal = pageAyahs[0]?.globalNumber ?? 1;
        targetAyahs = quranDataService.allAyahs.filter((a) => a.globalNumber >= firstGlobal);
      }
      await startQueue(targetAyahs, reciterIdOverride);
    },
    [startQueue]
  );

  const playFromAyah = useCallback(
    async (surah: number, ayah: number, reciterIdOverride?: string) => {
      await quranDataService.ensureInitialized();
      const st = stateRef.current;
      const startRecord = quranDataService.getAyah(surah, ayah);
      if (!startRecord) return;

      let targetAyahs: AyahRecord[];
      if (st.repeatScope === 'page') {
        const pageAyahs = quranDataService.getAyahsForPage(startRecord.page);
        targetAyahs = pageAyahs.filter((a) => a.globalNumber >= startRecord.globalNumber);
        if (targetAyahs.length === 0) targetAyahs = pageAyahs;
      } else if (st.repeatScope === 'surah') {
        const surahAyahs = quranDataService.getAyahsForSurah(surah);
        targetAyahs = surahAyahs.filter((a) => a.globalNumber >= startRecord.globalNumber);
        if (targetAyahs.length === 0) targetAyahs = surahAyahs;
      } else {
        targetAyahs = quranDataService.allAyahs.filter((a) => a.globalNumber >= startRecord.globalNumber);
      }

      await startQueue(targetAyahs, reciterIdOverride);
    },
    [startQueue]
  );

  const playSurah = useCallback(
    async (surahNumber: number, reciterIdOverride?: string) => {
      await quranDataService.ensureInitialized();
      const surahAyahs = quranDataService.getAyahsForSurah(surahNumber);
      if (surahAyahs.length === 0) return;
      if (stateRef.current.repeatScope === 'surah' || stateRef.current.repeatScope === 'page') {
        await startQueue(surahAyahs, reciterIdOverride);
      } else {
        const first = surahAyahs[0];
        await playFromAyah(first.surah, first.ayah, reciterIdOverride);
      }
    },
    [playFromAyah, startQueue]
  );

  const togglePlayPause = useCallback(
    async (fallbackPage: number) => {
      const audio = audioRef.current;
      if (!audio || queueRef.current.length === 0) {
        await playPage(fallbackPage);
        return;
      }
      if (!audio.paused) {
        audio.pause();
      } else {
        if (audio.ended) {
          setState((prev) => ({...prev, currentScopeCycle: 1}));
          await playQueueIndex(0);
        } else {
          await audio.play();
        }
      }
    },
    [playPage, playQueueIndex]
  );

  const skipToNextAyah = useCallback(async () => {
    const cur = stateRef.current;
    for (let i = queueIdxRef.current + 1; i < queueRef.current.length; i++) {
      const candidate = queueRef.current[i].ayah;
      if (candidate.surah !== cur.currentSurah || candidate.ayah !== cur.currentAyah) {
        await playQueueIndex(i);
        return;
      }
    }
  }, [playQueueIndex]);

  const skipToPreviousAyah = useCallback(async () => {
    const cur = stateRef.current;
    let targetS = 0;
    let targetA = 0;
    let firstIdx = -1;
    for (let i = queueIdxRef.current - 1; i >= 0; i--) {
      const candidate = queueRef.current[i].ayah;
      if (targetS === 0) {
        if (candidate.surah !== cur.currentSurah || candidate.ayah !== cur.currentAyah) {
          targetS = candidate.surah;
          targetA = candidate.ayah;
          firstIdx = i;
        }
      } else if (candidate.surah === targetS && candidate.ayah === targetA) {
        firstIdx = i;
      } else {
        break;
      }
    }
    if (firstIdx >= 0) {
      await playQueueIndex(firstIdx);
    }
  }, [playQueueIndex]);

  const skipToNextSurah = useCallback(async () => {
    const next = stateRef.current.currentSurah + 1;
    if (next <= 114) {
      await playSurah(next);
    }
  }, [playSurah]);

  const skipToPreviousSurah = useCallback(async () => {
    const prev = stateRef.current.currentSurah - 1;
    if (prev >= 1) {
      await playSurah(prev);
    }
  }, [playSurah]);

  const stopPlayback = useCallback(() => {
    audioRef.current?.pause();
    cleanupObjectUrl();
    queueRef.current = [];
    queueIdxRef.current = 0;
    setState((prev) => ({
      ...prev,
      isPlaying: false,
      isBuffering: false,
      hasActiveQueue: false,
      isPlayingOffline: null,
      currentAyahRepeat: 0,
      currentScopeCycle: 1,
    }));
  }, []);

  const setReciter = useCallback(
    async (reciterId: string) => {
      const wasPlaying = stateRef.current.isPlaying;
      const s = stateRef.current.currentSurah;
      const a = stateRef.current.currentAyah;
      setState((prev) => ({...prev, reciterId}));
      stateRef.current = {...stateRef.current, reciterId};
      if (wasPlaying) {
        await playFromAyah(s, a, reciterId);
      }
    },
    [playFromAyah]
  );

  const applyRepeatSettings = useCallback(
    async (
      scope: RepeatScope,
      scopeCount: number,
      ayahCount: number,
      startPlaybackIfIdle: boolean,
      fallbackPage: number
    ) => {
      setState((prev) => ({
        ...prev,
        repeatScope: scope,
        scopeRepeatCount: scopeCount,
        ayahRepeatCount: ayahCount,
        currentScopeCycle: 1,
      }));
      stateRef.current = {
        ...stateRef.current,
        repeatScope: scope,
        scopeRepeatCount: scopeCount,
        ayahRepeatCount: ayahCount,
        currentScopeCycle: 1,
      };
      if (stateRef.current.isPlaying || startPlaybackIfIdle) {
        if (stateRef.current.hasActiveQueue && stateRef.current.isPlaying) {
          await playFromAyah(stateRef.current.currentSurah, stateRef.current.currentAyah);
        } else {
          await playPage(fallbackPage);
        }
      }
    },
    [playFromAyah, playPage]
  );

  const clearError = useCallback(() => {
    setState((prev) => ({...prev, errorMessage: null}));
  }, []);

  return {
    playbackState: state,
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
    clearError,
  };
}
