import dbConnect from "@/lib/db";
import Item from "@/models/ItemModels";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";
import { NextResponse } from "next/server";


// ✅ Role-based access for item management
function isAuthorized(user) {
  return (
    user?.type === "company" ||
    user?.role === "Admin" ||
    user?.permissions?.includes("item")
  );
}

// ✅ Validate user token & permissions
async function validateUser(req) {
  const token = getTokenFromHeader(req);
  if (!token) return { error: "Token missing", status: 401 };

  try {
    const user = await verifyJWT(token);
    if (!user || !isAuthorized(user)) return { error: "Unauthorized", status: 403 };
    return { user };
  } catch (err) {
    console.error("JWT Verification Failed:", err.message);
    return { error: "Invalid token", status: 401 };
  }
}

/* ================= GET ITEM (FOR EDIT UI) ================= */
export async function GET(req) {
  await dbConnect();

  // const user = verifyJWT(getTokenFromHeader(req));
  // if (!user.roles?.includes("admin")) {
  //   return NextResponse.json({ msg: "Unauthorized" }, { status: 403 });
  // }

  const { searchParams } = new URL(req.url);
  const itemId = searchParams.get("id");

  if (!itemId) {
    return NextResponse.json({ msg: "Item ID required" }, { status: 400 });
  }

  const item = await Item.findById(itemId);
  return NextResponse.json({ item });
}

/* ================= UPDATE ECOMMERCE SETTINGS ================= */
export async function PUT(req) {
  await dbConnect();

  const user = verifyJWT(getTokenFromHeader(req));
  if (!user.roles?.includes("admin")) {
    return NextResponse.json({ msg: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { itemId, ecommerceData } = body;

  if (!itemId) {
    return NextResponse.json({ msg: "Item ID required" }, { status: 400 });
  }

  const item = await Item.findById(itemId);
  if (!item) {
    return NextResponse.json({ msg: "Item not found" }, { status: 404 });
  }

  // 🔥 ONLY ECOMMERCE FIELDS UPDATE
  item.isEcommerce = ecommerceData.isEcommerce;
  item.ecommerce = {
    ...item.ecommerce,
    ...ecommerceData,
  };

  await item.save();

  return NextResponse.json({
    success: true,
    msg: "E-commerce settings updated",
    item,
  });
}
