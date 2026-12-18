# Phase 2 · Spatial review

The walk starts on the eastern edge of the lower town. It passes a street well, enters a house from the lane, returns through a second doorway and turns onto a broader street. A westward climb leads to the Great Bath and the foundation southwest of it.

![North-up plan with route, six stops and 20 metre scale](phase-2/plan.png)

## Viewpoints

Distances follow the horizontal centreline. Times below are calculated at 1.62 m/s, with no pauses. Select a screenshot to inspect the full frame.

| Stop | Distance | Arrival | Desktop capture |
| --- | ---: | ---: | --- |
| 1 · Lower town lane | 0 m | 0:00 | [Well and covered drain](phase-2/lane.png) |
| 2 · Courtyard house | 59.00 m | 0:36 | [Open court and upper stairs](phase-2/house.png) |
| 3 · Main street | 104.72 m | 1:05 | [Street width and frontage](phase-2/street.png) |
| 4 · Citadel steps | 190.72 m | 1:58 | [Approach to the mound](phase-2/steps.png) |
| 5 · Great Bath | 268.12 m | 2:46 | [South stair and colonnade](phase-2/bath.png) |
| 6 · Great Hall | 347.92 m | 3:35 | [Foundation and passages](phase-2/foundation.png) |

![View from the Great Bath steps](phase-2/bath.png)

Touch emulation at 390 × 844 captured the [starting lane](phase-2/mobile.png) and [Great Bath](phase-2/mobile-bath.png). The guided route skirts the tank. During free exploration visitors can descend its two staircases, climb to the house terrace or explore the foundation passages. Those detours are outside the timed route.

## Layout choices for review

- **Lower town.** The lane narrows to about 3 m between walls. The well stands in a wider opening. The 9.5 m street draws on First Street measurements. The two streets, house and well have been brought together for this walk.
- **House.** The 24 × 16.44 m footprint, linked doorways, partial roofing, terrace and stair arrangement are design choices. The raised washing surface and outlet mark space for later detailing.
- **Western mound.** The 7.2 m rise and 40-step approach are proposed. The empty basin measures 12 × 7 × 2.4 m with opposing steps and a southwest outlet marker. The western colonnade is inferred. The 9 × 3 foundation blocks span 50 × 27 m. The posts are interpretive. “Great Hall” is a working label for this foundation, whose function remains uncertain. The L Area Pillared Hall is separate.
- **Historical limits.** The scene combines excavated examples from several levels and areas. The [source review](../SOURCES.md) and [claim registry](../src/history/registry.json) document the evidence. The plan describes this compressed visitor route. No single excavation plan establishes this arrangement around 2500 BCE.

## Verification

- Blender 4.3.2 reopened the [editable model](../assets/town.blend) with 54 metric mesh objects and 12,560 vertices. The [GLB](../public/models/town.glb) contains 18,840 triangles, 14 materials and 1,017,836 bytes. Regenerating it and the corresponding [navigation data](../src/town.json) in another directory reproduced both files byte for byte. GLB SHA-256 is `cf91a51dc4866f6a3700c7ce3a80d9c1a58cae5b65339f7ca01d83fef2bd4f75`.
- TypeScript and Vite production build passed. Vite flagged a 574.52 kB shared Three.js and loader chunk (146.52 kB gzip). Five historical registry tests passed.
- Five [movement tests](../scripts/walk.test.mjs) passed. Simulated forward and reverse travel at 60 Hz checked every waypoint and its elevation. Forward cumulative ascent was 7.51 m including small rises. Tests covered the terrace, both Bath stairways, drop protection, wall sliding and the well. A 20 cm grid search reached all three levels of interest and sampled 225,886 positions inside the boundaries. This sampling leaves finer gaps and arbitrary approach angles untested.
- [Playwright](../scripts/visit.py) checked the exact GLB response, visible rendered frames, six stops, map travel, keyboard movement, mouse look, guide playback, touch stick movement, swiping and navigation to and from the brick viewer. Both viewers passed at 1440 × 900 and touch-emulated 390 × 844 with no browser errors. Tests used Chromium and software WebGL in the cloud. Physical phone frame rate remains unmeasured.
- The timed browser run reached the final stop at X −52, Z 17, elevation 7.2 m in **220.21 seconds (3:40)**. This was a 480 × 300 Chromium run with software WebGL alongside other checks. The distance-based estimate is **214.77 seconds (3:35)**. The controller caps simulation advances at 150 ms per frame, so slow frames can extend elapsed time. Both results fall in the requested 3–4 minute range.
- Additional touch viewport checks at 320 × 568, 568 × 320, 768 × 1024, 844 × 390 and 1024 × 768 verified separation of header controls, touch stick and lower controls after spacing fixes.

## Scope

This review covers scale, circulation and sightlines. Only the intended house is enterable. Other residential façades and distant blocks provide context. The well uses a simplified collision box. Textures, lighting and shadows are provisional scale and depth cues. Water, detailed assets, object interactions, sound, performance tuning and public hosting belong to later phases. No publication or paid services were enabled.
