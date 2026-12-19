# Phase 7 · A morning walk through Mohenjo-daro

[Portrait film](phase-7/morning-walk.mp4) · [Static website ZIP](phase-7/site.zip) · [Desktop player](phase-7/player.jpg) · [Emulated phone](phase-7/phone.jpg)

![Eight frames from the finished film, from the aerial opening to the Great Bath](phase-7/storyboard.jpg)

The camera descends into the lower town, lingers at the well, visits a courtyard and its painted pottery, then climbs to the western mound. The last two shots show the proposed Great Hall and the Great Bath. Each shot lasts three seconds. This is a short selection from the scene. The longer guided walk remains in the interactive site.

Existing rough brick faces, uneven courses and chipped walls are visible under low sunlight. The degree of wear, the soundtrack and the route between buildings are artistic choices. The opening identifies the reconstruction and the foundation shot marks the name as proposed. See the [claim registry](../src/history/registry.json) and [source review](../SOURCES.md).

## Review and distribution

Serve the extracted ZIP over HTTP with index.html at the site root. The visitor guide opens reel.html, which renders the [camera path](../src/camera.ts) live using the same model as the walk. The separate MP4 adds fixed frame timing, fades and a stereo mix with footsteps. Keeping it separate avoids a video download for visitors.

The [manual build workflow](../.github/workflows/pages-build.yml) requires confirmation of free runner minutes and uploads a one-day build artifact. It has read-only repository access. No hosted run or deployment was performed. Publishing requires separate owner approval.

## Checks

- Production build succeeded. Vite warned about a 575.85 kB shared JavaScript chunk. All 23 Node tests passed, including camera clearance at all 576 samples, project-relative links and lossless model packing.
- All 28 files in the ZIP matched dist/ byte for byte. Chromium passed on desktop (920 × 580) and emulated touch (360 × 640) with the extracted site at /mohenjo-daro-experience/. Checks covered the walk, brick card, guide, Reel playback and pause, return to the city and standalone brick model. Paused titles stay legible through transitions.
- FFmpeg decoded the full 24 seconds. The portrait MP4 contains 576 H.264 frames at 540 × 960 and 24 fps with stereo AAC at 48 kHz. Peak audio measured −4.6 dB. Fixed-step recording does not measure interactive performance. The [Phase 6 measurements](phase-6.md) leave the 30 fps physical phone target unverified.

## Reproduce

Use Node 24, Python with Playwright, Chromium on PATH and FFmpeg with libx264 and ffprobe. The [project instructions](../README.md) cover the editable [Blender files](../assets), [generation scripts](../scripts), [GLBs](../public/models), [Three.js source](../src) and [licences](../ASSET_LICENSES.md).

```sh
npm ci --no-audit --no-fund
npm run build
node --test scripts/*.test.mjs
python3 scripts/site.py
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

In a second shell at the repository root, use a fresh directory for a new render. Keep the same directory to resume an interrupted capture.

```sh
export VIEWER_URL=http://127.0.0.1:4173/
export FRAMES="$(mktemp -d)"
python3 scripts/record.py
python3 scripts/score.py
bash scripts/encode.sh
```
