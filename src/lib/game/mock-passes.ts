/**
 * 학기별 모의고사 통과 규칙 (순수 함수, 서버·화면 공용).
 * 과목(수학·영어)마다 1학기·2학기를 따로 셉니다.
 */

export type MockSemester = 1 | 2;

export interface MockPasses {
  math: Record<MockSemester, boolean>;
  english: Record<MockSemester, boolean>;
}

export const EMPTY_MOCK_PASSES: MockPasses = {
  math: { 1: false, 2: false },
  english: { 1: false, 2: false },
};

/** 이 학년의 수학·영어 1학기·2학기 모의고사를 모두 통과했는지 (다음 학년 과정 열기 조건) */
export function allSemesterMocksPassed(passes: MockPasses): boolean {
  return passes.math[1] && passes.math[2] && passes.english[1] && passes.english[2];
}
