"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

export default function EditEcommerceProduct() {
  const { id } = useParams();
  const router = useRouter();

  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    isEcommerce: false,
    showOnWebsite: false,
    discountType: "percent",
    discountValue: 0,
    seoSlug: "",
    images: [],
  });

  /* ================= LOAD ITEM ================= */
  useEffect(() => {
  axios.get(`/api/items/${id}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  })
  .then(res => {
    const i = res.data.data; // ✅ FIXED
    setForm({
      isEcommerce: i.isEcommerce || false,
      showOnWebsite: i.ecommerce?.showOnWebsite || false,
      discountType: i.ecommerce?.discountType || "percent",
      discountValue: i.ecommerce?.discountValue || 0,
      seoSlug: i.ecommerce?.seoSlug || "",
      images: i.ecommerce?.images || [],
    });
  });
}, [id]);


  /* ================= IMAGE UPLOAD ================= */
 const uploadImage = async (file) => {
  const fd = new FormData();
  fd.append("file", file);

  const res = await fetch("/api/items/upload-image", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: fd,
  });

  const data = await res.json();

  setForm(prev => ({
    ...prev,
    images: [...prev.images, data.url],
  }));
};


  const removeImage = (url) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.filter(img => img !== url),
    }));
  };

  /* ================= SAVE ================= */
  const save = async () => {
  setSaving(true);

  await axios.put(
    `/api/items/${id}`,     // ✅ FIXED PATH
    {
      isEcommerce: form.isEcommerce,
      ecommerce: {
        showOnWebsite: form.showOnWebsite,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        seoSlug: form.seoSlug,
        images: form.images,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );

  setSaving(false);
  router.push("/admin/ecommerce/product");
};


  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6">

      {/* HEADER */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-green-700">
          🛒 E-commerce Settings
        </h2>
        <p className="text-gray-500 text-sm">
          Control how this item appears on your online store
        </p>
      </div>

      {/* TOGGLES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <label className="flex items-center justify-between bg-green-50 p-4 rounded-xl">
          <span className="font-medium">Enable E-commerce</span>
          <input
            type="checkbox"
            checked={form.isEcommerce}
            onChange={e =>
              setForm({ ...form, isEcommerce: e.target.checked })
            }
            className="w-5 h-5 accent-green-600"
          />
        </label>

        <label className="flex items-center justify-between bg-green-50 p-4 rounded-xl">
          <span className="font-medium">Show on Website</span>
          <input
            type="checkbox"
            checked={form.showOnWebsite}
            onChange={e =>
              setForm({ ...form, showOnWebsite: e.target.checked })
            }
            className="w-5 h-5 accent-green-600"
          />
        </label>
      </div>

      {/* DISCOUNT */}
      <div className="bg-gray-50 p-4 rounded-xl mb-6">
        <h3 className="font-semibold mb-2">💸 Discount</h3>

        <div className="flex gap-3">
          <select
            value={form.discountType}
            onChange={e =>
              setForm({ ...form, discountType: e.target.value })
            }
            className="border rounded-lg p-2"
          >
            <option value="percent">Percentage (%)</option>
            <option value="flat">Flat (₹)</option>
          </select>

          <input
            type="number"
            value={form.discountValue}
            onChange={e =>
              setForm({ ...form, discountValue: e.target.value })
            }
            className="border rounded-lg p-2 w-full"
            placeholder="Discount value"
          />
        </div>
      </div>

      {/* SEO SLUG */}
      <div className="mb-6">
        <label className="block font-semibold mb-1">🔗 SEO Slug</label>
        <input
          value={form.seoSlug}
          onChange={e =>
            setForm({ ...form, seoSlug: e.target.value })
          }
          className="border rounded-lg p-2 w-full"
          placeholder="example-product-name"
        />
      </div>

      {/* IMAGE UPLOAD */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">🖼 Product Images</h3>

        <input
          type="file"
          accept="image/*"
          onChange={e => uploadImage(e.target.files[0])}
          className="mb-3"
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {form.images.map(img => (
            <div
              key={img}
              className="relative group border rounded-lg overflow-hidden"
            >
              <img src={img} className="h-32 w-full object-cover" />
              <button
                onClick={() => removeImage(img)}
                className="absolute top-1 right-1 bg-red-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SAVE */}
      <button
        disabled={saving}
        onClick={save}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition"
      >
        {saving ? "Saving..." : "Save E-commerce Settings"}
      </button>
    </div>
  );
}
