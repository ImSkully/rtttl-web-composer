import { Icon } from "./Icon.tsx";

export function Footer() {
	return (
		<footer class="site-footer wrap">
			<span>
				Made with{" "}
				<span role="img" aria-label="coffee">
					<Icon name="coffee" size={16} />
				</span>{" "}
				by <a href="https://github.com/ImSkully" target="_blank" rel="noopener">Skully</a> &mdash;{" "}
				<em>
					Found this useful? <a href="https://www.buymeacoffee.com/Skully" target="_blank" rel="noopener">Leave a tip</a>!
				</em>
			</span>
			<a href="https://github.com/ImSkully/rtttl-web-composer" target="_blank" rel="noopener">
				<Icon name="github" size={17} />
				View on GitHub
				<Icon name="external" size={14} />
			</a>
		</footer>
	);
}
