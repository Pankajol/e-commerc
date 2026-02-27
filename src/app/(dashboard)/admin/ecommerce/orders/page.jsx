"use client";
import { useEffect, useState } from "react";
import axios from "axios";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    axios.get("/api/ecommerce/orders")
      .then(res => setOrders(res.data.orders));
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">E-commerce Orders</h1>

      {orders.map(o => (
        <div key={o._id} className="bg-white p-4 mb-3 rounded shadow">
          <p className="font-bold">{o.orderNo}</p>
          <p>Status: {o.orderStatus}</p>
          <p>Total: ₹{o.grandTotal}</p>
        </div>
      ))}
    </div>
  );
}
