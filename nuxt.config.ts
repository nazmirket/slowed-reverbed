import { defineNuxtConfig } from 'nuxt/config'

const title = 'Slowed & Reverbed'
const description =
	'Slow down audio, add reverb, and export a WAV. Files stay on your device.'

export default defineNuxtConfig({
	app: {
		head: {
			htmlAttrs: {
				lang: 'en',
			},
			title,
			meta: [
				{
					charset: 'utf-8',
				},
				{
					name: 'viewport',
					content: 'width=device-width, initial-scale=1',
				},
				{
					name: 'description',
					content: description,
				},
				{
					name: 'robots',
					content: 'index, follow, max-image-preview:large',
				},
				{
					name: 'theme-color',
					content: '#101116',
				},
				{
					property: 'og:type',
					content: 'website',
				},
				{
					property: 'og:url',
					content: 'https://sr.mirket.dev/',
				},
				{
					property: 'og:title',
					content: title,
				},
				{
					property: 'og:description',
					content: description,
				},
				{
					property: 'og:image',
					content: 'https://sr.mirket.dev/og-image.png',
				},
				{
					property: 'og:image:width',
					content: '1200',
				},
				{
					property: 'og:image:height',
					content: '630',
				},
				{
					property: 'og:image:alt',
					content: 'Slowed & Reverbed title next to a dusk landscape',
				},
				{
					property: 'og:site_name',
					content: title,
				},
				{
					name: 'twitter:card',
					content: 'summary_large_image',
				},
				{
					name: 'twitter:title',
					content: title,
				},
				{
					name: 'twitter:description',
					content: description,
				},
				{
					name: 'twitter:image',
					content: 'https://sr.mirket.dev/og-image.png',
				},
			],
			link: [
				{
					rel: 'canonical',
					href: 'https://sr.mirket.dev/',
				},
				{
					rel: 'icon',
					type: 'image/svg+xml',
					href: '/mark.svg',
					sizes: 'any',
				},
				{
					rel: 'icon',
					type: 'image/x-icon',
					href: '/favicon.ico',
					sizes: '32x32',
				},
				{
					rel: 'apple-touch-icon',
					type: 'image/png',
					href: '/apple-touch-icon.png',
					sizes: '180x180',
				},
				{
					rel: 'manifest',
					href: '/site.webmanifest',
				},
			],
			script: [
				{
					type: 'application/ld+json',
					innerHTML: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'WebApplication',
						name: title,
						url: 'https://sr.mirket.dev/',
						description,
						applicationCategory: 'MultimediaApplication',
						operatingSystem: 'Any',
						browserRequirements: 'Requires a modern browser with Web Audio API support.',
						featureList: [
							'Slow down audio locally',
							'Add reverb locally',
							'Export a WAV file',
						],
					}),
				},
			],
		},
	},

	css: ['~/assets/css/style.css'],

	devtools: { enabled: false },

	devServer: {
		port: 9333,
	},
})
