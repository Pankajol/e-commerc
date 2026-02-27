// models/Coupon.js
import mongoose from "mongoose";

const CouponSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true, uppercase: true },

    discountType: {
      type: String,
      enum: ["percent", "flat"],
      required: true,
    },

    value: { type: Number, required: true },

    minOrderValue: { type: Number, default: 0 },

    expiry: Date,

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Coupon || mongoose.model("Coupon", CouponSchema);
