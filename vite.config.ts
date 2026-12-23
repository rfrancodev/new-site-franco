import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import imagesData from './images-data.json';
import {defineConfig} from 'vite';


// Imagens otimizadas embutidas em base64 (images-data.json) e emitidas nos
// caminhos estaveis usados pela pagina, og:image, favicon e schema. Os
// originais em src/assets eram pesados (1,74 MB no total); as versoes
// recomprimidas somam cerca de 356 KB, mais a og-image de 1200x630.
function publicImagesPlugin() {
  const files: Record<string, string> = {
    'images/background-home.jpg': (imagesData as any).background,
    'images/sobre.jpg': (imagesData as any).sobre,
    'logo-640.jpg': (imagesData as any).logo,
    'images/og-image.jpg': (imagesData as any).og,
  };
  return {
    name: 'public-images',
    generateBundle(this: any) {
      for (const [fileName, b64] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source: Buffer.from(b64, 'base64') });
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), publicImagesPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
