import { useEffect, useRef, useState } from "react";

type GeoPoint = {
  lat: number;
  lng: number;
  timestamp: number;
};

type PauseReason = "manual" | "auto" | null;

function toRad(value: number) {
  return (value * Math.PI) / 180;
}

// Distância Haversine (km)
function getDistanceKm(a: GeoPoint, b: GeoPoint) {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);

  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const aHarv =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(aHarv), Math.sqrt(1 - aHarv));
  return R * c;
}

export function useGeoTracking() {
  // UI state
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState<PauseReason>(null);

  const [distanceKm, setDistanceKm] = useState(0);

  // ✅ tempo em movimento (não conta parado/pausado)
  const [movingSec, setMovingSec] = useState(0);

  // opcional: tempo total decorrido (se quiser mostrar depois)
  const [elapsedSec, setElapsedSec] = useState(0);

  const [error, setError] = useState<string | null>(null);

  // Internals
  const watchId = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const points = useRef<GeoPoint[]>([]);

  const lastFixTs = useRef<number | null>(null);

  // Auto-pause controls
  const lastMovementTs = useRef<number | null>(null);

  // Config (padrões “Strava-like” simplificados)
  const MAX_ACCURACY_M = 30;        // ignora GPS ruim
  const MIN_MOVE_M = 5;             // ignora tremor parado
  const MAX_JUMP_M = 200;           // ignora salto absurdo
  const MAX_SPEED_KMH = 35;         // ignora velocidade impossível correndo

  const AUTO_PAUSE_AFTER_SEC = 8;   // se ficar sem movimento por 8s → auto-pause
  const AUTO_RESUME_ON_MOVE = true; // movimento válido → resume se estava auto-pause

  function clearWatchAndTimer() {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    if (tickRef.current !== null) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }

  function start() {
    if (!navigator.geolocation) {
      setError("Geolocalização não suportada");
      return;
    }

    setError(null);
    setIsTracking(true);
    setIsPaused(false);
    setPauseReason(null);

    setDistanceKm(0);
    setMovingSec(0);
    setElapsedSec(0);

    points.current = [];
    lastFixTs.current = null;
    lastMovementTs.current = Date.now();

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        // Ignora fix ruim
        if (accuracy > MAX_ACCURACY_M) return;

        const nowTs = position.timestamp;
        lastFixTs.current = nowTs;

        const newPoint: GeoPoint = {
          lat: latitude,
          lng: longitude,
          timestamp: nowTs,
        };

        const prev = points.current[points.current.length - 1];

        if (!prev) {
          points.current.push(newPoint);
          return;
        }

        const deltaKm = getDistanceKm(prev, newPoint);
        const deltaM = deltaKm * 1000;

        const deltaTimeSec = Math.max(0.001, (newPoint.timestamp - prev.timestamp) / 1000);

        // ruído parado
        if (deltaM < MIN_MOVE_M) {
          // sem movimento "válido"
          return;
        }

        // salto absurdo
        if (deltaM > MAX_JUMP_M) {
          return;
        }

        // velocidade
        const speedKmh = deltaKm / (deltaTimeSec / 3600);
        if (speedKmh > MAX_SPEED_KMH) {
          return;
        }

        // ✅ movimento válido detectado
        lastMovementTs.current = Date.now();

        // Auto-resume se estava auto-paused
        if (isTracking && isPaused && pauseReason === "auto" && AUTO_RESUME_ON_MOVE) {
          setIsPaused(false);
          setPauseReason(null);
        }

        // Só soma distância se não estiver pausado (manual ou auto)
        if (!isPaused) {
          setDistanceKm((d) => d + deltaKm);
          points.current.push(newPoint);
        } else {
          // Mesmo pausado, guardamos o ponto para retomar suave (opcional).
          // Isso evita "pulo" ao sair do pause.
          points.current.push(newPoint);
        }
      },
      (err) => setError(err.message),
      {
        enableHighAccuracy: true,
        maximumAge: 0,
      }
    );

    // Timer único: atualiza elapsed sempre; moving apenas quando não pausado
    tickRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);

      // auto-pause: se passou tempo demais sem movimento válido
      const lm = lastMovementTs.current;
      if (isTracking && !isPaused && lm) {
        const idleSec = (Date.now() - lm) / 1000;
        if (idleSec >= AUTO_PAUSE_AFTER_SEC) {
          setIsPaused(true);
          setPauseReason("auto");
          return;
        }
      }

      if (isTracking && !isPaused) {
        setMovingSec((s) => s + 1);
      }
    }, 1000);
  }

  function pause() {
    if (!isTracking) return;
    setIsPaused(true);
    setPauseReason("manual");
  }

  function resume() {
    if (!isTracking) return;
    setIsPaused(false);
    setPauseReason(null);
    lastMovementTs.current = Date.now(); // evita auto-pause instantâneo
  }

  function stop() {
    setIsTracking(false);
    setIsPaused(false);
    setPauseReason(null);
    clearWatchAndTimer();
  }

  function reset() {
    stop();
    setDistanceKm(0);
    setMovingSec(0);
    setElapsedSec(0);
    setError(null);
    points.current = [];
    lastFixTs.current = null;
    lastMovementTs.current = null;
  }

  useEffect(() => {
    return () => {
      clearWatchAndTimer();
    };
  }, []);

  return {
    // state
    isTracking,
    isPaused,
    pauseReason,

    distanceKm,
    movingSec,
    elapsedSec,

    error,

    // controls
    start,
    pause,
    resume,
    stop,
    reset,
  };
}