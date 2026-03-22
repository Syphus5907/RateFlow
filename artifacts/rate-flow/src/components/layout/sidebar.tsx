import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  FileText, 
  Database, 
  Users, 
  Settings, 
  LogOut,
  ChevronRight
} from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { motion } from "framer-motion";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const isSuper = user?.role === "super";

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: Database, label: "Entries", href: "/entries" },
    ...(isSuper ? [
      { icon: FileText, label: "Templates", href: "/templates" },
      { icon: Users, label: "Users", href: "/users" },
      { icon: Settings, label: "Settings", href: "/settings" },
    ] : []),
  ];

  return (
    <aside className="w-72 hidden md:flex flex-col bg-[#0b1120] text-slate-300 shadow-2xl border-r border-slate-800/50 z-20 shrink-0">
      <div className="h-20 flex items-center px-8 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-display font-bold text-white tracking-wide">Rate Flow</span>
        </div>
      </div>

      <div className="flex-1 py-8 px-4 flex flex-col gap-2 overflow-y-auto">
        <div className="px-4 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Main Menu
        </div>
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} className="block relative">
              <div
                className={`
                  flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300
                  ${isActive 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20 font-medium" 
                    : "hover:bg-slate-800/50 hover:text-white"
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && (
                  <motion.div layoutId="active-nav" className="absolute right-4">
                    <ChevronRight className="w-4 h-4 opacity-70" />
                  </motion.div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-800/50">
        <div className="flex items-center gap-3 px-4 py-3 mb-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0">
            {user?.profileImageUrl ? (
              <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-slate-300 font-medium text-sm">
                {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || "?"}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
