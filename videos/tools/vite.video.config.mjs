// Costruisce il lettore dei video come pagina statica, così la registrazione non dipende dal server di sviluppo.
//   npx vite build --config videos/tools/vite.video.config.mjs   (cartella di uscita: $VIDEO_OUT o /tmp/video-player)
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export default defineConfig({
  root,
  resolve: { alias: { '@': path.resolve(root, 'src') } },
  build: {
    outDir: process.env.VIDEO_OUT ?? '/tmp/video-player',
    emptyOutDir: true,
    rollupOptions: { input: path.resolve(root, 'videos/player.html') },
  },
})
