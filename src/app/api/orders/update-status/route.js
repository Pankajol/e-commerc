import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await dbConnect();

    // ✅ auth
    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json({ success: false, msg: "Unauthorized" }, { status: 401 });
    }

    const user = verifyJWT(token);

    // ✅ allow only Admin/Owner/Manager roles
    const roles = user?.roles || [];
    const isAdmin = roles.includes("Admin") || roles.includes("Owner") || roles.includes("Manager");

    if (!isAdmin) {
      return NextResponse.json({ success: false, msg: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { orderId, orderStatus, paymentStatus } = body;

    if (!orderId) {
      return NextResponse.json({ success: false, msg: "orderId is required" }, { status: 400 });
    }

    const allowedOrderStatus = [
      "placed",
      "confirmed",
      "packed",
      "shipped",
      "delivered",
      "cancelled",
    ];

    const allowedPaymentStatus = ["pending", "paid", "failed", "refunded"];

    const update = {};

    if (orderStatus) {
      if (!allowedOrderStatus.includes(orderStatus)) {
        return NextResponse.json({ success: false, msg: "Invalid orderStatus" }, { status: 400 });
      }
      update.orderStatus = orderStatus;
    }

    if (paymentStatus) {
      if (!allowedPaymentStatus.includes(paymentStatus)) {
        return NextResponse.json({ success: false, msg: "Invalid paymentStatus" }, { status: 400 });
      }
      update.paymentStatus = paymentStatus;
    }

    const order = await Order.findByIdAndUpdate(orderId, update, { new: true });

    if (!order) {
      return NextResponse.json({ success: false, msg: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      msg: "Order updated ✅",
      order,
    });
  } catch (err) {
    console.error("Update order status error:", err);
    return NextResponse.json({ success: false, msg: "Server error" }, { status: 500 });
  }
}
