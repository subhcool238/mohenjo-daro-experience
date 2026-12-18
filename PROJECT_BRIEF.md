# PROJECT: MOHENJO-DARO — EXPLORABLE HERITAGE WORLD

## 1. Your role

Act as a senior multidisciplinary development team comprising:

- Technical director
- Blender Python developer
- 3D environment artist
- Three.js developer
- Historical research assistant
- UX/UI designer
- Spatial audio designer
- Performance engineer
- QA engineer

Your responsibility is to build an actual interactive, browser-accessible reconstruction of Mohenjo-daro based on the complete scene brief appended below.

This is a production task, not a request for a conceptual explanation.

## 2. Mandatory financial and infrastructure constraints

The additional project budget is strictly zero.

Use only my existing ChatGPT Plus and Codex Cloud subscription allowance, open-source software and free infrastructure.

Do not:

- Use paid APIs.
- Request OpenAI API keys.
- Purchase additional credits.
- Activate paid cloud services.
- Use paid GPU infrastructure.
- Depend on my local PC.
- Require a locally installed Blender application.
- Require local MCP servers.
- Activate services that could automatically generate charges.
- Substitute a static illustration or video for the interactive experience.

If a technical requirement cannot be completed within these constraints, document the blocker and propose a free alternative.

## 3. Technical architecture

Use:

- Codex Cloud for development and execution.
- Headless Blender and its Python API for actual 3D asset generation.
- Blender-compatible Python scripts for reproducible modelling.
- BLEND files as editable source assets.
- GLB/glTF for browser-ready 3D assets.
- Three.js for real-time rendering.
- Vite and TypeScript for application development.
- Simple collision geometry for navigation and physics.
- Web Audio API for environmental and positional audio.
- HTML/CSS for accessible educational information cards.
- Playwright or equivalent free browser-testing tools.
- GitHub for persistent source control.
- GitHub Actions for free build automation.
- GitHub Pages for deployment, subject to my approval.

Do not introduce unnecessary frameworks or dependencies.

Use Blender MCP only if a compatible cloud-hosted implementation is already available at no additional cost. Otherwise, use Blender Python directly.

## 4. Visual direction

Create a premium architectural voxel-inspired reconstruction, not a Minecraft clone.

Use historically informed brick architecture, human-scale proportions, muted earth colours, warm morning sunlight, subtle material variation and restrained environmental effects.

Avoid fantasy architecture, modern objects, exaggerated cartoon geometry and invented historical writing.

The experience should feel like an immersive digital museum exhibit.

The scene brief is the source of truth for creative direction and content.

## 5. Persistent project documentation

Create the following files:

- AGENTS.md — permanent development rules and constraints.
- PROJECT_BRIEF.md — complete original scene brief, preserved without omission.
- PROGRESS.md — current phase, completed work, outstanding tasks and next steps.
- SOURCES.md — historical sources and verification status.
- ASSET_LICENSES.md — licences and attribution for every external asset.
- README.md — setup, architecture, build and deployment instructions.

Update PROGRESS.md after every task.

Preserve reproducible asset-generation scripts and meaningful Git history.

Do not assume that temporary cloud filesystem changes will persist across tasks.

## 6. Phase 0 — Cloud infrastructure validation

Execute this phase first.

1. Inspect the available cloud environment, including operating system, CPU, memory, storage, installed software, network access and installation permissions.
2. Check whether Blender is already available.
3. If not, attempt to install a stable, compatible Blender Linux distribution from an official source using permitted free methods.
4. Record the exact Blender version and installation procedure.
5. Run Blender in headless mode.
6. Create a Python script that generates a baked brick using a 4:2:1 dimensional ratio.
7. Generate a real editable BLEND file.
8. Export the brick as a GLB model.
9. Initialise a minimal Three.js, Vite and TypeScript application.
10. Load the actual Blender-exported GLB.
11. Add basic lighting and orbit controls.
12. Run the application build.
13. Test it using a headless browser where supported.
14. Capture a screenshot if the environment permits it.
15. Verify that the generated assets and source code can be preserved through the repository or an appropriate free artifact mechanism.
16. Document all actual results.

If Blender cannot run in Codex Cloud, investigate a standard free GitHub Actions Linux runner as a fallback. Do not use the OpenAI API in GitHub Actions. Use Actions only to execute deterministic Blender scripts, builds and tests.

Do not silently replace Blender-generated assets with Three.js primitives.

## 7. Phase 1 — Historical verification

Before detailed modelling:

