"use client";
import { useEffect, useState } from "react";
import axios from "axios";

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    axios.get("/api/ecommerce/coupons")
      .then(res => setCoupons(res.data.coupons));
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Coupons</h1>

      {coupons.map(c => (
        <div key={c._id} className="bg-white p-3 mb-2 rounded shadow">
          <b>{c.code}</b> – {c.value}{c.discountType}
        </div>
      ))}
    </div>
  );
}
