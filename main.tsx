import { hydrate, render } from "preact";
import Composer from "./components/Composer.tsx";
import { Footer } from "./components/Footer.tsx";
import Navbar from "./components/Navbar.tsx";
import NotFound from "./routes/NotFound.tsx";
import RTTTLSpecification from "./routes/rtttl_specification.tsx";

function page(pathname: string) {
	const route = pathname.replace(/\/(index\.html)?$/, "") || "/";
	const { title, Page } = route === "/"
		? { title: "RTTTL Web Composer", Page: Composer }
		: route === "/rtttl_specification"
		? { title: "What is RTTTL? | RTTTL Composer", Page: RTTTLSpecification }
		: { title: "404 - Page Not Found", Page: NotFound };

	const app = (
		<>
			<Navbar route={route} />
			<main class="wrap">
				<Page />
			</main>
			<Footer />
		</>
	);
	return { title, app };
}

if (typeof window !== "undefined") {
	const { title, app } = page(location.pathname);
	document.title = title;
	if (import.meta.env.DEV) render(app, document.body);
	else hydrate(app, document.body);
}

export async function prerender({ url }: { url: string }) {
	const { renderToString } = await import("preact-render-to-string");
	const { title, app } = page(url);
	return { html: renderToString(app), head: { title } };
}
