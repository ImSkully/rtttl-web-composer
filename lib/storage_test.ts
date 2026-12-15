import { assertEquals, assertThrows } from "$std/assert/mod.ts";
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

Deno.test("saved ringtones round-trip independently of other browser data", () => {
	const storage = memoryStorage();
	storage.setItem("other", "unrelated");
	const tone = "Chime:d=8,o=5,b=125:c,4p,16a#6.,p";
	saveTone(storage, parseRtttl(tone));
	saveTone(storage, parseRtttl("Bell::b"));
	assertEquals(savedToneNames(storage), ["Bell", "Chime"]);
	deleteTone(storage, "Bell");
	assertEquals(savedToneNames(storage), ["Chime"]);
	assertEquals(serialize(loadTone(storage, "Chime")), tone);
	assertEquals(storage.getItem("other"), "unrelated");
});

Deno.test("an existing tone is not overwritten without confirmation", () => {
	const storage = memoryStorage();
	const first = parseRtttl("Tone::c");
	const edited = parseRtttl("Tone::g");
	saveTone(storage, first);
	assertEquals(saveTone(storage, edited), "exists");
	assertEquals(loadTone(storage, "Tone"), first);
	saveTone(storage, edited, true);
	assertEquals(loadTone(storage, "Tone"), edited);
	assertEquals(savedToneNames(storage), ["Tone"]);
});

Deno.test("damaged and missing entries do not hide valid saved tones", () => {
	const storage = memoryStorage();
	saveTone(storage, parseRtttl("Bad::b"));
	storage.setItem(storage.key(0)!, "broken");
	const valid = parseRtttl("Good::g");
	saveTone(storage, valid);
	assertThrows(() => loadTone(storage, "Bad"), SyntaxError);
	assertThrows(() => loadTone(storage, "Missing"), DOMException);
	assertEquals(loadTone(storage, "Good"), valid);
});
