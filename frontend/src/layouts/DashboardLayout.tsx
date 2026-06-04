import { Outlet } from "react-router-dom";
import { SidebarNav } from "@/components/dashboard/SidebarNav";
import { TopNavbar } from "@/components/dashboard/TopNavbar";

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_5%_10%,rgba(34,211,238,0.12),transparent_30%),radial-gradient(circle_at_90%_0,rgba(14,165,233,0.12),transparent_35%)]" />
      <div className="flex min-h-screen">
        <SidebarNav />
        <div className="flex min-h-screen flex-1 flex-col">
          <TopNavbar />
          <main className="flex-1 p-4 md:p-6">
            <div className="mx-auto max-w-7xl animate-in fade-in duration-500">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
