export type ColumnKey = 'part1' | 'part2' | 'part3' | 'part4';

export interface ReadingPlanDay {
  date: string; // YYYY-MM-DD
  weekday: string; // 월, 화, 수, 목, 금
  part1: string;
  part2: string;
  part3: string;
  part4: string;
}

export interface ColumnMeta {
  key: ColumnKey;
  number: 1 | 2 | 3 | 4;
  title: string;
  shortTitle: string;
  range: string;
  goalLabel: string;
  dailyPace: string;
  accentVar: string;
  softVar: string;
}

export type ReadingTrackId =
  | 'full'
  | 'daily_meditation'
  | 'two_year_a'
  | 'two_year_b'
  | 'single_1'
  | 'custom';

export interface ReadingTrackMeta {
  id: ReadingTrackId;
  name: string;
  badge: string;
  description: string;
  columnsSummary: string;
}

/**
 * Date (YYYY-MM-DD) -> { part1?: ISOString, part2?: ISOString, ... }
 * Supabase 이관 시 `reading_checks(user_id, reading_date, column_key, completed_at)` 테이블과 1:1 매핑됩니다.
 */
export type ReadingProgressMap = Record<string, Partial<Record<ColumnKey, string>>>;

export type ScheduleFilterMode = 'all' | 'incomplete';

export interface UserPreferences {
  trackId: ReadingTrackId;
  customColumns: ColumnKey[];
  preferredBibleProviderId: string;
  showInactiveColumns: boolean;
  scheduleFilterMode: ScheduleFilterMode;
  onboardingDone: boolean;
  updatedAt: string;
}

export type DayKind = 'weekday_reading' | 'saturday_catchup' | 'sunday_rest';

export interface ParsedPassageSegment {
  raw: string;
  bookAbbrev: string;
  bookFullName: string;
  startChapter: number;
  endChapter: number;
  startVerse?: number;
  endVerse?: number;
  rangeText: string;
  fullLabel: string;
}

export type BookCodeMapKey = 'usfm' | 'bskorea' | 'youversion' | 'naver_query';

export interface BibleLinkProviderConfig {
  id: string;
  name: string;
  shortName: string;
  description: string;
  translationLabel: string;
  urlTemplate: string;
  bookCodeMapKey: BookCodeMapKey;
  isDefault?: boolean;
  enabled: boolean;
}

export interface ChurchExternalLink {
  id: string;
  category: 'daily_meditation' | 'guide' | 'community' | 'audio' | 'inquiry';
  label: string;
  description: string;
  url: string;
  badge?: string;
  enabled: boolean;
}

export interface DailyMeditationConfig {
  /** 해당 날짜의 매일묵상 영상 URL이 없을 때 연결할 기본 URL */
  fallbackUrl: string;
  /** 일자별(YYYY-MM-DD) 매일묵상 동영상 URL 매핑 (추후 서버에서 로드) */
  urlsByDate: Record<string, string>;
}

export interface ExternalLinksConfig {
  version: string;
  source: 'local_config' | 'supabase_remote';
  bibleProviders: BibleLinkProviderConfig[];
  churchLinks: ChurchExternalLink[];
  dailyMeditation: DailyMeditationConfig;
}

export interface DailyCommunityStats {
  date: string;
  /** 평일: 해당 일자 완독 성도 수 (서버 미연동 시 null) */
  completedUsersCount: number | null;
  /** 토요일/주일: 해당 주(월~금) 완주 성도 수 (서버 미연동 시 null) */
  weeklyCompletedUsersCount: number | null;
  /** 추후 Supabase 실데이터 연동 전 자리표시자 여부 */
  isPlaceholder: boolean;
}
