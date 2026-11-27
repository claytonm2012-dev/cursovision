import {defineConfig,devices} from "@playwright/test";
import {mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {randomBytes} from "node:crypto";
import {pathToFileURL} from "node:url";
const baseURL="http://127.0.0.1:4317";
process.env.ACADEMY_E2E_SETUP??=randomBytes(27).toString("hex");
process.env.ACADEMY_E2E_DATA??=mkdtempSync(join(tmpdir(),"vision-e2e-"));
export default defineConfig({
  testDir:"./tests",testMatch:"**/*.spec.ts",workers:1,timeout:60000,
  use:{baseURL,trace:"retain-on-failure",actionTimeout:12000},
  projects:[{name:"chromium",use:{...devices["Desktop Chrome"]}},{name:"webkit-mobile",use:{...devices["iPhone 13"]}}],
  webServer:{command:"npm run start -- --hostname 127.0.0.1 --port 4317",url:baseURL,reuseExistingServer:false,timeout:90000,
    env:{APP_URL:baseURL,ACADEMY_DATA_DIR:process.env.ACADEMY_E2E_DATA,SESSION_SECRET:"local-playwright-only-secret-00000000",ADMIN_SETUP_TOKEN:process.env.ACADEMY_E2E_SETUP,
      FIREBASE_SERVICE_ACCOUNT:"",MP_ACCESS_TOKEN:"fixture-access",MP_WEBHOOK_SECRET:"fixture-signature",MP_MODE:"sandbox",
      ACADEMY_E2E_PROVIDER:"enabled",NODE_OPTIONS:"--import="+pathToFileURL(join(process.cwd(),"tests/mercado-fixture.mjs")).href,
      SMTP_URL:"smtp://127.0.0.1:4318",SMTP_FROM:"academy@example.com",VERCEL:""}}
});
