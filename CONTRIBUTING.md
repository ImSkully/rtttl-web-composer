# Contributing to RTTTL Web Composer

## Local development

Install [Node.js](https://nodejs.org/) 22.18 or later and run the following from the repository root:

```sh
npm ci
npm run dev
```

Open the URL printed by [Vite](https://vite.dev/). The development server watches for changes. To use a specific port, run `npx vite --port 8002`.

## Where to make changes

- The [composer](./components/Composer.tsx) connects the [Preact components](./components/) to the ringtone editor.
- The [RTTTL model](./lib/rtttl.ts) handles parsing, serialization and timing. The [audio player](./lib/player.ts) handles playback. Add example ringtones to [examples.ts](./lib/examples.ts).
- Audio downloads render one pass of the same Web Audio score in an `OfflineAudioContext`, independent of preview volume, position and looping. The [encoders](./lib/audio_export.ts) produce mono 44.1 kHz PCM WAV or 128 kbps MP3. The MP3 option lazy-loads [@breezystack/lamejs](https://github.com/shijinyu/lamejs) (LGPL-3.0).
- [Browser storage](./lib/storage.ts) saves each named ringtone as RTTTL text in local storage for the current origin. Test **Save** and **Load** on the same host and port. No tones are sent to the server.
- Edit styles in [styles](./styles/). Vite copies [static](./static/) to the site root. The bundled Inter font is distributed under the [SIL Open Font License 1.1](./static/fonts/LICENSE).
- [main.tsx](./main.tsx) selects the page for each URL. The [RTTTL guide](./routes/rtttl_specification.tsx) imports its [specifications](./routes/specs/) as text at build time.

## Testing and production preview

```sh
npm test          # Test parsing, timing, storage and audio exports
npm run build     # Type-check and generate the static site in dist/
npm run preview   # Serve the last production build locally
```

The [Vite configuration](./vite.config.ts) pre-renders the composer, guide and 404 page as HTML. Rebuild after making changes before previewing again. Do not commit `dist/`.

To preview with PHP in VS Code, install the recommended PHP Debug extension and make sure `php` is on your `PATH`. Select **Preview with PHP** and press **F5**. This builds the site and serves `dist/` at [http://localhost:8000](http://localhost:8000). Restart the preview to rebuild after changes.

The [Build and test check](./.github/workflows/ci.yml) runs the tests and production build on pull requests targeting `master` and pushes to `master`. It does not deploy the site.

## Manual FTP deployment

1. Run `npm run build` locally.
2. Upload the **contents** of `dist/` to the document root assigned to `rtttl.skully.tech` on Hostinger, keeping the directory structure intact. Include the hidden `.htaccess` file for the custom 404 page. If the subdomain already has one, merge the [error page directive](./static/.htaccess) instead of overwriting it.
3. Check [the composer](https://rtttl.skully.tech/) and open [the guide](https://rtttl.skully.tech/rtttl_specification/) directly.

The host only serves static files. No application server, package installation or URL rewrites are required. Keep the same HTTPS origin so returning users can still load ringtones saved in their browser.
