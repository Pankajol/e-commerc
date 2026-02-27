"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  User,
  Mail,
  Shield,
  LogOut,
  Pencil,
  Save,
  Lock,
  MapPin,
  Plus,
  Trash2,
  Star,
} from "lucide-react";
import { toast } from "react-toastify";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addrOpen, setAddrOpen] = useState(false);
  const [addrSaving, setAddrSaving] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const token = useMemo(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  }, []);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [addrForm, setAddrForm] = useState({
    label: "Home",
    name: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  });

  /* ================= LOAD USER ================= */
  useEffect(() => {
    const u = localStorage.getItem("user");
    if (!u) {
      router.push("/login");
      return;
    }

    const parsed = JSON.parse(u);
    setUser(parsed);

    setForm({
      name: parsed?.name || "",
      email: parsed?.email || "",
      phone: parsed?.phone || "",
      address: parsed?.address || "",
    });
  }, [router]);

  /* ================= LOAD ADDRESSES ================= */
  const loadAddresses = async () => {
    try {
      if (!token) return;
      const res = await axios.get("/api/address/list", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) setAddresses(res.data.addresses || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadAddresses();
    // eslint-disable-next-line
  }, []);

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/login");
  };

  /* ================= SAVE PROFILE ================= */
  const handleSave = async () => {
    try {
      setSaving(true);

      if (!token) {
        toast.error("Session expired. Please login again.");
        router.push("/login");
        return;
      }

      const res = await axios.post(
        "/api/profile/update",
        {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.data.success) {
        toast.error(res.data.msg || "Update failed");
        return;
      }

      const updatedUser = res.data.user;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      toast.success("Profile updated ✅");
      setEditMode(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  /* ================= ADDRESS: ADD/UPDATE ================= */
  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddrForm({
      label: "Home",
      name: user?.name || "",
      phone: user?.phone || "",
      addressLine1: "",
      addressLine2: "",
      landmark: "",
      city: "",
      state: "",
      pincode: "",
      isDefault: addresses.length === 0, // first address default
    });
    setAddrOpen(true);
  };

  const openEditAddress = (a) => {
    setEditingAddressId(a._id);
    setAddrForm({
      label: a.label || "Home",
      name: a.name || "",
      phone: a.phone || "",
      addressLine1: a.addressLine1 || "",
      addressLine2: a.addressLine2 || "",
      landmark: a.landmark || "",
      city: a.city || "",
      state: a.state || "",
      pincode: a.pincode || "",
      isDefault: !!a.isDefault,
    });
    setAddrOpen(true);
  };

  const saveAddress = async () => {
    try {
      setAddrSaving(true);

      if (!token) {
        toast.error("Login required");
        router.push("/login");
        return;
      }

      if (!addrForm.name || !addrForm.phone || !addrForm.addressLine1 || !addrForm.city || !addrForm.state || !addrForm.pincode) {
        toast.error("Please fill all required address fields");
        return;
      }

      if (editingAddressId) {
        const res = await axios.post(
          "/api/address/update",
          { addressId: editingAddressId, ...addrForm },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) toast.success("Address updated ✅");
      } else {
        const res = await axios.post(
          "/api/address/add",
          addrForm,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) toast.success("Address added ✅");
      }

      setAddrOpen(false);
      await loadAddresses();
    } catch (e) {
      console.error(e);
      toast.error("Failed to save address");
    } finally {
      setAddrSaving(false);
    }
  };

  const setDefaultAddress = async (id) => {
    try {
      await axios.post(
        "/api/address/set-default",
        { addressId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Default address updated ✅");
      loadAddresses();
    } catch (e) {
      toast.error("Failed to set default");
    }
  };

  const deleteAddress = async (id) => {
    if (!confirm("Delete this address?")) return;

    try {
      await axios.post(
        "/api/address/delete",
        { addressId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Address deleted ✅");
      loadAddresses();
    } catch (e) {
      toast.error("Failed to delete");
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center py-32 text-gray-600">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">My Profile</h1>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-600 text-white px-5 py-2 rounded-lg"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* PROFILE CARD */}
      <div className="bg-white shadow-xl rounded-2xl p-8 flex flex-col md:flex-row gap-8">
        {/* LEFT */}
        <div className="flex flex-col items-center md:w-1/3 gap-4">
          <div className="bg-blue-600 w-28 h-28 rounded-full flex items-center justify-center text-white text-4xl font-bold">
            {user?.name?.charAt(0) || "U"}
          </div>

          <h2 className="text-xl font-bold">{user.name}</h2>

          <span className="bg-gray-200 px-4 py-1 rounded-full text-sm">
            {Array.isArray(user?.roles) ? user.roles.join(", ") : "Customer"}
          </span>
        </div>

        {/* RIGHT */}
        <div className="flex-1 space-y-5">
          <Field
            label="Full Name"
            icon={<User size={16} />}
            editMode={editMode}
            value={form.name}
            display={user.name}
            onChange={(v) => setForm({ ...form, name: v })}
          />

          <Field
            label="Email"
            icon={<Mail size={16} />}
            editMode={editMode}
            value={form.email}
            display={user.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />

          <Field
            label="Phone"
            icon={<Shield size={16} />}
            editMode={editMode}
            value={form.phone}
            display={user.phone || "Not Added"}
            onChange={(v) => setForm({ ...form, phone: v })}
          />

          <div>
            <label className="font-medium mb-1 flex items-center gap-2">
              <Shield size={16} /> User ID
            </label>
            <p className="text-gray-500 text-sm break-all">{user._id || user.id}</p>
          </div>

          {/* Basic Address (optional) */}
          <Field
            label="Profile Address (optional)"
            icon={<MapPin size={16} />}
            editMode={editMode}
            value={form.address}
            display={user.address || "Not Added"}
            onChange={(v) => setForm({ ...form, address: v })}
          />

          {/* ACTIONS */}
          <div className="pt-4 flex gap-4">
            {editMode ? (
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex gap-2 items-center bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg disabled:opacity-60"
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save"}
              </button>
            ) : (
              <button
                onClick={() => setEditMode(true)}
                className="flex gap-2 items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}

            <button
              onClick={() => toast.info("Coming soon")}
              className="flex gap-2 items-center bg-gray-800 text-white px-6 py-2 rounded-lg"
            >
              <Lock size={16} />
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* DELIVERY ADDRESSES */}
      <div className="bg-white shadow-xl rounded-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Delivery Addresses</h2>

          <button
            onClick={openAddAddress}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            <Plus size={16} />
            Add Address
          </button>
        </div>

        {addresses.length === 0 ? (
          <p className="text-gray-500">No address added yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {addresses.map((a) => (
              <div
                key={a._id}
                className={`border rounded-xl p-4 relative ${
                  a.isDefault ? "border-green-600 bg-green-50" : "bg-white"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{a.label || "Home"}</p>
                    <p className="text-sm font-medium">{a.name} - {a.phone}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {a.addressLine1}
                      {a.addressLine2 ? `, ${a.addressLine2}` : ""}
                      {a.landmark ? `, ${a.landmark}` : ""}
                      <br />
                      {a.city}, {a.state} - {a.pincode}
                    </p>

                    {a.isDefault && (
                      <p className="text-green-700 text-sm font-semibold mt-2">
                        ✅ Default Address
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => deleteAddress(a._id)}
                    className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => openEditAddress(a)}
                    className="px-3 py-2 text-sm rounded-lg bg-blue-600 text-white"
                  >
                    Edit
                  </button>

                  {!a.isDefault && (
                    <button
                      onClick={() => setDefaultAddress(a._id)}
                      className="px-3 py-2 text-sm rounded-lg bg-gray-900 text-white flex items-center gap-2"
                    >
                      <Star size={16} />
                      Set Default
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADDRESS MODAL */}
      {addrOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
          <div className="bg-white w-full max-w-xl rounded-2xl p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">
              {editingAddressId ? "Edit Address" : "Add Address"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                className="border p-2 rounded"
                placeholder="Label (Home/Office)"
                value={addrForm.label}
                onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
              />
              <input
                className="border p-2 rounded"
                placeholder="Receiver Name*"
                value={addrForm.name}
                onChange={(e) => setAddrForm({ ...addrForm, name: e.target.value })}
              />
              <input
                className="border p-2 rounded"
                placeholder="Phone*"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              />
              <input
                className="border p-2 rounded"
                placeholder="Pincode*"
                value={addrForm.pincode}
                onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
              />
              <input
                className="border p-2 rounded md:col-span-2"
                placeholder="Address Line 1*"
                value={addrForm.addressLine1}
                onChange={(e) => setAddrForm({ ...addrForm, addressLine1: e.target.value })}
              />
              <input
                className="border p-2 rounded md:col-span-2"
                placeholder="Address Line 2"
                value={addrForm.addressLine2}
                onChange={(e) => setAddrForm({ ...addrForm, addressLine2: e.target.value })}
              />
              <input
                className="border p-2 rounded md:col-span-2"
                placeholder="Landmark"
                value={addrForm.landmark}
                onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
              />
              <input
                className="border p-2 rounded"
                placeholder="City*"
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
              />
              <input
                className="border p-2 rounded"
                placeholder="State*"
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
              />
            </div>

            <div className="flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                checked={addrForm.isDefault}
                onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
              />
              <span className="text-sm font-medium">Set as Default Address</span>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setAddrOpen(false)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>
              <button
                onClick={saveAddress}
                disabled={addrSaving}
                className="px-5 py-2 rounded-lg bg-green-600 text-white disabled:opacity-60"
              >
                {addrSaving ? "Saving..." : "Save Address"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= HELPER FIELD ================= */
function Field({ label, icon, editMode, value, display, onChange }) {
  return (
    <div>
      <label className="font-medium mb-1 flex items-center gap-2">
        {icon} {label}
      </label>

      {editMode ? (
        <input
          type="text"
          className="w-full border p-2 rounded"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <p className="text-gray-700">{display}</p>
      )}
    </div>
  );
}



// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import axios from "axios";
// import {
//   User,
//   Mail,
//   Shield,
//   LogOut,
//   Pencil,
//   Save,
//   Lock,
//   MapPin,

// } from "lucide-react";
// import { toast } from "react-toastify";

// export default function ProfilePage() {
//   const router = useRouter();

//   const [user, setUser] = useState(null);
//   const [editMode, setEditMode] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [form, setForm] = useState({
//     name: "",
//     email: "",
//   });

//   /* ================= LOAD USER ================= */
//   useEffect(() => {
//     const u = localStorage.getItem("user");
//     if (!u) {
//       router.push("/login");
//       return;
//     }
//     console.log("Loaded user from localStorage:", u);
//     const parsed = JSON.parse(u);
//     const parsed1 = JSON.parse(u);
//     setUser(parsed);
//     setForm({
//       name: parsed.name || "",
//       email: parsed.email || "",
//     });
//   }, [router]);


//   /* ================= LOGOUT ================= */
//   const handleLogout = () => {
//     localStorage.removeItem("user");
//     localStorage.removeItem("token");
//     router.push("/login");
//   };
//   console.log("Rendering ProfilePage with user:", user);

//   /* ================= SAVE PROFILE ================= */
//   const handleSave = async () => {
//     try {
//       setSaving(true);

//       const token = localStorage.getItem("token");
//       if (!token) {
//         toast.error("Session expired. Please login again.");
//         router.push("/login");
//         return;
//       }

//       const res = await axios.post(
//         "/api/profile/update",
//         {
//           name: form.name,
//           email: form.email,
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       if (!res.data.success) {
//         toast.error(res.data.msg || "Update failed");
//         return;
//       }

//       const updatedUser = res.data.user;

//       // ✅ sync everywhere
//       setUser(updatedUser);
//       localStorage.setItem("user", JSON.stringify(updatedUser));

//       toast.success("Profile updated successfully");
//       setEditMode(false);
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to update profile");
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (!user) {
//     return (
//       <div className="flex justify-center items-center py-32 text-gray-600">
//         Loading profile...
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-4xl mx-auto space-y-6">

//       {/* HEADER */}
//       <div className="flex justify-between items-center">
//         <h1 className="text-2xl font-bold">My Profile</h1>

//         <button
//           onClick={handleLogout}
//           className="flex items-center gap-2 bg-red-600 text-white px-5 py-2 rounded-lg"
//         >
//           <LogOut size={16} />
//           Logout
//         </button>
//       </div>

//       {/* PROFILE CARD */}
//       <div className="bg-white shadow-xl rounded-2xl p-8 flex flex-col md:flex-row gap-8">

//         {/* LEFT */}
//         <div className="flex flex-col items-center md:w-1/3 gap-4">
//           <div className="bg-blue-600 w-28 h-28 rounded-full flex items-center justify-center text-white text-4xl font-bold">
//             {user?.name?.charAt(0) || "U"}
//           </div>

//           <h2 className="text-xl font-bold">{user.name}</h2>

//           <span className="bg-gray-200 px-4 py-1 rounded-full text-sm">
//             {user?.roles?.join(", ") || "Customer"}
//           </span>
//         </div>

//         {/* RIGHT */}
//         <div className="flex-1 space-y-5">

//           {/* NAME */}
//           <div>
//             <label className="font-medium mb-1 flex items-center gap-2">
//               <User size={16} /> Full Name
//             </label>

//             {editMode ? (
//               <input
//                 type="text"
//                 className="w-full border p-2 rounded"
//                 value={form.name}
//                 onChange={e => setForm({ ...form, name: e.target.value })}
//               />
//             ) : (
//               <p className="text-gray-700">{user.name}</p>
//             )}
//           </div>

//           {/* EMAIL */}
//           <div>
//             <label className="font-medium mb-1 flex items-center gap-2">
//               <Mail size={16} /> Email
//             </label>

//             {editMode ? (
//               <input
//                 type="email"
//                 className="w-full border p-2 rounded"
//                 value={form.email}
//                 onChange={e => setForm({ ...form, email: e.target.value })}
//               />
//             ) : (
//               <p className="text-gray-700">{user.email}</p>
//             )}
//           </div>

//           {/* USER ID */}
//           <div>
//             <label className="font-medium mb-1 flex items-center gap-2">
//               <Shield size={16} /> User ID
//             </label>

//             <p className="text-gray-500 text-sm break-all">
//               {user._id || user.id}
//             </p>
//           </div>

// {/* ADDRESS */}
//           <div>
//             <label className="font-medium mb-1 flex items-center gap-2">
//               <MapPin size={16} /> Address
//             </label>

//             {editMode ? (
//               <input
//                 type="text"
//                 className="w-full border p-2 rounded"
//                 value={form.address}
//                 onChange={e => setForm({ ...form, address: e.target.value })}
//               />
//             ) : (
//               <p className="text-gray-700">{user.address}</p>
//             )}
//           </div>

//           {/* ACTIONS */}
//           <div className="pt-4 flex gap-4">
//             {editMode ? (
//               <button
//                 onClick={handleSave}
//                 disabled={saving}
//                 className="flex gap-2 items-center bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg disabled:opacity-60"
//               >
//                 <Save size={16} />
//                 {saving ? "Saving..." : "Save"}
//               </button>
//             ) : (
//               <button
//                 onClick={() => setEditMode(true)}
//                 className="flex gap-2 items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
//               >
//                 <Pencil size={16} />
//                 Edit Profile
//               </button>
//             )}

//             <button
//               onClick={() => toast.info("Coming soon")}
//               className="flex gap-2 items-center bg-gray-800 text-white px-6 py-2 rounded-lg"
//             >
//               <Lock size={16} />
//               Change Password
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
