import { defineConfig } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import timing from './playwright.timing.config.js';

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * The shapes spec of task-102 AC-1 (`render-responsive.spec.ts`, 200 ms bound, bug-066, task-122) as
 * an invocation of its own, run first by `npm run test:timing`: a fresh process, one worker, none of
 * the other `@perf` / `@live-refresh` runs before it, so no earlier run shares its CPU or heap.
 * The strict bound (`WFUI_STRICT_REFRESH`) is set by the timing config it extends.
 */
export default defineConfig({
  ...timing,
  grep: /.*/,
  testIgnore: [],
  testMatch: /render-responsive\.spec\.ts$/,
  outputDir: path.join(root, 'test-results', 'timing-shapes'),
});
