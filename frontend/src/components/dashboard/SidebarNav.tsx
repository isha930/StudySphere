import { LayoutDashboard, NotebookPen, CheckSquare, UsersRound, Timer } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Notes", path: "/notes", icon: NotebookPen },
  { label: "Tasks", path: "/tasks", icon: CheckSquare },
  { label: "Study Rooms", path: "/study-rooms", icon: UsersRound },
  { label: "Pomodoro", path: "/pomodoro", icon: Timer },
];

export function SidebarNav() {
  return (
    <aside className="hidden w-64 border-r border-white/10 bg-black/20 p-4 backdrop-blur-md lg:block">
      <div className="mb-8 px-2 text-xl font-semibold tracking-tight text-cyan-200">StudySphere</div>
      <nav className="space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 transition-colors hover:bg-white/10 hover:text-white",
                isActive && "bg-cyan-400/15 text-cyan-100"
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
