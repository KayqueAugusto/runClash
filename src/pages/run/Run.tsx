import { useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import { useUser } from "../../contexts/UserContext";

export default function Run() {
  const { addRun, runs } = useUser();

  const [distanceKm, setDistanceKm] = useState("");
  const [durationMin, setDurationMin] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!distanceKm || !durationMin) return;

    addRun({
      distanceKm: Number(distanceKm),
      durationMin: Number(durationMin),
      date: new Date().toISOString(),
    });

    setDistanceKm("");
    setDurationMin("");
  }

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold mb-6">Registrar corrida 🏃‍♂️</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mb-8">
        <input
          type="number"
          placeholder="Distância (km)"
          value={distanceKm}
          onChange={(e) => setDistanceKm(e.target.value)}
          className="border rounded-lg p-3"
        />

        <input
          type="number"
          placeholder="Duração (min)"
          value={durationMin}
          onChange={(e) => setDurationMin(e.target.value)}
          className="border rounded-lg p-3"
        />

        <button
          type="submit"
          className="bg-purple-600 text-white py-3 rounded-lg font-semibold"
        >
          Salvar corrida
        </button>
      </form>

      <div>
        <h2 className="text-lg font-semibold mb-3">Histórico</h2>

        {runs.length === 0 && (
          <p className="text-gray-500">Nenhuma corrida registrada ainda.</p>
        )}

        {runs.map((run) => (
          <div
            key={run.id}
            className="border rounded-lg p-3 mb-3"
          >
            <p><strong>{run.distanceKm} km</strong></p>
            <p>{run.durationMin} minutos</p>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}