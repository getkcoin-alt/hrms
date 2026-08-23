import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: false, // dev mein bhi sourcemap band kar do
  },
  server: {
    hmr: {
      overlay: false, // error overlay band karo agar zyada memory le raha ho
    },
  },
  optimizeDeps: {
    // agar bohot saare deps hain to yeh help karta hai
    include: ["react", "react-dom"],
  },
});
