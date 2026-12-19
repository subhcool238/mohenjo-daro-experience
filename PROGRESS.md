# Phase 0 · Infrastructure validation

- Preserved the complete supplied request and master scene brief byte for byte (20,506 bytes).
- Found an empty origin and initialized the unborn local branch as main. Debian 13 includes Blender 4.3.2 and its glTF exporter. Headless startup succeeded.
- Next steps are the test brick, production viewer build, browser validation and preservation. No Phase 1 work authorized.

- Generated assets/brick.blend and public/models/brick.glb via scripts/brick.py. Reopened the BLEND in background mode and confirmed one editable test mesh with two packed maps. GLB has one primitive, 31,772 triangles, embedded base colour and normal textures, and 0.28 × 0.14 × 0.07 m bounds (illustrative). Draco unavailable and unused. Next check is rendering the actual export.

## Validation completed · awaiting Phase 1 approval

- Added a second explicit random seed after finding varying vertex positions. Two independent Blender runs produced identical GLBs. SHA-256 is `3fb48c1ceb85b65471cb9510ef33c1e3c672a9a91e0d858faa9b58e5171420da`. BLEND binary identity is not required. Reopened the final BLEND and confirmed its dimensions, 15,888 mesh vertices and two packed images.
- Implemented the Vite/TypeScript viewer and Playwright smoke test. Fixed clipping of the mobile height label seen in the first screenshots. Both final runs passed after a frozen install and production build. See [validation details](reports/phase-0.md).
- Added setup and deployment boundaries in README.md, asset attribution in ASSET_LICENSES.md, and historical review status in SOURCES.md. Saved tested installation and startup instructions as an unpublished cloud environment draft.
- Preserve the generated models, screenshots, code, lockfile and full brief on main. No GitHub Actions, Pages, paid infrastructure or API keys used.
- Stop here. Only after explicit approval begin Phase 1 source checks and claim registry work. No architectural blockout, walkthrough or public deployment has begun.

## Phase 1 · Approved and in progress, source access blocked

- Confirmed Phase 0 commit 7a9e46d on origin/main. Preserved the original brief unchanged.
- Checked all seven publisher hosts. HTTPS proxy CONNECT failed with HTTP 403 before any source content arrived. Saved a restricted network-domain draft for review. The running instance still has no custom allowed hosts. See SOURCES.md for attempted destinations and next checks.
- Added src/history/registry.json with 12 leads, 55 unverified propositions, brief line references, specific verification questions, reconstruction disclosures and mappings for ten object cards plus the foundation. No article has been treated as read. No historical claim is approved for display.
- Added src/history/cards.ts and scripts/history.test.mjs. All four registry tests passed on Node 24.22.3. TypeScript and the Vite build passed with the existing large-chunk warning. No viewer or asset changes, so no new scene screenshots.
- Next step within Phase 1 is to retry the publishers after network access changes or review supplied source copies. Check original URLs and evidence, populate reviewed wording and citations, and report unresolved questions before requesting Phase 2 approval. No architectural modelling or deployment authorized.

## Phase 1 • Historical review completed 18 December 2026, awaiting Phase 2 approval

- The running instance adopted unrestricted access. UNESCO and Harappa both returned HTTP 200. Reviewed the supplied leads, Mackay’s excavation text, Kenoyer’s research, museum records, archaeological photographs, Marshall’s projection and Wheeler’s plan. The unidentified Tribune article remains unavailable. No source images were imported into the project.
- Updated SOURCES.md and src/history/registry.json. Of 55 propositions, 45 have supported, sometimes narrower wording and 6 are attributed estimates or interpretations. Four entries remain withheld. The household ratio, combined doorway details and claim of no grain lack adequate support. Sound design stays a reconstruction disclosure. The registry cites 46 distinct records, including individual sections and captions.
- The walk should compress distances transparently. Keep mixed street access, differentiate fired walls from mud platforms, drain the tank toward its southwest outlet and distinguish the adjacent foundation from the separate L Area hall. A single simultaneous layout at 2500 BCE is not established.
- Updated existing Study notes with reviewed brick text and two references. npm run test:history passed 5/5. TypeScript and Vite built successfully with a 646.06 kB minified JS chunk warning (166.18 kB gzip). npm test passed desktop and touch-enabled mobile viewport checks, including notes and citation count, with no browser errors. See reports/desktop-notes.png and reports/mobile-notes.png. No physical-device test.
- Await explicit approval before Phase 2. No blockout, detailed scene production or public deployment has begun. The original project brief remains unchanged.

