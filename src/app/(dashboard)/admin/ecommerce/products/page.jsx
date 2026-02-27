"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function EcommerceProductList() {
  const [items, setItems] = useState([]);
  const router = useRouter();

  useEffect(() => {
    axios
      .get("/api/items", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then(res => setItems(res.data.data));
  }, []);

  return (
    <div className="bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">
        E-commerce Products
      </h1>

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 text-left">Item</th>
            <th>Price</th>
            <th>Stock</th>
            <th>E-commerce</th>
            <th>Website</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {items.map(i => (
            <tr key={i._id} className="border-t">
              <td className="p-2">{i.itemName}</td>
              <td>₹{i.unitPrice}</td>
              <td>{i.quantity}</td>
              <td>
                {i.isEcommerce ? "Enabled" : "Disabled"}
              </td>
              <td>
                {i.ecommerce?.showOnWebsite ? "Live" : "Hidden"}
              </td>
              <td>
                <button
                  onClick={() =>
                    router.push(`/admin/ecommerce/products/${i._id}`)
                  }
                  className="text-blue-600 underline"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
