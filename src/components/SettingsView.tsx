'use client';

import React, { useRef } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Compass,
  Database,
  Download,
  ExternalLink,
  LogOut,
  RotateCcw,
  Sparkles,
  Upload,
  UserCog,
} from 'lucide-react';
import { useReadingApp } from '@/context/ReadingAppContext';
import { buildExternalBibleUrl, parseReadingEntry } from '@/lib/bible/parser';
import { ALL_COLUMN_KEYS, COLUMNS_META, TRACKS_META, getTrackMeta } from '@/lib/bible/plan';
import type { AppBackupPayload } from '@/lib/storage';
import type { ColumnKey, ReadingTrackId } from '@/types/reading';
import { StatsView } from './StatsView';
import styles from './SettingsView.module.css';

export type MySubPageKey =
  | null
  | 'account'
  | 'notifications'
  | 'stats'
  | 'track'
  | 'bible_links'
  | 'church_links'
  | 'data';

const SUBPAGE_TITLES: Record<Exclude<MySubPageKey, null>, string> = {
  account: '계정 관리',
  notifications: '알림 설정',
  stats: '내 기록',
  track: '읽기 코스 선택',
  bible_links: '외부 성경 링크 설정',
  church_links: '시온 이용 · 교회 링크',
  data: '데이터 관리',
};

interface SettingsViewProps {
  activeSubPage: MySubPageKey;
  onSelectSubPage: (subPage: MySubPageKey) => void;
}