## Phase 2 • Approved, spatial validation in progress

- Created a modular massing study in scripts/town.py. It generates assets/town.blend, public/models/town.glb and the shared navigation and plan data in src/town.json. The route compresses separate excavated examples. The entry court, house, approach and 7.2 m rise are design choices.
- Tested the controller on the 347.92 m horizontal route at 1.62 m/s. The first checks exposed a Bath curb taller than the controller could cross together with its first step. Split the coping around both stair openings and moved the foot-of-stairs waypoint clear of a riser. All four movement tests now pass, including both directions, the upper terrace, Bath steps, wall sliding and well. Viewer and visual checks still in progress.

### Phase 2 • Browser walk and verification

- Added the first-person walk, a six-stop plan with a position marker, keyboard, mouse and touch input, and optional guided travel. The original brick study lives at brick.html and links back to the lane. Both entries build together.
- Reopened the metric BLEND with 54 mesh objects. A separate Blender run produced byte-identical town.glb and town.json. The browser received the same GLB bytes as the committed model. Moved the continuous ground plane out of the spatial index to avoid allocating hundreds of thousands of redundant cells.
- TypeScript and Vite passed with a shared 574.52 kB JS chunk warning. All five history tests, walk and brick browser checks passed. The movement suite now also checks every waypoint elevation and explores the reachable surface on a 20 cm grid. All five movement tests passed, sampling 225,886 positions. Chromium exercised desktop and touch-emulated mobile sizes. A timed browser traversal and the final spatial review record are pending.

### Phase 2 • Spatial review ready, awaiting approval

- Measured 220.21 seconds (3:40) end to end in 480 × 300 Chromium software WebGL, arriving at the foundation at elevation 7.2 m. The 347.92 m plan length gives 214.77 seconds (3:35) at the selected speed. The target is 3–4 minutes.
- Adjusted touch control spacing for small phones and narrow tablets. Verified spacing at five additional viewport sizes. Rebuilt and reran all five movement checks and the desktop and mobile walk tests successfully. No physical-device measurements.
- Saved [the review report](reports/phase-2.md), [overhead plan](reports/phase-2/plan.png), six desktop viewpoints and two touch viewport captures. Updated README and asset credits. The original brief remains unchanged.
- The route is a historical composite. Other houses are exterior blocks, the tank is dry and shading is temporary. Stop for owner approval of the spatial layout before Phase 3 detailed modelling. No publishing, paid services or build automation enabled.

## Phase 3 • Approved with a visual correction

The owner approved the spatial layout and asked for a rougher, more realistic city. Carry this through to the final video. Retain coarse surfaces, construction tolerances, uneven roof edges, isolated breakage and repairs in close shots and long views. Preserve the sense of an inhabited settlement. Damage locations and finishes are artistic choices. The original brief is preserved. Only asset production is in scope here.

### Asset production and reproducibility

- Extended scripts/town.py with craft.py, masonry.py, house.py and catalogue.py. Added irregular parapets and repairs, individual well wedges and rope, reed shade, worn treads, edge-laid tank paving, a sloping washing area and the household collection. Reused a reduced copy of the original editable brick. Added reconstruction metadata and verified claim identifiers to the meshes. The GLB contains ten object identifiers and the separate foundation.
- Reopened assets/town.blend with Blender 4.3.2. The scene contains 4,139 objects and 141 meshes. A second generation in a separate directory reproduced the GLB, town.json and four procedural surface maps byte for byte. The 7,353,812-byte GLB has 317,258 triangles including all 3,998 GPU instances in nine shared groups. Both asset tests and all five navigation tests passed, including a 225,631-position grid check.
- Generated fired clay, soil, wood grain and masonry detail with scripts/surfaces.py. These are diffuse detail maps for inspection. Lighting, water and the final video remain separate phases. Browser validation is in progress.

