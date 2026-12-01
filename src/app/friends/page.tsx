import Link from "next/link";
import { redirect } from "next/navigation";
import { listFriendRanking, type FriendRow } from "@/lib/data/friend-repository";

export const dynamic = "force-dynamic";

/** 동점일 때 순서를 정하는 기준 (스위치) */
type TieKey = "accuracy" | "time" | "answered" | "collection";

const TIE_LABEL: Record<TieKey, string> = {
  accuracy: "정답률",
  time: "공부 시간",
  answered: "푼 문제 수",
  collection: "캐릭터 보유 수",
};

const TIE_ORDER: TieKey[] = ["accuracy", "time", "answered", "collection"];

function formatStudy(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}분`;
  return `${Math.floor(minutes / 60)}시간 ${minutes % 60}분`;
}

/** 기본: 이번 학년 맞힌 문제 수. 동점은 스위치에서 고른 기준으로 가립니다. */
function compareRows(tie: TieKey) {
  return (a: FriendRow, b: FriendRow): number => {
    if (a.gradeCorrect !== b.gradeCorrect) return b.gradeCorrect - a.gradeCorrect;
    switch (tie) {
      case "accuracy":
        return b.gradeAccuracy - a.gradeAccuracy || a.totalStudyMs - b.totalStudyMs;
      case "time":
        return a.totalStudyMs - b.totalStudyMs;
      case "answered":
        return b.gradeAnswered - a.gradeAnswered || a.totalStudyMs - b.totalStudyMs;
      case "collection":
        return b.collectionCount - a.collectionCount || a.totalStudyMs - b.totalStudyMs;
    }
  };
}

/** 친구 랭킹: 맞힌 문제 수가 기본이고, 동점 기준을 스위치로 고릅니다. */
export default async function FriendsPage({
  searchParams,
}: {
  searchParams: Promise<{ tie?: string }>;
}) {
  const params = await searchParams;
  const tie: TieKey = TIE_ORDER.includes(params.tie as TieKey) ? (params.tie as TieKey) : "accuracy";
  const result = await listFriendRanking();

  if (!result.ok) {
    return (
      <Shell>
        <p className="font-bold text-red-500">{result.error}</p>
      </Shell>
    );
  }
  if (result.data.length === 0 && process.env.DATA_SOURCE === "supabase") {
    redirect("/");
  }

  const rows = [...result.data].sort(compareRows(tie));

  return (
    <Shell>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold text-ink-soft">같은 학년 친구끼리 맞힌 문제 수로 비교해요. 동점이면 아래 기준으로 가려요.</p>
        <div className="flex flex-wrap gap-2">
          {TIE_ORDER.map((key) => (
            <SwitchLink key={key} href={`/friends?tie=${key}`} active={tie === key} label={TIE_LABEL[key]} />
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-base font-bold text-ink-soft">아직 함께하는 친구가 없어요.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {rows.map((r, i) => (
            <li
              key={r.childId}
              className="flex items-center gap-3 rounded-2xl border-2 border-white bg-white px-4 py-3 shadow-sm"
            >
              <span className="w-8 text-center text-lg font-extrabold text-ink-soft">{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-base font-extrabold text-ink">{r.nickname}</span>
                <span className="truncate text-xs font-bold text-ink-soft">{r.accountMask}</span>
              </span>
              <span className="flex w-28 flex-col items-center text-center">
                <span className="text-sm font-extrabold text-primary-dark">{r.gradeCorrect}문제</span>
                <span className="text-xs font-bold text-ink-soft">정답률 {r.gradeAccuracy}%</span>
              </span>
              <span className="hidden w-24 flex-col text-right text-xs font-bold text-ink-soft sm:flex">
                <span>푼 문제 {r.gradeAnswered}</span>
                <span>곤충 {r.collectionCount}마리</span>
              </span>
              <span className="w-24 text-right text-sm font-bold text-ink-soft">{formatStudy(r.totalStudyMs)}</span>
            </li>
          ))}
        </ol>
      )}
    </Shell>
  );
}

function SwitchLink({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`flex min-h-12 items-center rounded-2xl px-5 font-extrabold shadow-md ${
        active ? "bg-primary text-white" : "bg-white text-ink"
      }`}
    >
      {label}
    </Link>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      <nav>
        <Link
          href="/"
          className="flex min-h-12 items-center rounded-2xl bg-butter px-5 font-extrabold text-ink shadow-[0_4px_0_0_#e8d88a]"
        >
          ← 홈으로
        </Link>
      </nav>
      <h1 className="text-2xl font-extrabold text-ink">친구 랭킹</h1>
      {children}
    </div>
  );
}
