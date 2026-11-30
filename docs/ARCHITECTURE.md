# 시스템 아키텍처 (Phase 0 초안)

## 1. 기술 스택

| 영역 | 선택 | 비고 |
|---|---|---|
| 프레임워크 | Next.js (App Router) + TypeScript strict | 서버 렌더링/정적 생성으로 SEO 확보 |
| 스타일 | Tailwind CSS | 디자인 토큰은 `tailwind.config` 한 곳 |
| 3D | three + @react-three/fiber + @react-three/drei | `/design` 라우트에서만 동적 import |
| 서버 로직 | Next.js Server Actions + Route Handler(필요 시) | 별도 백엔드 서버 없음 |
| DB/인증/파일 | Supabase (PostgreSQL, Auth, Storage) | RLS 필수 |
| 검증 | Zod | 클라이언트·서버 같은 스키마 공유 |
| 테스트 | Vitest(순수 함수), Playwright(E2E·모바일 에뮬레이션) | |
| 스팸 방지 | Cloudflare Turnstile(무료) + honeypot + DB 기반 rate limit | [제안] |
| 알림 | Resend 무료 플랜 이메일 | [제안] 사업주 승인 필요 |
| PDF | 인쇄 전용 CSS + 브라우저 "PDF로 저장" | 서버 PDF 라이브러리 미사용 |

권장 스택에서 **변경 없음**. 추가 제안은 Turnstile·Resend 두 가지(둘 다 무료 범위, 승인 후 도입).

## 2. 전체 구조

```
[고객 브라우저] ──SSR/SSG HTML──> [Next.js (호스팅)]
      │                               │ Server Actions (Zod 검증, 권한 확인)
      │ 이미지(CDN)                    ▼
      └────────────<──────── [Supabase: Postgres + Auth + Storage]
                                       ├ public 버킷: 제품·시공사례 이미지
                                       └ private 버킷: 고객 첨부(서명 URL로만 열람)
[사업주 스마트폰/PC] ── /admin (Supabase Auth 로그인) ──> 같은 Next.js
```

- 공개 페이지: 정적 생성 + 관리자 수정 시 `revalidatePath`로 갱신 → 방문자 트래픽이 DB에 거의 안 감
- 고객 쓰기(문의 접수)는 **Server Action만** 거치고 서버에서 service role로 저장. 익명 사용자에게 테이블 직접 쓰기 권한을 주지 않음
- 관리자 쓰기는 로그인 세션 + RLS(`admin_users` 등록 여부)로 이중 확인

## 3. 디렉터리 구조 (예정)

```
src/
  app/
    (site)/            홈페이지: page, products/[slug], materials, cases, cases/[slug], about, quote, privacy
    design/            3D 설계 (이 라우트에서만 three 로딩)
    admin/             관리자 (로그인 필요)
    sitemap.ts robots.ts
  domain/              ★ UI·DB와 무관한 순수 함수 (Vitest 대상)
    design/            설계 데이터 타입, Zod 스키마
    products/          제품별 규칙·조립 로직: boltless/ perforated/ light-rack/ heavy-rack/
    assembly.ts        설계 → 부품 목록(Part[])
    validate.ts        제품 규칙 기반 검증
    bom.ts             Part[] → 자재 목록
    quote.ts           견적 금액 계산(공급가·부가세·할인)
  three/               Part[] → 3D 메시 렌더링만 담당
  components/          공용 UI
  lib/                 supabase 클라이언트, 이미지 압축, 레이트리밋
supabase/
  migrations/          SQL 마이그레이션(버전 관리)
  seed.sql             임시 데이터(is_sample=true)
tests/e2e/             Playwright
```

## 4. 분리 원칙 (원문 12장 대응)

