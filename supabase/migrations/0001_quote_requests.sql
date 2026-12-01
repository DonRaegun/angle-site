-- 견적 문의 저장 (Phase 2a: 접수 + 사장님 이메일 알림. 관리자 화면은 2b)
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 한 번 실행한다.

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  request_no text not null unique,              -- 손님에게 보여 주는 접수번호 (예: 20261201-003)
  created_at timestamptz not null default now(),
  status text not null default 'new',           -- new → reviewing → … (docs/QUOTE_SYSTEM.md 3장)
  customer_type text not null,                  -- personal | business
  name text not null,
  phone text not null,
  company text not null default '',
  email text not null default '',
  inquiry_type text not null,                   -- custom | install | other
  place text not null default '',
  items jsonb not null default '[]',            -- 제품 줄: 제품·구성·치수·단수·수량·규격·색상
  receive_mode text not null default '',
  region text not null default '',
  floor text not null default '',
  elevator text not null default '',
  due_date text not null default '',
  tax_invoice boolean not null default false,
  message text not null default '',
  photo_paths text[] not null default '{}',     -- 비공개 저장소 quote-photos 안의 경로
  consent_at timestamptz not null,
  consent_version text not null,
  ip_hash text not null default ''              -- 같은 사람 연속 제출 제한용 (IP 원문은 저장 안 함)
);

create index if not exists quote_requests_ip_recent on public.quote_requests (ip_hash, created_at desc);

-- 손님(익명)은 표에 직접 접근하지 못한다. 서버(service role)만 쓴다.
alter table public.quote_requests enable row level security;

-- 오늘(한국 시간) 몇 번째 문의인지로 접수번호를 만든다. 동시에 들어와 겹치면 unique 제약으로 서버가 한 번 더 시도한다.
create or replace function public.next_request_no() returns text
language sql
security definer
set search_path = public
as $$
  select to_char(now() at time zone 'Asia/Seoul', 'YYYYMMDD') || '-' ||
         lpad((count(*) + 1)::text, 3, '0')
  from public.quote_requests
  where created_at >= (date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul');
$$;
revoke all on function public.next_request_no() from public, anon, authenticated;

-- 첨부 사진: 비공개 저장소 (사장님 이메일에는 사진을 첨부해서 보낸다)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('quote-photos', 'quote-photos', false, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
