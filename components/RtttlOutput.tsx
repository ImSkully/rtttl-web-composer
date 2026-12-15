import { useEffect, useState } from "preact/hooks";
import { parseRtttl, type Ringtone, type Tone } from "../lib/rtttl.ts";
import { Dialog } from "./Dialog.tsx";
import { DownloadDialog } from "./DownloadDialog.tsx";
import { Icon } from "./Icon.tsx";

export function RtttlOutput({ value, tones, onEdit }: { value: string; tones: Tone[]; onEdit: () => void }) {
	const [name, settings, notes] = value.split(":");
	const [downloading, setDownloading] = useState(false);
	const [copied, setCopied] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (!copied) return;
		const reset = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(reset);
	}, [copied]);

	async function copy() {
		const failure = "Clipboard unavailable. Select the RTTTL text below and copy it manually.";
		if (!navigator.clipboard) {
			setError(failure);
			return;
		}
		try {
			await navigator.clipboard.writeText(value);
			setCopied(true);
			setError("");
		} catch (error) {
			if (!(error instanceof DOMException)) throw error;
			setError(failure);
		}
	}

	return (
		<section class="output" aria-labelledby="output-title">
			<header>
				<h2 id="output-title">
					<Icon name="code" size={19} />RTTTL output
				</h2>
				<div class="output-actions">
					<button type="button" class="button ghost" aria-label="Edit RTTTL" title="Edit RTTTL" onClick={onEdit}>
						<Icon name="edit" size={16} /> <span>Edit</span>
					</button>
					<button type="button" class="button ghost" aria-label="Download ringtone" title="Download ringtone" aria-haspopup="dialog" onClick={() => setDownloading(true)}>
						<Icon name="download" size={17} /> <span>Download</span>
					</button>
					<button type="button" class="button accent" onClick={copy} aria-live="polite">
						<Icon name={copied ? "check" : "copy"} size={16} />
						{copied ? "Copied" : "Copy"}
					</button>
				</div>
			</header>
			{error && <p role="alert">{error}</p>}
			<code class="rtttl-string" id="rtttl-output-textbox">
				<span>{name}</span>:<span>{settings}</span>:<span>{notes}</span>
			</code>
			{downloading && <DownloadDialog name={name} value={value} tones={tones} onClose={() => setDownloading(false)} />}
		</section>
	);
}

interface EditorProps {
	initial: string;
	onLoad: (tune: Ringtone) => void;
	onClose: () => void;
}

export function RtttlEditor({ initial, onLoad, onClose }: EditorProps) {
	const [text, setText] = useState(initial);
	const [error, setError] = useState("");

	function load() {
		try {
			onLoad(parseRtttl(text));
		} catch (error) {
			if (!(error instanceof SyntaxError)) throw error;
			setError(error.message);
		}
	}

	return (
		<Dialog title={initial ? "Edit RTTTL" : "Import RTTTL"} onClose={onClose}>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					load();
				}}
			>
				<label class="field">
					RTTTL string
					<textarea
						autoFocus
						required
						spellcheck={false}
						placeholder="Chime:d=8,o=5,b=140:c,e,g,4p,c6"
						rows={5}
						value={text}
						onInput={(e) => {
							setText(e.currentTarget.value);
							setError("");
						}}
					/>
				</label>
				{error && <p role="alert">{error}</p>}
				<div class="dialog-actions">
					<button type="button" class="button ghost" onClick={onClose}>Cancel</button>
					<button class="button primary">{initial ? "Apply changes" : "Import ringtone"}</button>
				</div>
			</form>
		</Dialog>
	);
}
