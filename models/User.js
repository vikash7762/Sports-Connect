import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, "Full Name is required"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true, // No two users can have the same email
  },
  phoneNumber: {
    type: String,
    required: [false, "Phone Number is required"],
    unique: false, // No two users can have the same phone
  },
  password: {
    type: String,
    // Password is not required initially (only after OTP verify)
  },
  otp: {
    code: String,       // The 6-digit code
    expiresAt: Date     // When the code expires
  },
  isVerified: {
    type: Boolean,
    default: false,     // Starts as false, becomes true after OTP
  },
}, { timestamps: true }); // Adds 'createdAt' and 'updatedAt' automatically

// This check prevents "Model already compiled" errors in Next.js
export default mongoose.models.User || mongoose.model('User', UserSchema);