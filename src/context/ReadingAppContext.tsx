'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_EXTERNAL_LINKS_CONFIG } from '@/config/externalLinks';
import {
  clampToPlanRange,
  getDefaultInitialDate,
} from '@/lib/bible/plan';
import {
  DEFAULT_USER_PREFERENCES,
  getReadingRepository,
  type AppBackupPayload,
} from '@/lib/storage';
import type {
  BibleLinkProviderConfig,
  ColumnKey,
  DailyCommunityStats,
  ExternalLinksConfig,
  ReadingProgressMap,
  UserPreferences,
} from '@/types/reading';

interface ReadingAppContextValue {
  hydrated: boolean;
  storageMode: 'local' | 'supabase';
  progress: ReadingProgressMap;
  preferences: UserPreferences;
  linksConfig: ExternalLinksConfig;
  communityStats: DailyCommunityStats;
  activeBibleProvider: BibleLinkProviderConfig;
  selectedDate: string;
  isPreviewMode: boolean;
  daysUntilStart: number;
  toastMessage: string | null;
  setSelectedDate: (dateStr: string) => void;
  toggleCheck: (date: string, column: ColumnKey) => Promise<void>;
  setDayChecks: (date: string, columns: ColumnKey[], completed: boolean) => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  exportBackup: () => Promise<AppBackupPayload>;
  importBackup: (payload: AppBackupPayload) => Promise<void>;
  resetAll: () => Promise<void>;
  showToast: (message: string) => void;
}

const ReadingAppContext = createContext<ReadingAppContextValue | null>(null);

export function ReadingAppProvider({ children }: { children: React.ReactNode }) {
  const initialDateState = useMemo(() => getDefaultInitialDate(), []);

  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<ReadingProgressMap>({});
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_USER_PREFERENCES);
  const [linksConfig, setLinksConfig] = useState<ExternalLinksConfig>(
    DEFAULT_EXTERNAL_LINKS_CONFIG
  );
  const [selectedDate, setSelectedDateRaw] = useState<string>(initialDateState.activeDate);
  const [communityStats, setCommunityStats] = useState<DailyCommunityStats>({
    date: initialDateState.activeDate,
    completedUsersCount: null,
    weeklyCompletedUsersCount: null,
    isPlaceholder: true,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const repository = useMemo(() => getReadingRepository(), []);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      const [loadedProgress, loadedPrefs, loadedConfig] = await Promise.all([
        repository.getProgress(),
        repository.getPreferences(),
        repository.getExternalLinksConfig(),
      ]);
      if (!active) return;
      setProgress(loadedProgress);
      setPreferences(loadedPrefs);
      setLinksConfig(loadedConfig);
      setHydrated(true);
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [repository]);

  useEffect(() => {
    let active = true;
    repository.getDailyCommunityStats(selectedDate).then((stats) => {
      if (active) setCommunityStats(stats);
    });
    return () => {
      active = false;
    };
  }, [repository, selectedDate]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const setSelectedDate = useCallback((dateStr: string) => {
    setSelectedDateRaw(clampToPlanRange(dateStr));
  }, []);

  const toggleCheck = useCallback(
    async (date: string, column: ColumnKey) => {
      const currentlyDone = Boolean(progress[date]?.[column]);
      const next = await repository.toggleCheck(date, column, !currentlyDone);
      setProgress(next);
    },
    [progress, repository]
  );

  const setDayChecks = useCallback(
    async (date: string, columns: ColumnKey[], completed: boolean) => {
      const next = await repository.setDayChecks(date, columns, completed);
      setProgress(next);
    },
    [repository]
  );

  const updatePreferences = useCallback(
    async (patch: Partial<UserPreferences>) => {
      const merged: UserPreferences = {
        ...preferences,
        ...patch,
      };
      const saved = await repository.savePreferences(merged);
      setPreferences(saved);
    },
    [preferences, repository]
  );

  const exportBackup = useCallback(() => repository.exportBackup(), [repository]);

  const importBackup = useCallback(
    async (payload: AppBackupPayload) => {
      const restored = await repository.importBackup(payload);
      setProgress(restored.progress);
      setPreferences(restored.preferences);
      showToast('백업 데이터를 복원했습니다.');
    },
    [repository, showToast]
  );

  const resetAll = useCallback(async () => {
    await repository.resetAll();
    setProgress({});
    setPreferences(DEFAULT_USER_PREFERENCES);
    showToast('모든 로컬 읽기 기록을 초기화했습니다.');
  }, [repository, showToast]);

  const activeBibleProvider = useMemo(() => {
    const enabled = linksConfig.bibleProviders.filter((p) => p.enabled);
    return (
      enabled.find((p) => p.id === preferences.preferredBibleProviderId) ??
      enabled.find((p) => p.isDefault) ??
      enabled[0] ??
      DEFAULT_EXTERNAL_LINKS_CONFIG.bibleProviders[0]
    );
  }, [linksConfig.bibleProviders, preferences.preferredBibleProviderId]);

  const value = useMemo<ReadingAppContextValue>(
    () => ({
      hydrated,
      storageMode: repository.mode,
      progress,
      preferences,
      linksConfig,
      communityStats,
      activeBibleProvider,
      selectedDate,
      isPreviewMode: initialDateState.isPreviewMode,
      daysUntilStart: initialDateState.daysUntilStart,
      toastMessage,
      setSelectedDate,
      toggleCheck,
      setDayChecks,
      updatePreferences,
      exportBackup,
      importBackup,
      resetAll,
      showToast,
    }),
    [
      hydrated,
      repository.mode,
      progress,
      preferences,
      linksConfig,
      communityStats,
      activeBibleProvider,
      selectedDate,
      initialDateState.isPreviewMode,
      initialDateState.daysUntilStart,
      toastMessage,
      setSelectedDate,
      toggleCheck,
      setDayChecks,
      updatePreferences,
      exportBackup,
      importBackup,
      resetAll,
      showToast,
    ]
  );

  return <ReadingAppContext.Provider value={value}>{children}</ReadingAppContext.Provider>;
}

export function useReadingApp(): ReadingAppContextValue {
  const ctx = useContext(ReadingAppContext);
  if (!ctx) {
    throw new Error('useReadingApp must be used within ReadingAppProvider');
  }
  return ctx;
}
