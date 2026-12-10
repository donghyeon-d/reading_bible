import { BIBLE_BOOK_BY_ABBREV } from '@/lib/bible/books';
import type { BibleLinkProviderConfig, ParsedPassageSegment } from '@/types/reading';

/**
 * 읽기표 문자열을 개별 성경 구절 세그먼트로 파싱합니다.
 * 지원 형식:
 * - "창 1-2"
 * - "마 26:1-35"
 * - "시 78:40-79:13"
 * - "대상 5-6:30"
 * - "욥 42·시 1-2" (중점 '·'으로 구분된 복수 성경)
 */
export function parseReadingEntry(rawEntry: string): ParsedPassageSegment[] {
  const parts = rawEntry
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);

  return parts.map((segment) => {
    const match = segment.match(/^([가-힣]+)\s+(.+)$/);
    if (!match) {
      return {
        raw: segment,
        bookAbbrev: segment,
        bookFullName: segment,
        startChapter: 1,
        endChapter: 1,
        rangeText: '',
        fullLabel: segment,
      };
    }

    const [, bookAbbrev, rangeText] = match;
    const book = BIBLE_BOOK_BY_ABBREV[bookAbbrev];
    const bookFullName = book?.fullName ?? bookAbbrev;

    // 시작 장/절과 끝 장/절 추출
    let startChapter = 1;
    let endChapter = 1;
    let startVerse: number | undefined;
    let endVerse: number | undefined;

    // 예: 78:40-79:13
    const crossChapterVerse = rangeText.match(/^(\d+):(\d+)-(\d+):(\d+)$/);
    // 예: 26:1-35
    const sameChapterVerse = rangeText.match(/^(\d+):(\d+)-(\d+)$/);
    // 예: 5-6:30
    const chapterToChapterVerse = rangeText.match(/^(\d+)-(\d+):(\d+)$/);
    // 예: 1-3
    const chapterRange = rangeText.match(/^(\d+)-(\d+)$/);
    // 예: 14
    const singleChapter = rangeText.match(/^(\d+)$/);

    if (crossChapterVerse) {
      startChapter = Number(crossChapterVerse[1]);
      startVerse = Number(crossChapterVerse[2]);
      endChapter = Number(crossChapterVerse[3]);
      endVerse = Number(crossChapterVerse[4]);
    } else if (sameChapterVerse) {
      startChapter = Number(sameChapterVerse[1]);
      endChapter = startChapter;
      startVerse = Number(sameChapterVerse[2]);
      endVerse = Number(sameChapterVerse[3]);
    } else if (chapterToChapterVerse) {
      startChapter = Number(chapterToChapterVerse[1]);
      endChapter = Number(chapterToChapterVerse[2]);
      endVerse = Number(chapterToChapterVerse[3]);
    } else if (chapterRange) {
      startChapter = Number(chapterRange[1]);
      endChapter = Number(chapterRange[2]);
    } else if (singleChapter) {
      startChapter = Number(singleChapter[1]);
      endChapter = startChapter;
    }

    return {
      raw: segment,
      bookAbbrev,
      bookFullName,
      startChapter,
      endChapter,
      startVerse,
      endVerse,
      rangeText,
      fullLabel: `${bookFullName} ${rangeText}`,
    };
  });
}

/**
 * Config에 정의된 외부 성경 Provider 템플릿으로 실제 URL을 생성합니다.
 */
export function buildExternalBibleUrl(
  segment: ParsedPassageSegment,
  provider: BibleLinkProviderConfig
): string {
  const book = BIBLE_BOOK_BY_ABBREV[segment.bookAbbrev];

  let bookCode = segment.bookAbbrev;
  if (provider.bookCodeMapKey === 'usfm' || provider.bookCodeMapKey === 'youversion') {
    bookCode = book?.usfmCode ?? 'GEN';
  } else if (provider.bookCodeMapKey === 'bskorea') {
    bookCode = book?.bskoreaCode ?? 'gen';
  } else if (provider.bookCodeMapKey === 'naver_query') {
    bookCode = encodeURIComponent(segment.bookFullName);
  }

  const rawQuery = encodeURIComponent(segment.fullLabel);

  return provider.urlTemplate
    .replaceAll('{bookCode}', bookCode)
    .replaceAll('{bookKorean}', encodeURIComponent(segment.bookFullName))
    .replaceAll('{bookAbbrev}', encodeURIComponent(segment.bookAbbrev))
    .replaceAll('{chapter}', String(segment.startChapter))
    .replaceAll('{verse}', String(segment.startVerse ?? 1))
    .replaceAll('{rawQuery}', rawQuery);
}
