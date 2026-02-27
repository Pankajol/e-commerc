import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export const runtime = "nodejs"; // ✅ important for fs

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { success: false, message: "File missing" },
        { status: 400 }
      );
    }

    // ✅ allow only images
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Only image files allowed" },
        { status: 400 }
      );
    }

    // ✅ create upload path
    const uploadDir = path.join(process.cwd(), "public/uploads/items");
    await fs.mkdir(uploadDir, { recursive: true });

    const ext = file.name.split(".").pop();
    const filename = `ITEM_${Date.now()}_${Math.floor(Math.random() * 99999)}.${ext}`;
    const filepath = path.join(uploadDir, filename);

    // ✅ save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await fs.writeFile(filepath, buffer);

    // ✅ public URL
    const url = `/uploads/items/${filename}`;

    return NextResponse.json(
      { success: true, url, message: "Image uploaded successfully" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Upload failed" },
      { status: 500 }
    );
  }
}
