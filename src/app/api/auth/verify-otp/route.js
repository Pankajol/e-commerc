import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import OTP from "@/models/Otp";
import jwt from "jsonwebtoken";

export async function POST(req) {
  await dbConnect();
  const { phone, otp } = await req.json();

  const record = await OTP.findOne({ phone });

  if (!record || record.otp !== otp || record.expiresAt < Date.now()) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  let user = await User.findOne({ phone });

  // ✅ Auto Signup
  if (!user) {
    user = await User.create({ phone, role: "customer" });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  await OTP.deleteOne({ phone });

  return NextResponse.json({ success: true, token });
}
