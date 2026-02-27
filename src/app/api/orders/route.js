import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(req) {
  await dbConnect();
  const user = verifyJWT(getTokenFromHeader(req));

  const orders = await Order.find({ userId: user.id })
    .sort({ createdAt: -1 });

  return NextResponse.json({ orders });
}
