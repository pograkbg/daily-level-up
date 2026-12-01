-- =====================================================================
-- 0036: 단원마다 문제 난이도(1~5)
-- - 지금까지는 모든 단원을 난이도 3으로 풀어서, '네 자리수' 단원도 세 자리 수가 나왔습니다.
-- - 단원마다 난이도를 따로 둡니다. 기본값은 3이고, '2학년 2학기 네 자리수'만 5로 올립니다.
-- 0028 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

alter table public.curriculum_units
  add column if not exists difficulty smallint not null default 3;

alter table public.curriculum_units
  drop constraint if exists curriculum_units_difficulty_check;
alter table public.curriculum_units
  add constraint curriculum_units_difficulty_check check (difficulty between 1 and 5);

-- 네 자리 수 (덧셈, 난이도 5: 1000~4999 + 100~999)
update public.curriculum_units
set difficulty = 5
where grade = 2 and semester = 2 and ord = 1;
