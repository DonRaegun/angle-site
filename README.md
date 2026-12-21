# 대한앵글산업 홈페이지

아버지가 운영하시는 철제 앵글·랙 맞춤 제작 업체의 홈페이지입니다. AI와 함께 만들고, 직접 써 보고, 고치며 운영하고 있습니다.

**배포 사이트: https://daehan-angle.vercel.app**

![홈 화면](docs/screenshots/home.png)

## 주요 기능
- 치수를 넣으면 선반을 3D로 미리 보고 견적 요청
- 제품·용도별로 골라 보는 시공사례
- 문의 확인, 시공사례·제품 사진 수정, 엑셀 내려받기를 하는 관리자 화면

![치수를 넣어 3D로 보는 화면](docs/screenshots/design.png)

사용 기술: Next.js, TypeScript, Supabase, Resend, Vercel

## 실행
```
npm install
npm run dev            # http://localhost:3000
npm test               # 단위 테스트 (Vitest)
npm run build && npm run test:e2e   # E2E (처음 한 번: npx playwright install chromium)
npm run check:launch   # 공개 배포 전 미확정·예시 데이터 검사 (남아 있으면 실패)
```

업체 정보 수정: `src/content/business.ts` · 제품: `src/content/products.ts` · 시공사례: `src/content/cases.ts` (Phase 2에서 관리자 화면으로 이전)

## 견적 문의 접수 설정 (환경 변수)

로컬은 `.env.local`, 운영은 Vercel 프로젝트 설정 > Environment Variables에 넣는다. 값이 없으면 양식은 "온라인 접수 준비 중" 안내로 동작한다.

| 이름 | 내용 |
|---|---|
| `SUPABASE_URL` | Supabase 프로젝트 주소 (예: `https://xxxx.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **Secret key** (`sb_secret_…`, Settings > API Keys) — 서버 전용, 절대 공개·커밋 금지 |
| `ADMIN_PASSWORD` | 문의 관리 화면(`/admin`) 비밀번호, 12자 이상. 없으면 관리 화면이 열리지 않음 |
| `RESEND_API_KEY` | Resend 메일 발송 키 |
| `QUOTE_NOTIFY_EMAIL` | 새 문의 알림을 받을 주소 (도메인 인증 전에는 Resend 가입 이메일만 가능) |
| `QUOTE_FROM_EMAIL` | (선택) 보내는 사람. 기본 `onboarding@resend.dev` |
| `SITE_INDEXABLE` | (선택) `true`면 검색 노출. Vercel에서는 기본 차단 |

DB 표·사진 저장소는 `supabase/migrations/0001_quote_requests.sql`을 Supabase SQL Editor에서 한 번 실행해 만든다.

## 문서
| 문서 | 내용 |
|---|---|
| [REQUIREMENTS](docs/REQUIREMENTS.md) | 범위, 기능 요구사항, 충돌·누락 검토 |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | 스택, 구조, 운영 비용, 위험요소 |
| [DATABASE](docs/DATABASE.md) | ERD, 테이블, RLS |
| [UI_UX](docs/UI_UX.md) | 사이트맵, 사용자 흐름, 와이어프레임, 모바일 규칙 |
| [PRODUCT_SPECIFICATIONS](docs/PRODUCT_SPECIFICATIONS.md) | 제품 규격(미확정) |
| [3D_DESIGN_SYSTEM](docs/3D_DESIGN_SYSTEM.md) | 설계 데이터, 제품별 구조, 렌더링 |
| [BOM_RULES](docs/BOM_RULES.md) | 자재 산출 |
| [QUOTE_SYSTEM](docs/QUOTE_SYSTEM.md) | 문의·견적서 |
| [SECURITY](docs/SECURITY.md) | 보안·개인정보 |
| [ROADMAP](docs/ROADMAP.md) | Phase별 범위·완료 기준 |
| [TEST_PLAN](docs/TEST_PLAN.md) | 테스트 계획 |
| [DECISIONS](docs/DECISIONS.md) · [CHANGELOG](CHANGELOG.md) | 결정·변경 기록 |

## 데이터 원칙
업체 정보·규격·하중·가격·시공 실적은 사업주 확인 전까지 `[미확정]`/임시로 표시하며, 공개 배포 전 자동 검사로 차단한다.
