import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    allowedHosts: ['.monkeycode-ai.live'],
    host: true,
  },
  preview: {
    allowedHosts: ['.monkeycode-ai.live'],
    host: true,
  },
})
