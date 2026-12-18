# Historical review • Phase 1 in progress

**55 propositions inventoried, 0 independently verified.** The [original brief](PROJECT_BRIEF.md#original-master-scene-brief) is the source of the questions and design choices. Its confidence ratings and descriptions of earlier reading are the author's. They are not independent checks by this project.

## Access log

The cloud proxy refused HTTPS connections with HTTP 403 before publisher pages loaded. The same restriction applied outside the command sandbox. This gives no information about whether the documents exist or whether individual publishers permit access. No content, passage, original article URL or publication date has been confirmed. No quoted evidence was inferred from titles.

The brief lists titles and publishers without hyperlinks. The links below record **attempted destinations**. Some are candidate paths and others are host probes only. The source IDs correspond to [the registry](src/history/registry.json). A blocked host covers multiple leads.

| Source IDs | Attempted destination | Work remaining |
| --- | --- | --- |
| unesco | [UNESCO listing 138](https://whc.unesco.org/en/list/138/) | Read the description, criteria and chronology in context. Record which structures the dates describe. |
| metropolis, bricks, drains, bath, foundation, ashmolean | [Harappa homepage](https://www.harappa.com/) | Resolve the metropolis and brick articles, street drain, Bath and foundation pages and Ashmolean feature. Record authors, figure captions, site names and object numbers. |
| wiki | [Wikipedia candidate](https://en.wikipedia.org/wiki/Mohenjo-daro) | Follow the references to primary work on wells and the platform. Use this only for discovery. |
| natgeo | [National Geographic candidate](https://www.nationalgeographic.com/history/article/mohenjo-daro) | Locate the site description and identify the surveyed area being discussed. |
| education | [National Geographic Education candidate](https://education.nationalgeographic.org/resource/life-ancient-cities/) | Trace the origin of the well estimate and the scope of household bathing claims. |
| tribune | [Tribune homepage](https://tribune.com.pk/) | Locate “The simple genius of the Indus wheel” and distinguish modern analogies from archaeological objects. |
| kenoyer | [Scientific American homepage](https://www.scientificamerican.com/) | Resolve the 2003 bibliographic reference and inspect the text on ornaments, carts and writing. |

## Evidence to seek first

These are additional research leads, not works consulted. Start with the plans, sections, excavation contexts and plates in John Marshall (ed.), *Mohenjo-daro and the Indus Civilization* (1931), and E. J. H. Mackay, *Further Excavations at Mohenjo-daro* (1938). Check later reinterpretations separately. For artefacts, prefer museum collection records with an accession number, findspot, material and dating. A regional parallel cannot by itself place an object in a particular house.

## Decisions pending evidence

| Topic | How to handle the proposed reconstruction |
| --- | --- |
| Date and plan | Separate city history, occupation levels and the proposed morning around 2500 BCE. Do not present 3000 BCE and 2500 BCE as competing dates for one event without checking their contexts. |
| Route | The 3–4 minute walk combines selected features. Widths, adjacency, stairs, views, distances and the chosen house are design decisions. Require a dated plan for any claim that the route follows the excavated city. |
| Masonry and streets | The test brick uses a 7 cm unit. No excavated specimen has been matched. Check construction materials by context. Avoid blanket statements such as “every lane” or “all entrances”. |
| Water and sanitation | The brief calls the small-drain cover both known and guessed. Check each cover type, seal, outlet and sump independently. Keep well counts, estimates and household ratios separate. |
| Great Bath | Compare pool measurements with plan datums. Locate the bitumen layer before deciding which faces to show dark. Keep ritual use under interpretation. |
| Adjacent foundation | Use “Great Hall” only as a working title. Check excavation area, block count and footprints before reconciling dimensions. Lack of reported grain would not establish another use. |
| Portable objects | Verify each shape and material separately, especially the five-weight set, wheel restorations, animal motifs and the proposed ornament combinations. Omit invented signs. |
| Daily life | Sound, lighting, water levels, furnishings and object groupings are authored. Do not infer population or ancient activities from the visitor experience. |

## Registry review procedure

Each claim links to a line of the preserved brief, with a question to resolve and optional source leads. Empty leads indicate that targeted research is needed. The proposition field records a question under review, never approved card text.

1. Inspect the actual source. Record its bibliographic title, original HTTPS URL, access date and scope. Set access to `read` only when the relevant material has been inspected.
2. Add evidence entries with `source` (source ID), `locator` (page, figure, accession or section) and `support` (a short paraphrase explaining the scope and limitations). Keep partial or conflicting findings in review notes until resolved. Split propositions if only part is supported.
3. Write separate `wording` for the card. Mark supported observations `verified`. For interpretations and disputes use `attributed` with explicit attribution in the wording. Document alternatives. Withhold unresolved assertions.
4. Run `npm run test:history` and `npm run build`. The [card data function](src/history/cards.ts) separates observations, interpretations, reconstruction choices and citations. An empty known list means no approved facts. Tests check data integrity, not historical truth.
