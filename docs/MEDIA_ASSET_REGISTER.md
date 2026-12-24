# UTetris Media Asset Register

**Last checked:** 2026-12-20  
**Repository:** `sixtoast/UTetris`  
**Branch checked:** `docs/product-foundation`  
**Status:** Seven incoming images are present and inventoried. Owner has confirmed AI generation and stated a commercial-use permission basis based on Gemini guidance; exact generator/tool, creation date and prompt records remain outstanding. No independent legal review has been performed.

## Purpose

Prevent artwork, audio, video, animation, fonts, screenshots, design exports and other non-code project assets from being lost, overwritten, detached from their source or used without the necessary rights.

This register is the index, not the storage location. The original asset files and their history must remain in version control or an explicitly documented durable storage location.

## Current inventory

The incoming folder contains seven image files. Their filenames are preserved exactly as uploaded. The owner has confirmed the intended use of the first image as both the primary UTetris logo/brand mark and app icon, the four character images as selectable player profile avatars, and the two backgrounds as described below.

| Asset ID | Name / intended use | Type | Canonical path | Source / creator | Licence / permission | Status |
|---|---|---|---|---|---|---|
| UT-MEDIA-001 | Primary UTetris logo and app icon | PNG | `assets/incoming/IMG_2386.png` | Owner reports AI-generated; exact tool pending | Owner reports commercial-use permission based on Gemini guidance; terms not independently verified | Identified; technical and rights review pending |
| UT-MEDIA-002 | Landing-page hero background | JPEG | `assets/incoming/IMG_2387.jpeg` | Owner reports AI-generated; exact tool pending | Owner reports commercial-use permission based on Gemini guidance; terms not independently verified | Identified; technical and rights review pending |
| UT-MEDIA-003 | Dark grid UI background texture | JPEG | `assets/incoming/IMG_2388.jpeg` | Owner reports AI-generated; exact tool pending | Owner reports commercial-use permission based on Gemini guidance; terms not independently verified | Identified; technical and rights review pending |
| UT-MEDIA-004 | Selectable player profile avatar 1 | PNG | `assets/incoming/IMG_2392.png` | Owner reports AI-generated; exact tool pending | Owner reports commercial-use permission based on Gemini guidance; terms not independently verified | Identified; technical and rights review pending |
| UT-MEDIA-005 | Selectable player profile avatar 2 | PNG | `assets/incoming/IMG_2393.png` | Owner reports AI-generated; exact tool pending | Owner reports commercial-use permission based on Gemini guidance; terms not independently verified | Identified; technical and rights review pending |
| UT-MEDIA-006 | Selectable player profile avatar 3 | PNG | `assets/incoming/IMG_2394.png` | Owner reports AI-generated; exact tool pending | Owner reports commercial-use permission based on Gemini guidance; terms not independently verified | Identified; technical and rights review pending |
| UT-MEDIA-007 | Selectable player profile avatar 4 | PNG | `assets/incoming/IMG_2395.png` | Owner reports AI-generated; exact tool pending | Owner reports commercial-use permission based on Gemini guidance; terms not independently verified | Identified; technical and rights review pending |

### Provenance and rights note — 2026-12-20

The owner states that all seven images were AI-generated and that Gemini advised that generated images can generally be used commercially, subject to Google's terms and avoidance of third-party trademark/copyright conflicts. This is recorded as the owner's reported understanding, not as a legal opinion or independent confirmation of the applicable terms.

Still to record:
- Exact generator/product and model/version used for each image.
- Creation date and the applicable terms/version at that time.
- Original prompt and any reference images or source material used.
- Whether any third-party logos, recognisable protected characters, copied artwork or other protected elements appear.
- Owner confirmation that all reference inputs were authorised for use.

Until those details are checked, treat the assets as **provisionally cleared for internal design exploration only**, not finally approved for commercial release.

## Repository preservation verification

At branch head `3f7290d41a64bbfc28697f51c2eda3dc6a2003ea`, a recursive Git tree inspection confirmed all seven binary files are present under `assets/incoming/`. Their original filenames were unchanged. Git blob sizes at that commit:

| File | Bytes |
|---|---:|
| `IMG_2386.png` | 273,249 |
| `IMG_2387.jpeg` | 55,334 |
| `IMG_2388.jpeg` | 354,480 |
| `IMG_2392.png` | 167,966 |
| `IMG_2393.png` | 155,193 |
| `IMG_2394.png` | 182,446 |
| `IMG_2395.png` | 179,921 |

The dimensions and SHA-256 values below were independently calculated from the GitHub-returned base64 file contents by decoding the original bytes and parsing PNG IHDR/JPEG frame headers. SHA-256 uses the standard SHA-256 digest. These measurements do not constitute visual/IP review. The images have not been renamed, edited, optimised or moved during this checkpoint.

