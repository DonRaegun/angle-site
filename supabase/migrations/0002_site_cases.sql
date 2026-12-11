-- 관리 화면에서 올리는 시공사례. 코드에 적힌 기존 사례(src/content/cases.ts)와 함께 사이트에 보인다.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 한 번 실행한다.

create table if not exists public.site_cases (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                    -- 주소에 쓰는 이름 (자동 생성)
  created_at timestamptz not null default now(),
  date text not null,                           -- 등록일 YYYY-MM-DD (한국 시간)
  title text not null,
  product text,                                 -- 4종 제품 slug, 그 밖이면 null
  kind text not null,                           -- 화면에 보이는 제품 이름
  purpose text not null,
  region text not null default '',
  work text not null default '',
  images jsonb not null default '[]'            -- [{ "path": "슬러그/1.webp", "alt": "…" }] 첫 번째가 대표 사진
);

-- 손님(익명)은 표에 직접 접근하지 못한다. 사이트 서버(service role)만 읽고 쓴다.
alter table public.site_cases enable row level security;

-- 사례 사진: 누구나 볼 수 있는 공개 저장소 (쓰기는 서버만)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('case-photos', 'case-photos', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
