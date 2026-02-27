"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function CartPage() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const router = useRouter();

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  /* ================= LOAD CART ================= */
  useEffect(() => {
    if (!token) {
      toast.info("Please login to view cart 🛒");
      router.push("/signin?redirect=/customer-dashboard/cart");
      return;
    }

    axios
      .get("/api/cart", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => setCart(res.data))
      .catch(() => setCart(null))
      .finally(() => setLoading(false));
  }, []);

  /* ================= UPDATE QTY ================= */
  const updateQty = async (itemId, qty) => {
    try {
      setUpdatingId(itemId);

      await axios.post(
        "/api/cart/add",
        { itemId, qty },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const res = await axios.get("/api/cart", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCart(res.data);
    } catch {
      toast.error("Failed to update cart ❌");
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = (itemId, qty) => {
    updateQty(itemId, -qty);
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-xl font-bold mb-4">Loading cart…</h1>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-24 bg-gray-200 rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  /* ================= EMPTY ================= */
  if (!cart || !cart.items?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <img
          src="/empty-cart.png"
          alt="Empty cart"
          className="w-40 mb-6"
        />
        <h2 className="text-xl font-semibold text-gray-600">
          Your cart is empty
        </h2>
        <button
          onClick={() => router.push("/customer-dashboard/shop")}
          className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  /* ================= UI ================= */
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-6 text-green-700">
        🛒 My Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* CART ITEMS */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map(item => (
            <div
              key={item.itemId}
              className="bg-white rounded-2xl shadow hover:shadow-lg transition p-4 flex gap-4"
            >
              {/* IMAGE */}
              <img
                src={item.image || "/no-image.png"}
                alt={item.name}
                className="w-20 h-20 object-contain rounded-lg bg-gray-50"
              />

              {/* INFO */}
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">
                  {item.name}
                </h3>
                <p className="text-sm text-gray-500">
                  ₹{item.price} each
                </p>

                {/* QTY */}
                <div className="flex items-center gap-3 mt-2">
                  <button
                    disabled={updatingId === item.itemId}
                    onClick={() => updateQty(item.itemId, -1)}
                    className="w-8 h-8 rounded-full border hover:bg-gray-100"
                  >
                    −
                  </button>

                  <span className="font-semibold">{item.qty}</span>

                  <button
                    disabled={updatingId === item.itemId}
                    onClick={() => updateQty(item.itemId, 1)}
                    className="w-8 h-8 rounded-full border hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* PRICE & REMOVE */}
              <div className="flex flex-col items-end justify-between">
                <p className="font-bold text-green-700">
                  ₹{item.total.toFixed(2)}
                </p>

                <button
                  onClick={() => removeItem(item.itemId, item.qty)}
                  className="text-red-500 hover:text-red-600 flex items-center gap-1 text-sm"
                >
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* SUMMARY */}
        <div className="bg-white rounded-2xl shadow p-6 h-fit sticky top-24">
          <h3 className="text-lg font-semibold mb-4">
            Price Details
          </h3>

          <div className="flex justify-between text-sm mb-2">
            <span>Total Items</span>
            <span>
              {cart.items.reduce((s, i) => s + i.qty, 0)}
            </span>
          </div>

          <div className="flex justify-between text-sm mb-4">
            <span>Delivery</span>
            <span className="text-green-600">FREE</span>
          </div>

          <hr className="mb-4" />

          <div className="flex justify-between items-center mb-6">
            <span className="text-lg font-semibold">
              Grand Total
            </span>
            <span className="text-2xl font-bold text-green-700">
              ₹{cart.grandTotal.toFixed(2)}
            </span>
          </div>

          <button
            onClick={() =>
              router.push("/customer-dashboard/checkout")
            }
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
