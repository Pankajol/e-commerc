"use client";

import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { ShoppingBag, X, Trash2, creditCard } from "lucide-react"; // Icons

// Dummy data placeholder (100 products merge logic remains same)
const DUMMY_PRODUCTS = [
  { id: "v1", name: "Organic Tomatoes (500g)", price: 60, sellingPrice: 45, category: "Vegetables", image: "https://cdn-icons-png.flaticon.com/512/1202/1202125.png" },
  { id: "v2", name: "Fresh Broccoli (250g)", price: 120, sellingPrice: 89, category: "Vegetables", image: "https://cdn-icons-png.flaticon.com/512/2347/2347098.png" },
  { id: "f1", name: "Alphonso Mangoes (1kg)", price: 600, sellingPrice: 499, category: "Fruits", image: "https://cdn-icons-png.flaticon.com/512/2909/2909808.png" },
  { id: "d1", name: "Full Cream Milk (1L)", price: 66, sellingPrice: 64, category: "Dairy", image: "https://cdn-icons-png.flaticon.com/512/869/869476.png" },
  { id: "s1", name: "Potato Chips", price: 20, sellingPrice: 18, category: "Snacks", image: "https://cdn-icons-png.flaticon.com/512/2553/2553691.png" },
];

const CATEGORIES = ["All", "Vegetables", "Fruits", "Dairy", "Snacks", "Beverages"];

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [cartQty, setCartQty] = useState({});
  const [uiQty, setUiQty] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  
  // Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      try {
        const prodRes = await axios.get("/api/shop/products");
        setProducts([...(prodRes.data.products || []), ...DUMMY_PRODUCTS]);

        if (token) {
          const cartRes = await axios.get("/api/cart", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const map = {};
          cartRes.data.items.forEach(i => { map[i.itemId] = i.qty; });
          setCartQty(map);
        }
      } catch (err) {
        setProducts(DUMMY_PRODUCTS);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesTab = activeTab === "All" || p.category === activeTab;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchQuery, products]);

  const changeUiQty = (id, delta) => {
    setUiQty(prev => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta),
    }));
  };

  const addToCart = async (itemId) => {
    const token = localStorage.getItem("token");
    if (!token) return toast.error("Please login first!");

    const qty = uiQty[itemId] || 1;
    setUpdatingId(itemId);

    try {
      await axios.post("/api/cart/add", { itemId, qty }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCartQty(prev => ({ ...prev, [itemId]: (prev[itemId] || 0) + qty }));
      setUiQty(prev => ({ ...prev, [itemId]: 1 }));
      toast.success("Added to Basket! 🛒");
      setIsSidebarOpen(true); // Open sidebar automatically on add
    } catch {
      toast.error("Cart update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  // Sidebar Logic: Calculate Total
  const totalItems = Object.values(cartQty).reduce((a, b) => a + b, 0);
  
  // Get details of products actually in cart
  const cartItems = products.filter(p => cartQty[p.id] > 0);
  const totalPrice = cartItems.reduce((sum, p) => sum + ((p.sellingPrice || p.price) * cartQty[p.id]), 0);

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="relative min-h-screen bg-gray-50">
      
      {/* FLOATING CART ICON (Trigger) */}
      <button 
        onClick={() => setIsSidebarOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-green-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition active:scale-95 flex items-center gap-2"
      >
        <ShoppingBag size={24} />
        <span className="font-bold">{totalItems}</span>
      </button>

      <div className={`max-w-7xl mx-auto px-4 pb-20 transition-all duration-300 ${isSidebarOpen ? 'pr-0 md:pr-96' : ''}`}>
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-8">
          <div>
            <h1 className="text-3xl font-black text-gray-800 tracking-tight">FRESH MARKET</h1>
            <p className="text-gray-500 text-sm italic font-medium">Delivering happiness at your doorstep.</p>
          </div>
          
          <div className="bg-white border p-4 rounded-3xl flex items-center gap-3 shadow-sm">
              <div className="bg-green-100 text-green-600 p-2 rounded-xl">💰</div>
              <div>
                <p className="text-[10px] font-black uppercase text-gray-400">Wallet</p>
                <p className="text-lg font-black text-gray-800">₹250.00</p>
              </div>
          </div>
        </div>

        {/* SEARCH & FILTER */}
        <div className="flex flex-col md:flex-row gap-4 mb-10 sticky top-4 z-30 bg-white/90 backdrop-blur-md p-4 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Search vegetables, fruits..."
              className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-green-500 transition"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <span className="absolute left-4 top-3.5 text-xl opacity-30">🔍</span>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-6 py-2 rounded-xl text-xs font-black whitespace-nowrap transition ${
                  activeTab === cat ? "bg-green-600 text-white" : "bg-white text-gray-400 border"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* PRODUCT GRID */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map(p => {
            const selectedQty = uiQty[p.id] || 1;
            const inCart = cartQty[p.id] || 0;

            return (
              <div key={p.id} className="bg-white rounded-[2.5rem] border border-gray-100 p-5 hover:shadow-xl transition-all group flex flex-col">
                <div className="bg-gray-50 rounded-[2rem] p-4 mb-4 relative h-40 flex items-center justify-center">
                  <img src={p.image} className="h-28 object-contain group-hover:scale-110 transition duration-500" alt={p.name} />
                  {inCart > 0 && (
                    <div className="absolute top-3 left-3 bg-green-600 text-white text-[10px] px-3 py-1 rounded-full font-black shadow-lg">
                      {inCart} IN BASKET
                    </div>
                  )}
                </div>

                <h3 className="font-bold text-sm text-gray-800 line-clamp-2 h-10 mb-1 leading-tight uppercase tracking-tighter">{p.name}</h3>
                <p className="text-green-700 font-black text-xl mb-4 tracking-tighter">₹{p.sellingPrice ?? p.price}</p>

                <div className="flex items-center justify-between bg-gray-100 rounded-2xl p-1 mb-3">
                  <button onClick={() => changeUiQty(p.id, -1)} className="w-10 h-10 rounded-xl hover:bg-white transition font-black">−</button>
                  <span className="font-black text-sm">{selectedQty}</span>
                  <button onClick={() => changeUiQty(p.id, 1)} className="w-10 h-10 rounded-xl hover:bg-white transition font-black">+</button>
                </div>

                <button
                  disabled={updatingId === p.id}
                  onClick={() => addToCart(p.id)}
                  className="mt-auto w-full py-3 bg-gray-900 text-white rounded-2xl font-black text-[10px] tracking-widest hover:bg-green-600 transition shadow-lg"
                >
                  {updatingId === p.id ? "..." : `ADD TO BASKET`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================= SIDEBAR CART MODAL ================= */}
      {isSidebarOpen && (
        <>
          {/* Backdrop for Mobile */}
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[50] md:z-[45]" onClick={() => setIsSidebarOpen(false)} />
          
          <aside className="fixed right-0 top-0 h-full w-full md:w-96 bg-white z-[60] shadow-[-10px_0_30px_rgba(0,0,0,0.05)] flex flex-col animate-in slide-in-from-right duration-300">
            {/* Sidebar Header */}
            <div className="p-6 border-b flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-gray-800">My Basket</h2>
                <p className="text-xs text-gray-400 font-bold uppercase">{totalItems} Items</p>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 bg-gray-100 rounded-full hover:bg-red-50 hover:text-red-500 transition">
                <X size={20} />
              </button>
            </div>

            {/* Sidebar Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="text-6xl mb-4 opacity-20">🛒</div>
                  <p className="font-black text-gray-400">Your basket is hungry!</p>
                  <button onClick={() => setIsSidebarOpen(false)} className="mt-4 text-green-600 font-bold underline">Start Shopping</button>
                </div>
              ) : (
                cartItems.map(item => (
                  <div key={item.id} className="flex gap-4 group">
                    <div className="h-20 w-20 bg-gray-50 rounded-2xl p-2 flex-shrink-0">
                      <img src={item.image} className="h-full w-full object-contain" alt="" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-gray-800 line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-gray-400 font-medium mb-2">{cartQty[item.id]} x ₹{item.sellingPrice}</p>
                      <div className="flex items-center justify-between">
                         <p className="font-black text-green-700">₹{cartQty[item.id] * (item.sellingPrice || item.price)}</p>
                         <button className="text-gray-300 hover:text-red-500 transition"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Sidebar Footer */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t bg-gray-50">
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Subtotal</span>
                    <span>₹{totalPrice}</span>
                  </div>
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Delivery Fee</span>
                    <span className="text-green-600 font-bold text-xs uppercase tracking-widest">Free</span>
                  </div>
                  <div className="flex justify-between text-gray-800 font-black text-xl pt-2 border-t">
                    <span>Total</span>
                    <span>₹{totalPrice}</span>
                  </div>
                </div>
                
                <button className="w-full bg-green-600 text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-green-200 hover:bg-green-700 transition flex items-center justify-center gap-3">
                   Proceed to Pay <ShoppingBag size={20} />
                </button>
              </div>
            )}
          </aside>
        </>
      )}
    </div>
  );
}

// "use client";

// import { useEffect, useState } from "react";
// import axios from "axios";
// import { toast } from "react-toastify";

// export default function ShopPage() {
//   const [products, setProducts] = useState([]);
//   const [cartQty, setCartQty] = useState({});     // backend cart
//   const [uiQty, setUiQty] = useState({});         // UI qty selector
//   const [loading, setLoading] = useState(true);
//   const [updatingId, setUpdatingId] = useState(null);

//   /* ================= AUTH ================= */
//   const getToken = () => {
//     const t = localStorage.getItem("token");
//     if (!t) {
//       toast.info("Please login to continue shopping 🛒");
//       setTimeout(() => {
//         window.location.href =
//           "/signin?redirect=/customer-dashboard/shop";
//       }, 1200);
//       return null;
//     }
//     return t;
//   };

//   /* ================= LOAD PRODUCTS ================= */
//   useEffect(() => {
//     axios.get("/api/shop/products")
//       .then(res => setProducts(res.data.products || []));
//   }, []);

//   /* ================= LOAD CART ================= */
//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     if (!token) {
//       setLoading(false);
//       return;
//     }

//     axios.get("/api/cart", {
//       headers: { Authorization: `Bearer ${token}` },
//     })
//     .then(res => {
//       const map = {};
//       res.data.items.forEach(i => {
//         map[i.itemId] = i.qty;
//       });
//       setCartQty(map);
//     })
//     .finally(() => setLoading(false));
//   }, []);

//   /* ================= UI QTY CONTROLS ================= */
//   const increaseUiQty = (id) => {
//     setUiQty(prev => ({
//       ...prev,
//       [id]: (prev[id] || 1) + 1,
//     }));
//   };

//   const decreaseUiQty = (id) => {
//     setUiQty(prev => {
//       const current = prev[id] || 1;
//       if (current <= 1) return prev;
//       return { ...prev, [id]: current - 1 };
//     });
//   };

//   /* ================= ADD TO CART ================= */
//   const addToCart = async (itemId) => {
//     const token = getToken();
//     if (!token) return;

//     const qty = uiQty[itemId] || 1;

//     try {
//       setUpdatingId(itemId);

//       await axios.post(
//         "/api/cart/add",
//         { itemId, qty },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );

//       setCartQty(prev => ({
//         ...prev,
//         [itemId]: (prev[itemId] || 0) + qty,
//       }));

//       setUiQty(prev => ({ ...prev, [itemId]: 1 }));

//       toast.success("Added to cart ✅");
//     } catch {
//       toast.error("Failed to add to cart ❌");
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   if (loading) return <p>Loading...</p>;

//   /* ================= UI ================= */
//   return (
//     <div>
//       <h1 className="text-2xl font-bold mb-6 text-green-700">
//         🛍 Shop Fresh Products
//       </h1>

//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         {products.map(p => {
//           const price = p.sellingPrice ?? p.price;
//           const selectedQty = uiQty[p.id] || 1;
//           const alreadyInCart = cartQty[p.id] || 0;

//           return (
//             <div
//               key={p.id}
//               className="bg-white rounded-xl shadow p-4 flex flex-col"
//             >
//               <img src={p.image} className="h-32 mx-auto" />
//               <h3 className="font-semibold mt-2">{p.name}</h3>
//               <p className="font-bold text-green-700">₹{price}</p>

//               {/* QTY SELECTOR */}
//               <div className="mt-3 flex items-center justify-between border rounded-lg">
//                 <button
//                   onClick={() => decreaseUiQty(p.id)}
//                   className="px-3 py-2 text-lg"
//                 >
//                   −
//                 </button>

//                 <span className="font-semibold">{selectedQty}</span>

//                 <button
//                   onClick={() => increaseUiQty(p.id)}
//                   className="px-3 py-2 text-lg"
//                 >
//                   +
//                 </button>
//               </div>

//               {/* ADD BUTTON */}
//               <button
//                 disabled={updatingId === p.id}
//                 onClick={() => addToCart(p.id)}
//                 className="mt-3 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg"
//               >
//                 {updatingId === p.id ? "Adding..." : "ADD TO CART"}
//               </button>

//               {/* CART INFO */}
//               {alreadyInCart > 0 && (
//                 <p className="text-xs text-green-600 mt-2 text-center">
//                   In cart: {alreadyInCart}
//                 </p>
//               )}
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }
