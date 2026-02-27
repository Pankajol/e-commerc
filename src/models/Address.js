import mongoose from "mongoose";

const AddressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // ✅ change to "User" if your customer is "User"
      required: true,
      index: true,
    },

    label: { type: String, default: "Home" }, // Home/Office/Other

    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, match: /^[0-9]{10}$/ },

    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true },

    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, match: /^[0-9]{6}$/ },

    landmark: { type: String, trim: true },

    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

/* ✅ only 1 default address per user */
AddressSchema.index(
  { userId: 1, isDefault: 1 },
  { unique: true, partialFilterExpression: { isDefault: true } }
);

export default mongoose.models.Address ||
  mongoose.model("Address", AddressSchema);




// // models/Address.js
// import mongoose from "mongoose";

// const AddressSchema = new mongoose.Schema(
//   {
//     userId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },

//     name: String,
//     phone: String,

//     addressLine1: String,
//     addressLine2: String,
//     city: String,
//     state: String,
//     pincode: String,

//     isDefault: { type: Boolean, default: false },
//   },
//   { timestamps: true }
// );

// export default mongoose.models.Address || mongoose.model("Address", AddressSchema);
