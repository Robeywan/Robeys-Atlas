# Maintaining Timeline

The six views share one set of events. The Nez Perce example opens at [/timeline/treaties/nez-perce-1863/](https://indigenousnorthamerica.org/timeline/treaties/nez-perce-1863/). A query selects the interactive view. The URL without a query is the canonical text record.

## Add an agreement

1. Check the complete instrument and the nation’s account. Establish which text and action the date refers to. Check separate agreements, adhesion sheets, amendments, duplicate scans and context links independently. Keep uncertainties out of the dated sequence. Use only approved public material.
2. Add the guide in data/treaty-guides.json with a permanent unique slug, public title, date, parties, region, summary, sources, terms with one-based citation indexes and the existing record slugs. Follow the maintained Treaties generator. Add only substantiated community roles and sources to data/treaty-profile-links.json. Build and verify the corresponding treaty guide and record pages as usual, including their tracked dist snapshots.
3. The compiler reads that guide automatically. Add an explicit dated event with the same ID in history.mjs when the printed date needs interpretation. Use a separate ID and a parent relationship for each distinct joining instrument, as in adhesions.mjs. Use aliases only when independent identifiers establish duplicate copies. Register additional date formats explicitly. Never extract arbitrary years from narrative prose.
4. To link an existing event, add the new treaty slug and a sourced explanation to that event’s treaties object. For instance, the Am’sáaxpa purchase in nez.mjs has different explanations for 1855 and 1863. Keep its event ID, date and description in one place. Include the source for the new relationship. List connected Directory slugs separately from historical actors. Geographic overlap alone does not establish a link.
5. Include evidence, precision, jurisdiction and the review date. A new source needs its publisher, title, direct URL and a specific article, identifier or page when available. Add image rights, credits and text alternatives to the existing visual catalogue before using a scan. Do not copy unpublished notes or the reference prototype. Place generalizations require documented method, accuracy, attribution, date and reuse permission. Unverified locations stay as text only.
6. Run the normal build and the Pages checks in the root README. Inspect the rendered chronology, links in both directions and an unrelated agreement, with and without scripts. Extend the tests for new evidence types and examples. Update the reviewed dates as part of the release.

## Generated public files

- events.json is an ordered array. Dates use ISO year, month or day precision with an optional end. An unresolved date is null. The key in treaties is an instrument ID and the value explains that relationship. Sources, places and nations use arrays of keys. The main treaty action shares the treaty URL. Every other event has its own URL.
- treaties.json provides instrument descriptions, guide links, article explanations and community roles. A series is an index. A child instrument has its own chronology. Each text or scan remains credited to its source.
- catalog.json contains places, nations, routes and coverage. sources.json resolves the source IDs. A reviewed date denotes the Atlas review of the source-linked record. It does not establish community approval. Existing guide coverage varies. A missing link indicates a research gap.
- geo/ contains geographic exports and metadata. The 1855 and 1863 outlines depict treaty descriptions as reconstructions. Dates of federal actions are separate. No model of land title or change between dates is implied. The modern region layer is an optional reference. Stops are connected schematically.
- The builder generates text pages, indexes and reciprocal links. The public access pass adds canonical URLs and sitewide discovery. Do not commit generated dist/timeline pages. Pages rebuilds them from the same code.

## Regression checks

The package verifier checks dates, relationships, references, local targets and geometry. Its in-memory correction test changes a single shared event and verifies one change in each affected chronology while a separate agreement stays identical. Browser tests exercise all six modes, compare outlines by keyboard, follow multiple journeys, open primary sources and repeat the text route without scripts. Keep screenshots, reports, private notes and unpublished drafts outside the site.

## Reading and maintaining map layers

Both the interactive results and the linked HTML chronologies use 15 records per page. Keep the first canonical URL and the legacy event fragments. A static page has a /page/N/ path, while the matching enhanced view has a page query parameter. Preserve the filters and event when returning to results. Test the first, middle and last pages and undated events.

Use the place-reference tables in regions.mjs, council-places.mjs, extra-councils.mjs and adhesion-places.mjs only with an explicit record or source match. The identifier regionIds joins the modern layer on feature.id. A highlight deliberately gives modern regional context. Never use that region’s label coordinate as a site. The separate contextPlaces relationship links later actions to the underlying agreement without supplying a venue for that action. Read each later instrument separately before assigning its own location.

The reservation index uses the U.S. Census Bureau's 2024 TIGER/Line AIANNH reservation components. The source archive SHA-256, code filters, state matching, precision limits and attribution are in geo/reservations.geojson. Verify component identifier, name, ANSI code, multipart geometry, holes and original land and water values against that edition. Check state membership by interior intersection with the matching TIGER/Line states. BAS state associations can include separate trust lands. Use federal and state BAS tables for comparison and retain TIGER/Line values when area figures differ. Transform from NAD83 for WGS 84 display, keep parts and holes and measure simplification against each original shape before accepting it. Keep earlier editions separately accessible when adding a new one.

The optional 2024 layer for the Nez Perce comparison is extracted from that single dataset by GEOID. Its dashed line spans both sides of the divider. Never fit a historical outline to modern land data. Always read the Tribe's published account and Article II alongside the later federal reconstruction. Maintain scope notes, links to the Tribe’s maps, the year of the source and the underlying evidence in the accessible text.

Run node timeline/check-alignment.mjs for projection checks without a browser. The package verifier repeats these checks on the generated files, including the relief frames, selected regional outlines, routes, river labels, divider positions and every reservation page. Compare with physical sources independently. Cartographic alignment tests cannot establish legal or historical accuracy.

The decorative headings use documented images from the Atlas visual catalogues. Keep their credit anchors and rights links in sync with every new scene. Separate the decorative crops from event images. Use existing guide placements, credited captions and contextual alternatives for the latter.
