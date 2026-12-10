'use client';

import React, { useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Compass,
  Copy,
  Database,
  Download,
  ExternalLink,
  LogOut,
  MessageCircle,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
  UserCog,
} from 'lucide-react';
import { usePwaInstall } from '@/context/PwaInstallContext';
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
  | 'data'
  | 'install_app';

const SUBPAGE_TITLES: Record<Exclude<MySubPageKey, null>, string> = {
  account: '계정 관리',
  notifications: '알림 설정',
  stats: '내 기록',
  track: '읽기 코스 선택',
  bible_links: '외부 성경 링크 설정',
  church_links: '교회 링크',
  data: '데이터 관리',
  install_app: '홈 화면에 추가',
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

  const pwaInstall = usePwaInstall();
  const [guidePlatformTab, setGuidePlatformTab] = useState<'ios' | 'android'>('ios');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentTrack = getTrackMeta(preferences.trackId);
  const inquiryLink = linksConfig.churchLinks.find(
    (l) => l.enabled && l.category === 'inquiry'
  );

  async function handleNativeInstallClick() {
    const outcome = await pwaInstall.promptInstall();
    if (outcome === 'accepted') {
      showToast('홈 화면에 앱을 추가하고 있습니다.');
    } else if (outcome === 'dismissed') {
      showToast('설치가 취소되었습니다. 언제든 다시 추가할 수 있어요.');
    } else {
      showToast('브라우저 메뉴에서 "홈 화면에 추가"를 이용해 주세요.');
    }
  }

  async function handleCopyAppUrl() {
    try {
      const originUrl = typeof window !== 'undefined' ? window.location.origin : '';
      await navigator.clipboard.writeText(originUrl);
      showToast('앱 주소를 복사했습니다. 브라우저에 붙여넣어 열어주세요.');
    } catch {
      showToast('주소 복사에 실패했습니다.');
    }
  }

  function handleOpenExternalBrowser() {
    const opened = pwaInstall.openExternalBrowser();
    if (!opened) {
      showToast('우측 메뉴에서 외부 브라우저로 열어주세요.');
    }
  }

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

        {/* 6. 교회 링크 */}
        {activeSubPage === 'church_links' && (
          <section className={styles.sectionCard}>
            <div className={styles.menuList}>
              {linksConfig.churchLinks
                .filter((l) => l.enabled && l.category !== 'inquiry')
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

        {/* 8. 홈 화면에 추가 (플랫폼별 자동 분기) */}
        {activeSubPage === 'install_app' && (
          <>
            <section className={styles.installHeroCard}>
              <span className={styles.installPlatformBadge}>{pwaInstall.platformLabel}</span>

              {pwaInstall.platformKind === 'installed' && (
                <>
                  <h3 className={styles.installTitle}>이미 홈 화면에 추가되어 있습니다</h3>
                  <p className={styles.installDesc}>
                    지금 앱(홈 화면 바로가기) 모드로 실행 중입니다. 매일 홈 화면 아이콘을 눌러
                    빠르게 말씀을 읽어보세요.
                  </p>
                </>
              )}

              {pwaInstall.platformKind === 'prompt_ready' && (
                <>
                  <h3 className={styles.installTitle}>원터치로 홈 화면에 추가할 수 있어요</h3>
                  <p className={styles.installDesc}>
                    아래 버튼을 누르면 앱 아이콘이 홈 화면에 바로 생성되어 일반 앱처럼 빠르게
                    열어볼 수 있습니다.
                  </p>
                  <button
                    type="button"
                    className={styles.installCtaBtn}
                    onClick={handleNativeInstallClick}
                  >
                    <Smartphone size={18} />
                    <span>지금 홈 화면에 추가하기</span>
                  </button>
                </>
              )}

              {pwaInstall.platformKind === 'in_app_ios' && (
                <>
                  <h3 className={styles.installTitle}>Safari에서 열면 홈 화면에 추가할 수 있어요</h3>
                  <p className={styles.installDesc}>
                    카카오톡·인스타그램 등의 인앱 브라우저에서는 홈 화면 추가가 제한됩니다. Safari로
                    열어 홈 화면에 추가해 주세요.
                  </p>
                  {pwaInstall.isKakaoInApp && (
                    <button
                      type="button"
                      className={styles.installCtaBtn}
                      onClick={handleOpenExternalBrowser}
                    >
                      <ExternalLink size={17} />
                      <span>Safari로 바로 열기</span>
                    </button>
                  )}
                  <ol className={styles.stepList}>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>1</span>
                      <span>
                        {pwaInstall.isKakaoInApp ? (
                          <>
                            위 <strong>“Safari로 바로 열기”</strong> 버튼을 누르거나 우측 하단{' '}
                            <strong>공유/메뉴</strong>에서 <strong>“Safari로 열기”</strong>를
                            눌러주세요.
                          </>
                        ) : (
                          <>
                            화면 하단(또는 우측 상단) 메뉴(<strong>⋯</strong> / 공유)에서{' '}
                            <strong>“Safari로 열기”</strong>를 눌러주세요.
                          </>
                        )}
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>2</span>
                      <span>
                        Safari 하단 가운데 <strong>공유 버튼(□↑)</strong>을 눌러주세요.
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>3</span>
                      <span>
                        메뉴를 올려 <strong>“홈 화면에 추가”</strong> → 우측 상단{' '}
                        <strong>“추가”</strong>를 누르면 완료!
                      </span>
                    </li>
                  </ol>
                  <button type="button" className={styles.copyUrlBtn} onClick={handleCopyAppUrl}>
                    <Copy size={15} />
                    <span>현재 주소 복사하기</span>
                  </button>
                </>
              )}

              {pwaInstall.platformKind === 'in_app_android' && (
                <>
                  <h3 className={styles.installTitle}>
                    Chrome에서 열면 원터치로 추가할 수 있어요
                  </h3>
                  <p className={styles.installDesc}>
                    카카오톡 등 인앱 브라우저에서는 앱 설치 버튼이 막혀 있습니다. 아래 버튼으로
                    외부 브라우저를 열면 바로 설치할 수 있어요.
                  </p>
                  <button
                    type="button"
                    className={styles.installCtaBtn}
                    onClick={handleOpenExternalBrowser}
                  >
                    <ExternalLink size={17} />
                    <span>외부 브라우저(Chrome)로 바로 열기</span>
                  </button>
                  <ol className={styles.stepList}>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>1</span>
                      <span>
                        위 버튼을 누르거나 우측 상단 <strong>메뉴(⋮)</strong> →{' '}
                        <strong>“다른 브라우저로 열기”</strong>를 눌러주세요.
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>2</span>
                      <span>
                        열린 브라우저에서 <strong>“지금 홈 화면에 추가하기”</strong> 버튼으로
                        원터치 설치하세요.
                      </span>
                    </li>
                  </ol>
                  <button type="button" className={styles.copyUrlBtn} onClick={handleCopyAppUrl}>
                    <Copy size={15} />
                    <span>현재 주소 복사하기</span>
                  </button>
                </>
              )}

              {pwaInstall.platformKind === 'ios_safari' && (
                <>
                  <h3 className={styles.installTitle}>iPhone Safari 홈 화면 추가 방법</h3>
                  <p className={styles.installDesc}>
                    아이폰은 Safari의 공유 메뉴를 통해 홈 화면에 앱 아이콘을 추가할 수 있습니다.
                  </p>
                  <ol className={styles.stepList}>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>1</span>
                      <span>
                        Safari 화면 하단 가운데 <strong>공유 버튼(□↑)</strong>을 눌러주세요.
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>2</span>
                      <span>
                        목록을 아래로 내려 <strong>“홈 화면에 추가”</strong>를 선택해 주세요.
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>3</span>
                      <span>
                        우측 상단 <strong>“추가”</strong>를 누르면 홈 화면에 아이콘이 생깁니다.
                      </span>
                    </li>
                  </ol>
                </>
              )}

              {pwaInstall.platformKind === 'ios_other' && (
                <>
                  <h3 className={styles.installTitle}>iPhone 브라우저 홈 화면 추가 방법</h3>
                  <p className={styles.installDesc}>
                    iPhone Chrome에서는 주소창 공유 버튼으로 추가할 수 있고, 메뉴가 보이지 않으면
                    Safari로 열어 추가해 주세요.
                  </p>
                  <ol className={styles.stepList}>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>1</span>
                      <span>
                        주소창 우측의 <strong>공유 버튼(□↑)</strong>을 눌러주세요.
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>2</span>
                      <span>
                        <strong>“홈 화면에 추가”</strong> → <strong>“추가”</strong>를 눌러주세요.
                      </span>
                    </li>
                  </ol>
                  <button type="button" className={styles.copyUrlBtn} onClick={handleCopyAppUrl}>
                    <Copy size={15} />
                    <span>Safari에서 열 수 있게 주소 복사하기</span>
                  </button>
                </>
              )}

              {pwaInstall.platformKind === 'android_manual' && (
                <>
                  <h3 className={styles.installTitle}>Android 홈 화면 추가 방법</h3>
                  <p className={styles.installDesc}>
                    Chrome 또는 삼성 인터넷 브라우저 메뉴에서 앱처럼 홈 화면에 추가할 수 있습니다.
                  </p>
                  <ol className={styles.stepList}>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>1</span>
                      <span>
                        브라우저 우측 상단(또는 하단)의 <strong>메뉴(⋮ / ≡)</strong> 버튼을
                        눌러주세요.
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>2</span>
                      <span>
                        <strong>“앱 설치”</strong> 또는 <strong>“홈 화면에 추가”</strong>를 선택해
                        주세요.
                      </span>
                    </li>
                    <li className={styles.stepItem}>
                      <span className={styles.stepNum}>3</span>
                      <span>
                        확인 창에서 <strong>“설치 / 추가”</strong>를 누르면 완료됩니다.
                      </span>
                    </li>
                  </ol>
                </>
              )}

              {pwaInstall.platformKind === 'desktop_manual' && (
                <>
                  <h3 className={styles.installTitle}>스마트폰 홈 화면에 추가해 보세요</h3>
                  <p className={styles.installDesc}>
                    PC에서는 주소창 우측 설치 아이콘(Chrome/Edge)으로 앱을 설치하거나, 스마트폰으로
                    아래 주소를 열어 홈 화면에 추가할 수 있습니다.
                  </p>
                  <button type="button" className={styles.copyUrlBtn} onClick={handleCopyAppUrl}>
                    <Copy size={15} />
                    <span>앱 주소 복사하기</span>
                  </button>
                </>
              )}
            </section>

            {/* 다른 기기 설치 가이드 참고 섹션 */}
            <section className={styles.sectionCard}>
              <h3 className={styles.sectionTitle}>기기별 설치 방법 한눈에 보기</h3>
              <div className={styles.guideTabs}>
                <button
                  type="button"
                  className={`${styles.guideTabBtn} ${
                    guidePlatformTab === 'ios' ? styles.guideTabBtnActive : ''
                  }`}
                  onClick={() => setGuidePlatformTab('ios')}
                >
                  iPhone (Safari)
                </button>
                <button
                  type="button"
                  className={`${styles.guideTabBtn} ${
                    guidePlatformTab === 'android' ? styles.guideTabBtnActive : ''
                  }`}
                  onClick={() => setGuidePlatformTab('android')}
                >
                  Android (Chrome)
                </button>
              </div>

              {guidePlatformTab === 'ios' ? (
                <ol className={styles.stepList}>
                  <li className={styles.stepItem}>
                    <span className={styles.stepNum}>1</span>
                    <span>Safari에서 접속 후 하단 공유(□↑) 버튼 터치</span>
                  </li>
                  <li className={styles.stepItem}>
                    <span className={styles.stepNum}>2</span>
                    <span>“홈 화면에 추가” 선택 후 우측 상단 “추가” 터치</span>
                  </li>
                </ol>
              ) : (
                <ol className={styles.stepList}>
                  <li className={styles.stepItem}>
                    <span className={styles.stepNum}>1</span>
                    <span>Chrome에서 접속 후 우측 상단 메뉴(⋮) 터치</span>
                  </li>
                  <li className={styles.stepItem}>
                    <span className={styles.stepNum}>2</span>
                    <span>“앱 설치” 또는 “홈 화면에 추가” 선택 후 설치</span>
                  </li>
                </ol>
              )}
            </section>
          </>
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

      {/* 이용 안내 · 계정 */}
      <section className={styles.sectionCard}>
        <h2 className={styles.sectionTitle}>이용 안내</h2>
        <div className={styles.menuList}>
          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('install_app')}
          >
            <div className={styles.menuRowLeft}>
              <Smartphone size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>홈 화면에 추가</span>
            </div>
            <div className={styles.menuRowRight}>
              {pwaInstall.isStandalone ? (
                <span className={styles.doneTag}>설치됨</span>
              ) : pwaInstall.canPromptNative ? (
                <span className={styles.readyTag}>바로 설치</span>
              ) : (
                <span className={styles.soonTag}>안내</span>
              )}
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </button>

          <button
            type="button"
            className={styles.menuRow}
            onClick={() => onSelectSubPage('church_links')}
          >
            <div className={styles.menuRowLeft}>
              <BookOpen size={19} className={styles.menuIcon} />
              <span className={styles.menuLabel}>교회 링크</span>
            </div>
            <ChevronRight size={18} color="var(--text-muted)" />
          </button>

          {inquiryLink && (
            <a
              href={inquiryLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.menuRow}
            >
              <div className={styles.menuRowLeft}>
                <MessageCircle size={19} className={styles.menuIcon} />
                <span className={styles.menuLabel}>{inquiryLink.label}</span>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </a>
          )}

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
