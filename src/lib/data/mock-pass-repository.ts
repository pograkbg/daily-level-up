/**
 * 학년별 모의고사 통과 여부 (서버 전용). 본인 아이의 기록만 읽습니다 (RLS).
 */

import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface MockPasses {
  math: boolean;
  english: boolean;
}

export async function getMockPasses(grade: number): Promise<MockPasses> {
  const empty: MockPasses = { math: false, english: false };
  if (process.env.DATA_SOURCE !== "supabase") return empty;

  try {
    const supabase = await createSupabaseServerClient();
    const { data: child, error: childError } = await supabase.from("children").select("id").limit(1).maybeSingle();
    if (childError || !child) return empty;

    const { data, error } = await supabase.from("mock_passes").select("subject").eq("child_id", child.id).eq("grade", grade);
    if (error) throw error;

    const subjects = new Set((data ?? []).map((row) => row.subject));
    return { math: subjects.has("math"), english: subjects.has("english") };
  } catch (error) {
    console.error("[mock-pass] load failed:", error instanceof Error ? error.message : error);
    return empty;
  }
}
