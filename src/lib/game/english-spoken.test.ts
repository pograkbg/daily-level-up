import { describe, expect, it } from "vitest";
import { isSpokenMatch, numberToWords } from "@/lib/game/english-spoken";

describe("숫자 → 영어 단어 (numberToWords)", () => {
  it("한 자리·십의 자리", () => {
    expect(numberToWords(7)).toBe("seven");
    expect(numberToWords(15)).toBe("fifteen");
    expect(numberToWords(20)).toBe("twenty");
    expect(numberToWords(90)).toBe("ninety");
  });

  it("두 자리 합성은 띄어쓰기로 잇습니다", () => {
    expect(numberToWords(91)).toBe("ninety one");
    expect(numberToWords(48)).toBe("forty eight");
  });

  it("백의 자리", () => {
    expect(numberToWords(100)).toBe("one hundred");
    expect(numberToWords(105)).toBe("one hundred five");
  });
});

describe("말하기 정답 비교 (isSpokenMatch)", () => {
  it("숫자로 들려도 영어 단어와 같다고 봅니다", () => {
    expect(isSpokenMatch("90.", "ninety")).toBe(true);
    expect(isSpokenMatch("91", "ninety-one")).toBe(true);
    expect(isSpokenMatch("ninety one", "ninety-one")).toBe(true);
  });

  it("단어로 말해도 맞습니다", () => {
    expect(isSpokenMatch("Ninety", "ninety")).toBe(true);
    expect(isSpokenMatch("ninety.", "ninety")).toBe(true);
  });

  it("다른 단어는 틀립니다", () => {
    expect(isSpokenMatch("eighty", "ninety")).toBe(false);
    expect(isSpokenMatch("80", "ninety")).toBe(false);
  });

  it("아무 말도 없으면 틀립니다", () => {
    expect(isSpokenMatch("", "ninety")).toBe(false);
    expect(isSpokenMatch("...", "ninety")).toBe(false);
  });
});
