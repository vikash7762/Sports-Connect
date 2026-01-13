import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';

export async function POST(req) {
  try {
    // We only need email and the OTP code to verify
    const { email, otp, password } = await req.json(); 

    await connectToDatabase();

    // 1. Find the pending user
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: "User not found. Please restart signup." }, { status: 400 });
    }

    // 2. Check if OTP matches and is not expired
    if (user.otp.code !== otp || new Date() > user.otp.expiresAt) {
        return NextResponse.json({ message: "Invalid or Expired OTP" }, { status: 400 });
    }

    // 3. SUCCESS: Verify the user and save password
    user.isVerified = true;
    user.password = password; // "otp-verified-user" or whatever you send
    user.otp = undefined; // Clear the OTP so it can't be used again
    await user.save();

    return NextResponse.json({ message: "Account Verified Successfully" }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: "Server Error: " + error.message }, { status: 500 });
  }
}