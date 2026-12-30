import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineProject } from 'vite-plus';

export default defineProject({
  plugins: [tailwindcss(), tanstackStart({ srcDirectory: 'src' }), viteReact()],
  resolve: { tsconfigPaths: true },
  test: {
    name: 'css-space-display-p3',
    environment: 'jsdom',
    globals: true,
    env: { NODE_ENV: 'test' },
  },
});
