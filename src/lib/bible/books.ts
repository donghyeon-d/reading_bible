export interface BibleBookMeta {
  order: number;
  abbrev: string;
  fullName: string;
  testament: 'OT' | 'NT';
  /** 대한성서공회 웹 성경(bskorea.or.kr) book 파라미터 코드 */
  bskoreaCode: string;
  /** YouVersion (bible.com) USFM 3글자 코드 */
  usfmCode: string;
}

export const BIBLE_BOOKS: BibleBookMeta[] = [
  // 구약 39권
  { order: 1, abbrev: '창', fullName: '창세기', testament: 'OT', bskoreaCode: 'gen', usfmCode: 'GEN' },
  { order: 2, abbrev: '출', fullName: '출애굽기', testament: 'OT', bskoreaCode: 'exo', usfmCode: 'EXO' },
  { order: 3, abbrev: '레', fullName: '레위기', testament: 'OT', bskoreaCode: 'lev', usfmCode: 'LEV' },
  { order: 4, abbrev: '민', fullName: '민수기', testament: 'OT', bskoreaCode: 'num', usfmCode: 'NUM' },
  { order: 5, abbrev: '신', fullName: '신명기', testament: 'OT', bskoreaCode: 'deu', usfmCode: 'DEU' },
  { order: 6, abbrev: '수', fullName: '여호수아', testament: 'OT', bskoreaCode: 'jos', usfmCode: 'JOS' },
  { order: 7, abbrev: '삿', fullName: '사사기', testament: 'OT', bskoreaCode: 'jdg', usfmCode: 'JDG' },
  { order: 8, abbrev: '룻', fullName: '룻기', testament: 'OT', bskoreaCode: 'rut', usfmCode: 'RUT' },
  { order: 9, abbrev: '삼상', fullName: '사무엘상', testament: 'OT', bskoreaCode: '1sa', usfmCode: '1SA' },
  { order: 10, abbrev: '삼하', fullName: '사무엘하', testament: 'OT', bskoreaCode: '2sa', usfmCode: '2SA' },
  { order: 11, abbrev: '왕상', fullName: '열왕기상', testament: 'OT', bskoreaCode: '1ki', usfmCode: '1KI' },
  { order: 12, abbrev: '왕하', fullName: '열왕기하', testament: 'OT', bskoreaCode: '2ki', usfmCode: '2KI' },
  { order: 13, abbrev: '대상', fullName: '역대상', testament: 'OT', bskoreaCode: '1ch', usfmCode: '1CH' },
  { order: 14, abbrev: '대하', fullName: '역대하', testament: 'OT', bskoreaCode: '2ch', usfmCode: '2CH' },
  { order: 15, abbrev: '스', fullName: '에스라', testament: 'OT', bskoreaCode: 'ezr', usfmCode: 'EZR' },
  { order: 16, abbrev: '느', fullName: '느헤미야', testament: 'OT', bskoreaCode: 'neh', usfmCode: 'NEH' },
  { order: 17, abbrev: '에', fullName: '에스더', testament: 'OT', bskoreaCode: 'est', usfmCode: 'EST' },
  { order: 18, abbrev: '욥', fullName: '욥기', testament: 'OT', bskoreaCode: 'job', usfmCode: 'JOB' },
  { order: 19, abbrev: '시', fullName: '시편', testament: 'OT', bskoreaCode: 'psa', usfmCode: 'PSA' },
  { order: 20, abbrev: '잠', fullName: '잠언', testament: 'OT', bskoreaCode: 'pro', usfmCode: 'PRO' },
  { order: 21, abbrev: '전', fullName: '전도서', testament: 'OT', bskoreaCode: 'ecc', usfmCode: 'ECC' },
  { order: 22, abbrev: '아', fullName: '아가', testament: 'OT', bskoreaCode: 'sng', usfmCode: 'SNG' },
  { order: 23, abbrev: '사', fullName: '이사야', testament: 'OT', bskoreaCode: 'isa', usfmCode: 'ISA' },
  { order: 24, abbrev: '렘', fullName: '예레미야', testament: 'OT', bskoreaCode: 'jer', usfmCode: 'JER' },
  { order: 25, abbrev: '애', fullName: '예레미야애가', testament: 'OT', bskoreaCode: 'lam', usfmCode: 'LAM' },
  { order: 26, abbrev: '겔', fullName: '에스겔', testament: 'OT', bskoreaCode: 'ezk', usfmCode: 'EZK' },
  { order: 27, abbrev: '단', fullName: '다니엘', testament: 'OT', bskoreaCode: 'dan', usfmCode: 'DAN' },
  { order: 28, abbrev: '호', fullName: '호세아', testament: 'OT', bskoreaCode: 'hos', usfmCode: 'HOS' },
  { order: 29, abbrev: '욜', fullName: '요엘', testament: 'OT', bskoreaCode: 'jol', usfmCode: 'JOL' },
  { order: 30, abbrev: '암', fullName: '아모스', testament: 'OT', bskoreaCode: 'amo', usfmCode: 'AMO' },
  { order: 31, abbrev: '옵', fullName: '오바댜', testament: 'OT', bskoreaCode: 'oba', usfmCode: 'OBA' },
  { order: 32, abbrev: '욘', fullName: '요나', testament: 'OT', bskoreaCode: 'jon', usfmCode: 'JON' },
  { order: 33, abbrev: '미', fullName: '미가', testament: 'OT', bskoreaCode: 'mic', usfmCode: 'MIC' },
  { order: 34, abbrev: '나', fullName: '나훔', testament: 'OT', bskoreaCode: 'nam', usfmCode: 'NAM' },
  { order: 35, abbrev: '합', fullName: '하박국', testament: 'OT', bskoreaCode: 'hab', usfmCode: 'HAB' },
  { order: 36, abbrev: '습', fullName: '스바냐', testament: 'OT', bskoreaCode: 'zep', usfmCode: 'ZEP' },
  { order: 37, abbrev: '학', fullName: '학개', testament: 'OT', bskoreaCode: 'hag', usfmCode: 'HAG' },
  { order: 38, abbrev: '슥', fullName: '스가랴', testament: 'OT', bskoreaCode: 'zec', usfmCode: 'ZEC' },
  { order: 39, abbrev: '말', fullName: '말라기', testament: 'OT', bskoreaCode: 'mal', usfmCode: 'MAL' },
  // 신약 27권
  { order: 40, abbrev: '마', fullName: '마태복음', testament: 'NT', bskoreaCode: 'mat', usfmCode: 'MAT' },
  { order: 41, abbrev: '막', fullName: '마가복음', testament: 'NT', bskoreaCode: 'mrk', usfmCode: 'MRK' },
  { order: 42, abbrev: '눅', fullName: '누가복음', testament: 'NT', bskoreaCode: 'luk', usfmCode: 'LUK' },
  { order: 43, abbrev: '요', fullName: '요한복음', testament: 'NT', bskoreaCode: 'jhn', usfmCode: 'JHN' },
  { order: 44, abbrev: '행', fullName: '사도행전', testament: 'NT', bskoreaCode: 'act', usfmCode: 'ACT' },
  { order: 45, abbrev: '롬', fullName: '로마서', testament: 'NT', bskoreaCode: 'rom', usfmCode: 'ROM' },
  { order: 46, abbrev: '고전', fullName: '고린도전서', testament: 'NT', bskoreaCode: '1co', usfmCode: '1CO' },
  { order: 47, abbrev: '고후', fullName: '고린도후서', testament: 'NT', bskoreaCode: '2co', usfmCode: '2CO' },
  { order: 48, abbrev: '갈', fullName: '갈라디아서', testament: 'NT', bskoreaCode: 'gal', usfmCode: 'GAL' },
  { order: 49, abbrev: '엡', fullName: '에베소서', testament: 'NT', bskoreaCode: 'eph', usfmCode: 'EPH' },
  { order: 50, abbrev: '빌', fullName: '빌립보서', testament: 'NT', bskoreaCode: 'php', usfmCode: 'PHP' },
  { order: 51, abbrev: '골', fullName: '골로새서', testament: 'NT', bskoreaCode: 'col', usfmCode: 'COL' },
  { order: 52, abbrev: '살전', fullName: '데살로니가전서', testament: 'NT', bskoreaCode: '1th', usfmCode: '1TH' },
  { order: 53, abbrev: '살후', fullName: '데살로니가후서', testament: 'NT', bskoreaCode: '2th', usfmCode: '2TH' },
  { order: 54, abbrev: '딤전', fullName: '디모데전서', testament: 'NT', bskoreaCode: '1ti', usfmCode: '1TI' },
  { order: 55, abbrev: '딤후', fullName: '디모데후서', testament: 'NT', bskoreaCode: '2ti', usfmCode: '2TI' },
  { order: 56, abbrev: '딛', fullName: '디도서', testament: 'NT', bskoreaCode: 'tit', usfmCode: 'TIT' },
  { order: 57, abbrev: '몬', fullName: '빌레몬서', testament: 'NT', bskoreaCode: 'phm', usfmCode: 'PHM' },
  { order: 58, abbrev: '히', fullName: '히브리서', testament: 'NT', bskoreaCode: 'heb', usfmCode: 'HEB' },
  { order: 59, abbrev: '약', fullName: '야고보서', testament: 'NT', bskoreaCode: 'jas', usfmCode: 'JAS' },
  { order: 60, abbrev: '벧전', fullName: '베드로전서', testament: 'NT', bskoreaCode: '1pe', usfmCode: '1PE' },
  { order: 61, abbrev: '벧후', fullName: '베드로후서', testament: 'NT', bskoreaCode: '2pe', usfmCode: '2PE' },
  { order: 62, abbrev: '요일', fullName: '요한일서', testament: 'NT', bskoreaCode: '1jn', usfmCode: '1JN' },
  { order: 63, abbrev: '요이', fullName: '요한이서', testament: 'NT', bskoreaCode: '2jn', usfmCode: '2JN' },
  { order: 64, abbrev: '요삼', fullName: '요한삼서', testament: 'NT', bskoreaCode: '3jn', usfmCode: '3JN' },
  { order: 65, abbrev: '유', fullName: '유다서', testament: 'NT', bskoreaCode: 'jud', usfmCode: 'JUD' },
  { order: 66, abbrev: '계', fullName: '요한계시록', testament: 'NT', bskoreaCode: 'rev', usfmCode: 'REV' },
];

export const BIBLE_BOOK_BY_ABBREV: Record<string, BibleBookMeta> = Object.fromEntries(
  BIBLE_BOOKS.map((book) => [book.abbrev, book])
);
