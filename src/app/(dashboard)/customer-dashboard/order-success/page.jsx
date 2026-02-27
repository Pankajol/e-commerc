"use client";

import { useSearchParams, useRouter } from "next/navigation";

export default function OrderSuccessPage() {
  const params = useSearchParams();
  const orderId = params.get("id");
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center py-24">
      <img src="/success.png" className="w-40 mb-6" />
      <h1 className="text-2xl font-bold text-green-700 mb-2">
        Order Placed Successfully 🎉
      </h1>

      <p className="text-gray-600 mb-6">
        Order ID: <b>{orderId}</b>
      </p>

      <div className="flex gap-4">
        <button
          onClick={() =>
            router.push("/customer-dashboard/orders")
          }
          className="bg-green-600 text-white px-6 py-3 rounded-xl"
        >
          View Orders
        </button>

        <button
          onClick={() =>
            router.push("/customer-dashboard/shop")
          }
          className="border px-6 py-3 rounded-xl"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
