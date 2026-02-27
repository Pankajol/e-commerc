import mongoose from "mongoose";

/* ===============================
   ORDER ITEM
================================ */
const OrderItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item", // or Inventory/Product
      required: true,
    },

    name: { type: String, required: true },

    image: { type: String, default: "" },

    price: { type: Number, required: true }, // sellingPrice

    qty: { type: Number, required: true },

    total: { type: Number, required: true },
  },
  { _id: false }
);

/* ===============================
   SHIPPING ADDRESS (UPDATED)
================================ */
const ShippingAddressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home" },

    name: { type: String, required: true },
    phone: { type: String, required: true },

    addressLine: { type: String, required: true }, // ✅ addressLine1 map here
    addressLine2: { type: String, default: "" },
    landmark: { type: String, default: "" },

    city: { type: String, required: true },
    state: { type: String, default: "" },
    pincode: { type: String, required: true },
  },
  { _id: false }
);

/* ===============================
   PAYMENT META (NEW)
================================ */
const PaymentMetaSchema = new mongoose.Schema(
  {
    upiApp: { type: String, default: "" }, // gpay, phonepe, etc.
    upiId: { type: String, default: "" },
  },
  { _id: false }
);

/* ===============================
   ORDER MAIN
================================ */
const OrderSchema = new mongoose.Schema(
  {
    /* ---------- BASIC ---------- */
    orderNo: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // ✅ ecommerce customer
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // ✅ change here (or "Customer")
      required: true,
      index: true,
    },

    source: {
      type: String,
      default: "ECOMMERCE",
    },

    /* ---------- ITEMS ---------- */
    items: {
      type: [OrderItemSchema],
      default: [],
    },

    /* ---------- ADDRESS ---------- */
    shippingAddress: {
      type: ShippingAddressSchema,
      required: true,
    },

    /* ---------- PRICE BREAKUP ---------- */
    subtotal: { type: Number, default: 0 },
    discountTotal: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    shippingCharge: { type: Number, default: 0 },

    grandTotal: {
      type: Number,
      required: true,
    },

    /* ---------- PAYMENT ---------- */
    paymentMethod: {
      type: String,
      enum: ["COD", "RAZORPAY"],
      default: "COD",
      index: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
      index: true,
    },

    paymentMeta: {
      type: PaymentMetaSchema,
      default: {},
    },

    razorpay: {
      orderId: { type: String, default: "" },
      paymentId: { type: String, default: "" },
      signature: { type: String, default: "" },
    },

    /* ---------- ORDER STATUS ---------- */
    orderStatus: {
      type: String,
      enum: ["placed", "confirmed", "packed", "shipped", "delivered", "cancelled"],
      default: "placed",
      index: true,
    },

    /* ---------- META ---------- */
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);



// import mongoose from "mongoose";

// /* ===============================
//    ORDER ITEM
// ================================ */
// const OrderItemSchema = new mongoose.Schema({
//   itemId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Item",
//     required: true,
//   },

//   name: { type: String, required: true },

//   image: { type: String }, // 🖼 product image (for UI)

//   price: { type: Number, required: true }, // selling price

//   qty: { type: Number, required: true },

//   total: { type: Number, required: true },
// });

// /* ===============================
//    ADDRESS
// ================================ */
// const AddressSchema = new mongoose.Schema({
//   name: String,
//   phone: String,
//   addressLine: String,
//   city: String,
//   pincode: String,
// });

// /* ===============================
//    ORDER MAIN
// ================================ */
// const OrderSchema = new mongoose.Schema(
//   {
//     /* ---------- BASIC ---------- */
//     orderNo: {
//       type: String,
//       required: true,
//       unique: true, // 🔑 important
//     },

//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "CompanyUser",
//       required: true,
//     },

//     source: {
//       type: String,
//       default: "ECOMMERCE",
//     },

//     /* ---------- ITEMS ---------- */
//     items: [OrderItemSchema],

//     /* ---------- ADDRESS ---------- */
//     shippingAddress: AddressSchema,

//     /* ---------- PRICE BREAKUP ---------- */
//     subtotal: { type: Number, default: 0 },

//     discountTotal: { type: Number, default: 0 },

//     gstAmount: { type: Number, default: 0 },

//     shippingCharge: { type: Number, default: 0 },

//     grandTotal: {
//       type: Number,
//       required: true,
//     },

//     /* ---------- PAYMENT ---------- */
//     paymentMethod: {
//       type: String,
//       enum: ["COD", "RAZORPAY"],
//       default: "COD",
//     },

//     paymentStatus: {
//       type: String,
//       enum: ["pending", "paid", "failed", "refunded"],
//       default: "pending",
//     },

//     razorpay: {
//       orderId: String,
//       paymentId: String,
//       signature: String,
//     },

//     /* ---------- ORDER STATUS ---------- */
//     orderStatus: {
//       type: String,
//       enum: [
//         "placed",
//         "confirmed",
//         "packed",
//         "shipped",
//         "delivered",
//         "cancelled",
//       ],
//       default: "placed",
//     },

//     /* ---------- META ---------- */
//     notes: String, // admin / customer notes
//   },
//   { timestamps: true }
// );

// export default mongoose.models.Order ||
//   mongoose.model("Order", OrderSchema);
