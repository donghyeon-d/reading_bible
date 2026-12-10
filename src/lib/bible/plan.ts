import rawPlanTemplate from '@/data/reading_plan_2027.json';
import type {
  ColumnKey,
  ColumnMeta,
  DayKind,
  ReadingPlanDay,
  ReadingProgressMap,
  ReadingTrackId,
  ReadingTrackMeta,
  UserPreferences,
} from '@/types/reading';

export const SUPPORTED_YEARS = [2027, 2028, 2029, 2030] as const;
export type SupportedYear = (typeof SUPPORTED_YEARS)[number];

export const PLAN_START_YEAR: SupportedYear = SUPPORTED_YEARS[0];
export const PLAN_END_YEAR: SupportedYear = SUPPORTED_YEARS[SUPPORTED_YEARS.length - 1];
export const PLAN_START_DATE = `${PLAN_START_YEAR}-01-01`;
export const PLAN_END_DATE = `${PLAN_END_YEAR}-12-31`;

const BASE_TEMPLATE: ReadingPlanDay[] = rawPlanTemplate as ReadingPlanDay[];
/** 261일 표준 템플릿에서 신약 1독이 끝나는 인덱스 (130번째 날: 행 28 / 계 22) */
const FIRST_HALF_END_INDEX = 129;

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** YYYY-MM-DD 문자열을 UTC 정오 Date로 파싱해 타임존 오차 없이 요일/날짜 계산 */
export function parseIsoDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, offset: number): string {
  const dt = parseIsoDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + offset);
  return formatIsoDate(dt);
}

/**
 * 260일 평일 해(예: 2028년)에서 마지막 2개 일차(260·261일차)를
 * 누락 없이 한 날로 깔끔하게 합칩니다.
 */
function mergeTailPassage(prevEntry: string, lastEntry: string): string {
  if (prevEntry === '에 4-7' && lastEntry === '에 8-10') return '에 4-10';
  if (prevEntry === '슥 14·말 1' && lastEntry === '말 2-4') return '슥 14·말 1-4';
  if (prevEntry === '행 27' && lastEntry === '행 28') return '행 27-28';
  if (prevEntry === '계 21' && lastEntry === '계 22') return '계 21-22';
  return `${prevEntry}·${lastEntry}`;
}

