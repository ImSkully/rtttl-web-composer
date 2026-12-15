import { useEffect, useState } from "preact/hooks";
import { EXAMPLES } from "../lib/examples.ts";
import { parseRtttl, type Ringtone } from "../lib/rtttl.ts";
import { deleteTone, loadTone, savedToneNames, storageError } from "../lib/storage.ts";
import { Dialog } from "./Dialog.tsx";
import { Icon } from "./Icon.tsx";

interface ToneLibraryProps {
	source: "examples" | "saved";
	onLoad: (tune: Ringtone) => void;
	onClose: () => void;
}

const examples = EXAMPLES.map((value) => {
	const tune = parseRtttl(value);
	return { name: tune.name, tune };
});

export function ToneLibrary({ source, onLoad, onClose }: ToneLibraryProps) {
	const [query, setQuery] = useState("");
	const [names, setNames] = useState<string[]>([]);
	const [deleting, setDeleting] = useState<string | null>(null);
	const [error, setError] = useState("");
	const saved = source === "saved";

	useEffect(() => {
		if (!saved) return;
		function refresh() {
			try {
				setNames(savedToneNames(localStorage));
				setDeleting(null);
				setError("");
			} catch (error) {
				setError(storageError(error));
			}
		}
		refresh();
		globalThis.addEventListener("storage", refresh);
		return () => globalThis.removeEventListener("storage", refresh);
	}, [saved]);

	function load(name: string, example?: Ringtone) {
		let tune: Ringtone;
		try {
			tune = example ?? loadTone(localStorage, name);
		} catch (error) {
			setError(storageError(error));
			return;
		}
		onLoad(tune);
	}

	function remove(name: string) {
		try {
			deleteTone(localStorage, name);
			setNames(names.filter((item) => item !== name));
			setDeleting(null);
			setError("");
		} catch (error) {
			setError(storageError(error));
		}
	}

	const entries: { name: string; tune?: Ringtone }[] = saved ? names.map((name) => ({ name })) : examples;
	const search = query.trim().toLowerCase();
	const matches = entries.filter(({ name }) => name.toLowerCase().includes(search));

	return (
		<Dialog title={saved ? "Saved ringtones" : "Example ringtones"} onClose={onClose}>
			<label class="field">
				<input
					type="search"
					autoFocus
					placeholder="Find a ringtone"
					aria-label="Find a ringtone"
					value={query}
					onInput={(e) => {
						setQuery(e.currentTarget.value);
						setDeleting(null);
					}}
				/>
			</label>
			{error && <p role="alert">{error}</p>}
			<div class="tone-list">
				{matches.map(({ name, tune }) => (
					<div class="tone-row" key={name}>
						{deleting === name
							? (
								<>
									<span class="row-name">Delete {name}?</span>
									<button type="button" class="button ghost" onClick={() => setDeleting(null)}>Cancel</button>
									<button type="button" class="button delete-tone" onClick={() => remove(name)}>Delete</button>
								</>
							)
							: (
								<>
									<button type="button" class="load-tone" onClick={() => load(name, tune)}>
										<span class="row-name">{name}</span>
										<span>{tune ? `${tune.bpm} BPM` : "Load"}</span>
										<Icon name="right" size={16} />
									</button>
									{saved && (
										<button
											type="button"
											class="icon-button delete-tone"
											aria-label={`Delete ${name}`}
											title="Delete ringtone"
											onClick={() => setDeleting(name)}
										>
											<Icon name="trash" size={16} />
										</button>
									)}
								</>
							)}
					</div>
				))}
				{!error && !matches.length && (
					<p role="status">
						{entries.length ? "No matching ringtones." : "No ringtones saved in this browser yet. Use Save to keep a ringtone here."}
					</p>
				)}
			</div>
		</Dialog>
	);
}
