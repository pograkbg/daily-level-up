import Link from "next/link";
import { redirect } from "next/navigation";
import { hasChildProfile } from "@/lib/data/child-repository";
import { getHomeData } from "@/lib/data/home-repository";
import { courseGrade } from "@/lib/game/grade";
import { semesterAt } from "@/lib/game/semester";

export const dynamic = "force-dynamic";

/** 오늘의 영어 단원 연습: 단어 퀴즈와 말하기 중 고릅니다. (수학 단원 연습과 같은 방식, 10문제씩) */
export default async function EnglishPracticePage() {
  if (!(await hasChildProfile())) {
    redirect("/setup");
  }
  const { profile } = await getHomeData();
  if (profile.grade < 2) {
    redirect("/");
  }
  const course = courseGrade(profile.grade, profile.approvedGrade);
  const semester = semesterAt().semester;

  const modes = [
    { href: "/english-practice/word", emoji: "📖", title: "단어 퀴즈", detail: "뜻을 골라 맞혀요" },
    { href: "/english-practice/speak", emoji: "🎤", title: "말하기", detail: "뜻을 보고 단어를 말해요" },
    { href: "/english-practice/speak?mode=read", emoji: "🔊", title: "발음 연습", detail: "스펠링과 발음기호를 보고 읽어요" },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <nav className="flex items-center justify-between gap-3">
        <Link href="/" className="flex min-h-12 items-center rounded-full bg-white px-5 font-bold text-ink shadow-md">
          ← 홈으로
        </Link>
      </nav>
      <h1 className="text-2xl font-extrabold text-ink">
        {course}학년 {semester}학기 영어 단원 연습
      </h1>
      <p className="font-bold text-ink-soft">고르면 10문제를 풀어요.</p>
      <ul className="flex flex-col gap-3">
        {modes.map((m) => (
          <li key={m.href}>
            <Link
              href={m.href}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 font-bold text-ink shadow-md"
            >
              <span className="flex items-center gap-3">
                <span className="text-3xl" aria-hidden>
                  {m.emoji}
                </span>
                <span className="text-lg">{m.title}</span>
              </span>
              <span className="text-sm text-ink-soft">{m.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
