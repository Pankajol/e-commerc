"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import {
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  IndianRupee,
} from "lucide-react";

export default function CustomerOrdersPage() {
  const router = useRouter();

  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const [orders, setOrders] = useState([]);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  const loadOrders = async (authToken) => {
    try {
      setLoading(true);
      const res = await axios.get("/api/orders/my", {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      setOrders(res.data.orders || []);
    } catch (err) {
      console.error(err);
      setOrders([]);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;

    if (!token) {
      toast.info("Please login first");
      router.push("/signin?redirect=/customer-dashboard/orders");
      return;
    }

    loadOrders(token);
    // eslint-disable-next-line
  }, [token]);

  const openCancelModal = (orderId) => {
    setSelectedOrderId(orderId);
    setCancelReason("");
    setCancelOpen(true);
  };

  const cancelOrder = async () => {
    try {
      if (!selectedOrderId) return;
      const res = await axios.post(
        "/api/orders/cancel",
        { orderId: selectedOrderId, reason: cancelReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!res.data.success) {
        toast.error(res.data.msg || "Cancel failed");
        return;
      }

      toast.success("Order cancelled ✅");
      setCancelOpen(false);
      await loadOrders(token);
    } catch (err) {
      console.error(err);
      toast.error("Failed to cancel order");
    }
  };

  const statusBadge = (status) => {
    const base = "text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-2";
    if (status === "placed") return <span className={`${base} bg-yellow-100 text-yellow-800`}><Clock size={14}/>Placed</span>;
    if (status === "confirmed") return <span className={`${base} bg-blue-100 text-blue-700`}><Package size={14}/>Confirmed</span>;
    if (status === "packed") return <span className={`${base} bg-indigo-100 text-indigo-700`}><Package size={14}/>Packed</span>;
    if (status === "shipped") return <span className={`${base} bg-purple-100 text-purple-700`}><Truck size={14}/>Shipped</span>;
    if (status === "delivered") return <span className={`${base} bg-green-100 text-green-700`}><CheckCircle size={14}/>Delivered</span>;
    if (status === "cancelled") return <span className={`${base} bg-red-100 text-red-700`}><XCircle size={14}/>Cancelled</span>;
    return <span className={`${base} bg-gray-100 text-gray-700`}>{status}</span>;
  };

  const paymentBadge = (s) => {
    const base = "text-[11px] font-bold px-2 py-1 rounded-full";
    if (s === "paid") return <span className={`${base} bg-green-100 text-green-700`}>PAID</span>;
    if (s === "failed") return <span className={`${base} bg-red-100 text-red-700`}>FAILED</span>;
    if (s === "refunded") return <span className={`${base} bg-orange-100 text-orange-700`}>REFUNDED</span>;
    return <span className={`${base} bg-gray-100 text-gray-600`}>PENDING</span>;
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="h-24 bg-gray-100 rounded-2xl animate-pulse" />
        <div className="h-24 bg-gray-100 rounded-2xl animate-pulse mt-4" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900">📦 My Orders</h1>
        <button
          onClick={() => router.push("/customer-dashboard/shop")}
          className="px-4 py-2 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700"
        >
          Continue Shopping
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border rounded-2xl p-10 text-center">
          <p className="text-gray-600 font-semibold">No orders found</p>
          <button
            onClick={() => router.push("/customer-dashboard/shop")}
            className="mt-4 bg-green-600 text-white px-5 py-2 rounded-xl font-semibold"
          >
            Go to Shop
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const canCancel = !["shipped", "delivered", "cancelled"].includes(o.orderStatus);

            return (
              <div
                key={o._id}
                className="bg-white rounded-2xl shadow-sm border p-5 hover:shadow-md transition"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500 font-semibold">
                      Order No: <span className="text-gray-900">{o.orderNo}</span>
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2 items-center">
                      {statusBadge(o.orderStatus)}
                      {paymentBadge(o.paymentStatus)}
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 font-bold">
                        {o.paymentMethod}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-gray-500 text-xs font-bold">Total</p>
                    <p className="text-xl font-extrabold text-green-700 flex items-center justify-end gap-1">
                      <IndianRupee size={18} />
                      {o.grandTotal}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="mt-4 grid md:grid-cols-2 gap-3">
                  {(o.items || []).slice(0, 4).map((it, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 border rounded-xl p-3"
                    >
                      <img
                        src={it.image || "/no-image.png"}
                        alt={it.name}
                        className="h-12 w-12 rounded-lg object-contain bg-gray-50"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-bold line-clamp-1">{it.name}</p>
                        <p className="text-xs text-gray-500">
                          Qty: {it.qty} • ₹{it.total}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Address */}
                {o.shippingAddress && (
                  <div className="mt-4 bg-gray-50 border rounded-xl p-3">
                    <p className="text-xs text-gray-500 font-bold">Delivery Address</p>
                    <p className="text-sm text-gray-800 font-semibold">
                      {o.shippingAddress.name} • {o.shippingAddress.phone}
                    </p>
                    <p className="text-xs text-gray-600">
                      {o.shippingAddress.addressLine}
                      {o.shippingAddress.addressLine2 ? `, ${o.shippingAddress.addressLine2}` : ""}
                      {o.shippingAddress.landmark ? `, ${o.shippingAddress.landmark}` : ""}
                      <br />
                      {o.shippingAddress.city}, {o.shippingAddress.state} - {o.shippingAddress.pincode}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex flex-wrap gap-2 justify-end">
                  {canCancel && (
                    <button
                      onClick={() => openCancelModal(o._id)}
                      className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Modal */}
      {cancelOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl">
            <h3 className="text-xl font-extrabold mb-2">Cancel Order?</h3>
            <p className="text-sm text-gray-500 mb-4">
              Please provide cancellation reason (optional)
            </p>

            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows={4}
              className="w-full border rounded-xl p-3 text-sm"
              placeholder="Reason..."
            />

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setCancelOpen(false)}
                className="px-4 py-2 rounded-xl border font-semibold"
              >
                Close
              </button>
              <button
                onClick={cancelOrder}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// "use client";

// import { useEffect, useState } from "react";
// import axios from "axios";

// export default function OrdersPage() {
//   const [orders, setOrders] = useState([]);

//   useEffect(() => {
//     axios.get("/api/orders", {
//       headers: {
//         Authorization: `Bearer ${localStorage.getItem("token")}`,
//       },
//     }).then(res => setOrders(res.data.orders));
//   }, []);

//   if (!orders.length) {
//     return (
//       <div className="text-center py-20">
//         <h2 className="text-xl text-gray-600">
//           No orders yet
//         </h2>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-4xl mx-auto p-6">
//       <h1 className="text-2xl font-bold mb-6 text-green-700">
//         📦 My Orders
//       </h1>

//       <div className="space-y-4">
//         {orders.map(o => (
//           <div
//             key={o._id}
//             className="bg-white rounded-xl shadow p-4"
//           >
//             <div className="flex justify-between mb-2">
//               <span className="font-semibold">
//                 Order #{o._id.slice(-6)}
//               </span>
//               <span className="text-green-600">
//                 ₹{o.grandTotal}
//               </span>
//             </div>

//             <p className="text-sm text-gray-500">
//               Status: {o.orderStatus}
//             </p>

//             <p className="text-sm text-gray-500">
//               {new Date(o.createdAt).toLocaleString()}
//             </p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
