import { useEffect, useLayoutEffect, useMemo, useState } from "preact/hooks";
import { RtttlEditor, RtttlOutput } from "../components/RtttlOutput.tsx";
import { Sequencer } from "../components/Sequencer.tsx";
import { Transport } from "../components/Transport.tsx";
import { TuneHeader } from "../components/TuneHeader.tsx";
import { EXAMPLES } from "../lib/examples.ts";
import { Player } from "../lib/player.ts";
import { DURATIONS, frequency, OCTAVES, parseRtttl, type Pitch, type Ringtone, score, serialize, setStep, type Step, stepSeconds, TEMPOS } from "../lib/rtttl.ts";

export default function Composer() {
	const [history, setHistory] = useState(() => [parseRtttl(EXAMPLES[0])]);
	const [current, setCurrent] = useState(0);
	const [position, setPosition] = useState(0);
	const [editor, setEditor] = useState<string | null>(null);
	const [player] = useState(() => new Player());
	const tune = history[current];
	const tones = useMemo(() => score(tune), [tune]);
	const text = useMemo(() => serialize(tune), [tune]);

	useEffect(() => () => player.dispose(), [player]);

	function navigate(index: number) {
		player.stop();
		setPosition(index);
	}

	function commit(next: Ringtone, index = position) {
		navigate(index);
		setHistory([...history.slice(0, current + 1), next]);
		setCurrent(current + 1);
	}

	function load(next: Ringtone) {
		commit(next, 0);
		setEditor(null);
	}

	function restore(index: number) {
		if (!history[index]) return;
		player.stop();
		setCurrent(index);
	}

	function preview(pitch: Pitch, step?: Step) {
		player.preview(frequency(pitch, step?.octave ?? tune.octave), step && stepSeconds(tune, step));
	}

	function changeStep(index: number, step: Step) {
		commit(setStep(tune, index, step), index);
		if (step.pitch && step.pitch !== "p") preview(step.pitch, step);
	}

	useLayoutEffect(() => {
		function shortcut(event: KeyboardEvent) {
			const target = event.target;
			if (event.altKey || event.defaultPrevented || document.querySelector("dialog[open]")) return;
			if (target instanceof HTMLElement && (target.isContentEditable || target.matches("input, select, textarea"))) return;
			const key = event.key.toLowerCase();
			if (event.ctrlKey || event.metaKey) {
				if (key !== "z" && key !== "y") return;
				event.preventDefault();
				restore(current + (event.shiftKey || key === "y" ? 1 : -1));
			} else if (key === " ") {
				if (target instanceof HTMLButtonElement && !target.classList.contains("pad")) return;
				event.preventDefault();
				if (event.repeat) return;
				if (player.playing.value) player.stop();
				else player.toggle(tones);
			} else if (key === "o") {
				commit({ ...tune, octave: OCTAVES[(OCTAVES.indexOf(tune.octave) + 1) % OCTAVES.length] });
			} else if (key === "d") {
				commit({ ...tune, duration: DURATIONS[(DURATIONS.indexOf(tune.duration) + 1) % DURATIONS.length] });
			} else if (key === "v" || key === "b") {
				const bpm = TEMPOS[TEMPOS.indexOf(tune.bpm) + (key === "b" ? 1 : -1)];
				if (bpm) commit({ ...tune, bpm });
			}
		}
		document.addEventListener("keydown", shortcut);
		return () => document.removeEventListener("keydown", shortcut);
	});

	return (
		<div class="composer">
			<TuneHeader
				tune={tune}
				count={tones.filter((tone) => tone.hz).length}
				steps={tones.length}
				onLoad={load}
				onImport={() => setEditor("")}
				onRename={commit}
			/>
			<section class="sequencer" aria-label="Sequencer">
				<Transport
					tones={tones}
					bpm={tune.bpm}
					player={player}
					onTempo={(bpm) => {
						if (bpm !== tune.bpm) commit({ ...tune, bpm });
					}}
				/>
				{player.error.value && <p role="alert">{player.error.value}</p>}
				<Sequencer
					tune={tune}
					playhead={player.step.value}
					position={position}
					onNavigate={navigate}
					onPreview={preview}
					onDefaults={(settings) => commit({ ...tune, ...settings })}
					onChange={changeStep}
					onClear={() => commit({ ...tune, steps: [] }, 0)}
					onUndo={current > 0 ? () => restore(current - 1) : undefined}
					onRedo={current < history.length - 1 ? () => restore(current + 1) : undefined}
				/>
			</section>
			<RtttlOutput key={text} value={text} tones={tones} onEdit={() => setEditor(text)} />
			{editor !== null && <RtttlEditor initial={editor} onLoad={load} onClose={() => setEditor(null)} />}
		</div>
	);
}
