import React from "react";
import { LogOut, Printer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout({ title, subtitle, children }) {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  function logout() {
    setSession(null);
    navigate("/app");
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dff2ff,transparent_36%),#f6f9fc]">
      <header className="sticky top-0 z-20 border-b border-silver/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-ink text-white">
              <Printer size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-ocean">Printsd</p>
              <h1 className="text-xl font-semibold text-ink">{title}</h1>
            </div>
          </div>
          <button
            onClick={logout}
            className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-silver bg-white text-ink shadow-sm"
            title="Sign out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-4 py-8">
        {subtitle && <p className="mb-6 max-w-2xl text-sm leading-6 text-slate-600">{subtitle}</p>}
        {children}
      </section>
    </main>
  );
}
