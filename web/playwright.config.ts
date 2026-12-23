import { defineConfig, devices } from '@playwright/test';
import { SMALLEST_WINDOW } from '#lib/shell/window-size.ts';

// The tests in a real browser (see Tests in a real browser in docs/technical-choices.md): the
// website as it is built, served by `vite preview` on a port of its own, in Chromium, in Firefox
// and in WebKit, the engine of Safari. They check the wiring of the screens, which the tests of
// Vitest can't reach without a page; the logic stays with those.
const PORT = 4180;
const ADDRESS = `http://127.0.0.1:${PORT}`;

export default defineConfig({
	testDir: 'e2e',
	// A test that fails is fixed, never run again until it passes.
	retries: 0,
	forbidOnly: Boolean(process.env.CI),
	// The CI keeps the report and the trace of a test that failed (see .github/workflows/ci.yml).
	reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
	use: { baseURL: ADDRESS, trace: 'retain-on-failure' },
	// In the smallest window the screens are drawn for: a larger one would hide what doesn't fit
	// there. One browser alone: `npm run test:e2e -- --project=firefox`.
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: SMALLEST_WINDOW } },
		{ name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: SMALLEST_WINDOW } },
		{ name: 'webkit', use: { ...devices['Desktop Safari'], viewport: SMALLEST_WINDOW } }
	],
	webServer: {
		command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${PORT} --strictPort`,
		url: ADDRESS,
		// A server already on the port would be tested in place of this build: refused.
		reuseExistingServer: false
	}
});
