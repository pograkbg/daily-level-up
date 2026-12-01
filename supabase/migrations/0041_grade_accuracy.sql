-- =====================================================================
-- 0041: 학년별 정답률 집계와 친구 랭킹 동점 기준 (정답률 → 공부 시간)
-- - grade_answered: 이번 학년에 푼 문제 수 (학년이 바뀌면 0부터)
-- - 친구 랭킹: 같은 학년, 맞힌 문제 수 → 정답률 → 공부 시간이 짧은 순
-- 0040 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

alter table public.children add column if not exists grade_answered integer not null default 0;

-- 답 하나가 저장될 때마다 호출됩니다 (맞았는지와 상관없이 푼 문제 수를 셉니다)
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
    grade_answered = case
      when grade_correct_grade = cur_grade then grade_answered + 1
      else 1
    end,
    grade_correct_grade = cur_grade
  where id = p_child_id;

  if one = 1 then
    perform public.try_clear_insect(p_child_id);
  end if;
end;
$$;

-- 친구 랭킹: 같은 학년, 맞힌 문제 수 → 정답률 → 공부 시간 순 (정답률은 0~100 %)
drop function if exists public.friend_ranking();

create or replace function public.friend_ranking()
returns table (
  child_id uuid,
  nickname text,
  grade integer,
  grade_correct integer,
  grade_accuracy integer,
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
    select r.child_id, r.nickname, r.grade, r.grade_correct, r.grade_accuracy, r.total_study_ms, r.account_mask
    from (
      select
        c.id as child_id,
        c.nickname::text as nickname,
        g.grade as grade,
        (case when c.grade_correct_grade = g.grade then c.grade_correct else 0 end)::integer as grade_correct,
        (case when c.grade_correct_grade = g.grade and c.grade_answered > 0
              then round(100.0 * c.grade_correct / c.grade_answered)
              else 0 end)::integer as grade_accuracy,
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
    order by r.grade_correct desc, r.grade_accuracy desc, r.total_study_ms asc;
end;
$$;

grant execute on function public.friend_ranking() to authenticated;
