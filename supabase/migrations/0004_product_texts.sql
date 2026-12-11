-- 관리 화면에서 고친 제품 소개 글. 여기에 저장된 값이 코드에 적힌 문구보다 먼저 보인다.
-- 지우면(관리 화면의 "원래 문구로 되돌리기") 코드의 원래 문구로 돌아간다.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 한 번 실행한다 (여러 번 실행해도 안전).

create table if not exists public.site_product_texts (
  slug text primary key,                        -- 제품 slug (assembly-angle 등)
  summary text not null,                        -- 한 줄 소개
  features jsonb not null default '[]',         -- ["특징 1", "특징 2"]
  sections jsonb not null default '[]',         -- [{ "title": "앵글 규격", "body": "…" }]
  updated_at timestamptz not null default now()
);
alter table public.site_product_texts enable row level security;
