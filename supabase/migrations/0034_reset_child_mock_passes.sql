-- =====================================================================
-- 0034: 아이 데이터 초기화에 유아·1학년·단어 기록과 모의고사 통과 기록 포함
-- - 0016 의 admin_reset_child 를 다시 만듭니다 (나머지 내용은 같습니다).
-- - 추가로 지우는 것: early_attempts (단어·놀이 기록, 학기 진도에 쓰임), mock_passes (모의고사 통과)
-- 0033 까지 실행한 뒤, SQL Editor 에 붙여넣고 Run 하세요.
-- =====================================================================

create or replace function public.admin_reset_child(p_child_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;
  if not exists (select 1 from public.children where id = p_child_id) then
    raise exception 'child_not_found';
  end if;

  delete from public.daily_missions where child_id = p_child_id;
  delete from public.english_quiz_sessions where child_id = p_child_id;
  delete from public.english_progress where child_id = p_child_id;
  delete from public.child_collection where child_id = p_child_id;
  delete from public.study_logs where child_id = p_child_id;
  delete from public.early_attempts where child_id = p_child_id;
  delete from public.mock_passes where child_id = p_child_id;

  update public.children set
    study_progress = default,
    total_xp = 0,
    char_xp = 0,
    coins = 0,
    streak_days = 0,
    last_study_date = null,
    character_id = 'honeybee',
    pending_new_character = false,
    next_grade_approved = false,
    english_max_level = 1,
    english_manual_max = 0,
    practice_mode = default,
    practice_bands = default
  where id = p_child_id;
end;
$$;
