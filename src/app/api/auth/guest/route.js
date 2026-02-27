import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    await dbConnect();

    const { deviceId } = await req.json();
    if (!deviceId) {
      return NextResponse.json(
        { success: false, message: "DeviceId required" },
        { status: 400 }
      );
    }

    // 🔍 Find existing guest by device
    let user = await User.findOne({
      role: "guest",
      devices: deviceId,
    });

    // ➕ Create guest if not exists
    if (!user) {
      user = await User.create({
        name: "Guest User",
        role: "guest",
        devices: [deviceId],
        isGuest: true,
      });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role, deviceId },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return NextResponse.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        isGuest: true,
      },
    });
  } catch (err) {
    console.error("GUEST LOGIN ERROR:", err);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
