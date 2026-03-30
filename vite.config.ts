import path from 'node:path';
import { fileURLToPath } from 'node:url';

import basicSsl from '@vitejs/plugin-basic-ssl';
import { defineConfig } from 'vite';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/** `npm run dev:https` → `vite --mode https` — Vite 8 убрал флаг CLI `--https`. */
export default defineConfig(({ mode }) => {
    const httpsDev = mode === 'https';

    return {
        resolve: {
            alias: {
                '@': path.join(projectRoot, 'src'),
            },
        },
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
