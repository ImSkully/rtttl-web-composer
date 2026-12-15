import { useState } from "preact/hooks";
import { EXAMPLES } from "../lib/examples.ts";
import { newRingtone, parseRtttl, type Ringtone } from "../lib/rtttl.ts";
import { Dialog } from "./Dialog.tsx";
import { Icon } from "./Icon.tsx";

interface TuneHeaderProps {
	tune: Ringtone;
	count: number;
	steps: number;
	onLoad: (tune: Ringtone) => void;
	onRename: (name: string) => void;
	onImport: () => void;
}

function ExampleLibrary({ onLoad, onClose }: { onLoad: (tune: Ringtone) => void; onClose: () => void }) {
	const [query, setQuery] = useState("");
	const examples = EXAMPLES.map(parseRtttl).filter((tune) => tune.name.toLowerCase().includes(query.trim().toLowerCase()));
	return (
		<Dialog title="Example ringtones" onClose={onClose}>
			<label class="field">
				<input type="search" autoFocus placeholder="Find a ringtone" aria-label="Find a ringtone" value={query} onInput={(e) => setQuery(e.currentTarget.value)} />
			</label>
			<div class="example-list">
				{examples.map((tune) => (
					<button type="button" key={tune.name} onClick={() => onLoad(tune)}>
						{tune.name}
						<span>{tune.bpm} BPM</span>
						<Icon name="right" size={16} />
					</button>
				))}
				{!examples.length && <p role="status">No matching ringtones.</p>}
			</div>
		</Dialog>
	);
}

export function TuneHeader({ tune, count, steps, onLoad, onRename, onImport }: TuneHeaderProps) {
	const [renaming, setRenaming] = useState(false);
	const [examples, setExamples] = useState(false);
	const [name, setName] = useState("");
	return (
		<header class="tune-header">
			<div class="tune-info">
				<h1>
					<button
						type="button"
						class="tune-name"
						title="Rename ringtone"
						onClick={() => {
							setName(tune.name);
							setRenaming(true);
						}}
					>
						<span>{tune.name}</span>
						<Icon name="edit" size={17} />
					</button>
				</h1>
				<div class="tune-meta">
					<Icon name="note" size={15} />
					{count} {count === 1 ? "note" : "notes"}
					<span aria-hidden="true">&middot;</span>
					{steps} {steps === 1 ? "step" : "steps"}
				</div>
			</div>
			<div class="tune-actions">
				<button type="button" class="button ghost" onClick={() => onLoad(newRingtone())} title="Start a blank ringtone">
					<Icon name="plus" /> New
				</button>
				<button type="button" class="button" onClick={() => setExamples(true)}>
					<Icon name="library" /> Examples
				</button>
				<button type="button" class="button" onClick={onImport}>
					<Icon name="upload" /> Import
				</button>
			</div>
			{examples && (
				<ExampleLibrary
					onClose={() => setExamples(false)}
					onLoad={(example) => {
						setExamples(false);
						onLoad(example);
					}}
				/>
			)}
			{renaming && (
				<Dialog title="Rename ringtone" onClose={() => setRenaming(false)}>
					<form
						onSubmit={(e) => {
							e.preventDefault();
							onRename(name.trim());
							setRenaming(false);
						}}
					>
						<label class="field">
							Ringtone name
							<input
								type="text"
								required
								pattern="[^:]*\S[^:]*"
								title="Use a name without colons."
								autoFocus
								value={name}
								onFocus={(e) => e.currentTarget.select()}
								onInput={(e) => setName(e.currentTarget.value)}
							/>
						</label>
						{name.includes(":") && <p role="alert">Colons separate RTTTL sections and cannot be part of the name.</p>}
						<div class="dialog-actions">
							<button type="button" class="button ghost" onClick={() => setRenaming(false)}>Cancel</button>
							<button class="button primary" disabled={!name.trim() || name.includes(":")}>Rename</button>
						</div>
					</form>
				</Dialog>
			)}
		</header>
	);
}
