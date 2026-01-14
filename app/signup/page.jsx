"use client";
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Signup() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [userOtp, setUserOtp] = useState(""); 
  
  // 1. ADDED PASSWORD TO STATE
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "", // <--- Added this
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- STEP 1: SEND EMAIL OTP ---
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);

    // FIX: Send null if phone is empty (prevents database unique error)
    const payload = {
        ...formData,
        phoneNumber: formData.phoneNumber ? formData.phoneNumber : null
    };

    try {
        // We only send OTP here; we don't save the user yet
        await axios.post('/api/auth/send-otp', payload);
        
        alert(`✅ OTP sent to ${formData.email}. Please check your Inbox (and Spam).`);
        setStep(2);

    } catch (error) {
        console.error(error);
        alert(error.response?.data?.message || "Failed to send OTP");
    } finally {
        setLoading(false);
    }
  };

  // --- STEP 2: VERIFY OTP & CREATE ACCOUNT ---
  const handleVerifyAndSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = { 
          email: formData.email, 
          otp: userOtp, 
          password: formData.password, // <--- 2. SEND THE REAL PASSWORD
          fullName: formData.fullName, // (Optional: ensure backend gets name if needed here)
          phoneNumber: formData.phoneNumber ? formData.phoneNumber : null
      };

      // Call the "Signup/Verify" API
      const response = await axios.post('/api/auth/signup', payload);

      if (response.status === 200 || response.status === 201) {
        localStorage.setItem("userEmail", formData.email);
        alert("🎉 Email Verified! Account Created Successfully.");
        router.push("/dashboard"); // Redirect to home/dashboard
      }
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Verification Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md border border-gray-700">
        
        <h2 className="text-3xl font-bold mb-2 text-center text-blue-400">
            {step === 1 ? "Create Account" : "Verify Email"}
        </h2>
        <p className="text-gray-400 text-center mb-6 text-sm">
            {step === 1 ? "Join the community of sports lovers" : `Enter the code sent to ${formData.email}`}
        </p>

        {/* --- STEP 1 FORM --- */}
        {step === 1 && (
            <form onSubmit={handleSendOtp} className="space-y-4">
            
            {/* Full Name */}
            <div>
                <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                <input type="text" name="fullName" required 
                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 outline-none" onChange={handleChange} />
            </div>

            {/* Email */}
            <div>
                <label className="block text-sm text-gray-400 mb-1">Email</label>
                <input type="email" name="email" required 
                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 outline-none" onChange={handleChange} />
            </div>

            {/* 3. ADDED PASSWORD INPUT */}
            <div>
                <label className="block text-sm text-gray-400 mb-1">Password</label>
                <input type="password" name="password" required minLength={6} placeholder="Min 6 chars"
                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 outline-none" onChange={handleChange} />
            </div>

            {/* Phone Field */}
            <div>
                <label className="block text-sm text-gray-400 mb-1">Phone Number (Optional)</label>
                <input type="number" name="phoneNumber" placeholder="Optional"
                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 outline-none" onChange={handleChange} />
            </div>

            <button disabled={loading} className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700 transition">
                {loading ? "Sending..." : "Send OTP via Email"}
            </button>
            </form>
        )}

        {/* --- STEP 2 FORM (OTP) --- */}
        {step === 2 && (
            <form onSubmit={handleVerifyAndSignup} className="space-y-6">
                <div>
                    <label className="block text-sm text-gray-400 mb-1">Enter OTP from Email</label>
                    <input 
                        type="text" 
                        value={userOtp}
                        onChange={(e) => setUserOtp(e.target.value)}
                        placeholder="XXXX" 
                        required 
                        className="w-full p-4 text-center text-2xl tracking-widest bg-gray-700 rounded border border-gray-600 focus:border-green-500 outline-none" 
                    />
                </div>

                <button disabled={loading} className="w-full bg-green-600 text-white p-3 rounded font-bold hover:bg-green-700 transition">
                    {loading ? "Verifying..." : "Verify & Signup"}
                </button>

                <button type="button" onClick={() => setStep(1)} className="w-full text-gray-400 text-sm hover:text-white">
                    Wrong Email? Go Back
                </button>
            </form>
        )}

        <p className="mt-4 text-center text-gray-400">
          Already have an account? <Link href="/login" className="text-blue-400 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}