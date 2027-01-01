import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isProduction = mode === "production";
  const buildFingerprint = new Date().toISOString().replace(/[:.]/g, "-");

  return {
    define: {
      __BUNDLED_DEV__: false,
    },
    plugins: [react()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      sourcemap: true,
      minify: "oxc",
      cssMinify: true,
      reportCompressedSize: false,
      chunkSizeWarningLimit: 250,
      rolldownOptions: {
        output: {
          banner: isProduction
            ? `/* Proprietary source. Copyright (c) ${new Date().getFullYear()} Nikhil Agrahari. All rights reserved. */`
            : undefined,
          footer: isProduction
            ? `/* Build fingerprint: ${buildFingerprint} */`
            : undefined,
          codeSplitting: {
            groups: [
              {
                name: "vendor-react",
                test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/,
                priority: 30,
              },
              {
                name: "vendor-motion",
                test: /[\\/]node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/,
                priority: 20,
              },
              {
                name: "vendor-ui",
                test: /[\\/]node_modules[\\/](lucide-react|react-icons|clsx)[\\/]/,
                priority: 15,
              },
              {
                name: "vendor-data",
                test: /[\\/]node_modules[\\/](axios|react-helmet-async)[\\/]/,
                priority: 10,
              },
              {
                name: "vendor-effects",
                test: /[\\/]node_modules[\\/](lenis|canvas-confetti)[\\/]/,
                priority: 10,
              },
            ],
          },
        },
      },
    },
  };
});
