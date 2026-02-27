import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import OTP from "@/models/Otp";
import User from "@/models/User";
import jwt from "jsonwebtoken";

export const runtime = "nodejs";

export async function POST(req) {
  try {
    await dbConnect();

    const { method, value, otp, deviceId } = await req.json();

    // 🔴 Basic validation
    if (!method || !value || !otp || !deviceId) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // 🔍 Find OTP record
    const record = await OTP.findOne({ value, method });

    // ❌ OTP validation
    if (
      !record ||
      record.otp !== String(otp) ||
      record.expiresAt.getTime() < Date.now()
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired OTP" },
        { status: 400 }
      );
    }

    // =====================================================
    // 👤 USER FIND / GUEST MERGE / CREATE (ALL CASES)
    // =====================================================

    // 1️⃣ Find existing user by email / phone
    let user =
      method === "email"
        ? await User.findOne({ email: value })
        : await User.findOne({ phone: value });

    let isNewUser = false;

    // 2️⃣ If not found → try guest merge by deviceId
    if (!user) {
      const guestUser = await User.findOne({
        role: "guest",
        devices: deviceId,
      });

      if (guestUser) {
        // 🔁 Merge guest → customer
        guestUser.role = "customer";
        guestUser.isGuest = false;
        guestUser.name =
          method === "email"
            ? value.split("@")[0]
            : "Customer";

        if (method === "email") guestUser.email = value;
        else guestUser.phone = value;

        await guestUser.save();

        user = guestUser;
        isNewUser = true;
      }
    }

    // 3️⃣ If still no user → create new customer
    if (!user) {
      isNewUser = true;

      const tempName =
        method === "email"
          ? value.split("@")[0]
          : "Customer";

      const data = {
        name: tempName,           // ✅ REQUIRED FIELD
        role: "customer",
        devices: [deviceId],
      };

      if (method === "email") data.email = value;
      else data.phone = value;

      user = await User.create(data);
    } else {
      // 4️⃣ Existing user → ensure deviceId saved
      if (!user.devices?.includes(deviceId)) {
        user.devices = [...(user.devices || []), deviceId];
        await user.save();
      }
    }

    // =====================================================
    // 🔐 JWT TOKEN
    // =====================================================

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET not defined");
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
        deviceId,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 🧹 Remove used OTP
    await OTP.deleteOne({ _id: record._id });

    // =====================================================
    // ✅ RESPONSE
    // =====================================================

    return NextResponse.json({
      success: true,
      token,
      isNewUser,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email || "",
        phone: user.phone || "",
        role: user.role,
        customerId: user.customerId || null,
      },
    });

  } catch (err) {
    console.error("AUTH VERIFY ERROR:", err.message, err.stack);

    return NextResponse.json(
      { success: false, message: err.message || "Server error" },
      { status: 500 }
    );
  }
}


// import { NextResponse } from "next/server";
// import dbConnect from "@/lib/db";
// import OTP from "@/models/Otp";
// import User from "@/models/User";
// import jwt from "jsonwebtoken";

// export const runtime = "nodejs";

// export async function POST(req) {
//   try {
//     await dbConnect();

//     const { method, value, otp, deviceId } = await req.json();

//     if (!method || !value || !otp || !deviceId) {
//       return NextResponse.json(
//         { success: false, message: "Missing required fields" },
//         { status: 400 }
//       );
//     }

//     const record = await OTP.findOne({ value, method });

//     // ❌ OTP validation
//     if (
//       !record ||
//       record.otp !== String(otp) ||
//       record.expiresAt.getTime() < Date.now()
//     ) {
//       return NextResponse.json(
//         { success: false, message: "Invalid or expired OTP" },
//         { status: 400 }
//       );
//     }

//     // 🔍 Find user
//     let user =
//       method === "email"
//         ? await User.findOne({ email: value })
//         : await User.findOne({ phone: value });

//     let isNewUser = false;

//     // ➕ Create user if not exists (🔥 FIX HERE)
//     if (!user) {
//       isNewUser = true;

//       // ✅ TEMP NAME (VERY IMPORTANT)
//       const tempName =
//         method === "email"
//           ? value.split("@")[0]
//           : "Customer";

//       const data = {
//         name: tempName,          // ✅ REQUIRED FIELD
//         role: "customer",
//         devices: [deviceId],
//       };

//       if (method === "email") data.email = value;
//       else data.phone = value;

//       user = await User.create(data);
//     } else {
//       // 📱 Save deviceId if new
//       if (!user.devices?.includes(deviceId)) {
//         user.devices = [...(user.devices || []), deviceId];
//         await user.save();
//       }
//     }

//     // 🔐 JWT secret check
//     if (!process.env.JWT_SECRET) {
//       throw new Error("JWT_SECRET not defined");
//     }

//     // 🎟️ Token generate
//     const token = jwt.sign(
//       {
//         id: user._id.toString(),
//         role: user.role,
//         deviceId,
//       },
//       process.env.JWT_SECRET,
//       { expiresIn: "7d" }
//     );

//     // 🧹 Remove OTP
//     await OTP.deleteOne({ _id: record._id });

//     return NextResponse.json({
//       success: true,
//       token,
//       isNewUser,
//       user: {
//         _id: user._id,
//         name: user.name,
//         email: user.email || "",
//         phone: user.phone || "",
//         role: user.role,
//         customerId: user.customerId || null,
//       },
//     });

//   } catch (err) {
//     console.error("AUTH VERIFY ERROR:", err.message, err.stack);

//     return NextResponse.json(
//       { success: false, message: err.message || "Server error" },
//       { status: 500 }
//     );
//   }
// }


