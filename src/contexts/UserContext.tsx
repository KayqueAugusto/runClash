/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Run } from "../models/Run";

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
};

const UserContext = createContext<UserContextData | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  // Avatar
  const [avatar, setAvatar] = useState<string | null>(null);

  // Onboarding (persistido)
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(() => {
    const stored = localStorage.getItem("onboardingCompleted");
    return stored === "true";
  });

  // Auth (mock)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const stored = localStorage.getItem("isAuthenticated");
    return stored === "true";
  });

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

  function addRun(runData: Omit<Run, "id">) {
  const newRun: Run = {
    id: crypto.randomUUID(),
    ...runData,
  };

  setRuns((prev) => [...prev, newRun]);
}

const totalKm = runs.reduce((acc, run) => acc + run.distanceKm, 0);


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
