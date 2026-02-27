"use client";

import Link from "next/link";
import { ShoppingCart, User, Search, LogOut, LayoutDashboard, MapPin } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import AuthModal from "@/components/auth/AuthModal";

export default function PublicNavbar() {
  const [authOpen, setAuthOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [cartCount, setCartCount] = useState(0); // Real-time cart counter
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
    
    // Yahan hum local storage ya context se cart count fetch kar sakte hain
    const savedCart = JSON.parse(localStorage.getItem("cart_count") || "0");
    setCartCount(savedCart);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    toast.success("Logged out successfully! 👋");
    router.push("/");
    // Page refresh taaki saare components login state update kar len
    window.location.reload();
  };

  const handleCartClick = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.info("Please login to see your cart 🛒");
      localStorage.setItem("redirectAfterLogin", "/customer-dashboard/shop");
      setAuthOpen(true);
    } else {
      router.push("/customer-dashboard/shop");
    }
  };

  if (!mounted) return null;

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
        {/* Top Mini Strip */}
        <div className="bg-green-700 text-white text-[10px] py-1 px-4 flex justify-between items-center font-bold tracking-widest uppercase">
          <div className="flex items-center gap-2">
            <MapPin size={10} /> Delivering to Thane, MH
          </div>
          <div>100% Freshness Guaranteed</div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">

          {/* LOGO */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img src="/aits_logo.png" className="h-8 md:h-10" alt="Logo" />
            <span className="font-black text-green-700 text-xl tracking-tighter hidden sm:block">
              AITS Mart
            </span>
          </Link>

          {/* SEARCH BAR */}
          <div className="flex-1 hidden md:flex items-center border-2 border-gray-100 rounded-2xl px-4 py-2 bg-gray-50 focus-within:border-green-500 focus-within:bg-white transition-all">
            <Search size={18} className="text-gray-400" />
            <input
              placeholder="Search 100+ fresh products..."
              className="ml-2 w-full bg-transparent outline-none text-sm font-medium"
            />
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-3 md:gap-6">

            {/* USER FLOW */}
            {!isLoggedIn ? (
              <button
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-1 text-sm font-black text-gray-700 hover:text-green-700 transition uppercase tracking-tighter"
              >
                <User size={20} /> 
                <span className="hidden lg:inline">Login / Signup</span>
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <Link 
                  href="/customer-dashboard/shop" 
                  className="flex items-center gap-1 text-xs font-black text-green-700 bg-green-50 px-3 py-2 rounded-xl hover:bg-green-100 transition"
                >
                  <LayoutDashboard size={18} /> 
                  <span className="hidden md:inline">DASHBOARD</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-500 transition"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            )}

            {/* CART FLOW */}
            <button
              onClick={handleCartClick}
              className="relative p-2 bg-gray-100 rounded-full text-gray-700 hover:bg-green-600 hover:text-white transition-all duration-300"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>

          </div>
        </div>
      </header>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}



// "use client";

// import Link from "next/link";
// import { ShoppingCart, User, Search } from "lucide-react";
// import { useState } from "react";
// import AuthModal from "@/components/auth/AuthModal";

// export default function PublicNavbar() {
//   const [authOpen, setAuthOpen] = useState(false);

//   const isLoggedIn =
//     typeof window !== "undefined" && localStorage.getItem("token");

//   return (
//     <>
//       <header className="sticky top-0 z-50 bg-white border-b">
//         <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">

//           {/* LOGO */}
//           <Link href="/" className="flex items-center gap-2">
//             <img src="/aits_logo.png" className="h-8" />
//             <span className="font-bold text-green-700 text-lg">
//               AITS Mart
//             </span>
//           </Link>

//           {/* SEARCH */}
//           <div className="flex-1 hidden md:flex items-center border rounded-full px-4 py-2 bg-gray-50">
//             <Search size={18} className="text-gray-400" />
//             <input
//               placeholder="Search for products…"
//               className="ml-2 w-full bg-transparent outline-none text-sm"
//             />
//           </div>

//           {/* ACTIONS */}
//           <div className="flex items-center gap-4">
//             {/* USER */}
//             <button
//               onClick={() => setAuthOpen(true)}
//               className="flex items-center gap-1 text-sm font-medium"
//             >
//               <User size={18} /> Login / Signup
//             </button>

//             {/* CART */}
//             <button
//               onClick={() => {
//                 if (!isLoggedIn) {
//                   localStorage.setItem(
//                     "redirectAfterLogin",
//                     "/shop"
//                   );
//                   setAuthOpen(true);
//                 } else {
//                   window.location.href = "/shop";
//                 }
//               }}
//             >
//               <ShoppingCart size={22} />
//             </button>
//           </div>
//         </div>
//       </header>

//       {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
//     </>
//   );
// }
