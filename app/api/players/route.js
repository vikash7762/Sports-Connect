import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Profile from '@/models/Profile';
import { getSessionEmail } from '@/lib/session';

export async function GET() {
  try {
    if (!(await getSessionEmail())) {
      return NextResponse.json({ message: "Please log in again" }, { status: 401 });
    }
    await connectToDatabase();

    // Never send anyone's exact coordinates to the browser
    const players = await Profile.find({}, '-location.lat -location.lng');

    return NextResponse.json({ players }, { status: 200 });
  } catch (error) {
    console.error("Players Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}