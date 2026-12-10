import { DEFAULT_EXTERNAL_LINKS_CONFIG } from '@/config/externalLinks';
import type {
  ColumnKey,
  DailyCommunityStats,
  ExternalLinksConfig,
  ReadingProgressMap,
  UserPreferences,
} from '@/types/reading';
import type { AppBackupPayload, ReadingRepository } from './types';

/**
 * [2차 버전 Supabase 연동용 어댑터 스텁]
 *
 * 권장 Supabase 테이블 스키마:
 *
 * 1) reading_checks
 *    - user_id uuid references auth.users not null
 *    - reading_date date not null
 *    - column_key text check (column_key in ('part1','part2','part3','part4')) not null
 *    - completed_at timestamptz default now() not null
 *    - primary key (user_id, reading_date, column_key)
 *
 * 2) user_preferences
 *    - user_id uuid primary key references auth.users
 *    - track_id text not null default 'full'
 *    - custom_columns text[] not null default '{part1,part2,part3,part4}'
 *    - preferred_bible_provider_id text not null default 'bskorea_gae'
 *    - show_inactive_columns boolean not null default false
 *    - schedule_filter_mode text not null default 'all'
 *    - onboarding_done boolean not null default true
 *    - updated_at timestamptz default now() not null
 *
 * 3) external_link_configs (로그인 시 서버에서 내려받는 외부 성경/교회 링크 리스트)
 *    - id text primary key
 *    - config_json jsonb not null -- ExternalLinksConfig 형태
 *    - updated_at timestamptz default now() not null
 *
 * 4) daily_meditation_links (일자별 매일묵상 동영상 URL)
 *    - reading_date date primary key -- 'YYYY-MM-DD'
 *    - video_url text not null
 *    - updated_at timestamptz default now() not null
 *    -> getExternalLinksConfig()에서 `dailyMeditation.urlsByDate` 맵으로 병합하여 반환.
 *       해당 날짜 레코드가 없으면 `dailyMeditation.fallbackUrl`로 자동 연결됩니다.
 *
 * 5) daily_reading_completions (유저별 일일 완독 기록 — 공동체 카운터 집계용)
 *    - user_id uuid references auth.users not null
 *    - reading_date date not null
 *    - completed_at timestamptz default now() not null
 *    - primary key (user_id, reading_date)
 *    -> RPC `get_daily_completion_count(target_date date)` : 평일 일일 완독자 수 집계
 *    -> RPC `get_weekly_completion_count(week_start date, week_end date)` : 토/주일 월~금 완주자 수 집계
 */
export class SupabaseReadingRepositoryStub implements ReadingRepository {
  readonly mode = 'supabase' as const;

  async getProgress(): Promise<ReadingProgressMap> {
    throw new Error('Supabase 연동 전입니다. LocalStorageReadingRepository를 사용하세요.');
  }

  async toggleCheck(
    _date: string,
    _column: ColumnKey,
    _completed: boolean
  ): Promise<ReadingProgressMap> {
    throw new Error('Supabase 연동 전입니다.');
  }

  async setDayChecks(
    _date: string,
    _columns: ColumnKey[],
    _completed: boolean
  ): Promise<ReadingProgressMap> {
    throw new Error('Supabase 연동 전입니다.');
  }

  async getPreferences(): Promise<UserPreferences> {
    throw new Error('Supabase 연동 전입니다.');
  }

  async savePreferences(_prefs: UserPreferences): Promise<UserPreferences> {
    throw new Error('Supabase 연동 전입니다.');
  }

  async getExternalLinksConfig(): Promise<ExternalLinksConfig> {
    // TODO: 로그인 후 supabase.from('external_link_configs').select('config_json').single() 호출
    // 실패 시 DEFAULT_EXTERNAL_LINKS_CONFIG 폴백 반환
    return {
      ...DEFAULT_EXTERNAL_LINKS_CONFIG,
      source: 'supabase_remote',
    };
  }

  async getDailyCommunityStats(date: string): Promise<DailyCommunityStats> {
    // TODO: 평일은 get_daily_completion_count, 토/주일은 get_weekly_completion_count RPC 호출
    return {
      date,
      completedUsersCount: 0,
      weeklyCompletedUsersCount: 0,
      isPlaceholder: false,
    };
  }

  async exportBackup(): Promise<AppBackupPayload> {
    throw new Error('Supabase 연동 전입니다.');
  }

  async importBackup(_payload: AppBackupPayload): Promise<{
    progress: ReadingProgressMap;
    preferences: UserPreferences;
  }> {
    throw new Error('Supabase 연동 전입니다.');
  }

  async resetAll(): Promise<void> {
    throw new Error('Supabase 연동 전입니다.');
  }
}
