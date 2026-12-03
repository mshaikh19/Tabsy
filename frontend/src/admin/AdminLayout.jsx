import { useState } from "react";
import AdminSidebar from "./components/AdminSidebar";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="bg-[#FAF8F5] text-zinc-900 font-sans antialiased min-h-screen p-3 md:p-5 lg:p-6 selection:bg-emerald-100 selection:text-emerald-900">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-[19.5rem] min-w-0">
        <div className="lg:hidden flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-10 h-10 rounded-2xl bg-white border border-[#EFECE6] flex items-center justify-center text-zinc-700 shadow-sm"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>
          <span className="font-extrabold text-[#18181B] text-lg">tabsy</span>
        </div>
        {children}
      </div>
    </div>
  );
}