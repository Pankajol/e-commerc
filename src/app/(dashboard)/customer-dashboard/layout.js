"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  LogOut,
  ShoppingCart,
  Store,
  Package,
  Settings,
} from "lucide-react";

export default function CustomerDashboardLayout({ children }) {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [openSettings, setOpenSettings] = useState(false);

  /* ================= AUTH + CART COUNT ================= */
 useEffect(() => {
  const token = localStorage.getItem("token");

  if (!token) {
    router.replace("/");
    return;
  }

  const storedUser = localStorage.getItem("user");
  if (storedUser) setUser(JSON.parse(storedUser));

  const fetchCartCount = () => {
    fetch("/api/cart/count", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(data => setCartCount(data.count || 0))
      .catch(() => setCartCount(0));
  };

  // 🔹 Initial load
  fetchCartCount();

  // 🔹 Listen to cart updates
  window.addEventListener("cartUpdated", fetchCartCount);

  setChecked(true);

  return () => {
    window.removeEventListener("cartUpdated", fetchCartCount);
  };
}, [router]);


  /* ================= LOGOUT ================= */
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("deviceId");
    router.push("/");
  };

  if (!checked) return null;

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-slate-900 text-white p-6 hidden md:flex flex-col">
        <h2 className="text-2xl font-bold mb-10">
          Customer Panel
        </h2>

        <nav className="space-y-2 flex-1">

          <p className="text-xs text-gray-400 mt-2 mb-1">
            E-Commerce
          </p>

          <SidebarBtn
            label="Shop"
            icon={<Store size={18} />}
            onClick={() => router.push("/customer-dashboard/shop")}
          />

          <SidebarBtn
            label="My Cart"
            icon={<ShoppingCart size={18} />}
            onClick={() => router.push("/customer-dashboard/cart")}
          />

          <SidebarBtn
            label="My Orders"
            icon={<Package size={18} />}
            onClick={() => router.push("/customer-dashboard/orders")}
          />

          <p className="text-xs text-gray-400 mt-6 mb-1">
            Account
          </p>

          <SidebarBtn
            label="My Profile"
            icon={<User size={18} />}
            onClick={() =>
              router.push("/customer-dashboard/profile")
            }
          />
        </nav>

        <button
          onClick={logout}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg mt-6"
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>

      {/* ================= MAIN ================= */}
      <div className="flex-1 flex flex-col">

        {/* -------- TOP BAR -------- */}
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center relative">
          <h1 className="text-lg font-semibold text-gray-800">
            Welcome, {user?.name || "Customer"}
          </h1>

          <div className="flex items-center gap-4 relative">

            {/* 🛒 CART ICON */}
            <button
              onClick={() => router.push("/customer-dashboard/cart")}
              className="relative"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>

            {/* ⚙️ SETTINGS */}
            <div className="relative">
              <button
                onClick={() => setOpenSettings(!openSettings)}
                className="hover:bg-gray-100 p-2 rounded-full"
              >
                <Settings size={20} />
              </button>

              {openSettings && (
                <div className="absolute right-0 mt-2 w-44 bg-white shadow-lg rounded-lg border z-50">
                  <DropdownItem
                    label="My Profile"
                    onClick={() =>
                      router.push("/customer-dashboard/profile")
                    }
                  />
                  <DropdownItem
                    label="My Orders"
                    onClick={() =>
                      router.push("/customer-dashboard/orders")
                    }
                  />
                  <DropdownItem
                    label="Shop"
                    onClick={() => router.push("/shop")}
                  />
                  <hr />
                  <DropdownItem
                    label="Logout"
                    danger
                    onClick={logout}
                  />
                </div>
              )}
            </div>

            {/* 👤 AVATAR */}
            <div className="bg-green-600 text-white w-10 h-10 flex items-center justify-center rounded-full font-bold">
              {user?.name?.charAt(0) || "C"}
            </div>

          </div>
        </header>

        {/* -------- CONTENT -------- */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

/* ================= SIDEBAR BUTTON ================= */
function SidebarBtn({ label, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700 transition"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/* ================= DROPDOWN ITEM ================= */
function DropdownItem({ label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
        danger ? "text-red-600" : "text-gray-700"
      }`}
    >
      {label}
    </button>
  );
}







// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   LayoutDashboard,
//   PlusCircle,
//   Ticket,
//   User,
//   LogOut,
// } from "lucide-react";

// export default function HelpdeskLayout({ children }) {
//   const router = useRouter();
//   const [user, setUser] = useState(null);

//   useEffect(() => {
//     const u = localStorage.getItem("user");
//     if (u) setUser(JSON.parse(u));
//   }, []);

//   const logout = () => {
//     localStorage.clear();
//     router.push("/signin");
//   };
// <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
//   return (
//     <div className="flex min-h-screen bg-gray-100">

//       {/* ================= SIDEBAR ================= */}
//       <aside className="w-64 bg-slate-900 text-white p-6 hidden md:flex flex-col">
//         <h2 className="text-2xl font-bold mb-10">Helpdesk</h2>

//         <nav className="space-y-3 flex-1">

//           <button
//             onClick={() => router.push("/customer-dashboard/helpdesk")}
//             className="w-full flex items-center gap-3 p-3 rounded-lg bg-blue-600"
//           >
//             <LayoutDashboard size={18} /> Dashboard
//           </button>

//           <button
//             onClick={() => router.push("/customer-dashboard/helpdesk/new")}
//             className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
//           >
//             <PlusCircle size={18} /> Create Ticket
//           </button>

//           <button
//             onClick={() => router.push("/customer-dashboard/helpdesk/tickets")}
//             className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
//           >
//             <Ticket size={18} /> My Tickets
//           </button>

//           <button
//             onClick={() => router.push("/customer-dashboard/profile")}
//             className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
//           >
//             <User size={18} /> My Profile
//           </button>

//         </nav>

//         <button
//           onClick={logout}
//           className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-lg mt-6"
//         >
//           <LogOut size={16} /> Logout
//         </button>
//       </aside>


//       {/* ================= MAIN SECTION ================= */}
//       <div className="flex-1 flex flex-col">

//         {/* --------- Top Navbar --------- */}
//         <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
//           <h1 className="text-xl font-bold">
//             Customer Helpdesk Dashboard
//           </h1>

//           <div className="flex items-center gap-3">
//             <div className="bg-blue-600 text-white w-10 h-10 flex items-center justify-center rounded-full font-bold">
//               {user?.name?.charAt(0) || "U"}
//             </div>

//             <p className="text-gray-700 font-medium">
//               {user?.name || "Guest"}
//             </p>
//           </div>
//         </header>


//         {/* --------- Page Content --------- */}
//         <main className="flex-1 p-6">
//           {children}
//         </main>

//       </div>
//     </div>
//   );
// }
