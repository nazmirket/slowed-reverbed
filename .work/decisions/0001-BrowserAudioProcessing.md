# 0001 Browser audio processing

- **Status** Accepted
- **Evidence dates** 2026-10-13 and 2026-10-20

## Context

Slowed & Reverbed takes an audio file chosen by the user, previews changes, and
exports a WAV. Revision `d14d378638751aa10f6e6716d73015c4d3a17e7d` documents
local selection, preview, processing, and export in the original project guide.
Revision `3cbec44` records the ephemeral session and verifies parts of the
browser audio lifecycle. The original acceptance date and alternatives considered
at the time were unrecorded.

## Decision

Keep selected audio, decoded buffers, processing, preview, and WAV export on
the user's device. Hold session state in the browser for the lifetime of the
page. This keeps private audio off the server and lets users process tracks
without an account. Reload clears the session. The site makes normal network
requests for its own code and assets.

## Consequences

Input format support depends on the browser's decoder, and the device must have
enough memory for decoded audio and rendered output. The
[studio page](../../pages/index.vue) owns the session, and the
[audio engine](../../utils/audio-engine.ts) owns preview and render resources.
The [browser journeys](../../tests/browser/audio.spec.ts) exercise the privacy,
cancellation, and cleanup boundaries. This decision enables
[static hosting](0002-StaticSiteHosting.md).
