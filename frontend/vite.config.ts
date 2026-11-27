import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// React + Tailwind CSS (padrão definido no plano de implantação).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
});
