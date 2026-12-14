"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

const ICONS = { Cricket: "🏏", Football: "⚽", Badminton: "🏸", Basketball: "🏀", Tennis: "🎾" };

export default function FindPlayers() {
  const router = useRouter();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myEmail, setMyEmail] = useState("");
  const [sportFilter, setSportFilter] = useState("All");

  useEffect(() => {
    setMyEmail(localStorage.getItem("userEmail") || "");
    axios.get("/api/players")
      .then((res) => setPlayers(res.data.players))
      .catch((error) => {
        if (error.response?.status === 401) router.push("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filteredPlayers = players.filter(
    (p) => p.email !== myEmail && (sportFilter === "All" || p.sports.includes(sportFilter))
  );

  const gmailLink = (player) =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(player.email)}` +
    `&su=${encodeURIComponent("Let's play sports!")}` +
    `&body=${encodeURIComponent(`Hi, I saw your profile on Sports Connect. You play ${player.sports[0]} too. Want to play a match sometime?`)}`;

  return (
    <div className="min-h-screen bg-[#0b1020] p-5 text-white">
      <div className="mx-auto max-w-5xl">
        <button onClick={() => router.push("/dashboard")} className="mb-6 font-semibold text-lime-400 hover:underline">← Dashboard</button>
        <h1 className="text-4xl font-black md:text-5xl">Find your <span className="text-lime-400">team-mate</span></h1>

        <div className="my-7 flex flex-wrap gap-2">
          {["All", "Cricket", "Football", "Badminton", "Tennis", "Basketball"].map((sport) => (
            <button key={sport} onClick={() => setSportFilter(sport)}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${sportFilter === sport ? "bg-lime-400 text-slate-900" : "bg-white/10 hover:bg-white/20"}`}>
              {ICONS[sport]} {sport}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-slate-400">Loading players...</p>
        ) : filteredPlayers.length === 0 ? (
          <p className="rounded-3xl bg-white/5 py-12 text-center text-slate-400">No players found for this sport yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlayers.map((player) => (
              <div key={player._id} className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-lime-400">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-300 to-emerald-400 text-2xl font-black text-slate-900">
                    {player.email?.charAt(0).toUpperCase() || "?"}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold">{player.email?.split("@")[0] || "Player"}</h3>
                    <p className="text-sm text-slate-400">{player.age} yrs · Free: {player.availability}</p>
                  </div>
                </div>
                <div className="mb-5 flex flex-wrap gap-2">
                  {player.sports.map((s) => (
                    <span key={s} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">{ICONS[s]} {s}</span>
                  ))}
                </div>
                <div className="mt-auto flex gap-2">
                  <a href={gmailLink(player)} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-full bg-lime-400 py-2 text-center text-sm font-bold text-slate-900">
                    Email on Gmail
                  </a>
                  <button onClick={() => navigator.clipboard.writeText(player.email).then(() => alert("Email copied"))} className="rounded-full border border-white/20 px-4 text-sm font-semibold">
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}