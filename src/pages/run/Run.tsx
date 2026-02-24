import { useMemo, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import { useUser } from "../../contexts/UserContext";
import { useRunTracking } from "../../contexts/RunTrackingContext";
import type { Run as RunModel } from "../../models/Run";

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function Run() {
  const { addRun, runs, getRunPoints } = useUser();

  // Manual
  const [distanceKm, setDistanceKm] = useState("");
  const [durationMin, setDurationMin] = useState("");

  // GPS
  const {
    isTracking,
    isPaused,
    pauseReason,
    distanceKm: gpsKm,
    movingSec,
    elapsedSec,
    start,
    pause,
    resume,
    stop,
    reset,
    error,
  } = useRunTracking();

  const paceMinPerKm = useMemo(() => {
    if (gpsKm <= 0) return null;
    const minutes = movingSec / 60;
    return minutes / gpsKm;
  }, [gpsKm, movingSec]);

  const gpsPreviewRun = useMemo<Omit<RunModel, "id">>(() => {
    return {
      distanceKm: Math.max(0, Number(gpsKm.toFixed(3))),
      durationMin: Math.max(0, Number((movingSec / 60).toFixed(2))), // ✅ tempo em movimento
      date: todayISO(),
    };
  }, [gpsKm, movingSec]);

  const gpsPreviewPoints = useMemo(() => {
    const fake: RunModel = { id: "preview", ...gpsPreviewRun };
    return getRunPoints(fake);
  }, [getRunPoints, gpsPreviewRun]);

  const [gpsDraft, setGpsDraft] = useState<Omit<RunModel, "id"> | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!distanceKm || !durationMin) return;

    addRun({
      distanceKm: Number(distanceKm),
      durationMin: Number(durationMin),
      date: todayISO(),
    });

    setDistanceKm("");
    setDurationMin("");
  }

  function onStopAndDraft() {
    // ✅ 1) tira o snapshot ANTES de parar
    const snapshot: Omit<RunModel, "id"> = {
      distanceKm: Math.max(0, Number(gpsKm.toFixed(3))),
      durationMin: Math.max(0, Number((movingSec / 60).toFixed(2))), // tempo em movimento
      date: new Date().toISOString(), // volta pro ISO completo pra ficar padrão
    };

    // ✅ 2) para o tracking
    stop();

    // ✅ 3) cria draft mesmo que seja curto (você decide se salva ou não)
    setGpsDraft(snapshot);
  }

  function onSaveGPS() {
  if (!gpsDraft) return;

  // Evita salvar corrida totalmente vazia (só por segurança)
  if (gpsDraft.distanceKm <= 0 || gpsDraft.durationMin <= 0) {
    setGpsDraft(null);
    return;
  }

  addRun(gpsDraft);
  setGpsDraft(null);
}

  return (
    <AppLayout>
      <div className="mx-auto w-full max-w-md px-4 pt-4 pb-24">
        <h1 className="text-2xl font-bold mb-2">Corrida 🏃‍♂️</h1>
        <p className="text-sm text-gray-500 mb-6">
          GPS com pause manual + auto-pause quando parar
        </p>

        {/* ===== GPS TRACKING ===== */}
        <div className="mb-6 rounded-2xl border bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500">Distância (GPS)</p>
              <p className="text-3xl font-semibold">
                {gpsKm.toFixed(2)}{" "}
                <span className="text-base font-medium">km</span>
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm text-gray-500">Tempo (movimento)</p>
              <p className="text-3xl font-semibold">{formatTime(movingSec)}</p>
              <p className="text-xs text-gray-500">
                total: {formatTime(elapsedSec)}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-sm">
            <div>
              <span className="text-gray-500">Ritmo</span>{" "}
              <span className="font-medium">
                {paceMinPerKm ? `${paceMinPerKm.toFixed(2)} min/km` : "--"}
              </span>
            </div>

            <div>
              <span className="text-gray-500">Pontos (prev.)</span>{" "}
              <span className="font-medium">{gpsPreviewPoints}</span>
            </div>
          </div>

          {/* Status pause */}
          {isTracking && isPaused && (
            <p className="mt-2 text-xs text-gray-600">
              Pausado {pauseReason === "auto" ? "(auto)" : "(manual)"} ⏸️
            </p>
          )}

          {error && <p className="mt-2 text-xs text-red-600">GPS: {error}</p>}

          {/* Controls */}
          <div className="mt-4 flex gap-2">
            {!isTracking ? (
              <button
                onClick={() => {
                  setGpsDraft(null);
                  start();
                }}
                className="flex-1 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white"
              >
                Iniciar
              </button>
            ) : (
              <>
                {!isPaused ? (
                  <button
                    onClick={pause}
                    className="flex-1 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white"
                  >
                    Pausar
                  </button>
                ) : (
                  <button
                    onClick={resume}
                    className="flex-1 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white"
                  >
                    Retomar
                  </button>
                )}

                <button
                  onClick={onStopAndDraft}
                  className="rounded-xl border px-4 py-3 text-sm font-semibold"
                >
                  Finalizar
                </button>
              </>
            )}

            <button
              onClick={() => {
                reset();
                setGpsDraft(null);
              }}
              className="rounded-xl border px-4 py-3 text-sm font-semibold"
              disabled={!isTracking && gpsKm === 0 && movingSec === 0 && elapsedSec === 0}
            >
              Reset
            </button>
          </div>

          {/* Draft / Confirm */}
          {gpsDraft && (
            <div className="mt-4 rounded-xl border bg-gray-50 p-3">
              <p className="text-sm font-medium">Pronto pra salvar?</p>
              <p className="mt-1 text-xs text-gray-600">
                {gpsDraft.distanceKm.toFixed(2)} km •{" "}
                {gpsDraft.durationMin.toFixed(2)} min (mov.) • {gpsDraft.date}
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={onSaveGPS}
                  className="flex-1 rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white"
                >
                  Salvar corrida (GPS)
                </button>
                <button
                  onClick={() => setGpsDraft(null)}
                  className="rounded-xl border px-4 py-2 text-sm font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ===== MANUAL FORM ===== */}
        <div className="mb-8 rounded-2xl border bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold mb-3">Registrar manualmente</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="number"
              placeholder="Distância (km)"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              className="border rounded-lg p-3"
              step="0.01"
              min="0"
            />

            <input
              type="number"
              placeholder="Duração (min)"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              className="border rounded-lg p-3"
              step="0.1"
              min="0"
            />

            <button
              type="submit"
              className="bg-purple-600 text-white py-3 rounded-lg font-semibold"
            >
              Salvar corrida
            </button>
          </form>
        </div>

        {/* ===== HISTORY ===== */}
        <div className="rounded-2xl border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-medium">Histórico</h2>
            <p className="text-xs text-gray-500">{runs.length} corridas</p>
          </div>

          {runs.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-gray-500">
              Nenhuma corrida registrada ainda.
            </div>
          ) : (
            <ul className="divide-y">
              {runs
                .slice()
                .reverse()
                .map((run) => {
                  const pts = getRunPoints(run);
                  return (
                    <li key={run.id} className="px-4 py-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">
                          {run.distanceKm.toFixed(2)} km
                        </p>
                        <p className="text-sm font-semibold">{pts} pts</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        {run.durationMin.toFixed(2)} min • {run.date}
                      </p>
                    </li>
                  );
                })}
            </ul>
          )}
        </div>

        <p className="mt-4 text-xs text-gray-500">
          Offline: o tracking e o salvamento funcionam sem internet. Sem rede,
          apenas a sincronização do ranking online pode falhar (mas você não perde corridas).
        </p>
      </div>
    </AppLayout>
  );
}