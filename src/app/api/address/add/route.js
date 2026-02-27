import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Address from "@/models/Address";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";

export async function POST(req) {
  await dbConnect();

  const token = getTokenFromHeader(req);
  const decoded = verifyJWT(token);
  if (!decoded?.id) return NextResponse.json({ success: false }, { status: 401 });

  const body = await req.json();

  if (body.isDefault) {
    await Address.updateMany(
      { userId: decoded.id },
      { $set: { isDefault: false } }
    );
  }

  const address = await Address.create({
    ...body,
    userId: decoded.id,
  });

  return NextResponse.json({ success: true, address });
}
