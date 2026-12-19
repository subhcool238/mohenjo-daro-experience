# Mohenjo-daro · A morning walk

Explore a three-zone architectural study inspired by the Mature Harappan city. The route links a well and covered drain, a courtyard house and a raised precinct with the Great Bath and adjacent foundation. It combines evidence from different areas and phases. The historical [source review](SOURCES.md) explains what is known and what is reconstructed.

[Film and static package](reports/phase-7.md) · [Performance and access](reports/phase-6.md) · [Cards, sound and neighbourhoods](reports/phase-5.md) · [Morning light and water](reports/phase-4.md) · [Object gallery](reports/phase-3.md) · [Overhead plan](reports/phase-5/plan.png) · [Earlier layout](reports/phase-2.md) · [Project brief](PROJECT_BRIEF.md) · [Development rules](AGENTS.md) · [Progress](PROGRESS.md)

![Street well with its evidence, interpretation and source](reports/phase-5/detail-well.jpg)

## Explore

- Select **Enter experience** after loading. Move with WASD or the arrow keys. Move the mouse to turn freely. Escape releases the pointer for menus. Click anywhere in the scene after choosing a stop to resume mouse look. Hold Shift for a faster pace and press Space to jump. Swipe to look around or turn with J and L and tilt with I and K. On touchscreens drag the circular stick to move and swipe the view to look.
- Click or tap **Guided walk** for six four-second visits. Space and Enter cannot start it. Select any named stop to start there and **Look closer** for its object. Manual input pauses the walk. At the last stop **Walk again** restarts it.
- Use M for the site map or keys 1–6 to travel to a stop. Choose **View from above** on the map to see the raised western neighbourhood, then move the mouse sideways, swipe or hold J or L to circle the city. Drag vertically to tilt. Select **Choose landing** and click a clear roof or street to walk there. Press R for a nearby roof or use **Nearby roof** on the map. You can walk off edges or jump between surfaces. Touch users have a Jump button. Press H for the visitor guide. Escape closes dialogs.
- Select **Objects**, **Look closer** or press O to inspect it. Move between the ten objects and the foundation with the left and right arrows, rotate 360° with the same controls as the aerial view and return with Escape or **Return to walk**. The walk pauses during inspection. Scroll through the card to compare excavated evidence with interpretation. Expand **More sources** to see all references. Links open in a separate tab.
- Select the speaker or press V for reconstructed sound. The walk starts silent. Headphones help with direction. Try walking past the well, stepping under the roof beside the washing area and descending into the Great Bath.
- Visit the separate baked brick study from the guide. Drag to orbit and scroll or pinch to zoom. Study notes include measurements and references. Select the site name to return to the lane.

## Run in Codex Cloud

Use the existing checkout at /workspace/mohenjo-daro-experience. The image already included Debian Blender 4.3.2, Node 24.22.3, npm 11.19.1, Chromium, Python 3.12.14, Playwright 1.62.0, NumPy and Pillow 13.0.0. No system install, API keys, paid services or external asset hosting are required. Use the writable workspace cache when the home directory is read-only.

