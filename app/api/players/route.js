import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Profile from '@/models/Profile';
import { getSessionEmail } from '@/lib/session';

// Distance between two points on Earth, in km (haversine formula)
function distanceKm(a, b) {
  if (a?.lat == null || a?.lng == null || b?.lat == null || b?.lng == null) return null;
  const rad = (deg) => (deg * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export async function GET() {
  try {
    const email = await getSessionEmail();
    if (!email) {
      return NextResponse.json({ message: "Please log in again" }, { status: 401 });
    }
    await connectToDatabase();

    const [me, profiles] = await Promise.all([
      Profile.findOne({ email }).lean(),
      Profile.find({ email: { $ne: email } }).lean(),
    ]);

    const players = profiles
      .map(({ location, ...player }) => {
        const km = distanceKm(me?.location, location);
        // Only a rounded distance is sent, never the exact coordinates
        return { ...player, distance: km === null ? null : Math.max(1, Math.round(km)) };
      })
      .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));

    return NextResponse.json({ players }, { status: 200 });
  } catch (error) {
    console.error("Players Error:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}