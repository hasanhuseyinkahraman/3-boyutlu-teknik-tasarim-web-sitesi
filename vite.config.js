import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // base: './' → build çıktısındaki dosya yolları göreli olur ("./assets/..." gibi).
  // GitHub Pages siteyi alt klasörden yayınlar (kullanici.github.io/repo-adi/);
  // göreli yollar sayesinde site hangi adreste açılırsa açılsın dosyalarını bulur.
  base: './',
})
