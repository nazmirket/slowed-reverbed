<template>
	<div class="site-frame">
		<main>
			<section class="hero" aria-labelledby="page-title">
				<div class="cover" :class="{ 'cover-playing': isPlaying }" aria-hidden="true">
					<img src="/nightscape.svg" width="720" height="336" alt="" />
				</div>
				<div class="hero-copy">
					<h1 id="page-title">Slowed <span>&amp; Reverbed</span></h1>
					<p class="hero-description">Slow down audio, add reverb, and export a WAV.</p>
				</div>
			</section>

			<section class="workbench" aria-labelledby="editor-title">
				<div class="deck-heading">
					<h2 id="editor-title">Audio editor</h2>
					<ol class="steps" aria-label="Editing steps">
						<li :aria-current="stage === 'source' ? 'step' : undefined"
							><span>01</span> Source</li
						>
						<li :aria-current="stage === 'effects' ? 'step' : undefined"
							><span>02</span> Effects</li
						>
						<li :aria-current="stage === 'output' ? 'step' : undefined"
							><span>03</span> Output</li
						>
					</ol>
				</div>

				<input
					ref="fileInput"
					class="visually-hidden"
					tabindex="-1"
					aria-label="Audio source file"
					type="file"
					:accept="AUDIO_FILE_ACCEPT"
					@change="handleFileChange"
				/>

				<div
					v-if="!file"
					class="source-empty"
					:class="{ 'is-dragging': isDragging }"
					@dragover.prevent="handleDragOver"
					@dragleave="handleDragLeave"
					@drop.prevent="handleDrop"
				>
					<div class="source-prompt">
						<svg class="source-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true">
							<path
								d="M5 15v2m5-5v8m6-13v18m6-14v10m5-6v2"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
							/>
						</svg>
						<div class="source-copy">
							<h3>Drop an audio file</h3>
							<p>MP3, WAV, M4A, FLAC, OGG, or WebM</p>
							<p>Max. 150 MiB, 20 minutes</p>
						</div>
					</div>
					<button
						ref="chooseButton"
						type="button"
						class="button button-primary"
						@click="fileInput?.click()"
					>
						Choose file <span aria-hidden="true">+</span>
					</button>
				</div>

				<template v-else>
					<div class="track-row">
						<div class="track-copy">
							<span class="label">Source track</span>
							<strong :title="file.name">{{ file.name }}</strong>
						</div>
						<button
							type="button"
							class="button button-secondary"
							:disabled="!!busy"
							@click="fileInput?.click()"
						>
							Change file
						</button>
					</div>

					<div v-if="!preview" class="effects">
						<div class="effects-controls">
							<div class="effect-control">
								<div class="effect-heading">
									<label for="slowdown">Slowdown</label>
									<output for="slowdown">{{ slowdown }}%</output>
								</div>
								<input
									id="slowdown"
									ref="slowdownInput"
									v-model.number="slowdown"
									type="range"
									:min="MIN_SLOWDOWN_PERCENT"
									:max="MAX_SLOWDOWN_PERCENT"
									:style="{
										'--range-fill': rangeFill(
											slowdown,
											MIN_SLOWDOWN_PERCENT,
											MAX_SLOWDOWN_PERCENT,
										),
									}"
									:disabled="!!busy"
								/>
								<p>{{ playbackRate }}&times; speed. Also lowers pitch.</p>
							</div>
							<div class="effect-control">
								<div class="effect-heading">
									<label for="reverb">Reverb mix</label>
									<output for="reverb">{{ reverb }}/10</output>
								</div>
								<input
									id="reverb"
									v-model.number="reverb"
									type="range"
									:min="MIN_REVERB_LEVEL"
									:max="MAX_REVERB_LEVEL"
									:style="{
										'--range-fill': rangeFill(reverb, MIN_REVERB_LEVEL, MAX_REVERB_LEVEL),
									}"
									:disabled="!!busy"
								/>
							</div>
						</div>
						<button
							ref="createButton"
							type="button"
							class="button button-primary"
							:disabled="!!busy"
							@click="convert"
						>
							Prepare preview <span aria-hidden="true">&rarr;</span>
						</button>
					</div>

					<div v-else class="output">
						<h3 class="output-title">
							<span
								class="playback-indicator"
								:class="{ 'is-playing': isPlaying }"
								aria-hidden="true"
							>
								<span></span><span></span><span></span>
							</span>
							Preview and export
						</h3>
						<p>{{ slowdown }}% slower · Reverb {{ reverb }}/10</p>
						<div class="output-actions">
							<button
								ref="playButton"
								type="button"
								class="button button-secondary"
								:disabled="!!busy"
								@click="togglePlayback"
							>
								<span v-if="isPlaying" aria-hidden="true">&#9632;</span>
								<span v-else aria-hidden="true">&#9654;</span>
								{{ isPlaying ? 'Stop preview' : 'Play preview' }}
							</button>
							<button
								ref="downloadButton"
								type="button"
								class="button button-primary"
								:disabled="!!busy"
								@click="download"
							>
								Download WAV <span aria-hidden="true">&darr;</span>
							</button>
							<button
								type="button"
								class="button button-text"
								:disabled="!!busy"
								@click="editEffects"
								>Edit effects</button
							>
							<button
								type="button"
								class="button button-text"
								:disabled="!!busy"
								@click="reset"
								>Start over</button
							>
						</div>
					</div>
				</template>

				<p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
				<div class="deck-footer">
					<p role="status"
						><span
							v-if="busy && !isCancelling"
							class="activity-dot"
							aria-hidden="true"
						></span
						>{{ statusMessage }}</p
					>
					<button
						v-if="busy"
						ref="cancelButton"
						type="button"
						class="button button-secondary"
						:disabled="isCancelling"
						@click="cancelOperation"
					>
						Cancel processing
					</button>
				</div>
			</section>
		</main>

		<footer class="site-footer">
			<p>Files stay on your device.</p>
			<a href="https://github.com/nazmirket/slowed-reverbed"
				>Source on GitHub <span aria-hidden="true">&nearr;</span></a
			>
		</footer>
	</div>
