/// <reference lib="dom" />

import { signal } from "@preact/signals";
import { type Tone, totalSeconds } from "./rtttl.ts";

function scheduleTones(tones: Tone[], output: AudioNode, start = 0, offset = 0) {
	const context = output.context;
	const oscillator = context.createOscillator();
	const envelope = context.createGain();
	oscillator.connect(envelope).connect(output);
	envelope.gain.value = 0;
	const origin = start - offset;
	const length = totalSeconds(tones);
	const first = tones.findLastIndex((tone) => tone.start <= offset);

	for (let i = first; i < tones.length; i++) {
		const tone = tones[i];
		if (!tone.hz) continue;
		// Seeking can leave just a fraction of the first note to play.
		const from = Math.max(start, origin + tone.start);
		const to = origin + tone.start + tone.seconds;
		const edge = Math.min(0.008, (to - from) / 5);
		oscillator.frequency.setValueAtTime(tone.hz, from);
		envelope.gain.setValueAtTime(0, from);
		envelope.gain.linearRampToValueAtTime(1, from + edge);
		envelope.gain.setValueAtTime(1, to - edge * 2);
		envelope.gain.linearRampToValueAtTime(0, to - edge);
	}
	oscillator.start(start);
	oscillator.stop(origin + length);
	return { oscillator, origin, length, first };
}

export async function renderTones(tones: Tone[], sampleRate: number): Promise<Float32Array> {
	if (!tones.some((tone) => tone.hz)) throw new RangeError("Add a note before downloading audio.");
	if (typeof OfflineAudioContext === "undefined") throw new DOMException("This browser does not support offline audio rendering.", "NotSupportedError");

	const frames = Math.round(totalSeconds(tones) * sampleRate);
	const context = new OfflineAudioContext(1, frames, sampleRate);
	scheduleTones(tones, context.destination);
	const buffer = await context.startRendering();
	return buffer.getChannelData(0);
}

export class Player {
	readonly playing = signal(false);
	readonly previewing = signal(false);
	readonly loop = signal(false);
	readonly time = signal(0);
	readonly step = signal<number | null>(null);
	readonly volume = signal(20);
	readonly error = signal("");

	private context?: AudioContext;
	private output?: GainNode;
	private oscillator?: OscillatorNode;
	private frame = 0;
	private previousVolume = 20;

	setVolume(percent: number) {
		if (percent > 0) this.previousVolume = percent;
		this.volume.value = percent;
		if (this.output) this.output.gain.value = percent / 100;
	}

	toggleMute() {
		this.setVolume(this.volume.value ? 0 : this.previousVolume);
	}

	preview(hz: number, seconds = 0.18) {
		this.stop();
		this.schedule([{ start: 0, hz, seconds }], true);
	}

	toggle(tones: Tone[]) {
		if (this.playing.value) this.pause();
		else if (tones.length) this.schedule(tones);
	}

	seek(tones: Tone[], seconds: number) {
		if (this.previewing.value) this.pause();
		if (seconds >= totalSeconds(tones)) {
			this.stop();
			return;
		}
		this.time.value = seconds;
		this.step.value = tones.findLastIndex((tone) => tone.start <= seconds);
		if (this.playing.value) this.schedule(tones);
	}

	private schedule(tones: Tone[], preview = false) {
		this.pause();
		if (typeof AudioContext === "undefined") {
			this.error.value = "Playback requires a browser with Web Audio support.";
			return;
		}

		// Audio must be initialized by a user gesture, not during server rendering.
		const context = this.context ??= new AudioContext();
		this.error.value = "";
		if (!this.output) {
			this.output = context.createGain();
			this.output.gain.value = this.volume.value / 100;
			this.output.connect(context.destination);
		}
		if (context.state === "suspended") {
			context.resume().catch((error: DOMException) => {
				this.stop();
				this.error.value = `Could not resume audio: ${error.message}`;
			});
		}

		const offset = this.time.value;
		const { oscillator, origin, length, first } = scheduleTones(tones, this.output, context.currentTime + 0.01, offset);
		this.oscillator = oscillator;
		oscillator.onended = () => {
			this.oscillator = undefined;
			oscillator.disconnect();
			this.stop();
			if (this.loop.value && !preview) this.schedule(tones);
		};
		if (preview) {
			this.previewing.value = true;
			return;
		}
		this.playing.value = true;
		let index = first;
		const follow = () => {
			const time = Math.min(length, Math.max(offset, context.currentTime - origin));
			while (index + 1 < tones.length && time >= tones[index + 1].start) index++;
			this.step.value = index;
			this.time.value = time;
			this.frame = requestAnimationFrame(follow);
		};
		follow();
	}

	private pause() {
		cancelAnimationFrame(this.frame);
		if (this.oscillator) {
			this.oscillator.onended = null;
			this.oscillator.stop();
			this.oscillator.disconnect();
			this.oscillator = undefined;
		}
		this.playing.value = false;
		this.previewing.value = false;
	}

	stop() {
		this.pause();
		this.step.value = null;
		this.time.value = 0;
	}

	dispose() {
		this.stop();
		this.context?.close();
	}
}
