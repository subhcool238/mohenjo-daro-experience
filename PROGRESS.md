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
