# Slowed & Reverbed project guidance

## Working in this repository

Start at the Git worktree root and inspect the current source, worktree, and
relevant project records. Give each outcome one owner responsible for the
change and its verification. Keep each lasting rule with its owner and link to
it from other guides. When a rule changes, update the scripts, checks, and
templates that implement it.

Take the simplest complete path within the request. Handle routine, reversible
choices directly and preserve unrelated staged and unstaged edits. Surface
scope changes, actions affecting live systems, and conflicts that put unique
work at risk before proceeding with those actions.

Keep architectural decisions in `.work/decisions/`, plans in `.work/plans/`,
and handoffs in `.work/briefs/`. Number each collection independently, including
archived records, and reuse the existing record when resuming work. Use one
descriptive Markdown file per decision or handoff. Keep decision status, dates,
rationale, alternatives, consequences, and supersession links with the record.
Link handoffs to the plan or decision they support and record the state,
authority, evidence, blockers, and next action.
Give each plan a numbered folder with `Evidences.md` for the starting state and
source revisions, `Scope.md` for boundaries, `Outcome.md` for acceptance criteria,
`Plan.md` for the steps, and `Progress.md` for observed results and open items.

Put disposable artifacts in `.work/temp/<task>/` and keep fixtures and durable
evidence with the records or code that depend on them. Store device-specific
procedures as self-contained PascalCase Markdown files in `.work/routines/`.
Keep recovery items in `.work/recover/<task>/` with their original paths and
restore steps, and temporary saved work in `.work/stashes/`. Keep secrets and
private workstation details out of shared records and logs.

## Application boundaries

The [browser audio decision](.work/decisions/0001-BrowserAudioProcessing.md)
defines the privacy and session boundaries. The
[static hosting decision](.work/decisions/0002-StaticSiteHosting.md) defines the
runtime boundary.

- `pages/index.vue` owns file selection, session state, preview, rendering, and cancellation.
- `utils/audio.ts` owns validation and audio calculations.
- `utils/audio-metadata.ts` owns cancellable metadata checks.
- `docker/nginx.conf` owns HTTP serving and the health endpoint.

Preserve the [supported audio limits](README.md#make-a-track), preview/export
parity, stereo channels, error recovery, and resource cleanup. Metadata reading
times out after 15 seconds, before full decoding. Cancellation discards late
results. Native decoding or rendering can finish before resources are released.

## Design and verification

Follow the [palette generation procedure](README.md#verify-and-build) when
changing colors. Inspect rendered UI changes at representative desktop and
mobile widths and with reduced motion when relevant.

Use the [local setup](README.md#local-development) and
[verification commands](README.md#verify-and-build) in the README. Run the
narrowest check that exercises the affected behavior and any required project
gates. Record what passed, what remains unverified, and any limit that affects
the next decision.

## Container validation and deployment

Use the [isolated container check](README.md#local-container-validation) for
changes to the image or Compose configuration. Follow the
[container deployment procedure](README.md#container-deployment) for authorized
releases.
