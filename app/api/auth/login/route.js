import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { startSession } from '@/lib/session';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return NextResponse.json({ message: "Email and password required" }, { status: 400 });
    }

    await connectToDatabase();
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    let isMatch = await bcrypt.compare(password, user.password || '');

    // Old accounts were saved without hashing: fix them at their next login
    if (!isMatch && user.password === password && !password.startsWith('$2')) {
      user.password = await bcrypt.hash(password, 10);
      await user.save();
      isMatch = true;
    }

    if (!isMatch) {
      return NextResponse.json({ message: "Invalid password" }, { status: 401 });
    }

    await startSession(user.email);
    return NextResponse.json({
      message: "Login successful",
      user: { id: user._id, name: user.fullName, email: user.email }
    }, { status: 200 });

  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}