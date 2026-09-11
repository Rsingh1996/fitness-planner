import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
  base: '/fitness-planner/',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true, hmr: { host: 'localhost', clientPort: 5173 } },
  test: { environment: 'jsdom' },
});