- Recheck the supplied historical sources.
- Verify each archaeological claim.
- Record the original source URL and supporting evidence.
- Distinguish verified evidence, disputed interpretations and reconstruction choices.
- Flag inaccessible sources.
- Prefer archaeological publications and institutional sources.
- Avoid invented historical facts.
- Preserve the distinction between the archaeological site and the proposed compressed walking route.

Create a structured historical claim registry used by the information cards.

## 8. Phase 2 — Architectural blockout

Generate the three connected zones in Blender:

1. Lower town lane.
2. Courtyard house.
3. Main street and citadel.

Use simplified modular geometry first.

Implement first-person navigation, desktop keyboard and mouse controls, mobile touch controls, stairs, ground detection and collision boundaries.

Measure the walking route and target a three-to-four-minute end-to-end experience.

Produce an overhead plan and screenshots from representative viewpoints.

Do not proceed to detailed modelling until the spatial layout is approved.

## 9. Phase 3 — Detailed asset production

Generate the architectural assets and all ten required interactive objects specified in the appended scene brief.

Every asset must have:

- A meaningful identifier.
- A reproducible Blender generation script.
- Editable Blender source.
- Optimised GLB export.
- Appropriate material definitions.
- Historical confidence metadata where applicable.

Use instancing and shared materials for repetitive brickwork.

Avoid creating every architectural brick as an independent browser draw call.

Preserve close-up detail on interactive objects.

## 10. Phase 4 — Materials, lighting and water

Implement the warm morning lighting described in the brief.

Investigate CPU-compatible Blender light baking. Use a secondary UV channel and an explicit lightmap export and loading workflow where necessary.

Do not assume that Blender lightmaps automatically transfer through standard GLB export.

If full light baking is impractical, use documented alternatives such as baked ambient occlusion, vertex colours and limited real-time lighting.

Implement calm water in the Great Bath and well using lightweight browser-compatible shaders.

Preserve mobile performance.

## 11. Phase 5 — Educational interaction and audio

Implement all ten interactive object cards.

Each card must display:

- What we know.
- What we guess.
- Source.

Clearly distinguish historical evidence from reconstruction.

Also provide an architectural interpretation card for the Great Hall foundation, separate from the ten required object cards.

Use accessible, responsive HTML overlays.

Implement spatial audio, surface-dependent footsteps, indoor/outdoor transitions and the sound behaviours described in the scene brief.

Use procedural audio or clearly licensed free audio assets.

Do not use music, speech or anachronistic sounds.

Respect browser audio autoplay restrictions by starting sound after the visitor interacts with the experience.

## 12. Phase 6 — Testing and optimisation

Target:

- Under 400,000 visible scene triangles.
- Texture resolutions of 1K or 2K where appropriate.
- Total initial experience download under 30 MB.
- Approximately 30 FPS or better on a mid-range phone.
- No broken asset references.
- No walk-through walls.
- No inaccessible required objects.
- No unsupported historical claims presented as facts.

Use instancing, merged geometry, frustum culling, compressed assets and adaptive rendering quality.

Test desktop and mobile viewport behaviour.

Report actual measurements separately from estimates.

Do not claim real-device performance has been verified unless an actual device test was performed.

## 13. Phase 7 — Deployment and walkthrough

Prepare a static production build compatible with GitHub Pages.

Configure the correct repository-relative asset paths and a free GitHub Actions build workflow.

Do not publish the experience without my approval.

Prepare a cinematic camera route for recording the walkthrough Reel.

The final deliverables must include:

- Editable Blender source files.
- Reproducible asset-generation scripts.
- GLB models.
- Complete Three.js source code.
- Historical claim registry.
- Source references.
- Audio and asset licence records.
- Test reports.
- Deployable static website.

## 14. Execution protocol

Work in sequential phases.

At the end of each phase:

1. Report completed work.
2. Identify files created or modified.
3. Report actual test results.
4. Provide screenshots or previews where available.
5. Disclose limitations and unresolved blockers.
6. Update PROGRESS.md.
7. Preserve the work through the repository.
8. Wait for my approval before beginning the next phase.

Do not execute the entire project in one uncontrolled task.

For this initial task, save the complete project brief and execute Phase 0 only.

Do not begin Phase 1 or full-scale environment production until I approve the infrastructure validation.

# ORIGINAL MASTER SCENE BRIEF

