# Melody Notebook

A lightweight, touch-friendly PWA for capturing single-line melodies in treble-clef standard notation.

## Features in release 1.0

- Tap the staff to enter pitches from E4 upward and downward, one note at a time.
- Choose whole, half, quarter, eighth, or sixteenth-note durations.
- Apply sharp or flat accidentals to the next note.
- Select a key, time signature, and tempo.
- Render standard notation with abcjs and play it through the browser's synthesized instrument.
- Save melodies locally using IndexedDB (with a localStorage fallback).
- Open, delete, and create melodies; export ABC and MusicXML; back up and restore the library as JSON.
- Installable PWA with an offline app shell.

## Project structure

```text
melody-notebook/
├── index.html
├── manifest.webmanifest
├── sw.js
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── icons/
    └── icon.svg
```

## Run locally

A PWA needs to be served over HTTPS or localhost; opening `index.html` directly will not enable service workers.

With Python installed, open a terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a GitHub repository named `melody-notebook` (or another name you prefer).
2. Upload the contents of this folder to the repository root. Make sure `index.html` is at the root, not inside another nested folder.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your address will look like `https://YOUR-USERNAME.github.io/melody-notebook/`.

## Install on iPhone

1. Open the published HTTPS address in Safari.
2. Tap the Share button.
3. Scroll and choose **Add to Home Screen**.
4. Keep the suggested name or edit it to `Melody Notebook`, then tap **Add**.
5. Launch it from the new Home Screen icon.

## Important notes

- The notation and playback engine is abcjs 6.7.2, loaded from jsDelivr in `index.html`. The first visit requires an internet connection to load this library. The app shell itself is cached for offline use, but the notation renderer/playback library is not bundled in this starter release. For reliable fully-offline notation and playback, download the abcjs distribution file and place it at `js/abcjs-basic-min.js`, then keep the local script tag in `index.html` (replace the CDN script tag with `<script src="js/abcjs-basic-min.js"></script>`). The official documentation recommends hosting the library yourself: https://docs.abcjs.net/overview/getting-started
- Playback uses abcjs browser synthesis; the sound is a synthesized instrument rather than a recorded acoustic piano sample.
- Storage is browser-local. Clearing Safari website data can erase saved compositions. Use **Backup library** regularly and keep the JSON file somewhere safe.
- MusicXML export in this initial release writes a simple single-part melody. Complex engraving, ties, tuplets, chords, dynamics, and multiple voices are not yet supported.
- MIDI export is not included in this first release; ABC and MusicXML are available now.
- The note-entry staff is a treble-clef single-line melody editor. Key signature is included in the score rendering. Accidentals are applied to individual notes; full accidental carry-through rules are not yet implemented.

## Libraries and license

abcjs is an open-source music notation and synthesis library. See https://abcjs.net and its MIT license. This project is a small independent interface built around it.

## Security regression checks

The service-worker cache has been advanced to `melody-notebook-v2` so installed clients can fetch the patched application after deployment. The client avoids HTML-string insertion APIs. User-provided composition titles are encoded before being included in ABC text passed to abcjs, and imported melody data is normalized to an allowlist of supported note fields and values.

Run the focused security regression tests from the project root with Node.js 18 or newer:

```bash
node --test tests/security-rendering.test.js
```

The test suite checks that raw HTML insertion sinks are absent, hostile title markup is encoded, fallback messages are inserted as text nodes, and malformed imported note data is rejected while valid notes remain accepted.
