import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(req) {
  await dbConnect();

  const token = getTokenFromHeader(req);
  if (!token)
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );

  const user = verifyJWT(token);
  const cart = await Cart.findOne({ userId: user.id });

  return NextResponse.json(
    cart || { items: [], grandTotal: 0 }
  );
}



// import dbConnect from "@/lib/db";
// import Cart from "@/models/Cart";
// import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
// import { NextResponse } from "next/server";

// /* ======================
//    GET /api/cart
// ====================== */
// export async function GET(req) {
//   try {
//     await dbConnect();

//     const token = getTokenFromHeader(req);
//     if (!token) {
//       return NextResponse.json(
//         { message: "Unauthorized" },
//         { status: 401 }
//       );
//     }

//     const user = verifyJWT(token);

//     const cart = await Cart.findOne({ userId: user.id });

//     return NextResponse.json({
//       items: cart?.items || [],
//       grandTotal: cart?.grandTotal || 0,
//     });
//   } catch (err) {
//     console.error("GET /api/cart error:", err);
//     return NextResponse.json(
//       { message: "Failed to fetch cart" },
//       { status: 500 }
//     );
//   }
// }
