import { cpSync } from 'node:fs'
import { join } from 'node:path'
import { build, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { coverSizes } from './src/content.js'

// Keep older project media in the workspace, outside the distribution.
const published = [
  'mark.png', 'licenses', 'media/stills', 'media/optimized', 'media/reel', 'media/contact-glass.webp',
  'media/song-biao.webp', 'media/song-biao-techwear.webp', 'media/aero-shards-poster.webp',
]

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'portfolio-entry',
      // The source HTML also contains a redirect for opening it directly from Explorer.
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          const preload = { rel: 'preload', as: 'image', type: 'image/avif', fetchpriority: 'high' }
          return {
            html: html.replace(/<script id="local-preview">[\s\S]*?<\/script>/, '<script type="module" src="./src/main.jsx"></script>'),
            tags: [
              { tag: 'link', injectTo: 'head', attrs: { rel: 'icon', type: 'image/png', href: './mark.png' } },
              { tag: 'link', injectTo: 'head', attrs: { ...preload, href: './media/optimized/aero-shards-poster.avif' } },
              { tag: 'link', injectTo: 'head', attrs: {
                ...preload, imagesizes: coverSizes,
                imagesrcset: './media/optimized/song-biao-techwear-640.avif 640w, ./media/optimized/song-biao-techwear.avif 1024w',
              } },
            ],
          }
        },
      },
    },
    {
      name: 'offline-preview',
      apply: 'build',
      async generateBundle() {
        // file:// blocks module imports. Only local previews use this self-contained script.
        const { output } = await build({
          configFile: false, base: './', publicDir: false, logLevel: 'error',
          plugins: [react()],
          build: {
            write: false, modulePreload: false, cssCodeSplit: false,
            rollupOptions: { input: 'src/main.jsx', output: { format: 'iife', inlineDynamicImports: true } },
          },
        })
        const script = output.find(file => file.type === 'chunk' && file.isEntry)
        this.emitFile({ type: 'asset', fileName: 'assets/offline.js', source: script.code })
      },
      transformIndexHtml(html) {
        return html
          .replace('<link rel="stylesheet" crossorigin', '<link rel="stylesheet"')
          .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, `<script>
      if (location.protocol !== 'file:') {
        const preload = document.createElement('link')
        preload.rel = 'modulepreload'
        preload.href = '$1'
        document.head.appendChild(preload)
      }
    </script>
    <script type="module">
      if (location.protocol === 'file:') {
        const script = document.createElement('script')
        script.src = './assets/offline.js'
        document.head.appendChild(script)
      } else {
        import('$1')
      }
    </script>`)
      },
      writeBundle({ dir }) {
        for (const file of published) cpSync(join('public', file), join(dir, file), { recursive: true })
      },
    },
  ],
  build: {
    modulePreload: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    // Inline the three WOFF2 faces in the shared stylesheet for file:// compatibility.
    assetsInlineLimit: (file) => /\.woff2$/i.test(file) ? true : undefined,
  },
})
