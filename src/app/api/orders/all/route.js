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

    const roles = user?.roles || [];
    const isAdmin = roles.includes("Admin") || roles.includes("Owner") || roles.includes("Manager");

    if (!isAdmin) {
      return NextResponse.json({ success: false, msg: "Forbidden" }, { status: 403 });
    }

    const orders = await Order.find().sort({ createdAt: -1 });

    return NextResponse.json({ success: true, orders });
  } catch (err) {
    console.error("All orders error:", err);
    return NextResponse.json({ success: false, msg: "Server error" }, { status: 500 });
  }
}
