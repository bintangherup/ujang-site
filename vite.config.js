import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

// Multi-page build: every design iteration is its own HTML entry so they all
// ship to Vercel (the default build would only emit index.html).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        v2: resolve(root, "v2.html"),
        v3: resolve(root, "v3.html"),
        v4: resolve(root, "v4.html"),
        mark: resolve(root, "mark.html"),
      },
    },
  },
});
