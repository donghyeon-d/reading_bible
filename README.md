# 2027 시광성경읽기표 웹앱 (1차 시안)

바쁜 도시에서 주 5일(월~금) 함께 읽는 **2027 시광성경읽기표** 모바일 퍼스트 PWA 웹앱입니다.

## 주요 구현 사항 (v1)

- **프레임워크**: Next.js (App Router + TypeScript)
- **스타일링**: 바닐라 CSS + CSS Modules (`src/app/globals.css`, `src/components/*.module.css`)
- **PWA**: `src/app/manifest.ts`, `public/sw.js`, `public/icons/*`, Apple Web App 메타태그
- **저장소**: 브라우저 `localStorage` (`src/lib/storage/localStorageRepository.ts`) + JSON 백업/복원
- **외부 성경 링크 Config 분리**: `src/config/externalLinks.ts`
  - 성경 본문을 앱 내에 탑재하지 않고 외부 성경 페이지(대한성서공회 개역개정, YouVersion, 네이버 검색)로 바로 연결
  - `욥 42·시 1-2` 같은 복수 성경 및 `마 26:1-35` 같은 절 분할 구절을 자동 파싱해 개별 링크 버튼 생성

## 핵심 기능

1. **오늘 탭 (`TodayView`)**
   - **월~금 평일**: 선택한 코스의 칼럼 체크, 원탭 전체 완료, 카톡 단톡방 인증 텍스트 복사, 매일묵상 배지 및 링크 연결
   - **토요일 (보충의 날)**: 해당 주(월~금) 미완료 분량만 자동 모아보기 + 즉시 체크/외부 링크
   - **주일 (예배와 쉼)**: 읽기 숙제 대신 한 주 요약 및 교회 리소스 링크 안내
   - **2027년 미리보기 바**: 2027년 시작 전에도 평일·복합 구절·토요일 보충·주일 쉼·하반기 전환(7/2) 화면을 바로 테스트 가능
2. **읽기표 탭 (`ScheduleView`)**
   - 1~12월 캘린더(완료/진행중 시각화) + 전체/미완료 필터 + 인라인 체크
   - 주요 마일스톤(1/1 시작, 7/1 신약 1독 완성, 7/2 하반기 4칼럼 매일묵상 시작, 12/31 완독) 표시
3. **기록 탭 (`StatsView`)**
   - 선택 코스 완독률, 구약 1독 · 신약 1독 · 신약 2독 마일스톤, 4개 칼럼별 상세 진행률
4. **설정 탭 (`SettingsView`)**
   - 6개 코스 전환 (전체 4칼럼 / 매일묵상·신약 1독 자동 전환 / 2년 A·B / 1칼럼 입문 / 직접 선택)
   - 외부 성경 Provider 선택 및 URL 미리보기, JSON 백업/복원/초기화

## Supabase 2차 연동 구조

- `src/lib/storage/types.ts`: 모든 저장소 메서드가 `Promise` 기반 `ReadingRepository` 인터페이스로 추상화되어 있습니다.
- `src/lib/storage/supabaseRepository.stub.ts`: 권장 테이블 스키마(`reading_checks`, `user_preferences`, `external_link_configs`) 및 어댑터 스텁을 포함합니다.
- 로그인 도입 시 `getReadingRepository()`에서 `SupabaseReadingRepository`로 전환하고, `getExternalLinksConfig()`가 서버에서 내려받은 외부 링크 리스트를 반환하도록 연결하면 UI 코드 수정 없이 바로 확장할 수 있습니다.

## 실행 방법

```bash
npm install
npm run dev
```
