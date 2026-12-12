# Original public study files

These 48 files were previously available under `dist/assets/studies/`. They are retained here for provenance. GitHub Pages publishes only `dist/`. The old file names, checksums and download fields in the original manifests are historical records. The site no longer renders those fields or copies these files.

## Editing the guides

- Edit the short readings, questions, image identifiers and additional citations in `data/study-lessons.json`. Link-check warnings apply to earlier references. Review the cited passage itself before changing a lesson's review date.
- The original 23 web readings are in `data/owner-studies.json`. The 25 additional web transcriptions in `data/study-readings.json` come from the previously published files here. They retain the narrative and tables, with web headings and linked bibliographies in place of print contents and layout instructions. The North Carolina file contained a draft bibliography with chat instructions. Its guide uses the public catalogue and a new lesson.
- The Haudenosaunee and Thanksgiving studies have separate source files with individual citations and illustrations. The other eight shorter guides use the lesson and reference lists.
- The visual catalogue supplies image credits and reuse terms. The 2013 campus photograph is credited separately in the lesson data. Thumbnails link to each full credit.
- Run `node build.mjs` and `node verify-study-guides.mjs` from the repository root. The static library, articles and `study-guides/guides.json` are generated from shared data. Only the opening lessons are exported in that JSON feed.

An HTTP response can establish that a page responded, but it cannot verify a historical claim. Check older readings against the cited works before treating any passage as verified.
