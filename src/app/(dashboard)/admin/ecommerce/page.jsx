export default function EcommerceDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[
        { title: "Products", value: "Manage Items" },
        { title: "Orders", value: "View Orders" },
        { title: "Coupons", value: "Discount Codes" },
        { title: "Revenue", value: "Coming Soon" },
      ].map((c, i) => (
        <div key={i} className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-bold text-lg">{c.title}</h3>
          <p className="text-gray-500">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
