"use server";

/**
 * 레벨업 모의고사 통과 기록 (서버 함수). 본인 아이의 기록만 저장됩니다 (RLS).
 * 학년·과목·학기마다 한 번만 저장합니다 (여러 번 통과해도 그대로).
 */

import { getHomeData } from "@/lib/data/home-repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { semesterAt } from "@/lib/game/semester";
import type { ActionResult } from "@/types/game";

export async function recordMockPassAction(subject: "math" | "english", grade: number): Promise<ActionResult<null>> {
  if ((subject !== "math" && subject !== "english") || !Number.isInteger(grade) || grade < 1 || grade > 6) {
    return { ok: false, error: "잘못된 요청이에요." };
  }
  if (process.env.DATA_SOURCE !== "supabase") return { ok: true, data: null };

  try {
    // 지금 학년의 모의고사만 기록합니다.
    const { profile } = await getHomeData();
    if (profile.grade !== grade) return { ok: false, error: "지금 학년의 모의고사만 기록할 수 있어요." };

    const semester = semesterAt().semester;
    const supabase = await createSupabaseServerClient();
    const { data: child, error: childError } = await supabase.from("children").select("id").limit(1).maybeSingle();
    if (childError || !child) return { ok: false, error: "아이 정보를 찾지 못했어요." };

    const { error } = await supabase.from("mock_passes").upsert(
      { child_id: child.id, grade, subject, semester },
      { onConflict: "child_id,grade,subject,semester", ignoreDuplicates: true },
    );
    if (error) throw error;
    return { ok: true, data: null };
  } catch (error) {
    console.error("[mock-pass] record failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "통과 기록을 저장하지 못했어요." };
  }
}
