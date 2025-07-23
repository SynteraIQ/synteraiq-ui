import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { configDefaults } from 'vitest/config';
import path from "path"
import tailwindcss from "@tailwindcss/vite"

import pkg from './package.json';

const resolvePath = (path: string) => resolve(__dirname, path);

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic',
      babel: {
        plugins: [
          // This helps with fragments and key requirements
          ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }],
        ],
      },
    }),
    dts({ include: ['src'] }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, '.trunk', '.storybook'],
  },
  build: {
    lib: {
      entry: {
        index: resolvePath('src/index.ts'),
        components: resolvePath('src/components/index.ts'),
      },
      formats: ['es'],
      fileName: (format, entryName) => {
        if (entryName === 'index') {
          return `${entryName}.mjs`;
        }
        return `${entryName}/index.mjs`;
      },
    },
    rollupOptions: {
      external: Object.keys(pkg.peerDependencies),
      output: {
        chunkFileNames: 'shared/[name]-[hash].mjs',
        // Preserve module structure and ensure proper React key handling
        preserveModules: false,
        // Ensure components aren't unnecessarily duplicated
        manualChunks: undefined,
      },
    },
  },
  esbuild: {
    legalComments: 'none',
  },
});
