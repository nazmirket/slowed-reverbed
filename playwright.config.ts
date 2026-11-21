import { defineConfig } from '@playwright/test'

export default defineConfig({
	testDir: './tests/browser',
	outputDir: './.work/temp/browser-tests/results',
	fullyParallel: false,
	workers: 1,
	use: {
		baseURL: 'http://127.0.0.1:9335',
		trace: 'retain-on-failure',
		launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
	},
	webServer: {
		command: `${process.execPath} node_modules/serve/build/main.js .output/public --listen tcp://127.0.0.1:9335`,
		url: 'http://127.0.0.1:9335',
		reuseExistingServer: false,
	},
})
