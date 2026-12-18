# Phase 0 · Infrastructure validation

- Preserved the complete supplied request and master scene brief byte for byte (20,506 bytes).
- Found an empty origin and initialized the unborn local branch as main. Debian 13 includes Blender 4.3.2 and its glTF exporter. Headless startup succeeded.
- Next steps are the test brick, production viewer build, browser validation and preservation. No Phase 1 work authorized.

- Generated assets/brick.blend and public/models/brick.glb via scripts/brick.py. Reopened the BLEND in background mode and confirmed one editable test mesh with two packed maps. GLB has one primitive, 31,772 triangles, embedded base colour and normal textures, and 0.28 × 0.14 × 0.07 m bounds (illustrative). Draco unavailable and unused. Next check is rendering the actual export.
