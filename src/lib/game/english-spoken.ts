/**
 * 말하기 답 비교용 (순수 함수).
 * 음성 인식은 "ninety"를 "90"으로, "ninety-one"을 "91"로 적을 수 있어서,
 * 숫자를 영어 단어로 바꾸고 하이픈을 띄어쓰기로 바꾼 뒤 비교합니다.
 */

const ONES = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** 0~999 숫자를 영어 단어로 (예: 90 → ninety, 91 → ninety one, 105 → one hundred five) */
export function numberToWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) {
    const tens = TENS[Math.floor(n / 10)];
    const ones = n % 10;
    return ones ? `${tens} ${ONES[ones]}` : tens;
  }
  if (n < 1000) {
    const head = `${ONES[Math.floor(n / 100)]} hundred`;
    const rest = n % 100;
    return rest ? `${head} ${numberToWords(rest)}` : head;
  }
  return String(n);
}

/** 비교용 정리: 숫자 → 단어, 소문자, 하이픈 → 띄어쓰기, 영문자·공백만 남기고 공백 정리 */
export function normalizeSpoken(text: string): string {
  return text
    .replace(/\d+/g, (digits) => {
      const n = Number(digits);
      return Number.isFinite(n) && n < 1000 ? numberToWords(n) : digits;
    })
    .toLowerCase()
    .replace(/-/g, " ")
    .replace(/[^a-z\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** 말한 내용이 정답 단어와 같은지 (숫자 표기도 인정) */
export function isSpokenMatch(said: string, target: string): boolean {
  return normalizeSpoken(said) !== "" && normalizeSpoken(said) === normalizeSpoken(target);
}
