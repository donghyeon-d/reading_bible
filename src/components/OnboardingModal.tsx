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

  async function handleStart() {
    await updatePreferences({
      trackId: picked,
      onboardingDone: true,
    });
    showToast('코스가 설정되었습니다. 언제든 마이 탭에서 바꿀 수 있어요.');
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="읽기 코스 선택">
      <div className={styles.sheet}>
        <div className={styles.kickerPill}>✦ 시광교회 성경읽기표 (2027~2030)</div>
        <h2 className={styles.title}>
          나에게 맞는 페이스로
          <br />
          함께 성경을 읽어보세요
        </h2>
        <p className={styles.desc}>
          월~금 주 5일 읽고, 토요일엔 밀린 분량을 채우며, 주일은 예배와 쉼에 집중합니다.
        </p>

        <div className={styles.trackList}>
          {quickTracks.map((track) => {
            const isSelected = picked === track.id;
            return (
              <button
                key={track.id}
                type="button"
                className={`${styles.trackCard} ${isSelected ? styles.trackCardSelected : ''}`}
                onClick={() => setPicked(track.id)}
              >
                <div className={styles.trackHead}>
                  <span className={styles.trackName}>{track.name}</span>
                  <span className={styles.trackBadge}>{track.badge}</span>
                </div>
                <div className={styles.trackDesc}>{track.description}</div>
              </button>
            );
          })}
        </div>

        <p className={styles.footerNote}>
          코스 변경과 외부 성경 링크 설정은 하단 [마이] 탭에서 언제든 수정할 수 있습니다.
        </p>

        <button type="button" className={styles.startBtn} onClick={handleStart}>
          이 코스로 시작하기
        </button>
      </div>
    </div>
  );
}
