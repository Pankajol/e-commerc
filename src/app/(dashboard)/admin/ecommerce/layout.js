"use client";
import { useRouter } from "next/navigation";

export default function EcommerceLayout({ children }) {
  const router = useRouter();

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="mb-6 flex gap-4">
        <button onClick={() => router.push("/admin/ecommerce")}
          className="px-4 py-2 bg-green-600 text-white rounded">
          Dashboard
        </button>
        <button onClick={() => router.push("/admin/ecommerce/products")}
          className="px-4 py-2 bg-green-600 text-white rounded">
          Products
        </button>
        <button onClick={() => router.push("/admin/ecommerce/orders")}
          className="px-4 py-2 bg-green-600 text-white rounded">
          Orders
        </button>
        <button onClick={() => router.push("/admin/ecommerce/coupons")}
          className="px-4 py-2 bg-green-600 text-white rounded">
          Coupons
        </button>
      </div>

      {children}
    </div>
  );
}
