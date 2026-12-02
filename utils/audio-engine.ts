import type { OfflineContext, Player, Reverb } from 'tone'
import {
	REVERB_DECAY_SECONDS,
	REVERB_PREDELAY_SECONDS,
	getDownloadFileName,
	getPlaybackRate,
	getRenderDuration,
	getWetMix,
	validateAudioDuration,
} from './audio'
import { readAudioDuration } from './audio-metadata'

type Tone = typeof import('tone')

export interface AudioPreview {
	player: Player
	reverb: Reverb
	resumeContext: () => Promise<void>
	dispose: () => void
}

export class AudioDurationError extends Error {}

function checkDuration(duration: number) {
	const error = validateAudioDuration(duration)
	if (error) throw new AudioDurationError(error)
}

function connectReverb(tone: Tone, player: Player, wet: number) {
	const reverb = new tone.Reverb({
		context: player.context,
		decay: REVERB_DECAY_SECONDS,
		preDelay: REVERB_PREDELAY_SECONDS,
		wet,
	})
	player.connect(reverb.toDestination())
	return reverb
}

export async function preparePreview(
	url: string,
	slowdown: number,
	reverbLevel: number,
	signal: AbortSignal,
	onStop: () => void,
): Promise<AudioPreview> {
	checkDuration(await readAudioDuration(url, signal))
	const tone = await import('tone')
	signal.throwIfAborted()
	await tone.start()
	signal.throwIfAborted()
	const player = new tone.Player()
	let reverb: Reverb | undefined
	try {
		await player.load(url)
		signal.throwIfAborted()
		checkDuration(player.buffer.duration)
		player.playbackRate = getPlaybackRate(slowdown)
		reverb = connectReverb(tone, player, getWetMix(reverbLevel))
		await reverb.ready
		signal.throwIfAborted()
		player.onstop = onStop
		return {
			player,
			reverb,
			resumeContext: tone.start,
			dispose() {
				player.onstop = () => {}
				player.stop()
				player.dispose()
				reverb?.dispose()
			},
		}
	} catch (error) {
		player.dispose()
		reverb?.dispose()
		throw error
	}
}

export async function exportWav(
	preview: AudioPreview,
	sourceName: string,
	signal: AbortSignal,
) {
	const source = preview.player.buffer.get()
	if (!source) throw new Error('No decoded audio')
	const playbackRate = preview.player.playbackRate
	const wet = preview.reverb.wet.value
	const [tone, { default: encodeWav }] = await Promise.all([
		import('tone'),
		import('audiobuffer-to-wav'),
	])
	signal.throwIfAborted()

	// An explicit offline context keeps rendering independent of the live preview.
	const context: OfflineContext = new tone.OfflineContext(
		source.numberOfChannels,
		getRenderDuration(source.duration, playbackRate),
		source.sampleRate,
	)
	let player: Player | undefined
	let reverb: Reverb | undefined
	try {
		player = new tone.Player({ context, url: source, playbackRate })
		reverb = connectReverb(tone, player, wet)
		await reverb.ready
		signal.throwIfAborted()
		player.start(0)
		const rendered = await context.render()
		signal.throwIfAborted()
		const audio = rendered.get()
		if (!audio) throw new Error('No rendered audio')
		const url = URL.createObjectURL(new Blob([encodeWav(audio)], { type: 'audio/wav' }))
		try {
			const link = document.createElement('a')
			link.href = url
			link.download = getDownloadFileName(sourceName)
			link.click()
		} finally {
			// Let the browser consume the download before revoking the URL.
			setTimeout(() => URL.revokeObjectURL(url), 0)
		}
	} finally {
		player?.dispose()
		reverb?.dispose()
		context.dispose()
	}
}