| 원칙 | 구현 |
|---|---|
| UI와 비즈니스 로직 분리 | 계산은 모두 `src/domain/` 순수 함수 |
| 제품별 규칙 분리 | `domain/products/<제품>/`마다 `rules`(데이터)와 `assemble`(조립 함수) |
| 3D와 자재 산출 분리 | 둘 다 `assembly.ts`의 `Part[]`를 입력으로 사용 → 불일치 원천 차단 |
| 견적 계산 독립 | `quote.ts`는 단가 스냅샷과 수량만 받음, DB 모름 |
| 마이그레이션 | `supabase/migrations/*.sql`, 수동 DB 수정 금지 |
| 설계 버전 관리 | `rack_design_versions`는 수정 불가(insert only) |
| 업체 설정 중앙화 | `business_settings` 1행 + 빌드 시 캐시 |

## 5. 렌더링 전략

| 페이지 | 방식 |
|---|---|
| 메인, 제품, 자재, 업체 소개 | 정적 생성 + on-demand revalidate |
| 시공사례 목록/상세 | 정적 생성 + revalidate (상세는 slug별 URL) |
| 견적 문의 | 정적 폼 + Server Action |
| 3D 설계 | 클라이언트 렌더링(SEO용 안내 문구는 서버 렌더링) |
| 관리자 | 동적 렌더링, `noindex` |

## 6. 이미지 처리
- 업로드 시 **브라우저에서** 긴 변 1600/800/400px WebP로 변환(EXIF 위치정보 제거 효과 포함) 후 업로드
- 공개 이미지는 Supabase Storage public 버킷 → CDN 캐시, `<img srcset>` + `loading="lazy"`
- Next.js 이미지 최적화·Supabase 이미지 변환(유료) 미사용 → 비용·호스팅 의존 감소
- shortcut 성격: AVIF는 브라우저 인코딩 지원이 고르지 않아 WebP만. 필요 시 추후 검토

## 7. 운영 비용 (2026-11 기준 공개 요금, 계약 전 재확인 필요)

| 안 | 구성 | 월 비용(대략) | 장점 | 단점 |
|---|---|---|---|---|
| **A (권장)** | Vercel Pro + Supabase Pro | 약 $45 (≈6.5만원) | Next.js 호환성 최상, 설정 단순, 일일 백업 | 비용 가장 높음 |
| B | Cloudflare Workers(OpenNext) + Supabase Pro | 약 $25~30 (≈3.5~4.5만원) | 저렴, 상업 이용 가능 | Next.js 일부 기능 호환 확인 필요, 문제 시 디버깅 부담 |
| C | 아무 호스팅 + Supabase Free | $0~ | 무료 | 7일 미사용 시 DB 정지, 자동 백업 없음 → **운영 부적합** (개발 기간에만 사용) |

공통: 도메인(.com/.co.kr) 연 2~3만원, Turnstile·Resend 무료 범위.
개발 기간(Phase 0~5)은 무료 플랜, **실제 공개 직전에 A 또는 B 결정**을 제안.

## 8. 기술적 위험요소

| 위험 | 영향 | 대응 |
|---|---|---|
| 실제 제품 규격·조립 규칙 미확보 | 3D·BOM 정확도 | 규칙을 데이터로 분리, 임시 표시, 사업주 검수 단계(Phase 6) |
| 저사양 폰 3D 성능 | 이탈 | 인스턴싱, 그림자 끔, DPR 상한 1.5, 수요 시 렌더(frameloop="demand"), WebGL 실패 대체 화면 |
| 3D 터치 조작과 페이지 스크롤 충돌 | 모바일 사용성 | 뷰어 영역 `touch-action: none` + 뷰어 높이 제한 + 전체 화면 모드 |
| 스팸 문의 | 사업주 업무 증가 | Turnstile + honeypot + IP·전화번호 기준 rate limit |
| 고객 개인정보 노출 | 법적·신뢰 | private 버킷, 서명 URL(짧은 만료), RLS 테스트 자동화 |
| 사업주 운영 미숙 | 방치 | 화면 단순화, 사용 설명서, 모바일 위주 동선 |
| 1인 유지보수 | 장애 대응 지연 | 의존성 최소, 마이그레이션·백업 스크립트 문서화 |
| Supabase 무료 플랜 정지 | 서비스 중단 | 운영은 유료 플랜 |
