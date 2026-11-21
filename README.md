# Slowed & Reverbed

**Slow a track, add reverb, and export a WAV—all in your browser.**

A browser-based audio studio built with Nuxt and Tone.js. Choose an audio file,
adjust the sound, preview it, and download the processed track. Audio decoding,
effects, and export run locally; selected files are not uploaded.

[Open the audio studio](https://sr.mirket.dev/) · [Local development](#local-development) · [Deployment](#container-deployment) · [Report an issue](https://github.com/nazmirket/slowed-reverbed/issues)

[![Slowed & Reverbed audio studio with a local file-selection workspace](docs/images/preview.png)](https://sr.mirket.dev/)

## Make a track

1. Choose an audio file from your device.
2. Set the slowdown amount and reverb level.
3. Preview the sound and adjust the controls.
4. Render and download the result as a WAV file.

Slowing playback also lowers pitch. The render includes the reverb tail so the
effect can fade out after the track ends.

| Control or limit | Supported range |
| --- | --- |
| Slowdown | 5–60% (15% by default) |
| Reverb | 1–10 (3 by default) |
| Input file size | Up to 150 MiB |
| Input duration | Up to 20 minutes |
| Export | WAV |

Supported input formats depend on your browser's audio decoder. Common choices
include MP3, WAV, M4A, OGG, and FLAC. Decoded audio and the rendered output use
memory, so large tracks may exceed the resources available on smaller devices.
The site still makes normal network requests to load its code and assets;
local audio processing does not imply offline availability.

## Local development

Use **Node.js 22–24** and **pnpm 10.33.0**.

```sh
git clone https://github.com/nazmirket/slowed-reverbed.git
cd slowed-reverbed
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Nuxt, usually `http://localhost:9333`.
No database, API service, or account credentials are required to process audio.
For container checks on macOS, use [OrbStack with Docker Compose](#local-container-validation).

## Project structure

| Path | Responsibility |
| --- | --- |
| `pages/index.vue` | File selection, playback, effect controls, rendering, and download |
| `utils/audio.ts` | Audio limits, validation, playback rates, and output duration |
| `utils/audio-metadata.ts` | Cancellable metadata validation before full decoding |
| `utils/*.test.ts` | Audio utility, timeout and cleanup regression tests |
| `tests/browser/` | Real-browser audio journeys and failure probes |
| `design/tokens.json` | Palette source for the committed `assets/css/tokens.css` |
| `public/` | Static assets and site metadata |
| `docker/nginx.conf` | Static hosting and health endpoint |

The app uses Nuxt, Vue, TypeScript, Tailwind CSS, Tone.js, and
`audiobuffer-to-wav`. See the decisions on
[browser audio processing](.work/decisions/0001-BrowserAudioProcessing.md) and
[static hosting](.work/decisions/0002-StaticSiteHosting.md).

## Verify and build

```sh
pnpm check
pnpm run audit
pnpm generate
pnpm exec playwright install chromium
pnpm test:browser
```

`pnpm check` runs lint, type checks, unit tests, and verifies that the committed
palette CSS matches its source. After editing `design/tokens.json`, run
`pnpm design:tokens`, review `assets/css/tokens.css`, and commit both files.
The audit checks every production dependency and high-severity build-tool advisories.

Playwright uses its managed Chromium build by default and launches the preview
with the same Node executable. To use an existing Chromium binary, set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its absolute path when running
`pnpm test:browser`. Browser tests cover decoding, preview, stereo WAV export,
cancellation, corrupt-input recovery, and object-URL cleanup. Test captures,
exports, and failure traces go to `.work/temp/browser-tests/results/`. Playwright
replaces this directory when starting a run.

`pnpm preview` serves the generated site on loopback port 9335. `pnpm generate` writes the
static site to `.output/public/`, ready for a static host. For audio or interface
changes, also test file selection, preview, rendering, download, and error
recovery in a real browser.

### Local container validation

On macOS, use OrbStack and Docker Compose. Run these commands from the repository
root. Check that `docker context show` reports `orbstack` and that
`docker compose version` succeeds. Use `docker --context orbstack compose` for
these commands if another context is selected.

Choose an unused loopback port, an unused Compose project name, and a unique
image tag. The example uses port 9336 and a timestamp and process ID for the
name and tag.

```sh
(
  set -e
  export APP_PORT=9336
  validation_project="slowed-reverbed-validation-$(date +%s)-$$"
  export IMAGE_TAG="$validation_project"
  docker compose -p "$validation_project" config --quiet
  trap 'docker compose -p "$validation_project" down' EXIT
  if ! docker compose -p "$validation_project" up --build --wait ||
     ! curl --fail "http://127.0.0.1:${APP_PORT}/healthz"; then
    docker compose -p "$validation_project" logs app
    exit 1
  fi
)
```

The check shows service logs on failure and uses the same project and
environment for teardown. Keep other Compose projects, mounts, and ports in
place.

## Container deployment

Build from the intended source revision and frozen lockfile. Use the target's
configured Compose runtime for the entire procedure. The production examples
use Podman with a Compose provider. See
[local container validation](#local-container-validation) for OrbStack.

The multi-stage image runs the application checks and static generation, then
serves the output with unprivileged Nginx.

```sh
podman compose up --build -d
podman compose ps
curl --fail http://127.0.0.1:9333/healthz
```

The service binds to loopback at `127.0.0.1:9333` for use behind a reverse proxy.
Set `APP_PORT` to choose another host port:

```sh
APP_PORT=9334 podman compose up --build -d
```

To update a deployment, build from the intended source revision and recreate the
app service:

```sh
podman compose build
podman compose up --no-deps -d app
curl --fail http://127.0.0.1:9333/healthz
```

Use `podman compose down` to stop the service. See [compose.yaml](compose.yaml)
for the image tag, health check, read-only filesystem, and port configuration.

## Contributing

Report reproducible bugs or suggest improvements through
[GitHub Issues](https://github.com/nazmirket/slowed-reverbed/issues). Include your
browser, input format, track duration, and the steps that reproduce the issue.

[AGENTS.md](AGENTS.md) documents application boundaries, verification, and
container validation for contributors.
