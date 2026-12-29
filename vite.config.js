import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const buildVersion = Date.now().toString()

function versionJsonPlugin() {
  return {
    name: 'version-json-plugin',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: buildVersion }, null, 2),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), versionJsonPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(buildVersion),
  },
  server: { host: '0.0.0.0', port: 5173 },
})
