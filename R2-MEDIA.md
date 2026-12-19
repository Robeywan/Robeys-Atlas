# Atlas media on Cloudflare R2

GitHub Pages serves the website. The [Pages workflow](.github/workflows/static.yml) prepares a smaller package from the complete, committed `dist/` tree. HTML, interactive map geometry, terrain, directory previews, captions, credits and scripts stay on Pages. Selected full-size photos, study images and historical maps come from `https://media.robeys-atlas.workers.dev`. The website domain and its DNS records are independent of the Worker.

The first package, based on the Yukon revision `42a7bdef`, moved 2,446 images (495,626,047 bytes). The generated Pages folder measured 491,186,148 bytes including URL and fallback changes. The check uses a conservative budget of 1,000,000,000 bytes. The original images stay in the repository for local builds, recovery and future hosting options. This change reduces the published package size only.

## Publish routine updates

Continue updating and testing `dist/` as before. A push to main packages it without Cloudflare credentials. Each original must match [the verified list](scripts/r2-verified.sha256) by SHA-256 and path, and have a checked local alternative. A changed or new file stays local. Each run reports the number waiting for transfer. A package over budget fails before upload.

The first group uses separate `-card.jpg` files. For large JPEGs shared by full views and cards, [the preview manifest](scripts/r2-previews.json) records the original and web copy digests and the web copy dimensions. The build writes the small copy to the original Pages path so saved links, CSS and card lists still work. Larger images are available through the full-size links and viewers. The gallery and Timeline always show local previews. Keep the original file in `dist/`. To prepare another entry, check reuse and metadata, preserve orientation and the entire composition, make a proportional JPEG preview without personal metadata, and store it under `scripts/r2-previews/<preview-sha256>.jpg`. Add an entry to the manifest and run the normal package and online verification steps. The existing read-only Worker uses a common JPEG namespace for both photographs and maps. The source folder may differ from the key. Use the exact key reported in the package.

Run `node .wcag/release.cjs` for release. The shared checks include profile viewing, full-image links, historical map zoom, a blocked media host, JavaScript-disabled access and offline return. Remote responses in the browser regression tests are simulated using verified source bytes. Check new uploads separately with the real Worker before recording them.

Use Node.js 22 or later and a fresh output directory to reproduce the deployment.

```sh
node scripts/r2-package.mjs ../atlas-review
node scripts/r2-verify.mjs ../atlas-review
node scripts/r2-serve.mjs ../atlas-review 4397
```

Open [the preview](http://127.0.0.1:4397/?place=CA-YT#map). Check the map, a profile viewer such as Selkirk First Nation, the Abenaki study guide and the historical gallery. Block the media host in a test browser to check the smaller local copies. A previously visited page can use its cached card offline when available. Full-size pictures need a network connection.

Only `pages/` is public. The package's `summary.json`, `items.json`, `pending.json` and `changed.json` are outside it. The optional command below downloads the active image set, about half a gigabyte initially, and verifies file type, CORS, size and SHA-256.

```sh
node scripts/r2-online.mjs ../atlas-review/items.json
```

## Move the next batch

1. Review `pending.json` from a current package. Each item describes a public JPEG, its original path under `dist/`, the precise R2 key, a length, a SHA-256 digest, the local backup and the public URL.
2. For each approved item, upload only the corresponding JPEG to R2 Standard with the listed key and content type `image/jpeg`. Use the authenticated Cloudflare plugin or the dashboard. Check the digest before transfer. A matching key already present can be reused. Never overwrite a different object at an existing key.
3. If the batch is nonempty, run `node scripts/r2-online.mjs ../atlas-review/pending.json --record`. This updates the verified list only after all downloads match the originals. For a subset, pass a copy of the JSON array containing just those rows.
4. Repackage into a new folder, verify it, test the pages and commit the reviewed checksum list alongside the normal updates. Keep existing R2 keys for older pages and rollbacks.

## Service configuration and recovery

The [media Worker](scripts/r2-worker.mjs) has one R2 binding named `MEDIA` for `robeys-atlas-preview-08d6e200`. Despite its original test name, this bucket now contains live images. Keep it and the `preview/` object keys intact. Reusing the verified objects avoids a second copy. The Worker accepts GET and HEAD for versioned JPEG paths only. It does not list objects or expose Word files. The original `r2.dev` test endpoint is independent and does not serve the production site. Worker code changes require a separate Cloudflare deployment. No write credentials belong in GitHub or the browser.

The [Workers Free quota](https://developers.cloudflare.com/workers/platform/limits/) is shared across the account. Even cached requests can invoke the Worker. At the daily request limit or during an outage, individual pages with JavaScript enabled fall back to smaller local photos. R2 has separate [monthly allowances and usage charges](https://developers.cloudflare.com/r2/pricing/). Review usage as traffic grows. A custom media hostname would require separate DNS planning.

To restore the complete local package temporarily, run the Pages workflow on main with **local_media** selected. It checks the size before publishing. Test it locally with `node scripts/r2-package.mjs ../atlas-recovery --local` and `node scripts/r2-verify.mjs ../atlas-recovery`. The next normal push uses R2 again. If the full tree eventually exceeds the Pages limit, restore a known working smaller revision or repair the Worker instead.
