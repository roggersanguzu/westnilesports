import {defineConfig} from "@playwright/test";
export default defineConfig({
  testDir:"./tests",timeout:45000,expect:{timeout:15000},workers:2,
  use:{baseURL:"http://localhost:3120",headless:true,channel:"chrome",launchOptions:{args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]},viewport:{width:1440,height:1000},reducedMotion:"reduce",screenshot:"only-on-failure"},
  webServer:{command:"npm run start -- --port 3120",url:"http://localhost:3120",reuseExistingServer:!process.env.CI,timeout:30000},
});
