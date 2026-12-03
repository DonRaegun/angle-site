# 진행 현황

| Phase | 상태 | 비고 |
|---|---|---|
| 0. 요구사항 분석·설계 | 승인 완료 (2026-11-30) | 결정 D-01~D-15 확정 |
| 1. 홈페이지 MVP | **완료, 확인용 배포** (2026-12-01) | https://daehan-angle.vercel.app (검색 차단) |
| 2a. 견적 문의 접수(저장 + 메일 알림) | **진행 중** — 실제 사이트 연결 확인 단계 | 아래 "이어서 할 일" |
| 2b~6 | 대기 | 2b: 관리자 화면 |

## 2026-12-03 — 최근 작업 (마지막 코드 커밋 `e8850c8`, 배포 성공)

### 한 일
- 맞춤 제작 설계 도구: 조립식·무볼트 입체 그림, 사람 크기 비교, 연결형 칸별 크기 표시(안내는 입력칸 아래 한 곳)
- 조립식앵글: 가로·깊이 50mm 단위, 삼각대는 맨 윗단 바깥쪽 네 면
- 무볼트 연결형: 전체 가로를 입력하면 규격 칸으로 최대한 고르게 나눔
- 헤더 로고(`public/logo-mark.webp`) + "철제앵글·랙 전문"
- 견적 문의: 사업체 칸 정렬, 연락처 "-" 자동 입력, "모름"→"미정", 받는 방법(재단 부품 수령 / 조립해서 수령 / 출장 설치 / 미정)
- 규격 관련 사업주 설명은 `docs/PRODUCT_SPECIFICATIONS.md`에 기록

### 확인하지 않은 것
- 실제 휴대폰 터치·숫자 자판, 전체 Playwright(마지막 변경들 이후), 실제 사이트 접수·알림 메일
- 아래 12월 1일 "다음 순서"(실제 접수 테스트, 비밀키 교체, 메일 자동 전달, 테스트 접수 삭제)의 완료 여부 → 확인 필요

### 남은 것
- 사장님 확인: 재단 부품만 가져가는 주문을 받는지, 받침대 높이·연결대 모양·합판 두께·맨 아래 띄움, 3000mm 적용 범위
- 브라우저 탭 아이콘·공유 미리보기에 새 로고 적용 (미적용)

### 나중에 (당장 하지 않음): 사장님용 관리 화면
사이트에 사장님만 로그인하는 `/admin`을 만드는 방향 (ROADMAP Phase 2b·5와 겹치고, 엑셀 연동이 새 요청). 메일 알림은 그대로 둔다.
1. 로그인, 문의 목록·내용·사진, 처리 상태
2. 시공사례 직접 올리기
3. 문의 내용을 채운 견적서를 지금 쓰는 엑셀 양식으로 내려받기
4. 화면에서 견적서 메일 보내기 (업체 도메인 필요할 수 있음. 처음에는 첨부해서 직접 보내기)

시작 전 필요: 견적서 엑셀 파일(고객 정보 지우고), 주로 쓰는 기기, 비밀키 교체, 상업 이용 가능한 요금제.

## 2026-12-01 — 이어서 할 일