### Phase 3 • Review ready, awaiting Phase 4 approval

- Added object picking, close-up framing, angle adjustment and keyboard/touch browsing to the production walk. Visitors can return to their exact walking position. Saved [before and after views, the object gallery and verification](reports/phase-3.md). Documented historical limits in SOURCES.md and preserved the owner's filming direction in AGENTS.md.
- The first inspection revealed incomplete pottery bands and weak object contact. Aligned the painted bands, added local contact masks, varied the frontage and replaced repeating damage with more selective repairs. Kept the Bath floor more regular than the parapets.
- TypeScript and Vite passed with a 625.14 kB shared chunk warning. The initial files total 10,634,659 bytes on disk. npm test passed all 12 Node checks and both browser suites with no errors at desktop and touch-emulated mobile sizes. No physical phone performance test or full timed run of the detailed scene.
- Await approval before Phase 4 materials, lighting and water. Preserve the roughness in the finished lighting and eventual Reel. No video, paid services, public deployment or build automation.

## Phase 4 • Approved, morning bake and water meshes

- Added scripts/daylight.py to bake sunlight and local sky visibility on the CPU using the actual Blender geometry. The final bake took 29.46 seconds in this environment. Two 2048² PNGs supply the lower and upper lightmaps. The second UV set carries atlas coordinates and 3,998 linked brick instances have separate sun probes. Generated two 1024² rough surface normal maps. No live shadow map is needed in the walk.
- Added two editable, level water surfaces to the model. The Bath holds 1.32 m of water and the well surface sits 0.51 m below the rim. Both levels are artistic choices. Checked the camera path down and up the tank in each direction with 0.28 m clearance at the lowest walking level.
- Reopened the BLEND with 143 meshes, including the two water surfaces and 141 meshes with the Morning UV layer. A second isolated run reproduced the GLB, JSON, both lightmaps and both normal maps byte for byte. The GLB is 12,330,912 bytes and covers 317,426 triangles including every instance.
- Reflection testing exposed a mismatch between the water height and exported coordinate order. Corrected the conversion and added automated mesh-height, UV, lighting and walking clearance checks. All 15 Node checks passed. Browser and motion validation in progress.

### Phase 4 • Review ready, awaiting Phase 5 approval

- Connected the exported lightmaps and material normals in src/render.ts. Added src/water.ts with filtered local planar reflections, depth-dependent colour, ripples near the visitor and reduced-motion support. Updated the guide to disclose the chosen water levels. Preserved worn edges, patchy surfaces and asymmetry.
- Production build passed with a 625.20 kB shared chunk warning. The initial walk files total 18,686,323 bytes before HTTP compression. All 15 Node checks passed. Walk and brick tests passed at desktop and touch-emulated mobile sizes. Both showed water motion and pixel-identical reduced-motion frames. Checked a full browser crossing from the south steps to the north steps at 720 × 460. No browser errors.
- Saved [Phase 4 review and captures](reports/phase-4.md), documented the build, assets, historical limits and reproducibility. The physical phone frame rate and end-to-end duration with these effects remain unmeasured. No paid services, automation, public release or video.
- Stop here for approval before Phase 5 educational cards and spatial audio.

## Phase 5 · Approved, reference photographs and neighbourhoods

