"use client";
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // State to hold email & password
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Call the Login API
      const response = await axios.post('/api/auth/login', formData);

      if (response.status === 200) {
        // Save user details to LocalStorage (so we remember them)
        localStorage.setItem("userEmail", response.data.email || formData.email);
        localStorage.setItem("userId", response.data.id); // If your backend sends ID
        
        alert("🎉 Login Successful!");
        router.push("/dashboard"); // Redirect to the main app
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md border border-gray-700">
        
        <h2 className="text-3xl font-bold mb-2 text-center text-blue-400">
            Welcome Back
        </h2>
        <p className="text-gray-400 text-center mb-6 text-sm">
            Login to find your sports partner
        </p>

        <form onSubmit={handleLogin} className="space-y-6">
          
          {/* Email Input */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input 
                type="email" 
                name="email" 
                required 
                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 outline-none" 
                onChange={handleChange} 
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Password</label>
            <input 
                type="password" 
                name="password" 
                required 
                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 outline-none" 
                onChange={handleChange} 
            />
          </div>

          <button disabled={loading} className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700 transition">
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="mt-4 text-center">
          <Link href="/forgot-password" className="text-blue-400 hover:underline">Forgot password?</Link>
        </p>

        <p className="mt-4 text-center text-gray-400">
          Don't have an account? <Link href="/signup" className="text-blue-400 hover:underline">Sign Up</Link>
        </p>

      </div>
    </div>
  );
}