import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig} from 'vite';


// As imagens em public/ estavam corrompidas no repositório (binário gravado
// como texto). Este plugin emite cópias íntegras a partir de src/assets nos
// caminhos estáveis usados por og:image, favicon e schema.
function publicImagesPlugin() {
  const files: Record<string, string> = {
    'images/background-home.jpg': 'src/assets/images/background_home_1782697188806.jpg',
    'images/sobre.jpg': 'src/assets/images/sobre_developer_1782697203091.jpeg',
    'logo-640.jpg': 'src/assets/images/logo_640_1782697170092.jpg',
  };
  return {
    name: 'public-images',
    generateBundle(this: any) {
      for (const [fileName, sourcePath] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source: fs.readFileSync(path.resolve(__dirname, sourcePath)) });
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
