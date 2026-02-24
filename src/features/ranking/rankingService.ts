import { buildLeaderboard, type LeaderboardEntry } from "./leaderboard";
import {
  fetchLeaderboardFromSupabase,
  upsertMyLeaderboardRow,
} from "./supabaseRanking";

export type RankingMode = "mock" | "supabase";

export type GetLeaderboardInput = {
  mode?: RankingMode;
  seasonId?: string;
  me: {
    id: string;
    name: string;
    avatar?: string | null;
    totalPoints: number;
  };

  topLimit?: number;
  botCount?: number;
};

export type GetLeaderboardResult = {
  top: LeaderboardEntry[];
  entries: LeaderboardEntry[];
  myEntry: LeaderboardEntry;
};

function stringToSeed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export async function getLeaderboard(
  input: GetLeaderboardInput
): Promise<GetLeaderboardResult> {
  const mode = input.mode ?? "mock";
  const seasonId = input.seasonId ?? "default";
  const topLimit = input.topLimit ?? 10;

  // 🔥 MODO REAL (SUPABASE)
  if (mode === "supabase") {
    try {
      // 1️⃣ Garante que o usuário esteja salvo/atualizado
      await upsertMyLeaderboardRow({
        seasonId,
        user: {
          id: input.me.id,
          name: input.me.name,
          avatar: input.me.avatar ?? null,
        },
        totalPoints: input.me.totalPoints,
      });

      // 2️⃣ Busca ranking real
      const { entries, myEntry } =
        await fetchLeaderboardFromSupabase(seasonId, input.me.id);

      if (!myEntry) {
        throw new Error("Usuário não encontrado no ranking.");
      }

      return {
        top: entries.slice(0, topLimit),
        entries,
        myEntry,
      };
    } catch (err) {
      console.warn("Erro Supabase → fallback mock", err);
      // fallback seguro
      return getLeaderboard({
        ...input,
        mode: "mock",
      });
    }
  }

  // 🔥 MODO MOCK (fallback)
  const botCount = input.botCount ?? 25;
  const seed = input.seasonId ? stringToSeed(input.seasonId) : 20260224;

  const { entries, myEntry } = buildLeaderboard({
    me: input.me,
    botCount,
    seed,
  });

  return {
    top: entries.slice(0, topLimit),
    entries,
    myEntry,
  };
}