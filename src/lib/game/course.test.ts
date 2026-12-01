import { describe, expect, it } from "vitest";
import { courseGrade } from "@/lib/game/grade";
import { allSemesterMocksPassed, type MockPasses } from "@/lib/game/mock-passes";

const ALL: MockPasses = { math: { 1: true, 2: true }, english: { 1: true, 2: true } };

describe("다음 학년 과정 (courseGrade)", () => {
  it("승인 전에는 지금 학년을 풉니다", () => {
    expect(courseGrade(3, null)).toBe(3);
  });

  it("승인한 학년이 지금 학년이면 다음 학년 과정을 풉니다", () => {
    expect(courseGrade(3, 3)).toBe(4);
  });

  it("3월에 학년이 올라가면 다음 학년 과정 대신 지금 학년이 됩니다", () => {
    expect(courseGrade(4, 3)).toBe(4);
  });

  it("6학년을 넘지 않습니다", () => {
    expect(courseGrade(6, 6)).toBe(6);
  });
});

describe("학기별 모의고사 (allSemesterMocksPassed)", () => {
  it("네 개 모두 통과해야 참입니다", () => {
    expect(allSemesterMocksPassed(ALL)).toBe(true);
  });

  it("한 학기라도 빠지면 거짓입니다", () => {
    expect(allSemesterMocksPassed({ ...ALL, math: { 1: true, 2: false } })).toBe(false);
    expect(allSemesterMocksPassed({ ...ALL, english: { 1: false, 2: true } })).toBe(false);
  });
});
