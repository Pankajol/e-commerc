"use client";

import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import PublicNavbar from "@/components/PublicNavbar";

const CATEGORIES = ["All", "Vegetables", "Fruits", "Dairy", "Snacks", "Beverages", "Household"];

const DUMMY_PRODUCTS = [
  // ================= VEGETABLES (20 Items) =================
  { id: "v1", name: "Organic Tomatoes (500g)", price: 60, sellingPrice: 45, category: "Vegetables", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/1202/1202125.png", description: "Farm fresh organic tomatoes." },
  { id: "v2", name: "Fresh Broccoli (250g)", price: 120, sellingPrice: 89, category: "Vegetables", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/2347/2347098.png" },
  { id: "v3", name: "Potato (1kg)", price: 40, sellingPrice: 32, category: "Vegetables", rating: 4.2, image: "https://cdn-icons-png.flaticon.com/512/1135/1135534.png" },
  { id: "v4", name: "Red Onion (1kg)", price: 50, sellingPrice: 42, category: "Vegetables", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/723/723631.png" },
  { id: "v5", name: "Carrots (Local)", price: 45, sellingPrice: 35, category: "Vegetables", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2224/2224115.png" },
  { id: "v6", name: "Cauliflower (1pc)", price: 60, sellingPrice: 48, category: "Vegetables", rating: 4.1, image: "https://cdn-icons-png.flaticon.com/512/685/685352.png" },
  { id: "v7", name: "Fresh Spinach (Bunch)", price: 30, sellingPrice: 22, category: "Vegetables", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2346/2346931.png" },
  { id: "v8", name: "Green Chilli (100g)", price: 20, sellingPrice: 15, category: "Vegetables", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/685/685361.png" },
  { id: "v9", name: "Ginger (100g)", price: 40, sellingPrice: 30, category: "Vegetables", rating: 4.2, image: "https://cdn-icons-png.flaticon.com/512/2347/2347020.png" },
  { id: "v10", name: "Garlic (100g)", price: 50, sellingPrice: 40, category: "Vegetables", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/2347/2347011.png" },
  { id: "v11", name: "Lady Finger (500g)", price: 40, sellingPrice: 32, category: "Vegetables", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2347/2347018.png" },
  { id: "v12", name: "Cucumber (500g)", price: 35, sellingPrice: 28, category: "Vegetables", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/685/685355.png" },
  { id: "v13", name: "Capsicum (250g)", price: 40, sellingPrice: 30, category: "Vegetables", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2347/2347027.png" },
  { id: "v14", name: "Lemon (4pcs)", price: 20, sellingPrice: 15, category: "Vegetables", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/685/685348.png" },
  { id: "v15", name: "Sweet Corn (1pc)", price: 30, sellingPrice: 25, category: "Vegetables", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/1041/1041315.png" },
  { id: "v16", name: "Pumpkin (1kg)", price: 50, sellingPrice: 35, category: "Vegetables", rating: 4.1, image: "https://cdn-icons-png.flaticon.com/512/2347/2347031.png" },
  { id: "v17", name: "Cabbage (1pc)", price: 40, sellingPrice: 30, category: "Vegetables", rating: 4.2, image: "https://cdn-icons-png.flaticon.com/512/2347/2347007.png" },
  { id: "v18", name: "Mushroom (200g)", price: 120, sellingPrice: 99, category: "Vegetables", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/1041/1041334.png" },
  { id: "v19", name: "Beetroot (500g)", price: 40, sellingPrice: 30, category: "Vegetables", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2347/2347036.png" },
  { id: "v20", name: "Green Peas (500g)", price: 60, sellingPrice: 45, category: "Vegetables", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2347/2347043.png" },

  // ================= FRUITS (20 Items) =================
  { id: "f1", name: "Alphonso Mangoes", price: 600, sellingPrice: 499, category: "Fruits", rating: 5.0, image: "https://cdn-icons-png.flaticon.com/512/2909/2909808.png" },
  { id: "f2", name: "Washington Apples", price: 220, sellingPrice: 180, category: "Fruits", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/415/415733.png" },
  { id: "f3", name: "Organic Banana (Dozen)", price: 80, sellingPrice: 60, category: "Fruits", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2909/2909761.png" },
  { id: "f4", name: "Fresh Pomegranate", price: 200, sellingPrice: 160, category: "Fruits", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/2909/2909841.png" },
  { id: "f5", name: "Green Grapes (500g)", price: 100, sellingPrice: 80, category: "Fruits", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2909/2909786.png" },
  { id: "f6", name: "Papaya (1kg)", price: 80, sellingPrice: 55, category: "Fruits", rating: 4.2, image: "https://cdn-icons-png.flaticon.com/512/2909/2909819.png" },
  { id: "f7", name: "Watermelon (Large)", price: 150, sellingPrice: 120, category: "Fruits", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2909/2909852.png" },
  { id: "f8", name: "Fresh Kiwi (3pcs)", price: 120, sellingPrice: 99, category: "Fruits", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2909/2909798.png" },
  { id: "f9", name: "Pineapple (1pc)", price: 100, sellingPrice: 75, category: "Fruits", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/2909/2909829.png" },
  { id: "f10", name: "Guava (500g)", price: 60, sellingPrice: 45, category: "Fruits", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2909/2909793.png" },
  { id: "f11", name: "Muskmelon (1pc)", price: 90, sellingPrice: 70, category: "Fruits", rating: 4.1, image: "https://cdn-icons-png.flaticon.com/512/2909/2909814.png" },
  { id: "f12", name: "Plum (250g)", price: 150, sellingPrice: 120, category: "Fruits", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2909/2909836.png" },
  { id: "f13", name: "Pear (500g)", price: 140, sellingPrice: 110, category: "Fruits", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/2909/2909824.png" },
  { id: "f14", name: "Dragon Fruit", price: 180, sellingPrice: 140, category: "Fruits", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/2909/2909772.png" },
  { id: "f15", name: "Orange (1kg)", price: 120, sellingPrice: 90, category: "Fruits", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2909/2909816.png" },
  { id: "f16", name: "Avocado (1pc)", price: 250, sellingPrice: 199, category: "Fruits", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2909/2909756.png" },
  { id: "f17", name: "Black Grapes", price: 140, sellingPrice: 110, category: "Fruits", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2909/2909789.png" },
  { id: "f18", name: "Coconut (1pc)", price: 50, sellingPrice: 35, category: "Fruits", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2909/2909769.png" },
  { id: "f19", name: "Strawberry Pack", price: 100, sellingPrice: 85, category: "Fruits", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2909/2909846.png" },
  { id: "f20", name: "Blueberries (125g)", price: 450, sellingPrice: 350, category: "Fruits", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2909/2909765.png" },

  // ================= DAIRY (20 Items) =================
  { id: "d1", name: "Fresh Milk (1L)", price: 66, sellingPrice: 64, category: "Dairy", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/869/869476.png" },
  { id: "d2", name: "Amul Butter (500g)", price: 280, sellingPrice: 275, category: "Dairy", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2674/2674505.png" },
  { id: "d3", name: "Paneer (200g)", price: 110, sellingPrice: 95, category: "Dairy", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/2674/2674530.png" },
  { id: "d4", name: "Curd (500g)", price: 50, sellingPrice: 45, category: "Dairy", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2674/2674486.png" },
  { id: "d5", name: "Ghee (1L)", price: 650, sellingPrice: 599, category: "Dairy", rating: 5.0, image: "https://cdn-icons-png.flaticon.com/512/2674/2674493.png" },
  { id: "d6", name: "Cheese Slices", price: 160, sellingPrice: 145, category: "Dairy", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2674/2674479.png" },
  { id: "d7", name: "Condensed Milk", price: 180, sellingPrice: 165, category: "Dairy", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2674/2674514.png" },
  { id: "d8", name: "Yogurt (Strawberry)", price: 80, sellingPrice: 60, category: "Dairy", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2674/2674542.png" },
  { id: "d9", name: "Ice Cream (Vanilla)", price: 250, sellingPrice: 199, category: "Dairy", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/2674/2674499.png" },
  { id: "d10", name: "Fresh Cream", price: 120, sellingPrice: 99, category: "Dairy", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/2674/2674510.png" },
  { id: "d11", name: "Lassi (Bottle)", price: 40, sellingPrice: 35, category: "Dairy", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2674/2674518.png" },
  { id: "d12", name: "Buttermilk (Pack)", price: 20, sellingPrice: 15, category: "Dairy", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2674/2674538.png" },
  { id: "d13", name: "Mozzarella Cheese", price: 220, sellingPrice: 199, category: "Dairy", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2674/2674483.png" },
  { id: "d14", name: "Tofu (200g)", price: 100, sellingPrice: 85, category: "Dairy", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2674/2674534.png" },
  { id: "d15", name: "Milk Powder", price: 450, sellingPrice: 399, category: "Dairy", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2674/2674522.png" },
  { id: "d16", name: "Whipped Cream", price: 300, sellingPrice: 250, category: "Dairy", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2674/2674526.png" },
  { id: "d17", name: "Shrikhand", price: 120, sellingPrice: 99, category: "Dairy", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/2674/2674511.png" },
  { id: "d18", name: "Mawa (250g)", price: 150, sellingPrice: 130, category: "Dairy", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/2674/2674501.png" },
  { id: "d19", name: "Flavoured Milk", price: 50, sellingPrice: 45, category: "Dairy", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2674/2674528.png" },
  { id: "d20", name: "Artisanal Butter", price: 400, sellingPrice: 350, category: "Dairy", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2674/2674507.png" },

  // ================= SNACKS (20 Items) =================
  { id: "s1", name: "Potato Chips", price: 20, sellingPrice: 18, category: "Snacks", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2553/2553691.png" },
  { id: "s2", name: "Nachos (Large)", price: 110, sellingPrice: 90, category: "Snacks", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2553/2553695.png" },
  { id: "s3", name: "Chocolate Cookies", price: 50, sellingPrice: 40, category: "Snacks", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2553/2553685.png" },
  { id: "s4", name: "Mixed Nuts (200g)", price: 450, sellingPrice: 399, category: "Snacks", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2553/2553701.png" },
  { id: "s5", name: "Popcorn (Butter)", price: 60, sellingPrice: 45, category: "Snacks", rating: 4.2, image: "https://cdn-icons-png.flaticon.com/512/2553/2553708.png" },
  { id: "s6", name: "Peanut Butter", price: 250, sellingPrice: 199, category: "Snacks", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/2553/2553715.png" },
  { id: "s7", name: "Granola Bar", price: 40, sellingPrice: 30, category: "Snacks", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/2553/2553721.png" },
  { id: "s8", name: "Roasted Makhana", price: 150, sellingPrice: 120, category: "Snacks", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/2553/2553728.png" },
  { id: "s9", name: "Bhujia (400g)", price: 120, sellingPrice: 99, category: "Snacks", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2553/2553735.png" },
  { id: "s10", name: "Dark Chocolate", price: 200, sellingPrice: 175, category: "Snacks", rating: 5.0, image: "https://cdn-icons-png.flaticon.com/512/2553/2553742.png" },
  { id: "s11", name: "Rice Crackers", price: 80, sellingPrice: 65, category: "Snacks", rating: 4.1, image: "https://cdn-icons-png.flaticon.com/512/2553/2553748.png" },
  { id: "s12", name: "Fruit Strips", price: 40, sellingPrice: 30, category: "Snacks", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2553/2553755.png" },
  { id: "s13", name: "Salted Pistachios", price: 500, sellingPrice: 450, category: "Snacks", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2553/2553761.png" },
  { id: "s14", name: "Cheese Balls", price: 40, sellingPrice: 30, category: "Snacks", rating: 4.2, image: "https://cdn-icons-png.flaticon.com/512/2553/2553768.png" },
  { id: "s15", name: "Wafer Biscuits", price: 60, sellingPrice: 45, category: "Snacks", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/2553/2553775.png" },
  { id: "s16", name: "Veggie Sticks", price: 90, sellingPrice: 75, category: "Snacks", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/2553/2553782.png" },
  { id: "s17", name: "Puffed Rice", price: 40, sellingPrice: 30, category: "Snacks", rating: 4.1, image: "https://cdn-icons-png.flaticon.com/512/2553/2553789.png" },
  { id: "s18", name: "Dry Apricots", price: 350, sellingPrice: 299, category: "Snacks", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/2553/2553796.png" },
  { id: "s19", name: "Honey Almonds", price: 550, sellingPrice: 499, category: "Snacks", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/2553/2553803.png" },
  { id: "s20", name: "Corn Flakes", price: 180, sellingPrice: 150, category: "Snacks", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/2553/2553810.png" },

  // ================= BEVERAGES (20 Items) =================
  { id: "b1", name: "Instant Coffee", price: 320, sellingPrice: 299, category: "Beverages", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/924/924514.png" },
  { id: "b2", name: "Green Tea (25 Bags)", price: 200, sellingPrice: 165, category: "Beverages", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/924/924521.png" },
  { id: "b3", name: "Apple Juice (1L)", price: 110, sellingPrice: 95, category: "Beverages", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/924/924528.png" },
  { id: "b4", name: "Energy Drink", price: 120, sellingPrice: 110, category: "Beverages", rating: 4.3, image: "https://cdn-icons-png.flaticon.com/512/924/924535.png" },
  { id: "b5", name: "Sparkling Water", price: 80, sellingPrice: 65, category: "Beverages", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/924/924542.png" },
  { id: "b6", name: "Tomato Juice", price: 90, sellingPrice: 75, category: "Beverages", rating: 4.2, image: "https://cdn-icons-png.flaticon.com/512/924/924549.png" },
  { id: "b7", name: "Lemonade (500ml)", price: 50, sellingPrice: 40, category: "Beverages", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/924/924556.png" },
  { id: "b8", name: "Almond Milk", price: 350, sellingPrice: 299, category: "Beverages", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/924/924563.png" },
  { id: "b9", name: "Cocoa Powder", price: 250, sellingPrice: 199, category: "Beverages", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/924/924570.png" },
  { id: "b10", name: "Iced Tea Mix", price: 150, sellingPrice: 120, category: "Beverages", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/924/924577.png" },
  { id: "b11", name: "Organic Honey", price: 400, sellingPrice: 350, category: "Beverages", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/924/924584.png" },
  { id: "b12", name: "Cold Brew", price: 180, sellingPrice: 150, category: "Beverages", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/924/924591.png" },
  { id: "b13", name: "Coconut Water", price: 60, sellingPrice: 50, category: "Beverages", rating: 4.8, image: "https://cdn-icons-png.flaticon.com/512/924/924598.png" },
  { id: "b14", name: "Masala Chai (250g)", price: 150, sellingPrice: 120, category: "Beverages", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/924/924605.png" },
  { id: "b15", name: "Aloe Vera Juice", price: 200, sellingPrice: 175, category: "Beverages", rating: 4.4, image: "https://cdn-icons-png.flaticon.com/512/924/924612.png" },
  { id: "b16", name: "Soda (Cane)", price: 40, sellingPrice: 35, category: "Beverages", rating: 4.1, image: "https://cdn-icons-png.flaticon.com/512/924/924619.png" },
  { id: "b17", name: "Chamomile Tea", price: 250, sellingPrice: 199, category: "Beverages", rating: 4.9, image: "https://cdn-icons-png.flaticon.com/512/924/924626.png" },
  { id: "b18", name: "Grape Juice", price: 130, sellingPrice: 110, category: "Beverages", rating: 4.5, image: "https://cdn-icons-png.flaticon.com/512/924/924633.png" },
  { id: "b19", name: "Protein Shake", price: 250, sellingPrice: 220, category: "Beverages", rating: 4.6, image: "https://cdn-icons-png.flaticon.com/512/924/924640.png" },
  { id: "b20", name: "Mineral Water (5L)", price: 90, sellingPrice: 75, category: "Beverages", rating: 4.7, image: "https://cdn-icons-png.flaticon.com/512/924/924647.png" }
];

export default function LandingPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("none");
  const router = useRouter();

  useEffect(() => {
    axios.get("/api/shop/products")
      .then(res => setProducts([...(res.data.products || []), ...DUMMY_PRODUCTS]))
      .catch(() => setProducts(DUMMY_PRODUCTS))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    let result = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === "All" || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
    if (sortBy === "lowToHigh") result.sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sortBy === "highToLow") result.sort((a, b) => b.sellingPrice - a.sellingPrice);
    return result;
  }, [searchQuery, activeCategory, sortBy, products]);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to shop! 😊");
      router.push("/");
      return;
    }
    router.push("/customer-dashboard/shop");
  };

  const isExploring = searchQuery.length > 0 || activeCategory !== "All" || sortBy !== "none";

  return (
    <main className="bg-gray-50 min-h-screen">
      <PublicNavbar />

      {/* STICKY SEARCH BAR */}
      <div className="bg-white border-b sticky top-0 z-40 shadow-sm py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row gap-4 items-center">
          <input 
            type="text" placeholder="Search for groceries..." 
            className="flex-1 px-5 py-3 bg-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-green-500 w-full"
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="flex gap-2 overflow-x-auto no-scrollbar w-full md:w-auto">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${activeCategory === cat ? "bg-green-600 text-white" : "bg-gray-200 text-gray-600"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!isExploring && (
        <section className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center bg-green-600 rounded-[3rem] text-white mt-6 overflow-hidden relative">
          <div className="z-10 p-6 md:p-12">
            <h1 className="text-5xl font-black mb-4 leading-tight">Fastest Grocery <br/> Delivery in Town!</h1>
            <p className="text-green-100 mb-8">Get fresh items at your doorstep in 30 minutes.</p>
            <button onClick={checkAuth} className="bg-white text-green-700 px-10 py-4 rounded-2xl font-black shadow-xl hover:bg-yellow-400 transition">Shop Now</button>
          </div>
          <div className="absolute -right-10 top-0 opacity-20 text-[200px]">🛒</div>
        </section>
      )}

      {/* PRODUCTS SECTION */}
      <div className="py-12">
         <ProductSection title={isExploring ? "Matching Products" : "Trending Deals"} items={filteredItems.slice(0, 15)} loading={loading} onAdd={checkAuth} onView={setSelectedProduct} />
      </div>

      {/* APP DOWNLOAD BANNER */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gray-900 rounded-[3rem] p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8">
           <div>
              <h2 className="text-4xl font-black mb-4">Shop on the Go!</h2>
              <p className="text-gray-400 mb-8">Download AITS Mart App for exclusive offers and faster checkout.</p>
              <div className="flex gap-4">
                 <button className="bg-white text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2"><span>📱</span> Play Store</button>
                 <button className="bg-white text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2"><span>🍎</span> App Store</button>
              </div>
           </div>
           <div className="text-8xl">📲</div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-black text-center mb-12 italic">"What Our Customers Say"</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {[ {name: "Rahul S.", text: "Best quality vegetables ever!"}, {name: "Priya M.", text: "Super fast delivery, highly recommended."}, {name: "Amit K.", text: "Prices are even lower than local markets."} ].map((t, i) => (
             <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 italic">
                <p className="mb-4 text-gray-600">"{t.text}"</p>
                <p className="font-black text-green-600">- {t.name}</p>
             </div>
           ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white border-t pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div>
            <h3 className="text-2xl font-black text-green-600 mb-6">AITS MART</h3>
            <p className="text-gray-500 text-sm">Your one-stop destination for fresh groceries and daily essentials.</p>
          </div>
          <div>
            <h4 className="font-bold mb-6">Quick Links</h4>
            <ul className="text-gray-500 space-y-3 text-sm">
              <li>About Us</li>
              <li>Contact Support</li>
              <li>Privacy Policy</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6">Categories</h4>
            <ul className="text-gray-500 space-y-3 text-sm">
              <li>Fresh Vegetables</li>
              <li>Dairy Products</li>
              <li>Snacks & Drinks</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6">Newsletter</h4>
            <input type="email" placeholder="Enter email" className="w-full p-3 bg-gray-100 rounded-xl mb-4 outline-none border focus:border-green-500" />
            <button className="w-full bg-green-600 text-white py-3 rounded-xl font-bold">Subscribe</button>
          </div>
        </div>
        <div className="text-center text-gray-400 text-xs border-t pt-8">
          © 2025 AITS Mart. Built with ❤️ for Bharat.
        </div>
      </footer>

      {/* MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-[2.5rem] max-w-2xl w-full p-8 relative animate-in zoom-in duration-300">
              <button onClick={() => setSelectedProduct(null)} className="absolute top-6 right-6 text-2xl font-bold">✕</button>
              <div className="flex flex-col md:flex-row gap-8 items-center">
                 <img src={selectedProduct.image} className="h-48 object-contain" alt={selectedProduct.name} />
                 <div>
                    <h2 className="text-3xl font-black mb-2">{selectedProduct.name}</h2>
                    <div className="flex text-yellow-400 mb-4">{"★".repeat(Math.round(selectedProduct.rating || 4))}</div>
                    <p className="text-gray-500 mb-6">{selectedProduct.description || "High quality fresh product."}</p>
                    <div className="text-3xl font-black text-green-600 mb-6">₹{selectedProduct.sellingPrice}</div>
                    <button onClick={checkAuth} className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold w-full">Add to Basket</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </main>
  );
}

function ProductSection({ title, items, loading, onAdd, onView }) {
  return (
    <section className="max-w-7xl mx-auto px-4">
      <h2 className="text-3xl font-black mb-8">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
        {loading ? [...Array(5)].map((_, i) => <div key={i} className="h-72 bg-gray-200 animate-pulse rounded-3xl" />) 
          : items.map(p => (
            <div key={p.id || p._id} className="bg-white p-4 rounded-3xl border border-gray-100 hover:shadow-2xl transition group flex flex-col">
              <div onClick={() => onView(p)} className="cursor-pointer">
                <img src={p.image} className="h-32 mx-auto object-contain mb-4 group-hover:scale-110 transition" alt={p.name} />
                <div className="flex items-center gap-1 text-xs text-yellow-500 font-bold mb-1">
                  <span>★</span> {p.rating || "4.5"}
                </div>
                <h3 className="font-bold text-sm h-10 line-clamp-2">{p.name}</h3>
                <p className="text-green-700 font-black text-lg mt-2">₹{p.sellingPrice}</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); onAdd(); }} className="mt-4 w-full bg-gray-900 text-white py-2 rounded-xl font-bold text-xs hover:bg-green-600">
                Add +
              </button>
            </div>
          ))
        }
      </div>
    </section>
  );
}