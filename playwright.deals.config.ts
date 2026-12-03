import { defineConfig } from '@playwright/test'
import { tmpdir } from 'node:os'
import path from 'node:path'

export default defineConfig({
  testDir: './tests',
  testMatch: 'deals.spec.ts',
  outputDir: path.join(tmpdir(), 'whattech-deals-tests'),
  reporter: 'list',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4174', headless: true },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 1000 } } },
  ],
  webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 4174 --strictPort', url: 'http://127.0.0.1:4174', reuseExistingServer: false },
})
