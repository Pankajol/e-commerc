"use client";

import { useEffect } from "react";
import axios from "axios";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";

export default function PaymentPage() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  const router = useRouter();

  useEffect(() => {
    if (!orderId) return;

    const startPayment = async () => {
      try {
        // 1️⃣ Create Razorpay order
        const res = await axios.post(
          "/api/payment/create",
          { orderId },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        // 2️⃣ Open Razorpay
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: res.data.amount,
          currency: "INR",
          name: "My Store",
          description: "Order Payment",
          order_id: res.data.id,

          handler: async function (response) {
            // 3️⃣ Verify payment
            await axios.post(
              "/api/payment/verify",
              {
                orderId,
                ...response,
              },
              {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
              }
            );

            toast.success("Payment successful 🎉");
            router.push(
              `/customer-dashboard/order-success?id=${orderId}`
            );
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch {
        toast.error("Payment failed ❌");
      }
    };

    startPayment();
  }, [orderId]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-lg font-semibold text-gray-600">
        Redirecting to payment gateway…
      </p>
    </div>
  );
}