- Compared the supplied excavation photographs with the owner’s requested Britannica article. Recorded the evidence and reconstruction limits in SOURCES.md. The illustrated map informed a visual comparison only. The later Buddhist stupa and modern features are omitted.
- Added scripts/quarters.py, staggered roof spans around yards, 12 upper compounds, stepped terraces, 1,286 further linked units, exposed wall ends and scattered chips. Adjusted the brick colour range, short faces, rough beds, sky and shading. Fixed a ground lighting discontinuity found from above. Regenerated the town and maps with a 38.2 s CPU light bake.
- Reopened the BLEND with 5,431 objects and 147 meshes, including 145 with Morning UVs. An independent rebuild reproduced the GLB, JSON, both lighting atlases and all six surface maps byte for byte. The model has 385,734 triangles counting 5,284 instances. The four export checks and the six existing walking checks passed, including 156,392 reachable grid positions.
- Phase 5 visitor features and browser validation are in progress. No release or video.

### Phase 5 · Educational cards and spatial audio

- Connected ten object cards and one architectural interpretation to the reviewed registry through src/exhibit.ts. Linked the original publications and kept source locators. Attributed estimates, hypotheses and reconstruction choices appear separately from evidence. The scrollable panel adapts to touch screens, preserves a clear view of the object and returns to the visitor's position. Added an adjustable overhead view to the site map.
- Implemented procedural wind, birds, cattle, water, well fittings, pottery, grinding, cart and footsteps in src/timbres.ts, src/sound.ts and src/acoustics.ts. Sound starts on request. Changed the reverb buffer to match the output sample rate after an initial startup failure. Fixed a duplicate sound handler during inspection that interfered with muting.
- Added scripts/audio.py and extended scripts/visit.py and scripts/walk.test.mjs. The independent 44.1 and 48 kHz tests measured channel reversal and attenuation with distance, and verified four types of footstep plus suspension and resume. npm test passed all 17 Node checks and both browser suites on desktop and touch emulation. Saw nonzero audio after activation, verified all eleven cards and captured both layouts. No browser errors. The production build passed with a 625.91 kB shared chunk warning.
- Updated README.md, SOURCES.md and ASSET_LICENSES.md. Saved the [Phase 5 review](reports/phase-5.md) with screenshots and a 28-second stereo recording. The clip uses scripted positions to sample each zone and 9 dB of extra gain for review.

### Phase 5 · Review ready, awaiting Phase 6 approval

- Replaced a missing font glyph on outbound links with a drawn arrow and added new-tab announcements. Rebuilt, reran all 17 Node tests and rechecked all eleven panels on desktop and touch emulation. The revised captures use reduced motion. The initial walk files total 20,401,102 bytes before HTTP compression.
- Physical device frame rate, speaker listening, screen reader testing and a timed browser traversal of this revision remain unverified. No new services, public release, paid tools, automation or final video. Stop for owner approval before Phase 6.

## Phase 6 · Approved, rendering and loading

- Measured the Phase 5 production build in a separate local server. At 480 × 300 the entrance submitted 385,686 triangles across 145 WebGL calls. The nine brick batches were large enough to intersect the camera frustum from almost everywhere.
- Added src/visibility.ts to compact per-camera transforms with their baked sunlight data, and to hide distant details. Added src/quality.ts for bounded moving resolution with full still quality and a smaller moving reflection target. Kept the aerial overview and the exported geometry. Subdivided the guided simulation on slow frames and paused it on hidden tabs.
- Vite now packs the original GLB losslessly using Node gzip. The browser uses DecompressionStream when available and loads the original GLB otherwise. The packed file measures 2,335,839 bytes against 13,432,148 bytes raw. Browser tests compare the decoded bytes to the Blender export.
- On the same local software renderer the revised entrance submitted 148,944 triangles across 77 calls. At the six stops the reduction was 59–82%. A short 14-frame lane sample moved from 2.74 to 6.84 FPS. This is a SwiftShader sample with adaptive resolution. The 30 FPS phone target remains unverified.
- A walking-height ray test found that the opening in a bangle hit the reed mat. Added a small selection margin on the display surface only, while preserving occlusion. A ray to every card now resolves from a reachable eye position. The 21 Node checks passed. Browser, mobile and timed validation are in progress.

### Phase 6 · Review ready, awaiting Phase 7 approval

