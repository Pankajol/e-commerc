import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Address from "@/models/Address";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";

export async function GET(req) {
  await dbConnect();

  const token = getTokenFromHeader(req);
  const decoded = verifyJWT(token);
  if (!decoded?.id) return NextResponse.json({ success: false }, { status: 401 });

  const addresses = await Address.find({ userId: decoded.id }).sort({
    isDefault: -1,
    createdAt: -1,
  });

  return NextResponse.json({ success: true, addresses });
}
