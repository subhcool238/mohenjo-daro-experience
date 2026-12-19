import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [{
    name: 'pack-town',
    apply: 'build',
    generateBundle() {
      // A distinct suffix avoids automatic transparent gzip content decoding.
      this.emitFile({
        type:'asset',fileName:'models/town.pack',
        source:gzipSync(readFileSync('public/models/town.glb'),{level:6})
      })
    }
  }],
  build: { rollupOptions: { input: ['index.html', 'brick.html', 'reel.html'] } },
})
