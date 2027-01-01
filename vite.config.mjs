import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
	base: './',
	root: fileURLToPath(new URL('./public/', import.meta.url)),
	publicDir: fileURLToPath(new URL('./public/assets/', import.meta.url)),
	plugins: [react()],
	build: {
		outDir: fileURLToPath(new URL('./dist/', import.meta.url)),
		emptyOutDir: true,
	},
});
