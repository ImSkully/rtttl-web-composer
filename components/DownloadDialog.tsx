import { useEffect, useState } from "preact/hooks";
import { encodeMp3, encodeWav, MP3_BITRATE, SAMPLE_RATE } from "../lib/audio_export.ts";
import { renderTones } from "../lib/player.ts";
import type { Tone } from "../lib/rtttl.ts";
import { Dialog } from "./Dialog.tsx";
import { Icon } from "./Icon.tsx";

interface DownloadDialogProps {
	name: string;
	value: string;
	tones: Tone[];
	onClose: () => void;
}

function downloadFile(blob: Blob, filename: string) {
	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = filename;
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function DownloadDialog({ name, value, tones, onClose }: DownloadDialogProps) {
	const [busy, setBusy] = useState<"mp3" | "wav" | null>(null);
	const [error, setError] = useState("");
	const [controller] = useState(() => new AbortController());
	const hasNotes = tones.some((tone) => tone.hz);

	useEffect(() => () => controller.abort(), [controller]);

	async function downloadAudio(format: "mp3" | "wav") {
		setBusy(format);
		setError("");
		try {
			const samples = await renderTones(tones, SAMPLE_RATE);
			controller.signal.throwIfAborted();
			const file = format === "mp3" ? await encodeMp3(samples, controller.signal) : encodeWav(samples);
			downloadFile(file, `${name}.${format}`);
		} catch (error) {
			if (controller.signal.aborted) return;
			if (!(error instanceof DOMException || error instanceof RangeError || error instanceof TypeError)) throw error;
			setError(`Could not export ${format.toUpperCase()}. ${error.message}`);
			setBusy(null);
			return;
		}
		onClose();
	}

	return (
		<Dialog title="Download ringtone" onClose={onClose}>
			<div class="download-options">
				<button type="button" aria-label="Download MP3" disabled={!hasNotes || !!busy} onClick={() => downloadAudio("mp3")}>
					<Icon name="note" />
					<span>
						MP3 audio<small>Compressed, {MP3_BITRATE} kbps</small>
					</span>
					<Icon name="download" />
				</button>
				<button type="button" aria-label="Download WAV" disabled={!hasNotes || !!busy} onClick={() => downloadAudio("wav")}>
					<Icon name="note" />
					<span>
						WAV audio<small>Uncompressed, 16-bit PCM</small>
					</span>
					<Icon name="download" />
				</button>
				<a aria-label="Download RTTTL" download={`${name}.rtttl`} href={`data:text/plain;charset=utf-8,${encodeURIComponent(value)}`} onClick={onClose}>
					<Icon name="code" />
					<span>
						RTTTL text<small>Editable ringtone notation</small>
					</span>
					<Icon name="download" />
				</a>
			</div>
			{!hasNotes && <p>Add a note to download audio.</p>}
			{busy && <p role="status">Preparing {busy.toUpperCase()}&hellip;</p>}
			{error && <p role="alert">{error}</p>}
		</Dialog>
	);
}
