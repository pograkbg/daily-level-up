import { redirect } from "next/navigation";
import { MissionScreen } from "@/components/mission/MissionScreen";
import { FitToHeight } from "@/components/ui/FitToHeight";
import { hasChildProfile } from "@/lib/data/child-repository";
import { getHomeData } from "@/lib/data/home-repository";
import { getMissionView } from "@/lib/data/mission-repository";
import { insectStageOf } from "@/lib/game/insect";
import { bgmForStage } from "@/lib/game/music";

// 답을 제출할 때마다 최신 상태를 보여야 하므로 요청마다 새로 그립니다.
export const dynamic = "force-dynamic";

/** 오늘의 수학 미션 화면 */
export default async function MissionPage() {
  if (!(await hasChildProfile())) {
    redirect("/setup");
  }
  const [view, home] = await Promise.all([getMissionView(), getHomeData()]);
  // 배경음악은 지금 곤충 단계에 맞춥니다 (알: 없음, 애벌레·번데기·성충: 1~3번 곡)
  const bgmSrc = bgmForStage(insectStageOf(home.profile.insectCorrect));
  return (
    <FitToHeight>
      <MissionScreen initialView={view} bgmSrc={bgmSrc} />
    </FitToHeight>
  );
}