| File | Dimensions | Alpha channel | SHA-256 |
|---|---:|---|---|
| `IMG_2386.png` | 1024 × 1024 | Yes | `e70d2ec78631b4fe88e73c2ac32bf48f1ac941a1aec9d922484f139cd09a89eb` |
| `IMG_2387.jpeg` | 1344 × 756 | No (JPEG) | `3019c54d8fd9717559ae5718c558e4c6f53ed0ecd5696186d42b95b4dbe0da58` |
| `IMG_2388.jpeg` | 1344 × 756 | No (JPEG) | `b53d4e889aa9f05cb9e2cb7640dda00ae1d3fd72aafef72e4cb3ffc21e5205df` |
| `IMG_2392.png` | 387 × 387 | Yes | `8b0767a7e481c52b577952ecca3526f6af1487e9d102a26170a1da2ba8ad1009` |
| `IMG_2393.png` | 390 × 390 | Yes | `12d86d2f0f0ea42344a72ad50c354f317e9bf6f7a1571abd8bb4ce45ccfb5268` |
| `IMG_2394.png` | 390 × 390 | Yes | `94e5289ed01ab8a55a1d05deca74e3192d7c235eb28511061169a7bd3341dba1` |
| `IMG_2395.png` | 387 × 387 | Yes | `c9efe10af4b3c3df11e839447ae6fc6ca05e762fea592f97895ecf3d4292bb21` |

### Initial visual review — 2026-12-20

All seven images were opened from their exact repository binary contents and visually reviewed at a general screening level.

- `IMG_2386.png`: square dark app-icon composition with a geometric, tetromino-like block motif. No explicit Tetris wordmark or recognisable third-party logo was apparent in this visual pass.
- `IMG_2387.jpeg`: 16:9 dark hero background with a central low-detail area and abstract block/grid accents around the edges. It can support overlaid landing-page copy, subject to responsive crop testing.
- `IMG_2388.jpeg`: 16:9 restrained dark grid texture with subtle accent details; suitable for testing as a low-contrast UI background.
- `IMG_2392.png`–`IMG_2395.png`: four square, visually consistent futuristic helmet/character portraits with distinct cyan/purple variations. No recognisable protected character was apparent in this screening pass.
- The PNG files use an alpha-capable colour type. This confirms the file format supports alpha; it does not establish that any pixels are actually transparent.
- The visual screening did not identify an obvious third-party logo, copied character or explicit Tetris brand mark. It is not a comprehensive trademark, copyright or similarity search and does not constitute legal clearance.

**Design assessment:** The set is cohesive enough to proceed to an internal prototype. Keep the logo/app icon and avatars as candidate brand assets; test the hero and texture behind real UI before production approval. The tetromino-like block language is genre-relevant but should remain distinct from any third-party brand identity. Preserve the original images unchanged.

## Required record for every future asset

- Stable asset ID.
- Human-readable name and purpose.
- Type and format.
- Canonical repository path or durable storage URI.
- Original source file path and any derivative/export paths.
- Creator/author and source URL.
- Licence, permission, attribution requirements and commercial-use restrictions.
- Creation or acquisition date.
- Dimensions, duration, frame rate, colour profile or other relevant technical metadata.
- SHA-256 checksum for the original and any important derivative.
- Whether the asset is editable/source media or a flattened export.
- Dependencies (fonts, plugins, source project files, linked images/audio).
- Current status and last verified date.

## Preservation rules

1. **Never overwrite an original.** Store new edits/exports as new files or versioned derivatives.
2. **Never delete or rename media as routine cleanup.** First record the reason, update references, verify a recoverable copy and obtain owner approval for destructive changes.
3. Keep editable source projects alongside final exports whenever possible (for example, layered design files alongside PNG/WebP exports, or audio/video project files alongside renders).
4. Keep assets in descriptive folders such as `assets/images/`, `assets/audio/`, `assets/video/`, `assets/animations/`, `assets/fonts/` and `assets/source/`. Do not create empty folders merely for appearance; add them when the first asset arrives.
5. Record licences and attribution before use. Do not copy Tetris/TETR.IO/Jstris logos, art, sounds, music, screenshots or other protected assets without documented permission.
6. Do not rely on a third-party URL as the only copy of an asset. Preserve an authorised source file or a stable, documented source reference and checksum.
7. Do not commit secrets, private user data, or copyrighted material without rights.
8. Before a large refactor, branch migration or repository cleanup, inventory asset paths and compare them before and after.
9. Keep media files out of text-only replacement operations. Update only the exact Markdown files intended.
10. If a media file is too large for Git, use a documented durable storage method with versioning, backup, access controls and a stable reference. Do not silently replace it with a temporary link.

## Change log

- 2026-12-19: Initial inventory created. No media assets were found in that earlier branch snapshot.
- 2026-12-19: Rechecked after adding ruleset fixtures and reference tooling. JSON fixture and Python script are not media assets; still no image, audio, video, animation or font assets were present at that checkpoint.
- 2026-12-19: Inventoried seven incoming image files. Owner confirmed `IMG_2386.png` serves as both primary logo and app icon, and `IMG_2392.png`–`IMG_2395.png` are selectable profile avatars. Original filenames and files preserved.
- 2026-12-20: Owner confirmed all seven assets are AI-generated and reported commercial-use permission based on Gemini guidance. Exact generator, dates, prompts, reference inputs and applicable terms remain to be recorded. Recursive tree inspection confirmed all seven original binary files remain in the incoming folder.
- 2026-12-20: Independently recorded image dimensions, PNG alpha-channel presence, byte lengths and SHA-256 checksums from the exact GitHub binary contents. Originals remain unchanged.
- 2026-12-20: Completed an initial visual screening of all seven images. No obvious third-party logo or recognisable protected character was apparent; this is not comprehensive legal clearance. Asset set is suitable for internal prototype testing, with final production approval still pending.
