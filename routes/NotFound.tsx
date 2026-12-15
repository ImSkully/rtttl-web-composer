import { Icon } from "../components/Icon.tsx";

export default function NotFound() {
	return (
		<div class="not-found">
			<img src="/images/not_found.svg" alt="" />
			<h1>Page not found</h1>
			<p>The page you are looking for could not be found or no longer exists.</p>
			<a href="/" class="button primary">
				<Icon name="left" />
				Back to composer
			</a>
		</div>
	);
}
