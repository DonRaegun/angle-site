-- 관리 화면에서 기존 시공사례와 제품 대표 사진까지 관리하기 위한 변경.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 한 번 실행한다 (여러 번 실행해도 안전).

-- 제품 대표 사진: 여기에 올린 사진이 코드에 적힌 사진보다 먼저 보인다. 지우면 원래 사진으로 돌아간다.
create table if not exists public.site_product_photos (
  slug text primary key,                        -- 제품 slug (assembly-angle 등)
  path text not null,                           -- 공개 저장소 case-photos 안의 경로
  alt text not null,
  updated_at timestamptz not null default now()
);
alter table public.site_product_photos enable row level security;

-- 코드에 적혀 있던 기존 시공사례를 표로 옮긴다. 사진은 사이트 안의 파일(src)을 그대로 가리킨다.
insert into public.site_cases (slug, created_at, date, title, product, kind, purpose, region, work, images) values
  ('office-assembly-angle-620', timestamptz '2026-12-01 09:00:00+09' + interval '15 seconds', '2026-12-05', '청회색 조립식앵글 620 합판 선반 설치', 'assembly-angle', '조립식앵글', '사무실', '', '', '[{"src":"/cases/office-assembly-angle-620.webp","alt":"실내에 두 줄로 설치한 청회색 조립식앵글 3단 합판 선반"},{"src":"/cases/office-assembly-angle-620-room.webp","alt":"벽면을 따라 청회색 조립식앵글 선반을 둘러 설치한 실내"},{"src":"/cases/office-assembly-angle-620-side.webp","alt":"청회색 조립식앵글 선반의 기둥과 합판 선반 근접 모습"}]'::jsonb),
  ('cold-storage-pallet-rack', timestamptz '2026-12-01 09:00:00+09' + interval '14 seconds', '2026-12-01', '저온창고 파레트랙 설치', null, '파레트랙', '창고', '', '', '[{"src":"/cases/cold-storage-pallet-rack.webp","alt":"저온창고에 설치한 파란 기둥·주황 빔의 파레트랙"}]'::jsonb),
  ('balcony-assembly-angle', timestamptz '2026-12-01 09:00:00+09' + interval '13 seconds', '2026-12-01', '아파트 베란다 조립식앵글 선반 설치', 'assembly-angle', '조립식앵글', '가정', '', '', '[{"src":"/cases/balcony-assembly-angle.webp","alt":"아파트 베란다 벽 사이에 맞춰 설치한 백색 조립식앵글 4단 선반"}]'::jsonb),
  ('cold-storage-white-rack', timestamptz '2026-12-01 09:00:00+09' + interval '12 seconds', '2026-12-01', '저온창고 백색 중량랙 설치', 'heavy-rack', '중량랙', '창고', '', '', '[{"src":"/cases/cold-storage-white-rack.webp","alt":"저온창고 벽면을 따라 이어 설치한 백색 중량랙"}]'::jsonb),
  ('cold-storage-assembly-angle', timestamptz '2026-12-01 09:00:00+09' + interval '11 seconds', '2026-12-01', '저온창고 조립식앵글 선반 설치', 'assembly-angle', '조립식앵글', '창고', '', '', '[{"src":"/cases/cold-storage-assembly-angle.webp","alt":"저온창고에 아연 조립식앵글로 만든 선반"}]'::jsonb),
  ('white-rack', timestamptz '2026-12-01 09:00:00+09' + interval '10 seconds', '2026-12-01', '백색 중량랙 설치', 'heavy-rack', '중량랙', '창고', '', '', '[{"src":"/cases/white-rack.webp","alt":"실내 보관실 벽면에 이어 설치한 백색 3단 중량랙"}]'::jsonb),
  ('storage-room-assembly-angle', timestamptz '2026-12-01 09:00:00+09' + interval '9 seconds', '2026-12-01', '보관실 조립식앵글 선반 설치', 'assembly-angle', '조립식앵글', '창고', '', '', '[{"src":"/cases/storage-room-assembly-angle.webp","alt":"보관실 벽면에 설치한 백색 조립식앵글 5단 합판 선반"}]'::jsonb),
  ('white-steel-rack', timestamptz '2026-12-01 09:00:00+09' + interval '8 seconds', '2026-12-01', '백색 철판 선반 경량랙 설치', 'light-rack', '경량랙', '창고', '', '', '[{"src":"/cases/white-steel-rack.webp","alt":"타일 벽 보관 공간에 설치한 백색 철판 선반 5단 경량랙"}]'::jsonb),
  ('boltless-angle-shelves', timestamptz '2026-12-01 09:00:00+09' + interval '7 seconds', '2026-12-01', '무볼트앵글 합판 선반 제작', 'boltless-angle', '무볼트앵글', '기타', '', '', '[{"src":"/cases/boltless-angle-lineup.webp","alt":"합판 선반을 끼운 백색 무볼트앵글 선반 여러 대"}]'::jsonb),
  ('wheeled-rack', timestamptz '2026-12-01 09:00:00+09' + interval '6 seconds', '2026-12-01', '바퀴 달린 이동식 경량랙 설치', 'light-rack', '경량랙', '창고', '', '', '[{"src":"/cases/wheeled-rack.webp","alt":"하단에 바퀴를 단 백색 5단 이동식 랙을 이어 붙여 놓은 모습"},{"src":"/cases/wheeled-rack-hall.webp","alt":"넓은 보관 공간에 줄지어 놓은 백색 랙과 바퀴 달린 랙"}]'::jsonb),
  ('light-rack-warehouse', timestamptz '2026-12-01 09:00:00+09' + interval '5 seconds', '2026-12-01', '창고 경량랙 설치', 'light-rack', '경량랙', '창고', '', '', '[{"src":"/cases/light-rack-warehouse.webp","alt":"블록 벽 창고에 이어 설치한 백색 경량랙 4단 선반"}]'::jsonb),
  ('light-rack-office', timestamptz '2026-12-01 09:00:00+09' + interval '4 seconds', '2026-12-01', '사무 공간 경량랙 설치', 'light-rack', '경량랙', '사무실', '', '', '[{"src":"/cases/light-rack-office.webp","alt":"실내 보관 공간에 줄지어 설치한 백색 경량랙 선반"}]'::jsonb),
  ('light-rack-room', timestamptz '2026-12-01 09:00:00+09' + interval '3 seconds', '2026-12-01', '실내 보관실 경량랙 설치', 'light-rack', '경량랙', '사무실', '', '', '[{"src":"/cases/light-rack-room.webp","alt":"실내 벽면을 따라 5대를 이어 설치한 백색 경량랙 6단 선반"}]'::jsonb),
  ('heavy-rack-office', timestamptz '2026-12-01 09:00:00+09' + interval '2 seconds', '2026-12-01', '사무실 중량랙 설치', 'heavy-rack', '중량랙', '사무실', '', '', '[{"src":"/cases/heavy-rack-office.webp","alt":"사무실 바닥에 3대를 이어 설치한 백색 중량랙 4단 선반"}]'::jsonb),
  ('gondola-shelves', timestamptz '2026-12-01 09:00:00+09' + interval '1 seconds', '2026-12-01', '매장 곤돌라 선반 설치', null, '곤돌라 선반', '매장', '', '', '[{"src":"/cases/gondola-shelves.webp","alt":"매장 통로 양쪽에 설치한 망 뒷판 곤돌라 선반"},{"src":"/cases/gondola-shelves-window.webp","alt":"창가 벽을 따라 설치한 망 뒷판 곤돌라 선반"}]'::jsonb)
on conflict (slug) do nothing;
