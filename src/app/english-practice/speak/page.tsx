import Link from "next/link";
import { redirect } from "next/navigation";
import { SpeakQuiz } from "@/components/english/SpeakQuiz";
import { hasChildProfile } from "@/lib/data/child-repository";
import { getHomeData } from "@/lib/data/home-repository";
import { loadWordQuiz } from "@/lib/data/word-quiz-repository";
import { courseGrade } from "@/lib/game/grade";
import { semesterAt } from "@/lib/game/semester";

export const dynamic = "force-dynamic";

const PRACTICE_WORDS = 10;

/**
 * 영어 단원 연습 · 말하기 (이번 학기 단어 10개).
 * mode=read: 한글 뜻과 스펠링·발음기호를 보고 읽기 (발음 연습). 그 밖에는 뜻만 보고 말하기.
 */
export default async function EnglishPracticeSpeakPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  if (!(await hasChildProfile())) {
    redirect("/setup");
  }
  const { profile } = await getHomeData();
  if (profile.grade < 2) {
    redirect("/");
  }
  const { mode } = await searchParams;
  const showSpelling = mode === "read";

  const course = courseGrade(profile.grade, profile.approvedGrade);
  const semester = semesterAt().semester;
  const words = await loadWordQuiz(course, semester, PRACTICE_WORDS);

  if (words.length === 0) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-8">
        <p className="rounded-2xl bg-white p-6 text-center font-bold text-ink">아직 이 학기의 단어가 없어요.</p>
        <Link href="/english-practice" className="text-center font-bold text-primary-dark underline">
          다른 연습 고르기
        </Link>
      </div>
    );
  }

  const items = words.map((w) => ({ key: w.key, word: w.prompt, meaning: w.answer }));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <SpeakQuiz
        title={`${course}학년 ${semester}학기 ${showSpelling ? "발음 연습" : "말하기"}`}
        items={items}
        exitHref="/english-practice"
        showSpelling={showSpelling}
      />
    </div>
  );
}
