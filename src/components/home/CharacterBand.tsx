import { Fragment } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { InsectGlyph } from "@/components/ui/InsectGlyph";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { INSECT_STAGE_LABEL, INSECT_STAGE_SIZE, insectRemaining, insectStageOf, type InsectStage } from "@/lib/game/insect";
import type { InsectCharacter, PlayerProfile } from "@/types/game";

interface CharacterBandProps {
  profile: PlayerProfile;
  character: InsectCharacter;
}

/** 곤충 성장 네 칸: 알 → 애벌레 → 번데기 → 성충 (각 600문제) */
const STAGES: { stage: InsectStage; emoji: string }[] = [
  { stage: "egg", emoji: "🥚" },
  { stage: "larva", emoji: "🐛" },
  { stage: "pupa", emoji: "🧶" },
  { stage: "adult", emoji: "🦋" },
];

/** 지금 단계까지 칸이 채워지고, 현재 단계는 테두리로 표시됩니다. */
function StageTrack({ stage }: { stage: InsectStage }) {
  const currentIndex = STAGES.findIndex((s) => s.stage === stage);
  return (
    <div className="flex items-center gap-1 sm:gap-1.5">
      {STAGES.map((s, i) => {
        const reached = i <= currentIndex;
        const current = i === currentIndex;
        return (
          <Fragment key={s.stage}>
            {i > 0 && <span className={`mt-3 h-1.5 w-2 shrink-0 rounded-full sm:mt-4 sm:w-4 ${reached ? "bg-xp" : "bg-ink/10"}`} />}
            <span className="flex flex-col items-center gap-0.5">
              <span
                aria-hidden
                className={`flex h-7 w-7 items-center justify-center rounded-full text-sm sm:h-9 sm:w-9 sm:text-lg ${
                  reached ? "bg-mint" : "bg-ink/5 grayscale"
                } ${current ? "ring-4 ring-primary/50" : ""}`}
              >
                {s.emoji}
              </span>
              <span className={`whitespace-nowrap text-xs font-bold sm:text-base ${current ? "text-ink" : "text-ink-soft"}`}>
                {INSECT_STAGE_LABEL[s.stage]}
              </span>
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}

/**
 * 지금 키우는 곤충 띠 (대시보드 맨 위). 두 칸 구조는 수학·영어 카드와 같습니다.
 * 왼쪽 절반: 곤충 · 이름 · 단계
 * 오른쪽 절반: 단계와 맞힌 문제 막대 | 배움의 숲 버튼
 */
export function CharacterBand({ profile, character }: CharacterBandProps) {
  const stage = insectStageOf(profile.insectCorrect);
  const remaining = insectRemaining(profile.insectCorrect);
  const percent =
    stage === "adult" ? 100 : Math.round(((profile.insectCorrect % INSECT_STAGE_SIZE) / INSECT_STAGE_SIZE) * 100);

  return (
    <Card className="flex flex-col gap-2 py-1 md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.75fr)] md:items-center md:gap-6 md:py-3 [@media(max-height:860px)]:py-1">
      <div className="flex min-w-0 items-center gap-4">
        <div
          aria-hidden
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-mint text-4xl shadow-inner sm:h-24 sm:w-24 sm:text-6xl [@media(max-height:860px)]:h-16 [@media(max-height:860px)]:w-16 [@media(max-height:860px)]:text-4xl"
        >
          <InsectGlyph icon={character.emoji} className="h-12 w-12 text-4xl sm:h-20 sm:w-20 sm:text-6xl" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="shrink-0 text-sm font-bold text-ink-soft">{profile.nickname}의 곤충</span>
            <span className="truncate text-xl font-extrabold text-ink">{character.name}</span>
          </div>
          <StageTrack stage={stage} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5 md:-translate-x-[76px]">
        <div className="flex items-center justify-center text-sm font-bold text-ink">
          <span className="whitespace-nowrap rounded-full bg-peach px-3 py-0.5">{INSECT_STAGE_LABEL[stage]} · 맞힌 문제 {profile.insectCorrect}</span>
        </div>
        <div className="relative">
          <ProgressBar value={percent} label={`곤충 성장 진행률 ${percent}%`} colorClass="bg-xp" heightClass="h-6" />
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-base font-extrabold text-ink">
            {stage === "adult" ? "성충! 모의고사를 통과하면 클리어" : `다음 단계까지 ${remaining}문제`}
          </span>
        </div>
      </div>

      <Link
        href="/forest"
        className="flex min-h-24 w-full items-center justify-center gap-3 rounded-3xl bg-butter px-6 py-4 text-xl font-extrabold text-ink shadow-[0_6px_0_0_#e8d88a] transition duration-100 active:translate-y-1 sm:text-2xl [@media(max-height:860px)]:min-h-16 [@media(max-height:860px)]:py-2"
      >
        🌳 배움의 숲 가기
      </Link>
    </Card>
  );
}
