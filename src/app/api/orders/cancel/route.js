import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await dbConnect();

    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json({ success: false, msg: "Unauthorized" }, { status: 401 });
    }

    const user = verifyJWT(token);

    const body = await req.json();
    const { orderId, reason = "" } = body;

    if (!orderId) {
      return NextResponse.json({ success: false, msg: "orderId is required" }, { status: 400 });
    }

    // ✅ user can cancel ONLY own order
    const order = await Order.findOne({ _id: orderId, userId: user.id });

    if (!order) {
      return NextResponse.json({ success: false, msg: "Order not found" }, { status: 404 });
    }

    // ✅ cancel rules
    if (["shipped", "delivered"].includes(order.orderStatus)) {
      return NextResponse.json(
        { success: false, msg: "Order cannot be cancelled after shipping" },
        { status: 400 }
      );
    }

    if (order.orderStatus === "cancelled") {
      return NextResponse.json({ success: true, msg: "Order already cancelled", order });
    }

    // ✅ update order
    order.orderStatus = "cancelled";

    // If already paid => mark refunded later (admin will process)
    if (order.paymentMethod === "RAZORPAY" && order.paymentStatus === "paid") {
      order.paymentStatus = "refunded"; // OR keep pending refund if you want
    }

    // ✅ store reason in notes
    const reasonText = reason?.trim() ? `Cancelled: ${reason.trim()}` : "Cancelled by customer";
    order.notes = order.notes ? `${order.notes}\n${reasonText}` : reasonText;

    await order.save();

    return NextResponse.json({
      success: true,
      msg: "Order cancelled ✅",
      order,
    });
  } catch (err) {
    console.error("Cancel order error:", err);
    return NextResponse.json({ success: false, msg: "Server error" }, { status: 500 });
  }
}
