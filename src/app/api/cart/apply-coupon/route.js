import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import Coupon from "@/models/Coupon";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req) {
  await dbConnect();
  const user = verifyJWT(getTokenFromHeader(req));
  const { code } = await req.json();

  const coupon = await Coupon.findOne({ code, isActive: true });
  if (!coupon) {
    return NextResponse.json({ msg: "Invalid coupon" }, { status: 400 });
  }

  const cart = await Cart.findOne({ userId: user.id });
  if (!cart) {
    return NextResponse.json({ msg: "Cart empty" }, { status: 400 });
  }

  let discount = 0;
  if (coupon.discountType === "percent") {
    discount = (cart.grandTotal * coupon.value) / 100;
  } else {
    discount = coupon.value;
  }

  cart.discountAmount = discount;
  cart.grandTotal -= discount;
  cart.couponCode = code;
  await cart.save();

  return NextResponse.json({ cart });
}
