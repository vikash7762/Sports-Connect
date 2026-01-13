import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: "Email and Password are required" }, { status: 400 });
    }

    await connectToDatabase();

    // Find the user
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // Security Check: Only allow setting password if they verified OTP
    if (!user.isVerified) {
      return NextResponse.json({ message: "You must verify email first." }, { status: 400 });
    }

    // Hash the password (encrypt it)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update User
    user.password = hashedPassword;
    await user.save();

    return NextResponse.json({ message: "Account created successfully" }, { status: 200 });

  } catch (error) {
    console.error("Password Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}