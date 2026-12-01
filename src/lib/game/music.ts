/**
 * 배경음악 설정 (곤충 단계별)
 *
 * - 알: 잔잔한 곡 (JRPG Music Pack #4 [Calm])
 * - 애벌레: 1번 곡, 번데기: 2번 곡, 성충: 3번 곡
 * - 음악 파일은 public/audio 에 둡니다. 출처와 라이선스는 docs/MUSIC_CREDITS.md 에 적습니다.
 */

import type { InsectStage } from "@/lib/game/insect";

export const BGM_BY_STAGE: Record<InsectStage, string | null> = {
  egg: "/audio/bgm-egg.ogg", // 알: Calm1 - A Place I Call Home (Juhani Junkala, CC0)
  larva: "/audio/bgm-easy.ogg", // 1번 곡: Flowerbed Fields [Loop] (CC0)
  pupa: "/audio/bgm-mid.ogg", // 2번 곡: 4 Chiptunes (Adventure) 1. Stage 1 (CC0)
  adult: "/audio/bgm-hard.ogg", // 3번 곡: Overworld Theme (CC0)
};

/** 지금 곤충 단계의 배경음악 (알이면 없음) */
export function bgmForStage(stage: InsectStage): string | null {
  return BGM_BY_STAGE[stage];
}

/**
 * 곡마다 음량 배율 (0~1). 곡마다 원래 크기가 달라서 맞춥니다.
 * 측정(평균 음량): 번데기 곡이 가장 커서 0.5배, 알 곡은 0.85배, 나머지는 그대로입니다.
 * 음량은 1배를 넘게 올릴 수 없어서, 작은 곡은 줄이지 않고 그대로 둡니다.
 */
const BGM_GAIN: Record<string, number> = {
  "/audio/bgm-egg.ogg": 0.85,
  "/audio/bgm-easy.ogg": 1,
  "/audio/bgm-mid.ogg": 0.5,
  "/audio/bgm-hard.ogg": 1,
};

/** 곡의 음량 배율 (목록에 없으면 1) */
export function bgmGainFor(src: string | null): number {
  return src ? (BGM_GAIN[src] ?? 1) : 1;
}
