import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const resume = fileURLToPath(new URL('./public/resume.pdf', import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Hides the resume button while the file is missing. Restart after adding it.
  define: { __HAS_RESUME__: existsSync(resume) },
  server: {
    port: 5180,
    strictPort: true,
    proxy: { '/api': 'http://localhost:5000' },
  },
});
