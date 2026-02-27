import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Address from "@/models/Address"; // ✅ add this
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

/* ===============================
   POST /api/orders/create
================================ */
export async function POST(req) {
  try {
    await dbConnect();

    /* ---------- AUTH ---------- */
    const token = getTokenFromHeader(req);
    if (!token) {
      return NextResponse.json({ success: false, msg: "Unauthorized" }, { status: 401 });
    }

    const user = verifyJWT(token);

    /* ---------- BODY ---------- */
    const body = await req.json();

    const {
      paymentMethod = "COD",

      // ✅ new fields
      addressId,
      address: addressSnapshot,
      selectedItemIds = [],
      paymentMeta = {},
    } = body;

    /* ---------- GET CART ---------- */
    const cart = await Cart.findOne({ userId: user.id });
    if (!cart || !cart.items?.length) {
      return NextResponse.json({ success: false, msg: "Cart is empty" }, { status: 400 });
    }

    /* ---------- FILTER ITEMS (selected only) ---------- */
    let cartItems = cart.items;

    // ✅ if frontend sent selected items
    if (Array.isArray(selectedItemIds) && selectedItemIds.length > 0) {
      cartItems = cart.items.filter((i) => selectedItemIds.includes(String(i.itemId)));
    }

    if (!cartItems.length) {
      return NextResponse.json(
        { success: false, msg: "No selected items found in cart" },
        { status: 400 }
      );
    }

    /* ---------- ADDRESS RESOLVE ---------- */
    let finalAddress = null;

    // ✅ Case 1: addressId given
    if (addressId) {
      const addrDoc = await Address.findOne({
        _id: addressId,
        userId: user.id, // important security
      });

      if (!addrDoc) {
        return NextResponse.json(
          { success: false, msg: "Address not found" },
          { status: 400 }
        );
      }

      finalAddress = {
        name: addrDoc.name,
        phone: addrDoc.phone,
        addressLine: addrDoc.addressLine1, // ✅ mapping
        addressLine2: addrDoc.addressLine2 || "",
        landmark: addrDoc.landmark || "",
        city: addrDoc.city,
        state: addrDoc.state || "",
        pincode: addrDoc.pincode,
      };
    } else if (addressSnapshot) {
      // ✅ Case 2: address snapshot
      finalAddress = {
        name: addressSnapshot.name,
        phone: addressSnapshot.phone,
        addressLine:
          addressSnapshot.addressLine1 ||
          addressSnapshot.addressLine ||
          addressSnapshot.addressLine2 ||
          "",
        addressLine2: addressSnapshot.addressLine2 || "",
        landmark: addressSnapshot.landmark || "",
        city: addressSnapshot.city,
        state: addressSnapshot.state || "",
        pincode: addressSnapshot.pincode,
      };
    }

    // ✅ FINAL VALIDATION
    if (
      !finalAddress?.name ||
      !finalAddress?.phone ||
      !finalAddress?.addressLine ||
      !finalAddress?.city ||
      !finalAddress?.pincode
    ) {
      return NextResponse.json({ success: false, msg: "Invalid address" }, { status: 400 });
    }

    /* ---------- PRICE CALC ---------- */
    const subtotal = cartItems.reduce((sum, i) => sum + Number(i.total || 0), 0);

    const discountTotal = 0;
    const gstAmount = 0;
    const shippingCharge = 0;

    const grandTotal = subtotal - discountTotal + gstAmount + shippingCharge;

    /* ---------- ORDER NO ---------- */
    const orderNo = "ORD" + Date.now();

    /* ---------- CREATE ORDER ---------- */
    const order = await Order.create({
      orderNo,
      userId: user.id,

      items: cartItems.map((i) => ({
        itemId: i.itemId,
        name: i.name,
        image: i.image,
        price: i.price,
        qty: i.qty,
        total: i.total,
      })),

      shippingAddress: {
        name: finalAddress.name,
        phone: finalAddress.phone,
        addressLine: finalAddress.addressLine, // ✅ correct
        addressLine2: finalAddress.addressLine2,
        landmark: finalAddress.landmark,
        city: finalAddress.city,
        state: finalAddress.state,
        pincode: finalAddress.pincode,
      },

      subtotal,
      discountTotal,
      gstAmount,
      shippingCharge,
      grandTotal,

      paymentMethod,
      paymentStatus: "pending",

      paymentMeta, // ✅ store selected upi app etc.
      orderStatus: "placed",
      source: "ECOMMERCE",
    });

    /* ---------- CLEAR CART (only selected) ---------- */
    if (Array.isArray(selectedItemIds) && selectedItemIds.length > 0) {
      // ✅ remove only selected items
      cart.items = cart.items.filter((i) => !selectedItemIds.includes(String(i.itemId)));
      await cart.save();
    } else {
      // old behavior: clear all
      await Cart.deleteOne({ userId: user.id });
    }

    return NextResponse.json({
      success: true,
      orderId: order._id,
      orderNo: order.orderNo,
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json(
      { success: false, msg: "Failed to create order" },
      { status: 500 }
    );
  }
}



// import dbConnect from "@/lib/db";
// import Cart from "@/models/Cart";
// import Order from "@/models/Order";
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// import { NextResponse } from "next/server";

// /* ===============================
//    POST /api/orders/create
// ================================ */
// export async function POST(req) {
//   try {
//     await dbConnect();

//     /* ---------- AUTH ---------- */
//     const token = getTokenFromHeader(req);
//     if (!token)
//       return NextResponse.json(
//         { message: "Unauthorized" },
//         { status: 401 }
//       );

//     const user = verifyJWT(token);

//     /* ---------- BODY ---------- */
//     const { address, paymentMethod = "COD" } = await req.json();

//     if (!address?.name || !address?.phone || !address?.addressLine) {
//       return NextResponse.json(
//         { message: "Invalid address" },
//         { status: 400 }
//       );
//     }

//     /* ---------- CART ---------- */
//     const cart = await Cart.findOne({ userId: user.id });
//     if (!cart || !cart.items.length) {
//       return NextResponse.json(
//         { message: "Cart is empty" },
//         { status: 400 }
//       );
//     }

//     /* ---------- PRICE CALC ---------- */
//     const subtotal = cart.items.reduce(
//       (sum, i) => sum + Number(i.total),
//       0
//     );

//     const discountTotal = 0; // coupon later
//     const gstAmount = 0; // GST logic later
//     const shippingCharge = 0;

//     const grandTotal =
//       subtotal - discountTotal + gstAmount + shippingCharge;

//     /* ---------- ORDER NO ---------- */
//     const orderNo = "ORD" + Date.now();

//     /* ---------- CREATE ORDER ---------- */
//     const order = await Order.create({
//       orderNo,
//       userId: user.id,

//       items: cart.items.map(i => ({
//         itemId: i.itemId,
//         name: i.name,
//         image: i.image,
//         price: i.price,
//         qty: i.qty,
//         total: i.total,
//       })),

//       shippingAddress: {
//         name: address.name,
//         phone: address.phone,
//         addressLine: address.addressLine,
//         city: address.city,
//         pincode: address.pincode,
//       },

//       subtotal,
//       discountTotal,
//       gstAmount,
//       shippingCharge,
//       grandTotal,

//       paymentMethod,
//       paymentStatus:
//         paymentMethod === "COD" ? "pending" : "pending",

//       orderStatus: "placed",
//       source: "ECOMMERCE",
//     });

//     /* ---------- CLEAR CART ---------- */
//     await Cart.deleteOne({ userId: user.id });

//     return NextResponse.json({
//       success: true,
//       orderId: order._id,
//       orderNo: order.orderNo,
//     });
//   } catch (err) {
//     console.error("Create order error:", err);
//     return NextResponse.json(
//       { message: "Failed to create order" },
//       { status: 500 }
//     );
//   }
// }
