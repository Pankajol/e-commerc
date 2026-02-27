import mongoose from "mongoose";

const OtpSchema = new mongoose.Schema({
  value: { type: String, index: true },
  method: String, // sms | email | whatsapp | totp
  otp: String,
  expiresAt: Date,
}, { timestamps: true });

export default mongoose.models.OTP || mongoose.model("OTP", OtpSchema);
