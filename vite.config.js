import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // server: {
  //   proxy: {
  //     '/api': {
  //       target: 'http://89.116.122.211:4005',
  //       changeOrigin: true,
  //       secure: false,
  //     },
  //   },
  // },

  build: {
    sourcemap: false, // dev mein bhi sourcemap band kar do
  },
  server: {
    hmr: {
      overlay: false, // error overlay band karo agar zyada memory le raha ho
    },
    proxy: {
      "/pdf-proxy": {
        target: "https://test.hrvico.com/back/",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/pdf-proxy/, ""),
      },
    },
  },
  optimizeDeps: {
    // agar bohot saare deps hain to yeh help karta hai
    include: ["react", "react-dom"],
  },
});
