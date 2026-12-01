import { describe, expect, it } from "vitest";
import { canClearInsect, insectRemaining, insectStageOf, INSECT_ADULT_CORRECT } from "@/lib/game/insect";
import type { MockPasses } from "@/lib/game/mock-passes";

const NONE: MockPasses = { math: { 1: false, 2: false }, english: { 1: false, 2: false } };

describe("곤충 단계 (insectStageOf)", () => {
  it("600문제마다 단계가 올라갑니다", () => {
    expect(insectStageOf(0)).toBe("egg");
    expect(insectStageOf(599)).toBe("egg");
    expect(insectStageOf(600)).toBe("larva");
    expect(insectStageOf(1199)).toBe("larva");
    expect(insectStageOf(1200)).toBe("pupa");
    expect(insectStageOf(1799)).toBe("pupa");
    expect(insectStageOf(1800)).toBe("adult");
    expect(insectStageOf(5000)).toBe("adult");
  });

  it("성충 기준은 1,800문제입니다", () => {
    expect(INSECT_ADULT_CORRECT).toBe(1800);
  });
});

describe("다음 단계까지 남은 문제 (insectRemaining)", () => {
  it("다음 단계 경계까지의 수를 셉니다", () => {
    expect(insectRemaining(0)).toBe(600);
    expect(insectRemaining(599)).toBe(1);
    expect(insectRemaining(600)).toBe(600);
  });

  it("성충이면 0입니다", () => {
    expect(insectRemaining(1800)).toBe(0);
  });
});

describe("곤충 클리어 (canClearInsect)", () => {
  it("성충이고 이번 학기 수학·영어 모의고사를 모두 통과해야 합니다", () => {
    const both: MockPasses = { math: { 1: true, 2: false }, english: { 1: true, 2: false } };
    expect(canClearInsect(1800, both, 1)).toBe(true);
    expect(canClearInsect(1800, both, 2)).toBe(false);
  });

  it("한 과목만 통과하면 클리어가 아닙니다", () => {
    const mathOnly: MockPasses = { math: { 1: true, 2: false }, english: NONE.english };
    expect(canClearInsect(1800, mathOnly, 1)).toBe(false);
  });

  it("성충 전에는 모의고사를 통과해도 클리어가 아닙니다", () => {
    const both: MockPasses = { math: { 1: true, 2: false }, english: { 1: true, 2: false } };
    expect(canClearInsect(1799, both, 1)).toBe(false);
  });
});
