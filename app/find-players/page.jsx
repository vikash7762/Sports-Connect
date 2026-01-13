"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function FindPlayers() {
  const router = useRouter();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myEmail, setMyEmail] = useState("");
  const [sportFilter, setSportFilter] = useState("All"); // 1. NEW FILTER STATE

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    setMyEmail(email || "");

    const fetchPlayers = async () => {
      try {
        const res = await axios.get('/api/players');
        setPlayers(res.data.players);
      } catch (error) {
        console.error("Failed to fetch players");
      } finally {
        setLoading(false);
      }
    };
    fetchPlayers();
  }, []);

  // 2. NEW FILTER LOGIC
  const filteredPlayers = players.filter(player => {
    // Hide myself
    if (player.email === myEmail) return false;
    
    // Check Sport Filter
    if (sportFilter !== "All" && !player.sports.includes(sportFilter)) {
        return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header & Filter Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Find Players Nearby</h1>
                <p className="text-gray-500 text-sm">Connect with sports enthusiasts in your area.</p>
            </div>
            
            <div className="flex items-center gap-4">
                {/* FILTER DROPDOWN */}
                <select 
                    value={sportFilter}
                    onChange={(e) => setSportFilter(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg text-gray-700 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="All">All Sports</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Football">Football</option>
                    <option value="Badminton">Badminton</option>
                    <option value="Tennis">Tennis</option>
                    <option value="Basketball">Basketball</option>
                </select>

                <button onClick={() => router.push("/dashboard")} className="text-blue-600 font-semibold hover:underline">
                    ← Back
                </button>
            </div>
        </div>

        {loading ? (
            <p className="text-center text-gray-500">Loading players...</p>
        ) : (
            <div className="grid md:grid-cols-3 gap-6">
                {/* 3. HANDLE EMPTY STATE */}
                {filteredPlayers.length === 0 ? (
                    <div className="col-span-3 text-center py-12 bg-white rounded-lg shadow">
                        <p className="text-gray-500 text-lg">No players found matching "{sportFilter}".</p>
                        <button onClick={() => setSportFilter("All")} className="text-blue-600 underline mt-2">Clear Filter</button>
                    </div>
                ) : (
                    filteredPlayers.map((player) => (
                        <div key={player._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-600">
                                    {player.email ? player.email.charAt(0).toUpperCase() : "?"}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900">{player.email ? player.email.split('@')[0] : "Player"}</h3>
                                    <p className="text-sm text-gray-500">{player.age} years old</p>
                                </div>
                            </div>

                            <div className="mb-4">
                                <div className="flex flex-wrap gap-2">
                                    {player.sports.map(s => (
                                        <span key={s} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t pt-4 flex justify-between items-center">
                                <span className="text-sm text-green-600 font-medium">
                                    🟢 {player.availability}
                                </span>
                                
                                {/* 4. WORKING CONNECT BUTTON (Mailto Link) */}
                                <a 
                                    href={`mailto:${player.email}?subject=Let's Play Sports!&body=Hi, I saw your profile on Sports Connect and noticed you also play ${player.sports[0]}. Would you like to play a match sometime?`}
                                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-blue-700 transition"
                                >
                                    Connect
                                </a>
                            </div>
                        </div>
                    ))
                )}
            </div>
        )}
      </div>
    </div>
  );
}