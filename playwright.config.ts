import { defineConfig } from '@playwright/test';
const ci=Boolean(process.env.CI);
const port=4173;
const baseURL=ci?`http://127.0.0.1:${port}`:'http://localhost:3000';
export default defineConfig({
 testDir:'tests',
 use:{baseURL,headless:true,channel:process.env.FLUENT_BROWSER_CHANNEL??(ci?undefined:'chrome')},
 reporter:'list',
 workers:ci?1:undefined,
 webServer: ci?{
  command:`python3 -m http.server ${port} --bind 127.0.0.1 --directory out`,
  url:baseURL,
  reuseExistingServer:false,
  timeout:30000
 }:undefined
});
