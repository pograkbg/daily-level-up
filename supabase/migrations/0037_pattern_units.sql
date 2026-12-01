-- =====================================================================
-- 0037: '규칙찾기' 단원을 규칙 찾기 문제 (수열의 다음 수)로 바꿉니다.
-- - 지금은 0028에서 덧셈(add)으로 들어가 있어 규칙 찾기가 아니었습니다.
-- - 2학년 2학기 규칙찾기: 난이도 2 (시작 1~20, 간격 2~5, 예: 3, 5, 7, 9, ?)
-- - 4학년 1학기 규칙찾기: 난이도 3 (시작 10~50, 간격 5~10)
-- 0036 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

-- 먼저 문제 종류 허용 목록을 최신으로 맞춥니다 (0031 의 목록이 DB에 없을 수 있어서)
alter table public.curriculum_units drop constraint if exists curriculum_units_kind_check;
alter table public.curriculum_units add constraint curriculum_units_kind_check check (kind in (
  'add', 'sub', 'mul', 'div',
  'frac_add', 'frac_sub', 'frac_mul', 'frac_div',
  'dec_add', 'dec_sub', 'dec_mul', 'dec_div',
  'mixed', 'pattern', 'average', 'round', 'ratio', 'proportion',
  'frac_addsub', 'dec_addsub', 'dec_compare'
));

update public.curriculum_units
set kind = 'pattern', difficulty = 2
where grade = 2 and semester = 2 and ord = 3 and unit = '규칙찾기';

update public.curriculum_units
set kind = 'pattern', difficulty = 3
where grade = 4 and semester = 1 and ord = 3 and unit = '규칙찾기';
