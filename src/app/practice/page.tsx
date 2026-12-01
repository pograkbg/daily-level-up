import Link from "next/link";
import { redirect } from "next/navigation";
import { EarlyQuiz } from "@/components/early/EarlyQuiz";
import { hasChildProfile } from "@/lib/data/child-repository";
import { getDifficultyParams, getUnit, listUnits } from "@/lib/data/curriculum-repository";
import { getHomeData } from "@/lib/data/home-repository";
import type { EarlyItem } from "@/lib/data/early-repository";
import { buildCurriculumSet } from "@/lib/game/curriculum";
import { courseGrade } from "@/lib/game/grade";
import { semesterAt } from "@/lib/game/semester";

export const dynamic = "force-dynamic";

/** 연습 한 번에 나오는 문제 수. 난이도는 단원마다 DB에 있습니다 (curriculum_units.difficulty). */
const PRACTICE_COUNT = 10;

/** 오늘의 단원 연습: 단원을 고르고 DB 규칙으로 만든 문제 10개를 풉니다. */
export default async function PracticePage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  if (!(await hasChildProfile())) {
    redirect("/setup");
  }
  const { profile } = await getHomeData();
  if (profile.grade < 1) {
    redirect("/early");
  }
  // 다음 학년 과정을 열었으면 그 학년의 단원을 보여 줍니다.
  const course = courseGrade(profile.grade, profile.approvedGrade);

  const { unit: unitParam } = await searchParams;
  // 지금 학기의 단원만 보여 줍니다 (1학기 단원은 2학기에 보이지 않습니다).
  const semester = semesterAt().semester;
  const units = (await listUnits(course)).filter((u) => u.semester === semester);

  if (!unitParam) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
        <nav className="flex items-center justify-between gap-3">
          <Link href="/" className="flex min-h-12 items-center rounded-full bg-white px-5 font-bold text-ink shadow-md">
            ← 홈으로
          </Link>
        </nav>
        <h1 className="text-2xl font-extrabold text-ink">
          {course}학년 {semester}학기 단원 연습
        </h1>
        <p className="font-bold text-ink-soft">단원을 고르면 문제 10개를 풀어요.</p>
        <ul className="flex flex-col gap-3">
          {units.map((u) => (
            <li key={u.id}>
              <Link
                href={`/practice?unit=${u.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 font-bold text-ink shadow-md"
              >
                <span>
                  <span className="text-sm text-ink-soft">{u.semester}학기</span>
                  <span className="block text-lg">{u.unit}</span>
                </span>
                <span className="text-sm text-ink-soft">{u.field}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const unit = await getUnit(Number(unitParam));
  if (!unit || unit.grade !== course || unit.semester !== semester) {
    redirect("/practice");
  }

  const params = await getDifficultyParams(unit.kind, unit.difficulty);
  if (!params) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-8">
        <p className="rounded-2xl bg-white p-6 text-center font-bold text-ink">이 단원의 문제 규칙을 찾지 못했어요.</p>
        <Link href="/practice" className="text-center font-bold text-primary-dark underline">
          다른 단원 고르기
        </Link>
      </div>
    );
  }

  const set = buildCurriculumSet(unit.kind, params, PRACTICE_COUNT);
  const items: EarlyItem[] = set.map((p, i) => ({
    key: `${i}-${p.prompt}`,
    problemId: null,
    kind: unit.kind,
    prompt: p.prompt,
    choices: p.choices,
    answer: p.answer,
  }));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <EarlyQuiz title={`${unit.grade}학년 ${unit.semester}학기 · ${unit.unit}`} subject="math" items={items} grade={profile.grade} exitHref="/" />
    </div>
  );
}
