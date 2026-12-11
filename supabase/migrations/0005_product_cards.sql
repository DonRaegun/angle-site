-- 제품 페이지의 "규격 및 색상"·"부품 구성" 사진 카드를 관리 화면에서 고치기 위한 표.
-- 여기에 저장된 값이 코드에 적힌 사진 묶음보다 먼저 보인다. 지우면 코드의 원래 묶음으로 돌아간다.
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 한 번 실행한다 (여러 번 실행해도 안전).

create table if not exists public.site_product_cards (
  slug text primary key,                        -- 제품 slug (assembly-angle 등)
  zones jsonb not null,                         -- { spec: { lead, groups: [{ title, items: [{ label, note, path|src, alt }] }] }, parts: { … } }
  updated_at timestamptz not null default now()
);
alter table public.site_product_cards enable row level security;

-- 코드에 적혀 있던 기존 사진 묶음(조립식앵글, 무볼트앵글)을 표로 옮긴다. 사진은 사이트 안의 파일(src)을 그대로 가리킨다.
insert into public.site_product_cards (slug, zones) values
  ('assembly-angle', $j${"spec":{"lead":"620·420은 길이가 아니라 앵글 크기 규격입니다. 아연은 620 규격만 있습니다.","groups":[{"title":"620 규격","items":[{"label":"청회색","note":"","src":"/products/assembly-angle/620-bluegray.webp","alt":"조립식앵글 620 규격 청회색"},{"label":"백색","note":"","src":"/products/assembly-angle/620-white.webp","alt":"조립식앵글 620 규격 백색"},{"label":"아연","note":"","src":"/products/assembly-angle/620-zinc.webp","alt":"조립식앵글 620 규격 아연"}]},{"title":"420 규격","items":[{"label":"청회색","note":"","src":"/products/assembly-angle/420-bluegray.webp","alt":"조립식앵글 420 규격 청회색 (실물 사진, 배경 교체)"},{"label":"백색","note":"","src":"/products/assembly-angle/420-white.webp","alt":"조립식앵글 420 규격 백색"}]}]},"parts":{"lead":"","groups":[]}}$j$::jsonb),
  ('boltless-angle', $j${"spec":{"lead":"","groups":[]},"parts":{"lead":"기둥 앵글에 가로·깊이 받침대를 끼워 조립합니다.","groups":[{"title":"백색 부품","items":[{"label":"기둥 앵글","note":"","src":"/products/boltless-angle/post-white.webp","alt":"백색 무볼트앵글 기둥 (실물 사진 보정)"},{"label":"가로·깊이 받침대","note":"","src":"/products/boltless-angle/beam-white.webp","alt":"백색 무볼트앵글 받침대 끝 끼움 부분 (실물 사진 보정)"},{"label":"연결대","note":"","src":"/products/boltless-angle/tie-white.webp","alt":"백색 무볼트앵글 연결대 (실제 제품 사진, 배경만 교체)"}]}]}}$j$::jsonb)
on conflict (slug) do nothing;
