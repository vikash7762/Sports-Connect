"use client";
import { useState, useEffect } from "react"; // Added useEffect here
import { useRouter } from "next/navigation";
import axios from "axios";

export default function CreateProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState("Not detected");
  
  const [formData, setFormData] = useState({
    email: "", 
    age: "",
    sports: [],
    availability: "Weekend",
    location: { lat: null, lng: null, address: "" }
  });

  // 1. NEW: Auto-fill email from Local Storage when page loads
  useEffect(() => {
    const storedEmail = localStorage.getItem("userEmail");
    if (storedEmail) {
        setFormData(prev => ({ ...prev, email: storedEmail }));
    } else {
        // Optional: If no user is logged in, send them to login
        router.push("/login");
    }
  }, [router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSportChange = (sport) => {
    setFormData(prev => {
      const exists = prev.sports.includes(sport);
      if (exists) {
        return { ...prev, sports: prev.sports.filter(s => s !== sport) };
      } else {
        return { ...prev, sports: [...prev.sports, sport] };
      }
    });
  };

  const handleGetLocation = () => {
    setLocationStatus("Detecting...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              address: "Current Location"
            }
          }));
          setLocationStatus("✅ Location Found!");
        },
        (error) => {
          console.error("Location Error:", error.message, error.code);
          setFormData(prev => ({
            ...prev,
            location: {
              lat: 28.6139,
              lng: 77.2090,
              address: "Default Location (Dev Mode)"
            }
          }));
          setLocationStatus("⚠️ Used Default (GPS Blocked)");
        }
      );
    } else {
      alert("Geolocation is not supported");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/profile', formData);
      if (response.status === 200) {
        alert("Profile Saved Successfully!");
        router.push("/dashboard");
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Create Your Sports Profile</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Email (UPDATED: Read-Only & Grey) */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Your Email</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} // Controlled value
              readOnly // Cannot be edited
              placeholder="Enter your email"
              required 
              className="w-full p-2 border rounded mt-1 bg-gray-200 text-gray-600 cursor-not-allowed" 
              // Removed onChange because it is read-only
            />
          </div>

          {/* Age & Availability */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-bold text-black mb-1">Age</label>
              <input 
                type="number" 
                name="age" 
                required 
                className="w-full p-2 border border-gray-400 rounded text-black focus:border-blue-500"
                onChange={handleChange} 
              />
            </div>
            <div>
               <label className="block text-base font-bold text-black mb-1">Availability</label>
               <select 
                 name="availability" 
                 className="w-full p-2 border border-gray-400 rounded text-black focus:border-blue-500"
                 onChange={handleChange}
               >
                 <option value="Weekend">Weekends Only</option>
                 <option value="Weekday">Weekdays Only</option>
                 <option value="Both">Flexible (Both)</option>
               </select>
            </div>
          </div>

          {/* Sports Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Sports</label>
            <div className="flex flex-wrap gap-3">
              {["Cricket", "Football", "Badminton", "Tennis", "Basketball"].map((sport) => (
                <button
                  key={sport}
                  type="button"
                  onClick={() => handleSportChange(sport)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${
                    formData.sports.includes(sport) 
                      ? "bg-blue-600 text-white border-blue-600" 
                      : "bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200"
                  }`}
                >
                  {sport}
                </button>
              ))}
            </div>
          </div>

          {/* Location Section */}
          <div className="border p-4 rounded bg-blue-50">
            <label className="block text-sm font-medium text-blue-900 mb-2">Location</label>
            <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{locationStatus}</span>
                <button 
                  type="button" 
                  onClick={handleGetLocation}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  📍 Auto-Detect
                </button>
            </div>
            {formData.location.lat && (
                <p className="text-xs text-green-600 mt-2">
                    Coordinates: {formData.location.lat.toFixed(4)}, {formData.location.lng.toFixed(4)}
                </p>
            )}
          </div>

          <button disabled={loading} className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700">
            {loading ? "Saving Profile..." : "Save Profile"}
          </button>

        </form>
      </div>
    </div>
  );
}