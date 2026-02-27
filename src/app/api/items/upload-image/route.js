import cloudinary from "@/lib/cloudinary";
import { NextResponse } from "next/server";
import { getTokenFromHeader, verifyJWT } from "@/lib/auth";

/* =================================================
   AUTH HELPER
================================================= */
function auth(req) {
  const token = getTokenFromHeader(req);
  if (!token) {
    return { error: "Unauthorized - Missing token", status: 401 };
  }

  const user = verifyJWT(token);
  if (!user?.companyId) {
    return { error: "Unauthorized - Invalid token", status: 401 };
  }

  return { user };
}

/* =================================================
   POST → Upload Image to Cloudinary
================================================= */
export async function POST(req) {
  const { error, status } = auth(req);
  if (error) {
    return NextResponse.json({ success: false, error }, { status });
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!file) {
    return NextResponse.json(
      { success: false, error: "File missing" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: "ecommerce-products",
        resource_type: "image",
      },
      (err, res) => (err ? reject(err) : resolve(res))
    ).end(buffer);
  });

  return NextResponse.json({
    success: true,
    url: result.secure_url,
    public_id: result.public_id,
  });
}

/* =================================================
   GET → (OPTIONAL) Fetch Images from Cloudinary
   ?folder=ecommerce-products
================================================= */
export async function GET(req) {
  const { error, status } = auth(req);
  if (error) {
    return NextResponse.json({ success: false, error }, { status });
  }

  const { searchParams } = new URL(req.url);
  const folder = searchParams.get("folder") || "ecommerce-products";

  try {
    const result = await cloudinary.search
      .expression(`folder:${folder}`)
      .sort_by("created_at", "desc")
      .max_results(30)
      .execute();

    const images = result.resources.map(r => ({
      url: r.secure_url,
      public_id: r.public_id,
    }));

    return NextResponse.json({ success: true, images });
  } catch (err) {
    console.error("Cloudinary GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch images" },
      { status: 500 }
    );
  }
}
