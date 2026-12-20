
"use client";

import { useState } from "react";

const menuItems = [
  { label: "Dashboard", id: "dashboard", icon: "🏠" },
  { label: "Payments", id: "payments", icon: "💳" },
  { label: "Analytics", id: "analytics", icon: "📊" },
  {
    label: "Recent Transactions",
    id: "recent-transactions",
    icon: "🕒",
  },
  { label: "Settings", id: "settings", icon: "⚙️" },
];

export default function DashboardSidebar() {
  const [activeItem, setActiveItem] = useState("dashboard");

  function navigateTo(id: string) {
    setActiveItem(id);

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <aside className="mb-8 rounded-2xl bg-gradient-to-r from-gray-950 to-gray-800 p-5 text-white shadow-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-2xl">
          💳
        </div>

        <div>
          <h2 className="text-xl font-bold">
            PayFlow
          </h2>
          <p className="text-xs text-gray-400">
            Payment Management
          </p>
        </div>
      </div>

      <nav className="flex flex-wrap gap-2 md:flex-nowrap">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigateTo(item.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
              activeItem === item.id
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-gray-300 hover:bg-gray-700 hover:text-white"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="whitespace-nowrap">
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
