# Slowed & Reverbed project guidance

## Application boundaries

This Nuxt app is generated as a static site. Audio processing happens entirely
in the browser, and audio files must stay on the user's device. Session state is
ephemeral and reload clears it. See the decisions on
[browser audio processing](.work/decisions/0001-BrowserAudioProcessing.md)
and [static hosting](.work/decisions/0002-StaticSiteHosting.md).

- `pages/index.vue` owns file selection, session state, and cancellation.
- `utils/audio-engine.ts` owns the shared effects graph, preview resources, and WAV rendering.
- `utils/audio.ts` owns validation and audio calculations.
- `utils/audio-metadata.ts` owns cancellable metadata checks. Metadata reading times out after 15 seconds, before full decoding.
- `docker/nginx.conf` serves the generated `.output/public` directory and exposes `/healthz`.

Preserve the 150 MiB file size limit, 20-minute input duration limit,
preview/export parity, stereo channels, error recovery, and resource cleanup.
Cancellation discards late results. Native decoding or rendering can finish
before resources are released.

## Design and verification

`design/tokens.json` owns the palette. After changing it, run
`pnpm design:tokens`, review the generated `assets/css/tokens.css`, and include
both files in the change. Inspect rendered UI changes at representative desktop
and mobile widths and with reduced motion when relevant.

Use Node.js 22.22.3+ (22.x) or 24.15.0+ (24.x) and pnpm 10.33.0.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm run audit
pnpm generate
pnpm test:browser
```

Follow the [browser setup in the README](README.md#verify-and-build). Browser
tests cover decoding, preview, stereo WAV export, corrupt-input recovery,
cancellation, and object-URL cleanup.

## Container validation and deployment

For container changes, use an unused loopback port, a disposable Compose
project, and a unique image tag. Use the same project name and environment
variables when bringing the test service down.

Use the [isolated container check](README.md#local-container-validation).

Build releases from the intended source revision and frozen lockfile. Follow the
[container deployment procedure](README.md#container-deployment) for releases.
