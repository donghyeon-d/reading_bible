'use client';

import React, { useMemo, useState } from 'react';
import { useReadingApp } from '@/context/ReadingAppContext';
import {
  ALL_COLUMN_KEYS,
  COLUMNS_META,
  SUPPORTED_YEARS,
  computeReadingStats,
  formatShortMonthDay,
  getSupportedYearFromDate,
  getTrackMeta,
  type SupportedYear,
} from '@/lib/bible/plan';
import styles from './StatsView.module.css';

export function StatsView() {
  const { selectedDate, progress, preferences } = useReadingApp();
  const [activeYear, setActiveYear] = useState<SupportedYear>(() =>
    getSupportedYearFromDate(selectedDate)
  );

  const stats = useMemo(
    () => computeReadingStats(progress, preferences, activeYear),
    [progress, preferences, activeYear]
  );
  const trackMeta = getTrackMeta(preferences.trackId);

  const otCompleted = stats.perColumn.part1.completedDays + stats.perColumn.part2.completedDays;
  const otTotal = stats.perColumn.part1.totalDays + stats.perColumn.part2.totalDays;
  const otPercent = otTotal > 0 ? Math.round((otCompleted / otTotal) * 100) : 0;

  const nt1Completed =
    stats.perColumn.part3.firstHalfCompleted + stats.perColumn.part4.firstHalfCompleted;
  const nt1Total = stats.perColumn.part3.firstHalfTotal + stats.perColumn.part4.firstHalfTotal;
  const nt1Percent = nt1Total > 0 ? Math.round((nt1Completed / nt1Total) * 100) : 0;

  const nt2Completed =
    stats.perColumn.part3.secondHalfCompleted + stats.perColumn.part4.secondHalfCompleted;
  const nt2Total = stats.perColumn.part3.secondHalfTotal + stats.perColumn.part4.secondHalfTotal;
  const nt2Percent = nt2Total > 0 ? Math.round((nt2Completed / nt2Total) * 100) : 0;

  const h1Range = `${formatShortMonthDay(stats.milestones.firstDay)} ~ ${formatShortMonthDay(
    stats.milestones.firstHalfEnd
  )}`;
  const h2Range = `${formatShortMonthDay(stats.milestones.secondHalfStart)} ~ ${formatShortMonthDay(
    stats.milestones.lastDay
  )}`;

  return (
    <div className={styles.container}>
      <div className={styles.yearTabBar} role="tablist" aria-label="연도별 기록 선택">
        {SUPPORTED_YEARS.map((year) => (
          <button
            key={year}
            type="button"
            role="tab"
            aria-selected={activeYear === year}
            className={`${styles.yearTabBtn} tabular-nums ${
              activeYear === year ? styles.yearTabBtnActive : ''
            }`}
            onClick={() => setActiveYear(year)}
          >
            {year}년
          </button>
        ))}
      </div>

      <section className={styles.heroCard}>
        <div className={styles.heroKicker}>
          {activeYear}년 · {trackMeta.name}
        </div>
        <div className={styles.heroMainRow}>
          <div className={`${styles.heroPercent} tabular-nums`}>{stats.trackPercent}%</div>
          <div className={`${styles.heroSubStat} tabular-nums`}>
            <div>
              완주 일수 <strong>{stats.completedFullDays}</strong> / {stats.totalReadingDays}일
            </div>
            <div>
              체크 항목 <strong>{stats.trackCompletedChecks}</strong> / {stats.trackTotalChecks}
            </div>
          </div>
        </div>
        <div className={styles.heroBarTrack}>
          <div className={styles.heroBarFill} style={{ width: `${stats.trackPercent}%` }} />
        </div>
      </section>

      <section className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>{activeYear}년 완독 마일스톤</h2>
        <div className={styles.milestoneGrid}>
          <div className={styles.milestoneBox}>
            <span className={styles.milestoneLabel}>구약 1독</span>
            <span className={styles.milestoneSub}>1·2칼럼 전체</span>
            <span className={`${styles.milestoneVal} tabular-nums`}>{otPercent}%</span>
          </div>
          <div className={styles.milestoneBox}>
            <span className={styles.milestoneLabel}>신약 1독</span>
            <span className={`${styles.milestoneSub} tabular-nums`}>{h1Range}</span>
            <span className={`${styles.milestoneVal} tabular-nums`}>{nt1Percent}%</span>
          </div>
          <div className={styles.milestoneBox}>
            <span className={styles.milestoneLabel}>신약 2독</span>
            <span className={`${styles.milestoneSub} tabular-nums`}>{h2Range}</span>
            <span className={`${styles.milestoneVal} tabular-nums`}>{nt2Percent}%</span>
          </div>
        </div>
      </section>

      <section className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>4개 칼럼별 진행률</h2>
        <div className={styles.colStatList}>
          {ALL_COLUMN_KEYS.map((colKey) => {
            const meta = COLUMNS_META[colKey];
            const stat = stats.perColumn[colKey];
            return (
              <div key={colKey} className={styles.colStatRow}>
                <div className={styles.colStatTop}>
                  <span className={styles.colStatName}>
                    <span className={styles.colDot} style={{ background: meta.accentVar }} />
                    <span>
                      제{meta.number}칼럼 · {meta.title}
                    </span>
                  </span>
                  <span className={`${styles.colStatMeta} tabular-nums`}>
                    <strong>{stat.percent}%</strong> ({stat.completedDays}/{stat.totalDays}일)
                  </span>
                </div>

                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${stat.percent}%`, background: meta.accentVar }}
                  />
                </div>

                <div className={styles.colRangeNote}>
                  <span>{meta.range}</span>
                  <span>{meta.goalLabel}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
