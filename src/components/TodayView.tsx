'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { resolveDailyMeditationUrl } from '@/config/externalLinks';
import { useReadingApp } from '@/context/ReadingAppContext';
import { buildExternalBibleUrl, parseReadingEntry } from '@/lib/bible/parser';
import {
  ALL_COLUMN_KEYS,
  COLUMNS_META,
  PLAN_END_DATE,
  PLAN_START_DATE,
  READING_PLAN_BY_DATE,
  addDays,
  formatKoreanDate,
  formatKoreanFullDate,
  getActiveColumnsForDate,
  getDayKind,
  getTrackMeta,
  getWeekCatchupSummary,
} from '@/lib/bible/plan';
import type { ColumnKey } from '@/types/reading';
import styles from './TodayView.module.css';

export function TodayView() {
  const {
    selectedDate,
    setSelectedDate,
    progress,
    preferences,
    linksConfig,
    communityStats,
    activeBibleProvider,
    toggleCheck,
    showToast,
  } = useReadingApp();

  const [showOtherCols, setShowOtherCols] = useState(preferences.showInactiveColumns);
  const [focusedCatchupDate, setFocusedCatchupDate] = useState<string | null>(null);
  const catchupRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    setFocusedCatchupDate(null);
  }, [selectedDate]);

  const dayKind = getDayKind(selectedDate);
  const planDay = READING_PLAN_BY_DATE[selectedDate];
  const activeCols = useMemo(
    () => getActiveColumnsForDate(selectedDate, preferences),
    [selectedDate, preferences]
  );
  const inactiveCols = useMemo(
    () => ALL_COLUMN_KEYS.filter((c) => !activeCols.includes(c)),
    [activeCols]
  );
  const dailyMeditation = useMemo(
    () => resolveDailyMeditationUrl(linksConfig, selectedDate),
    [linksConfig, selectedDate]
  );
  const trackMeta = getTrackMeta(preferences.trackId);

  const dayChecks = progress[selectedDate] ?? {};
  const completedActiveCount = activeCols.filter((c) => Boolean(dayChecks[c])).length;
  const allActiveDone = activeCols.length > 0 && completedActiveCount === activeCols.length;

  const weekSummary = useMemo(
    () => getWeekCatchupSummary(selectedDate, progress, preferences),
    [selectedDate, progress, preferences]
  );

  function handleFocusCatchupDay(dateStr: string) {
    const hasMissing = weekSummary.catchupItems.some((item) => item.planDay.date === dateStr);
    if (!hasMissing) {
      setFocusedCatchupDate(null);
      showToast(`${formatKoreanDate(dateStr)} 분량은 이미 모두 완료했습니다.`);
      return;
    }

    setFocusedCatchupDate(dateStr);
    const targetEl = catchupRefs.current[dateStr];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetEl.focus({ preventScroll: true });
    }
  }

  function renderWeekendWeekStrip(title?: string) {
    return (
      <div className={styles.weekStripCard}>
        {title && (
          <div className={styles.sectionHeader} style={{ marginBottom: 8 }}>
            <h2 className={styles.sectionTitle} style={{ fontSize: 15 }}>
              {title}
            </h2>
            <span className={`${styles.sectionSubLink} tabular-nums`}>
              {weekSummary.completedSlots}/{weekSummary.totalSlots}
            </span>
          </div>
        )}
        <div className={styles.weekStrip}>
          {weekSummary.weekDays.map((day) => {
            const cols = getActiveColumnsForDate(day.date, preferences);
            const done = cols.filter((c) => Boolean(progress[day.date]?.[c])).length;
            const isAll = cols.length > 0 && done === cols.length;
            const isPartial = done > 0 && !isAll;
            const isFocused = focusedCatchupDate === day.date;

            return (
              <button
                key={day.date}
                type="button"
                className={`${styles.weekDayCell} ${isFocused ? styles.weekDayCellFocused : ''}`}
                onClick={() => handleFocusCatchupDay(day.date)}
                aria-label={`${formatKoreanDate(day.date)} 밀린 분량으로 이동`}
              >
                <span className={styles.weekDayLabel}>{day.weekday}</span>
                <span
                  className={`${styles.weekDayDot} tabular-nums ${
                    isAll ? styles.weekDayDotDone : isPartial ? styles.weekDayDotPartial : ''
                  }`}
                >
                  {isAll ? <Check size={15} strokeWidth={3} /> : `${done}/${cols.length}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function renderCatchupSection(headingLabel: string) {
    if (weekSummary.catchupItems.length === 0) return null;

    return (
      <section className={styles.sectionList}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <h2 className={styles.sectionTitle}>{headingLabel}</h2>
            <span className={`${styles.sectionCountBadge} tabular-nums`}>
              {weekSummary.catchupItems.length}일
            </span>
          </div>
        </div>

        {weekSummary.catchupItems.map((item) => {
          const isFocused = focusedCatchupDate === item.planDay.date;
          return (
            <div
              key={item.planDay.date}
              ref={(el) => {
                catchupRefs.current[item.planDay.date] = el;
              }}
              tabIndex={-1}
              className={`${styles.catchupGroup} ${isFocused ? styles.catchupGroupFocused : ''}`}
            >
              <div className={styles.catchupGroupHead}>
                <span className="tabular-nums">{formatKoreanDate(item.planDay.date)}</span>
                <button
                  type="button"
                  className={styles.catchupJumpBtn}
                  onClick={() => setSelectedDate(item.planDay.date)}
                >
                  해당 날짜 보기 &gt;
                </button>
              </div>

              {item.missingColumns.map((colKey) => {
                const meta = COLUMNS_META[colKey];
                const rawEntry = item.planDay[colKey];
                const segments = parseReadingEntry(rawEntry);
                const fullPassageText = segments.map((s) => s.fullLabel).join(' · ');
                return (
                  <div key={`${item.planDay.date}-${colKey}`} className={styles.catchupRow}>
                    <div className={styles.catchupLeft}>
                      <button
                        type="button"
                        className={styles.checkBtn}
                        onClick={() => toggleCheck(item.planDay.date, colKey)}
                        aria-label={`${formatKoreanDate(item.planDay.date)} ${fullPassageText} 완료 체크`}
                      >
                        <Check size={14} strokeWidth={3} />
                      </button>
                      <span
                        className={styles.colBadge}
                        style={{ backgroundColor: meta.softVar, color: meta.accentVar }}
                      >
                        {meta.shortTitle}
                      </span>
                      <span className={styles.catchupPassage}>{fullPassageText}</span>
                    </div>

                    <div className={styles.catchupLinks}>
                      {segments.length === 1 ? (
                        <a
                          href={buildExternalBibleUrl(segments[0], activeBibleProvider)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.viewLinkBtn}
                        >
                          보기
                        </a>
                      ) : (
                        segments.map((seg) => (
                          <a
                            key={seg.raw}
                            href={buildExternalBibleUrl(seg, activeBibleProvider)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.viewLinkBtn}
                          >
                            {seg.bookAbbrev} 보기
                          </a>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </section>
    );
  }

  function renderColumnRow(colKey: ColumnKey, isInactive = false) {
    if (!planDay) return null;
    const meta = COLUMNS_META[colKey];
    const rawEntry = planDay[colKey];
    const segments = parseReadingEntry(rawEntry);
    const fullPassageText = segments.map((s) => s.fullLabel).join(' · ');
    const isDone = Boolean(dayChecks[colKey]);

    return (
      <article
        key={colKey}
        role="button"
        tabIndex={0}
        aria-pressed={isDone}
        aria-label={`제${meta.number}칼럼 ${fullPassageText} 읽기 ${isDone ? '완료 해제' : '완료'}`}
        className={`${styles.readingRowCard} ${isDone ? styles.readingRowCardDone : ''}`}
        style={isInactive ? { opacity: 0.85 } : undefined}
        onClick={() => toggleCheck(planDay.date, colKey)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleCheck(planDay.date, colKey);
          }
        }}
      >
        <span
          className={`${styles.checkBtn} ${isDone ? styles.checkBtnDone : ''}`}
          aria-hidden="true"
        >
          <Check size={14} strokeWidth={3} />
        </span>

        <div
          className={styles.rowTextLine}
          title={`제${meta.number}칼럼 · ${meta.title} : ${fullPassageText}`}
        >
          <span className={styles.rowColTitle} style={{ color: meta.accentVar }}>
            제{meta.number}칼럼 · {meta.title}
          </span>
          <span className={styles.rowColon}>:</span>
          <span className={`${styles.rowPassage} ${isDone ? styles.rowPassageDone : ''}`}>
            {fullPassageText}
          </span>
        </div>

        <div className={styles.rowActionGroup} onClick={(e) => e.stopPropagation()}>
          {segments.length === 1 ? (
            <a
              href={buildExternalBibleUrl(segments[0], activeBibleProvider)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.viewLinkBtn}
            >
              보기
            </a>
          ) : (
            segments.map((segment) => (
              <a
                key={`${colKey}-${segment.raw}`}
                href={buildExternalBibleUrl(segment, activeBibleProvider)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.viewLinkBtn}
                title={`${segment.fullLabel} 보기`}
              >
                {segment.bookAbbrev} 보기
              </a>
            ))
          )}
        </div>
      </article>
    );
  }

  return (
    <div className={styles.container}>
      {/* 0. 공동체 함께 읽기 카운터 (평일: 오늘 완독 / 토·주일: 이번 주 월~금 완주) */}
      <div className={styles.communityStrip} aria-live="polite">
        <div className={styles.communityLeft}>
          <span className={styles.communityIcon} aria-hidden="true">
            {dayKind === 'weekday_reading' ? (
              <Users size={13} strokeWidth={2.5} />
            ) : (
              <Trophy size={13} strokeWidth={2.5} />
            )}
          </span>
          {dayKind === 'weekday_reading' ? (
            <span className={styles.communityText}>
              오늘{' '}
              <strong className={`${styles.communityCount} tabular-nums`}>
                {communityStats.completedUsersCount !== null
                  ? `${communityStats.completedUsersCount.toLocaleString()}명`
                  : '0명'}
              </strong>
              이 함께 말씀을 읽었어요
            </span>
          ) : (
            <span className={styles.communityText}>
              이번 주{' '}
              <strong className={`${styles.communityCount} tabular-nums`}>
                {communityStats.weeklyCompletedUsersCount !== null
                  ? `${communityStats.weeklyCompletedUsersCount.toLocaleString()}명`
                  : '0명'}
              </strong>
              이 월~금 완주했어요
            </span>
          )}
        </div>
        {communityStats.isPlaceholder && (
          <span className={styles.communityTag}>서버 연동 예정</span>
        )}
      </div>

      {/* 1. 오늘 날짜 바 */}
      <div className={styles.dateNavBar}>
        <button
          type="button"
          className={styles.dateArrow}
          disabled={selectedDate <= PLAN_START_DATE}
          onClick={() => setSelectedDate(addDays(selectedDate, -1))}
          aria-label="이전 날짜"
        >
          <ChevronLeft size={19} />
        </button>

        <div className={styles.dateCenter}>
          <span className={`${styles.dateTitle} tabular-nums`}>
            {formatKoreanFullDate(selectedDate)}
          </span>
          <span
            className={`${styles.dayKindChip} ${
              dayKind === 'weekday_reading'
                ? styles.dayKindWeekday
                : dayKind === 'saturday_catchup'
                  ? styles.dayKindSaturday
                  : styles.dayKindSunday
            }`}
          >
            {dayKind === 'weekday_reading'
              ? '평일 읽기'
              : dayKind === 'saturday_catchup'
                ? '토요일 보충'
                : '주일 · 쉼'}
          </span>
        </div>

        <button
          type="button"
          className={styles.dateArrow}
          disabled={selectedDate >= PLAN_END_DATE}
          onClick={() => setSelectedDate(addDays(selectedDate, 1))}
          aria-label="다음 날짜"
        >
          <ChevronRight size={19} />
        </button>
      </div>

      {/* CASE 1: 평일 읽기 — 순서: 오늘 날짜 > 오늘의 말씀 > 매일묵상 */}
      {dayKind === 'weekday_reading' && planDay && (
        <>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <h2 className={styles.sectionTitle}>오늘의 말씀</h2>
              <span
                className={`${styles.sectionCountBadge} tabular-nums ${
                  allActiveDone ? styles.sectionCountBadgeDone : ''
                }`}
              >
                {completedActiveCount}/{activeCols.length}
              </span>
            </div>
            <span className={styles.sectionSubLink}>
              {allActiveDone ? '오늘 완독 완료!' : trackMeta.name}
            </span>
          </div>

          <section className={styles.sectionList} aria-label="오늘의 선택 칼럼">
            {activeCols.map((colKey) => renderColumnRow(colKey))}
          </section>

          {inactiveCols.length > 0 && (
            <section className={styles.sectionList}>
              <button
                type="button"
                className={styles.inactiveToggle}
                onClick={() => setShowOtherCols((prev) => !prev)}
              >
                <span>내 코스 외 다른 칼럼 보기 ({inactiveCols.length}개)</span>
                {showOtherCols ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {showOtherCols && inactiveCols.map((colKey) => renderColumnRow(colKey, true))}
            </section>
          )}

          {/* 3. 매일묵상 보러가기 */}
          <a
            href={dailyMeditation.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.yellowCtaBtn}
          >
            <span>매일묵상 보러가기</span>
          </a>

          <div className={styles.providerCaption}>
            외부 성경 연결: <strong>{activeBibleProvider.name}</strong> (마이 탭에서 변경)
          </div>
        </>
      )}

      {/* CASE 2: 토요일 보충의 날 */}
      {dayKind === 'saturday_catchup' && (
        <>
          <section className={styles.weekendNoteCard}>
            <h2 className={styles.weekendNoteTitle}>토요일은 밀린 분량을 채우는 날입니다</h2>
            <p className={styles.weekendNoteDesc}>
              주중에 놓친 말씀이 있다면 오늘 편안히 채워보세요. 이번 주 진행률은{' '}
              <strong className="tabular-nums">
                {weekSummary.completedSlots}/{weekSummary.totalSlots}
              </strong>
              입니다.
            </p>
          </section>

          {renderWeekendWeekStrip()}

          {weekSummary.catchupItems.length === 0 ? (
            <div className={styles.emptyCelebrate}>
              <h2 className={styles.emptyCelebrateTitle}>이번 주 완주 완료!</h2>
              <p className={styles.emptyCelebrateDesc}>
                밀린 분량이 하나도 없습니다. 여유로운 주말 보내세요.
              </p>
            </div>
          ) : (
            renderCatchupSection('밀린 분량 보충')
          )}
        </>
      )}

      {/* CASE 3: 주일 (예배와 쉼 · 밀린 분량 선택 보충 가능) */}
      {dayKind === 'sunday_rest' && (
        <>
          <section className={styles.weekendNoteCard}>
            <h2 className={styles.weekendNoteTitle}>주일은 예배와 쉼에 집중합니다</h2>
            <p className={styles.weekendNoteDesc}>
              오늘은 정해진 읽기 분량이 없습니다. 공동체와 함께 드리는 예배 가운데 말씀의 은혜를
              누리세요.
            </p>
          </section>

          {renderWeekendWeekStrip('지난 주 읽기 요약')}

          {renderCatchupSection('밀린 분량 보충')}

          <a
            href={dailyMeditation.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.promoBanner}
          >
            <div>
              <div className={styles.promoTitle}>시광교회 매일묵상</div>
              <div className={styles.promoDesc}>주일에도 말씀과 함께 은혜를 이어가세요</div>
            </div>
            <div className={styles.promoIconWrap}>
              <Sparkles size={22} />
            </div>
          </a>

          <section className={styles.churchLinksCard}>
            <div className={styles.churchLinksTitle}>교회 함께 읽기 링크</div>
            {linksConfig.churchLinks
              .filter((l) => l.enabled && l.category !== 'inquiry')
              .map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.churchLinkItem}
                >
                  <div>
                    <div className={styles.churchLinkLabel}>{link.label}</div>
                    <div className={styles.churchLinkDesc}>{link.description}</div>
                  </div>
                  <ChevronRight size={18} color="var(--text-muted)" />
                </a>
              ))}
          </section>
        </>
      )}
    </div>
  );
}
