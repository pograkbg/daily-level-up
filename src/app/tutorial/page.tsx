import Link from "next/link";
import { TutorialSteps } from "@/components/tutorial/TutorialSteps";

/** 사용 방법 (로그인 없이 볼 수 있습니다). 로그인 화면의 '사용 방법 보기'에서 옵니다. */
export default function TutorialPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-ink">사용 방법</h1>
        <p className="mt-1 text-sm text-ink-soft">화면을 넘기며 둘러보세요</p>
      </div>

      <TutorialSteps />

      <p className="text-center text-sm">
        <Link href="/login" className="font-bold text-primary-dark underline">
          로그인 화면으로
        </Link>
      </p>
    </div>
  );
}
