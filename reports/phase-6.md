# Phase 6 · Performance and access

![Lower town with the weathered wall and street well](phase-6/lane.jpg)

## Rendering

The lane originally submitted almost the whole town. Nine linked brick batches stretched across the entire model, so each group intersected the camera view. [Visibility filtering](../src/visibility.ts) now tests each brick and copies the matching baked-light sample alongside its transform. The original nine batches and the full 385,734-triangle GLB are preserved.

| View | Previous triangles | Revised triangles | Reduction | Previous → revised calls |
| --- | ---: | ---: | ---: | ---: |
| [Lane](phase-6/lane.jpg) | 385,686 | 148,944 | 61.4% | 145 → 77 |
| [House](phase-6/house.jpg) | 363,086 | 132,438 | 63.5% | 124 → 98 |
| [Street](phase-6/street.jpg) | 293,320 | 120,092 | 59.1% | 47 → 47 |
| [Steps](phase-6/steps.jpg) | 299,944 | 65,696 | 78.1% | 56 → 52 |
| [Bath](phase-6/bath.jpg) | 287,146 | 72,646 | 74.7% | 56 → 56 |
| [Foundation](phase-6/foundation.jpg) | 255,984 | 46,764 | 81.7% | 29 → 29 |

These are actual WebGL submissions at 480 × 300 with reduced motion, recorded by [profile.py](../scripts/profile.py) in Chromium on the same cloud host. The baseline was commit 5606ce7. The counts include instances and any reflection pass in the measured frame. They can vary with camera aspect, visibility and reflection reuse. In a short 14-frame lane sample, software rendering went from 2.74 to 6.84 FPS. This small sample measures both culling and adaptive quality.

The [moving view](../src/quality.ts) can drop to 56% on each axis when frames are slow. Water reflections use half-size targets at lower settings. Stopping restores the resting resolution. For thermal and memory headroom, the resting view is capped near 820,000 pixels with coarse pointers and 2.4 million otherwise. HTML and source links stay at the display resolution. At long distances small details may appear as the viewer approaches. The [overhead camera](phase-6/aerial.jpg) keeps the full neighbourhood view.

## Loading

The packed GLB uses 2,335,839 bytes, compared with 13,432,148 bytes for the original. The two paths deliver byte-identical Blender geometry. Only one model is requested. Light atlases and the brick colour map are 2048². The five other surface maps are 1024². The walk loads no audio files. The separate brick study loads only when requested.

The production build passed with the existing shared JavaScript size warning at 625.93 kB. The modern path totals 9,307,549 bytes on disk before additional HTTP compression. This sum includes HTML, the icon, fonts, walk scripts, CSS, packed model and all scene maps. It excludes the unused raw fallback, the separate brick study, test captures and sound sample.

Chromium reported **8,585,406 bytes** for the default load and **19,879,667 bytes** when browser decompression was deliberately disabled. Both were below 30 MB. These measurements sum HTTP response bodies for the local Vite production preview, excluding headers. Transport compression and caching may differ on another server.

## Walking and interaction

The full guided walk took **215.48 seconds** with sound on. It reached the Great Hall at (−52, 17) and elevation 7.2 m. The 480 × 300 Chromium window used ANGLE SwiftShader, a CPU renderer. Across 1,673 recorded drawing frames it averaged **7.76 FPS** and peaked at 184,918 submitted triangles per frame. Browser checks also ran on this shared machine during part of the traversal. The walking time met the three-to-four-minute goal. Performance on a mid-range phone remains unmeasured, so the 30 FPS goal is unverified.

- The simulation completed all segments forward and backward, climbed the court terrace and crossed the tank in both directions. The grid search checked 156,392 reachable positions at 20 cm spacing. The collision model excludes high drops and keeps the visitor inside the route boundaries. This sampling cannot prove that every possible movement is safe.
- [Access tests](../scripts/access.test.mjs) moved from route points to each exhibit and cast rays from 1.6 m above the floor against the exported geometry. The first attempt at the bangles hit the mat through the opening. A mat-only selection margin now resolves that tap, preserves direct hits and leaves unrelated surfaces untouched. All eleven entries are selectable from the walk.
- The desktop close-ups of pottery, weights, cart, ornaments, seal and washing area matched their Phase 5 counterparts pixel for pixel. These comparisons used the same viewport and JPEG settings. The moving water views were checked separately.
- The cards still separate 30 observations from five attributed interpretations. Two unsupported claims linked to cards remain withheld. All 38 unique external source URLs returned HTTP 200 with redirects followed. A successful response establishes reachability only. See the [historical review](../SOURCES.md).

## Touch screens

[Portrait entrance](phase-6/mobile.jpg) · [Well card](phase-6/mobile-well.jpg) · [Bath on mobile](phase-6/mobile-pool.jpg) · [Landscape foundation card](phase-6/landscape.jpg)

In a high-density emulation at 390 × 844 CSS pixels and device scale factor 3, the actual drawing buffer changed from 616 × 1332 at rest to 523 × 1132 during the sampled movement and back to 616 × 1332 on pause. With the packed model, the walk and card controls passed layout checks at 320 × 658, 844 × 390 and 390 × 844. These are emulated inputs and sizes. The physical-device performance goal still needs a real phone.

## Repeat the checks

Build and start the production server as described in [README](../README.md). Run the following commands from another terminal. Use `VIEWER_URL` to select a local production server on a different port.

```sh
npm test
python3 scripts/handheld.py
python3 scripts/profile.py
TIME_WALK=1 python3 scripts/profile.py
```

The last command takes about four minutes. Compare performance on an otherwise idle machine. The automated checks cover the project’s actual GLB and linked instances. They do not replace a review of the historical evidence or physical-device testing.