</template>

<script setup lang="ts">
import {
	computed,
	nextTick,
	onBeforeUnmount,
	ref,
	shallowRef,
	useTemplateRef,
	type Ref,
} from 'vue'
import {
	AUDIO_FILE_ACCEPT,
	DEFAULT_REVERB_LEVEL,
	DEFAULT_SLOWDOWN_PERCENT,
	MAX_REVERB_LEVEL,
	MAX_SLOWDOWN_PERCENT,
	MIN_REVERB_LEVEL,
	MIN_SLOWDOWN_PERCENT,
	getPlaybackRate,
	validateAudioFile,
} from '~/utils/audio'
import {
	AudioDurationError,
	exportWav,
	preparePreview,
	type AudioPreview,
} from '~/utils/audio-engine'

const fileInput = useTemplateRef('fileInput')
const chooseButton = useTemplateRef('chooseButton')
const slowdownInput = useTemplateRef('slowdownInput')
const createButton = useTemplateRef('createButton')
const playButton = useTemplateRef('playButton')
const downloadButton = useTemplateRef('downloadButton')
const cancelButton = useTemplateRef('cancelButton')

const file = shallowRef<File | null>(null)
const preview = shallowRef<AudioPreview | null>(null)
const slowdown = ref(DEFAULT_SLOWDOWN_PERCENT)
const playbackRate = computed(() => getPlaybackRate(slowdown.value).toFixed(2))
const reverb = ref(DEFAULT_REVERB_LEVEL)
const busy = ref<'prepare' | 'export' | null>(null)
const isPlaying = ref(false)
const isCancelling = ref(false)
const isDragging = ref(false)
const errorMessage = ref('')

let sourceUrl: string | undefined
let operation: AbortController | undefined
let disposed = false

const stage = computed(() =>
	preview.value ? 'output' : file.value ? 'effects' : 'source',
)
const statusMessage = computed(() => {
	if (isCancelling.value) return 'Cancelling processing…'
	if (busy.value === 'prepare') return 'Preparing preview…'
	if (busy.value === 'export') return 'Rendering WAV…'
	if (preview.value) return 'Preview ready.'
	return ''
})

function rangeFill(value: number, min: number, max: number) {
	return `${((value - min) / (max - min)) * 100}%`
}

function focusAfterUpdate(target: Readonly<Ref<HTMLElement | null>>) {
	const previousFocus = document.activeElement
	void nextTick(() => {
		if (
			document.activeElement === previousFocus ||
			document.activeElement === document.body
		)
			target.value?.focus()
	})
}

