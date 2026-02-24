/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Run } from "../models/Run";
import { upsertMyLeaderboardRow } from "../features/ranking/supabaseRanking";

type UserContextData = {
  avatar: string | null;
  setAvatar: (avatar: string) => void;

  onboardingCompleted: boolean;
  completeOnboarding: () => void;

  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;

  runs: Run[];
  addRun: (run: Omit<Run, "id">) => void;
  totalKm: number;

  getRunPoints: (run: Run) => number;
  totalPoints: number;
};

const UserContext = createContext<UserContextData | undefined>(undefined);

function getSeasonIdNow() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function UserProvider({ children }: { children: ReactNode }) {
  // Avatar (persistido)
  const [avatar, setAvatarState] = useState<string | null>(() => {
    const stored = localStorage.getItem("avatar");
    return stored ? stored : null;
  });

  function setAvatar(value: string) {
    setAvatarState(value);
    localStorage.setItem("avatar", value);
  }

  // Onboarding (persistido)
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(() => {
    const stored = localStorage.getItem("onboardingCompleted");
    return stored === "true";
  });

  // Auth (persistido)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const stored = localStorage.getItem("isAuthenticated");
    return stored === "true";
  });

  // Runs (persistido)
  const [runs, setRuns] = useState<Run[]>(() => {
    const stored = localStorage.getItem("runs");
    return stored ? (JSON.parse(stored) as Run[]) : [];
  });

  useEffect(() => {
    localStorage.setItem("runs", JSON.stringify(runs));
  }, [runs]);

  function completeOnboarding() {
    setOnboardingCompleted(true);
    localStorage.setItem("onboardingCompleted", "true");
  }

  function login() {
    setIsAuthenticated(true);
    localStorage.setItem("isAuthenticated", "true");
  }

  function logout() {
    setIsAuthenticated(false);
    localStorage.removeItem("isAuthenticated");
  }

  function getRunPoints(run: Run) {
    // pontos = km * 100 + bônus por ritmo (quanto menor o min/km, maior o bônus)
    const pace = run.durationMin / run.distanceKm; // min/km
    const paceBonus = Math.max(0, 60 - pace * 10);
    return Math.round(run.distanceKm * 100 + paceBonus);
  }

  async function syncLeaderboard(updatedRuns: Run[]) {
    // Se quiser sincronizar só quando autenticado, descomente:
    // if (!isAuthenticated) return;

    const seasonId = getSeasonIdNow();

    const updatedTotalPoints = updatedRuns.reduce(
      (acc, run) => acc + getRunPoints(run),
      0
    );

    try {
      await upsertMyLeaderboardRow({
        seasonId,
        user: {
          id: "me", // enquanto auth é mock
          name: "Você",
          avatar: avatar ?? null,
        },
        totalPoints: updatedTotalPoints,
      });
    } catch (err) {
      // Não quebra o app se estiver offline ou sem permissões ainda
      console.warn("Falha ao sincronizar leaderboard", err);
    }
  }

  function addRun(runData: Omit<Run, "id">) {
    const newRun: Run = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      ...runData,
    };

    setRuns((prev) => {
      const updated = [...prev, newRun];

      // 🔥 Sync automático pro Supabase (fire-and-forget)
      void syncLeaderboard(updated);

      return updated;
    });
  }

  const totalKm = runs.reduce((acc, run) => acc + run.distanceKm, 0);
  const totalPoints = runs.reduce((acc, run) => acc + getRunPoints(run), 0);

  return (
    <UserContext.Provider
      value={{
        avatar,
        setAvatar,
        onboardingCompleted,
        completeOnboarding,
        isAuthenticated,
        login,
        logout,
        runs,
        addRun,
        totalKm,
        getRunPoints,
        totalPoints,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUser must be used dentro de UserProvider");
  }

  return context;
}