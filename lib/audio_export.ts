export const SAMPLE_RATE = 44_100;
export const MP3_BITRATE = 128;

// Keep headroom for MP3 encoding and use a consistent level regardless of the preview volume.
function pcm16(sample: number) {
	return Math.round(sample * 0.8 * 32767);
}

export function encodeWav(samples: Float32Array): Blob {
	const dataSize = samples.length * 2;
	const bytes = new Uint8Array(44 + dataSize);
	const view = new DataView(bytes.buffer);
	const text = new TextEncoder();

	bytes.set(text.encode("RIFF"), 0);
	view.setUint32(4, 36 + dataSize, true);
	bytes.set(text.encode("WAVEfmt "), 8);
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true); // Linear PCM
	view.setUint16(22, 1, true); // Mono
	view.setUint32(24, SAMPLE_RATE, true);
	view.setUint32(28, SAMPLE_RATE * 2, true);
	view.setUint16(32, 2, true);
	view.setUint16(34, 16, true);
	bytes.set(text.encode("data"), 36);
	view.setUint32(40, dataSize, true);
	for (let i = 0; i < samples.length; i++) {
		view.setInt16(44 + i * 2, pcm16(samples[i]), true);
	}
	return new Blob([bytes], { type: "audio/wav" });
}

export async function encodeMp3(samples: Float32Array, signal?: AbortSignal): Promise<Blob> {
	const { Mp3Encoder } = await import("@breezystack/lamejs").catch((error: unknown) => {
		if (!(error instanceof TypeError)) throw error;
		throw new DOMException("The MP3 encoder could not be loaded. Reload the page or choose WAV.", "NetworkError");
	});
	const encoder = new Mp3Encoder(1, SAMPLE_RATE, MP3_BITRATE);
	const chunks: BlobPart[] = [];
	// Process 32 MP3 frames at a time and yield so longer exports can be cancelled.
	const blockSize = 32 * 1152;
	for (let i = 0; i < samples.length; i += blockSize) {
		if (i) await new Promise((resolve) => setTimeout(resolve, 0));
		signal?.throwIfAborted();
		const pcm = Int16Array.from(samples.subarray(i, i + blockSize), pcm16);
		chunks.push(encoder.encodeBuffer(pcm).slice());
	}
	chunks.push(encoder.flush().slice());
	return new Blob(chunks, { type: "audio/mpeg" });
}