function releasePreview() {
	const current = preview.value
	preview.value = null
	isPlaying.value = false
	current?.dispose()
}

function releaseSource() {
	releasePreview()
	if (sourceUrl) URL.revokeObjectURL(sourceUrl)
	sourceUrl = undefined
	file.value = null
}

function handleFileChange(event: Event) {
	const input = event.target as HTMLInputElement
	const selectedFile = input.files?.[0]
	input.value = ''
	selectFile(selectedFile)
}

function handleDragOver(event: DragEvent) {
	if (!event.dataTransfer?.types.includes('Files')) return
	event.dataTransfer.dropEffect = 'copy'
	isDragging.value = true
}

function handleDragLeave(event: DragEvent) {
	const zone = event.currentTarget as HTMLElement
	if (!(event.relatedTarget instanceof Node) || !zone.contains(event.relatedTarget))
		isDragging.value = false
}

function handleDrop(event: DragEvent) {
	isDragging.value = false
	const files = event.dataTransfer?.files
	if (files && files.length > 1) {
		errorMessage.value = 'Choose one audio file at a time.'
		return
	}
	selectFile(files?.[0])
}

function selectFile(selectedFile: File | undefined) {
	if (!selectedFile || busy.value) return
	isDragging.value = false

	releaseSource()
	errorMessage.value = validateAudioFile(selectedFile) ?? ''
	if (errorMessage.value) {
		focusAfterUpdate(chooseButton)
		return
	}
	sourceUrl = URL.createObjectURL(selectedFile)
	file.value = selectedFile
	focusAfterUpdate(slowdownInput)
}

async function runOperation(
	kind: NonNullable<typeof busy.value>,
	work: (signal: AbortSignal) => Promise<void>,
) {
	const controller = new AbortController()
	operation = controller
	busy.value = kind
	errorMessage.value = ''
	focusAfterUpdate(cancelButton)
	try {
		await work(controller.signal)
	} catch (error) {
		if (!controller.signal.aborted) {
			errorMessage.value =
				error instanceof AudioDurationError
					? error.message
					: kind === 'prepare'
						? 'The audio could not be prepared. Try another supported file.'
						: 'The WAV could not be rendered. Try a shorter audio file.'
		}
	} finally {
		const restoreFocus =
			document.activeElement === cancelButton.value ||
			document.activeElement === document.body
		operation = undefined
		busy.value = null
		isCancelling.value = false
		if (!disposed && restoreFocus) {
			const button =
				kind === 'export' ? downloadButton : preview.value ? playButton : createButton
			focusAfterUpdate(button)
		}
	}
}

function cancelOperation() {
	isCancelling.value = true
	operation?.abort()
}

async function convert() {
	const url = sourceUrl
	if (busy.value || !url) return
	await runOperation('prepare', async signal => {
		preview.value = await preparePreview(
			url,
			slowdown.value,
			reverb.value,
			signal,
			() => {
				isPlaying.value = false
			},
		)
	})
}

async function togglePlayback() {
	const current = preview.value
	if (!current || busy.value) return
	errorMessage.value = ''
	try {
		if (isPlaying.value) {
			current.player.stop()
			isPlaying.value = false
			return
		}
		await current.resumeContext()
		if (disposed || preview.value !== current || busy.value || isPlaying.value) return
		current.player.start()
		isPlaying.value = true
	} catch {
		if (preview.value === current)
			errorMessage.value = 'Preview could not start in this browser.'
	}
}

async function download() {
	const current = preview.value
	const filename = file.value?.name
	if (busy.value || !current || !filename) return
	await runOperation('export', signal => {
		current.player.stop()
		isPlaying.value = false
		return exportWav(current, filename, signal)
	})
}

function editEffects() {
	releasePreview()
	errorMessage.value = ''
	focusAfterUpdate(slowdownInput)
}

function reset() {
	releaseSource()
	errorMessage.value = ''
	slowdown.value = DEFAULT_SLOWDOWN_PERCENT
	reverb.value = DEFAULT_REVERB_LEVEL
	focusAfterUpdate(chooseButton)
}

onBeforeUnmount(() => {
	disposed = true
	operation?.abort()
	releaseSource()
})
</script>
