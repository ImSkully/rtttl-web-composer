import assert from "node:assert/strict";
import { test } from "node:test";
import { encodeMp3, encodeWav, MP3_BITRATE, SAMPLE_RATE } from "./audio_export.ts";

test("WAV describes its PCM payload and preserves signed samples and rests", async () => {
	const file = encodeWav(new Float32Array([-1, 0, 1]));
	const buffer = await file.arrayBuffer();
	const view = new DataView(buffer);
	const text = new TextDecoder();
	assert.equal(text.decode(buffer.slice(0, 4)), "RIFF");
	assert.equal(view.getUint32(4, true), file.size - 8);
	assert.equal(text.decode(buffer.slice(8, 16)), "WAVEfmt ");
	assert.equal(view.getUint32(24, true), SAMPLE_RATE);
	assert.equal(view.getUint32(40, true), file.size - 44);
	assert.deepEqual([44, 46, 48].map((offset) => view.getInt16(offset, true)), [-26214, 0, 26214]);
});

test("MP3 includes the final partial block and flushes the encoder", async () => {
	const samples = Float32Array.from({ length: SAMPLE_RATE }, (_, i) => Math.sin(2 * Math.PI * 440 * i / SAMPLE_RATE));
	const file = await encodeMp3(samples);
	const header = new DataView(await file.slice(0, 2).arrayBuffer());
	assert.equal(header.getUint16(0) >> 5, 0x7ff);
	// A constant bitrate stream can contain up to two extra frames of delay and padding.
	const duration = file.size * 8 / (MP3_BITRATE * 1000);
	assert(duration >= 1 && duration <= 1 + 2 * 1152 / SAMPLE_RATE);
});
