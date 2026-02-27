import dbConnect from "@/lib/db";
import Item from "@/models/ItemModels";
import { NextResponse } from "next/server";

export async function GET() {
  await dbConnect();

  const items = await Item.find({
    isEcommerce: true,
    "ecommerce.showOnWebsite": true,
    status: "active",
  });

 const products = items.map(i => {
  // 🔥 fallback calculation
  let sellingPrice = i.ecommerce?.sellingPrice;

  if (!sellingPrice) {
    if (i.ecommerce?.discountType === "percent") {
      sellingPrice =
        i.unitPrice -
        (i.unitPrice * (i.ecommerce.discountValue || 0)) / 100;
    } else {
      sellingPrice =
        i.unitPrice - (i.ecommerce.discountValue || 0);
    }
  }

  return {
    id: i._id,
    name: i.itemName,
    price: i.unitPrice,
    sellingPrice, // ✅ NOW ALWAYS PRESENT
    discount:
      i.ecommerce?.discountType === "percent"
        ? `${i.ecommerce.discountValue || 0}% OFF`
        : `₹${i.ecommerce.discountValue || 0} OFF`,
    image: i.ecommerce?.images?.[0] || "/no-image.png",
    stock: i.quantity,
    slug: i.ecommerce?.seoSlug,
  };
});


  return NextResponse.json({ products });
}
