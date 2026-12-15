import { useMemo, useState } from "preact/hooks";
import type { Player } from "../lib/player.ts";
import { nearestTempo, TEMPOS, type Tone, totalSeconds } from "../lib/rtttl.ts";
import { Icon } from "./Icon.tsx";

function clock(seconds: number) {
	const ticks = Math.round(seconds * 100);
	const twoDigits = (value: number) => String(value).padStart(2, "0");
	return `${twoDigits(Math.floor(ticks / 6000))}:${twoDigits(Math.floor(ticks / 100) % 60)}.${twoDigits(ticks % 100)}`;
}

function waveform(tones: Tone[]) {
	const length = totalSeconds(tones);
	let index = 0;
	let path = "";
	// Sample the sine tones at evenly spaced times, leaving rests on the center line.
	for (let x = 2; x < 480; x += 4) {
		const time = length * x / 480;
		while (index + 1 < tones.length && tones[index + 1].start <= time) index++;
		const tone = tones[index];
		const amplitude = tone?.hz ? 3 + 13 * Math.abs(Math.sin(2 * Math.PI * tone.hz * (time - tone.start))) : 0;
		const height = Math.round(amplitude);
		path += `M${x} ${18 - height}V${18 + height}`;
	}
	return path;
}

function Timeline({ player, tones }: { player: Player; tones: Tone[] }) {
	const path = useMemo(() => waveform(tones), [tones]);
	const length = totalSeconds(tones);
	const time = player.time.value;
	const progress = length ? 100 * time / length : 0;
	return (
		<div class="timeline">
			<div class="clock">
				{clock(time)} <span>/ {clock(length)}</span>
			</div>
			<div class="scrubber" style={{ "--progress": `${progress}%` }}>
				<svg viewBox="0 0 480 36" preserveAspectRatio="none" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
					<path d={path} />
					<path d={path} class="elapsed" />
				</svg>
				<input
					type="range"
					min="0"
					max={length}
					value={time}
					step="0.01"
					aria-label="Playback position"
					aria-valuetext={`${clock(time)} of ${clock(length)}`}
					disabled={!tones.length}
					onInput={(e) => player.seek(tones, e.currentTarget.valueAsNumber)}
				/>
			</div>
		</div>
	);
}

interface TempoProps {
	bpm: number;
	onTempo: (bpm: number) => void;
}

function Tempo({ bpm, onTempo }: TempoProps) {
	const index = TEMPOS.indexOf(bpm);
	const [draft, setDraft] = useState<string | null>(null);
	return (
		<div class="tempo stepper" title="Type a BPM to use the closest RTTTL tempo, or step through values with V / B">
			<button type="button" aria-label="Decrease tempo" disabled={index === 0} onClick={() => onTempo(TEMPOS[index - 1])}>
				<Icon name="minus" size={15} />
			</button>
			<label>
				<input
					type="number"
					aria-label="Tempo in BPM"
					inputMode="numeric"
					min={TEMPOS[0]}
					max={TEMPOS.at(-1)}
					required
					value={draft ?? bpm}
					onInput={(e) => setDraft(e.currentTarget.value)}
					onFocus={(e) => e.currentTarget.select()}
					onKeyDown={(e) => {
						if (e.key === "ArrowUp" || e.key === "ArrowDown") {
							e.preventDefault();
							const next = TEMPOS[index + (e.key === "ArrowUp" ? 1 : -1)];
							if (next) {
								setDraft(null);
								onTempo(next);
							}
						}
						if (e.key === "Enter") e.currentTarget.blur();
						if (e.key === "Escape") {
							e.currentTarget.value = String(bpm);
							e.currentTarget.blur();
						}
					}}
					onBlur={(e) => {
						const field = e.currentTarget;
						if (field.reportValidity()) onTempo(nearestTempo(field.valueAsNumber));
						setDraft(null);
					}}
				/>
				BPM
			</label>
			<button type="button" aria-label="Increase tempo" disabled={index === TEMPOS.length - 1} onClick={() => onTempo(TEMPOS[index + 1])}>
				<Icon name="plus" size={15} />
			</button>
			<input
				type="range"
				id="bpm-slider"
				min="0"
				max={TEMPOS.length - 1}
				value={index}
				aria-label="Tempo"
				aria-valuetext={`${bpm} BPM`}
				style={{ "--fill": `${100 * index / (TEMPOS.length - 1)}%` }}
				onInput={(e) => onTempo(TEMPOS[e.currentTarget.valueAsNumber])}
			/>
		</div>
	);
}

interface TransportProps extends TempoProps {
	player: Player;
	tones: Tone[];
}

export function Transport({ player, tones, bpm, onTempo }: TransportProps) {
	const playing = player.playing.value;
	const volume = player.volume.value;
	return (
		<div class="transport" role="group" aria-label="Playback">
			<div class="playback">
				<button
					type="button"
					class="icon-button play"
					aria-label={playing ? "Pause" : "Play"}
					disabled={!tones.length}
					onClick={() => player.toggle(tones)}
					title={playing ? "Pause" : "Play"}
				>
					<Icon name={playing ? "pause" : "play"} size={20} />
				</button>
				<button
					type="button"
					class="icon-button"
					aria-label="Stop"
					title="Stop"
					disabled={player.step.value === null && !player.previewing.value}
					onClick={() => player.stop()}
				>
					<Icon name="stop" size={19} />
				</button>
				<button
					type="button"
					class="icon-button"
					aria-label="Loop playback"
					title="Loop playback"
					aria-pressed={player.loop.value}
					onClick={() => player.loop.value = !player.loop.value}
				>
					<Icon name="repeat" size={19} />
				</button>
			</div>
			<Timeline player={player} tones={tones} />
			<Tempo bpm={bpm} onTempo={onTempo} />
			<div class="volume">
				<button type="button" class="icon-button" aria-label={volume ? "Mute" : "Unmute"} title={volume ? "Mute" : "Unmute"} onClick={() => player.toggleMute()}>
					<Icon name={volume ? "volume" : "mute"} size={20} />
				</button>
				<input
					type="range"
					id="volume"
					aria-label="Volume"
					aria-valuetext={`${volume}%`}
					min="0"
					max="100"
					value={volume}
					style={{ "--fill": `${volume}%` }}
					onInput={(e) => player.setVolume(e.currentTarget.valueAsNumber)}
				/>
				<output for="volume">{volume}%</output>
			</div>
		</div>
	);
}
