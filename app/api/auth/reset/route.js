import { NextResponse } from 'next/server';
import { randomInt } from 'crypto';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import { sendOtpEmail } from '@/lib/email';

const reply = (message, status = 200) => NextResponse.json({ message }, { status });

export async function POST(req) {
  try {
    const { email, otp, password } = await req.json();
    if (typeof email !== 'string' || !email) return reply("Enter your email", 400);
    await connectToDatabase();

    // Step 1: send a code
    if (!otp) {
      const user = await User.findOne({ email, isVerified: true });
      // Do not send a new code if one was sent in the last minute
      const recent = user?.otp?.expiresAt > new Date(Date.now() + 9 * 60 * 1000);
      if (user && !recent) {
        const code = String(randomInt(100000, 1000000));
        user.otp = { code, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
        await user.save();
        if (!(await sendOtpEmail(email, code))) return reply("Could not send the email", 500);
      }
      return reply("If this account exists, a code has been sent to the email");
    }

    // Step 2: check the code and save the new password
    if (typeof password !== 'string' || password.length < 6) {
      return reply("Password must be at least 6 characters", 400);
    }
    // Each code allows only one try: it is removed as soon as it is checked
    const user = await User.findOneAndUpdate(
      { email, isVerified: true, 'otp.code': { $exists: true } },
      { $unset: { otp: 1 } }
    );
    if (!user || user.otp.code !== otp || new Date() > user.otp.expiresAt) {
      return reply("Wrong or expired code. Please request a new one.", 400);
    }
    await User.updateOne({ _id: user._id }, { password: await bcrypt.hash(password, 10) });
    return reply("Password changed. You can log in now.");
  } catch (error) {
    console.error("Reset Error:", error);
    return reply("Server error", 500);
  }
}