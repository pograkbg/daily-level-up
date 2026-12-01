import Link from "next/link";
import { redirect } from "next/navigation";
import { EarlyQuiz } from "@/components/early/EarlyQuiz";
import { hasChildProfile } from "@/lib/data/child-repository";
import { getDifficultyParams, listUnits, type CurriculumUnit } from "@/lib/data/curriculum-repository";
import type { EarlyItem } from "@/lib/data/early-repository";
import { getHomeData } from "@/lib/data/home-repository";
import { getSemesterProgress } from "@/lib/data/semester-repository";
import { buildCurriculumSet } from "@/lib/game/curriculum";
import { shuffle } from "@/lib/game/early";
import { MOCK_PASS_SCORE, semesterAt } from "@/lib/game/semester";

export const dynamic = "force-dynamic";

/** 수학 모의고사: 이번 학기 단원에서 랜덤 50문제. 열린 경우에만 풉니다. */
const MOCK_MATH_QUESTIONS = 50;
/** 모의고사 문제의 난이도 (연습과 같이 3으로 둡니다) */
const MOCK_DIFFICULTY = 3;

export default async function MathMockPage() {
  if (!(await hasChildProfile())) {
    redirect("/setup");
  }
  const { profile } = await getHomeData();
  if (profile.grade < 2) {
    redirect("/");
  }

  const progress = await getSemesterProgress();
  const semester = semesterAt().semester;

  if (!progress.mockOpen) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-8">
        <div className="rounded-[2rem] bg-white p-6 text-center shadow-xl">
          <p className="text-4xl" aria-hidden>
            🔒
          </p>
          <p className="mt-2 text-lg font-extrabold text-ink">아직 모의고사가 열리지 않았어요</p>
          <p className="mt-2 text-sm font-bold text-ink-soft">
            풀이 {progress.solved}문제 (필요 {progress.required}문제 이상) · 정답률 90% 이상이면 열려요.
          </p>
        </div>
        <Link href="/" className="text-center font-bold text-primary-dark underline">
          홈으로 가기
        </Link>
      </div>
    );
  }

  // 이번 학기 단원의 규칙을 모읍니다.
  const units = (await listUnits(profile.grade)).filter((u) => u.semester === semester);
  const withParams = (
    await Promise.all(
      units.map(async (unit: CurriculumUnit) => {
        const params = await getDifficultyParams(unit.kind, MOCK_DIFFICULTY);
        return params ? { unit, params } : null;
      }),
    )
  ).filter((x): x is { unit: CurriculumUnit; params: NonNullable<Awaited<ReturnType<typeof getDifficultyParams>>> } => x !== null);

  if (withParams.length === 0) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-8">
        <p className="rounded-2xl bg-white p-6 text-center font-bold text-ink">이번 학기 문제 규칙을 찾지 못했어요.</p>
        <Link href="/" className="text-center font-bold text-primary-dark underline">
          홈으로 가기
        </Link>
      </div>
    );
  }

  // 단원을 섞어 골고루 나오게 하고, 한 문제씩 만듭니다.
  const order = shuffle(withParams, Math.random);
  const items: EarlyItem[] = Array.from({ length: MOCK_MATH_QUESTIONS }, (_, i) => {
    const { unit, params } = order[i % order.length];
    const [p] = buildCurriculumSet(unit.kind, params, 1);
    return {
      key: `${i}-${p.prompt}`,
      problemId: null,
      kind: unit.kind,
      prompt: p.prompt,
      choices: p.choices,
      answer: p.answer,
    };
  });

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <EarlyQuiz
        title={`${profile.grade}학년 ${semester}학기 수학 모의고사`}
        subject="math"
        items={items}
        grade={profile.grade}
        exitHref="/"
        mockSubject="math"
        mockGrade={profile.grade}
        passScore={Math.ceil((items.length * MOCK_PASS_SCORE) / 100)}
      />
    </div>
  );
}
