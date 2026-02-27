import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/db";
import User from "@/models/User";

export const runtime = "nodejs";

const SECRET = process.env.JWT_SECRET;

export async function GET(req) {
  try {
    const auth = req.headers.get("authorization") || "";
    const [, token] = auth.split(" ");

    if (!token) {
      return NextResponse.json(
        { success: false, msg: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, SECRET);

    await dbConnect();

    const user = await User.findById(decoded.id)
      .select("-password")
      .lean();

    if (!user) {
      return NextResponse.json(
        { success: false, msg: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name || "Customer",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "customer",
      },
    });

  } catch (err) {
    console.error("AUTH ME ERROR:", err);
    return NextResponse.json(
      { success: false, msg: "Failed to fetch user" },
      { status: 500 }
    );
  }
}
