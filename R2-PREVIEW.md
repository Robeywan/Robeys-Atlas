# Testing Atlas media on R2 Standard

This branch tests a smaller GitHub Pages package for indigenousnorthamerica.org. The production workflow in [.github/workflows/static.yml](.github/workflows/static.yml) uploads the committed `dist/` on main. That workflow, the domain, and the original files are unchanged. The files in `scripts/` create a second package locally. Running them does not publish it.

## Reproduce the preview

Use Node.js 22 or later at the root of this branch. Choose an unused output directory outside `dist/`. The test bucket contains public copies of the selected files at the Oklahoma revision, `04392141`. No Cloudflare credentials are needed to read them.

```sh
node scripts/r2-preview.mjs ../atlas-preview https://pub-b069c45d38e84b30b6fa81f561e5e0c8.r2.dev
node scripts/r2-verify.mjs ../atlas-preview
node scripts/r2-serve.mjs ../atlas-preview 4384
```

Open [the local preview](http://127.0.0.1:4384/). The server only serves the smaller `pages/` folder. In another terminal, test every remote object with the command below. It downloads about 507 MB, checks the content type, CORS header, length and SHA-256 hash, and stops on rate limits.

```sh
node scripts/r2-verify.mjs ../atlas-preview --online
```

Test the full-resolution map on the home page, the historical maps gallery, the Abenaki and Peoria Tribe of Indians of Oklahoma profiles, and a Word link in the study guides. Select a region and confirm the inline map results still page in groups of 20. The photo behind the map panel is addressed relative to its stylesheet.

## What moves

| Public content | Files | Bytes |
| --- | ---: | ---: |
| Dedicated profile images | 2,362 | 482,130,843 |
| Main map and six gallery images | 7 | 21,896,936 |
| Word studies | 48 | 3,138,368 |
| Total on R2 | 2,417 | 507,166,147 |

The original 9,009 files occupy 952,390,522 bytes. The tested `pages/` package has 6,592 files and occupies 446,141,605 bytes after the longer URLs are included. Moving these files frees 506,248,917 bytes and leaves 553,858,395 bytes against a conservative 1,000,000,000-byte budget. The GitHub Actions archive size measures compressed transport.

`manifest.json` records every changed reference, hash and R2 key. Only the contents of the generated `objects/` folder belong in a public bucket. Keep the manifest outside both public roots. For new builds, upload new keys before switching any host to the smaller package, retain the existing keys for rollback, and rerun the online checks. Give Word files the Office document MIME type and retain the image MIME types. Public read CORS for GET and HEAD permits browser verification. Paths include part of the content hash so existing content can coexist with a revised edition.

## Boundaries

Directory art, shared thumbnails, JSON feeds, HTML, scripts, styles, credits, and search remain local. The branch leaves the original media in Git for reproducibility and rollback. Moving published bytes does not shrink the source repository. The site’s service worker handles same-origin files, so full-size remote images and downloads need a network connection in this preview.

Cloudflare’s [managed R2 address](https://developers.cloudflare.com/r2/buckets/public-buckets/) is rate-limited and intended for testing. A production rollout would require a separate decision on a media hostname and DNS, another build and verification, and a deliberate switch of the Pages upload path. A rollback can publish the unchanged `dist/` with the original workflow. No changes to the main host are needed for this test.

[GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [R2 Standard pricing](https://developers.cloudflare.com/r2/pricing/)
