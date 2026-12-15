# Contributing to RTTTL Web Composer

## Local development

Install [Deno 2](https://deno.com/) and run the following from the repository root. No separate Node.js build or package installation is required.

```sh
deno task start
```

Open the URL printed by [Fresh](https://fresh.deno.dev/). The development server watches for changes. To use a specific port, set `PORT` before starting the server. For example, in PowerShell:

```powershell
$env:PORT = '8002'
deno task start
```

## Where to make changes

- The [composer island](./islands/Composer.tsx) connects the [Preact components](./components/) to the ringtone editor.
- The [RTTTL model](./lib/rtttl.ts) handles parsing, serialization and timing. The [audio player](./lib/player.ts) handles playback. Add example ringtones to [examples.ts](./lib/examples.ts).
- Audio downloads render one pass of the same Web Audio score in an `OfflineAudioContext`, independent of preview volume, position and looping. The [encoders](./lib/audio_export.ts) produce mono 44.1 kHz PCM WAV or 128 kbps MP3. The MP3 option lazy-loads [@breezystack/lamejs](https://github.com/shijinyu/lamejs) (LGPL-3.0).
- [Browser storage](./lib/storage.ts) saves each named ringtone as RTTTL text in local storage for the current origin. Test **Save** and **Load** on the same host and port. No tones are sent to the server.
- Edit styles in [static/css](./static/css/). The bundled Inter font is distributed under the [SIL Open Font License 1.1](./static/fonts/LICENSE).

Fresh generates [fresh.gen.ts](./fresh.gen.ts) when routes or islands change. Commit the updated manifest, but do not edit it manually or commit the `_fresh/` build directory.

## Testing and production preview

```sh
deno test          # Check RTTTL parsing, examples and playback timing
deno task build    # Build and minify browser JavaScript and CSS
deno task preview  # Serve the production build locally
```

Fresh compiles the TypeScript islands into minified JavaScript in `_fresh/`. The [build plugin](./fresh.config.ts) minifies static CSS and JavaScript into `_fresh/static/`. Production serves these files at the same URLs that development uses for the originals. Rebuild after making changes before previewing again.

## Deno Deploy

Deno Deploy's native GitHub integration builds each push automatically. Pushes to `master` deploy to [production](https://rtttl.skully.tech). Other branches get their own preview URLs, including the [dev preview](https://rtttl-web-composer--dev.skully.deno.net).

Use `deno task build` as the build command and [main.ts](./main.ts) as the entry point.
