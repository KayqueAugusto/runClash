import { supabase } from "../../lib/supabaseClient";
import type { LeaderboardEntry } from "./leaderboard";

export type SupabaseLeaderboardResult = {
  entries: LeaderboardEntry[];
  myEntry: LeaderboardEntry | null;
};

type UpsertInput = {
  seasonId: string;
  user: {
    id: string;
    name: string;
    avatar: string | null;
  };
  totalPoints: number;
};

// Tipagem mínima do que a query seleciona
type LeaderboardRow = {
  season_id: string;
  user_id: string;
  user_name: string;
  user_avatar: string | null;
  total_points: number;
};

export async function upsertMyLeaderboardRow(input: UpsertInput): Promise<void> {
  const { error } = await supabase.from("leaderboard").upsert(
    {
      season_id: input.seasonId,
      user_id: input.user.id,
      user_name: input.user.name,
      user_avatar: input.user.avatar,
      total_points: input.totalPoints,
    },
    { onConflict: "season_id,user_id" }
  );

  if (error) throw error;
}

export async function fetchLeaderboardFromSupabase(
  seasonId: string,
  currentUserId: string
): Promise<SupabaseLeaderboardResult> {
  const { data, error } = await supabase
    .from("leaderboard")
    .select("season_id,user_id,user_name,user_avatar,total_points")
    .eq("season_id", seasonId)
    .order("total_points", { ascending: false });

  if (error) throw error;

  const rows = (data ?? []) as LeaderboardRow[];

  const entries: LeaderboardEntry[] = rows.map((row: LeaderboardRow, index: number) => ({
    user: {
      id: row.user_id,
      name: row.user_name,
      avatar: row.user_avatar ?? null,
    },
    totalPoints: row.total_points ?? 0,
    position: index + 1,
  }));

  const myEntry = entries.find((e) => e.user.id === currentUserId) ?? null;

  return { entries, myEntry };
}