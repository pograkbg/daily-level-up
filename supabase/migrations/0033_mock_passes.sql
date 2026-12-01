-- =====================================================================
-- 0033: 레벨업 모의고사 통과 기록 (학년별, 과목별)
-- - 수학·영어 모의고사를 통과하면 한 줄씩 저장합니다.
-- - 홈의 '다음 학년 열기' 카드는 레벨 15 완료 + 수학·영어 모의고사 통과가 모두 되어야 뜹니다.
-- 0032 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

create table if not exists public.mock_passes (
  id bigserial primary key,
  child_id uuid not null references public.children (id) on delete cascade,
  grade smallint not null check (grade between 1 and 6),
  subject text not null check (subject in ('math', 'english')),
  passed_at timestamptz not null default now(),
  unique (child_id, grade, subject)
);

alter table public.mock_passes enable row level security;

-- 통과 기록은 본인 아이의 것만 보고 쓸 수 있습니다.
drop policy if exists mock_passes_owner_select on public.mock_passes;
create policy mock_passes_owner_select on public.mock_passes
  for select to authenticated
  using (exists (
    select 1 from public.children c
    where c.id = mock_passes.child_id and c.parent_id = (select auth.uid())
  ));

drop policy if exists mock_passes_owner_insert on public.mock_passes;
create policy mock_passes_owner_insert on public.mock_passes
  for insert to authenticated
  with check (exists (
    select 1 from public.children c
    where c.id = mock_passes.child_id and c.parent_id = (select auth.uid())
  ));

-- 비로그인(anon) 사용자에게는 아무 권한도 주지 않습니다.
revoke all on public.mock_passes from anon;
grant select, insert on public.mock_passes to authenticated;
grant usage, select on sequence public.mock_passes_id_seq to authenticated;
