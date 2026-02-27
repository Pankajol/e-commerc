import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User"; // adjust model name
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";

export async function POST(req) {
  try {
    await dbConnect();

    /* ================= AUTH ================= */
    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json(
        { success: false, msg: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = verifyJWT(token);
    if (!decoded?.id) {
      return NextResponse.json(
        { success: false, msg: "Invalid token" },
        { status: 401 }
      );
    }

    /* ================= BODY ================= */
    const body = await req.json();
    const { name, phone, address } = body;

    /* ================= UPDATE ================= */
    const user = await User.findByIdAndUpdate(
      decoded.id,
      {
        $set: {
          name,
          email,
          phone,
          address,
        },
      },
      { new: true }
    ).select("-password");

    if (!user) {
      return NextResponse.json(
        { success: false, msg: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      msg: "Profile updated successfully",
      user,
    });
  } catch (err) {
    console.error("PROFILE UPDATE ERROR:", err);
    return NextResponse.json(
      { success: false, msg: "Server error" },
      { status: 500 }
    );
  }
}
