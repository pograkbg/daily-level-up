/**
 * 영어 단어 퀴즈 문제 만들기 (서버 전용).
 * - 2학년: grade2_words 테이블 (학기별 단어)
 * - 3~6학년: english_words 테이블의 학년·학기 배정 (0029)
 * - 단어를 보고 뜻 4개 중 고릅니다. 오답은 같은 학기의 다른 단어 뜻에서 고르고, 같은 뜻은 피합니다.
 */

import type { EarlyItem } from "@/lib/data/early-repository";
import { shuffle } from "@/lib/game/early";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const QUESTIONS = 20;
export const MOCK_ENGLISH_QUESTIONS = 50;

export interface WordRow {
  word: string;
  meaning_ko: string;
}

/** 기록 종류 (early_attempts.kind). 2학년은 기존 기록과 맞추려고 따로 씁니다. */
export function wordKind(grade: number): string {
  return grade === 2 ? "grade2_word" : `word_${grade}`;
}

/** 학년·학기의 단어 목록 */
export async function listWordsFor(grade: number, semester: 1 | 2): Promise<WordRow[]> {
  const supabase = await createSupabaseServerClient();
  if (grade === 2) {
    const { data, error } = await supabase.from("grade2_words").select("word, meaning_ko").eq("semester", semester);
    if (error) throw error;
    return ((data ?? []) as WordRow[]).filter((w) => w.meaning_ko);
  }
  const { data, error } = await supabase
    .from("english_words")
    .select("word, meaning_ko")
    .eq("curriculum_grade", grade)
    .eq("curriculum_semester", semester);
  if (error) throw error;
  return ((data ?? []) as WordRow[]).filter((w) => w.meaning_ko);
}

export async function loadWordQuiz(grade: number, semester: 1 | 2, count: number = QUESTIONS): Promise<EarlyItem[]> {
  const words = await listWordsFor(grade, semester);
  const random = () => Math.random();
  const picked = shuffle(words, random).slice(0, count);
  const kind = wordKind(grade);

  return picked.map((w) => {
    const others = words.filter((o) => o.word !== w.word && o.meaning_ko !== w.meaning_ko);
    const wrong = shuffle(others, random)
      .map((o) => o.meaning_ko)
      .filter((m, i, arr) => arr.indexOf(m) === i)
      .slice(0, 3);
    return {
      key: w.word,
      problemId: null,
      kind,
      prompt: w.word,
      choices: shuffle([w.meaning_ko, ...wrong], random),
      answer: w.meaning_ko,
    };
  });
}
