import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Profile from '@/models/Profile';

// 1. POST: Saves the profile (Used by Create Profile Page)
export async function POST(req) {
  try {
    const body = await req.json();
    const { email, age, sports, availability, location } = body;

    // Validate Basic Fields
    if (!email || !age || !location) {
        return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    // Create or Update the Profile
    const profile = await Profile.findOneAndUpdate(
        { email: email }, 
        {
            email, 
            age,
            sports,
            availability,
            location: {
                lat: location.lat,
                lng: location.lng,
                address: location.address
            }
        },
        { new: true, upsert: true } // Create if doesn't exist
    );

    console.log("✅ Profile Saved for:", email);

    return NextResponse.json({ 
        message: "Profile saved successfully", 
        profile 
    }, { status: 200 });

  } catch (error) {
    console.error("Profile Save Error:", error);
    return NextResponse.json({ message: "Server error: " + error.message }, { status: 500 });
  }
}

// 2. GET: Fetches the profile (Used by Dashboard)
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ message: "Email required" }, { status: 400 });
    }

    await connectToDatabase();
    
    // Find the profile for this specific email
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