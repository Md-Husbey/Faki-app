import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' makes the build work from any sub-path (GitHub Pages project
// sites like https://user.github.io/repo/) as well as Netlify's root.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
