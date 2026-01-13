import mongoose from "mongoose";

const ProfileSchema = new mongoose.Schema({
  // 1. ADD MISSING FIELDS
  email: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  
  // 2. FIX SPORTS TYPE (Array of Strings)
  sports: {
    type: [String], 
    required: true,
  },

  availability: {
    type: String,
    enum: ['Weekend', 'Weekday', 'Both'],
    default: 'Weekend',
  },

  // 3. KEEP LOCATION FLEXIBLE OR MATCH FRONTEND
  // (This is the easiest way to make it work with your current form)
  location: {
    lat: Number,
    lng: Number,
    address: String
  }
}, { timestamps: true });

export default mongoose.models.Profile || mongoose.model("Profile", ProfileSchema);