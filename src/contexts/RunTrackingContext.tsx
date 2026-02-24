/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useGeoTracking } from "../features/run/useGeoTracking";

type RunTrackingContextData = ReturnType<typeof useGeoTracking>;

const RunTrackingContext = createContext<RunTrackingContextData | undefined>(
  undefined
);

export function RunTrackingProvider({ children }: { children: ReactNode }) {
  // ✅ agora o tracking vive aqui, e não some ao trocar de página
  const tracking = useGeoTracking();

  return (
    <RunTrackingContext.Provider value={tracking}>
      {children}
    </RunTrackingContext.Provider>
  );
}

export function useRunTracking() {
  const ctx = useContext(RunTrackingContext);
  if (!ctx) throw new Error("useRunTracking must be used within RunTrackingProvider");
  return ctx;
}