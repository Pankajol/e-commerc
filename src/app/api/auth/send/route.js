import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import OTP from "@/models/Otp";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

/* =========================
   HELPERS
========================= */
function isValidPhone(phone) {
  return /^[0-9]{10}$/.test(phone);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* =========================
   POST: SEND OTP
========================= */
export async function POST(req) {
  try {
    await dbConnect();

    const { method, value } = await req.json();

    if (!method || !value) {
      return NextResponse.json(
        { success: false, message: "Method and value required" },
        { status: 400 }
      );
    }

    /* =========================
       VALIDATION
    ========================= */
    if (method === "sms" || method === "whatsapp") {
      if (!isValidPhone(value)) {
        return NextResponse.json(
          { success: false, message: "Invalid mobile number" },
          { status: 400 }
        );
      }
    }

    if (method === "email") {
      if (!isValidEmail(value)) {
        return NextResponse.json(
          { success: false, message: "Invalid email address" },
          { status: 400 }
        );
      }
    }

    /* =========================
       GENERATE OTP
    ========================= */
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    // Save / overwrite OTP
    await OTP.findOneAndUpdate(
      { value, method },
      { otp, expiresAt },
      { upsert: true }
    );

    console.log("🔐 OTP GENERATED:", method, value, otp);

    /* =========================
       SMS OTP — FAST2SMS
    ========================= */
    if (method === "sms") {
      const smsRes = await fetch(
        "https://www.fast2sms.com/dev/bulkV2",
        {
          method: "POST",
          headers: {
            authorization: process.env.FAST2SMS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            route: "otp",
            numbers: value,
            variables_values: otp,
          }),
        }
      );

      const smsData = await smsRes.json();
      console.log("📩 FAST2SMS RESPONSE:", smsData);

      if (!smsData.return) {
        return NextResponse.json(
          { success: false, message: "Failed to send SMS OTP" },
          { status: 500 }
        );
      }
    }

    /* =========================
       EMAIL OTP — NODEMAILER
    ========================= */
    if (method === "email") {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"AITS Mart" <${process.env.SMTP_FROM}>`,
        to: value,
        subject: "Your OTP for Login",
        html: `
          <div style="font-family:Arial,sans-serif">
            <h2>Your OTP</h2>
            <p>Use the OTP below to login:</p>
            <h1 style="letter-spacing:4px">${otp}</h1>
            <p>This OTP is valid for 5 minutes.</p>
          </div>
        `,
      });

      console.log("📧 EMAIL OTP SENT TO:", value);
    }

    /* =========================
       WHATSAPP (OPTIONAL)
    ========================= */
    if (method === "whatsapp") {
      await fetch(
        `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: value,
            type: "template",
            template: {
              name: "otp_template",
              language: { code: "en_US" },
              components: [
                {
                  type: "body",
                  parameters: [{ type: "text", text: otp }],
                },
              ],
            },
          }),
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
    });

  } catch (err) {
    console.error("❌ AUTH SEND ERROR:", err);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}



// import { NextResponse } from "next/server";
// import dbConnect from "@/lib/db";
// import OTP from "@/models/Otp";
// import crypto from "crypto";

// // 👇 REQUIRED FOR APP ROUTER (Node APIs like fetch, crypto)
// export const runtime = "nodejs";

// export async function POST(req) {
//   try {
//     await dbConnect();

//     const body = await req.json();
//     const { method, value } = body;

//     if (!method || !value) {
//       return NextResponse.json(
//         { success: false, message: "Method and value required" },
//         { status: 400 }
//       );
//     }

//     // 🔐 Generate OTP
//     const otp = Math.floor(100000 + Math.random() * 900000).toString();

//     // ⏱ 5 minutes expiry
//     const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

//     // 💾 Save OTP (overwrite old)
//     await OTP.findOneAndUpdate(
//       { value, method },
//       { otp, expiresAt },
//       { upsert: true }
//     );

//     /* ======================================================
//        SMS OTP — Fast2SMS
//     ====================================================== */
//     if (method === "sms") {
//       await fetch("https://www.fast2sms.com/dev/bulkV2", {
//         method: "POST",
//         headers: {
//           authorization: process.env.FAST2SMS_API_KEY,
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           route: "otp",
//           numbers: value,
//           variables_values: otp,
//         }),
//       });
//     }

//     /* ======================================================
//        EMAIL OTP — Nodemailer (example)
//     ====================================================== */
//     if (method === "email") {
//       // integrate your nodemailer here
//       console.log("EMAIL OTP:", otp);
//     }

//     /* ======================================================
//        WHATSAPP OTP — Cloud API (structure)
//     ====================================================== */
//     if (method === "whatsapp") {
//       await fetch(
//         `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
//         {
//           method: "POST",
//           headers: {
//             Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             messaging_product: "whatsapp",
//             to: value,
//             type: "template",
//             template: {
//               name: "otp_template",
//               language: { code: "en_US" },
//               components: [
//                 {
//                   type: "body",
//                   parameters: [{ type: "text", text: otp }],
//                 },
//               ],
//             },
//           }),
//         }
//       );
//     }

//     /* ======================================================
//        TOTP (Authenticator)
//        👉 OTP send nahi hota, sirf verify hota hai
//     ====================================================== */
//     if (method === "totp") {
//       return NextResponse.json({
//         success: true,
//         message: "Use authenticator app to generate OTP",
//       });
//     }

//     return NextResponse.json({
//       success: true,
//       message: "OTP sent successfully",
//     });

//   } catch (err) {
//     console.error("AUTH SEND ERROR:", err);
//     return NextResponse.json(
//       { success: false, message: "Server error" },
//       { status: 500 }
//     );
//   }
// }
