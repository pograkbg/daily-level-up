/**
 * 학년·학기별 모의고사 통과 여부 읽기 (서버 전용). 본인 아이의 기록만 읽습니다 (RLS).
 */

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EMPTY_MOCK_PASSES, type MockPasses } from "@/lib/game/mock-passes";

export async function getMockPasses(grade: number): Promise<MockPasses> {
  if (process.env.DATA_SOURCE !== "supabase") return EMPTY_MOCK_PASSES;

  try {
    const supabase = await createSupabaseServerClient();
    const { data: child, error: childError } = await supabase.from("children").select("id").limit(1).maybeSingle();
    if (childError || !child) return EMPTY_MOCK_PASSES;

    const { data, error } = await supabase
      .from("mock_passes")
      .select("subject, semester")
      .eq("child_id", child.id)
      .eq("grade", grade);
    if (error) throw error;

    const passes: MockPasses = { math: { 1: false, 2: false }, english: { 1: false, 2: false } };
    for (const row of data ?? []) {
      const semester = row.semester === 2 ? 2 : 1;
      if (row.subject === "math") passes.math[semester] = true;
      if (row.subject === "english") passes.english[semester] = true;
    }
    return passes;
  } catch (error) {
    console.error("[mock-pass] load failed:", error instanceof Error ? error.message : error);
    return EMPTY_MOCK_PASSES;
  }
}
