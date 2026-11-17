import { readFileSync, writeFileSync } from 'node:fs'

const source = new URL('../design/tokens.json', import.meta.url)
const output = new URL('../assets/css/tokens.css', import.meta.url)
const tokens = JSON.parse(readFileSync(source, 'utf8'))
const declarations = Object.entries(tokens).map(
	([name, token]) => `  --${name}: ${token.$value};`,
)
const css = [
	'/**',
	' * Do not edit directly, this file was auto-generated.',
	' */',
	'',
	':root {',
	...declarations,
	'}',
	'',
].join('\n')

if (process.argv.includes('--check')) {
	if (readFileSync(output, 'utf8') !== css) {
		console.error('Palette CSS is out of date. Run pnpm design:tokens.')
		process.exitCode = 1
	}
} else {
	writeFileSync(output, css)
}
