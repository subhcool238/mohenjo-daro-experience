# Phase 4 · Morning light and water

![View across the Great Bath from the south steps](phase-4/bath.png)

The low eastern sun leaves much of the entrance in shade and catches the well and the upper brick courses. The rough surfaces, small losses, patches and repairs remain visible. The reflection in the Bath moves as you walk around the tank. Select **Objects** or press **O** and browse to the well for a closer view of its water.

| Viewpoint | Phase 3 | Phase 4 |
| --- | --- | --- |
| Great Bath | [Dry basin](phase-3/bath.png) | [Filled tank](phase-4/bath.png) · [Reflection](phase-4/detail-bath.jpg) |
| Street well | [Original camera](phase-3/detail-well.jpg) | [Raised view into the well](phase-4/detail-well.jpg) |
| Lower town | [Original lane](phase-3/lane.png) | [Morning street](phase-4/lane.png) |
| Courtyard | [Original house](phase-3/house.png) | [Court and terrace](phase-4/house.png) · [Vessels](phase-4/detail-pottery.jpg) |
| Approach | [Street](phase-3/street.png) | [Main street](phase-4/street.png) · [Steps](phase-4/steps.png) |
| Foundation | [Original view](phase-3/foundation.png) | [Raking sunlight](phase-4/foundation.png) |

[Mobile lane](phase-4/mobile.png) · [Mobile well](phase-4/mobile-well.jpg) · [Mobile Bath](phase-4/mobile-bath.png) · [Mobile reflection](phase-4/mobile-bath.jpg) · [Plan](phase-4/plan.png)

## Lighting and materials

1. Run `npm run surfaces` to regenerate the colour maps and the 1024² tangent-space normals. The joints and chips derive from the same seeded height field used for the brick colours. A second map adds fine relief to earth, fired clay and timber at different strengths. Diffuse surfaces keep a matte appearance.
2. Run `npm run town`. Blender assembles the scene and [daylight.py](../scripts/daylight.py) casts CPU rays through Blender’s spatial index. One directional ray tests visibility toward the morning sun. Short hemisphere rays estimate how much local geometry blocks the sky. This fixed-light approach avoids a full indirect lighting solve. The final bake took 29.46 seconds in the cloud. No GPU service was used.
3. The script packs 3,951 lower and 1,927 upper receiver faces into separate 2048² [lower](../public/sun/lower.png) and [upper](../public/sun/upper.png) PNGs. Each face has a narrow border to limit bleeding. Red stores direct visibility and green stores sky accessibility. Small surfaces use constant samples in a reserved palette. Per-instance sun probes are stored by millimetre position, preserving shared GPU geometry.
4. The editable [BLEND](../assets/town.blend) includes the Morning UV layer. [GLB](../public/models/town.glb) exports this as TEXCOORD_1. [The renderer](../src/render.ts) explicitly loads the PNGs as linear data with vertical flipping disabled. It applies the two channels separately to the sun and sky light. The viewer generates the repeating material UVs and a third set for contact masks. The walk uses no live shadow map. Surface detail, lighting and water are assembled in the browser.

## Water

The exported Bath surface spans 12 × 7 m at scene elevation 6.12 m. The modelled depth of **1.32 m** leaves 1.08 m below the courtyard rim and 0.28 m between the water and the lowest walking eye. The well waterline sits 0.51 m below the rim. These are [illustrative choices](../SOURCES.md#phase-4--light-and-water). The well is a visual representation of the opening, without a full underground shaft.

[water.ts](../src/water.ts) projects an obliquely clipped mirror view onto each level surface. A shared reflection target is 512² on desktop and 256² for coarse pointers. Only relevant nearby geometry contributes. The image is reused while the viewer is stationary. The shader combines it with an angle-dependent sky reflection, estimated depth around the steps and two scales of wave motion. Movement near the pool adds a short outward ripple. No other surfaces contain water.

When stationary, the renderer requests ripple updates only near a water surface in the camera frustum. These updates are capped at roughly 20 per second on desktop and 15 on coarse pointers. Camera movement is independent of this cap. Reduced-motion mode freezes the ripples. The fluid motion and optical depth are approximations. The limited reflection pass omits instanced masonry and distant buildings.

## Verification

- Reopened the editable Blender scene with 143 mesh data blocks. The 141 solid meshes have secondary UVs. Only the two water meshes use the dedicated shader. A separate regeneration reproduced the GLB, navigation data, lightmaps and normal maps byte for byte. GLB SHA-256 is `979b3890e1e81576c8fafb3b629985fd078be2b7ba98409350b4d9039c6da4fc`.
- The GLB is 12,330,912 bytes and contains 317,426 triangles counting all 3,998 masonry instances. The initial walk assets total 18,686,323 bytes on disk before HTTP compression, excluding the separate brick viewer. Strict TypeScript and Vite passed with a 625.20 kB shared chunk warning.
- Five history, four asset and six movement tests passed. New assertions cover both water heights against actual mesh vertices, every opaque UV set, all instance samples, both PNG dimensions and eye clearance on both crossings. The route remains 347.92 m in plan.
- Chromium with software WebGL passed the desktop 1440 × 900 and touch-emulated 390 × 844 checks, including the separate brick viewer. Both loaded the two visibility maps and two normal maps with no browser errors. Captures at a fixed viewpoint changed over the water. The mean absolute red, green and blue differences on a 0–255 scale were 7.06, 5.22 and 4.66 on desktop and 9.41, 7.90 and 7.58 on mobile emulation. Two further samples in each reduced-motion viewport matched pixel for pixel.
- A separate keyboard crossing in 720 × 460 Chromium descended from the south, reached the floor at elevation 4.8 m and climbed the north steps to 7.2 m without browser errors. See the [view from inside the tank](phase-4/crossing.jpg).

Physical phone frame rates and full-route duration with the new effects remain unmeasured. This phase does not include educational cards, audio, a final video or publication.