function buildPlanForYear(year: SupportedYear): ReadingPlanDay[] {
  if (year === 2027) {
    return BASE_TEMPLATE;
  }

  const weekdays: Array<{ date: string; weekday: string }> = [];
  const cursor = new Date(Date.UTC(year, 0, 1, 12, 0, 0));
  const end = new Date(Date.UTC(year, 11, 31, 12, 0, 0));

  while (cursor <= end) {
    const dow = cursor.getUTCDay();
    if (dow >= 1 && dow <= 5) {
      weekdays.push({
        date: formatIsoDate(cursor),
        weekday: WEEKDAY_LABELS[dow],
      });
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return weekdays.map((wd, idx) => {
    const base = BASE_TEMPLATE[Math.min(idx, BASE_TEMPLATE.length - 1)];

    // 평일이 260일인 해(2028년)는 마지막 날에 260·261일차 분량을 합쳐 구약 1독·신약 2독 완주 보장
    if (weekdays.length === BASE_TEMPLATE.length - 1 && idx === weekdays.length - 1) {
      const last = BASE_TEMPLATE[BASE_TEMPLATE.length - 1];
      return {
        date: wd.date,
        weekday: wd.weekday,
        part1: mergeTailPassage(base.part1, last.part1),
        part2: mergeTailPassage(base.part2, last.part2),
        part3: mergeTailPassage(base.part3, last.part3),
        part4: mergeTailPassage(base.part4, last.part4),
      };
    }

    return {
      date: wd.date,
      weekday: wd.weekday,
      part1: base.part1,
      part2: base.part2,
      part3: base.part3,
      part4: base.part4,
    };
  });
}

export const READING_PLAN_BY_YEAR: Record<SupportedYear, ReadingPlanDay[]> = {
  2027: buildPlanForYear(2027),
  2028: buildPlanForYear(2028),
  2029: buildPlanForYear(2029),
  2030: buildPlanForYear(2030),
};

export const READING_PLAN_ALL: ReadingPlanDay[] = SUPPORTED_YEARS.flatMap(
  (year) => READING_PLAN_BY_YEAR[year]
);

export const READING_PLAN_BY_DATE: Record<string, ReadingPlanDay> = Object.fromEntries(
  READING_PLAN_ALL.map((day) => [day.date, day])
);

export interface YearMilestones {
  year: SupportedYear;
  firstDay: string;
  firstHalfEnd: string;
  secondHalfStart: string;
  lastDay: string;
}

function buildYearMilestones(year: SupportedYear): YearMilestones {
  const days = READING_PLAN_BY_YEAR[year];
  return {
    year,
    firstDay: days[0].date,
    firstHalfEnd: days[FIRST_HALF_END_INDEX].date,
    secondHalfStart: days[FIRST_HALF_END_INDEX + 1].date,
    lastDay: days[days.length - 1].date,
  };
}

export const YEAR_MILESTONES: Record<SupportedYear, YearMilestones> = {
  2027: buildYearMilestones(2027),
  2028: buildYearMilestones(2028),
  2029: buildYearMilestones(2029),
  2030: buildYearMilestones(2030),
};

export function getSupportedYearFromDate(dateStr: string): SupportedYear {
  const year = Number(dateStr.slice(0, 4));
  if ((SUPPORTED_YEARS as readonly number[]).includes(year)) {
    return year as SupportedYear;
  }
  return year < PLAN_START_YEAR ? PLAN_START_YEAR : PLAN_END_YEAR;
}

export function formatShortMonthDay(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${m}/${d}`;
}

export const ALL_COLUMN_KEYS: ColumnKey[] = ['part1', 'part2', 'part3', 'part4'];

export const COLUMNS_META: Record<ColumnKey, ColumnMeta> = {
  part1: {
    key: 'part1',
    number: 1,
    title: '창조와 역사',
    shortTitle: '1칼럼',
    range: '창세기 ~ 에스더',
    goalLabel: '구약 1독',
    dailyPace: '하루 1~2장',
    accentVar: 'var(--col-1-accent)',
    softVar: 'var(--col-1-soft)',
  },
  part2: {
    key: 'part2',
    number: 2,
    title: '선지서와 지혜서',
    shortTitle: '2칼럼',
    range: '욥기 ~ 말라기',
    goalLabel: '구약 1독',
    dailyPace: '하루 1~2장',
    accentVar: 'var(--col-2-accent)',
    softVar: 'var(--col-2-soft)',
  },
  part3: {
    key: 'part3',
    number: 3,
    title: '복음서와 사도행전',
    shortTitle: '3칼럼',
    range: '마태복음 ~ 사도행전',
    goalLabel: '신약 2독',
    dailyPace: '하루 1장',
    accentVar: 'var(--col-3-accent)',
    softVar: 'var(--col-3-soft)',
  },
  part4: {
    key: 'part4',
    number: 4,
    title: '서신서와 계시록',
    shortTitle: '4칼럼',
    range: '로마서 ~ 요한계시록',
    goalLabel: '신약 2독',
    dailyPace: '하루 1~2장',
    accentVar: 'var(--col-4-accent)',
    softVar: 'var(--col-4-soft)',
  },
};

export const TRACKS_META: ReadingTrackMeta[] = [
  {
    id: 'full',
    name: '전체 코스 (4칼럼)',
    badge: '구약 1독 · 신약 2독',
    description: '월~금 매일 4개 칼럼을 모두 읽어 1년에 구약 1독과 신약 2독을 완성합니다.',
    columnsSummary: '1 · 2 · 3 · 4칼럼',
  },
  {
    id: 'daily_meditation',
    name: '매일묵상 · 신약 1독',
    badge: '바쁜 분 추천',
    description:
      '상반기는 3칼럼, 하반기는 4칼럼으로 자동 전환되어 교회 매일묵상과 함께 신약 1독을 마칩니다.',
    columnsSummary: '상반기 3칼럼 → 하반기 4칼럼',
  },
  {
    id: 'two_year_a',
    name: '2년 완독 코스 A',
    badge: '하루 2칼럼',
    description: '올해는 창조와 역사(1칼럼) + 서신서와 계시록(4칼럼)을 집중해서 읽습니다.',
    columnsSummary: '1 · 4칼럼',
  },
  {
    id: 'two_year_b',
    name: '2년 완독 코스 B',
    badge: '하루 2칼럼',
    description: '올해는 선지서와 지혜서(2칼럼) + 복음서와 사도행전(3칼럼)을 집중해서 읽습니다.',
    columnsSummary: '2 · 3칼럼',
  },
  {
    id: 'single_1',
    name: '입문 코스 (1칼럼)',
    badge: '처음 읽기 추천',
    description: '성경 통독이 처음이라면 제1칼럼(창세기~에스더)부터 부담 없이 함께 시작해 보세요.',
    columnsSummary: '1칼럼',
  },
  {
    id: 'custom',
    name: '직접 선택',
    badge: '맞춤 구성',
    description: '원하는 칼럼만 자유롭게 골라 나만의 읽기표를 구성합니다.',
    columnsSummary: '선택한 칼럼',
  },
];

export function getTrackMeta(trackId: ReadingTrackId): ReadingTrackMeta {
  return TRACKS_META.find((t) => t.id === trackId) ?? TRACKS_META[0];
}

/** 한국 시간(KST, UTC+9) 기준 오늘 날짜 YYYY-MM-DD */
export function getKstTodayIso(): string {
  const now = new Date();
  const kstMs = now.getTime() + 9 * 60 * 60 * 1000;
  const kst = new Date(kstMs);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(kst.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultInitialDate(): {
  activeDate: string;
  isPreviewMode: boolean;
  daysUntilStart: number;
} {
  const today = getKstTodayIso();
  if (today < PLAN_START_DATE) {
    const diffMs = parseIsoDate(PLAN_START_DATE).getTime() - parseIsoDate(today).getTime();
    const daysUntilStart = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
    return { activeDate: PLAN_START_DATE, isPreviewMode: true, daysUntilStart };
  }
  if (today > PLAN_END_DATE) {
    return { activeDate: PLAN_END_DATE, isPreviewMode: true, daysUntilStart: 0 };
  }
  return { activeDate: today, isPreviewMode: false, daysUntilStart: 0 };
}

export function clampToPlanRange(dateStr: string): string {
  if (dateStr < PLAN_START_DATE) return PLAN_START_DATE;
  if (dateStr > PLAN_END_DATE) return PLAN_END_DATE;
  return dateStr;
}

export function getWeekdayIndex(dateStr: string): number {
  return parseIsoDate(dateStr).getUTCDay(); // 0=일, 6=토
}

export function getWeekdayLabel(dateStr: string): string {
  return WEEKDAY_LABELS[getWeekdayIndex(dateStr)];
}

export function formatKoreanDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${m}월 ${d}일 (${getWeekdayLabel(dateStr)})`;
}

export function formatKoreanFullDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${y}년 ${m}월 ${d}일 (${getWeekdayLabel(dateStr)})`;
}

export function getDayKind(dateStr: string): DayKind {
  const dow = getWeekdayIndex(dateStr);
  if (dow === 6) return 'saturday_catchup';
  if (dow === 0) return 'sunday_rest';
  return 'weekday_reading';
}

/** 매일묵상 대상 칼럼: 각 연도 상반기(신약 1독) 제3칼럼, 하반기(신약 2독) 제4칼럼 */
export function getDailyMeditationColumn(dateStr: string): ColumnKey {
  const year = getSupportedYearFromDate(dateStr);
  return dateStr <= YEAR_MILESTONES[year].firstHalfEnd ? 'part3' : 'part4';
}

/** 선택한 트랙과 날짜에 따라 활성화된 칼럼 목록 반환 */
export function getActiveColumnsForDate(
  dateStr: string,
  prefs: Pick<UserPreferences, 'trackId' | 'customColumns'>
): ColumnKey[] {
  switch (prefs.trackId) {
    case 'full':
      return ['part1', 'part2', 'part3', 'part4'];
    case 'daily_meditation':
      return [getDailyMeditationColumn(dateStr)];
    case 'two_year_a':
      return ['part1', 'part4'];
    case 'two_year_b':
      return ['part2', 'part3'];
    case 'single_1':
      return ['part1'];
    case 'custom':
      return prefs.customColumns.length > 0 ? prefs.customColumns : ['part1'];
    default:
      return ALL_COLUMN_KEYS;
  }
}

/** 특정 날짜가 속한 주(월~금)의 읽기표 날짜 목록 반환 */
export function getWeekReadingDays(anchorDateStr: string): ReadingPlanDay[] {
  const dow = getWeekdayIndex(anchorDateStr); // 0=일, 1=월, ..., 6=토
  const offsetToMonday = dow === 0 ? -6 : 1 - dow;
  const monday = addDays(anchorDateStr, offsetToMonday);
  const days: ReadingPlanDay[] = [];
  for (let i = 0; i < 5; i++) {
    const d = addDays(monday, i);
    const planDay = READING_PLAN_BY_DATE[d];
    if (planDay) days.push(planDay);
  }
  return days;
}

export interface CatchupItem {
  planDay: ReadingPlanDay;
  missingColumns: ColumnKey[];
  totalActiveColumns: ColumnKey[];
}

export function getWeekCatchupSummary(
  anchorDateStr: string,
  progress: ReadingProgressMap,
  prefs: UserPreferences
): {
  weekDays: ReadingPlanDay[];
  catchupItems: CatchupItem[];
  totalSlots: number;
  completedSlots: number;
} {
  const weekDays = getWeekReadingDays(anchorDateStr);
  const catchupItems: CatchupItem[] = [];
  let totalSlots = 0;
  let completedSlots = 0;

  for (const planDay of weekDays) {
    const activeCols = getActiveColumnsForDate(planDay.date, prefs);
    const dayProgress = progress[planDay.date] ?? {};
    const missingColumns: ColumnKey[] = [];

    for (const col of activeCols) {
      totalSlots += 1;
      if (dayProgress[col]) {
        completedSlots += 1;
      } else {
        missingColumns.push(col);
      }
    }

    if (missingColumns.length > 0) {
      catchupItems.push({
        planDay,
        missingColumns,
        totalActiveColumns: activeCols,
      });
    }
  }

  return { weekDays, catchupItems, totalSlots, completedSlots };
}

export interface ColumnStats {
  key: ColumnKey;
  completedDays: number;
  totalDays: number;
  percent: number;
  firstHalfCompleted: number;
  firstHalfTotal: number;
  secondHalfCompleted: number;
  secondHalfTotal: number;
}

export interface OverallStats {
  year: SupportedYear;
  milestones: YearMilestones;
  trackCompletedChecks: number;
  trackTotalChecks: number;
  trackPercent: number;
  completedFullDays: number;
  totalReadingDays: number;
  perColumn: Record<ColumnKey, ColumnStats>;
}

export function computeReadingStats(
  progress: ReadingProgressMap,
  prefs: UserPreferences,
  year: SupportedYear = PLAN_START_YEAR
): OverallStats {
  const yearDays = READING_PLAN_BY_YEAR[year];
  const milestones = YEAR_MILESTONES[year];

  let trackCompletedChecks = 0;
  let trackTotalChecks = 0;
  let completedFullDays = 0;

  const perColumn: Record<ColumnKey, ColumnStats> = {
    part1: {
      key: 'part1',
      completedDays: 0,
      totalDays: 0,
      percent: 0,
      firstHalfCompleted: 0,
      firstHalfTotal: 0,
      secondHalfCompleted: 0,
      secondHalfTotal: 0,
    },
    part2: {
      key: 'part2',
      completedDays: 0,
      totalDays: 0,
      percent: 0,
      firstHalfCompleted: 0,
      firstHalfTotal: 0,
      secondHalfCompleted: 0,
      secondHalfTotal: 0,
    },
    part3: {
      key: 'part3',
      completedDays: 0,
      totalDays: 0,
      percent: 0,
      firstHalfCompleted: 0,
      firstHalfTotal: 0,
      secondHalfCompleted: 0,
      secondHalfTotal: 0,
    },
    part4: {
      key: 'part4',
      completedDays: 0,
      totalDays: 0,
      percent: 0,
      firstHalfCompleted: 0,
      firstHalfTotal: 0,
      secondHalfCompleted: 0,
      secondHalfTotal: 0,
    },
  };

  for (const day of yearDays) {
    const isFirstHalf = day.date <= milestones.firstHalfEnd;
    const dayChecks = progress[day.date] ?? {};
    const activeCols = getActiveColumnsForDate(day.date, prefs);

    let dayAllActiveDone = activeCols.length > 0;
    for (const col of activeCols) {
      trackTotalChecks += 1;
      if (dayChecks[col]) {
        trackCompletedChecks += 1;
      } else {
        dayAllActiveDone = false;
      }
    }
    if (dayAllActiveDone) {
      completedFullDays += 1;
    }

    for (const col of ALL_COLUMN_KEYS) {
      const stat = perColumn[col];
      stat.totalDays += 1;
      if (isFirstHalf) stat.firstHalfTotal += 1;
      else stat.secondHalfTotal += 1;

      if (dayChecks[col]) {
        stat.completedDays += 1;
        if (isFirstHalf) stat.firstHalfCompleted += 1;
        else stat.secondHalfCompleted += 1;
      }
    }
  }

  for (const col of ALL_COLUMN_KEYS) {
    const stat = perColumn[col];
    stat.percent = stat.totalDays > 0 ? Math.round((stat.completedDays / stat.totalDays) * 100) : 0;
  }

  return {
    year,
    milestones,
    trackCompletedChecks,
    trackTotalChecks,
    trackPercent:
      trackTotalChecks > 0 ? Math.round((trackCompletedChecks / trackTotalChecks) * 100) : 0,
    completedFullDays,
    totalReadingDays: yearDays.length,
    perColumn,
  };
}
