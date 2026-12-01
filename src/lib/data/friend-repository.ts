/**
 * 친구 랭킹 (서버 전용). DB 함수 friend_ranking(0042)을 부릅니다.
 * 같은 학년의 아이만 나오고, 기본 기준은 이번 학년에 맞힌 문제 수입니다. 계정명은 가려서 보여 줍니다.
 */

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/game";

export interface FriendRow {
  childId: string;
  nickname: string;
  grade: number;
  /** 이번 학년에 맞힌 문제 수 */
  gradeCorrect: number;
  /** 이번 학년 정답률 (0~100 %) */
  gradeAccuracy: number;
  /** 이번 학년에 푼 문제 수 */
  gradeAnswered: number;
  /** 도감에 모은 캐릭터(곤충) 수 */
  collectionCount: number;
  totalStudyMs: number;
  accountMask: string;
}

export async function listFriendRanking(): Promise<ActionResult<FriendRow[]>> {
  if (process.env.DATA_SOURCE !== "supabase") {
    return { ok: true, data: [] };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("friend_ranking");
    if (error) return { ok: false, error: "친구 목록을 불러오지 못했어요." };
    const rows = (data ?? []) as {
      child_id: string;
      nickname: string;
      grade: number;
      grade_correct: number;
      grade_accuracy: number;
      grade_answered: number;
      collection_count: number;
      total_study_ms: number;
      account_mask: string;
    }[];
    return {
      ok: true,
      data: rows.map((r) => ({
        childId: r.child_id,
        nickname: r.nickname,
        grade: r.grade,
        gradeCorrect: Number(r.grade_correct),
        gradeAccuracy: Number(r.grade_accuracy),
        gradeAnswered: Number(r.grade_answered),
        collectionCount: Number(r.collection_count),
        totalStudyMs: Number(r.total_study_ms),
        accountMask: r.account_mask,
      })),
    };
  } catch {
    return { ok: false, error: "친구 목록을 불러오지 못했어요." };
  }
}
