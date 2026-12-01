/**
 * 배경음악 설정 (곤충 단계별)
 *
 * - 알: 음악 없음
 * - 애벌레: 1번 곡, 번데기: 2번 곡, 성충: 3번 곡
 * - 음악 파일은 public/audio 에 둡니다. 출처와 라이선스는 docs/MUSIC_CREDITS.md 에 적습니다.
 */

import type { InsectStage } from "@/lib/game/insect";

export const BGM_BY_STAGE: Record<InsectStage, string | null> = {
  egg: null,
  larva: "/audio/bgm-easy.ogg", // 1번 곡: Flowerbed Fields [Loop] (CC0)
  pupa: "/audio/bgm-mid.ogg", // 2번 곡: 4 Chiptunes (Adventure) 1. Stage 1 (CC0)
  adult: "/audio/bgm-hard.ogg", // 3번 곡: Overworld Theme (CC0)
};

/** 지금 곤충 단계의 배경음악 (알이면 없음) */
export function bgmForStage(stage: InsectStage): string | null {
  return BGM_BY_STAGE[stage];
}
