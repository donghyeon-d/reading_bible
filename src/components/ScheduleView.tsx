'use client';

import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useReadingApp } from '@/context/ReadingAppContext';
import {
  COLUMNS_META,
  PLAN_END_YEAR,
  PLAN_START_YEAR,
  READING_PLAN_BY_DATE,
  READING_PLAN_BY_YEAR,
  SUPPORTED_YEARS,
  YEAR_MILESTONES,
  formatKoreanDate,
  getActiveColumnsForDate,
  getSupportedYearFromDate,
  type SupportedYear,
} from '@/lib/bible/plan';
import styles from './ScheduleView.module.css';

interface ScheduleViewProps {
  onJumpToTodayTab: (dateStr: string) => void;
}

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function ScheduleView({ onJumpToTodayTab }: ScheduleViewProps) {
  const { selectedDate, progress, preferences, toggleCheck, updatePreferences, showToast } =
    useReadingApp();
  const initialYear = getSupportedYearFromDate(selectedDate);
  const initialMonth = Number(selectedDate.split('-')[1]) || 1;

  const [activeYear, setActiveYear] = useState<SupportedYear>(initialYear);
  const [activeMonth, setActiveMonth] = useState<number>(initialMonth);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const [focusedDate, setFocusedDate] = useState<string | null>(null);
  const dayCardRefs = useRef<Record<string, HTMLElement | null>>({});

  const onlyIncomplete = preferences.scheduleFilterMode === 'incomplete';
  const monthPrefix = `${activeYear}-${String(activeMonth).padStart(2, '0')}`;
  const yearMilestones = YEAR_MILESTONES[activeYear];

  const isAtMinMonth = activeYear === PLAN_START_YEAR && activeMonth === 1;
  const isAtMaxMonth = activeYear === PLAN_END_YEAR && activeMonth === 12;

  const monthDays = useMemo(
    () => READING_PLAN_BY_YEAR[activeYear].filter((d) => d.date.startsWith(monthPrefix)),
    [activeYear, monthPrefix]
  );

  const filteredDays = useMemo(() => {
    if (!onlyIncomplete) return monthDays;
    return monthDays.filter((day) => {
      const cols = getActiveColumnsForDate(day.date, preferences);
      return cols.some((c) => !progress[day.date]?.[c]);
    });
  }, [monthDays, onlyIncomplete, preferences, progress]);

  const calendarCells = useMemo(() => {
    const firstDow = new Date(Date.UTC(activeYear, activeMonth - 1, 1, 12, 0, 0)).getUTCDay();
    const totalDays = new Date(Date.UTC(activeYear, activeMonth, 0, 12, 0, 0)).getUTCDate();
    const cells: Array<{ dayNum: number | null; iso?: string }> = [];

    for (let i = 0; i < firstDow; i++) {
      cells.push({ dayNum: null });
    }
    for (let d = 1; d <= totalDays; d++) {
      const iso = `${monthPrefix}-${String(d).padStart(2, '0')}`;
      cells.push({ dayNum: d, iso });
    }
    return cells;
  }, [activeYear, activeMonth, monthPrefix]);

  function getMilestoneLabel(dateStr: string): string | null {
    if (dateStr === yearMilestones.firstDay) return `${activeYear} 시작`;
    if (dateStr === yearMilestones.firstHalfEnd) return '신약 1독 완성';
    if (dateStr === yearMilestones.secondHalfStart) return '신약 2독 · 4칼럼 묵상';
    if (dateStr === yearMilestones.lastDay) return '구약 1독·신약 2독 완성';
    return null;
  }

  function handleStepMonth(delta: -1 | 1) {
    let nextYear = activeYear as number;
    let nextMonth = activeMonth + delta;
    if (nextMonth < 1) {
      nextYear -= 1;
      nextMonth = 12;
    } else if (nextMonth > 12) {
      nextYear += 1;
      nextMonth = 1;
    }
    if (nextYear < PLAN_START_YEAR || nextYear > PLAN_END_YEAR) return;
    setActiveYear(nextYear as SupportedYear);
    setActiveMonth(nextMonth);
    setFocusedDate(null);
    setMonthPickerOpen(false);
  }

  function handleSelectMonth(month: number) {
    setActiveMonth(month);
    setFocusedDate(null);
    setMonthPickerOpen(false);
  }

  function handleCalendarDateClick(iso: string) {
    const planDay = READING_PLAN_BY_DATE[iso];
    if (!planDay) {
      showToast(`${formatKoreanDate(iso)}은 평일 읽기표가 없는 주말입니다.`);
      return;
    }

    const existsInList = filteredDays.some((d) => d.date === iso);
    if (!existsInList) {
      showToast(
        `${formatKoreanDate(iso)}은 이미 완료된 날짜입니다. '전체' 필터에서 확인할 수 있어요.`
      );
      return;
    }

    setFocusedDate(iso);
    const targetEl = dayCardRefs.current[iso];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetEl.focus({ preventScroll: true });
    }
  }

  return (
    <div className={styles.container}>
      {/* 월별 캘린더 */}
      <section className={styles.calendarCard}>
        <div className={styles.monthNavHeader}>
          <button
            type="button"
            className={styles.monthArrowBtn}
            disabled={isAtMinMonth}
            onClick={() => handleStepMonth(-1)}
            aria-label="이전 달"
          >
            <ChevronLeft size={19} />
          </button>

          <button
            type="button"
            className={`${styles.monthTitleBtn} tabular-nums ${
              monthPickerOpen ? styles.monthTitleBtnOpen : ''
            }`}
            onClick={() => setMonthPickerOpen((prev) => !prev)}
            aria-expanded={monthPickerOpen}
            aria-label="연도와 월 선택 열기"
          >
            <span>
              {activeYear}년 {activeMonth}월
            </span>
            <ChevronDown
              size={16}
              style={{
                transform: monthPickerOpen ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.15s ease',
              }}
            />
          </button>

          <button
            type="button"
            className={styles.monthArrowBtn}
            disabled={isAtMaxMonth}
            onClick={() => handleStepMonth(1)}
            aria-label="다음 달"
          >
            <ChevronRight size={19} />
          </button>
        </div>

        {monthPickerOpen && (
          <div className={styles.monthPickerBox}>
            <div className={styles.yearPickerRow} role="tablist" aria-label="연도 선택">
              {SUPPORTED_YEARS.map((year) => (
                <button
                  key={year}
                  type="button"
                  role="tab"
                  aria-selected={activeYear === year}
                  className={`${styles.yearPickerBtn} tabular-nums ${
                    activeYear === year ? styles.yearPickerBtnActive : ''
                  }`}
                  onClick={() => setActiveYear(year)}
                >
                  {year}년
                </button>
              ))}
            </div>

            <div className={styles.monthPickerGrid} role="listbox" aria-label="월 선택">
              {MONTHS.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="option"
                  aria-selected={activeMonth === m}
                  className={`${styles.monthPickerCell} tabular-nums ${
                    activeMonth === m ? styles.monthPickerCellActive : ''
                  }`}
                  onClick={() => handleSelectMonth(m)}
                >
                  {m}월
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={styles.legendRow}>
          <span className={styles.legendItem}>
            <span className={styles.legendDot} style={{ background: 'var(--brand-yellow)' }} />
            완료
          </span>
          <span className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{
                background: 'var(--brand-yellow-soft)',
                border: '1.5px solid var(--brand-yellow)',
              }}
            />
            진행중
          </span>
        </div>

        <div className={styles.weekdayHeader}>
          {WEEKDAYS.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>

        <div className={styles.calendarGrid}>
          {calendarCells.map((cell, idx) => {
            if (!cell.dayNum || !cell.iso) {
              return (
                <div
                  key={`blank-${idx}`}
                  className={`${styles.calCell} ${styles.calCellBlank}`}
                />
              );
            }

            const planDay = READING_PLAN_BY_DATE[cell.iso];
            const isWeekend = !planDay;
            let statusClass = isWeekend ? styles.calCellWeekend : '';

            if (planDay) {
              const activeCols = getActiveColumnsForDate(cell.iso, preferences);
              const doneCount = activeCols.filter((c) => Boolean(progress[cell.iso!]?.[c])).length;
              if (activeCols.length > 0 && doneCount === activeCols.length) {
                statusClass = styles.calCellDone;
              } else if (doneCount > 0) {
                statusClass = styles.calCellPartial;
              }
            }

            const isSelected = cell.iso === selectedDate;
            const isFocused = cell.iso === focusedDate;

            return (
              <button
                key={cell.iso}
                type="button"
                className={`${styles.calCell} tabular-nums ${statusClass} ${
                  isSelected ? styles.calCellSelected : ''
                } ${isFocused ? styles.calCellFocused : ''}`}
                onClick={() => handleCalendarDateClick(cell.iso!)}
                aria-label={`${activeYear}년 ${formatKoreanDate(cell.iso)} 목록으로 이동`}
              >
                <span>{cell.dayNum}</span>
                {planDay && <span className={styles.calMiniDot} />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 필터 바 (상태값 localStorage/preferences에 저장) */}
      <div className={styles.filterRow}>
        <div className={styles.filterTabs}>
          <button
            type="button"
            className={`${styles.filterTab} ${!onlyIncomplete ? styles.filterTabActive : ''}`}
            onClick={() => updatePreferences({ scheduleFilterMode: 'all' })}
          >
            전체 ({monthDays.length}일)
          </button>
          <button
            type="button"
            className={`${styles.filterTab} ${onlyIncomplete ? styles.filterTabActive : ''}`}
            onClick={() => updatePreferences({ scheduleFilterMode: 'incomplete' })}
          >
            미완료만
          </button>
        </div>
        <span className={styles.countLabel}>날짜 클릭 시 상세 보기</span>
      </div>

      {/* 일자별 읽기표 리스트 */}
      {filteredDays.length === 0 ? (
        <div className={styles.emptyState}>
          {activeYear}년 {activeMonth}월의 선택 코스 분량을 모두 완료했습니다!
        </div>
      ) : (
        <div className={styles.dayList}>
          {filteredDays.map((day) => {
            const activeCols = getActiveColumnsForDate(day.date, preferences);
            const doneCount = activeCols.filter((c) => Boolean(progress[day.date]?.[c])).length;
            const allDone = activeCols.length > 0 && doneCount === activeCols.length;
            const milestone = getMilestoneLabel(day.date);

            const isFocused = day.date === focusedDate;

            return (
              <article
                key={day.date}
                ref={(el) => {
                  dayCardRefs.current[day.date] = el;
                }}
                tabIndex={-1}
                className={`${styles.dayCard} ${
                  day.date === selectedDate ? styles.dayCardSelected : ''
                } ${isFocused ? styles.dayCardFocused : ''}`}
              >
                <div className={styles.dayCardTop}>
                  <button
                    type="button"
                    className={`${styles.dayDateBtn} tabular-nums`}
                    onClick={() => onJumpToTodayTab(day.date)}
                  >
                    <span>{formatKoreanDate(day.date)}</span>
                    <ArrowUpRight size={14} />
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {milestone && <span className={styles.milestoneTag}>{milestone}</span>}
                    {allDone && <span className={styles.dayDoneBadge}>완료</span>}
                  </div>
                </div>

                <div className={styles.passageChips}>
                  {activeCols.map((colKey) => {
                    const meta = COLUMNS_META[colKey];
                    const isDone = Boolean(progress[day.date]?.[colKey]);
                    return (
                      <button
                        key={`${day.date}-${colKey}`}
                        type="button"
                        className={`${styles.passageChip} ${isDone ? styles.passageChipDone : ''}`}
                        onClick={() => toggleCheck(day.date, colKey)}
                        aria-pressed={isDone}
                      >
                        <span
                          className={`${styles.chipCheck} ${isDone ? styles.chipCheckDone : ''}`}
                        >
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <span className={styles.chipTextWrap}>
                          <span className={styles.chipCol} style={{ color: meta.accentVar }}>
                            {meta.shortTitle}
                          </span>
                          <span className={`${styles.chipRef} ${isDone ? styles.chipRefDone : ''}`}>
                            {day[colKey]}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
