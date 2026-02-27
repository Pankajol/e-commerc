import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import mongoose from "mongoose";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(req) {
  try {
    await dbConnect();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json({ count: 0 });
    }

    const decoded = verifyJWT(token);

    // ✅ STRING → ObjectId
    const userObjectId = new mongoose.Types.ObjectId(decoded.id);

    const result = await Cart.aggregate([
      { $match: { userId: userObjectId } }, // 🔥 FIX
      { $unwind: "$items" },
      {
        $group: {
          _id: null,
          totalQty: { $sum: "$items.qty" },
        },
      },
    ]);

    const count = result[0]?.totalQty || 0;

    return NextResponse.json({ count });

  } catch (err) {
    console.error("CART COUNT ERROR:", err);
    return NextResponse.json({ count: 0 });
  }
}