```sh
cd /workspace/mohenjo-daro-experience
export npm_config_cache=/workspace/scratch/npm
npm ci --no-audit --no-fund
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

In a second terminal run `npm test` from the same directory. This runs historical, model and movement tests plus headless Chromium with software WebGL against the production build. It refreshes the screenshots in reports/ and reports/revision/. Review changes before committing. Set `VIEWER_URL` for another origin. Use `TIME_WALK=1 python3 scripts/profile.py` for a timed traversal with sound and WebGL counters. Run `python3 scripts/profile.py` for a short six-stop comparison or `python3 scripts/handheld.py` for a high-density touch and rotation test. These three commands run against the same production server as `npm test`. For hot reload use `npm run dev`. With that server running on port 5173, `python3 scripts/audio.py` checks stereo direction, distance, footsteps and mute at 44.1 and 48 kHz. Set `DEV_URL` if using another port. The viewer needs WebGL 2.

## Generate or edit

The committed models are ready to use. Preserve manual edits before regeneration. Run `npm run build` again after exporting.

- `npm run surfaces` generates four colour maps and two normal maps in public/surfaces/ with Python, NumPy and Pillow. The viewer loads these alongside the GLB. Blender uses the shared base materials.
- `npm run town` reads assets/brick.blend and src/history/registry.json, then executes [town.py](scripts/town.py) in headless Blender. It writes [town.blend](assets/town.blend), [town.glb](public/models/town.glb) and [town.json](src/town.json). The generator also records the surrounding courts and upper spans in src/outer.json. Use `blender -b --python scripts/town.py -- --collision-only` to regenerate just these bounds. The town JSON contains the matching solids, plan, route, stops and inspection cameras. Author geometry in metres with X east, Y up and Z south in web coordinates. The generator converts these to Blender’s Z-up axes. It also bakes two visibility maps in public/sun/ with [daylight.py](scripts/daylight.py). Regenerate and preserve these five outputs together when changing geometry or sun direction.
- `npm run asset` executes [brick.py](scripts/brick.py) and writes assets/brick.blend and public/models/brick.glb. It creates a metric test mesh with worn edges and two packed 1024² maps. For a full rebuild run this before generating the town.

[craft.py](scripts/craft.py) creates shared mesh shapes and materials. [masonry.py](scripts/masonry.py) builds architectural details. [quarters.py](scripts/quarters.py) lays out neighbouring compounds, terraces and broken wall ends. [house.py](scripts/house.py) adds domestic furnishings. [catalogue.py](scripts/catalogue.py) assigns evidence identifiers and inspection views. Blender exports linked masonry meshes with EXT_mesh_gpu_instancing. Run `npm run test:assets` to check the exported identifiers and triangle budget.

## Browser architecture

Vite builds three relative entry points. The [Reel](reel.html) renders the camera rails through the same Three.js viewer. The root walk uses [visit.ts](src/visit.ts) for input, guided travel and overlays, [walk.ts](src/walk.ts) for collision and ground height, [plan.ts](src/plan.ts) for the SVG map and [render.ts](src/render.ts) for GLTFLoader, the camera and baked lighting. [water.ts](src/water.ts) animates the two exported water meshes and reuses a small planar reflection target. The operating system’s reduced-motion setting freezes the ripples. The brick viewer uses [brick.html](brick.html) and [main.ts](src/main.ts). Both load their actual Blender exports. See [asset credits](ASSET_LICENSES.md).

## Rendering budget

Production builds create `dist/models/town.pack` using lossless gzip. The renderer fetches this or the original GLB, according to the availability of browser decompression. Development uses the GLB directly. Keep both files in the production output. The browser suite verifies decoded byte identity for both paths.

[Visibility](src/visibility.ts) filters linked masonry against the camera and copies the corresponding visibility samples in the same order. Near objects keep their full Blender detail. [Quality](src/quality.ts) responds to measured frame intervals and restores the resting resolution after movement. [Picking](src/picking.ts) resolves small objects on the mat. Recheck [walking access](scripts/access.test.mjs) after moving any exhibit.

## Sound workflow

[Sound](src/sound.ts) creates one Web Audio context on request. [Timbres](src/timbres.ts) mixes field recordings, procedural ambience and an impulse response on the device. [Acoustics](src/acoustics.ts) selects floor and shelter from the walking position. Keep bounds and emitter positions aligned with Blender when editing a room or moving an object. Footsteps respond to distance travelled after collision checks. Jumps between stops and close-ups stay free of extra footsteps.

## Lighting workflow

Run `npm run surfaces`, `npm run town` and `npm run build` in the existing checkout. The second command uses Blender CPU ray queries. The map names, channels and UV convention are documented in [the Phase 4 report](reports/phase-4.md). The editable scene and GLB contain the receiver UVs and water surfaces. The browser loads the external maps, applies the morning lighting and renders reflections. A generic GLB viewer will show the base materials only.

## Deployment boundary

The build emits dist/ with relative paths. Serve its contents over HTTP, including models/, assets/ and licenses/. Keep dist/ generated. Git tracks the editable source, GLB, lockfile, scripts and validation screenshots. The [manual workflow](.github/workflows/pages-build.yml) builds and checks the site on a standard Linux runner and retains an artifact for one day. It has read-only repository permissions and requires confirmation of available free minutes. There is no push trigger, Pages deployment or live URL. Publication requires separate approval.

Run `python3 scripts/site.py` after the build to package dist/ and test the extracted ZIP at /mohenjo-daro-experience/ locally. Select **Watch the 24-second tour** in the visitor guide or open reel.html. Use **Play with sound** to start and **Walk the city** to return. See [recording instructions](reports/phase-7.md).

## Historical review • Phase 1

Read [source access and review status](SOURCES.md) before using the [claim registry](src/history/registry.json). From Node 24 run `npm run test:history`. The [card data function](src/history/cards.ts) returns reviewed content and pending claim IDs for the ten objects and separate foundation entry. The existing brick viewer uses the reviewed statements and references in Study notes. See the [desktop](reports/desktop-notes.png) and [mobile](reports/mobile-notes.png) captures. The [walk panels](src/exhibit.ts) group reviewed citations by URL and retain their individual locators.

## Short visit edition

After building, run `node scripts/offline.cjs ../shared/Mohenjo-daro-42s.html` for a self-contained walk on a modern WebGL 2 browser with DecompressionStream. The separate Reel and brick study are available in the HTTP build. References open online. Earlier phase reports, MP4 and ZIP show their original versions. [New captures](reports/revision/) show the current walk.
