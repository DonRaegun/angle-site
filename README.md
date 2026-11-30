# 앵글 전문업체 홈페이지 · 맞춤 설계 · 견적 관리 시스템

실제 운영 중인 철제 앵글 업체(조립식앵글·무볼트앵글·경량랙·중량랙)의 공식 홈페이지, 고객용 3D 맞춤 설계·견적 문의, 사업주용 견적·업체 관리 시스템.

**현재 단계: Phase 1(홈페이지 MVP) 구현 완료, 검토 대기.** 진행 상황은 [PROGRESS](docs/PROGRESS.md).

## 실행
```
npm install
npm run dev            # http://localhost:3000
npm test               # 단위 테스트 (Vitest)
npm run build && npm run test:e2e   # E2E (처음 한 번: npx playwright install chromium)
npm run check:launch   # 공개 배포 전 미확정·예시 데이터 검사 (남아 있으면 실패)
```

업체 정보 수정: `src/content/business.ts` · 제품: `src/content/products.ts` · 자재: `src/content/materials.ts` · 시공사례: `src/content/cases.ts` (Phase 2에서 관리자 화면으로 이전)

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
| [OWNER_QUESTIONS](docs/OWNER_QUESTIONS.md) | 사업주 확인 질문 |
| [PROGRESS](docs/PROGRESS.md) · [DECISIONS](docs/DECISIONS.md) · [CHANGELOG](CHANGELOG.md) | 진행·결정·변경 기록 |

## 데이터 원칙
업체 정보·규격·하중·가격·시공 실적은 사업주 확인 전까지 `[미확정]`/임시로 표시하며, 공개 배포 전 자동 검사로 차단한다.
