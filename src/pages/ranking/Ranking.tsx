import { useEffect, useMemo, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import { useUser } from "../../contexts/UserContext";
import { getLeaderboard } from "../../features/ranking/rankingService";
import type { LeaderboardEntry } from "../../features/ranking/leaderboard";

function formatPoints(n: number) {
  return new Intl.NumberFormat("pt-BR").format(n);
}

// Temporada simples: ano-mês (depois você pode mudar pra semanal)
function getSeasonIdNow() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function RankRow({
  entry,
  isMe,
  myAvatar,
}: {
  entry: LeaderboardEntry;
  isMe: boolean;
  myAvatar: string | null | undefined;
}) {
  return (
    <li
      className={`flex items-center justify-between px-4 py-3 ${
        isMe ? "bg-gray-50" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-8 text-sm font-semibold">#{entry.position}</div>

        <div className="flex h-8 w-8 items-center justify-center rounded-full border">
          {isMe ? myAvatar ?? "👤" : "🏃"}
        </div>

        <div>
          <p className="text-sm font-medium">
            {entry.user.name}
            {isMe && (
              <span className="ml-2 text-xs text-gray-500">(você)</span>
            )}
          </p>
          <p className="text-xs text-gray-500">
            {formatPoints(entry.totalPoints)} pts
          </p>
        </div>
      </div>

      {entry.position === 1 && "🥇"}
      {entry.position === 2 && "🥈"}
      {entry.position === 3 && "🥉"}
    </li>
  );
}

export default function Ranking() {
  const { totalPoints, avatar } = useUser();

  const seasonId = useMemo(() => getSeasonIdNow(), []);

  const me = useMemo(
    () => ({
      id: "me",
      name: "Você",
      avatar: avatar ?? null,
      totalPoints,
    }),
    [avatar, totalPoints]
  );

  const [top, setTop] = useState<LeaderboardEntry[]>([]);
  const [myEntry, setMyEntry] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);
      try {
        const result = await getLeaderboard({
          mode: "supabase",
          seasonId,
          me,
          topLimit: 10,
          botCount: 25,
        });

        if (alive) {
          setTop(result.top);
          setMyEntry(result.myEntry);
        }
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();

    return () => {
      alive = false;
    };
  }, [me, seasonId]);

  const isMeInTop10 = useMemo(() => top.some((e) => e.user.id === "me"), [top]);

  return (
    <AppLayout>
      <div className="mx-auto w-full max-w-md px-4 pt-4 pb-24">
        <div className="mb-4">
          <h1 className="text-2xl font-bold">Ranking 🏆</h1>
          <p className="text-sm text-gray-500">
            Temporada: <span className="font-medium">{seasonId}</span>
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">Carregando ranking...</p>
          </div>
        ) : (
          <>
            {/* Card fixo: sua posição */}
            {myEntry && (
              <div className="mb-4 rounded-2xl border bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Sua posição</p>
                    <p className="text-2xl font-semibold">#{myEntry.position}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">Seus pontos</p>
                    <p className="text-2xl font-semibold">
                      {formatPoints(myEntry.totalPoints)}
                    </p>
                  </div>
                </div>

                {!isMeInTop10 && (
                  <p className="mt-2 text-xs text-gray-500">
                    Você ainda não está no Top 10 — continue correndo pra subir! 💪
                  </p>
                )}
              </div>
            )}

            {/* Top 10 */}
            <div className="rounded-2xl border bg-white shadow-sm">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <p className="text-sm font-medium">Top 10</p>
                <p className="text-xs text-gray-500">por pontos</p>
              </div>

              <ul className="divide-y">
                {top.map((e) => (
                  <RankRow
                    key={e.user.id}
                    entry={e}
                    isMe={e.user.id === "me"}
                    myAvatar={avatar}
                  />
                ))}
              </ul>

              {top.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-gray-500">
                  Sem dados no ranking ainda.
                </div>
              )}
            </div>

            {/* Sua linha separada se não estiver no top 10 */}
            {myEntry && !isMeInTop10 && (
              <div className="mt-4 rounded-2xl border bg-white shadow-sm">
                <div className="border-b px-4 py-3">
                  <p className="text-sm font-medium">Você</p>
                  <p className="text-xs text-gray-500">Sua colocação atual</p>
                </div>
                <ul className="divide-y">
                  <RankRow entry={myEntry} isMe myAvatar={avatar} />
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}