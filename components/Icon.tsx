const paths = {
	book: "M12 6c-3-2-6-2.5-10-1.5V19c4-1 7-.5 10 1.5 3-2 6-2.5 10-1.5V4.5C18 3.5 15 4 12 6v14",
	keyboard: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8",
	github:
		"M9 21v-3c-4 1.3-4.5-2-6-2.5M9 18c0-1 .2-1.8.9-2.4C6 15.2 3 14 3 9.4c0-1.5.5-2.8 1.5-3.8C4 4.2 4.3 3 4.7 2c1.4 0 3 .9 4 1.5a15 15 0 0 1 6.6 0c1-.6 2.6-1.5 4-1.5.4 1 .7 2.2.2 3.6 1 1 1.5 2.3 1.5 3.8 0 4.6-3 5.8-6.9 6.2.7.6.9 1.4.9 2.4v3",
	coffee: "M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2",
	external: "M6 18 18 6M7 6h11v11",
	close: "M6 6l12 12M18 6 6 18",
	plus: "M5 12h14M12 5v14",
	minus: "M5 12h14",
	left: "m15 6-6 6 6 6",
	right: "m9 6 6 6-6 6",
	edit: "m4 16-1 5 5-1L20.5 7.5a2.8 2.8 0 0 0-4-4L4 16Zm10-10 4 4",
	library: "M3 5v15M8 5v15m5-16 4-1 4 16-4 1Z",
	folder: "M3 17V6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v2M3 19l3-8h16l-3 8H3Z",
	save: "M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v6h9V3M7 21v-8h10v8",
	upload: "M12 16V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
	download: "M12 3v13m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
	play: "M6 4.8a1 1 0 0 1 1.5-.9l12 7.2a1 1 0 0 1 0 1.8l-12 7.2a1 1 0 0 1-1.5-.9Z",
	stop: "M6 5h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
	pause: "M6 5h3v14H6zM15 5h3v14h-3z",
	sliders: "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
	reset: "M4 4v6h6M4 10a8 8 0 1 1 1 7",
	note: "M10 17a4 3.5 0 1 1-8 0 4 3.5 0 1 1 8 0V5l11-2v4L10 9",
	code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
	repeat: "M3 11V9a4 4 0 0 1 4-4h13m-3-3 3 3-3 3M21 13v2a4 4 0 0 1-4 4H4m3 3-3-3 3-3",
	volume: "M3 9h4l5-4v14l-5-4H3Zm13-.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13",
	mute: "M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5",
	piano: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm4 0v9h2V4m-1 9v7m5-16v9h2V4m-1 9v7",
	undo: "M9 5 3 11l6 6M3 11h11q7 0 7 8",
	redo: "m15 5 6 6-6 6m6-6H10q-7 0-7 8",
	trash: "M3 6h18M9 6V3h6v3M5 6l1 13q0 2 2 2h8q2 0 2-2l1-13m-9 4v7m4-7v7",
	copy: "M11 9h8q2 0 2 2v8q0 2-2 2h-8q-2 0-2-2v-8q0-2 2-2ZM15 6V5q0-2-2-2H5Q3 3 3 5v8q0 2 2 2h1",
	check: "m4 12 5 5L20 6",
};

export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
	const filled = name === "play" || name === "stop" || name === "pause";
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill={filled ? "currentColor" : "none"}
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d={paths[name]} />
		</svg>
	);
}
