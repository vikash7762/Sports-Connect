"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

const ICONS = { Cricket: "🏏", Football: "⚽", Badminton: "🏸", Basketball: "🏀", Tennis: "🎾" };

export default function FindPlayers() {
  const router = useRouter();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sportFilter, setSportFilter] = useState("All");

  useEffect(() => {
    axios.get("/api/players")
      .then((res) => setPlayers(res.data.players))
      .catch((error) => {
        if (error.response?.status === 401) router.push("/login");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const shown = players.filter((p) => sportFilter === "All" || p.sports.includes(sportFilter));

  const gmailLink = (player) =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(player.email)}` +
    `&su=${encodeURIComponent("Let's play sports!")}` +
    `&body=${encodeURIComponent(`Hi, I saw your profile on Sports Connect. You play ${player.sports[0]} too. Want to play a match sometime?`)}`;

  return (
    <div className="min-h-screen bg-[#f4efe6] p-5 text-[#121212]">
      <div className="mx-auto max-w-5xl">
        <button onClick={() => router.push("/dashboard")} className="mb-6 font-bold underline">← Dashboard</button>
        <h1 className="text-6xl md:text-8xl">Find your <span className="text-[#ff4d2e]">team-mate</span></h1>

        <div className="my-7 flex flex-wrap gap-2">
          {["All", "Cricket", "Football", "Badminton", "Tennis", "Basketball"].map((sport) => (
            <button key={sport} onClick={() => setSportFilter(sport)}
              className={`rounded-full border-2 border-[#121212] px-5 py-2 font-bold transition hover:-rotate-2 ${sportFilter === sport ? "bg-[#121212] text-[#f4efe6]" : "bg-transparent"}`}>
              {ICONS[sport]} {sport}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="animate-pulse">Loading players...</p>
        ) : shown.length === 0 ? (
          <p className="rounded-3xl border-2 border-dashed border-[#121212] py-12 text-center">No players found for this sport yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((player) => (
              <div key={player._id} className="flex flex-col rounded-3xl border-2 border-[#121212] bg-[#fffaf0] p-6 transition hover:-translate-y-1 hover:-rotate-1 hover:shadow-[8px_8px_0_#121212]">
                <h3 className="truncate text-3xl">{player.email?.split("@")[0] || "Player"}</h3>
                <p className="mb-3">{player.age} yrs · Free: {player.availability}</p>
                {player.distance != null && (
                  <p className="font-[Anton] text-5xl leading-none text-[#ff4d2e]">{player.distance} KM</p>
                )}
                <div className="my-4 flex flex-wrap gap-2">
                  {player.sports.map((s) => (
                    <span key={s} className="rounded-full border-2 border-[#121212] px-3 py-1 text-sm font-bold">{ICONS[s]} {s}</span>
                  ))}
                </div>
                <div className="mt-auto flex gap-2">
                  <a href={gmailLink(player)} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-full border-2 border-[#121212] bg-[#121212] py-2 text-center font-bold text-[#f4efe6] no-underline">
                    Email on Gmail
                  </a>
                  <button onClick={() => navigator.clipboard.writeText(player.email).then(() => alert("Email copied"))} className="rounded-full border-2 border-[#121212] px-4 font-bold">Copy</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}