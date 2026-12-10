'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  CalendarDays,
  ChevronDown,
  Heart,
  UserRound,
} from 'lucide-react';
import { useReadingApp } from '@/context/ReadingAppContext';
import { getTrackMeta } from '@/lib/bible/plan';
import { OnboardingModal } from './OnboardingModal';
import { ScheduleView } from './ScheduleView';
import { SettingsView, type MySubPageKey } from './SettingsView';
import { SharingView } from './SharingView';
import { TodayView } from './TodayView';
import styles from './AppShell.module.css';

type TabKey = 'today' | 'schedule' | 'sharing' | 'settings';
type SlideDirection = 'forward' | 'backward' | null;

const TAB_ORDER: TabKey[] = ['today', 'schedule', 'sharing', 'settings'];
const VALID_SUBPAGES: ReadonlySet<string> = new Set([
  'account',
  'notifications',
  'stats',
  'track',
  'bible_links',
  'church_links',
  'data',
  'install_app',
]);
const SLIDE_DURATION_MS = 280;

const PREVIEW_PRESETS = [
  { label: '2027 개막 1/1', date: '2027-01-01' },
  { label: '토요일 보충', date: '2027-01-09' },
  { label: '주일 쉼', date: '2027-01-10' },
  { label: '2028 윤년 말일', date: '2028-12-29' },
  { label: '2030 개막', date: '2030-01-01' },
] as const;

function buildLocationHash(tab: TabKey, mySubPage: MySubPageKey): string {
  if (tab === 'settings' && mySubPage) {
    return `#settings/${mySubPage}`;
  }
  return `#${tab}`;
}

function parseLocationHash(hash: string): { tab: TabKey; mySubPage: MySubPageKey } {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { tab: 'today', mySubPage: null };
  }
  const [rawTab, rawSub] = cleaned.split('/');
  if (!TAB_ORDER.includes(rawTab as TabKey)) {
    return { tab: 'today', mySubPage: null };
  }
  const tab = rawTab as TabKey;
  if (tab === 'settings' && rawSub && VALID_SUBPAGES.has(rawSub)) {
    return { tab, mySubPage: rawSub as MySubPageKey };
  }
  return { tab, mySubPage: null };
}