- Production build passed with the existing 625.93 kB shared chunk warning. Chromium measured 8,585,406 bytes of initial HTTP response bodies using the packed model and 19,879,667 with the original GLB fallback forced. Both decoded models matched the Blender export. All eight scene maps verified at 1024² or 2048².
- Timed the full 347.92 m guide with sound at 480 × 300 on SwiftShader. The walk reached the Great Hall after 215.48 seconds. Over 1,673 drawn frames it averaged 7.76 FPS, peaking at 184,918 submitted triangles per frame. Some browser checks overlapped the timing run. There was no physical phone or hardware GPU. The 30 FPS mid-range phone target remains unverified.
- All 21 Node checks passed, including all eleven walking-height exhibit rays and 156,392 sampled positions. Desktop and emulated touch browser checks passed for the walk and standalone brick study. A renamed mobile Bath capture initially ran the wrong colour assertion. Corrected the test and reran the mobile suite successfully, including water motion and reduced motion. Verified mobile layout in both orientations, compressed loading and resolution recovery at emulated 3× density with scripts/handheld.py.
- Checked the 38 distinct outgoing card URLs, all HTTP 200 following redirects. Kept the separation of observation and interpretation. Saved the [Phase 6 report and captures](reports/phase-6.md). No public site, automation or video. Await Phase 7 approval, with publication still subject to separate approval.

## Phase 7 · Approved, camera route and static build

- Added a 24-second portrait route with eight camera and subject rails in src/camera.ts. The new reel.html player uses the same GLB, baked sunlight, water shader and Web Audio graph as the walk. The visitor guide links to it. Playback starts from a visitor action. The film includes an opening reconstruction notice and labels the foundation name as proposed.
- Reviewed the first renders and adjusted the courtyard and stair angles to show more of the architecture. Added fixed-step recording, offline audio rendering and MP4 encoding scripts. Kept the wall losses, brick variation, uneven roofs and original lighting.
- Added a manual, read-only build workflow with no deployment step. The production build passed with a shared Three.js chunk warning at 575.85 kB. All 23 Node checks passed, including 576 camera positions, project-relative static paths and packed GLB identity. No hosted workflow run or publishing. Archive browser tests and film export are in progress.

### Phase 7 · Film and release package review

- Rendered 576 frames of the actual town. FFmpeg decoded the full 24-second 540 × 960 H.264 film with stereo AAC and measured a peak of −4.6 dB. Reviewed the eight shots in the [storyboard](reports/phase-7/storyboard.jpg). The MP4 is separate from the site.
- The initial archive test rejected same-origin blob URLs created by the model loader. Restricted the exception to local blobs and retained the project path check for HTTP. Desktop and emulated touch tests then passed. A phone capture showed a title paused partway through a fade. Updated the live player to hold titles at full opacity while paused, including after resize. Recording still uses fades.
- Rebuilt, passed all 23 Node tests again and verified all 28 archived files against dist/. The extracted package passed Chromium checks under /mohenjo-daro-experience/ at 920 × 580 and 360 × 640 with touch emulation. Reviewed both paused screenshots. See the [release report](reports/phase-7.md) for links, source inventory and reproduction steps. Physical phone performance remains unverified. No hosted run or deployment. Await separate publication approval.

## Owner revision · Six short visits

- Rebuilt cart, necklace, well, street channels, wall edges, bathing platform, Bath and foundation. Regenerated editable Blender, GLB, maps and catalogue. Reviewed new desktop and touch captures in reports/revision. The cart retains solid wheels per owner choice. Historical and visual limits are in SOURCES.md.
- Added instant named destinations, contextual inspection, a 42-second guided sequence, mouse-look and click/tap-only guide activation. Hold Shift to point. Long paths remain available on foot. The Instagram page exposed its caption only. The supplied screenshot guided the short format.
- Remixed nine credited recorded impacts and layered stereo ambience. The post-fade drain signal dropped below 1% of its two-metre RMS at seven metres at both 44.1 and 48 kHz. Reversing orientation swapped channels.
- Production build passed with the 575.85 kB shared chunk warning. All 25 Node checks passed including collision and all exhibit rays. 375,778 triangles. Desktop 1440 × 900 and emulated touch 390 × 844 passed including 11 cards and water motion. Initial HTTP bodies measured 10,080,826 and 22,091,896 bytes respectively with the latter using the uncompressed model. In concurrent software-rendered tests the guide reached the Hall in 45.09 seconds at 1.66 FPS. No physical device result.
- Verified the standalone HTML contents in offline Chromium with the guide and contextual well card. Checked integrity of the 29-file site ZIP. Earlier Phase 7 video and archive remain historical. No publication.

