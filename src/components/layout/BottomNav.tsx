import { NavLink } from "react-router-dom";

export default function BottomNav() {
  return (
    <nav className="h-14 border-t flex justify-around items-center">
      <NavLink to="/home" className="text-sm">
        Home
      </NavLink>

      <NavLink to="/run" className="text-sm">
        Run
      </NavLink>

      <NavLink to="/ranking" className="text-sm">
        Ranking
      </NavLink>

      <NavLink to="/profile" className="text-sm">
        Profile
      </NavLink>
    </nav>
  );
}
