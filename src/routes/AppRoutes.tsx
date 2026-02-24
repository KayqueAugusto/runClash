import { Routes, Route, Navigate } from "react-router-dom";
import Onboarding from "../pages/onboarding/Onboarding";
import Avatar from "../pages/onboarding/Avatar";
import Auth from "../pages/auth/Auth";
import { useUser } from "../contexts/UserContext";
import Home from "../pages/home/Home";
import Run from "../pages/run/Run";
import Ranking from "../pages/ranking/Ranking";
import Profile from "../pages/profile/Profile";



function Placeholder({ title }: { title: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <h1 className="text-2xl font-semibold">{title}</h1>
    </div>
  );
}

export function AppRoutes() {
  const { onboardingCompleted, isAuthenticated } = useUser();

  return (
    <Routes>
      {/* Rota raiz com decisão */}
      <Route
        path="/"
        element={
          onboardingCompleted ? (
            <Navigate to="/auth" replace />
          ) : (
            <Navigate to="/onboarding" replace />
          )
        }
      />

      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/onboarding/avatar" element={<Avatar />} />
      <Route path="/auth" element={<Auth />} />
      <Route
        path="/home"
        element={
          isAuthenticated ? (
            <Home />
          ) : (
            <Navigate to="/auth" replace />
          )
        }
      />

      <Route
  path="/run"
  element={
    isAuthenticated ? <Run /> : <Navigate to="/auth" replace />
  }
/>

<Route
  path="/ranking"
  element={
    isAuthenticated ? <Ranking /> : <Navigate to="/auth" replace />
  }
/>

<Route
  path="/profile"
  element={
    isAuthenticated ? <Profile /> : <Navigate to="/auth" replace />
  }
/>



      {/* Fallback */}
      <Route path="*" element={<Placeholder title="404" />} />
    </Routes>
  );
}
