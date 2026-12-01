import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { insectById } from "@/lib/game/insects";
import { INSECT_STAGE_LABEL, INSECT_STAGE_SIZE, insectRemaining, insectStageOf } from "@/lib/game/insect";
import type { InsectCharacter, PlayerProfile } from "@/types/game";

interface CharacterCardProps {
  profile: PlayerProfile;
  character: InsectCharacter;
}

/** 지금 키우는 곤충: 이름, 단계(알→애벌레→번데기→성충), 다음 단계까지 남은 문제 */
export function CharacterCard({ profile, character }: CharacterCardProps) {
  const info = insectById(character.id);
  const stage = insectStageOf(profile.insectCorrect);
  const remaining = insectRemaining(profile.insectCorrect);
  const percent =
    stage === "adult" ? 100 : Math.round(((profile.insectCorrect % INSECT_STAGE_SIZE) / INSECT_STAGE_SIZE) * 100);

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div
          aria-hidden
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-mint text-5xl shadow-inner"
        >
          {character.emoji}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-bold text-ink-soft">{profile.nickname}의 곤충</span>
          <h2 className="text-2xl font-extrabold text-ink">{character.name}</h2>
          <span className="rounded-full bg-lavender px-3 py-0.5 text-xs font-bold text-ink">{INSECT_STAGE_LABEL[stage]}</span>
        </div>
      </div>

      {info && (
        <ul className="flex flex-wrap gap-2 text-xs font-bold text-ink-soft">
          {info.features.map((f) => (
            <li key={f} className="rounded-full bg-white px-3 py-1 shadow-sm">
              {f}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-end justify-between">
          <span className="text-lg font-extrabold text-ink">{INSECT_STAGE_LABEL[stage]}</span>
          <span className="text-xs font-bold text-ink-soft">
            {stage === "adult" ? "성충이 됐어요. 모의고사를 통과하면 클리어!" : `다음 단계까지 ${remaining}문제`}
          </span>
        </div>
        <ProgressBar value={percent} label={`곤충 성장 진행률 ${percent}%`} colorClass="bg-xp" heightClass="h-2.5" />
      </div>

      <Link href="/forest" className="text-center text-sm font-bold text-primary-dark underline">
        🌳 배움의 숲 보기
      </Link>
    </Card>
  );
}
