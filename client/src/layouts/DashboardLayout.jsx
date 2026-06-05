import { useMemo, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { BarChart3, Car, ClipboardList, LayoutDashboard, LogOut, Menu, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const navItems = useMemo(() => {
    if (user?.role === "admin") {
      return [
        { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
        { to: "/admin/models", label: "Car Models", icon: Car },
        { to: "/admin/slabs", label: "Incentive Slabs", icon: BarChart3 },
        { to: "/admin/officers", label: "Sales Officers", icon: Users },
        { to: "/admin/reports", label: "Reports", icon: ClipboardList },
      ];
    }

    return [
      { to: "/sales", label: "Dashboard", icon: LayoutDashboard },
      { to: "/sales/entry", label: "Monthly Entry", icon: Car },
      { to: "/sales/history", label: "My History", icon: ClipboardList },
    ];
  }, [user?.role]);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex">
        <aside className={`fixed z-30 h-screen w-72 shrink-0 bg-slate-900 p-5 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <Link to={user?.role === "admin" ? "/admin" : "/sales"} className="mb-8 block rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-lg font-bold">
            Toyota Incentive Hub
          </Link>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  end={item.to === "/admin" || item.to === "/sales"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${isActive ? "bg-amber-500 text-slate-900" : "text-slate-200 hover:bg-slate-800"}`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
          >
            <LogOut size={16} /> Logout
          </button>
        </aside>

        <div className="min-h-screen w-full lg:ml-72">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
            <button type="button" className="rounded-lg border border-slate-300 p-2 lg:hidden" onClick={() => setOpen((v) => !v)}>
              <Menu size={18} />
            </button>
            <div>
              <p className="text-sm text-slate-500">Signed in as</p>
              <p className="text-sm font-semibold text-slate-900">{user?.name} ({user?.role === "admin" ? "Admin" : "Sales Officer"})</p>
            </div>
          </header>

          <main className="p-4 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
