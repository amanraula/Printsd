import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Printer } from "lucide-react";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function UserLogin() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const { session, setSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (session?.role === "user") navigate("/app/dashboard", { replace: true });
  }, [session, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      if (!otpSent) {
        await api.requestOtp(phoneNumber);
        setOtpSent(true);
      } else {
        const data = await api.verifyOtp(phoneNumber, otp);
        setSession({ token: data.token, role: "user", user: data.user });
        navigate("/app/dashboard");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,#dff2ff,transparent_42%),#f6f9fc] p-4">
      <form onSubmit={submit} className="glass w-full max-w-md rounded-[32px] p-8 shadow-soft">
        <div className="mb-8 grid h-14 w-14 place-items-center rounded-3xl bg-ink text-white">
          <Printer />
        </div>
        <h1 className="text-3xl font-semibold text-ink">Hostel printing, without the message chaos.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Sign in with your phone number. Prototype OTP is 1234.</p>
        <div className="mt-8 space-y-4">
          <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" placeholder="Phone number" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
          {otpSent && <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />}
        </div>
        {error && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button className="mt-6 w-full rounded-full bg-ink px-5 py-3 font-semibold text-white">{otpSent ? "Verify OTP" : "Send OTP"}</button>
      </form>
    </main>
  );
}
