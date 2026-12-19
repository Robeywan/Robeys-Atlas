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

## Local maps and zoom

The local viewer uses the same projection, keyboard shortcuts, pan, wheel and two-pointer gesture handling as the treaty comparison. Keep the HTML outline, locator, map references and event lists available independently of the viewer. The main Atlas map is separate.

Each key in geo/detail.json is either a Census reservation component GEOID or a documented place with public coordinates. Its bounding box describes the edges of a single geographic image. Geographic x and y must be mapped independently to those edges using the shared projection. Treat the index, relief images, towns.json and water.geojson as one version. Rebuild the zero-based town and reach references if either ordered list changes. Check each source GeoTIFF’s tie point and pixel spacing before rendering relief. Use a separate coastline layer when terrain is unavailable. Never interpolate missing historical boundaries. The Quapaw statistical reference in place-areas.geojson is distinct from a reservation component.

Regional views use centers.geojson and overview-rivers.geojson for modern context. The local water layer disappears at close scales because the USGS source is generalized. The pan and zoom controls enlarge the available material without adding geographic precision.

Run the normal release check. For an exhaustive browser review, point timeline/test-place-zoom.mjs and timeline/test-reservation-zoom.mjs at a local packaged Atlas server and append --all to each invocation. Set ATLAS_PLAYWRIGHT, ATLAS_AXE and ATLAS_BROWSER as in scripts/access-release.mjs. Keep generated reports outside the site.

## Timeline region selection

Use the homepage map sources in data/map-regions.geojson and data/map-lakes.geojson. The Albers projection in atlas-map.js follows map-build.mjs. Preserve multipart geometry, wrap in Alaska, fill rules and the enlarged Bermuda target. Print and no-script access run through /timeline/regions/ and the linked place and reservation pages. Keep the regional dropdown equivalent to clicking a shape. Separate dragging and pinching from selecting a region.

region-index.mjs joins curated place references and 2024 Census state lists. The event IDs retain chronological order. Keep event.places and event.contextPlaces distinct. No event location may be inferred solely from a nation, a place name match in prose or a modern outline. Multiple area memberships can refer to the same event. The area parameter uses the public region ID and retains the region through pagination, history navigation and playback.

Run timeline/test-region-explorer.mjs against the packaged loopback server. It exercises the SVG, touch gestures, keyboard controls, browser history, pagination, the no-script regional index and accessible names. Review desktop, mobile and forced-color output independently.

## Regional updates

A regional review includes the Directory, people, treaty guides, maps, study guides and Timeline. Publish the text chronology at /timeline/regions/{lowercase-id}/ and its data in /timeline/region-index.json. Keep the two routes to regional history visible on both the full regional page and the main map. The text path must work with JavaScript off. Check the 15-event pages in chronological order and confirm that Back returns to the selected area, including shared reservations.

The dated event records in western-histories.json and oregon.mjs use the same compiler as the treaty histories. Give each event a permanent ID, a supported date and precision, appropriate sources, an explicit explanation for each treaty link and the relevant profile IDs. Use a broad regional reference when a public point would be inaccurate or inappropriate. Keep community involvement separate from treaty signatures. Review catalogue headings against the text and nation-published accounts. Preserve permanent URLs and explain disagreements in citations.

The 2024 Census reservation component retains every source vertex. National, state and individual detail files are generated from that same geometry. Separate off-reservation trust lands are excluded. Keep historical layers and modern references distinct. The western-reservation-links.json file records specific profile and source relationships by Census GEOID. Never infer a historical boundary, a title claim or a community association from proximity. Verify the source edition, components, holes, state memberships, projection, map framing and reciprocal profile links after changes. Run timeline/test-reservation-zoom.mjs with the preview URL and --all after a geography update.
