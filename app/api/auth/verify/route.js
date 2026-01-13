import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';

export async function POST(req) {
  try {
    const { email, otp } = await req.json();
    
    // Debugging: Show what we received
    console.log("---------------------------------");
    console.log("🔍 Verifying OTP for:", email);
    console.log("Code received:", otp);
    console.log("---------------------------------");

    if (!email || !otp) {
      return NextResponse.json({ message: "Email and OTP are required" }, { status: 400 });
    }

    await connectToDatabase();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // Check if OTP matches
    if (user.otp.code !== otp) {
      return NextResponse.json({ message: "Invalid OTP. Please try again." }, { status: 400 });
    }

    // OTP is correct!
    user.isVerified = true;
    user.otp = undefined; // Clear the OTP
    await user.save();

    console.log("✅ Verification Successful!");

    return NextResponse.json({ message: "Email verified successfully" }, { status: 200 });

  } catch (error) {
    console.error("Verify Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}