export function SettingsView({ activeSubPage, onSelectSubPage }: SettingsViewProps) {
  const {
    preferences,
    linksConfig,
    activeBibleProvider,
    storageMode,
    updatePreferences,
    exportBackup,
    importBackup,
    resetAll,
    showToast,
  } = useReadingApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentTrack = getTrackMeta(preferences.trackId);

  async function handleTrackSelect(trackId: ReadingTrackId) {
    await updatePreferences({ trackId, onboardingDone: true });
    showToast('읽기 코스를 변경했습니다.');
  }

  async function handleToggleCustomColumn(colKey: ColumnKey) {
    const exists = preferences.customColumns.includes(colKey);
    let next: ColumnKey[];
    if (exists) {
      if (preferences.customColumns.length <= 1) {
        showToast('최소 1개 칼럼은 선택되어 있어야 합니다.');
        return;
      }
      next = preferences.customColumns.filter((c) => c !== colKey);
    } else {
      next = ALL_COLUMN_KEYS.filter((c) => c === colKey || preferences.customColumns.includes(c));
    }
    await updatePreferences({ trackId: 'custom', customColumns: next });
  }

  async function handleProviderSelect(providerId: string) {
    await updatePreferences({ preferredBibleProviderId: providerId });
    showToast('외부 성경 링크 연결을 변경했습니다.');
  }

  async function handleExport() {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sigwang-bible-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('백업 JSON 파일을 다운로드했습니다.');
  }

  async function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppBackupPayload;
      if (!parsed || typeof parsed.progress !== 'object') {
        throw new Error('invalid');
      }
      await importBackup(parsed);
    } catch {
      showToast('올바른 백업 JSON 파일이 아닙니다.');
    } finally {
      event.target.value = '';
    }
  }

  async function handleReset() {
    const ok = window.confirm(
      '브라우저에 저장된 모든 성경읽기 체크 기록을 초기화할까요? (복구할 수 없습니다)'
    );
    if (!ok) return;
    await resetAll();
  }

  function handleLogout() {
    if (storageMode === 'local') {
      showToast('현재 비로그인(로컬 저장) 모드입니다. Supabase 연동 후 활성화됩니다.');
      return;
    }
    showToast('로그아웃되었습니다.');
  }

  // 상세 페이지 뷰
  if (activeSubPage !== null) {
    const sampleSegment = parseReadingEntry('마 26:1-35')[0];
    const sampleUrl = buildExternalBibleUrl(sampleSegment, activeBibleProvider);

    return (
      <div key={activeSubPage} className={`${styles.container} ${styles.subPageEnter}`}>
        <div className={styles.subHeaderBar}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => onSelectSubPage(null)}
          >
            <ChevronLeft size={16} />
            <span>마이</span>
          </button>
          <h2 className={styles.subPageTitle}>{SUBPAGE_TITLES[activeSubPage]}</h2>
        </div>

        {/* 1. 계정 관리 (추후 추가) */}
        {activeSubPage === 'account' && (
          <section className={styles.comingSoonCard}>
            <div className={styles.comingSoonIcon}>
              <UserCog size={22} />
            </div>
            <h3 className={styles.comingSoonTitle}>계정 관리 (추후 추가)</h3>
            <p className={styles.comingSoonDesc}>
              2차 버전에서 Supabase 로그인 기능이 연동되면 이곳에서 계정 및 공동체 소속 정보를
              관리할 수 있습니다.
            </p>
            <ul className={styles.plannedList}>
              <li>소셜/이메일 로그인 및 기기 간 읽기 기록 자동 동기화</li>
              <li>프로필 이름 · 소속 캠퍼스/부서 설정</li>
              <li>로그인 시 서버 외부 성경/매일묵상 링크 자동 업데이트</li>
            </ul>
          </section>
        )}

        {/* 2. 알림 설정 (추후 추가 - 원하는 때에 로컬 알림 설정) */}
        {activeSubPage === 'notifications' && (
          <section className={styles.comingSoonCard}>
            <div className={styles.comingSoonIcon}>
              <Bell size={22} />
            </div>
            <h3 className={styles.comingSoonTitle}>알림 설정 (추후 추가)</h3>
            <p className={styles.comingSoonDesc}>
              원하는 시간대에 맞춰 성경읽기를 잊지 않도록 로컬(PWA) 알림을 설정할 수 있는 기능이
              추가될 예정입니다.
            </p>
            <ul className={styles.plannedList}>
              <li>평일(월~금) 원하는 시간대 말씀 읽기 리마인드</li>
              <li>토요일 밀린 분량 보충 알림 (미완료 분량이 있을 때)</li>
              <li>주일 알림 자동 무음 (예배와 쉼)</li>
            </ul>
          </section>
        )}

        {/* 3. 내 기록 (기존 기록 탭 이동) */}
        {activeSubPage === 'stats' && <StatsView />}

        {/* 4. 읽기 코스 선택 */}
        {activeSubPage === 'track' && (
          <section className={styles.sectionCard}>
            <p className={styles.sectionDesc}>
              시광성경읽기표는 상황에 맞게 1~4칼럼 중 선택해 함께 읽을 수 있습니다.
            </p>

            <div className={styles.optionList}>
              {TRACKS_META.map((track) => {
                const isSelected = preferences.trackId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    className={`${styles.optionBtn} ${isSelected ? styles.optionBtnActive : ''}`}
                    onClick={() => handleTrackSelect(track.id)}
                  >
                    <div className={styles.optionHead}>
                      <span className={styles.optionName}>{track.name}</span>
                      <span className={styles.optionBadge}>{track.badge}</span>
                    </div>
                    <div className={styles.optionDesc}>{track.description}</div>
                  </button>
                );
              })}
            </div>

            {preferences.trackId === 'custom' && (
              <div className={styles.customColsWrap}>
                <div className={styles.customColsLabel}>직접 선택할 칼럼</div>
                <div className={styles.customColsGrid}>
                  {ALL_COLUMN_KEYS.map((colKey) => {
                    const meta = COLUMNS_META[colKey];
                    const isSelected = preferences.customColumns.includes(colKey);
                    return (
                      <button
                        key={colKey}
                        type="button"
                        className={`${styles.colToggleBtn} ${
                          isSelected ? styles.colToggleBtnActive : ''
                        }`}
                        onClick={() => handleToggleCustomColumn(colKey)}
                      >
                        <Check size={14} style={{ opacity: isSelected ? 1 : 0.25 }} />
                        <span>
                          {meta.shortTitle} · {meta.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 5. 외부 성경 링크 설정 */}
        {activeSubPage === 'bible_links' && (
          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>연결할 외부 성경 선택</span>
              <span className={styles.sourcePill}>
                {linksConfig.source === 'local_config' ? '로컬 Config' : '서버 동기화'} · v
                {linksConfig.version}
              </span>
            </div>
            <p className={styles.sectionDesc}>
              성경 본문은 앱에 저장하지 않고 외부 성경 페이지로 연결합니다. 링크 리스트는{' '}
              <code>src/config/externalLinks.ts</code>에 분리되어 있으며 추후 로그인 시 서버에서
              내려받습니다.
            </p>

            <div className={styles.optionList}>
              {linksConfig.bibleProviders
                .filter((p) => p.enabled)
                .map((provider) => {
                  const isSelected = provider.id === activeBibleProvider.id;
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      className={`${styles.optionBtn} ${isSelected ? styles.optionBtnActive : ''}`}
                      onClick={() => handleProviderSelect(provider.id)}
                    >
                      <div className={styles.optionHead}>
                        <span className={styles.optionName}>{provider.name}</span>
                        <span className={styles.optionBadge}>{provider.translationLabel}</span>
                      </div>
                      <div className={styles.optionDesc}>{provider.description}</div>
                    </button>
                  );
                })}
            </div>

            <div className={styles.urlPreviewBox}>
              <div className={styles.urlPreviewLabel}>연결 URL 미리보기 (예: 마 26:1-35)</div>
              <div>{sampleUrl}</div>
            </div>
          </section>
        )}

        {/* 6. 시온 이용 · 교회 링크 */}
        {activeSubPage === 'church_links' && (
          <section className={styles.sectionCard}>
            <div className={styles.menuList}>
              {linksConfig.churchLinks
                .filter((l) => l.enabled)
                .map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.menuRow}
                  >
                    <div className={styles.menuRowLeft}>
                      {link.category === 'daily_meditation' ? (
                        <Sparkles size={19} className={styles.menuIcon} />
                      ) : (
                        <BookOpen size={19} className={styles.menuIcon} />
                      )}
                      <div>
                        <div className={styles.menuLabel}>{link.label}</div>
                        <div className={styles.menuDesc}>{link.description}</div>
                      </div>
                    </div>
                    <ChevronRight size={18} color="var(--text-muted)" />
                  </a>
                ))}
            </div>
          </section>
        )}

        {/* 7. 데이터 관리 */}
        {activeSubPage === 'data' && (
          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>저장소 및 백업</span>
              <span className={styles.sourcePill}>
                {storageMode === 'local' ? 'localStorage' : 'Supabase'}
              </span>
            </div>

            <div className={styles.supabaseBox}>
              <div className={styles.supabaseHead}>
                <Cloud size={16} />
                <span>Supabase 계정 연동 준비됨 (2차 버전)</span>
              </div>
              <p className={styles.supabaseDesc}>
                현재 1차 시안은 브라우저 localStorage에 저장됩니다. 추후 Supabase 로그인 연동 시
                로컬 기록 병합 및 서버 외부 링크 리스트가 자동 동기화됩니다.
              </p>
            </div>

            <div className={styles.menuList}>
              <button type="button" className={styles.menuRow} onClick={handleExport}>
                <div className={styles.menuRowLeft}>
                  <Download size={19} className={styles.menuIcon} />
                  <span className={styles.menuLabel}>읽기 기록 JSON 백업 내보내기</span>
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </button>

              <button
                type="button"
                className={styles.menuRow}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className={styles.menuRowLeft}>
                  <Upload size={19} className={styles.menuIcon} />
                  <span className={styles.menuLabel}>JSON 백업 파일 불러오기</span>
                </div>
                <ChevronRight size={18} color="var(--text-muted)" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className={styles.hiddenInput}
                onChange={handleImportFile}
              />

              <button
                type="button"
                className={`${styles.menuRow} ${styles.menuDanger}`}
                onClick={handleReset}
              >
                <div className={styles.menuRowLeft}>
                  <RotateCcw size={19} className={styles.menuIcon} />
                  <span className={styles.menuLabel}>로컬 읽기 기록 전체 초기화</span>
                </div>
                <ChevronRight size={18} color="var(--accent-danger)" />
              </button>
            </div>
          </section>
        )}
      </div>
    );
  }

  // 마이 탭 메인 목록 (ui_example_2.jpg 마이페이지 스타일)
  return (
    <div className={styles.container}>
      <button
        type="button"
        className={styles.profileCard}
        onClick={() => onSelectSubPage('account')}
      >
        <div className={styles.profileLeft}>
          <div className={styles.profileIdentity}>
            <div className={styles.avatarCircle} aria-hidden="true">
              시
            </div>
            <span className={styles.profileName}>시광성경 읽기</span>
          </div>
          <div className={styles.profileTags}>
            <span className={styles.orchidFilledTag}>{currentTrack.name}</span>
            <span className={styles.orchidOutlineTag}>
              {storageMode === 'local' ? '로컬 저장 중' : 'Supabase 동기화'}
            </span>
          </div>
        </div>
        <ChevronRight size={19} color="var(--text-muted)" />
      </button>

      {/* 내 활동 */}
      <section className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>내 활동</h2>
        <div className={styles.menuList}>
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('stats')}
          >
            <div className={styles.menuRowLeft}>
              <BarChart3 size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>내 기록</span>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </button>

          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('track')}
          >
            <div className={styles.menuRowLeft}>
              <Compass size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>읽기 코스 선택</span>
            </div>
            <div className={styles.menuRowRight}>
              <span className={styles.menuValue}>{currentTrack.name.split(' ')[0]}</span>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </button>
        </div>
      </section>

      {/* 설정 */}
      <section className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>설정</h2>
        <div className={styles.menuList}>
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('account')}
          >
            <div className={styles.menuRowLeft}>
              <UserCog size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>계정 관리</span>
            </div>
            <div className={styles.menuRowRight}>
              <span className={styles.soonTag}>추후 추가</span>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </button>

          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('notifications')}
          >
            <div className={styles.menuRowLeft}>
              <Bell size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>알림 설정</span>
            </div>
            <div className={styles.menuRowRight}>
              <span className={styles.soonTag}>추후 추가</span>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </button>

          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('bible_links')}
          >
            <div className={styles.menuRowLeft}>
              <ExternalLink size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>외부 성경 링크 설정</span>
            </div>
            <div className={styles.menuRowRight}>
              <span className={styles.menuValue}>{activeBibleProvider.shortName}</span>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </button>

          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('data')}
          >
            <div className={styles.menuRowLeft}>
              <Database size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>데이터 관리</span>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </button>
        </div>
      </section>

      {/* 시온 이용 · 계정 */}
      <section className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>시온 이용 관련</h2>
        <div className={styles.menuList}>
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('church_links')}
          >
            <div className={styles.menuRowLeft}>
              <BookOpen size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>시온 이용 · 교회 링크</span>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </button>

          <button
            type="button"
            className={`${styles.menuRow} ${styles.menuDanger}`}
            onClick={handleLogout}
          >
            <div className={styles.menuRowLeft}>
              <LogOut size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>로그아웃</span>
            </div>
            <ChevronRight size={18} color="var(--accent-danger)" />
          </button>
        </div>
      </section>
    </div>
  );
}
