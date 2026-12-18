import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  base: "/visiontrackai-traffic-regulation-edition/",
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      target: "static",
      spa: {
        enabled: true,
      },
    }),
    viteReact(),
  ],
});
