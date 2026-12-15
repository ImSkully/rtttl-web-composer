import { useState } from "preact/hooks";
import { Dialog } from "../components/Dialog.tsx";
import { Icon } from "../components/Icon.tsx";

const shortcuts = [
	["Play or stop", "Space"],
	["Change tempo", "V", "B"],
	["Cycle octave", "O"],
	["Cycle duration", "D"],
	["Move between cells", "Arrow keys"],
	["Toggle focused note", "Enter"],
	["Undo / redo", "Ctrl Z", "Ctrl Shift Z"],
];

export default function Shortcuts() {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button type="button" class="nav-link" onClick={() => setOpen(true)} aria-label="Keyboard shortcuts">
				<Icon name="keyboard" size={20} />
				<span>Shortcuts</span>
			</button>
			{open && (
				<Dialog title="Keyboard shortcuts" onClose={() => setOpen(false)}>
					<dl class="shortcuts">
						{shortcuts.map(([action, ...keys]) => (
							<div key={action}>
								<dt>{action}</dt>
								<dd>{keys.map((key) => <kbd key={key}>{key}</kbd>)}</dd>
							</div>
						))}
					</dl>
					<p>Click a step number or right-click a cell to change its note, octave or duration. On Mac, use Command instead of Ctrl.</p>
				</Dialog>
			)}
		</>
	);
}
