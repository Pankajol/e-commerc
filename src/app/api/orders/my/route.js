import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    await dbConnect();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json({ success: false, msg: "Unauthorized" }, { status: 401 });
    }

    const user = verifyJWT(token);

    const orders = await Order.find({ userId: user.id }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, orders });
  } catch (err) {
    console.error("My orders error:", err);
    return NextResponse.json({ success: false, msg: "Server error" }, { status: 500 });
  }
}
