"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import axios from "axios";

const ICONS = { Cricket: "🏏", Football: "⚽", Badminton: "🏸", Basketball: "🏀", Tennis: "🎾" };
const box = "rounded-3xl border-2 border-[#121212] bg-[#fffaf0] p-7";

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
    <div className="min-h-screen bg-[#f4efe6] text-[#121212]">
      <nav className="mx-auto flex max-w-5xl items-center justify-between p-5">
        <h1 className="text-3xl">Sports<span className="text-[#ff4d2e]">Connect</span></h1>
        <button onClick={handleLogout} className="rounded-full border-2 border-[#121212] px-5 py-2 font-bold hover:bg-[#121212] hover:text-[#f4efe6]">
          Logout
        </button>
      </nav>

      <div className="mx-auto max-w-5xl space-y-6 p-5">
        <section className="relative overflow-hidden rounded-3xl border-2 border-[#121212] bg-[#ff4d2e] p-8 text-white shadow-[8px_8px_0_#121212] md:p-12">
          <span className="absolute -right-4 -top-6 animate-bounce text-[10rem] opacity-30">⚽</span>
          <p className="break-all font-bold">Hey, {name} 👋</p>
          <h2 className="my-3 text-6xl md:text-8xl">Ready<br />to play?</h2>
          <button onClick={() => router.push("/find-players")} className="rounded-full bg-[#121212] px-7 py-3 font-bold text-white transition hover:-rotate-2 hover:scale-105">
            Find Players →
          </button>
        </section>

        <div className="grid gap-6 md:grid-cols-3">
          <section className={`${box} md:col-span-2`}>
            {loading ? (
              <p className="animate-pulse">Loading your profile...</p>
            ) : profile ? (
              <>
                <h3 className="mb-5 text-3xl">Your player card</h3>
                <div className="mb-6 flex flex-wrap gap-3">
                  {profile.sports.map((sport) => (
                    <span key={sport} className="rounded-2xl border-2 border-[#121212] px-4 py-3 font-bold transition hover:-rotate-3 hover:bg-[#ffd23f]">
                      {ICONS[sport] || "🏅"} {sport}
                    </span>
                  ))}
                </div>
                <p>Age {profile.age} · Free on <b className="text-[#ff4d2e]">{profile.availability}</b> · 📍 {profile.location?.address || "Location set"}</p>
                <button onClick={() => router.push("/profile/create")} className="mt-5 font-bold underline">Edit profile</button>
              </>
            ) : (
              <>
                <h3 className="mb-2 text-3xl">Create your player card</h3>
                <p className="mb-5">Add your sports so others can find you.</p>
                <button onClick={() => router.push("/profile/create")} className="rounded-full border-2 border-[#121212] bg-[#ffd23f] px-6 py-3 font-bold">Create profile</button>
              </>
            )}
          </section>
          <section className={box}>
            <div className="text-4xl">🏆</div>
            <h3 className="mb-2 mt-3 text-3xl">Matches</h3>
            <p>Creating and joining games is coming soon.</p>
          </section>
        </div>
      </div>
    </div>
  );
}