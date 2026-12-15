import assert from "node:assert/strict";
import { test } from "node:test";
import { EXAMPLES } from "./examples.ts";
import { newRingtone, parseRtttl, score, serialize, setStep, totalSeconds } from "./rtttl.ts";

function assertAlmostEquals(actual: number, expected: number) {
	assert(Math.abs(actual - expected) < 1e-10, `Expected ${actual} to be close to ${expected}`);
}

test("empty columns become timed rests only up to the last note", () => {
	const blank = setStep(newRingtone(), 0, { duration: 8 });
	const tune = setStep(blank, 2, { pitch: "c#", octave: 5 });
	assert.equal(serialize(tune), "Untitled:d=4,o=6,b=63:8p,p,c#5");
	assert.equal(serialize(setStep(tune, 2, { pitch: "g" })), "Untitled:d=4,o=6,b=63:8p,p,g");
	assert.equal(serialize(setStep(tune, 2, {})), "Untitled:d=4,o=6,b=63:");
	assert.equal(serialize(blank), "Untitled:d=4,o=6,b=63:");
});

test("import normalizes case, spacing, nearest tempo and both dotted note spellings", () => {
	const tune = parseRtttl(" Chime : O=4, b=118 : A, 8A.5 ; 16p., c#6., 2P");
	assert.equal(serialize(tune), "Chime:d=4,o=4,b=112:a,8a5.,16p.,c#6.,2p");
	const notes = score(tune);
	assert.deepEqual(notes.map(({ hz }) => hz).slice(0, 3), [440, 880, 0]);
	assertAlmostEquals(notes[1].seconds, 1.5 * 30 / 112);
	assertAlmostEquals(notes[2].seconds, 1.5 * 15 / 112);
	assertAlmostEquals(notes[3].start, (60 + 45 + 22.5) / 112);
	assertAlmostEquals(notes[4].seconds, 120 / 112);
	assertAlmostEquals(totalSeconds(notes), (60 + 45 + 22.5 + 90 + 120) / 112);
});

test("rejects incomplete imports and identifies invalid notes instead of skipping them", () => {
	assert.throws(() => parseRtttl("Chime"), { name: "SyntaxError", message: /colons/ });
	assert.throws(() => parseRtttl("Chime::"), { name: "SyntaxError", message: /at least one note/ });
	assert.throws(() => parseRtttl("Chime:d=3:c"), { name: "SyntaxError", message: /duration/ });
	assert.throws(() => parseRtttl("Chime::c,d,q"), { name: "SyntaxError", message: /step 3/ });
	assert.throws(() => parseRtttl("Chime::c8"), { name: "SyntaxError", message: /octave/ });
});

test("examples round-trip without losing notes, including beyond the original grid", () => {
	for (const text of EXAMPLES) {
		const tune = parseRtttl(text);
		assert.equal(score(tune).length, text.split(":")[2].split(",").length);
		assert.deepEqual(parseRtttl(serialize(tune)), tune);
	}
});
