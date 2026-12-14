"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import axios from "axios";

export default function Dashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState(""); 

  useEffect(() => {
    // 1. GET USER FROM LOCAL STORAGE
    const email = localStorage.getItem("userEmail");

    if (!email) {
      router.push("/login");
      return;
    }

    setUserEmail(email);

    // 2. FETCH PROFILE FOR THIS SPECIFIC USER
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`/api/profile?email=${email}`);
        setProfile(res.data.profile);
      } catch (error) {
        console.log("No profile found, user needs to create one.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

    const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("userEmail");
    alert("Logged out successfully");
    router.push("/login");
  };

  if (!userEmail) return null; 

  return (
    <div className="min-h-screen bg-gray-100">
      {/* --- Navbar --- */}
      <nav className="bg-white shadow-md p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
             {userEmail.charAt(0).toUpperCase()}
           </div>
           <h1 className="text-xl font-bold text-gray-800">Sports Connect</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-600">Welcome, {userEmail}</span>
          <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm font-bold transition">
            Logout
          </button>
        </div>
      </nav>

      {/* --- Main Content --- */}
      <div className="max-w-4xl mx-auto mt-10 p-6">
        
        {/* Welcome Card */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-8 text-white shadow-lg mb-8">
          <h2 className="text-3xl font-bold mb-2">Ready to Play?</h2>
          <p className="opacity-90">Find players, join matches, and track your sports journey.</p>
        </div>

        {/* Action Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          
          {/* 1. PROFILE CARD */}
          {loading ? (
            <div className="p-6 bg-white rounded-lg shadow animate-pulse text-gray-500">Loading...</div>
          ) : profile ? (
            <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-500">
              <h3 className="text-xl font-bold text-gray-900 mb-4">✅ Your Player Profile</h3>
              
              <div className="space-y-3 text-gray-800"> 
                <p><strong className="font-semibold text-black">Email:</strong> {profile.email}</p>
                <p><strong className="font-semibold text-black">Age:</strong> {profile.age}</p>
                
                <div className="flex items-center gap-2">
                  <strong className="font-semibold text-black">Availability:</strong> 
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                    {profile.availability}
                  </span>
                </div>

                <div>
                    <strong className="font-semibold text-black">Sports:</strong>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {profile.sports.map(s => (
                            <span key={s} className="bg-gray-100 border border-gray-300 px-3 py-1 rounded text-sm text-gray-800 font-medium">
                              {s}
                            </span>
                        ))}
                    </div>
                </div>

                {profile.location && (
                    <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                      <p className="text-sm text-gray-700">
                        📍 <strong>Location:</strong> {profile.location.address || "Location Set"}
                      </p>
                    </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Create Player Profile</h3>
                <p className="text-gray-500 mb-4 text-sm">Setup your sports profile so others can find you.</p>
                <button 
                  onClick={() => router.push("/profile/create")} 
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                + Create Profile
                </button>
            </div>
          )}

          {/* 2. FIND PLAYERS CARD (NEW) */}
          <div 
            onClick={() => router.push("/find-players")}
            className="bg-white p-6 rounded-lg shadow border border-gray-200 cursor-pointer hover:border-blue-500 hover:shadow-lg transition group"
          >
              <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-600">🔍 Find Players</h3>
                  <span className="text-2xl">🏃‍♂️</span>
              </div>
              <p className="text-gray-500 text-sm">
                  Browse players in your area, view their sports interests, and connect for a match.
              </p>
          </div>

          {/* 3. UPCOMING MATCHES CARD */}
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200 opacity-60">
            <h3 className="text-xl font-bold text-gray-800 mb-2">Upcoming Matches</h3>
            <p className="text-gray-500 mb-4 text-sm">You haven't joined any matches yet.</p>
          </div>

        </div>
      </div>
    </div>
  );
}