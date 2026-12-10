'use client';

import React, { useState } from 'react';
import { useReadingApp } from '@/context/ReadingAppContext';
import { TRACKS_META } from '@/lib/bible/plan';
import type { ReadingTrackId } from '@/types/reading';
import styles from './OnboardingModal.module.css';

const QUICK_TRACK_IDS: ReadingTrackId[] = [
  'full',
  'daily_meditation',
  'two_year_a',
  'single_1',
];

export function OnboardingModal() {
  const { hydrated, preferences, updatePreferences, showToast } = useReadingApp();
  const [picked, setPicked] = useState<ReadingTrackId>(preferences.trackId);

  if (!hydrated || preferences.onboardingDone) return null;

  const quickTracks = TRACKS_META.filter((t) => QUICK_TRACK_IDS.includes(t.id));

  async function handleStart(targetTrackId: ReadingTrackId) {
    const selectedTrack = TRACKS_META.find((t) => t.id === targetTrackId);
    await updatePreferences({
      trackId: targetTrackId,
      onboardingDone: true,
    });
    showToast(
      `${selectedTrack?.name ?? '읽기 코스'}가 선택되었습니다.\n언제든 마이 탭에서 바꿀 수 있어요.`
    );
  }

  function handleCardClick(trackId: ReadingTrackId) {
    if (picked === trackId) {
      void handleStart(trackId);
      return;
    }
    setPicked(trackId);
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="읽기 코스 선택">
      <div className={styles.sheet}>
        <div className={styles.sheetHeader}>
          <div className={styles.kickerPill}>✦ 시광교회 성경읽기표 (2027~2030)</div>
          <h2 className={styles.title}>나에게 맞는 페이스로 함께 읽어보세요</h2>
          <p className={styles.desc}>
            월~금 주 5일 읽고, 토요일엔 보충, 주일은 예배와 쉼에 집중합니다.
          </p>
        </div>

        <div className={styles.trackList}>
          {quickTracks.map((track) => {
            const isSelected = picked === track.id;
            return (
              <button
                key={track.id}
                type="button"
                className={`${styles.trackCard} ${isSelected ? styles.trackCardSelected : ''}`}
                onClick={() => handleCardClick(track.id)}
              >
                <div className={styles.trackHead}>
                  <span className={styles.trackName}>{track.name}</span>
                  <span className={styles.trackBadge}>{track.badge}</span>
                </div>
                <div className={styles.trackDesc}>{track.description}</div>
                {isSelected && (
                  <div className={styles.tapAgainHint}>한 번 더 누르면 바로 시작합니다</div>
                )}
              </button>
            );
          })}
        </div>

        <div className={styles.sheetFooter}>
          <p className={styles.footerNote}>코스 변경은 하단 [마이] 탭에서 언제든 가능합니다.</p>
          <button
            type="button"
            className={styles.startBtn}
            onClick={() => handleStart(picked)}
          >
            이 코스로 시작하기
          </button>
        </div>
      </div>
    </div>
  );
}