export function AppShell() {
  const {
    hydrated,
    preferences,
    selectedDate,
    setSelectedDate,
    isPreviewMode,
    daysUntilStart,
    toastMessage,
  } = useReadingApp();

  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [exitingTab, setExitingTab] = useState<TabKey | null>(null);
  const [slideDirection, setSlideDirection] = useState<SlideDirection>(null);
  const [transitionTick, setTransitionTick] = useState(0);
  const [mySubPage, setMySubPage] = useState<MySubPageKey>(null);

  const exitTimerRef = useRef<number | null>(null);
  const navRef = useRef<{ tab: TabKey; mySubPage: MySubPageKey }>({
    tab: 'today',
    mySubPage: null,
  });
  const historyStackRef = useRef<Array<{ tab: TabKey; mySubPage: MySubPageKey }>>([
    { tab: 'today', mySubPage: null },
  ]);

  const trackMeta = getTrackMeta(preferences.trackId);

  const applyNavigation = useCallback(
    (
      nextTab: TabKey,
      nextMySubPage: MySubPageKey,
      options: { updateHash: boolean }
    ) => {
      const current = navRef.current;
      const resolvedSubPage = nextTab === 'settings' ? nextMySubPage : null;
      if (nextTab === current.tab && resolvedSubPage === current.mySubPage) return;

      const isTabSwitch = nextTab !== current.tab;
      if (isTabSwitch) {
        const prevIndex = TAB_ORDER.indexOf(current.tab);
        const nextIndex = TAB_ORDER.indexOf(nextTab);
        const direction: SlideDirection = nextIndex > prevIndex ? 'forward' : 'backward';

        if (exitTimerRef.current !== null) {
          window.clearTimeout(exitTimerRef.current);
        }

        setExitingTab(current.tab);
        setSlideDirection(direction);
        setTransitionTick((t) => t + 1);
        setActiveTab(nextTab);

        exitTimerRef.current = window.setTimeout(() => {
          setExitingTab(null);
          exitTimerRef.current = null;
        }, SLIDE_DURATION_MS);
      }

      setMySubPage(resolvedSubPage);
      navRef.current = { tab: nextTab, mySubPage: resolvedSubPage };

      if (options.updateHash && typeof window !== 'undefined') {
        const targetHash = buildLocationHash(nextTab, resolvedSubPage);
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
        historyStackRef.current.push({ tab: nextTab, mySubPage: resolvedSubPage });
      }

      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    []
  );

  // URL 해시 기반 히스토리 동기화 (Next.js App Router의 history.state 덮어쓰기와 무관하게 안정 동작)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initial = parseLocationHash(window.location.hash);
    if (initial.tab !== 'today' || initial.mySubPage !== null) {
      navRef.current = initial;
      historyStackRef.current = [initial];
      setActiveTab(initial.tab);
      setMySubPage(initial.mySubPage);
    }

    function syncFromHash() {
      const parsed = parseLocationHash(window.location.hash);
      const stack = historyStackRef.current;
      if (stack.length >= 2) {
        const prev = stack[stack.length - 2];
        if (prev.tab === parsed.tab && prev.mySubPage === parsed.mySubPage) {
          stack.pop();
        }
      }
      applyNavigation(parsed.tab, parsed.mySubPage, { updateHash: false });
    }

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [applyNavigation]);

  const handleTabChange = useCallback(
    (nextTab: TabKey, targetMySubPage: MySubPageKey = null) => {
      applyNavigation(nextTab, targetMySubPage, { updateHash: true });
    },
    [applyNavigation]
  );

  function handleJumpToDate(dateStr: string) {
    setSelectedDate(dateStr);
    handleTabChange('today', null);
  }

  function handleSelectMySubPage(subPage: MySubPageKey) {
    // 마이 상세 페이지에서 "< 마이" 버튼을 누를 때 직전 히스토리가 마이 루트면 history.back()으로 스택 정리
    if (subPage === null && historyStackRef.current.length >= 2) {
      const prevEntry = historyStackRef.current[historyStackRef.current.length - 2];
      if (prevEntry.tab === 'settings' && prevEntry.mySubPage === null) {
        window.history.back();
        return;
      }
    }
    applyNavigation('settings', subPage, { updateHash: true });
  }

  function renderTabContent(tab: TabKey) {
    switch (tab) {
      case 'today':
        return <TodayView />;
      case 'schedule':
        return <ScheduleView onJumpToTodayTab={handleJumpToDate} />;
      case 'sharing':
        return <SharingView />;
      case 'settings':
        return (
          <SettingsView
            activeSubPage={mySubPage}
            onSelectSubPage={handleSelectMySubPage}
          />
        );
    }
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        {activeTab === 'today' ? (
          <div className={styles.headerRow}>
            <div className={styles.brandGroup}>
              <div className={styles.brandLogo}>시광교회 성경읽기</div>
            </div>

            <span className={`${styles.yearTag} tabular-nums`}>{selectedDate.slice(0, 4)}</span>
          </div>
        ) : (
          <div className={styles.pageHeaderRow}>
            <div className={styles.pageTitleGroup}>
              <h1 className={styles.pageTitle}>
                {activeTab === 'schedule'
                  ? '성경읽기표'
                  : activeTab === 'sharing'
                    ? '나눔'
                    : '마이 페이지'}
              </h1>
              <span className={styles.pageSubtitle}>
                {activeTab === 'schedule'
                  ? '2027~2030 주 5일 전체 일정'
                  : activeTab === 'sharing'
                    ? '함께 읽은 말씀 묵상나눔'
                    : '내 기록 · 코스 · 설정'}
              </span>
            </div>

            {activeTab !== 'settings' && (
              <button
                type="button"
                className={styles.trackPill}
                onClick={() => handleTabChange('settings', 'track')}
              >
                <span>{trackMeta.name.split(' ')[0]}</span>
                <ChevronDown size={13} strokeWidth={2.2} />
              </button>
            )}
          </div>
        )}

        {process.env.NODE_ENV === 'development' && isPreviewMode && activeTab === 'today' && (
          <div className={styles.previewBar}>
            <div className={styles.previewLabel}>
              <span>2027 미리보기 · 평일/토요일/주일 체험</span>
              {daysUntilStart > 0 && (
                <span className={`${styles.previewBadge} tabular-nums`}>
                  D-{daysUntilStart}
                </span>
              )}
            </div>
            <div className={styles.previewPills}>
              {PREVIEW_PRESETS.map((preset) => (
                <button
                  key={preset.date}
                  type="button"
                  className={`${styles.previewPill} ${
                    selectedDate === preset.date ? styles.previewPillActive : ''
                  }`}
                  onClick={() => handleJumpToDate(preset.date)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className={styles.main}>
        {!hydrated ? (
          <div className={styles.loadingWrap}>읽기표를 불러오는 중입니다...</div>
        ) : (
          <div className={styles.tabStage}>
            {exitingTab && slideDirection && (
              <div
                key={`exit-${exitingTab}-${transitionTick}`}
                className={`${styles.tabPaneExiting} ${
                  slideDirection === 'forward' ? styles.slideOutLeft : styles.slideOutRight
                }`}
                aria-hidden="true"
              >
                {renderTabContent(exitingTab)}
              </div>
            )}
            <div
              key={`active-${activeTab}-${transitionTick}`}
              className={`${styles.tabPane} ${
                slideDirection === 'forward'
                  ? styles.slideInRight
                  : slideDirection === 'backward'
                    ? styles.slideInLeft
                    : ''
              }`}
            >
              {renderTabContent(activeTab)}
            </div>
          </div>
        )}
      </main>

      {toastMessage && (
        <div className={styles.toast} role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}

      <nav className={styles.nav} aria-label="하단 메뉴">
        <button
          type="button"
          className={`${styles.navButton} ${activeTab === 'today' ? styles.navButtonActive : ''}`}
          onClick={() => handleTabChange('today')}
        >
          <BookOpenCheck size={22} strokeWidth={activeTab === 'today' ? 2.4 : 1.9} />
          <span>오늘</span>
        </button>
        <button
          type="button"
          className={`${styles.navButton} ${
            activeTab === 'schedule' ? styles.navButtonActive : ''
          }`}
          onClick={() => handleTabChange('schedule')}
        >
          <CalendarDays size={22} strokeWidth={activeTab === 'schedule' ? 2.4 : 1.9} />
          <span>읽기표</span>
        </button>
        <button
          type="button"
          className={`${styles.navButton} ${
            activeTab === 'sharing' ? styles.navButtonActive : ''
          }`}
          onClick={() => handleTabChange('sharing')}
        >
          <Heart size={22} strokeWidth={activeTab === 'sharing' ? 2.4 : 1.9} />
          <span>나눔</span>
        </button>
        <button
          type="button"
          className={`${styles.navButton} ${
            activeTab === 'settings' ? styles.navButtonActive : ''
          }`}
          onClick={() => handleTabChange('settings', null)}
        >
          <UserRound size={22} strokeWidth={activeTab === 'settings' ? 2.4 : 1.9} />
          <span>마이</span>
        </button>
      </nav>

      <OnboardingModal />
    </div>
  );
}
