import type { ExternalLinksConfig } from '@/types/reading';

/**
 * 외부 성경 본문 및 교회 리소스 링크 설정 (1차 버전 로컬 Config)
 *
 * [Supabase 연동 가이드]
 * 추후 로그인 기능 도입 시, 서버(Supabase `external_link_configs` 테이블 또는 Edge Function)에서
 * 동일한 `ExternalLinksConfig` JSON 스키마를 내려받아 이 기본 config를 덮어쓰는 구조입니다.
 *
 * urlTemplate 치환 변수:
 * - {bookCode}   : provider별 책 코드 (bskoreaCode / usfmCode 등)
 * - {bookKorean} : 한글 전체 책 이름 (예: 마태복음)
 * - {bookAbbrev} : 개역개정 약어 (예: 마)
 * - {chapter}    : 시작 장 번호 (예: 26)
 * - {verse}      : 시작 절 번호 (없으면 1)
 * - {rawQuery}   : URL 인코딩된 전체 구절 (예: 마태복음 26:1-35)
 */
export const DEFAULT_EXTERNAL_LINKS_CONFIG: ExternalLinksConfig = {
  version: '2027.1.0',
  source: 'local_config',
  bibleProviders: [
    {
      id: 'bskorea_gae',
      name: '대한성서공회 성경플랫폼 (개역개정)',
      shortName: '대한성서공회',
      description: '대한성서공회 성경플랫폼(개역개정 NKRV)으로 해당 장을 바로 엽니다.',
      translationLabel: '개역개정',
      urlTemplate: 'https://bible.bskorea.or.kr/bible/NKRV/{bookCode}.{chapter}',
      bookCodeMapKey: 'usfm',
      isDefault: true,
      enabled: true,
    },
    {
      id: 'youversion_krv',
      name: 'YouVersion 성경',
      shortName: 'YouVersion',
      description: '모바일 YouVersion 앱 또는 웹으로 본문을 엽니다.',
      translationLabel: 'YouVersion',
      urlTemplate: 'https://www.bible.com/ko/bible/88/{bookCode}.{chapter}.KRV',
      bookCodeMapKey: 'youversion',
      enabled: true,
    },
    {
      id: 'naver_bible_search',
      name: '네이버 성경 검색',
      shortName: '네이버 검색',
      description: '절 단위 분할 구절까지 검색 결과로 빠르게 확인합니다.',
      translationLabel: '웹 검색',
      urlTemplate: 'https://search.naver.com/search.naver?query=%EA%B0%9C%EC%97%AD%EA%B0%9C%EC%A0%95+{rawQuery}',
      bookCodeMapKey: 'naver_query',
      enabled: true,
    },
  ],
  churchLinks: [
    {
      id: 'sigwang_daily_meditation',
      category: 'daily_meditation',
      label: '시광교회 매일묵상 바로가기',
      description: '상반기 제3칼럼 · 하반기 제4칼럼 묵상 콘텐츠 (추후 서버 링크 연동)',
      url: 'https://www.youtube.com/@seetheglory/videos',
      badge: '매일묵상',
      enabled: true,
    },
    {
      id: 'sigwang_official_guide',
      category: 'guide',
      label: '2027 시광성경읽기표 공식 안내',
      description: '읽기표 취지 및 공식 PDF 다운로드 (Notion)',
      url: 'https://general-blanket-3c4.notion.site/2027-43003006386b80b8ad14ea2d3cc54b6d',
      badge: '안내',
      enabled: true,
    },
    {
      id: 'sigwang_kakao_inquiry',
      category: 'inquiry',
      label: '문의하기',
      description: '카카오톡 채널 채팅으로 문의하기',
      url: 'http://pf.kakao.com/_ARxjxhX/chat',
      badge: '문의',
      enabled: true,
    },
  ],
  dailyMeditation: {
    fallbackUrl: 'https://www.youtube.com/@seetheglory/videos',
    /**
     * 일자별 매일묵상 동영상 URL 매핑 (YYYY-MM-DD -> URL)
     * 추후 Supabase에서 받아온 데이터로 채워지며, 해당 일자의 URL이 없으면 fallbackUrl로 연결됩니다.
     * 예: '2027-01-01': 'https://www.youtube.com/watch?v=...'
     */
    urlsByDate: {},
  },
};

/**
 * 특정 날짜(YYYY-MM-DD)의 매일묵상 URL을 반환합니다.
 * 서버(또는 config)에 해당 날짜 URL이 있으면 그 URL을, 없으면 기본 채널 URL(fallbackUrl)을 반환합니다.
 */
export function resolveDailyMeditationUrl(
  config: ExternalLinksConfig,
  dateStr: string
): { url: string; hasDailyVideo: boolean } {
  const dailyUrl = config.dailyMeditation.urlsByDate[dateStr]?.trim();
  if (dailyUrl) {
    return { url: dailyUrl, hasDailyVideo: true };
  }
  return {
    url: config.dailyMeditation.fallbackUrl,
    hasDailyVideo: false,
  };
}
