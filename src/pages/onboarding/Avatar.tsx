import { useNavigate } from "react-router-dom";
import { useUser } from "../../contexts/UserContext";

export default function Avatar() {
  const navigate = useNavigate();
  const { setAvatar, completeOnboarding } = useUser();

  function handleSelectAvatar(selectedAvatar: string) {
  setAvatar(selectedAvatar);
  completeOnboarding();
  navigate("/auth");
}

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6">
      <h1 className="text-3xl font-bold">Escolha seu avatar</h1>

      <div className="flex gap-6">
        <button
          onClick={() => handleSelectAvatar("male")}
          className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-2xl"
        >
          🧍‍♂️
        </button>

        <button
          onClick={() => handleSelectAvatar("female")}
          className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-2xl"
        >
          🧍‍♀️
        </button>
      </div>
    </div>
  );
}
