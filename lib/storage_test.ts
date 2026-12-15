import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRtttl, serialize } from "./rtttl.ts";
import { deleteTone, loadTone, savedToneNames, saveTone } from "./storage.ts";

function memoryStorage(): Storage {
	const data = new Map<string, string>();
	return {
		get length() {
			return data.size;
		},
		key: (index) => [...data.keys()][index] ?? null,
		getItem: (key) => data.get(key) ?? null,
		setItem: (key, value) => data.set(key, value),
		removeItem: (key) => data.delete(key),
		clear: () => data.clear(),
	};
}

test("saved ringtones round-trip independently of other browser data", () => {
	const storage = memoryStorage();
	storage.setItem("other", "unrelated");
	const tone = "Chime:d=8,o=5,b=125:c,4p,16a#6.,p";
	saveTone(storage, parseRtttl(tone));
	saveTone(storage, parseRtttl("Bell::b"));
	assert.deepEqual(savedToneNames(storage), ["Bell", "Chime"]);
	deleteTone(storage, "Bell");
	assert.deepEqual(savedToneNames(storage), ["Chime"]);
	assert.equal(serialize(loadTone(storage, "Chime")), tone);
	assert.equal(storage.getItem("other"), "unrelated");
});

test("an existing tone is not overwritten without confirmation", () => {
	const storage = memoryStorage();
	const first = parseRtttl("Tone::c");
	const edited = parseRtttl("Tone::g");
	saveTone(storage, first);
	assert.equal(saveTone(storage, edited), "exists");
	assert.deepEqual(loadTone(storage, "Tone"), first);
	saveTone(storage, edited, true);
	assert.deepEqual(loadTone(storage, "Tone"), edited);
	assert.deepEqual(savedToneNames(storage), ["Tone"]);
});

test("damaged and missing entries do not hide valid saved tones", () => {
	const storage = memoryStorage();
	saveTone(storage, parseRtttl("Bad::b"));
	storage.setItem(storage.key(0)!, "broken");
	const valid = parseRtttl("Good::g");
	saveTone(storage, valid);
	assert.throws(() => loadTone(storage, "Bad"), SyntaxError);
	assert.throws(() => loadTone(storage, "Missing"), DOMException);
	assert.deepEqual(loadTone(storage, "Good"), valid);
});
