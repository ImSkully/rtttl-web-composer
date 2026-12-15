export const PITCHES = ["b", "a#", "a", "g#", "g", "f#", "f", "e", "d#", "d", "c#", "c"] as const;
export const DURATIONS = [1, 2, 4, 8, 16, 32] as const;
export const OCTAVES = [4, 5, 6, 7] as const;
export const TEMPOS = [5, 28, 31, 35, 40, 45, 50, 56, 63, 70, 80, 90, 100, 112, 125, 140, 160, 180, 200, 225, 250, 285, 320, 355, 400, 450, 500, 565, 635, 715, 800, 900];

export type Pitch = typeof PITCHES[number];
type Duration = typeof DURATIONS[number];
type Octave = typeof OCTAVES[number];

export interface Step {
	// An empty cell is only a rest between notes. An explicit "p" can also end a tune.
	pitch?: Pitch | "p";
	duration?: Duration;
	octave?: Octave;
	dotted?: boolean;
}

export interface Ringtone {
	name: string;
	duration: Duration;
	octave: Octave;
	bpm: number;
	steps: Step[];
}

export function newRingtone(): Ringtone {
	return { name: "Untitled", duration: 4, octave: 6, bpm: 63, steps: [] };
}

export function setStep(tune: Ringtone, index: number, step: Step): Ringtone {
	const steps = tune.steps.slice();
	while (steps.length <= index) steps.push({});
	steps[index] = step;
	while (steps.length) {
		const last = steps[steps.length - 1];
		if (last.pitch || last.duration || last.octave || last.dotted) break;
		steps.pop();
	}
	return { ...tune, steps };
}

export function sequence(tune: Ringtone): Step[] {
	return tune.steps.slice(0, tune.steps.findLastIndex((step) => step.pitch !== undefined) + 1);
}

export function serialize(tune: Ringtone): string {
	const notes = sequence(tune).map(({ pitch, duration, octave, dotted }) => {
		const note = pitch && pitch !== "p" ? pitch + (octave ?? "") : "p";
		return `${duration ?? ""}${note}${dotted ? "." : ""}`;
	});
	return `${tune.name}:d=${tune.duration},o=${tune.octave},b=${tune.bpm}:${notes.join(",")}`;
}

function readSetting<T extends number>(values: readonly T[], raw: string, label: string): T {
	const value = values.find((item) => item === Number(raw));
	if (value === undefined) throw new SyntaxError(`Invalid ${label}: "${raw}". Use ${values.join(", ")}.`);
	return value;
}

function parseStep(token: string, index: number): Step {
	// Some encoders put the dot before the octave (c.6) rather than after it (c6.).
	const match = /^(\d+)?([a-g]#?|p)(\.?)(\d?)(\.?)$/.exec(token);
	const pitch = match?.[2] === "p" ? "p" : PITCHES.find((note) => note === match?.[2]);
	if (!match || !pitch || (match[3] && match[5])) {
		throw new SyntaxError(`Invalid note at step ${index + 1}: "${token}". Use a note such as 8c#5 or p for a rest.`);
	}
	const step: Step = { pitch };
	if (match[1]) step.duration = readSetting(DURATIONS, match[1], `duration at step ${index + 1}`);
	if (match[4]) step.octave = readSetting(OCTAVES, match[4], `octave at step ${index + 1}`);
	if (match[3] || match[5]) step.dotted = true;
	return step;
}

export function nearestTempo(bpm: number): number {
	return TEMPOS.reduce((best, next) => Math.abs(bpm - next) < Math.abs(bpm - best) ? next : best);
}

export function parseRtttl(text: string): Ringtone {
	const parts = text.trim().split(":");
	if (parts.length !== 3 || !parts[0].trim()) throw new SyntaxError("Expected a ringtone name, settings and notes separated by colons.");
	const tune = newRingtone();
	tune.name = parts[0].trim();
	const settings = parts[1].toLowerCase().replace(/\s/g, "");
	for (const setting of settings ? settings.split(",") : []) {
		const match = /^([dob])=(\d+)$/.exec(setting);
		if (!match) throw new SyntaxError(`Invalid setting "${setting}". Use d for duration, o for octave and b for tempo.`);
		const [, key, value] = match;
		if (key === "d") tune.duration = readSetting(DURATIONS, value, "default duration");
		if (key === "o") tune.octave = readSetting(OCTAVES, value, "default octave");
		if (key === "b") {
			const bpm = Number(value);
			if (!Number.isFinite(bpm) || bpm <= 0) throw new SyntaxError("Tempo must be a positive number.");
			tune.bpm = nearestTempo(bpm);
		}
	}
	const notes = parts[2].toLowerCase().replace(/\s/g, "");
	if (!notes) throw new SyntaxError("Add at least one note after the second colon.");
	tune.steps = notes.split(/[,;]/).map(parseStep);
	return tune;
}

export function frequency(pitch: Pitch, octave: Octave): number {
	const semitones = PITCHES.indexOf("a") - PITCHES.indexOf(pitch);
	return 440 * 2 ** (octave - 4 + semitones / 12);
}

export interface Tone {
	start: number;
	hz: number;
	seconds: number;
}

export function stepSeconds(tune: Ringtone, step: Step): number {
	return 240 / tune.bpm / (step.duration ?? tune.duration) * (step.dotted ? 1.5 : 1);
}

export function score(tune: Ringtone): Tone[] {
	let start = 0;
	return sequence(tune).map((step) => {
		const { pitch, octave } = step;
		const hz = pitch && pitch !== "p" ? frequency(pitch, octave ?? tune.octave) : 0;
		const seconds = stepSeconds(tune, step);
		const tone = { start, hz, seconds };
		start += seconds;
		return tone;
	});
}

export function totalSeconds(tones: Tone[]): number {
	const last = tones.at(-1);
	return last ? last.start + last.seconds : 0;
}
