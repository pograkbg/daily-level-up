-- =====================================================================
-- 0038: 교육과정 조정 (사이트 기준)
-- 1) 2학년 1학기 곱셈: 곱셈의 뜻 도입 (2~5단, 난이도 0)
-- 2) 3학년 2학기 분수와 소수: 소수 크기 비교 문제로 새로 만듦
-- 3) 4학년 2학기: 소수의 덧셈과 뺄셈 + 소수의 뺄셈 → 한 단원 (덧셈·뺄셈 무작위)
-- 4) 5학년 1학기: 분수의 덧셈과 뺄셈 + 분수의 뺄셈 → 한 단원 (덧셈·뺄셈 무작위)
-- 0037 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

-- 난이도 범위를 0~5로 넓힙니다 (0 = 도입 단계)
alter table public.curriculum_units drop constraint if exists curriculum_units_difficulty_check;
alter table public.curriculum_units add constraint curriculum_units_difficulty_check check (difficulty between 0 and 5);
alter table public.difficulty_params drop constraint if exists difficulty_params_difficulty_check;
alter table public.difficulty_params add constraint difficulty_params_difficulty_check check (difficulty between 0 and 5);

-- 문제 종류 허용 목록에 새 종류 추가
alter table public.curriculum_units drop constraint if exists curriculum_units_kind_check;
alter table public.curriculum_units add constraint curriculum_units_kind_check check (kind in (
  'add', 'sub', 'mul', 'div',
  'frac_add', 'frac_sub', 'frac_mul', 'frac_div',
  'dec_add', 'dec_sub', 'dec_mul', 'dec_div',
  'mixed', 'pattern', 'average', 'round', 'ratio', 'proportion',
  'frac_addsub', 'dec_addsub', 'dec_compare'
));

-- 1) 곱셈 도입 규칙 (2~5단)
insert into public.difficulty_params (kind, difficulty, params) values
  ('mul', 0, '{"a":[2,5],"b":[2,9]}')
on conflict (kind, difficulty) do nothing;

update public.curriculum_units set difficulty = 0
where grade = 2 and semester = 1 and ord = 3;

-- 2) 소수 크기 비교 규칙 (자릿수가 늘어납니다)
insert into public.difficulty_params (kind, difficulty, params) values
  ('dec_compare', 1, '{"dec":1,"a":[1,9]}'),
  ('dec_compare', 2, '{"dec":1,"a":[1,99]}'),
  ('dec_compare', 3, '{"dec":2,"a":[1,99]}'),
  ('dec_compare', 4, '{"dec":2,"a":[1,999]}'),
  ('dec_compare', 5, '{"dec":3,"a":[1,999]}')
on conflict (kind, difficulty) do nothing;

update public.curriculum_units set kind = 'dec_compare', difficulty = 2
where grade = 3 and semester = 2 and ord = 3;

-- 3)·4) 합친 단원의 규칙: 덧셈과 뺄셈의 규칙을 그대로 복사합니다
insert into public.difficulty_params (kind, difficulty, params)
select 'frac_addsub', difficulty, params from public.difficulty_params where kind = 'frac_add'
on conflict (kind, difficulty) do nothing;

insert into public.difficulty_params (kind, difficulty, params)
select 'dec_addsub', difficulty, params from public.difficulty_params where kind = 'dec_add'
on conflict (kind, difficulty) do nothing;

-- 4학년 2학기: 소수의 덧셈과 뺄셈 (뺄셈 단원은 합칩니다)
update public.curriculum_units
set kind = 'dec_addsub', unit = '소수의 덧셈과 뺄셈'
where grade = 4 and semester = 2 and ord = 3;
delete from public.curriculum_units where grade = 4 and semester = 2 and ord = 4;

-- 4학년 2학기: 분수의 덧셈과 뺄셈 (분수의 뺄셈 단원은 합칩니다)
update public.curriculum_units
set kind = 'frac_addsub', unit = '분수의 덧셈과 뺄셈'
where grade = 4 and semester = 2 and ord = 1;
delete from public.curriculum_units where grade = 4 and semester = 2 and ord = 2;

-- 5학년 1학기: 분수의 덧셈과 뺄셈 (뺄셈 단원은 합칩니다)
update public.curriculum_units
set kind = 'frac_addsub', unit = '분수의 덧셈과 뺄셈'
where grade = 5 and semester = 1 and ord = 4;
delete from public.curriculum_units where grade = 5 and semester = 1 and ord = 5;
