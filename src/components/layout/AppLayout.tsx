import { ReactNode } from "react";
import BottomNav from "./BottomNav";

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="h-14 flex items-center justify-center border-b">
        <h1 className="text-lg font-bold">RunClash</h1>
      </header>

      {/* Conteúdo */}
      <main className="flex-1 p-4">{children}</main>

      {/* Menu inferior */}
      <BottomNav />
    </div>
  );
}
