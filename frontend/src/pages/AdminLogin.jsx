import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { session, setSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (session?.role === "admin") navigate("/aman/dashboard", { replace: true });
  }, [session, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await api.adminLogin(email, password);
      setSession({ token: data.token, role: "admin", admin: data.admin });
      navigate("/aman/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-frost p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-[32px] border border-silver bg-white p-8 shadow-soft">
        <div className="mb-8 grid h-14 w-14 place-items-center rounded-3xl bg-ocean text-white">
          <ShieldCheck />
        </div>
        <h1 className="text-3xl font-semibold text-ink">Admin console</h1>
        <p className="mt-3 text-sm text-slate-600">Use the credentials from backend environment variables.</p>
        <div className="mt-8 space-y-4">
          <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button className="mt-6 w-full rounded-full bg-ocean px-5 py-3 font-semibold text-white">Login</button>
      </form>
    </main>
  );
}
