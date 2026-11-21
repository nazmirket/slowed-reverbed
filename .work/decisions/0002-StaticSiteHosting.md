# 0002 Static site hosting

- **Status** Accepted
- **Implemented** 2026-10-13 in revision `d14d378638751aa10f6e6716d73015c4d3a17e7d`

## Context

The prior deployment configuration used PM2 to run the Nuxt Node server.
Audio processing [runs in the browser](0001-BrowserAudioProcessing.md), so
production hosting only needs to deliver the generated site. The original
guide describes the static container introduced in that revision. A formal
acceptance date and any further alternatives were unrecorded.

## Decision

Generate the site with Nuxt into `.output/public/` from the intended source
revision and frozen lockfile. For the container, use Node to check and generate
the site at build time and unprivileged Nginx to serve static files at runtime.
The default host binding is loopback for a host reverse proxy.

## Consequences

[Dockerfile](../../Dockerfile) defines the build and runtime stages,
[nginx.conf](../../docker/nginx.conf) owns HTTP serving and `/healthz`, and
[compose.yaml](../../compose.yaml) defines the runtime restrictions and host
port. Use the [deployment procedure](../../README.md#container-deployment) to
build, start, and verify the service.
