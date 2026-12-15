import preact from "@preact/preset-vite";
import { defineConfig } from "vite";

export default defineConfig({
	publicDir: "static",
	plugins: [
		preact({
			prerender: {
				enabled: true,
				additionalPrerenderRoutes: ["/rtttl_specification", "/404"],
				previewMiddlewareEnabled: true,
				previewMiddlewareFallback: "/404",
			},
		}),
	],
});
