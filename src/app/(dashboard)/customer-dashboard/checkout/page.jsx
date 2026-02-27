"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import {
  Plus,
  MapPin,
  Star,
  CheckCircle2,
  Search,
  ShoppingCart,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("COD");

  // ✅ Online payment UI state
  const [selectedUpiApp, setSelectedUpiApp] = useState("gpay");
  const [upiId, setUpiId] = useState("");

  // ✅ Select items during checkout
  const [selectedItemIds, setSelectedItemIds] = useState([]);

  // ✅ Shop inside checkout
  const [products, setProducts] = useState([]);
  const [shopLoading, setShopLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Address Modal
  const [addrOpen, setAddrOpen] = useState(false);
  const [addrSaving, setAddrSaving] = useState(false);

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

  const [token, setToken] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  /* ================= HELPERS ================= */
  const pickDefaultAddressId = (list) => {
    if (!Array.isArray(list) || list.length === 0) return null;
    const def = list.find((a) => a.isDefault === true);
    return def?._id || list?.[0]?._id || null;
  };

  const loadCartAndAddresses = async (authToken) => {
    try {
      setLoading(true);

      const [cartRes, addrRes] = await Promise.all([
        axios.get("/api/cart", {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        axios.get("/api/address/list", {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ]);

      const cartData = cartRes.data;
      setCart(cartData);

      // ✅ default: select all items
      const allIds = (cartData?.items || []).map((it) => it.itemId);
      setSelectedItemIds(allIds);

      const list = addrRes.data.addresses || [];
      setAddresses(list);

      setSelectedAddressId(pickDefaultAddressId(list));
    } catch (err) {
      console.error("Checkout load error:", err);
      setCart(null);
      setAddresses([]);
      setSelectedAddressId(null);
      setSelectedItemIds([]);
    } finally {
      setLoading(false);
    }
  };

  const reloadCartOnly = async (authToken) => {
    try {
      const cartRes = await axios.get("/api/cart", {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      const cartData = cartRes.data;
      setCart(cartData);

      // ✅ auto include new items
      const allIds = (cartData?.items || []).map((it) => it.itemId);
      setSelectedItemIds(allIds);
    } catch (err) {
      console.error(err);
    }
  };

  const reloadAddressesOnly = async (authToken) => {
    try {
      const addrRes = await axios.get("/api/address/list", {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      const list = addrRes.data.addresses || [];
      setAddresses(list);

      const stillExists = list.some((a) => a._id === selectedAddressId);
      if (!selectedAddressId || !stillExists) {
        setSelectedAddressId(pickDefaultAddressId(list));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadShopProducts = async () => {
    try {
      setShopLoading(true);
      const res = await axios.get("/api/shop/products");
      setProducts(res.data.products || []);
    } catch (e) {
      setProducts([]);
    } finally {
      setShopLoading(false);
    }
  };

  /* ================= INITIAL LOAD ================= */
  useEffect(() => {
    if (!token) return;

    if (!token) {
      toast.info("Please login to checkout 🛒");
      router.push("/signin?redirect=/customer-dashboard/checkout");
      return;
    }

    loadCartAndAddresses(token);
    loadShopProducts();
    // eslint-disable-next-line
  }, [token]);

  /* ================= ITEM SELECTION ================= */
  const toggleItem = (itemId) => {
    setSelectedItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const toggleAll = () => {
    const allIds = (cart?.items || []).map((it) => it.itemId);
    const allSelected = allIds.length && allIds.every((id) => selectedItemIds.includes(id));
    setSelectedItemIds(allSelected ? [] : allIds);
  };

  const selectedItems = useMemo(() => {
    const items = cart?.items || [];
    return items.filter((it) => selectedItemIds.includes(it.itemId));
  }, [cart, selectedItemIds]);

  const selectedTotal = useMemo(() => {
    return selectedItems.reduce((sum, it) => sum + Number(it.total || 0), 0);
  }, [selectedItems]);

  const selectedAddress = useMemo(() => {
    return addresses.find((a) => a._id === selectedAddressId) || null;
  }, [addresses, selectedAddressId]);

  /* ================= SHOP FILTERS ================= */
  const categories = useMemo(() => {
    const set = new Set(["All"]);
    (products || []).forEach((p) => {
      if (p.category) set.add(p.category);
      else if (p.categoryName) set.add(p.categoryName);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...(products || [])];

    // category
    if (activeCategory !== "All") {
      list = list.filter((p) => (p.category || p.categoryName) === activeCategory);
    }

    // search
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          String(p.name || "").toLowerCase().includes(q) ||
          String(p.brand || "").toLowerCase().includes(q)
      );
    }

    return list.slice(0, 16); // ✅ show 16 only (demo look good)
  }, [products, activeCategory, search]);

  const cartItemIdSet = useMemo(() => {
    const s = new Set();
    (cart?.items || []).forEach((it) => s.add(it.itemId));
    return s;
  }, [cart]);

  /* ================= ADD TO CART FROM CHECKOUT ================= */
  const addToCart = async (product) => {
    try {
      if (!token) {
        toast.info("Login required");
        router.push("/signin");
        return;
      }

      // ✅ if already in cart
      if (cartItemIdSet.has(product._id || product.id)) {
        toast.info("Already in cart");
        return;
      }

      await axios.post(
        "/api/cart/add",
        {
          itemId: product._id || product.id,
          qty: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Added to cart ✅");
      await reloadCartOnly(token);
    } catch (e) {
      console.error(e);
      toast.error("Failed to add item");
    }
  };

  /* ================= ADD NEW ADDRESS ================= */
  const openAddAddressModal = () => {
    setAddrForm({
      label: "Home",
      name: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      landmark: "",
      city: "",
      state: "",
      pincode: "",
      isDefault: addresses.length === 0,
    });
    setAddrOpen(true);
  };

  const saveNewAddress = async () => {
    try {
      if (!token) return;

      if (
        !addrForm.name ||
        !addrForm.phone ||
        !addrForm.addressLine1 ||
        !addrForm.city ||
        !addrForm.state ||
        !addrForm.pincode
      ) {
        toast.error("Please fill all required address fields");
        return;
      }

      setAddrSaving(true);

      const res = await axios.post("/api/address/add", addrForm, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.success) {
        toast.error(res.data.msg || "Failed to save address");
        return;
      }

      toast.success("Address added ✅");
      setAddrOpen(false);

      await reloadAddressesOnly(token);
    } catch (err) {
      console.error(err);
      toast.error("Failed to add address ❌");
    } finally {
      setAddrSaving(false);
    }
  };

  /* ================= SET DEFAULT ADDRESS ================= */
  const setDefaultAddress = async (addressId) => {
    try {
      if (!token) return;

      await axios.post(
        "/api/address/set-default",
        { addressId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Default address updated ✅");
      await reloadAddressesOnly(token);
      setSelectedAddressId(addressId);
    } catch (err) {
      console.error(err);
      toast.error("Failed to set default");
    }
  };

  /* ================= PLACE ORDER ================= */
  const placeOrder = async () => {
    if (!selectedAddress) {
      toast.error("Please select delivery address");
      return;
    }

    if (!selectedItemIds.length) {
      toast.error("Please select at least 1 item to checkout");
      return;
    }

    try {
      setPlacing(true);

      const res = await axios.post(
        "/api/orders/create",
        {
          addressId: selectedAddress._id,
          address: selectedAddress,
          paymentMethod,
          selectedItemIds,
          paymentMeta: {
            upiApp: paymentMethod === "RAZORPAY" ? selectedUpiApp : null,
            upiId: paymentMethod === "RAZORPAY" ? upiId : null,
          },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const orderId = res.data.orderId;

      // Razorpay handled by your payment page OR open here
      if (paymentMethod === "RAZORPAY") {
        router.push(`/customer-dashboard/payment?orderId=${orderId}`);
      } else {
        router.push(`/customer-dashboard/order-success?id=${orderId}`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to place order ❌");
    } finally {
      setPlacing(false);
    }
  };

  /* ================= LOADING ================= */
  if (loading) return <p className="p-6">Loading checkout...</p>;

  /* ================= EMPTY CART ================= */
  if (!cart || !cart.items?.length) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-gray-600">Your cart is empty</h2>
        <button
          onClick={() => router.push("/customer-dashboard/shop")}
          className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg"
        >
          Go to Shop
        </button>
      </div>
    );
  }

  const upiLabelMap = {
    gpay: "Google Pay",
    phonepe: "PhonePe",
    paytm: "Paytm",
    bhim: "BHIM UPI",
    amazonpay: "Amazon Pay",
    upi: "UPI",
    card: "Card",
    netbanking: "Net Banking",
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-6 text-green-700">🧾 Checkout</h1>

      {/* ✅ SHOP SECTION INSIDE CHECKOUT */}
      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <ShoppingCart size={18} />
              Add More Items
            </h2>
            <p className="text-sm text-gray-500">
              You can continue shopping without leaving checkout (client demo ready ✅)
            </p>
          </div>

          <div className="relative w-full md:w-[380px]">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items like milk, apple, oil..."
              className="w-full border rounded-xl pl-10 pr-3 py-2"
            />
          </div>
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.slice(0, 10).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition ${
                activeCategory === cat
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-white text-gray-700 border-gray-200 hover:border-gray-400"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {shopLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filteredProducts.map((p) => {
              const pid = p._id || p.id;
              const inCart = cartItemIdSet.has(pid);

              return (
                <div
                  key={pid}
                  className="border rounded-2xl p-3 bg-white hover:shadow-md transition flex flex-col"
                >
                  <img
                    src={p.image || "/no-image.png"}
                    alt={p.name}
                    className="h-28 w-full object-contain"
                  />

                  <p className="text-sm font-bold mt-2 line-clamp-2">{p.name}</p>

                  <div className="mt-1">
                    <p className="text-xs text-gray-400 line-through">
                      ₹{p.price ?? ""}
                    </p>
                    <p className="text-green-700 font-extrabold">
                      ₹{p.sellingPrice ?? p.price ?? 0}
                    </p>
                  </div>

                  <button
                    disabled={inCart}
                    onClick={() => addToCart(p)}
                    className={`mt-auto w-full py-2 rounded-xl font-semibold transition ${
                      inCart
                        ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                        : "bg-red-600 text-white hover:bg-red-700"
                    }`}
                  >
                    {inCart ? "In Cart" : "Add"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT */}
        <div className="lg:col-span-2 space-y-6">
          {/* SELECT ITEMS */}
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Select Items</h2>

              <button onClick={toggleAll} className="text-sm font-semibold text-green-700">
                {cart?.items?.length &&
                cart.items.every((it) => selectedItemIds.includes(it.itemId))
                  ? "Unselect All"
                  : "Select All"}
              </button>
            </div>

            <div className="space-y-3">
              {cart.items.map((item) => (
                <label
                  key={item.itemId}
                  className="flex items-center gap-3 border rounded-xl p-3 cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedItemIds.includes(item.itemId)}
                    onChange={() => toggleItem(item.itemId)}
                  />

                  <div className="flex-1">
                    <p className="font-semibold text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      Qty: {item.qty} • Total: ₹{item.total}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* ADDRESS */}
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <MapPin size={18} /> Delivery Address
              </h2>

              <button
                onClick={openAddAddressModal}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg"
              >
                <Plus size={16} /> Add New
              </button>
            </div>

            {addresses.length === 0 ? (
              <p className="text-gray-500">No address found. Please add an address.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div
                    key={a._id}
                    className={`border rounded-xl p-4 cursor-pointer transition ${
                      selectedAddressId === a._id
                        ? "border-green-600 bg-green-50"
                        : "hover:border-gray-400 bg-white"
                    }`}
                    onClick={() => setSelectedAddressId(a._id)}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <p className="font-semibold">{a.label || "Home"}</p>
                        <p className="text-sm font-medium">
                          {a.name} - {a.phone}
                        </p>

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

                      {!a.isDefault && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDefaultAddress(a._id);
                          }}
                          className="text-xs bg-gray-900 text-white px-3 py-2 rounded-lg flex items-center gap-2"
                        >
                          <Star size={14} /> Default
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PAYMENT */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Payment Options</h2>

            {/* COD */}
            <div
              onClick={() => setPaymentMethod("COD")}
              className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition mb-3
              ${
                paymentMethod === "COD"
                  ? "border-green-600 bg-green-50"
                  : "border-gray-200 hover:border-gray-400"
              }`}
            >
              <div className="h-10 w-10 min-w-[40px] shrink-0 flex items-center justify-center rounded-full bg-green-100 text-green-700 font-bold">
                ₹
              </div>
              <div className="flex-1">
                <p className="font-medium">Cash on Delivery</p>
                <p className="text-xs text-gray-500">Pay when you receive items</p>
              </div>
              {paymentMethod === "COD" && (
                <span className="text-green-600 text-sm font-semibold">SELECTED</span>
              )}
            </div>

            {/* ONLINE */}
            <div
              onClick={() => setPaymentMethod("RAZORPAY")}
              className={`p-4 rounded-lg border cursor-pointer transition
              ${
                paymentMethod === "RAZORPAY"
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 hover:border-gray-400"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 min-w-[40px] shrink-0 flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold">
                  UPI
                </div>

                <div className="flex-1">
                  <p className="font-medium">Online Payment</p>
                  <p className="text-xs text-gray-500">
                    UPI • GPay • PhonePe • Paytm • Cards
                  </p>
                </div>

                {paymentMethod === "RAZORPAY" && (
                  <span className="text-blue-600 text-sm font-semibold">SELECTED</span>
                )}
              </div>

              {paymentMethod === "RAZORPAY" && (
                <div className="mt-5" onClick={(e) => e.stopPropagation()}>
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Select UPI App
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { key: "gpay", label: "Google Pay", recommended: true },
                      { key: "phonepe", label: "PhonePe", recommended: true },
                      { key: "paytm", label: "Paytm" },
                      { key: "bhim", label: "BHIM" },
                      { key: "amazonpay", label: "Amazon Pay" },
                      { key: "upi", label: "UPI" },
                      { key: "card", label: "Card" },
                      { key: "netbanking", label: "Net Banking" },
                    ].map((app) => {
                      const active = selectedUpiApp === app.key;

                      return (
                        <button
                          type="button"
                          key={app.key}
                          onClick={() => setSelectedUpiApp(app.key)}
                          className={`relative border rounded-2xl p-3 flex flex-col items-center justify-center text-center transition
                          ${
                            active
                              ? "border-blue-600 bg-white ring-2 ring-blue-200 scale-[1.02]"
                              : "border-gray-200 bg-white hover:border-gray-400"
                          }`}
                        >
                          {app.recommended && (
                            <span className="absolute -top-2 left-2 text-[10px] px-2 py-1 rounded-full bg-green-600 text-white font-bold shadow">
                              Recommended
                            </span>
                          )}

                          {active && (
                            <span className="absolute -top-2 -right-2 bg-white rounded-full shadow">
                              <CheckCircle2 className="text-blue-600" size={20} />
                            </span>
                          )}

                          <BrandIcon type={app.key} />
                          <p className="text-xs font-semibold mt-2">{app.label}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4">
                    <label className="text-xs font-semibold text-gray-600">
                      UPI ID (Optional)
                    </label>
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="example@upi"
                      className="mt-1 w-full border rounded-lg p-2 text-sm bg-white"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Selected:{" "}
                      <span className="font-semibold text-gray-700">
                        {upiLabelMap[selectedUpiApp]}
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="bg-white rounded-2xl shadow p-6 h-fit">
          <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

          {selectedItems.map((item) => (
            <div key={item.itemId} className="flex justify-between text-sm mb-2">
              <span>
                {item.name} × {item.qty}
              </span>
              <span>₹{item.total}</span>
            </div>
          ))}

          <hr className="my-4" />

          <div className="flex justify-between text-lg font-semibold mb-3">
            <span>Selected Total</span>
            <span className="text-green-700">₹{selectedTotal}</span>
          </div>

          {paymentMethod === "RAZORPAY" && (
            <div className="text-xs bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
              <p className="font-semibold text-blue-700">Online Payment Selected</p>
              <p className="text-gray-700 mt-1">
                App:{" "}
                <span className="font-semibold">{upiLabelMap[selectedUpiApp]}</span>
              </p>
              {upiId?.trim() ? (
                <p className="text-gray-700">
                  UPI ID: <span className="font-semibold">{upiId}</span>
                </p>
              ) : (
                <p className="text-gray-500">UPI ID not entered</p>
              )}
            </div>
          )}

          <div className="text-sm text-gray-600 mb-4">
            <p className="font-semibold text-gray-800">Deliver To:</p>
            {selectedAddress ? (
              <p>
                {selectedAddress.name}, {selectedAddress.city} -{" "}
                {selectedAddress.pincode}
              </p>
            ) : (
              <p className="text-red-600">No address selected</p>
            )}
          </div>

          <button
            disabled={placing}
            onClick={placeOrder}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold disabled:opacity-60"
          >
            {placing
              ? "Processing..."
              : paymentMethod === "RAZORPAY"
              ? "Proceed to Payment"
              : "Place Order"}
          </button>
        </div>
      </div>

      {/* ADD ADDRESS MODAL */}
      {addrOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
          <div className="bg-white w-full max-w-xl rounded-2xl p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-4">Add Address</h3>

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
                onChange={(e) =>
                  setAddrForm({ ...addrForm, addressLine1: e.target.value })
                }
              />
              <input
                className="border p-2 rounded md:col-span-2"
                placeholder="Address Line 2"
                value={addrForm.addressLine2}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, addressLine2: e.target.value })
                }
              />
              <input
                className="border p-2 rounded md:col-span-2"
                placeholder="Landmark"
                value={addrForm.landmark}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, landmark: e.target.value })
                }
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
                onChange={(e) =>
                  setAddrForm({ ...addrForm, isDefault: e.target.checked })
                }
              />
              <span className="text-sm font-medium">Set as Default</span>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setAddrOpen(false)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>

              <button
                onClick={saveNewAddress}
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

/* ================= BRAND-LIKE SVG ICONS ================= */
function BrandIcon({ type }) {
  return (
    <div className="h-10 w-10 min-w-[40px] min-h-[40px] shrink-0 rounded-xl bg-white flex items-center justify-center border">
      {type === "gpay" && <GPaySvg />}
      {type === "phonepe" && <PhonePeSvg />}
      {type === "paytm" && <PaytmSvg />}
      {type === "bhim" && <BhimSvg />}
      {type === "amazonpay" && <AmazonPaySvg />}
      {type === "upi" && <UpiSvg />}
      {type === "card" && <CardSvg />}
      {type === "netbanking" && <NetBankingSvg />}
    </div>
  );
}

function GPaySvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <circle cx="32" cy="32" r="30" fill="#4285F4" />
      <text x="32" y="40" textAnchor="middle" fontSize="26" fill="#fff" fontWeight="700">
        G
      </text>
    </svg>
  );
}
function PhonePeSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <circle cx="32" cy="32" r="30" fill="#5F259F" />
      <text x="32" y="41" textAnchor="middle" fontSize="26" fill="#fff" fontWeight="700">
        P
      </text>
    </svg>
  );
}
function PaytmSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <circle cx="32" cy="32" r="30" fill="#00B9F1" />
      <text x="32" y="40" textAnchor="middle" fontSize="16" fill="#fff" fontWeight="800">
        PAYTM
      </text>
    </svg>
  );
}
function BhimSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <circle cx="32" cy="32" r="30" fill="#F7931E" />
      <text x="32" y="40" textAnchor="middle" fontSize="16" fill="#fff" fontWeight="800">
        BHIM
      </text>
    </svg>
  );
}
function AmazonPaySvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <circle cx="32" cy="32" r="30" fill="#FF9900" />
      <text x="32" y="39" textAnchor="middle" fontSize="18" fill="#111" fontWeight="900">
        A
      </text>
    </svg>
  );
}
function UpiSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <circle cx="32" cy="32" r="30" fill="#16A34A" />
      <text x="32" y="40" textAnchor="middle" fontSize="18" fill="#fff" fontWeight="900">
        UPI
      </text>
    </svg>
  );
}
function CardSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <rect x="8" y="18" width="48" height="30" rx="6" fill="#111827" />
      <rect x="8" y="25" width="48" height="6" fill="#374151" />
      <circle cx="24" cy="41" r="4" fill="#F59E0B" />
      <circle cx="30" cy="41" r="4" fill="#EF4444" opacity="0.9" />
    </svg>
  );
}
function NetBankingSvg() {
  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7">
      <polygon points="32,10 56,22 8,22" fill="#1E40AF" />
      <rect x="10" y="22" width="44" height="28" rx="6" fill="#2563EB" />
      <text x="32" y="42" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="800">
        BANK
      </text>
    </svg>
  );
}




// "use client";

// import { useEffect, useState } from "react";
// import axios from "axios";
// import { toast } from "react-toastify";
// import { useRouter } from "next/navigation";
// import { Plus, MapPin, Star } from "lucide-react";

// export default function CheckoutPage() {
//   const router = useRouter();

//   const [cart, setCart] = useState(null);

//   const [addresses, setAddresses] = useState([]);
//   const [selectedAddressId, setSelectedAddressId] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [placing, setPlacing] = useState(false);

//   const [paymentMethod, setPaymentMethod] = useState("COD");

//   // Address Modal
//   const [addrOpen, setAddrOpen] = useState(false);
//   const [addrSaving, setAddrSaving] = useState(false);

//   const [addrForm, setAddrForm] = useState({
//     label: "Home",
//     name: "",
//     phone: "",
//     addressLine1: "",
//     addressLine2: "",
//     landmark: "",
//     city: "",
//     state: "",
//     pincode: "",
//     isDefault: false,
//   });

//   // ✅ token should be state (NOT memo) - stable in client
//   const [token, setToken] = useState(null);

//   useEffect(() => {
//     const t = localStorage.getItem("token");
//     setToken(t);
//   }, []);

//   /* ================= HELPERS ================= */
//   const pickDefaultAddressId = (list) => {
//     if (!Array.isArray(list) || list.length === 0) return null;
//     const def = list.find((a) => a.isDefault === true);
//     return def?._id || list?.[0]?._id || null;
//   };

//   const loadCartAndAddresses = async (authToken) => {
//     try {
//       setLoading(true);

//       const [cartRes, addrRes] = await Promise.all([
//         axios.get("/api/cart", {
//           headers: { Authorization: `Bearer ${authToken}` },
//         }),
//         axios.get("/api/address/list", {
//           headers: { Authorization: `Bearer ${authToken}` },
//         }),
//       ]);

//       setCart(cartRes.data);

//       const list = addrRes.data.addresses || [];
//       setAddresses(list);

//       // ✅ MUST set default here
//       const newSelectedId = pickDefaultAddressId(list);
//       setSelectedAddressId(newSelectedId);
//     } catch (err) {
//       console.error("Checkout load error:", err);
//       setCart(null);
//       setAddresses([]);
//       setSelectedAddressId(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const reloadAddressesOnly = async (authToken) => {
//     try {
//       const addrRes = await axios.get("/api/address/list", {
//         headers: { Authorization: `Bearer ${authToken}` },
//       });

//       const list = addrRes.data.addresses || [];
//       setAddresses(list);

//       // ✅ if selected missing OR null -> pick default again
//       const stillExists = list.some((a) => a._id === selectedAddressId);
//       if (!selectedAddressId || !stillExists) {
//         setSelectedAddressId(pickDefaultAddressId(list));
//       } else {
//         // ✅ if there is a default and user did not pick anything manually
//         const def = list.find((a) => a.isDefault);
//         if (def?._id && !stillExists) {
//           setSelectedAddressId(def._id);
//         }
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   /* ================= INITIAL LOAD ================= */
//   useEffect(() => {
//     if (!token) return;

//     // login check
//     if (!token) {
//       toast.info("Please login to checkout 🛒");
//       router.push("/signin?redirect=/customer-dashboard/checkout");
//       return;
//     }

//     loadCartAndAddresses(token);
//     // eslint-disable-next-line
//   }, [token]);

//   /* ================= ADD NEW ADDRESS ================= */
//   const openAddAddressModal = () => {
//     setAddrForm({
//       label: "Home",
//       name: "",
//       phone: "",
//       addressLine1: "",
//       addressLine2: "",
//       landmark: "",
//       city: "",
//       state: "",
//       pincode: "",
//       isDefault: addresses.length === 0, // ✅ first address default
//     });
//     setAddrOpen(true);
//   };

//   const saveNewAddress = async () => {
//     try {
//       if (!token) return;

//       // required validation
//       if (
//         !addrForm.name ||
//         !addrForm.phone ||
//         !addrForm.addressLine1 ||
//         !addrForm.city ||
//         !addrForm.state ||
//         !addrForm.pincode
//       ) {
//         toast.error("Please fill all required address fields");
//         return;
//       }

//       setAddrSaving(true);

//       const res = await axios.post("/api/address/add", addrForm, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       if (!res.data.success) {
//         toast.error(res.data.msg || "Failed to save address");
//         return;
//       }

//       toast.success("Address added ✅");
//       setAddrOpen(false);

//       // ✅ reload list and auto pick default
//       await reloadAddressesOnly(token);
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to add address ❌");
//     } finally {
//       setAddrSaving(false);
//     }
//   };

//   /* ================= SET DEFAULT ================= */
//   const setDefaultAddress = async (addressId) => {
//     try {
//       if (!token) return;

//       await axios.post(
//         "/api/address/set-default",
//         { addressId },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );

//       toast.success("Default address updated ✅");

//       // ✅ reload and select new default immediately
//       await reloadAddressesOnly(token);

//       // Force select immediately for better UX
//       setSelectedAddressId(addressId);
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to set default");
//     }
//   };

//   const selectedAddress = addresses.find((a) => a._id === selectedAddressId) || null;

//   /* ================= PLACE ORDER ================= */
//   const placeOrder = async () => {
//     if (!selectedAddress) {
//       toast.error("Please select delivery address");
//       return;
//     }

//     try {
//       setPlacing(true);

//       const res = await axios.post(
//         "/api/orders/create",
//         {
//           addressId: selectedAddress._id,
//           address: selectedAddress, // optional snapshot
//           paymentMethod,
//         },
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       const orderId = res.data.orderId;

//       if (paymentMethod === "RAZORPAY") {
//         router.push(`/customer-dashboard/payment?orderId=${orderId}`);
//       } else {
//         router.push(`/customer-dashboard/order-success?id=${orderId}`);
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to place order ❌");
//     } finally {
//       setPlacing(false);
//     }
//   };

//   /* ================= LOADING ================= */
//   if (loading) return <p className="p-6">Loading checkout...</p>;

//   /* ================= EMPTY CART ================= */
//   if (!cart || !cart.items?.length) {
//     return (
//       <div className="text-center py-20">
//         <h2 className="text-xl font-semibold text-gray-600">Your cart is empty</h2>
//         <button
//           onClick={() => router.push("/customer-dashboard/shop")}
//           className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg"
//         >
//           Go to Shop
//         </button>
//       </div>
//     );
//   }

//   /* ================= UI ================= */
//   return (
//     <div className="max-w-6xl mx-auto p-4 md:p-6">
//       <h1 className="text-2xl font-bold mb-6 text-green-700">🧾 Checkout</h1>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         {/* LEFT */}
//         <div className="lg:col-span-2 space-y-6">
//           {/* ADDRESS */}
//           <div className="bg-white rounded-2xl shadow p-6">
//             <div className="flex items-center justify-between mb-4">
//               <h2 className="text-lg font-semibold flex items-center gap-2">
//                 <MapPin size={18} />
//                 Delivery Address
//               </h2>

//               <button
//                 onClick={openAddAddressModal}
//                 className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg"
//               >
//                 <Plus size={16} />
//                 Add New
//               </button>
//             </div>

//             {addresses.length === 0 ? (
//               <p className="text-gray-500">No address found. Please add an address.</p>
//             ) : (
//               <div className="grid md:grid-cols-2 gap-4">
//                 {addresses.map((a) => (
//                   <div
//                     key={a._id}
//                     className={`border rounded-xl p-4 cursor-pointer transition ${
//                       selectedAddressId === a._id
//                         ? "border-green-600 bg-green-50"
//                         : "hover:border-gray-400 bg-white"
//                     }`}
//                     onClick={() => setSelectedAddressId(a._id)}
//                   >
//                     <div className="flex justify-between items-start gap-3">
//                       <div>
//                         <p className="font-semibold">{a.label || "Home"}</p>
//                         <p className="text-sm font-medium">
//                           {a.name} - {a.phone}
//                         </p>

//                         <p className="text-sm text-gray-600 mt-1">
//                           {a.addressLine1}
//                           {a.addressLine2 ? `, ${a.addressLine2}` : ""}
//                           {a.landmark ? `, ${a.landmark}` : ""}
//                           <br />
//                           {a.city}, {a.state} - {a.pincode}
//                         </p>

//                         {a.isDefault && (
//                           <p className="text-green-700 text-sm font-semibold mt-2">
//                             ✅ Default Address
//                           </p>
//                         )}
//                       </div>

//                       {!a.isDefault && (
//                         <button
//                           type="button"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setDefaultAddress(a._id);
//                           }}
//                           className="text-xs bg-gray-900 text-white px-3 py-2 rounded-lg flex items-center gap-2"
//                         >
//                           <Star size={14} />
//                           Default
//                         </button>
//                       )}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* PAYMENT */}
//           <div className="bg-white rounded-2xl shadow p-6">
//             <h2 className="text-lg font-semibold mb-4">Payment Method</h2>

//             <div className="space-y-3">
//               <label className="flex items-center gap-3 cursor-pointer">
//                 <input
//                   type="radio"
//                   checked={paymentMethod === "COD"}
//                   onChange={() => setPaymentMethod("COD")}
//                 />
//                 <span>Cash on Delivery</span>
//               </label>

//               <label className="flex items-center gap-3 cursor-pointer">
//                 <input
//                   type="radio"
//                   checked={paymentMethod === "RAZORPAY"}
//                   onChange={() => setPaymentMethod("RAZORPAY")}
//                 />
//                 <span>Online Payment (UPI / Card)</span>
//               </label>
//             </div>
//           </div>
//         </div>

//         {/* RIGHT */}
//         <div className="bg-white rounded-2xl shadow p-6 h-fit">
//           <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

//           {cart.items.map((item) => (
//             <div key={item.itemId} className="flex justify-between text-sm mb-2">
//               <span>
//                 {item.name} × {item.qty}
//               </span>
//               <span>₹{item.total}</span>
//             </div>
//           ))}

//           <hr className="my-4" />

//           <div className="flex justify-between text-lg font-semibold mb-6">
//             <span>Total</span>
//             <span className="text-green-700">₹{cart.grandTotal}</span>
//           </div>

//           {/* show selected address quick info */}
//           <div className="text-sm text-gray-600 mb-4">
//             <p className="font-semibold text-gray-800">Deliver To:</p>
//             {selectedAddress ? (
//               <p>
//                 {selectedAddress.name}, {selectedAddress.city} -{" "}
//                 {selectedAddress.pincode}
//               </p>
//             ) : (
//               <p className="text-red-600">No address selected</p>
//             )}
//           </div>

//           <button
//             disabled={placing}
//             onClick={placeOrder}
//             className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold disabled:opacity-60"
//           >
//             {placing
//               ? "Processing..."
//               : paymentMethod === "RAZORPAY"
//               ? "Proceed to Payment"
//               : "Place Order"}
//           </button>
//         </div>
//       </div>

//       {/* ADD ADDRESS MODAL */}
//       {addrOpen && (
//         <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
//           <div className="bg-white w-full max-w-xl rounded-2xl p-6 shadow-xl">
//             <h3 className="text-xl font-bold mb-4">Add Address</h3>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//               <input
//                 className="border p-2 rounded"
//                 placeholder="Label (Home/Office)"
//                 value={addrForm.label}
//                 onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
//               />
//               <input
//                 className="border p-2 rounded"
//                 placeholder="Receiver Name*"
//                 value={addrForm.name}
//                 onChange={(e) => setAddrForm({ ...addrForm, name: e.target.value })}
//               />

//               <input
//                 className="border p-2 rounded"
//                 placeholder="Phone*"
//                 value={addrForm.phone}
//                 onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
//               />
//               <input
//                 className="border p-2 rounded"
//                 placeholder="Pincode*"
//                 value={addrForm.pincode}
//                 onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
//               />

//               <input
//                 className="border p-2 rounded md:col-span-2"
//                 placeholder="Address Line 1*"
//                 value={addrForm.addressLine1}
//                 onChange={(e) => setAddrForm({ ...addrForm, addressLine1: e.target.value })}
//               />
//               <input
//                 className="border p-2 rounded md:col-span-2"
//                 placeholder="Address Line 2"
//                 value={addrForm.addressLine2}
//                 onChange={(e) => setAddrForm({ ...addrForm, addressLine2: e.target.value })}
//               />
//               <input
//                 className="border p-2 rounded md:col-span-2"
//                 placeholder="Landmark"
//                 value={addrForm.landmark}
//                 onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
//               />

//               <input
//                 className="border p-2 rounded"
//                 placeholder="City*"
//                 value={addrForm.city}
//                 onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
//               />
//               <input
//                 className="border p-2 rounded"
//                 placeholder="State*"
//                 value={addrForm.state}
//                 onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
//               />
//             </div>

//             <div className="flex items-center gap-2 mt-4">
//               <input
//                 type="checkbox"
//                 checked={addrForm.isDefault}
//                 onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
//               />
//               <span className="text-sm font-medium">Set as Default</span>
//             </div>

//             <div className="flex gap-3 justify-end mt-6">
//               <button onClick={() => setAddrOpen(false)} className="px-4 py-2 rounded-lg border">
//                 Cancel
//               </button>

//               <button
//                 onClick={saveNewAddress}
//                 disabled={addrSaving}
//                 className="px-5 py-2 rounded-lg bg-green-600 text-white disabled:opacity-60"
//               >
//                 {addrSaving ? "Saving..." : "Save Address"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


