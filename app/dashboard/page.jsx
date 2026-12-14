"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import axios from "axios";

const ICONS = { Cricket: "🏏", Football: "⚽", Badminton: "🏸", Basketball: "🏀", Tennis: "🎾" };
const card = "rounded-3xl border border-white/10 bg-white/5 p-7";

export default function Dashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (!email) {
      router.push("/login");
      return;
    }
    setUserEmail(email);

    axios.get("/api/profile")
      .then((res) => setProfile(res.data.profile))
      .catch((error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem("userEmail");
          router.push("/login");
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("userEmail");
    router.push("/login");
  };

  if (!userEmail) return null;
  const name = userEmail.split("@")[0];

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between p-5">
        <h1 className="text-xl font-extrabold">Sports<span className="text-lime-400">Connect</span></h1>
        <button onClick={handleLogout} className="rounded-full border border-white/20 px-5 py-2 text-sm font-semibold hover:bg-white/10">
          Logout
        </button>
      </nav>

      <main className="mx-auto max-w-5xl space-y-6 p-5">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-lime-300 to-emerald-400 p-8 text-slate-900 md:p-12">
          <span className="absolute -right-4 -top-6 text-[11rem] opacity-20">⚽</span>
          <p className="break-all font-semibold">Hey, {name} 👋</p>
          <h2 className="my-3 text-4xl font-black md:text-6xl">Ready to play?</h2>
          <p className="mb-6 max-w-md">Find a partner for your favourite sport and get on the field.</p>
          <button onClick={() => router.push("/find-players")} className="rounded-full bg-slate-900 px-7 py-3 font-bold text-white transition hover:scale-105">
            Find Players →
          </button>
        </section>

        <div className="grid gap-6 md:grid-cols-3">
          <section className={`${card} md:col-span-2`}>
            {loading ? (
              <p className="animate-pulse text-slate-400">Loading your profile...</p>
            ) : profile ? (
              <>
                <h3 className="mb-5 text-xl font-bold">Your player card</h3>
                <div className="mb-6 flex flex-wrap gap-3">
                  {profile.sports.map((sport) => (
                    <div key={sport} className="w-28 rounded-2xl bg-white/10 py-4 text-center transition hover:-translate-y-1 hover:bg-lime-400/20">
                      <div className="text-3xl">{ICONS[sport] || "🏅"}</div>
                      <div className="mt-1 text-sm font-semibold">{sport}</div>
                    </div>
                  ))}
                </div>
                <p className="text-slate-300">
                  Age {profile.age} · Free on <span className="text-lime-400">{profile.availability}</span> · 📍 {profile.location?.address || "Location set"}
                </p>
                <button onClick={() => router.push("/profile/create")} className="mt-5 text-sm font-semibold text-lime-400 hover:underline">
                  Edit profile
                </button>
              </>
            ) : (
              <>
                <h3 className="mb-2 text-xl font-bold">Create your player card</h3>
                <p className="mb-5 text-slate-400">Add your sports so others can find you.</p>
                <button onClick={() => router.push("/profile/create")} className="rounded-full bg-lime-400 px-6 py-3 font-bold text-slate-900">
                  Create profile
                </button>
              </>
            )}
          </section>

          <section className={card}>
            <div className="text-4xl">🏆</div>
            <h3 className="mb-2 mt-3 text-xl font-bold">Matches</h3>
            <p className="text-slate-400">Creating and joining games is coming soon.</p>
          </section>
        </div>
      </main>
    </div>
  );
}