Mohenjo-daro explorable world: scene brief
Dec 18, 2026 · @Shubhanshu Sahu
A walkable morning in the Indus city of Mohenjo-daro, built in Blender and run in the browser with Three.js, where every object carries a card saying what we know and what we guess.
Concept
The viewer arrives on foot at the edge of the lower town on an ordinary morning in the mature Harappan period, commonly dated to around 2500 BCE (UNESCO’s summary gives 3000 BCE, so sources vary). They walk through three zones and tap objects to read what we know, what we guess and where the claim comes from. There are no people, no story and no game goals. The point is to feel the planning of the city.
Walking route, about 3 to 4 minutes end to end:
1.  Lower town lane: a narrow lane with a covered drain, house doorways opening onto side lanes, and a street well.
2.  Courtyard house: step inside a mid-sized brick house with a central courtyard, a bathing corner against the outer wall, and a drain running out to the lane.
3.  Main street and citadel: follow the wider street to the stairs of the citadel mound, then reach the Great Bath courtyard and the large brick platform beside it.
Known vs guessed
The layout and materials are well supported by excavation. Everyday life, colour and sound are our reconstruction, and the cards must say so.
Topic	What the evidence supports	What we invent	Confidence
Street plan	Streets and lanes meet at right angles on a grid, with drains along them	Exact street widths and block sizes	High for grid, low for numbers
Drains	Every street and lane had drains, mostly covered, with flat baked brick on narrow ones, limestone blocks on wider ones, a mud seal on top, and corbelled arches at culverts	Cover material on small lanes	High
Bricks	Mostly baked brick, some sun-dried mud brick, often in a 4:2:1 length, width, height ratio	Brick colour variation and surface weathering	High for ratio
Houses	Inner courtyards, doors onto side lanes, some two storeys, staircases, bathing areas with drains	Roof type, window openings, door colour, interior furniture	Medium
Wells	About 700 wells found, roughly one per three houses	Bucket and rope design, parapet height	High for count, low for fittings
Great Bath	Brick pool about 11.88 x 7.01 m and 2.43 m deep, bitumen lining, two staircases, colonnaded courtyard	Water level, how people used it, courtyard roofing	High for form, debated for purpose
Great “Granary”	Large brick foundation of about 27 blocks divided by narrow passages, with sockets for timber, roughly 45 to 50 m by 23 to 27 m depending on the source	Upper storey design. We label it “Great Hall” because no grain evidence was found	Medium
Objects	Seals, graded cubical weights, terracotta bulls and cart models with solid wheels, beads, bangles, pottery	Which objects sit in which house	High for existence
Colour and cloth	Very little direct evidence	Muted earth palette, undyed and simple textiles	Low
Sound	None survives	All sound design	Low, labelled as reconstruction
Script and language	Script on seals is undeciphered	No text is shown or invented	Not applicable
Population	Estimates around 35,000 to 40,000	Not shown, the city is empty	Disputed
Left out on purpose: the later Buddhist stupa on the citadel mound, and nicknames such as “College” and “Priest King” as if they were facts.
Scene zones
Zone 1, lower town lane. Narrow lane between blank brick walls, since houses opened onto side lanes rather than the main street. A covered drain runs along one side with a few settling pools. One street well with a low brick rim. Doorways have timber beams and raised thresholds with a recessed step. Keep it quiet and empty.
Zone 2, courtyard house. One house the viewer can enter. Central open courtyard, rooms around it, a staircase to an upper level, a bathing corner against the outer wall with a sloping floor, and a drain running out to the lane. Put a few clay pots, a grinding stone and a small set of cubical weights inside. The house size is our choice, because real houses ranged from one room to many.
Zone 3, citadel. A raised mound of baked brick reached by a wide staircase. At the top, the Great Bath courtyard with a colonnade of brick piers, steps down into the pool, a bitumen-dark lining and a corbelled drain at the exit. Beside it, the large foundation platform with timber posts rising from it, labelled “Great Hall” with a card explaining the granary debate. From the edge the viewer sees the lower town laid out in a grid below.
Lighting. One low morning sun, a pale warm sky, long shadows along the lanes. Bake the shadows in Blender so phones do not compute them live.
Water. The Great Bath pool and the well are the only water. Keep the surface calm with a subtle reflection and gentle ripples where the viewer steps in the courtyard.
Objects
Ten tappable objects. Each opens a card with three lines: what we know, what we guess, source. Model detail goes where the viewer looks closely.
Object	Zone	Known (card line 1)	Guess (card line 2)	Model detail
Standard brick	1	Baked bricks followed a 4:2:1 ratio	Surface colour and firing variation	Close-up, high
Covered drain	1	Flat brick or limestone covers, mud seal, settling pools	Smell and upkeep routine	Medium
Street well	1	About 700 wells, roughly one per three houses	Rope and bucket type	Medium
Bathing corner	2	Bathing floors drained toward the street drain	Use of water vessels and soap substitutes	Medium
Pottery set	2	Standardised pottery, shared forms across sites	Contents and daily use	High, 3 to 4 shapes
Cubical weights	2	Graded cubical weights in chert, used across a wide area	Exact trade use	High, set of 5
Stamp seal	2	Steatite seals with animals such as the unicorn and zebu, plus undeciphered script	Meaning of the signs, which we do not show	High
Terracotta cart model	2	Solid wheels, models resemble carts still used in Sindh	Cargo and size of real carts	High
Beads and bangles	2	Carnelian, faience and terracotta ornaments	Who wore which	Medium
Great Bath pool	3	About 11.88 x 7.01 x 2.43 m, bitumen lined, stairs at both ends	Ritual use is a theory, not proven	High
Optional later objects: a copper tool, a chert blade, a graded weight scale, a zebu figurine.
Sound
No sound from the period survives, so every sound is a reconstruction and the first card says so. No music, no speech, and nothing that did not exist then, such as engines or bells. Use free sound libraries with clear licences (CC0 where possible) and record the licence for each file.
Place	Sound	Behaviour
Everywhere	Soft wind, distant birds, faint cattle	Low looping bed, quieter indoors
Footsteps	Packed earth in lanes, baked brick in the house and citadel, stone-like step on stairs	Switches by floor material under the viewer
Zone 1	Water trickling in the drain, a bucket and rope at the well	Louder as the viewer gets close
Zone 2	Clay pots clinking, grinding stone, a distant cart creak	Triggered near the pottery set and cart model
Zone 3	Water lapping in the Great Bath, echo on the brick steps	Stronger inside the courtyard, with light reverb
Transitions	Indoor to outdoor change in loudness and echo	Smooth fade, no sudden cuts
Build spec
Blender assets (export as glTF binary, a file format browsers load directly):
Asset	Notes
Street and lane module	Reusable wall, drain and floor pieces so one lane can be repeated and varied
Courtyard house	One enterable house, plus 6 to 8 plain exterior blocks to fill the lanes
Well	Low brick rim, simple rope and bucket
Citadel mound and stairs	Raised mass with brick facing
Great Bath	Pool, colonnaded courtyard, stairs, corbelled drain
Great Hall foundation	Platform with passages and timber posts
Props	Pottery, weights, seal, cart model, beads, brick
Three.js engine parts (Three.js is the free JavaScript library that draws 3D in a web page; the code is written by the AI and you only run and review it):
1.  Walking: mouse and keys on desktop, a touch joystick on phones, at eye height of about 1.6 m.
2.  Collision: invisible boxes around walls so the viewer cannot walk through them.
3.  Light: one sun plus soft sky light, with shadows baked in Blender so phones stay fast.
4.  Water: a flat surface with a gentle reflection for the Great Bath and well.
5.  Audio: a sound system that plays footsteps by floor type and place-based sounds that grow louder as you approach.
6.  Info cards: tap an object to open its three-line card.
7.  Loading screen: shows a short note that this is a reconstruction and which parts are guesses.
Targets (our estimates, to be checked on a mid-range phone): under 400,000 triangles in the scene, textures at 1K or 2K, total download under 30 MB, and a steady frame rate of about 30 frames per second or better.
Order of work:
1.  Block out the three zones in Blender with plain shapes and test walking in Three.js.
2.  Model the Great Bath and one house in detail.
3.  Add props, baked lighting and sound.
4.  Test on a phone, fix the heaviest parts, then deploy.
5.  Record the walkthrough for the Reel.
Sources
Facts above come from these pages. Harappa.com street drains and Harappa.com on the Great Bath and “Granary” were opened in full. The rest were read as search results and should be re-checked before anything is published.
• UNESCO World Heritage listing 138: planning, baked brick, drainage, wells
• Wikipedia, Moenjodaro: Great Bath size and lining, 700 wells, Kenoyer’s “Great Hall” view
• Harappa.com, An Ancient Indus Valley Metropolis: citadel and lower town, Great Hall naming
• Harappa.com, Bricks and urbanism: baked brick and the 4:2:1 ratio
• National Geographic, Mohenjo Daro: site size, Great Bath setting
• National Geographic Education, Life in ancient cities: about 700 wells, private bathrooms
• Harappa.com, Ancient Indus at the Ashmolean: graded cubical weights, terracotta bulls with cart models
• Tribune, The simple genius of the Indus wheel: solid-wheel cart models
• Kenoyer, Scientific American, 2003: beads, bangles, toy carts, undeciphered script