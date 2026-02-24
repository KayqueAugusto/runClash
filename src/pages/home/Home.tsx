import AppLayout from "../../components/layout/AppLayout";
import { useUser } from "../../contexts/UserContext";

export default function Home() {
  const { totalKm, runs, totalPoints } = useUser();

  return (
    <AppLayout>
      <h1 className="text-3xl font-bold mb-6">RunClash 🏃‍♂️🔥</h1>

      <div className="grid gap-4">
        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-600">Total acumulado</p>
          <p className="text-3xl font-bold">{totalKm.toFixed(1)} km</p>
        </div>

        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-600">Corridas registradas</p>
          <p className="text-3xl font-bold">{runs.length}</p>
        </div>

        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-600">Pontos totais</p>
          <p className="text-3xl font-bold">{totalPoints}</p>
        </div>
      </div>
    </AppLayout>
  );
}