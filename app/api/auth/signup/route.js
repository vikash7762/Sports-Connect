import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { startSession } from '@/lib/session';

export async function POST(req) {
  try {
    const { email, otp, password } = await req.json();

    if (typeof email !== 'string' || typeof otp !== 'string' || !otp ||
        typeof password !== 'string' || password.length < 6) {
      return NextResponse.json({ message: "Enter the OTP and a password of at least 6 characters" }, { status: 400 });
    }

    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ message: "User not found. Please restart signup." }, { status: 400 });
    }

    if (user.isVerified || user.otp?.code !== otp || new Date() > user.otp.expiresAt) {
      return NextResponse.json({ message: "Invalid or Expired OTP" }, { status: 400 });
    }

    user.isVerified = true;
    user.password = await bcrypt.hash(password, 10);
    user.otp = undefined;
    await user.save();
    await startSession(user.email);

    return NextResponse.json({ message: "Account Verified Successfully" }, { status: 200 });

  } catch (error) {
    console.error("Signup Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}