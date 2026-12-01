"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getPronunciationAction } from "@/app/english/actions";
import { recordEarlyAction } from "@/app/early/actions";
import { PronounceButton } from "@/components/english/PronounceButton";
import { buttonClassName } from "@/components/ui/Button";
import { isSpokenMatch } from "@/lib/game/english-spoken";
import { playCorrectChime, playWrongTone } from "@/lib/sound";

export interface SpeakItem {
  key: string;
  /** 말해야 하는 영어 단어 */
  word: string;
  /** 뜻 (화면에 보여 줍니다) */
  meaning: string;
}

interface SpeakQuizProps {
  title: string;
  items: SpeakItem[];
  exitHref: string;
  /** true면 스펠링과 발음기호를 함께 보여 줍니다 (발음 연습). false면 뜻만 보고 말합니다 (말하기). */
  showSpelling: boolean;
}

const MAX_TRIES = 3;

/** 정답일 때 돌아가며 보여 주는 칭찬 */
const PRAISE = ["🎉 잘했어요!", "🌟 Excellent!", "👏 Good job!", "🎯 Great!", "💪 Nice!", "🌈 Perfect!"];

interface RecognitionResultLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionResultLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

/** 브라우저의 음성 인식 (Chrome·Edge는 Web Speech API). 없으면 null. */
function getRecognitionCtor(): (new () => RecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => RecognitionLike;
    webkitSpeechRecognition?: new () => RecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * 말하기 연습: 뜻을 보고 영어 단어를 소리 내어 말합니다.
 * 브라우저 음성 인식으로 글자를 얻어 정답과 비교합니다 (별도 API 키 없음).
 */
export function SpeakQuiz({ title, items, exitHref, showSpelling }: SpeakQuizProps) {
  const [index, setIndex] = useState(0);
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState<"idle" | "listening" | "correct" | "failed">("idle");
  const [heard, setHeard] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const firstTryAt = useRef(0);
  const recognizer = useRef<RecognitionLike | null>(null);

  const total = items.length;
  const current = items[index];

  // 발음기호는 사전 API에서 가져옵니다 (없으면 그냥 생략)
  const [ipaState, setIpaState] = useState<{ word: string; ipa: string } | null>(null);
  useEffect(() => {
    if (!current || !showSpelling) return;
    let cancelled = false;
    // 하이픈이나 띄어쓰기가 있는 단어(예: thirty-seven)는 사전에 없을 수 있어서, 낱말마다 찾아 이어 붙입니다.
    const pieces = current.word.split(/[\s-]+/).filter(Boolean);
    Promise.all(pieces.map((piece) => getPronunciationAction(piece))).then((results) => {
      if (cancelled) return;
      const ipas = results.map((r) => (r.ok && r.data.ipa ? r.data.ipa.replace(/^\/|\/$/g, "") : null));
      if (ipas.every((ipa): ipa is string => ipa !== null)) {
        setIpaState({ word: current.word, ipa: ipas.join(" ") });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [current, showSpelling]);
  const ipaText = current && showSpelling && ipaState?.word === current.word ? ipaState.ipa : null;

  function record(correct: boolean, input: string) {
    const elapsedMs = Date.now() - firstTryAt.current;
    void recordEarlyAction({ problemId: null, kind: "speak_word", input, correct, elapsedMs });
  }

  function listen() {
    if (status === "listening" || status === "correct" || status === "failed" || !current) return;
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError("이 브라우저에서는 말하기를 쓸 수 없어요. Chrome이나 Edge에서 열어 주세요.");
      return;
    }
    setError(null);
    if (tries === 0) firstTryAt.current = Date.now();

    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (event) => {
      const said: string[] = [];
      for (let i = 0; i < event.results.length; i += 1) {
        for (let j = 0; j < event.results[i].length; j += 1) said.push(event.results[i][j].transcript);
      }
      const hit = said.some((s) => isSpokenMatch(s, current.word));
      setHeard(said[0] ?? null);
      if (hit) {
        setStatus("correct");
        setScore((s) => s + 1);
        playCorrectChime();
        record(true, said[0] ?? "");
        return;
      }
      const nextTries = tries + 1;
      setTries(nextTries);
      playWrongTone();
      if (nextTries >= MAX_TRIES) {
        setStatus("failed");
        record(false, said[0] ?? "");
      } else {
        setStatus("idle");
        setError("아쉬워요. 다시 한 번 말해 볼까요?");
      }
    };
    rec.onerror = (event) => {
      setStatus("idle");
      setError(event.error === "not-allowed" ? "마이크 사용을 허용해 주세요." : "잘 듣지 못했어요. 다시 말해 볼까요?");
    };
    rec.onend = () => {
      setStatus((s) => (s === "listening" ? "idle" : s));
    };
    recognizer.current = rec;
    setStatus("listening");
    rec.start();
  }

  function next() {
    setIndex((i) => i + 1);
    setTries(0);
    setStatus("idle");
    setHeard(null);
    setError(null);
  }

  if (total === 0 || index >= total) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-[2rem] bg-white p-8 text-center shadow-xl">
        <span className="text-6xl" aria-hidden>
          🎤
        </span>
        <h2 className="text-2xl font-extrabold text-ink">{title} 끝!</h2>
        <p className="text-lg font-bold text-ink">
          {total}문제 중 <span className="text-primary">{score}</span>개 맞혔어요
        </p>
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <Link href={exitHref} className="flex min-h-14 flex-1 items-center justify-center rounded-2xl bg-primary font-bold text-white">
            다른 연습 하기
          </Link>
          <Link href="/" className="flex min-h-14 flex-1 items-center justify-center rounded-2xl bg-ink/5 font-bold text-ink">
            홈으로
          </Link>
        </div>
      </div>
    );
  }

  const done = status === "correct" || status === "failed";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-4">
        <Link href={exitHref} aria-label="연습 닫기" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl font-bold text-ink shadow-md">
          ✕
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between text-sm font-bold text-ink">
            <span className="truncate">{title}</span>
            <span>
              {index + 1} / {total}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-ink/10">
            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${Math.round((index / total) * 100)}%` }} />
          </div>
        </div>
      </div>

      <section className="flex flex-col items-center gap-6 rounded-[2rem] border-4 border-white bg-white p-6 text-center shadow-xl sm:p-10">
        <p className="text-lg font-extrabold text-primary-dark">
          {showSpelling ? "이 단어를 소리 내어 읽어 보세요" : "이 뜻의 영어 단어를 말해 보세요"}
        </p>
        <p className="break-words text-4xl font-extrabold text-ink sm:text-5xl">{current.meaning}</p>
        {showSpelling && (
          <div className="flex flex-col items-center gap-1">
            <p className="break-words text-3xl font-extrabold tracking-wide text-primary-dark sm:text-4xl">{current.word}</p>
            {ipaText && <p className="text-lg font-bold text-ink-soft">/{ipaText.replace(/^\/|\/$/g, "")}/</p>}
          </div>
        )}
        <PronounceButton word={current.word} />

        {!done && (
          <button
            type="button"
            onClick={listen}
            disabled={status === "listening"}
            className={buttonClassName({ size: "lg", className: "max-w-md" })}
          >
            {status === "listening" ? "🎧 듣고 있어요..." : "🎤 말하기"}
          </button>
        )}

        {heard && !done && <p className="text-base font-bold text-ink-soft">들은 말: &quot;{heard}&quot;</p>}
        {error && (
          <p role="alert" className="font-bold text-red-500">
            {error}
          </p>
        )}

        {status === "correct" && (
          <p className="text-xl font-extrabold text-ink">{PRAISE[index % PRAISE.length]}</p>
        )}
        {status === "failed" && (
          <p className="text-xl font-extrabold text-ink">괜찮아요. 정답은 &quot;{current.word}&quot; 이에요.</p>
        )}

        {done && (
          <button type="button" onClick={next} className={buttonClassName({ size: "lg", className: "max-w-md" })}>
            {index + 1 < total ? "다음 문제" : "결과 보기"}
          </button>
        )}
      </section>
    </div>
  );
}
