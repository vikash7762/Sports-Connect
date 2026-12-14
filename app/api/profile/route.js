import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Profile from '@/models/Profile';
import { getSessionEmail } from '@/lib/session';

export async function POST(req) {
  try {
    const email = await getSessionEmail();
    if (!email) {
      return NextResponse.json({ message: "Please log in again" }, { status: 401 });
    }

    const { age, sports, availability, location } = await req.json();
    if (!age || !location) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    if (Number(age) < 18) {
      return NextResponse.json({ message: "You must be 18 or older" }, { status: 400 });
    }

    await connectToDatabase();
    const profile = await Profile.findOneAndUpdate(
      { email },
      {
        email, age, sports, availability,
        location: { lat: location.lat, lng: location.lng, address: location.address }
      },
      { new: true, upsert: true }
    );

    return NextResponse.json({ message: "Profile saved successfully", profile }, { status: 200 });

  } catch (error) {
    console.error("Profile Save Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const email = await getSessionEmail();
    if (!email) {
      return NextResponse.json({ message: "Please log in again" }, { status: 401 });
    }

    await connectToDatabase();
    const profile = await Profile.findOne({ email });
    if (!profile) {
      return NextResponse.json({ message: "Profile not found" }, { status: 404 });
    }

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    console.error("Fetch Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}