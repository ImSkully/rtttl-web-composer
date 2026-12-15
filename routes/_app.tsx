import { type PageProps } from "$fresh/server.ts";
import { asset } from "$fresh/runtime.ts";
import { Footer } from "../components/Footer.tsx";
import Navbar from "../components/Navbar.tsx";

export default function App(props: PageProps) {
	return (
		<html lang="en">
			<head>
				<meta charset="utf-8" />
				<meta name="description" content="A rich web based Ring Tone Text Transfer Language (RTTTL) composer." />
				<meta name="keywords" content="rtttl, ringtone, ring, tone, text, transfer, language, composer, web, online, creator, application" />
				<meta name="author" content="Skully" />
				<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />

				<meta property="og:image" content={asset("/images/logos/icon.png")} />
				<meta property="og:image:type" content="image/png" />
				<meta property="og:image:width" content="64" />
				<meta property="og:image:height" content="64" />
				<meta http-equiv="X-UA-Compatible" content="ie=edge" />

				{/* Favicon */}
				<link rel="icon" type="image/x-icon" href={asset("/favicon.ico")} />
				<link rel="shortcut icon" href={asset("/images/logos/icon.png")} />

				<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
				<link rel="stylesheet" href={asset("/css/style.css")} />

				<title>RTTTL Web Composer</title>
			</head>

			<body>
				<Navbar {...props} />
				<main class="wrap">
					<props.Component />
				</main>
				<Footer />
			</body>
		</html>
	);
}
