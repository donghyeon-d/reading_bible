import type {
  ColumnKey,
  DailyCommunityStats,
  ExternalLinksConfig,
  ReadingProgressMap,
  UserPreferences,
} from '@/types/reading';

export interface AppBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  preferences: UserPreferences;
  progress: ReadingProgressMap;
}

/**
 * 저장소 추상화 인터페이스
 *
 * 1차 버전: LocalStorageReadingRepository (브라우저 localStorage + 로컬 ExternalLinksConfig)
 * 2차 버전: SupabaseReadingRepository (로그인 시 Supabase DB 동기화 + 서버 ExternalLinksConfig 로드)
 */
export interface ReadingRepository {
  readonly mode: 'local' | 'supabase';
  getProgress(): Promise<ReadingProgressMap>;
  toggleCheck(date: string, column: ColumnKey, completed: boolean): Promise<ReadingProgressMap>;
  setDayChecks(
    date: string,
    columns: ColumnKey[],
    completed: boolean
  ): Promise<ReadingProgressMap>;
  getPreferences(): Promise<UserPreferences>;
  savePreferences(prefs: UserPreferences): Promise<UserPreferences>;
  getExternalLinksConfig(): Promise<ExternalLinksConfig>;
  getDailyCommunityStats(date: string): Promise<DailyCommunityStats>;
  exportBackup(): Promise<AppBackupPayload>;
  importBackup(payload: AppBackupPayload): Promise<{
    progress: ReadingProgressMap;
    preferences: UserPreferences;
  }>;
  resetAll(): Promise<void>;
}
