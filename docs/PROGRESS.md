# 진행 현황

| Phase | 상태 | 비고 |
|---|---|---|
| 0. 요구사항 분석·설계 | 승인 완료 (2026-11-30) | 결정 D-01~D-15 확정 |
| 1. 홈페이지 MVP | **구현 완료, 검토 대기** (2026-11-30) | 임시 데이터(파일) 기반 |
| 2~6 | 대기 | |

## 2026-11-30 — Phase 1
- Next.js 16.4.6(App Router, Cache Components 기본 활성) + Tailwind 4 + TypeScript
- 페이지: `/`, `/products`, `/products/[slug]`(4종), `/materials`, `/cases`(제품·용도 필터), `/cases/[slug]`, `/about`, `/quote`, `/design`, `/privacy`
- 공통: 헤더(데스크톱 메뉴/모바일 햄버거·Esc 닫기), 모바일 하단 고정 전화·견적 버튼(입력 중 숨김, safe-area), 푸터(사업자 정보)
- SEO: 페이지별 title/description/canonical/OG, `sitemap.xml`, `robots.txt`(/admin 차단), LocalBusiness JSON-LD(확인된 값만), 예시 사례는 sitemap 제외 + noindex
- 업체 정보는 `src/content/business.ts` 한 곳, 미확정 값은 `[미확정]`
- `npm run check:launch`: 미확정·예시 데이터가 남아 있으면 실패 (현재 49건으로 **정상적으로 실패**)

### 테스트 결과
- lint·tsc 통과, Vitest 4/4, 빌드 통과
- Playwright 145 통과 / 9 건너뜀(뷰포트 조건부: 모바일 전용·데스크톱 전용 테스트) / 0 실패
  - 7개 화면 폭(320·375·390·412·768·1024·1440) × 14개 경로 가로 스크롤 0
  - 하단 고정바가 푸터를 가리지 않음, 버튼 44px 이상
  - 모바일 메뉴 열기·Esc 닫기·이동 후 닫힘, 데스크톱 메뉴 이동
  - 시공사례 필터, 없는 제품 주소 처리, sitemap/robots/JSON-LD, 일반 페이지에 3D 라이브러리 미포함
- 브라우저 수동 확인: 375px·데스크톱 화면, 콘솔 오류 없음

### 테스트 중 발견·수정한 문제
- 320~375px `/products` 가로 넘침(그리드 열 폭 계산) → `minmax(0, …)` 열로 수정
- Cache Components와 `dynamicParams` 비호환 → 제거, 동적 페이지에 `instant = false`
- `/cases` 필터 로딩 중 전체 목록이 잠깐 보임 → 빈 자리표시로 교체

### 알려진 제한
- 없는 주소는 "찾을 수 없음" 화면 + noindex지만 HTTP 상태는 200 (Next.js 16 스트리밍 동작, 공식 문서 명시)
- 실기기(iOS Safari, 삼성 인터넷)·Lighthouse 측정은 아직 안 함 → Phase 6 / 실제 사진 입력 후
- 자재 품목이 없어 "자재 문의 담기"는 보류 → 자재 데이터가 생기는 Phase 2에서 문의 양식과 함께 구현
- `/quote`는 전화 안내만(동작하지 않는 양식을 두지 않음), `/design`은 준비 중 안내 → 각각 Phase 2·3
- 사진 확대: 원본 이미지 열기(모바일 기본 핀치 확대)로 처리. 실제 사진이 들어오면 사용성 확인 후 필요 시 뷰어 추가
- 글꼴: 셀프 호스팅 Pretendard 대신 기기 기본 한글 글꼴(용량 0) — 실사용 화면 확인 후 결정
