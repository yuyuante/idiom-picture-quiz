import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

process.env.PLAYWRIGHT_BROWSERS_PATH = resolve('.playwright-browsers');
const result = spawnSync(process.execPath, [resolve('node_modules/@playwright/test/cli.js'), ...process.argv.slice(2)], {
  stdio: 'inherit', env: process.env,
});
if (result.error) console.error(result.error);
process.exit(result.status ?? 1);
