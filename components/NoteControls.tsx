import { DURATIONS, frequency, OCTAVES, type Pitch, PITCHES, type Ringtone, type Step, stepSeconds } from "../lib/rtttl.ts";
import { Icon } from "./Icon.tsx";

interface DurationProps {
	value: Ringtone["duration"];
	onChange: (duration: Ringtone["duration"]) => void;
	label: string;
}

export function DurationButtons({ value, onChange, label }: DurationProps) {
	return (
		<div class="segments" role="group" aria-label={label}>
			{DURATIONS.map((duration) => (
				<button
					type="button"
					key={duration}
					aria-pressed={duration === value}
					onClick={() => onChange(duration)}
					title={`${label}: 1/${duration}`}
				>
					{duration === 1 ? "1" : `1/${duration}`}
				</button>
			))}
		</div>
	);
}

interface InspectorProps {
	tune: Ringtone;
	index: number;
	capacity: number;
	onChange: (index: number, step: Step) => void;
	onNavigate: (index: number) => void;
	onPreview: (pitch: Pitch, octave: Ringtone["octave"]) => void;
}

const keyboard = [...PITCHES].reverse();

export function NoteInspector({ tune, index, capacity, onChange, onNavigate, onPreview }: InspectorProps) {
	const step = tune.steps[index] ?? {};
	const octave = step.octave ?? tune.octave;
	const pitch = step.pitch === "p" ? undefined : step.pitch;
	const label = pitch ? pitch.toUpperCase() + octave : step.pitch === "p" ? "Rest" : "Empty";
	const update = (changes: Step) => onChange(index, { ...step, ...changes });
	return (
		<aside class="inspector" aria-label="Note inspector">
			<header>
				<h2>
					<Icon name="sliders" /> Inspector
				</h2>
				<div class="step-nav">
					<button type="button" class="icon-button" aria-label="Previous step" disabled={index === 0} onClick={() => onNavigate(index - 1)}>
						<Icon name="left" size={16} />
					</button>
					Step {String(index + 1).padStart(2, "0")}
					<button type="button" class="icon-button" aria-label="Next step" disabled={index === capacity - 1} onClick={() => onNavigate(index + 1)}>
						<Icon name="right" size={16} />
					</button>
				</div>
			</header>
			<div class="inspector-body">
				<div class="pitch-control">
					<div class="pitch-info">
						<strong>{label}</strong>
						<span>
							{pitch && `${Math.round(frequency(pitch, octave))} Hz · `}
							{Math.round(stepSeconds(tune, step) * 1000)} ms
						</span>
						<button
							type="button"
							class="icon-button"
							aria-label="Preview selected note"
							title="Preview selected note"
							disabled={!pitch}
							onClick={() => pitch && onPreview(pitch, octave)}
						>
							<Icon name="volume" />
						</button>
					</div>
					<div class="piano" role="group" aria-label="Pitch">
						{keyboard.map((key) => (
							<button
								type="button"
								key={key}
								class={key.includes("#") ? "black" : "white"}
								aria-label={`Set pitch ${key.toUpperCase()}`}
								aria-pressed={pitch === key}
								onClick={() => update({ pitch: key })}
							>
								{!key.includes("#") && key.toUpperCase()}
							</button>
						))}
					</div>
				</div>
				<div class="property">
					<div>
						Octave
						<button type="button" disabled={!step.octave} onClick={() => update({ octave: undefined })}>
							{step.octave ? "Use default" : "Default"}
						</button>
					</div>
					<div class="segments" role="group" aria-label="Note octave">
						{OCTAVES.map((value) => (
							<button type="button" key={value} aria-pressed={octave === value} onClick={() => update({ octave: value })}>
								{value}
							</button>
						))}
					</div>
				</div>
				<div class="property">
					<div>
						Duration
						<button type="button" disabled={!step.duration} onClick={() => update({ duration: undefined })}>
							{step.duration ? "Use default" : "Default"}
						</button>
					</div>
					<DurationButtons label="Note duration" value={step.duration ?? tune.duration} onChange={(duration) => update({ duration })} />
				</div>
				<div class="note-options">
					<label title="Make this step 50% longer">
						<input type="checkbox" role="switch" checked={step.dotted ?? false} onChange={(e) => update({ dotted: e.currentTarget.checked })} />
						Dotted
					</label>
					<label title="Insert a silent step">
						<input type="checkbox" role="switch" checked={step.pitch === "p"} onChange={(e) => update({ pitch: e.currentTarget.checked ? "p" : undefined })} />
						Rest
					</label>
					<button
						type="button"
						class="icon-button"
						title="Reset step"
						aria-label="Reset step"
						disabled={!step.pitch && !step.octave && !step.duration && !step.dotted}
						onClick={() => onChange(index, {})}
					>
						<Icon name="reset" size={17} />
					</button>
				</div>
			</div>
		</aside>
	);
}
