# Phase 5 · A morning on foot

![A close-up of the street well alongside its evidence and interpretation](phase-5/detail-well.jpg)

[Listen to the 28-second stereo sample](phase-5/sound-walk.mp3) · [Aerial view](phase-5/aerial.jpg) · [Walking map](phase-5/plan.png) · [Source review](../SOURCES.md)

## What to try

1. Tap the well, or press **O** to start at the brick. Drag to turn the model and use the arrows to browse. Scroll through a card for the source and exact passage. **More sources** expands the remaining references. Escape returns to where you were standing.
2. Select the speaker or press **V**. Turn beside the covered drain to hear the trickle change sides. Step under the roof near the washing area and back into the open court. Listen for pottery and the grinding stone, then approach the cart. The staircase and the Great Bath have different echoes.
3. Open the site map with **M** and choose **View from above**. Drag to compare the raised western precinct with the streets below. The model brings buildings from different areas and periods together along a 348 m route.

## Evidence and interpretation

The ten objects use [reviewed claims](../src/history/cards.ts). Each card distinguishes observed features from attributed theories, estimates and design choices. Sources link to the original publications. The household-to-well ratio and the claim about absence of grain remain withheld. The separate architectural card explains the competing names for the foundation.

| Stop | Objects and architectural notes |
| --- | --- |
| [Lower town](phase-5/lane.png) | [Brick](phase-5/detail-brick.jpg) · [Drain](phase-5/detail-drain.jpg) · [Well](phase-5/detail-well.jpg) |
| [Courtyard](phase-5/house.png) | [Bathing corner](phase-5/detail-bathing.jpg) · [Pottery](phase-5/detail-pottery.jpg) · [Weights](phase-5/detail-weights.jpg) · [Seal](phase-5/detail-seal.jpg) · [Cart](phase-5/detail-cart.jpg) · [Ornaments](phase-5/detail-ornaments.jpg) |
| [Main street](phase-5/street.png) and [steps](phase-5/steps.png) | [Great Bath](phase-5/bath.png) · [Pool card](phase-5/detail-bath.jpg) |
| [Adjacent platform](phase-5/foundation.png) | [Great Hall interpretation](phase-5/detail-foundation.jpg) |

## From excavation photos to an occupied city

![The raised precinct at left and the adjoining lower town, viewed from above](phase-5/aerial.jpg)

Compare the [earlier well court](phase-4/lane.png) with the [revised entrance](phase-5/lane.png), and the [earlier street](phase-4/street.png) with the [new masonry](phase-5/street.png). The photos guided the broken edges, local repairs, dust, pale buff and red variation, and short brick ends among longer faces. The [Britannica account](https://www.britannica.com/place/Mohenjo-daro) describes smaller lanes within planned blocks and the raised western sector. The model now has staggered courtyard roofs, terraces and exposed wall ends. Beyond the walk, surrounding buildings are simplified scenery.

The contemporary ruins cannot establish the original finish or amount of damage. The roof heights, deterioration and individual compounds are illustrative. The later stupa and modern installations are excluded. No external photo was used as a texture.

## Sound reconstruction

All sounds are imagined. [Web Audio](../src/sound.ts) mixes generated wind, birds and distant cattle with positional sources. The listener turns with the viewer. The roof zones soften the outdoor sounds. A short generated impulse adds reflections in the rooms and Bath. Footsteps follow movement after collision checks and switch between packed earth, brick, harder stair treads and wading. The listener follows the inspected object during close-ups.

The stereo sample moves between short sections of the lane, house, ascent and pool. It was captured from the same browser audio module with scripted listener positions and 9 dB added for review. It is separate from the interactive build. The application starts silent, generates sound only on request and suspends it in a hidden tab.

## Test results

| Check | Result in the cloud |
| --- | --- |
| TypeScript and production build | Passed. Shared Three.js chunk warning at 625.91 kB |
| Initial walk files | 20,401,102 bytes before HTTP compression, including the two font files |
| Geometry | 385,734 triangles with every instance counted. 5,284 linked units in nine groups |
| Reproducibility | Separate run matched the GLB, navigation data, two light atlases and six surface maps byte for byte |
| Navigation | All route segments traversed in both directions in simulation. 156,392 reachable positions sampled on a 20 cm grid |
| Node checks | All 17 history, export, navigation and acoustic tests passed |
| Chromium with software WebGL | 1440 × 900 desktop and 390 × 844 touch emulation. Both browser suites passed without errors |
| Audio | Silent startup, measurable output after activation, close-up triggers, left/right panning, distance falloff, surface changes, mute and resume |

[Mobile entrance](phase-5/mobile.png) · [Well](phase-5/mobile-well.jpg) · [Vessels](phase-5/mobile-pottery.jpg) · [Pool](phase-5/mobile-bath.png) · [Bath notes](phase-5/mobile-bath.jpg) · [Foundation](phase-5/mobile-foundation.jpg)

The [walk test](../scripts/visit.py) selected the well in the actual scene, visited all eleven panels, checked their sources and watched for the bucket, pottery, grinding and cart sounds. It checked the map, return position, movement, water motion and reduced motion. The [stereo test](../scripts/audio.py) also ran with the browser set to two sample rates. At 44.1 kHz the drain's right-channel RMS level measured 0.0171 at a 2 m horizontal offset and 0.0057 at 7 m. At 48 kHz it measured 0.0169 and 0.0061 respectively. Turning halfway around shifted the dominant signal to the left channel. These are digital signal measurements. The application uses generated sounds and a simplified acoustic model with no simulation of transmission through individual walls.

Reopen [town.blend](../assets/town.blend) for 5,431 editable objects and 147 meshes. The GLB SHA-256 is `ff748d181bf14c77ed563a0b825b45eeba6820402af249756a451961758921bd`. The optional Draco library was unavailable and unused. The new bake took 38.2 seconds on the cloud CPU.

A physical phone, speaker playback and screen reader have not been tested. The walking time of about 3 minutes 35 seconds is calculated from distance and configured speed. The updated scene has not had a full timed browser traversal. The build remains unpublished.
