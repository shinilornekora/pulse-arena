import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig } from 'vite';

/** `npm run dev:https` → `vite --mode https` — Vite 8 убрал флаг CLI `--https`. */
export default defineConfig(({ mode }) => {
  const httpsDev = mode === 'https';

  return {
    plugins: httpsDev ? [basicSsl()] : [],
    server: {
      host: true,
      ...(httpsDev ? { https: true } : {}),
    },
    build: {
      rollupOptions: {
        input: {
          main: 'index.html',
          editor: 'editor.html',
        },
      },
    },
  };
});
