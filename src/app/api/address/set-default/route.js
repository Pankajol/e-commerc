import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Address from "@/models/Address";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";

export async function POST(req) {
  await dbConnect();

  const token = getTokenFromHeader(req);
  const decoded = verifyJWT(token);
  if (!decoded?.id) return NextResponse.json({ success: false }, { status: 401 });

  const { addressId } = await req.json();
  if (!addressId) {
    return NextResponse.json({ success: false, msg: "addressId required" }, { status: 400 });
  }

  await Address.updateMany(
    { userId: decoded.id },
    { $set: { isDefault: false } }
  );

  await Address.findOneAndUpdate(
    { _id: addressId, userId: decoded.id },
    { $set: { isDefault: true } }
  );

  return NextResponse.json({ success: true });
}
