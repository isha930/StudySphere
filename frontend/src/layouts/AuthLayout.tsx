import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.2),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(56,189,248,0.18),transparent_30%)]" />
      <div className="absolute -left-16 top-20 h-44 w-44 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute right-10 top-10 h-56 w-56 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="relative w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}
