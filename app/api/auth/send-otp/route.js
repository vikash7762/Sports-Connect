import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import User from '@/models/User';
import { sendOtpEmail } from '@/lib/email';

export async function POST(req) {
  try {
    const { email, fullName, phoneNumber } = await req.json();
    await connectToDatabase();

    // 1. Check if user already exists
    let user = await User.findOne({ email });

    // 2. If user exists and is ALREADY verified, stop them
    if (user && user.isVerified) {
      return NextResponse.json({ message: "Account already exists. Please Login." }, { status: 400 });
    }

    // 3. Generate OTP
    const otpCode = Math.floor(1000 + Math.random() * 9000).toString(); // 4 digit code
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins from now

    // 4. Create or Update the Pending User
    if (user) {
      // User exists but wasn't verified, so update their OTP
      user.otp = { code: otpCode, expiresAt: otpExpires };
      user.fullName = fullName; // Update name just in case
      user.phoneNumber = phoneNumber;
      await user.save();
    } else {
      // Create a new "Pending" user
      await User.create({
        fullName,
        email,
        phoneNumber,
        isVerified: false, // Important!
        otp: { 
            code: otpCode, 
            expiresAt: otpExpires 
        }
      });
    }

    // 5. Send the Real Email
    const emailSent = await sendOtpEmail(email, otpCode);

    if (!emailSent) {
        return NextResponse.json({ message: "Failed to send email. Check server logs." }, { status: 500 });
    }

    return NextResponse.json({ message: "OTP sent to email" }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: "Server Error: " + error.message }, { status: 500 });
  }
}