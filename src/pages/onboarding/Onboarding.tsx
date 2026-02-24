import { useNavigate } from "react-router-dom";

export default function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-bold">RunClash 🚀</h1>

      <p className="text-center max-w-sm text-gray-600">
        Corra, acumule quilômetros e dispute rankings com outros corredores.
      </p>

      <button
        onClick={() => navigate("/onboarding/avatar")}
        className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold"
      >
        Começar
      </button>
    </div>
  );
}
