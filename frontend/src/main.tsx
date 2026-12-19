import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ThemeProvider } from "@/theme/ThemeProvider";
import "./index.css";
import { prefetchPlatformShowcase } from "@/components/landing/PlatformShowcase";
import { resolveTenantKeyFromLocation } from "@/lib/tenant";
import { prefetchPlatformVideos } from "@/lib/platformVideos";

// Platform home: fire the public showcase request before React even mounts.
if (window.location.pathname === "/" && !resolveTenantKeyFromLocation()) {
  prefetchPlatformShowcase();
  prefetchPlatformVideos();
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
