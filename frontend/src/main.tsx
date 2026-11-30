import { StrictMode } from "react";
import "./index.css";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./lib/api-interceptors";
import App from "./App";
import { Toaster } from "sonner";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { ModeToggle } from "@/components/mode-toggle";

function ThemedToaster() {
  const { theme } = useTheme();

  return (
    <Toaster position="top-center" richColors theme={theme} duration={3000} />
  );
}

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/*",
    element: <App />,
  },
]);

const root = document.getElementById("root");

ReactDOM.createRoot(root!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="unihub-theme">
      <QueryClientProvider client={queryClient}>
        <ThemedToaster />
        <ModeToggle />
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
);
