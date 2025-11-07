import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readdirSync } from 'fs';

// Get all HTML files in the public directory
const htmlFiles = readdirSync(resolve(__dirname, 'public'))
  .filter(file => file.endsWith('.html'))
  .reduce((acc, file) => {
    acc[file.replace(/\.html$/, '')] = resolve(__dirname, 'public', file);
    return acc;
  }, {});

export default defineConfig({
  root: 'public',
  publicDir: '../public',
  base: '/',
  
  resolve: {
    alias: {
      '/src': resolve(__dirname, 'src')
    }
  },
  
  server: {
    port: 3000,
    host: true,
    open: true,
    cors: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api/v1')
      }
    }
  },
  
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    minify: 'terser',
    sourcemap: true,
    rollupOptions: {
      input: htmlFiles,
      output: {
        entryFileNames: 'js/[name]-[hash].js',
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          // Put CSS in the css folder
          if (assetInfo.name.endsWith('.css')) {
            return 'assets/[name]-[hash][extname]';
          }
          // Put images in the images folder
          if (['.png', '.jpg', '.jpeg', '.gif', '.svg'].some(ext => assetInfo.name.endsWith(ext))) {
            return 'images/[name]-[hash][extname]';
          }
          // Default path for other assets
          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  }
});
