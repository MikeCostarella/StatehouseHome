import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Deployed to GitHub Pages. The base is relative so the same build works at both addresses:
// https://statehouse.fyi/ (custom domain) and https://mikecostarella.github.io/StatehouseHome/.
// Safe here because the app has no path-based routes: the tabs are ?view=<id> on the same page.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "./",
  define: {
    // Injected at build/dev-start time; drives the footer build stamp.
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
});
