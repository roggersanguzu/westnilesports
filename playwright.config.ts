import {defineConfig} from "@playwright/test";
process.env.E2E_DB ||= `wns_e2e_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
export default defineConfig({
  globalSetup:"./tests/setup.cjs",globalTeardown:"./tests/teardown.cjs",
  testDir:"./tests",testMatch:"**/*.spec.ts",timeout:90000,expect:{timeout:15000},workers:1,
  use:{baseURL:"http://localhost:3120",headless:true,channel:"chrome",launchOptions:{args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]},viewport:{width:1440,height:1000},reducedMotion:"reduce",screenshot:"only-on-failure"},
  webServer:{command:"npm run start -- --port 3120",url:"http://localhost:3120",reuseExistingServer:false,timeout:30000,env:{MONGODB_DB:process.env.E2E_DB}},
});
