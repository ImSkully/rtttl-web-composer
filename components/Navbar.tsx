import type { PageProps } from "$fresh/server.ts";
import Shortcuts from "../islands/Shortcuts.tsx";
import { Icon } from "./Icon.tsx";

export default function Navbar({ route }: PageProps) {
	return (
		<header class="site-header">
			<nav class="wrap" aria-label="Main">
				<a class="brand" href="/">
					<svg width="32" height="32" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true">
						<path d="M3 15v6m6-12v18m6-23v28m6-20v12m6-16v20m6-13v6" />
					</svg>
					<span>
						<strong>RTTTL</strong> Composer
					</span>
				</a>
				{route === "/" && <Shortcuts />}
				<a class="nav-link" href="/rtttl_specification" aria-label="What is RTTTL?" aria-current={route === "/rtttl_specification" ? "page" : undefined}>
					<Icon name="book" />
					<span>What is RTTTL?</span>
				</a>
			</nav>
		</header>
	);
}
