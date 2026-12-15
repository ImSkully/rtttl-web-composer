import type { JSX } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { OCTAVES, type Pitch, PITCHES, type Ringtone, type Step } from "../lib/rtttl.ts";
import { Icon } from "./Icon.tsx";
import { DurationButtons, NoteInspector } from "./NoteControls.tsx";

interface SequencerProps {
	tune: Ringtone;
	playhead: number | null;
	position: number;
	onNavigate: (position: number) => void;
	onPreview: (pitch: Pitch, step?: Step) => void;
	onDefaults: (settings: Partial<Ringtone>) => void;
	onChange: (index: number, step: Step) => void;
	onClear: () => void;
	onUndo?: () => void;
	onRedo?: () => void;
}

function usePageSize() {
	const [size, setSize] = useState(16);
	useEffect(() => {
		const compact = matchMedia("(max-width: 720px)");
		const resize = () => setSize(compact.matches ? 8 : 16);
		resize();
		compact.addEventListener("change", resize);
		return () => compact.removeEventListener("change", resize);
	}, []);
	return size;
}

export function Sequencer({ tune, playhead, position, onNavigate, onPreview, onDefaults, onChange, onClear, onUndo, onRedo }: SequencerProps) {
	const pageSize = usePageSize();
	const capacity = Math.max(64, Math.ceil(tune.steps.length / 16) * 16);
	const selectedStep = Math.min(position, capacity - 1);
	const start = Math.floor((playhead ?? selectedStep) / pageSize) * pageSize;
	const columns = Array.from({ length: pageSize }, (_, i) => start + i);
	const octave = OCTAVES.indexOf(tune.octave);
	const [cursor, setCursor] = useState(0);
	const cells = useRef<(HTMLButtonElement | null)[]>([]);

	function move(e: JSX.TargetedKeyboardEvent<HTMLButtonElement>, column: number, row: number) {
		if (e.key === "ArrowLeft") column--;
		else if (e.key === "ArrowRight") column++;
		else if (e.key === "ArrowUp") row--;
		else if (e.key === "ArrowDown") row++;
		else return;
		e.preventDefault();
		if (column >= 0 && column < pageSize && row >= 0 && row < PITCHES.length) {
			cells.current[column * PITCHES.length + row]?.focus();
		}
	}

	return (
		<div class="workspace">
			<div class="roll">
				<header class="roll-controls">
					<div class="defaults" role="group" aria-label="Ringtone defaults">
						<div class="octave" title="Default octave (O)">
							Octave
							<div class="stepper">
								<button type="button" aria-label="Decrease octave" disabled={octave === 0} onClick={() => onDefaults({ octave: OCTAVES[octave - 1] })}>
									<Icon name="minus" size={14} />
								</button>
								<output id="octave-selector">{tune.octave}</output>
								<button
									type="button"
									aria-label="Increase octave"
									disabled={octave === OCTAVES.length - 1}
									onClick={() => onDefaults({ octave: OCTAVES[octave + 1] })}
								>
									<Icon name="plus" size={14} />
								</button>
							</div>
						</div>
						<div class="duration" title="Default duration (D)">
							Duration
							<DurationButtons label="Default duration" value={tune.duration} onChange={(duration) => onDefaults({ duration })} />
						</div>
					</div>
					<div class="edit-actions">
						<button type="button" class="icon-button" aria-label="Undo" title="Undo" onClick={onUndo} disabled={!onUndo}>
							<Icon name="undo" />
						</button>
						<button type="button" class="icon-button" aria-label="Redo" title="Redo" onClick={onRedo} disabled={!onRedo}>
							<Icon name="redo" />
						</button>
						<span class="divider" />
						<button type="button" class="icon-button" aria-label="Clear" title="Clear all steps" onClick={onClear} disabled={!tune.steps.length}>
							<Icon name="trash" size={17} />
						</button>
					</div>
				</header>
				<div class="matrix" role="group" aria-label="Note grid">
					<div class="lane keys">
						<Icon name="piano" size={19} />
						{PITCHES.map((pitch) => (
							<button
								type="button"
								key={pitch}
								class={pitch.includes("#") ? "sharp" : ""}
								onClick={() => onPreview(pitch)}
								title={`Preview ${pitch.toUpperCase()}${tune.octave}`}
								aria-label={`Preview ${pitch.toUpperCase()}${tune.octave}`}
							>
								{pitch.toUpperCase()}
							</button>
						))}
					</div>
					{columns.map((index, column) => {
						const step = tune.steps[index] ?? {};
						const custom = step.duration || step.octave || step.dotted || step.pitch === "p";
						return (
							<div class={`lane notes${index === selectedStep ? " selected" : ""}${index === playhead ? " playing" : ""}`} key={column}>
								<button
									type="button"
									class={`step-number${custom ? " custom" : ""}`}
									aria-label={`Edit step ${index + 1}`}
									title={`Edit step ${index + 1}`}
									aria-pressed={index === selectedStep}
									onClick={() => onNavigate(index)}
								>
									{String(index + 1).padStart(2, "0")}
								</button>
								{PITCHES.map((pitch, row) => {
									const cell = column * PITCHES.length + row;
									const selected = step.pitch === pitch;
									const label = pitch.toUpperCase() + (step.octave ?? tune.octave);
									return (
										<button
											type="button"
											key={pitch}
											ref={(node) => {
												cells.current[cell] = node;
											}}
											class={`pad${pitch.includes("#") ? " sharp" : ""}`}
											aria-pressed={selected}
											aria-label={`${label}, step ${index + 1}`}
											title={`${label} · Step ${index + 1} · 1/${step.duration ?? tune.duration}${step.dotted ? " dotted" : ""}`}
											tabIndex={cell === cursor % (pageSize * PITCHES.length) ? 0 : -1}
											onFocus={() => setCursor(cell)}
											onKeyDown={(e) => move(e, column, row)}
											onClick={() => onChange(index, { ...step, pitch: selected ? undefined : pitch })}
											onContextMenu={(e) => {
												e.preventDefault();
												onNavigate(index);
											}}
										>
											{selected && <span>{label}{step.dotted ? "." : ""}</span>}
										</button>
									);
								})}
							</div>
						);
					})}
				</div>
				<div class="grid-toolbar">
					<div class="pagination">
						<button
							type="button"
							class="icon-button"
							aria-label="Previous steps"
							disabled={start === 0}
							onClick={() => onNavigate(start - pageSize)}
						>
							<Icon name="left" />
						</button>
						<span>
							<span class="steps-label">Steps</span> <strong>{start + 1}&ndash;{start + pageSize}</strong> / {capacity}
						</span>
						<button
							type="button"
							class="icon-button"
							aria-label="Next steps"
							disabled={start + pageSize >= capacity}
							onClick={() => onNavigate(start + pageSize)}
						>
							<Icon name="right" />
						</button>
					</div>
				</div>
			</div>
			<NoteInspector tune={tune} index={selectedStep} capacity={capacity} onChange={onChange} onPreview={onPreview} onNavigate={onNavigate} />
		</div>
	);
}
