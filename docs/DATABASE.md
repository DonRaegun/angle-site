# 데이터베이스 설계 (초기 ERD 초안)

PostgreSQL(Supabase). 모든 테이블 `id uuid`, `created_at`, `updated_at` 공통. 금액은 **원 단위 정수(bigint)**, 치수는 **mm 정수**.

## 1. 원문 엔티티 → 테이블 매핑

| 원문 엔티티 | 테이블 | 비고 |
|---|---|---|
| BusinessSettings | `business_settings` | 1행 고정 |
| ProductCategory | `product_categories` | 4종 + 추가 가능 |
| Product | `products` | `structure_type`으로 조립 로직 선택 |
| ProductSpecification | `product_specs` | 제품별 허용 규격·옵션(JSON + 버전) |
| DesignRule | `product_specs.rules` 에 통합 [제안] | 규칙은 규격과 항상 함께 바뀜 → 한 행·한 버전으로 관리 |
| Material | `materials` + `material_categories` | |
| Component | `materials`에 통합 [제안] | 3D 부품 종류는 코드(`part_kind`), 판매 단위는 자재 → `materials.part_kind`로 연결 |
| MaterialPriceHistory | `material_prices` | insert only |
| RackDesign | `rack_designs` | 설계 묶음(고객 원본 + 관리자 수정본들) |
| RackDesignVersion | `rack_design_versions` | insert only, `author_type`: customer/admin |
| BillOfMaterials | `rack_design_versions.bom` JSON 스냅샷 [제안] | 설계 버전과 1:1, 별도 테이블 불필요 |
| QuoteRequest | `quote_requests` | |
| Quotation / QuotationItem | `quotations` / `quotation_items` | 품목에 단가·명칭 **복사 저장** |
| Customer | `customers` | 개인/기업 구분 |
| InstallationCase | `installation_cases` + `case_images` | |
| WorkSchedule | `work_schedules` | |
| Attachment | `attachments` | 고객 첨부(private) |
| AdminUser | `admin_users` | Supabase `auth.users` 참조 |
| (추가) | `quote_status_logs`, `rate_limits` | 상태 이력, 스팸 제한 |

## 2. ERD

```mermaid
erDiagram
  business_settings
  product_categories ||--o{ products : has
  products ||--o{ product_specs : "versioned specs/rules"
  products ||--o{ product_images : has
  material_categories ||--o{ materials : has
  materials ||--o{ material_prices : "price history"
  customers ||--o{ quote_requests : makes
  quote_requests ||--o| rack_designs : "attached design"
  rack_designs ||--|{ rack_design_versions : versions
  product_specs ||--o{ rack_design_versions : "validated against"
  quote_requests ||--o{ attachments : has
  quote_requests ||--o{ quote_status_logs : history
  quote_requests ||--o{ quotations : "quoted as"
  quotations ||--|{ quotation_items : items
  rack_design_versions ||--o{ quotations : "based on"
  quote_requests ||--o{ work_schedules : schedules
  installation_cases ||--o{ case_images : has
  product_categories ||--o{ installation_cases : "classified"
  admin_users
```

## 3. 주요 테이블 컬럼

**business_settings**: name, logo_path, phone, phone_display, address, address_detail, map_url_naver, map_url_kakao, lat, lng, business_hours(jsonb), biz_reg_no, owner_name, email, service_area_text, vat_mode(`excluded`|`included`), vat_rate(기본 10), quote_valid_days, privacy_officer, retention_months

**products**: category_id, slug(unique), name, structure_type(`perforated`|`boltless`|`light_rack`|`heavy_rack`), summary, body(jsonb: 제품별 섹션), is_public, sort_order, is_sample

**product_specs**: product_id, version, status(`draft`|`active`|`retired`), is_provisional(임시 규격 여부), rules(jsonb — 3D_DESIGN_SYSTEM.md 4장 스키마), load_info(jsonb: 값·단위·출처·확인일, 없으면 null), created_by

**materials**: category_id, name, spec_text, unit(`EA`|`m`|`장`|`세트`…), part_kind(nullable), length_mm, is_for_sale, is_public, sort_order
**material_prices**: material_id, unit_price, effective_from, note, created_by — 현재 단가 = 최신 effective_from

**customers**: type(`personal`|`business`), name, company_name, phone, email, memo — 전화번호 기준 중복 병합(관리자가 확인)

**quote_requests**: request_no(사람이 읽는 접수번호, 예: 20261130-007), customer_id, inquiry_type, customer_type, name, company_name, phone, email, product_type, spec_text, quantity, purpose, load_items, region, delivery_mode(`pickup`|`delivery`|`install`), desired_date, message, design_id, status, is_read, consent_at, consent_version, ip_hash, source(`form`|`design`|`materials`), material_lines(jsonb: 자재 문의 품목)

**rack_designs**: product_id, customer_id(nullable), title
**rack_design_versions**: design_id, version_no, author_type, author_id, spec_version_id, design(jsonb), bom(jsonb), validation(jsonb), note — **update/delete 금지(RLS + 트리거)**

**quotations**: quote_request_id, design_version_id(nullable), quote_no, issued_at, valid_until, status(`draft`|`issued`|`void`), vat_mode, vat_rate, subtotal, processing_fee, assembly_fee, delivery_fee, trip_fee, install_fee, discount, other_fee, vat, total, notes, business_snapshot(jsonb), customer_snapshot(jsonb)
**quotation_items**: quotation_id, material_id(nullable), name, spec, unit, quantity, unit_price, amount, sort_order

→ `issued` 상태 견적서는 수정 불가. 수정 필요 시 새 견적서 발행(이전 것은 `void`). 단가가 바뀌어도 과거 금액 불변(복사 저장 + 잠금).

**installation_cases**: slug, title, category_id, region, purpose, spec_text, work_text, cover_image_id, is_public, is_sample, published_at
**case_images**: case_id, path, width, height, alt, sort_order

**attachments**: quote_request_id, bucket(`private-attachments`), path, mime, size, width, height
**work_schedules**: quote_request_id(nullable), kind(`production`|`installation`), date, time_text, place, status, memo
**quote_status_logs**: quote_request_id, from_status, to_status, changed_by, changed_at
**admin_users**: user_id(auth.users), display_name, role(`owner`|`staff`)
**rate_limits**: key, window_start, count

## 4. 접근 제어(RLS) 요약

| 테이블 | 익명(anon) | 관리자 |
|---|---|---|
| 공개 콘텐츠(products, specs active, materials public, cases public, business_settings) | SELECT (`is_public`인 행만) | 전체 |
| quote_requests, customers, attachments, quotations, schedules | **권한 없음** (Server Action이 service role로 insert만) | 전체 |
| rack_design_versions | 없음 | SELECT/INSERT만 |
| material_prices | 없음 | SELECT/INSERT만 |

관리자 판별: `exists(select 1 from admin_users where user_id = auth.uid())`.

## 5. 마이그레이션·백업
- `supabase/migrations/NNNN_name.sql`로만 스키마 변경
- 운영: Supabase Pro 일일 백업 + 월 1회 `pg_dump` 수동 보관(스크립트 제공 예정)
- Storage 파일은 DB 백업에 포함되지 않음 → 월 1회 동기화 스크립트(Phase 6)
