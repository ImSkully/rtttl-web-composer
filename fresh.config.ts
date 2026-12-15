import { defineConfig } from "$fresh/server.ts";
import { walk } from "$std/fs/walk.ts";
import { join } from "$std/path/join.ts";

export default defineConfig({
	plugins: [{
		name: "minify_static",
		async buildStart({ staticDir, build }) {
			const entryPoints: string[] = [];
			for await (const file of walk(staticDir, { includeDirs: false, exts: [".css", ".js"] })) {
				entryPoints.push(file.path);
			}

			const esbuild = await import("esbuild");
			try {
				await esbuild.build({
					entryPoints,
					outbase: staticDir,
					outdir: join(build.outDir, "static"),
					target: build.target,
					minify: true,
				});
			} finally {
				await esbuild.stop();
			}
		},
	}],
});
