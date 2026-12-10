import { LocalStorageReadingRepository } from './localStorageRepository';
import type { ReadingRepository } from './types';

let repositoryInstance: ReadingRepository | null = null;

/**
 * 앱 전역에서 사용하는 저장소 팩토리.
 * 추후 Supabase Auth 세션이 활성화되면 이곳에서 SupabaseReadingRepository로 전환하거나
 * 로컬 기록을 서버로 병합(merge)하도록 확장합니다.
 */
export function getReadingRepository(): ReadingRepository {
  if (!repositoryInstance) {
    repositoryInstance = new LocalStorageReadingRepository();
  }
  return repositoryInstance;
}

export { DEFAULT_USER_PREFERENCES } from './localStorageRepository';
export type { AppBackupPayload, ReadingRepository } from './types';
