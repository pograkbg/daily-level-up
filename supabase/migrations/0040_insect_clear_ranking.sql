-- =====================================================================
-- 0040: 곤충 클리어 · 새 곤충 고르기 · 영어 퀴즈 집계 · 학년별 친구 랭킹
-- - 옛 캐릭터 성장(총 경험치 기반)은 끕니다 (grow_character 는 아무것도 하지 않습니다).
-- - 곤충이 성충(맞힌 1,800문제 이상)이 되고 이번 학기 수학·영어 모의고사를 모두 통과하면 클리어:
--   도감에 쌓이고, 새 곤충을 고를 수 있게 됩니다.
-- - 새 곤충을 고르면 곤충 카운터(insect_correct)를 0으로 돌립니다.
-- - 영어 퀴즈 답(English quiz)도 맞힌 문제로 셉니다.
-- - 친구 랭킹: 같은 학년끼리, 학년 누적 맞힌 문제 수 기준 (동점이면 공부 시간이 짧은 쪽).
-- 0039 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

-- 1) 옛 성장 끄기 (호출은 그대로 두고 아무 일도 하지 않게 합니다)
create or replace function public.grow_character(p_child_id uuid, p_gain integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  return;
end;
$$;

-- 2) 클리어 확인: 성충 + 이번 학기 수학·영어 모의고사 통과 → 도감 추가 + 새 곤충 고르기 열림
create or replace function public.try_clear_insect(p_child_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.children%rowtype;
  cur_grade integer;
  seoul_month integer;
  sem integer;
  passed integer;
begin
  select * into c from public.children where id = p_child_id;
  if not found or c.pending_new_character then
    return;
  end if;
  if c.insect_correct < 1800 then
    return;
  end if;

  cur_grade := public.current_grade_of(c);
  seoul_month := extract(month from (now() at time zone 'Asia/Seoul'))::integer;
  sem := case when seoul_month between 3 and 8 then 1 else 2 end;

  select count(*) into passed
  from public.mock_passes mp
  where mp.child_id = p_child_id and mp.grade = cur_grade and mp.semester = sem
    and mp.subject in ('math', 'english');
  if passed < 2 then
    return;
  end if;

  insert into public.child_collection (child_id, insect_id)
  values (p_child_id, c.character_id)
  on conflict (child_id, insect_id) do nothing;

  update public.children set pending_new_character = true where id = p_child_id;
end;
$$;

-- 3) 맞힌 문제 집계 함수가 클리어도 확인합니다 (0039 함수를 바꿉니다)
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

  if one = 1 then
    perform public.try_clear_insect(p_child_id);
  end if;
end;
$$;

-- 4) 모의고사 통과가 저장되면 클리어를 다시 확인합니다
create or replace function public.trg_mock_pass_clear()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.try_clear_insect(new.child_id);
  return new;
end;
$$;

drop trigger if exists mock_pass_clear on public.mock_passes;
create trigger mock_pass_clear
  after insert on public.mock_passes
  for each row execute function public.trg_mock_pass_clear();

-- 5) 영어 퀴즈 답이 채점되면 맞힌 문제로 셉니다 (답이 처음 기록될 때 한 번만)
create or replace function public.trg_english_answer_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  child uuid;
begin
  select s.child_id into child from public.english_quiz_sessions s where s.id = new.session_id;
  if child is not null then
    perform public.add_correct_for_child(child, new.correct);
  end if;
  return new;
end;
$$;

drop trigger if exists english_answer_progress on public.english_quiz_items;
create trigger english_answer_progress
  after update of answered_choice on public.english_quiz_items
  for each row
  when (old.answered_choice is null and new.answered_choice is not null)
  execute function public.trg_english_answer_progress();

-- 6) 새 곤충 고르기: 곤충 카운터를 0으로 돌립니다
create or replace function public.choose_new_character(p_child_id uuid, p_insect text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.children%rowtype;
begin
  perform public.assert_child_owner(p_child_id);
  select * into c from public.children where id = p_child_id for update;
  if not c.pending_new_character then
    raise exception 'not_pending';
  end if;
  if p_insect not in ('honeybee', 'mantis', 'grasshopper', 'cicada', 'ladybug', 'butterfly', 'dragonfly', 'ant') then
    raise exception 'invalid_insect';
  end if;
  if exists (select 1 from public.child_collection where child_id = p_child_id and insect_id = p_insect) then
    raise exception 'already_grown';
  end if;

  update public.children
  set character_id = p_insect, char_xp = 0, insect_correct = 0, pending_new_character = false
  where id = p_child_id;
end;
$$;

-- 7) 친구 랭킹: 같은 학년끼리 학년 누적 맞힌 문제 수 기준
drop function if exists public.friend_ranking();

create or replace function public.friend_ranking()
returns table (
  child_id uuid,
  nickname text,
  grade integer,
  grade_correct integer,
  total_study_ms bigint,
  account_mask text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me_grade integer;
begin
  -- 호출한 사람이 승인되고 중지되지 않은 계정일 때만 목록을 줍니다.
  if not exists (
    select 1 from public.account_approvals a
    where a.user_id = (select auth.uid()) and a.approved and not a.suspended
  ) then
    raise exception 'not_allowed';
  end if;

  select public.current_grade_of(c) into me_grade
  from public.children c
  where c.parent_id = (select auth.uid())
  limit 1;
  if me_grade is null then
    return;
  end if;

  return query
    select r.child_id, r.nickname, r.grade, r.grade_correct, r.total_study_ms, r.account_mask
    from (
    select
      c.id as child_id,
      c.nickname::text as nickname,
      g.grade as grade,
      (case when c.grade_correct_grade = g.grade then c.grade_correct else 0 end)::integer as grade_correct,
      (
        coalesce((
          select sum(ans.elapsed_ms) from public.mission_answers ans
          join public.daily_missions m on m.id = ans.mission_id
          where m.child_id = c.id
        ), 0)
        + coalesce((
          select sum(i.elapsed_ms) from public.english_quiz_items i
          join public.english_quiz_sessions s on s.id = i.session_id
          where s.child_id = c.id
        ), 0)
        + coalesce((
          select sum(e.elapsed_ms) from public.early_attempts e
          where e.child_id = c.id
        ), 0)
      )::bigint as total_study_ms,
      (left(split_part(u.email::text, '@', 1), 3) || '***')::text as account_mask
    from public.children c
    join auth.users u on u.id = c.parent_id
    join public.account_approvals a on a.user_id = c.parent_id
    cross join lateral (select public.current_grade_of(c) as grade) g
    where a.approved and not a.suspended
      and g.grade = me_grade
    ) r
    order by r.grade_correct desc, r.total_study_ms asc;
end;
$$;

grant execute on function public.friend_ranking() to authenticated;
