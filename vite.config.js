import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [tailwindcss()],
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("@tanstack")) return "router";
            if (
              id.includes("zod") ||
              id.includes("hook-form") ||
              id.includes("@hookform")
            )
              return "validation";
            if (
              id.includes("react-dom") ||
              id.includes("/react/") ||
              id.includes("scheduler")
            )
              return "react";
          }
        },
      },
    },
  },
});
