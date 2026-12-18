# Phase 3 · An inhabited street

The camera is in the same place in both captures. Look along the roof edges, at the foot of the left wall and around the well. The second view adds offset brickwork, shallow losses, patches of render, worn doorways, a pail, a covered channel and scattered clay fragments.

| Layout study | Detailed town |
| --- | --- |
| [![Original street](phase-2/lane.png)](phase-2/lane.png) | [![Revised street](phase-3/lane.png)](phase-3/lane.png) |

[Full-size street](phase-3/lane.png) · [Courtyard](phase-3/house.png) · [Main street](phase-3/street.png) · [Mound steps](phase-3/steps.png) · [Great Bath](phase-3/bath.png) · [Foundation](phase-3/foundation.png) · [Plan](phase-3/plan.png)

## Object inspection

Select an object in the walk or press **O**. Use the arrows to browse and drag to change the angle. Escape returns to the same walking position. Each image comes from the running Three.js scene. The smallest models stay at their intended scale while the camera moves closer.

| Object | Detail to review |
| --- | --- |
| [Standard brick](phase-3/detail-brick.jpg) | A reduced copy of the original 4:2:1 test specimen resting on a cover |
| [Covered drain](phase-3/detail-drain.jpg) | Cover slabs and an exposed settling area |
| [Street well](phase-3/detail-well.jpg) | Tapered brick courses, rim, lashed timber, rope and pail |
| [Bathing corner](phase-3/detail-bathing.jpg) | Gentle crossfall toward a shallow side channel and wall outlet |
| [Pottery](phase-3/detail-pottery.jpg) | Four hollow profiles, including a stemmed dish and a tall jar |
| [Cubical weights](phase-3/detail-weights.jpg) | Five graded cubes on a reed mat |
| [Stamp seal](phase-3/detail-seal.jpg) | A small steatite face with a schematic humped bull and no signs |
| [Terracotta cart](phase-3/detail-cart.jpg) | Solid wheels, hubs, axle, a shaft and raised sides |
| [Beads and bangles](phase-3/detail-ornaments.jpg) | Three stacked bangles and drilled beads in contrasting materials |
| [Great Bath](phase-3/detail-bath.jpg) | Close-set floor, repaired steps, side shelters and a southwest outlet surround |
| [Great Hall foundation](phase-3/detail-foundation.jpg) | Separate architectural study of the 27 blocks, passages and inferred posts |

![Courtyard vessels](phase-3/detail-pottery.jpg)

[Touch viewport](phase-3/mobile.png) · [Pottery](phase-3/mobile-pottery.jpg) · [Seal](phase-3/mobile-seal.jpg) · [Bath](phase-3/mobile-bath.png)

## Evidence and future filming

The [historical review](../SOURCES.md#phase-3--interpretation-in-the-model) distinguishes the documented examples from this composite layout. The exact wear, repairs, roof heights, household arrangements, object colours and finishes are illustrative. The location and function of the western structures carry the qualifications in the [registry](../src/history/registry.json).

For the eventual video, keep the uneven silhouettes and local wear visible. Include a grazing view along a repaired wall and a close pass by the well or pottery. Avoid glossy surfaces, excessive smoothing and uniform damage. The intended scene is a city in use. No final footage has been produced at this stage.

## Verification

| Check | Result |
| --- | --- |
| Editable source | Blender 4.3.2 reopened [town.blend](../assets/town.blend) with 4,139 objects and 141 mesh data blocks |
| Export | [town.glb](../public/models/town.glb) contains 41 materials and 317,258 triangles counting all instances. Nine groups share 3,998 masonry instances |
| Size | GLB 7,353,812 bytes. The root HTML, JS, CSS, two fonts, icon, GLB and four surface maps total 10,634,659 bytes on disk before HTTP compression. The separate brick viewer is excluded |
| Regeneration | Separate runs produced identical GLB, town.json and four JPEG hashes. GLB SHA-256 is `c440e47b48b37fcc6a7272b1446e33813af55a15bf7af1085d0ecac0f1ae7df0` |
| Build | Strict TypeScript and Vite passed. Vite warned about a shared 625.14 kB JS chunk, 160.46 kB gzip |
| Automated checks | 5 history, 2 asset and 5 movement tests passed. Forward and reverse simulations followed the 347.92 m route. Grid sampling reached 225,631 positions |
| Browser | Chromium software WebGL passed at 1440 × 900 and touch-emulated 390 × 844. Tested GLB byte identity, picking the well, all eleven close-ups, returning to the walk, navigation, guide playback, map stops and the separate brick viewer. No browser errors |

The scripted route still calculates to 3:35. The previous wall-clock run belongs to Phase 2. This phase did not time the full detailed route or measure physical phone frame rate. The surface maps load alongside the GLB. Lighting is provisional, the pool and well remain dry, and educational cards and sound await later phases. No publication or additional paid services.
