import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      richColors
      position="top-right"
      toastOptions={{
        style: {
          background: "rgba(15, 23, 42, 0.95)",
          color: "#e2e8f0",
          border: "1px solid rgba(148, 163, 184, 0.2)",
        },
      }}
    />
  );
}
