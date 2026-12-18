# Mohenjo-daro · Historical review and brick viewer

An interactive, single-brick test of the cloud Blender → GLB → Three.js pipeline. The full heritage walk requires later approvals. See [the complete request](PROJECT_BRIEF.md), [development rules](AGENTS.md) and [progress](PROGRESS.md).

![Browser render of the exported brick](reports/desktop.png)

## Run in Codex Cloud

Use the existing checkout at /workspace/mohenjo-daro-experience. The image already included Debian Blender 4.3.2, Node 24.22.3, npm 11.19.1, Chromium, Python 3.12.14, Playwright 1.62.0 and Pillow 13.0.0. No system install, API keys, paid services or external asset hosting are required. Use the writable workspace cache when the home directory is read-only.

```sh
cd /workspace/mohenjo-daro-experience
export npm_config_cache=/workspace/scratch/npm
npm ci --no-audit --no-fund
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

In a second terminal in the same checkout run `npm test`. This uses headless Chromium with software WebGL on the local build only. It refreshes the six PNGs in reports/. Review changes before committing. For hot reload use `npm run dev` instead of preview. A WebGL 2 browser is required.

Drag to orbit, scroll or pinch to zoom. Use the on-screen controls for dimensions, rotation and reset. Focus the canvas for arrow keys, +/− and Home. Study notes explain the assumed dimensions.

## Generate or edit

The committed GLB is ready for use. To regenerate both model files run `npm run asset` in the cloud checkout. It runs the following command.

```sh
blender -b --factory-startup -t 4 --python-exit-code 1 -P scripts/brick.py
```

The script creates one metric mesh, shapes worn edges, normalizes the bounds and packs two 1024² procedural maps. It writes assets/brick.blend and public/models/brick.glb. Regeneration overwrites both, so preserve edits first. Use the script as the reproducible source and rebuild after exporting. GLB uses Y up, with length along X and width along Z. The editable Blender file uses Z up.

The Vite entry point is index.html. src/main.ts loads the real GLB via GLTFLoader, validates its bounds and sets up orbit controls, projected measurements and lighting. The only other surfaces are shadow receivers. Rendering is event-driven except during auto-rotation. src/style.css handles responsive layout. See [asset credits](ASSET_LICENSES.md) and [source status](SOURCES.md).

## Deployment boundary

The build emits dist/ with relative paths. Serve its contents over HTTP, including models/, assets/ and licenses/. Keep dist/ generated. Git tracks the editable source, GLB, lockfile, scripts and validation screenshots. No hosting or automation has been enabled. Only after explicit deployment approval in a later phase should a free Pages workflow build and upload dist/ and verify the repository subpath.

## Historical review • Phase 1

Read [source access and review status](SOURCES.md) before using the [claim registry](src/history/registry.json). From Node 24 run `npm run test:history`. The [card data function](src/history/cards.ts) returns reviewed content and pending claim IDs for the ten planned objects and separate foundation entry. The existing brick viewer uses the reviewed statements and references in Study notes. See the [desktop](reports/desktop-notes.png) and [mobile](reports/mobile-notes.png) captures. The full card UI belongs to Phase 5.
