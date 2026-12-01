-- =====================================================================
-- 0039: 곤충 성장과 학년별 누적 경험치 (맞힌 문제 수 기준)
-- - insect_correct: 지금 키우는 곤충이 맞힌 문제 수 (곤충을 새로 고르면 0으로 돌립니다, 앱에서 처리)
-- - grade_correct: 이번 학년에 맞힌 문제 수 (학년이 바뀌면 0부터)
-- - 맞힌 문제는 미션 답과 유아·1학년·단원 연습·모의고사 답에서 자동으로 셉니다.
-- - 영어 퀴즈·단어 퀴즈 답은 다음 단계에서 연결합니다.
-- 0038 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

alter table public.children add column if not exists insect_correct integer not null default 0;
alter table public.children add column if not exists grade_correct integer not null default 0;
alter table public.children add column if not exists grade_correct_grade smallint;

-- 지금 학년: 3월 기준 학년도 (앱의 currentGrade 와 같은 규칙)
create or replace function public.current_grade_of(c public.children)
returns integer
language sql
stable
set search_path = ''
as $$
  select least(6, c.grade + greatest(0, (
      extract(year from (now() at time zone 'Asia/Seoul'))::integer
      - case when extract(month from (now() at time zone 'Asia/Seoul')) < 3 then 1 else 0 end
    ) - c.grade_year))
$$;

-- 맞힌 문제 한 개를 아이에게 더합니다 (곤충 성장 + 학년 누적)
create or replace function public.add_correct_for_child(p_child_id uuid, p_correct boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.children%rowtype;
  cur_grade integer;
  one integer := case when p_correct then 1 else 0 end;
begin
  select * into c from public.children where id = p_child_id;
  if not found then
    return;
  end if;
  cur_grade := public.current_grade_of(c);

  update public.children set
    insect_correct = insect_correct + one,
    grade_correct = case
      when grade_correct_grade = cur_grade then grade_correct + one
      else one
    end,
    grade_correct_grade = cur_grade
  where id = p_child_id;
end;
$$;

-- 미션 답이 저장되면: 미션 → 아이
create or replace function public.trg_mission_answer_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  child uuid;
begin
  select m.child_id into child from public.daily_missions m where m.id = new.mission_id;
  if child is not null then
    perform public.add_correct_for_child(child, new.is_correct);
  end if;
  return new;
end;
$$;

drop trigger if exists mission_answer_progress on public.mission_answers;
create trigger mission_answer_progress
  after insert on public.mission_answers
  for each row execute function public.trg_mission_answer_progress();

-- 유아·1학년·단원 연습·모의고사 답이 저장되면: 아이에게 바로 더합니다
create or replace function public.trg_early_attempt_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.add_correct_for_child(new.child_id, new.correct);
  return new;
end;
$$;

drop trigger if exists early_attempt_progress on public.early_attempts;
create trigger early_attempt_progress
  after insert on public.early_attempts
  for each row execute function public.trg_early_attempt_progress();

-- 함수 실행 권한은 로그인한 사용자가 아니라 트리거만 씁니다 (직접 호출 막기)
revoke all on function public.add_correct_for_child(uuid, boolean) from public, anon, authenticated;
revoke all on function public.current_grade_of(public.children) from public, anon, authenticated;
