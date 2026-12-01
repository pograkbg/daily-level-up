"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface Step {
  title: string;
  body: string;
  visual: ReactNode;
}

/** 그림 한 칸: 실제 화면의 모양을 작게 흉내 냅니다. */
function Mini({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-2 rounded-2xl bg-sky/40 p-4 text-left">{children}</div>;
}

/** 줄 하나: 번호 원 · 이름 · 버튼 모양 (홈의 한 줄과 같은 모양) */
function MiniRow({ no, label, locked = false }: { no: number; label: string; locked?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-3 py-2 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-white">{no}</span>
        <span className="text-sm font-extrabold text-ink">{label}</span>
      </div>
      <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${locked ? "bg-ink/10 text-ink-soft" : "bg-primary text-white"}`}>
        {locked ? "🔒 잠김" : "시작"}
      </span>
    </div>
  );
}

const STEPS: Step[] = [
  {
    title: "1. 회원가입 신청",
    body: "이메일과 비밀번호(8자 이상)를 입력하고 개인정보 처리방침에 동의하면 신청이 끝나요. 관리자가 승인하면 알려 드려요.",
    visual: (
      <Mini>
        <div className="rounded-xl bg-white px-3 py-2 text-sm font-bold text-ink-soft">이메일 · name@example.com</div>
        <div className="rounded-xl bg-white px-3 py-2 text-sm font-bold text-ink-soft">비밀번호 · 8자 이상</div>
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-primary text-xs text-white">✓</span>
          개인정보 처리방침에 동의해요
        </div>
      </Mini>
    ),
  },
  {
    title: "2. 승인 후 로그인",
    body: "승인 메일을 받은 뒤에 이메일과 비밀번호로 로그인하세요. 승인 전에는 로그인해도 대기 화면이 보여요.",
    visual: (
      <Mini>
        <div className="rounded-xl bg-white px-3 py-2 text-sm font-bold text-ink-soft">이메일</div>
        <div className="rounded-xl bg-white px-3 py-2 text-sm font-bold text-ink-soft">비밀번호</div>
        <div className="rounded-2xl bg-primary py-2 text-center text-sm font-extrabold text-white">로그인</div>
      </Mini>
    ),
  },
  {
    title: "3. 홈 화면 둘러보기",
    body: "맨 위 줄에서 곤충 단계와 맞춘 개수, 친구 랭킹을 볼 수 있어요. 가운데 '오늘의 미션'에서 수학과 영어를 고릅니다.",
    visual: (
      <Mini>
        <div className="flex flex-wrap gap-2">
          {["곤충 단계", "맞춘 개수", "친구 랭킹"].map((chip) => (
            <span key={chip} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">
              {chip}
            </span>
          ))}
        </div>
        <p className="mt-1 text-sm font-extrabold text-ink-soft">2학년 2학기</p>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white p-2 text-center text-sm font-extrabold text-ink">📐 수학</div>
          <div className="rounded-xl bg-white p-2 text-center text-sm font-extrabold text-ink">🔤 영어</div>
        </div>
      </Mini>
    ),
  },
  {
    title: "4. 수학 미션",
    body: "수학 퀴즈는 한 번에 20문제이고 하루 5번까지 풀 수 있어요. 단원 연습은 단원을 골라 10문제씩 연습하는 곳이에요. 레벨업 모의고사는 진도와 정답률이 채워지면 열리고, 50문제 중 45문제 이상이면 통과해요.",
    visual: (
      <Mini>
        <MiniRow no={1} label="수학 퀴즈" />
        <MiniRow no={2} label="단원 연습" />
        <MiniRow no={3} label="레벨업 모의고사" locked />
      </Mini>
    ),
  },
  {
    title: "5. 영어 미션",
    body: "영어 퀴즈는 한 번에 20문제예요. 단원 연습에서는 단어 퀴즈, 말하기, 발음 연습 중 고를 수 있어요. 말하기는 뜻만 보고 단어를 말하고, 발음 연습은 스펠링과 발음기호를 보고 소리 내어 읽어요. 모의고사는 50문제 중 45문제 이상 맞히면 통과해요.",
    visual: (
      <Mini>
        <MiniRow no={1} label="영어 퀴즈" />
        <MiniRow no={2} label="단원 연습" />
        <MiniRow no={3} label="레벨업 모의고사" locked />
      </Mini>
    ),
  },
  {
    title: "6. 학년에 따라 달라요",
    body: "유아와 1학년은 홈의 '수학 놀이'와 '영어 놀이'로 들어가요. 2학년 이상은 수학·영어 미션과 학습 기록을 봐요. 3월이 되면 다음 학년이 자동으로 열려요. 퀴즈에서는 ✕로 나가고, 정답을 확인한 뒤 Enter를 누르면 다음 문제로 넘어가요.",
    visual: (
      <Mini>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-white p-3 text-sm font-extrabold text-ink">
            🧸 유아 · 1학년
            <p className="mt-1 text-xs font-bold text-ink-soft">놀이</p>
          </div>
          <div className="rounded-xl bg-white p-3 text-sm font-extrabold text-ink">
            📚 2학년 이상
            <p className="mt-1 text-xs font-bold text-ink-soft">미션 · 기록</p>
          </div>
        </div>
        <p className="mt-1 text-center text-sm font-bold text-ink">정답 뒤 Enter → 다음 문제</p>
      </Mini>
    ),
  },
];

/** 단계별 사용 방법: 이전·다음 버튼, 방향키, Enter로 넘깁니다. */
export function TutorialSteps() {
  const [index, setIndex] = useState(0);
  const last = STEPS.length - 1;

  // Enter는 다음 장, 방향키는 앞뒤로. 버튼에 초점이 있으면 버튼 자체 동작에 맡깁니다.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;
      const onButton = event.target instanceof HTMLElement && ["BUTTON", "A"].includes(event.target.tagName);
      if (event.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
      if (event.key === "ArrowRight") setIndex((i) => Math.min(last, i + 1));
      if (event.key === "Enter" && !onButton) setIndex((i) => Math.min(last, i + 1));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [last]);

  const step = STEPS[index];
  const isLast = index === last;

  return (
    <Card className="flex flex-col items-center gap-5 text-center">
      <div className="flex items-center gap-2" aria-label={`${index + 1} / ${STEPS.length}`}>
        {STEPS.map((s, i) => (
          <span key={s.title} className={`h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-primary" : "w-2.5 bg-ink/15"}`} />
        ))}
      </div>

      <div className="w-full">{step.visual}</div>

      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-extrabold text-ink">{step.title}</h2>
        <p className="text-base leading-relaxed text-ink">{step.body}</p>
      </div>

      <div className="flex w-full gap-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className={buttonClassName({ variant: "secondary", size: "row" })}
        >
          이전
        </button>
        {isLast ? (
          <Link href="/login" className={buttonClassName({ size: "row" })}>
            로그인하러 가기
          </Link>
        ) : (
          <button type="button" onClick={() => setIndex((i) => Math.min(last, i + 1))} className={buttonClassName({ size: "row" })}>
            다음
          </button>
        )}
      </div>
    </Card>
  );
}
