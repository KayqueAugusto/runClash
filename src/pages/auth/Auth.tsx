import { useNavigate } from "react-router-dom";
import { useUser } from "../../contexts/UserContext";

export default function Auth() {
  const navigate = useNavigate();
  const { avatar, login } = useUser();

  function handleLogin() {
    login();
    navigate("/home");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold">RunClash</h1>

      {avatar && (
        <p className="text-lg">
          Avatar escolhido:{" "}
          <span className="font-semibold">
            {avatar === "male" ? "🧍‍♂️ Masculino" : "🧍‍♀️ Feminino"}
          </span>
        </p>
      )}

      <p className="text-gray-600">
        Entre ou crie sua conta para continuar
      </p>

      <div className="flex flex-col gap-4 w-64">
        <button
          onClick={handleLogin}
          className="w-full py-3 bg-purple-600 text-white rounded-lg font-semibold"
        >
          Entrar
        </button>

        <button className="w-full py-3 border border-purple-600 text-purple-600 rounded-lg font-semibold">
          Criar conta
        </button>
      </div>
    </div>
  );
}
