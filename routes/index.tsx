import { asset, Head } from "$fresh/runtime.ts";
import Composer from "../islands/Composer.tsx";

export default function Home() {
	return (
		<>
			<Head>
				<link rel="stylesheet" href={asset("/css/composer.css")} />
				<link rel="stylesheet" href={asset("/css/sequencer.css")} />
			</Head>
			<Composer />
		</>
	);
}
