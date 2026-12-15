import { asset, Head } from "$fresh/runtime.ts";
import { Icon } from "../components/Icon.tsx";
import { EXAMPLES } from "../lib/examples.ts";
import { DURATIONS, frequency, OCTAVES, PITCHES, TEMPOS } from "../lib/rtttl.ts";

const sections = [
	["ring-tone-text-transfer-language", "What is RTTTL?"],
	["how-it-works", "How it works"],
	["part-1-name-section", "1. Name"],
	["part-2-control-section", "2. Controls"],
	["part-3-tone-commands", "3. Tone commands"],
	["audio-hardware", "Audio hardware"],
	["rtttl-specifications", "Specifications"],
	["references", "References"],
];

const specifications = [
	["Original specification v1.0", "29 July 1998", "rtttl_1.0.0.txt"],
	["Revised specification v1.1", "13 August 1999, unofficial", "rtttl_1.1.0.txt"],
	["NuukiaWorld", "Unofficial", "rtttl_nuukiaworld.txt"],
];

export default async function RTTTLSpecification() {
	const documents = await Promise.all(specifications.map(([, , file]) => Deno.readTextFile(new URL(`./specs/${file}`, import.meta.url))));
	const [name, controls, notes] = EXAMPLES[0].split(":");
	return (
		<>
			<Head>
				<title>What is RTTTL? | RTTTL Composer</title>
				<link rel="stylesheet" href={asset("/css/guide.css")} />
			</Head>
			<div class="guide">
				<aside>
					<a class="button" href="/">
						<Icon name="left" /> Back to composer
					</a>
					<nav aria-label="Table of contents">
						{sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
					</nav>
				</aside>
				<article>
					<h1 id="ring-tone-text-transfer-language">What is RTTTL?</h1>
					<p>
						<strong>Ring Tone Text Transfer Language (RTTTL)</strong>{" "}
						describes a ringtone in a single line of text. Originally known as Nokring, it was developed by Nokia in 1996 so people could compose and share melodies by
						text message. Although MIDI and MP3 largely replaced it on phones, RTTTL is still used in Arduino projects, IoT devices and older mobile phones.
					</p>
					<h2 id="how-it-works">How it works</h2>
					<p>Two colons separate the name, default controls and notes. Here is the example loaded when you open the composer:</p>
					<pre class="example"><span>{name}</span>:<span>{controls}</span>:<span>{notes}</span></pre>
					<h3 id="part-1-name-section">1. Name</h3>
					<p>
						<code>{name}</code>{" "}
						identifies the tune. For compatibility with older players, use at most 11 characters, preferably letters and numbers. The composer also accepts longer
						names.
					</p>
					<h3 id="part-2-control-section">2. Controls</h3>
					<p>
						<code>{controls}</code> sets the default duration, octave and tempo. Separate settings with commas. To leave a setting at its standard value, omit it.
					</p>
					<details id="rtttl-control-d">
						<summary>Duration (d)</summary>
						<p>
							<a href="https://en.wikipedia.org/wiki/Duration_(music)">Duration</a>{" "}
							is a fraction of a whole note, not a number of seconds. The default is 4 (a quarter note).
						</p>
						<ul>
							{DURATIONS.map((duration, index) => (
								<li key={duration}>
									<code>{duration}</code> &mdash; {["Whole", "Half", "Quarter", "Eighth", "Sixteenth", "Thirty-second"][index]} note (1/{duration})
								</li>
							))}
						</ul>
					</details>
					<details id="rtttl-control-o">
						<summary>Octave (o)</summary>
						<p>
							An <a href="https://en.wikipedia.org/wiki/Octave">octave</a> sets the pitch range. Each octave doubles the frequency. The default is 6.
						</p>
						<ul>
							{OCTAVES.map((octave) => (
								<li key={octave}>
									<code>A{octave}</code> &mdash; {frequency("a", octave)} Hz
								</li>
							))}
						</ul>
					</details>
					<details id="rtttl-control-b">
						<summary>Tempo (b)</summary>
						<p>
							<a href="https://en.wikipedia.org/wiki/Tempo">Tempo</a>{" "}
							is measured in beats per minute (BPM). At 112 BPM, each quarter note lasts 60/112 seconds. The default is 63 BPM. The composer uses the closest of these
							tempos:
						</p>
						<pre>{TEMPOS.join(", ")}</pre>
					</details>
					<h3 id="part-3-tone-commands">3. Tone commands</h3>
					<p>
						Each comma-separated step plays one note. A note can be any of <code>{PITCHES.join(", ")}</code> (case insensitive) or <code>p</code>{" "}
						for a silent pause. Blank steps before or between notes become pauses automatically.
					</p>
					<pre>[duration]note[octave][.]</pre>
					<p>
						A number before the note overrides its duration. A number after it overrides the octave. A dot makes a note or rest 50% longer. The composer reads both{" "}
						<code>8c5.</code> and <code>8c.5</code> and writes <code>8c5.</code>. Select a step number and switch on <strong>Dotted</strong> to hear the difference.
					</p>
					<ul>
						<li>
							<code>8c5</code> &mdash; an eighth note C in the fifth octave.
						</li>
						<li>
							<code>4d6.</code> &mdash; a dotted quarter note D in the sixth octave.
						</li>
						<li>
							<code>16g4</code> &mdash; a sixteenth note G in the fourth octave.
						</li>
					</ul>
					<h2 id="audio-hardware">Audio hardware</h2>
					<p>
						RTTTL works well with passive buzzers and speakers driven by pulse-width modulation (PWM). For ESP8266 and ESP32 microcontrollers, ESPHome has a{" "}
						<a href="https://esphome.io/components/rtttl.html">built-in RTTTL component</a>. The <a href="https://apolloautomation.com/products/msr-2">Apollo MSR-2</a>
						{" "}
						is a ready-made sensor with RTTTL support for <a href="https://www.home-assistant.io/">Home Assistant</a>.
					</p>
					<h2 id="rtttl-specifications">Specifications</h2>
					<p>Different players support slightly different dialects of RTTTL. Compare the original and later specifications below.</p>
					{specifications.map(([title, date], index) => (
						<details key={title} id={`rtttl-spec-1-${index + 1}`}>
							<summary>
								{title} <small>{date}</small>
							</summary>
							<pre>{documents[index]}</pre>
						</details>
					))}
					<h2 id="references">References</h2>
					<ul>
						<li>
							<a href="https://web.archive.org/web/19990302051912/http://members.tripod.com/~ringtones/note_syntax.txt">
								Original note syntax, archived by the Wayback Machine
							</a>
						</li>
						<li>
							<a href="https://web.archive.org/web/20000615010005/http://www.binet.lv/personal/nokia/note_syntax_1-1.txt">
								Revised note syntax, archived by the Wayback Machine
							</a>
						</li>
						<li>
							<a href="https://panuworld.net/nuukiaworld/download/nokix/rtttl.htm">NuukiaWorld: RTTTL</a>
						</li>
					</ul>
				</article>
			</div>
		</>
	);
}
