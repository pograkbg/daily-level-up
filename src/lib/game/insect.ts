/**
 * 곤충 성장 규칙 (순수 함수, 서버·화면 공용).
 * - 곤충은 아이가 맞힌 문제 수로 자랍니다. 곤충을 새로 고르면 0부터 다시 셉니다.
 * - 단계: 알 → 애벌레 → 번데기 → 성충 (각 600문제, 성충은 1,800문제 이상).
 * - 클리어: 성충이 된 뒤 이번 학기 수학 모의고사와 영어 모의고사를 모두 통과.
 */

import type { MockPasses, MockSemester } from "@/lib/game/mock-passes";

export const INSECT_STAGE_SIZE = 600;
export const INSECT_ADULT_CORRECT = INSECT_STAGE_SIZE * 3;

export type InsectStage = "egg" | "larva" | "pupa" | "adult";

export const INSECT_STAGE_LABEL: Record<InsectStage, string> = {
  egg: "알",
  larva: "애벌레",
  pupa: "번데기",
  adult: "성충",
};

/** 맞힌 문제 수 → 곤충 단계 */
export function insectStageOf(correct: number): InsectStage {
  if (correct >= INSECT_ADULT_CORRECT) return "adult";
  if (correct >= INSECT_STAGE_SIZE * 2) return "pupa";
  if (correct >= INSECT_STAGE_SIZE) return "larva";
  return "egg";
}

/** 다음 단계까지 남은 문제 수 (성충이면 0) */
export function insectRemaining(correct: number): number {
  if (correct >= INSECT_ADULT_CORRECT) return 0;
  const next = (Math.floor(correct / INSECT_STAGE_SIZE) + 1) * INSECT_STAGE_SIZE;
  return next - correct;
}

/** 곤충 클리어 조건: 성충 + 이번 학기 수학·영어 모의고사 통과 */
export function canClearInsect(correct: number, passes: MockPasses, semester: MockSemester): boolean {
  return insectStageOf(correct) === "adult" && passes.math[semester] && passes.english[semester];
}
