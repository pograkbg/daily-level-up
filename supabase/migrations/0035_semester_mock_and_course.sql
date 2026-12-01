-- =====================================================================
-- 0035: 학기마다 모의고사 + 다음 학년 과정 열기
-- - mock_passes 에 학기(semester) 를 더합니다. 기존 기록은 1학기로 채웁니다.
-- - children.approved_grade: 보호자가 다음 학년 과정을 연 학년 (학년은 바꾸지 않습니다).
-- - approve_next_grade: 레벨 15 완료 + 그 학년의 수학·영어 1학기·2학기 모의고사 통과(4개)를 모두 확인합니다.
-- 0033, 0034 를 먼저 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

-- 1) 모의고사 통과: 학기별
alter table public.mock_passes add column if not exists semester smallint;
update public.mock_passes set semester = 1 where semester is null;
alter table public.mock_passes alter column semester set not null;
alter table public.mock_passes drop constraint if exists mock_passes_semester_check;
alter table public.mock_passes add constraint mock_passes_semester_check check (semester in (1, 2));
alter table public.mock_passes drop constraint if exists mock_passes_child_id_grade_subject_key;
alter table public.mock_passes drop constraint if exists mock_passes_child_grade_subject_semester_key;
alter table public.mock_passes add constraint mock_passes_child_grade_subject_semester_key
  unique (child_id, grade, subject, semester);

-- 2) 다음 학년 과정을 연 학년
alter table public.children add column if not exists approved_grade smallint;

-- 3) 다음 학년 과정 열기 (서버에서도 확인)
create or replace function public.approve_next_grade(p_child_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.children%rowtype;
  op text;
  seoul_now timestamp := now() at time zone 'Asia/Seoul';
  school_year integer;
  cur_grade integer;
  passed integer;
begin
  perform public.assert_child_owner(p_child_id);
  select * into c from public.children where id = p_child_id;

  foreach op in array array['+', '-', '×', '÷'] loop
    if not ((c.study_progress -> op ->> 'level')::integer >= 15
            and (c.study_progress -> op ->> 'xp')::integer >= 250) then
      raise exception 'grade_not_cleared';
    end if;
  end loop;

  -- 지금 학년: 3월 기준 학년도로 계산 (앱의 currentGrade 와 같은 규칙)
  school_year := extract(year from seoul_now)::integer
    - case when extract(month from seoul_now) < 3 then 1 else 0 end;
  cur_grade := least(6, c.grade + greatest(0, school_year - c.grade_year));

  -- 그 학년의 수학·영어 1학기·2학기 모의고사 모두 통과 (4개)
  select count(*) into passed
  from public.mock_passes mp
  where mp.child_id = p_child_id and mp.grade = cur_grade;
  if passed < 4 then
    raise exception 'mock_not_passed';
  end if;

  update public.children
  set next_grade_approved = true, approved_grade = cur_grade
  where id = p_child_id;
end;
$$;
