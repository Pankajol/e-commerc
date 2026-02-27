import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import Item from "@/models/ItemModels";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await dbConnect();

    const token = getTokenFromHeader(req);
    if (!token)
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );

    const user = verifyJWT(token);
    const { itemId, qty } = await req.json();

    if (!itemId || !qty)
      return NextResponse.json(
        { message: "Invalid request" },
        { status: 400 }
      );

    const item = await Item.findById(itemId);
    if (!item)
      return NextResponse.json(
        { message: "Item not found" },
        { status: 404 }
      );

    const price = Number(item.ecommerce?.sellingPrice ?? item.unitPrice);

    let cart = await Cart.findOne({ userId: user.id });
    if (!cart) cart = await Cart.create({ userId: user.id, items: [] });

    const existing = cart.items.find(i =>
      i.itemId.equals(itemId)
    );

    /* ================= UPDATE LOGIC ================= */
    if (existing) {
      existing.qty += qty;

      // remove item if qty <= 0
      if (existing.qty <= 0) {
        cart.items = cart.items.filter(
          i => !i.itemId.equals(itemId)
        );
      } else {
        existing.total = Number(
          (existing.qty * price).toFixed(2)
        );
      }
    } else {
      if (qty > 0) {
        cart.items.push({
          itemId,
          name: item.itemName,
          image: item.ecommerce?.images?.[0],
          price,
          qty,
          total: Number((price * qty).toFixed(2)),
        });
      }
    }

    /* ================= GRAND TOTAL ================= */
    cart.grandTotal = Number(
      cart.items.reduce((s, i) => s + Number(i.total), 0).toFixed(2)
    );

    await cart.save();

    return NextResponse.json(cart);
  } catch (err) {
    console.error("Cart error:", err);
    return NextResponse.json(
      { message: "Cart update failed" },
      { status: 500 }
    );
  }
}


// import dbConnect from "@/lib/db";
// import Item from "@/models/ItemModels";
// import Cart from "@/models/Cart";
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// import { NextResponse } from "next/server";

// export async function POST(req) {
//   await dbConnect();
//   const user = verifyJWT(getTokenFromHeader(req));

//   const { itemId, qty } = await req.json();

//   if (!qty || qty <= 0) {
//     return NextResponse.json({ msg: "Invalid quantity" }, { status: 400 });
//   }

//   const item = await Item.findById(itemId);
//   if (!item || item.quantity < qty) {
//     return NextResponse.json({ msg: "Out of stock" }, { status: 400 });
//   }

//   /* ================= SAFE SELLING PRICE ================= */
//   let sellingPrice = item.ecommerce?.sellingPrice;

//   if (!sellingPrice) {
//     if (item.ecommerce?.discountType === "percent") {
//       sellingPrice =
//         item.unitPrice -
//         (item.unitPrice * (item.ecommerce.discountValue || 0)) / 100;
//     } else if (item.ecommerce?.discountType === "flat") {
//       sellingPrice =
//         item.unitPrice - (item.ecommerce.discountValue || 0);
//     } else {
//       sellingPrice = item.unitPrice;
//     }
//   }

//   sellingPrice = Number(sellingPrice);

//   if (isNaN(sellingPrice) || sellingPrice < 0) {
//     return NextResponse.json(
//       { msg: "Invalid product price" },
//       { status: 400 }
//     );
//   }

//   /* ================= CART ================= */
//   let cart = await Cart.findOne({ userId: user.id });
//   if (!cart) cart = await Cart.create({ userId: user.id, items: [] });

//   const existing = cart.items.find(i => i.itemId.equals(itemId));

//   if (existing) {
//     existing.qty += qty;
//     existing.total = Number(existing.qty * existing.price);
//   } else {
//     cart.items.push({
//       itemId,
//       name: item.itemName,
//       price: sellingPrice,
//       qty,
//       total: Number(sellingPrice * qty),
//     });
//   }

//   cart.grandTotal = Number(
//     cart.items.reduce((s, i) => s + Number(i.total), 0)
//   );

//   await cart.save();

//   return NextResponse.json({ success: true, cart });
// }
