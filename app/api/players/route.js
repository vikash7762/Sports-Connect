import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Profile from '@/models/Profile';

export async function GET(req) {
  try {
    await connectToDatabase();
    
    // Fetch all profiles from the database
    const players = await Profile.find({});

    return NextResponse.json({ players }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}