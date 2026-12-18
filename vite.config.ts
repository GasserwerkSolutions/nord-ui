import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  },
  build: {
    // Modern targets → smaller output, fewer polyfills
    target: 'es2022',
    // Faster minification
    minify: 'esbuild',
    // No sourcemaps in production (smaller + faster)
    sourcemap: false,
    // CSS code-splitting
    cssCodeSplit: true,
    // Report compressed size only when needed
    reportCompressedSize: false,
    // Rollup options for better chunking
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate vendor chunks for better caching
          react: ['react', 'react-dom'],
          xstate: ['xstate', '@xstate/react']
        },
        // Consistent chunk naming
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    },
    // Increase chunk size warning limit slightly (small app)
    chunkSizeWarningLimit: 600
  },
  // Faster dependency pre-bundling in dev
  optimizeDeps: {
    include: ['react', 'react-dom', 'xstate', '@xstate/react']
  }
})
