import { assertAlmostEquals, assertEquals, assertThrows } from "$std/assert/mod.ts";
import { EXAMPLES } from "./examples.ts";
import { newRingtone, parseRtttl, score, serialize, setStep, totalSeconds } from "./rtttl.ts";

Deno.test("empty columns become timed rests only up to the last note", () => {
	const blank = setStep(newRingtone(), 0, { duration: 8 });
	const tune = setStep(blank, 2, { pitch: "c#", octave: 5 });
	assertEquals(serialize(tune), "Untitled:d=4,o=6,b=63:8p,p,c#5");
	assertEquals(serialize(setStep(tune, 2, { pitch: "g" })), "Untitled:d=4,o=6,b=63:8p,p,g");
	assertEquals(serialize(setStep(tune, 2, {})), "Untitled:d=4,o=6,b=63:");
	assertEquals(serialize(blank), "Untitled:d=4,o=6,b=63:");
});

Deno.test("import normalizes case, spacing, nearest tempo and both dotted note spellings", () => {
	const tune = parseRtttl(" Chime : O=4, b=118 : A, 8A.5 ; 16p., c#6., 2P");
	assertEquals(serialize(tune), "Chime:d=4,o=4,b=112:a,8a5.,16p.,c#6.,2p");
	const notes = score(tune);
	assertEquals(notes.map(({ hz }) => hz).slice(0, 3), [440, 880, 0]);
	assertAlmostEquals(notes[1].seconds, 1.5 * 30 / 112);
	assertAlmostEquals(notes[2].seconds, 1.5 * 15 / 112);
	assertAlmostEquals(notes[3].start, (60 + 45 + 22.5) / 112);
	assertAlmostEquals(notes[4].seconds, 120 / 112);
	assertAlmostEquals(totalSeconds(notes), (60 + 45 + 22.5 + 90 + 120) / 112);
});

Deno.test("rejects incomplete imports and identifies invalid notes instead of skipping them", () => {
	assertThrows(() => parseRtttl("Chime"), SyntaxError, "colons");
	assertThrows(() => parseRtttl("Chime::"), SyntaxError, "at least one note");
	assertThrows(() => parseRtttl("Chime:d=3:c"), SyntaxError, "duration");
	assertThrows(() => parseRtttl("Chime::c,d,q"), SyntaxError, "step 3");
	assertThrows(() => parseRtttl("Chime::c8"), SyntaxError, "octave");
});

Deno.test("examples round-trip without losing notes, including beyond the original grid", () => {
	for (const text of EXAMPLES) {
		const tune = parseRtttl(text);
		assertEquals(score(tune).length, text.split(":")[2].split(",").length);
		assertEquals(parseRtttl(serialize(tune)), tune);
	}
});
