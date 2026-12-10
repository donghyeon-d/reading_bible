'use client';

import React from 'react';
import { ChevronRight, Heart, Plus, Sparkles } from 'lucide-react';
import { useReadingApp } from '@/context/ReadingAppContext';
import styles from './SharingView.module.css';

const DUMMY_MEDITATIONS = [
  {
    id: 'm1',
    passage: '창 1-2',
    excerpt:
      '바쁜 일상 속에서도 말씀으로 하루를 시작할 수 있어 감사합니다. 창조의 질서 안에서 오늘도 주님을 신뢰하며 걸어가길 기도합니다.',
    author: '익명',
    dateLabel: '27.01.01',
  },
  {
    id: 'm2',
    passage: '마 1',
    excerpt:
      '임마누엘, 우리와 함께 계시는 주님을 묵상하며 한 해를 시작합니다. 교회가 같은 말씀을 읽는다는 것이 큰 위로가 됩니다.',
    author: '익명',
    dateLabel: '27.01.01',
  },
] as const;

export function SharingView() {
  const { showToast } = useReadingApp();

  function handleComingSoon() {
    showToast('묵상나눔 기능은 추후 Supabase 연동 시 오픈될 예정입니다.');
  }

  return (
    <div className={styles.container}>
      <section className={styles.noticeCard}>
        <span className={styles.noticeIcon} aria-hidden="true">
          <Heart size={16} />
        </span>
        <div>
          <div className={styles.noticeTitle}>나눔 탭 준비 중입니다</div>
          <div className={styles.noticeDesc}>
            추후 서버(Supabase) 연동 시 함께 읽은 말씀의 묵상을 나눌 수 있는 공간으로 열릴
            예정입니다. 아래는 화면 구성 예시입니다.
          </div>
        </div>
      </section>

      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <h2 className={styles.sectionTitle}>묵상나눔</h2>
          <button
            type="button"
            className={styles.plusBadge}
            onClick={handleComingSoon}
            aria-label="묵상나눔 작성 (준비중)"
          >
            <Plus size={14} strokeWidth={3} />
          </button>
        </div>
        <span className={styles.dummyBadge}>예시 화면</span>
      </div>

      {DUMMY_MEDITATIONS.map((item) => (
        <article key={item.id} className={styles.meditationCard}>
          <div className={styles.meditationTop}>
            <span className={styles.passageTitle}>{item.passage}</span>
            <ChevronRight size={17} color="var(--text-muted)" />
          </div>
          <p className={styles.meditationBody}>{item.excerpt}</p>
          <div className={styles.meditationFooter}>
            <span>
              {item.author} · {item.dateLabel}
            </span>
          </div>
        </article>
      ))}

      <button type="button" className={styles.writeBtn} onClick={handleComingSoon}>
        <Sparkles size={15} />
        <span>묵상나눔 남기기 (추후 오픈)</span>
      </button>
    </div>
  );
}
