import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { Icon } from "./Icon.tsx";

interface DialogProps {
	title: string;
	children: ComponentChildren;
	onClose: () => void;
}

export function Dialog({ title, children, onClose }: DialogProps) {
	const ref = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		const dialog = ref.current!;
		dialog.showModal();
		return () => dialog.close();
	}, []);

	return (
		<dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
			<div class="dialog-content">
				<header>
					<h2>{title}</h2>
					<button type="button" class="icon-button" aria-label="Close" onClick={onClose}>
						<Icon name="close" size={20} />
					</button>
				</header>
				{children}
			</div>
		</dialog>
	);
}