## Owner revision · Entry and full rotation

- Added a loading dialog and explicit entry after the first rendered view. Desktop mouse entry requests pointer lock. Escape releases it and clicking empty space requests it again. Removed the grab cursor. Added instant 1–6 jumps, closer arrival points and a 24-second optional guided walk.
- Removed the horizontal limits from the aerial view and all eleven inspections. Mouse movement, repeated swipes and J/L turn continuously. Vertical tilt stays bounded. Reverse captures exposed wall and roof obstructions in the two bathing views. Raised those orbits and checked the revised reverse captures.
- Updated water reflections on camera changes and blended four fading footfall waves while wading. Calmed the surface and bounded animation time after slow frames. This remains a visual simulation.
- Built the site with the existing large chunk warning. All 25 Node tests passed. Offline Chromium with software rendering verified mouse lock, relative rotation beyond a full turn, wading, Space staying idle and the guided ending at the Hall. Checked the final offline build with synthetic mouse movement past 360° in the aerial view and all 11 inspections. Two emulated touch swipes reached 9.67 radians of rotation and the Bath shortcut worked. ZIP integrity passed. Physical device performance and perceived water smoothness still need owner review. No publication.

## Owner revision · Return to first-person walking

- Removed the centre marker and all scene-click inspection. Each destination takes the visitor directly to its walking pose. A mouse click in the scene captures the pointer again. Objects, Look closer and O still open inspections.
- Shift adds 60% to the local pace. Space gives a short gravity-based hop with overhead clearance and silent feet in flight. The existing ground collision rules remain in force, so jumping cannot bypass walls or drops. Wading and stairs slow movement. Smoothed the camera path over both Bath stairs and reduced water distortion.
- Spaced footsteps farther apart and removed the synthetic grit and extra impacts from sand. Comparing original and revised 24 kHz sample RMS showed reductions of 7.4–7.5 dB for all three sand clips.
- Offline Chromium with software rendering passed click recapture and repeat clicks at all six destinations, jump and landing without starting the guide, Shift movement into the Bath and returning to the well. After that check the stair interpolation test caught a small final drop. Extended the slope to the pool bed. Production build, all 27 Node checks and ZIP integrity passed. The existing large chunk warning remains. Physical-device sound and smoothness need owner review. No publication.

## Owner revision · Rooftop travel and visible Bath wakes

- Replaced the free-walk camera hop with gravity, vertical collision, head clearance and landings. The guided route keeps its guarded steps. Press R to reach a nearby roof or choose a landing in the aerial view. Added a touch jump control. Generated 1,168 extra collision bounds from the existing Blender layout with the collision-only option. Buildings modelled as solid masses remain solid. Decorative details and the distant horizon are outside the walkable architecture.
- Subdivided the Bath surface at runtime and displaced it with six expanding, damped waves plus a speed-dependent disturbance close to the walker. Waves travel faster than wading and affect reflected light. Reduced motion still freezes water. This is an interactive approximation.
- Offline Chromium verified the initial roof shortcut, a jump down from 3.3 m to the lane, a walk into the pool and an aerial landing. Inspected consecutive frames from the low wading camera. Production build passed with the existing chunk size warning. All 31 checks passed, including a running jump between buildings, jumping from the courtyard roof, dropping into the pool from the side and walking out. The site ZIP passed integrity verification. Physical phone performance and every possible landing remain unverified. No publication.
