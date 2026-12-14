"use client";
import { useState } from "react";
import Link from "next/link";
import axios from "axios";

const field = "w-full p-3 mb-4 rounded bg-gray-700 text-white border border-gray-600";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await axios.post("/api/auth/reset", sent ? { email, otp, password } : { email });
      setMessage(res.data.message);
      setOtp("");
      setPassword("");
      setSent(!sent);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
      if (sent && error.response?.data?.message?.startsWith("Wrong")) setSent(false);
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-gray-800 p-8 rounded-lg">
        <h1 className="text-3xl font-bold text-blue-400 mb-6 text-center">Reset password</h1>
        <input className={field} type="email" required placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {sent && (
          <>
            <input className={field} required inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6-digit code" value={otp} onChange={(e) => setOtp(e.target.value.trim())} />
            <input className={field} type={show ? "text" : "password"} autoComplete="new-password" required minLength={6} placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <label className="mb-4 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
              Show password
            </label>
          </>
        )}
        <button disabled={busy} className="w-full bg-blue-600 text-white py-3 rounded font-bold">
          {busy ? "Please wait..." : sent ? "Change password" : "Send code"}
        </button>
        {message && <p className="mt-4 text-center">{message}</p>}
        <p className="mt-4 text-center"><Link href="/login" className="text-blue-400 hover:underline">← Back to login</Link></p>
      </form>
    </div>
  );
}