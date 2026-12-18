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
