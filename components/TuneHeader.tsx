import { useEffect, useState } from "preact/hooks";
import { newRingtone, type Ringtone } from "../lib/rtttl.ts";
import { saveTone, storageError } from "../lib/storage.ts";
import { Dialog } from "./Dialog.tsx";
import { Icon } from "./Icon.tsx";
import { ToneLibrary } from "./ToneLibrary.tsx";

interface TuneHeaderProps {
	tune: Ringtone;
	count: number;
	steps: number;
	onLoad: (tune: Ringtone) => void;
	onRename: (tune: Ringtone) => void;
	onImport: () => void;
}

interface NameDialogProps {
	tune: Ringtone;
	saving: boolean;
	onConfirm: (tune: Ringtone) => void;
	onClose: () => void;
}

function NameDialog({ tune, saving, onConfirm, onClose }: NameDialogProps) {
	const [name, setName] = useState(tune.name);
	const [replace, setReplace] = useState(false);
	const [error, setError] = useState("");
	const action = saving ? "Save" : "Rename";

	function confirm() {
		const trimmed = name.trim();
		const next = trimmed === tune.name ? tune : { ...tune, name: trimmed };
		if (saving) {
			try {
				if (saveTone(localStorage, next, replace) === "exists") {
					setReplace(true);
					return;
				}
			} catch (error) {
				setError(storageError(error));
				return;
			}
		}
		onConfirm(next);
	}

	return (
		<Dialog title={`${action} ringtone`} onClose={onClose}>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					confirm();
				}}
			>
				<label class="field">
					Ringtone name
					<input
						type="text"
						required
						autoFocus
						value={name}
						onFocus={(e) => e.currentTarget.select()}
						onInput={(e) => {
							setName(e.currentTarget.value);
							setReplace(false);
							setError("");
						}}
					/>
				</label>
				{saving && <p class="storage-note">Save to your browser storage.</p>}
				{name.includes(":") && <p role="alert">Colons separate RTTTL sections and cannot be part of the name!</p>}
				{replace && !error && <p role="alert">A ringtone with this name already exists, click replace to overwrite it.</p>}
				{error && <p role="alert">{error}</p>}
				<div class="dialog-actions">
					<button type="button" class="button ghost" onClick={onClose}>Cancel</button>
					<button class="button primary" disabled={!name.trim() || name.includes(":")}>{replace ? "Replace" : action}</button>
				</div>
			</form>
		</Dialog>
	);
}

export function TuneHeader({ tune, count, steps, onLoad, onRename, onImport }: TuneHeaderProps) {
	const [dialog, setDialog] = useState<"examples" | "saved" | "save" | "rename" | null>(null);
	const [savedTune, setSavedTune] = useState<Ringtone | null>(null);
	const justSaved = savedTune === tune;

	useEffect(() => {
		if (!savedTune) return;
		const reset = setTimeout(() => setSavedTune(null), 2000);
		return () => clearTimeout(reset);
	}, [savedTune]);

	return (
		<header class="tune-header">
			<div class="tune-info">
				<h1>
					<button type="button" class="tune-name" title="Rename ringtone" onClick={() => setDialog("rename")}>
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
				<button type="button" class="button" onClick={() => setDialog("examples")}>
					<Icon name="library" /> Examples
				</button>
				<button type="button" class="button" onClick={onImport}>
					<Icon name="upload" /> Import
				</button>
				<button type="button" class="button" title="Load a ringtone from this browser" onClick={() => setDialog("saved")}>
					<Icon name="folder" /> Load
				</button>
				<button
					type="button"
					class="button primary"
					title={steps ? "Save in this browser" : "Add a note or rest before saving"}
					disabled={!steps}
					aria-live="polite"
					onClick={() => setDialog("save")}
				>
					<Icon name={justSaved ? "check" : "save"} /> {justSaved ? "Saved" : "Save"}
				</button>
			</div>
			{(dialog === "examples" || dialog === "saved") && (
				<ToneLibrary
					source={dialog}
					onClose={() => setDialog(null)}
					onLoad={(next) => {
						setDialog(null);
						onLoad(next);
					}}
				/>
			)}
			{(dialog === "save" || dialog === "rename") && (
				<NameDialog
					tune={tune}
					saving={dialog === "save"}
					onConfirm={(next) => {
						if (dialog === "save") setSavedTune(next);
						if (next !== tune) onRename(next);
						setDialog(null);
					}}
					onClose={() => setDialog(null)}
				/>
			)}
		</header>
	);
}