### 지금 멈춘 지점
- Vercel에 환경 변수 4개(`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `QUOTE_NOTIFY_EMAIL`)를 넣었고, 적용용 재배포(`3c493a3`)를 올린 상태.
- **로컬에서는** 접수 → Supabase 저장 → 사진 업로드 → Gmail 알림 메일 수신까지 **확인 완료**.
- **실제 사이트에서는** 재배포 전 테스트에서 아직 "온라인 접수 준비 중"이 나왔다 → 재배포가 Ready 된 뒤 다시 테스트해야 함.

### 다음 순서
1. **실제 사이트 접수 테스트**: https://daehan-angle.vercel.app/quote 에서 접수 → 접수번호가 뜨는지, Supabase 표에 행이 생기는지, Gmail에 알림이 오는지 확인.
   - 계속 "준비 중"이면: Vercel > Settings > Environment Variables에 4개가 **Production**으로 있는지, Deployments 맨 위가 Ready인지 확인 후 **Redeploy**.
2. **비밀키 교체 — 공개(`SITE_INDEXABLE=true`) 전 필수, 사업주 결정(2026-12-02)**: 작업 중 스크린샷에 Supabase·Resend 키가 찍혀 대화 기록에 남았다(외부 공개는 아님).
   - Supabase > Project Settings > API Keys > 새 Secret key 만들기 → 기존 키 삭제
   - Resend > API Keys > 새 키(Sending access) 만들기 → 기존 키 삭제
   - Vercel 환경 변수와 `.env.local` 값을 새 키로 바꾸고 재배포
3. **Gmail 자동 전달**: 본인 Gmail 설정 > 전달 및 POP/IMAP에서 사장님 메일(kyw86700@hanmail.net) 추가(사장님 메일함에 확인 메일) → 필터: 보낸사람 `onboarding@resend.dev`, 제목 `[대한앵글 견적 문의]` → 전달.
4. **테스트 접수 지우기**: Supabase Table Editor `quote_requests`에서 이름이 "테스트(…)"인 행(20261201-001~003 + 실제 사이트 테스트), Storage `quote-photos`의 같은 번호 폴더.

### 다른 컴퓨터에서 이어 하기
1. `git pull` (처음이면 `git clone`) → `npm install`
2. **`.env.local`은 git에 없으므로 새로 만든다** (형식은 README "견적 문의 접수 설정"):
   - `SUPABASE_URL=https://vxhhvmpdikeeatnibkpx.supabase.co`
   - `QUOTE_NOTIFY_EMAIL=` 본인 Gmail (Resend 가입 이메일)
   - `SUPABASE_SERVICE_ROLE_KEY=` Supabase 대시보드에서 (위 2번 교체 후 새 키)
   - `RESEND_API_KEY=` Resend 키는 다시 볼 수 없으므로 새로 만든다 (어차피 2번에서 교체)
3. `npm run dev` → http://localhost:3000

### 계정·서비스 현황
| 서비스 | 내용 |
|---|---|
| GitHub | DonRaegun/angle-site (`main`에 푸시하면 Vercel 자동 배포) |
| Vercel | donraegun's projects · **Hobby(무료)** · 프로젝트 `daehan-angle` · 기본 검색 차단(`SITE_INDEXABLE=true`로 해제) |
| Supabase | 조직 20221003 · 프로젝트 `daehan-angle` (Asia-Pacific, Free) · 표 `quote_requests`, 저장소 `quote-photos` (SQL: `supabase/migrations/0001_quote_requests.sql`) |
| Resend | 본인 Gmail로 가입 · 도메인 없음 → **가입 이메일로만 발송 가능** (사장님께는 Gmail 자동 전달) |

### 주의
- Vercel Hobby는 상업 이용 불가 → 실제 영업 전에 Pro 또는 Cloudflare로 전환 (D-14a).
- Supabase Free는 7일간 사용이 없으면 일시정지된다.
- Claude 앱 안 브라우저는 키보드 입력·복사가 안 된다 → 계정·키 작업은 크롬에서.

### 사장님 확인이 필요한 것
- **공개 전 필수**: 개인정보 보호책임자, 개인정보 보관 기간
- 영업시간, 사업자등록번호, 출장 가능 지역, 업체 소개 문구
- 시공사례: "저온창고" 제목이 맞는지, 지역·치수·작업 내용, 백색 랙·파레트랙의 제품 종류
- 무볼트앵글 높이 최소·최대, 경량랙·중량랙 사진, 620·420 사진 사용 허락(출처), 620/420을 "중량/경량"으로 표기할지
- 세금계산서 칸 유지 여부, 메뉴 순서, 카카오톡 채널 개설, 자주 묻는 질문 답변, 업력·시공 건수

### 2026-12-01에 한 일 (요약)
- 메인 정리(9.5→6.0화면), 실제 시공사례 7건·제품 사진, 시공사례 쪽 나누기, 모바일 사용성 개선(자체 점검 + ChatGPT 피드백)
- 조립식앵글 620·420 규격·색상, 무볼트앵글 규격 안내, 기성품·자재 판매 문구 제거, 출장 설치비 안내 문구
- 견적 양식: 개인/사업체 구분, 제품 줄 여러 개·연결형·규격·색상, 층수·엘리베이터, 사진 첨부(브라우저에서 축소)
- 공유 미리보기 이미지·아이콘, 개인정보처리방침 정리, 업체 이메일 표시
- Vercel 배포(확인용, 검색 차단), Supabase 저장 + Resend 알림 연결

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
