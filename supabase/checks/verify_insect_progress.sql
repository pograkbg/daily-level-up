-- =====================================================================
-- 검증: 답 한 개를 넣었을 때 곤충 단계·학년 누적·정답률이 올라가는지 확인
-- - begin ... rollback 으로 감싸서, 실행 후 데이터는 남지 않습니다 (테스트 행도 롤백됨).
-- - Supabase SQL Editor 에 붙여넣고 Run 하세요. 결과 창의 "before" 와 "after" 를 비교합니다.
-- - 아이가 여러 명이면 맨 아래 where 로 아이를 고르세요 (지금은 첫 번째 아이).
-- 0039 ~ 0041 을 실행한 뒤 사용하세요.
-- =====================================================================

begin;

-- 0) 검증할 아이 (첫 번째 아이)
create temp table if not exists _probe_child on commit drop as
select id from public.children limit 1;

-- 1) 지금 값 (before)
select 'before' as step,
       c.id, c.nickname, c.grade, c.grade_year,
       public.current_grade_of(c) as current_grade,
       c.insect_correct, c.grade_correct, c.grade_answered, c.grade_correct_grade
from public.children c
where c.id = (select id from _probe_child);

-- 2) 테스트 답 한 개 (맞힘): 유아·1학년·단원 연습·모의고사 답 경로 (early_attempts)
insert into public.early_attempts (child_id, kind, input, correct, elapsed_ms)
select id, 'add', 'probe', true, 1000 from _probe_child;

-- 3) 값 다시 보기 (after): insect_correct +1, grade_answered +1, grade_correct +1 이어야 합니다
select 'after_early_correct' as step,
       c.insect_correct, c.grade_correct, c.grade_answered,
       round(100.0 * c.grade_correct / nullif(c.grade_answered, 0)) as accuracy_percent
from public.children c
where c.id = (select id from _probe_child);

-- 4) 테스트 답 한 개 (틀림): 맞힌 수는 그대로, 푼 문제 수만 +1 이어야 합니다
insert into public.early_attempts (child_id, kind, input, correct, elapsed_ms)
select id, 'add', 'probe', false, 1000 from _probe_child;

select 'after_early_wrong' as step,
       c.insect_correct, c.grade_correct, c.grade_answered,
       round(100.0 * c.grade_correct / nullif(c.grade_answered, 0)) as accuracy_percent
from public.children c
where c.id = (select id from _probe_child);

-- 5) 영어 퀴즈 경로: 아직 답하지 않은 영어 퀴즈 문항이 있으면, 정답으로 채점합니다
with pending as (
  select i.id, i.word_id
  from public.english_quiz_items i
  join public.english_quiz_sessions s on s.id = i.session_id
  where s.child_id = (select id from _probe_child) and i.answered_choice is null
  limit 1
)
update public.english_quiz_items i
set answered_choice = p.word_id, correct = true, elapsed_ms = 1000
from pending p
where i.id = p.id;

select 'after_english_correct' as step,
       c.insect_correct, c.grade_correct, c.grade_answered
from public.children c
where c.id = (select id from _probe_child);

-- 6) 되돌리기: 여기서 모든 테스트 변경이 취소됩니다
rollback;
