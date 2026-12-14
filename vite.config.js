import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// CODE SPLITTING with Vite.
// - Every `import()` in src/config/*.js already becomes its own file (lazy chunk).
// - manualChunks puts the big libraries in their own files. Those files rarely
//   change, so the browser keeps them in its cache between deployments, and
//   the app code itself stays small.
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: false, // do not publish readable source code
    chunkSizeWarningLimit: 200, // kB: warn early if a chunk grows too big
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "vendor-react";
          if (/node_modules\/(react-router|react-router-dom|@remix-run)\//.test(id)) return "vendor-router";
          if (id.includes("node_modules/zustand")) return "vendor-zustand";
          return undefined; // everything else is placed by Rollup
        },
      },
    },
  },
});
