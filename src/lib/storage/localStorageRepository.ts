import { DEFAULT_EXTERNAL_LINKS_CONFIG } from '@/config/externalLinks';
import type {
  ColumnKey,
  DailyCommunityStats,
  ExternalLinksConfig,
  ReadingProgressMap,
  UserPreferences,
} from '@/types/reading';
import type { AppBackupPayload, ReadingRepository } from './types';

const STORAGE_KEYS = {
  PROGRESS: 'sigwang_bible_2027_progress_v1',
  PREFERENCES: 'sigwang_bible_2027_prefs_v1',
} as const;

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  trackId: 'full',
  customColumns: ['part1', 'part2', 'part3', 'part4'],
  preferredBibleProviderId:
    DEFAULT_EXTERNAL_LINKS_CONFIG.bibleProviders.find((p) => p.isDefault)?.id ??
    DEFAULT_EXTERNAL_LINKS_CONFIG.bibleProviders[0].id,
  showInactiveColumns: false,
  scheduleFilterMode: 'all',
  onboardingDone: false,
  updatedAt: new Date(0).toISOString(),
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing or quota exceeded
  }
}

export class LocalStorageReadingRepository implements ReadingRepository {
  readonly mode = 'local' as const;

  async getProgress(): Promise<ReadingProgressMap> {
    return safeReadJson<ReadingProgressMap>(STORAGE_KEYS.PROGRESS, {});
  }

  async toggleCheck(
    date: string,
    column: ColumnKey,
    completed: boolean
  ): Promise<ReadingProgressMap> {
    const current = await this.getProgress();
    const dayEntry = { ...(current[date] ?? {}) };

    if (completed) {
      dayEntry[column] = new Date().toISOString();
    } else {
      delete dayEntry[column];
    }

    const next: ReadingProgressMap = { ...current };
    if (Object.keys(dayEntry).length === 0) {
      delete next[date];
    } else {
      next[date] = dayEntry;
    }

    safeWriteJson(STORAGE_KEYS.PROGRESS, next);
    return next;
  }

  async setDayChecks(
    date: string,
    columns: ColumnKey[],
    completed: boolean
  ): Promise<ReadingProgressMap> {
    const current = await this.getProgress();
    const dayEntry = { ...(current[date] ?? {}) };
    const nowIso = new Date().toISOString();

    for (const col of columns) {
      if (completed) {
        dayEntry[col] = dayEntry[col] ?? nowIso;
      } else {
        delete dayEntry[col];
      }
    }

    const next: ReadingProgressMap = { ...current };
    if (Object.keys(dayEntry).length === 0) {
      delete next[date];
    } else {
      next[date] = dayEntry;
    }

    safeWriteJson(STORAGE_KEYS.PROGRESS, next);
    return next;
  }

  async getPreferences(): Promise<UserPreferences> {
    const saved = safeReadJson<Partial<UserPreferences>>(STORAGE_KEYS.PREFERENCES, {});
    return {
      ...DEFAULT_USER_PREFERENCES,
      ...saved,
    };
  }

  async savePreferences(prefs: UserPreferences): Promise<UserPreferences> {
    const next: UserPreferences = {
      ...prefs,
      updatedAt: new Date().toISOString(),
    };
    safeWriteJson(STORAGE_KEYS.PREFERENCES, next);
    return next;
  }

  async getExternalLinksConfig(): Promise<ExternalLinksConfig> {
    // 1차 버전에서는 로컬 config를 그대로 반환합니다.
    // 추후 로그인 후 Supabase에서 내려받은 링크 리스트로 교체됩니다.
    return DEFAULT_EXTERNAL_LINKS_CONFIG;
  }

  async getDailyCommunityStats(date: string): Promise<DailyCommunityStats> {
    // 1차 버전(서버 미연동): UI 자리표시자 반환
    return {
      date,
      completedUsersCount: null,
      weeklyCompletedUsersCount: null,
      isPlaceholder: true,
    };
  }

  async exportBackup(): Promise<AppBackupPayload> {
    const [preferences, progress] = await Promise.all([
      this.getPreferences(),
      this.getProgress(),
    ]);
    return {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      preferences,
      progress,
    };
  }

  async importBackup(payload: AppBackupPayload): Promise<{
    progress: ReadingProgressMap;
    preferences: UserPreferences;
  }> {
    const preferences: UserPreferences = {
      ...DEFAULT_USER_PREFERENCES,
      ...payload.preferences,
      updatedAt: new Date().toISOString(),
    };
    const progress: ReadingProgressMap = payload.progress ?? {};
    safeWriteJson(STORAGE_KEYS.PREFERENCES, preferences);
    safeWriteJson(STORAGE_KEYS.PROGRESS, progress);
    return { progress, preferences };
  }

  async resetAll(): Promise<void> {
    if (!isBrowser()) return;
    window.localStorage.removeItem(STORAGE_KEYS.PROGRESS);
    window.localStorage.removeItem(STORAGE_KEYS.PREFERENCES);
  }
}
