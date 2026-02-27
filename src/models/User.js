import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  
  email: {
    type: String,
    unique: true,
    sparse: true,
  },
  phone: {
    type: String,
    unique: true,
    sparse: true,
  },

  role: {
    type: String,
    default: "customer",
  },

  // 👇 future mapping
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
  },

}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", UserSchema);
