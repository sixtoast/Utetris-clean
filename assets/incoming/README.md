# UTetris asset intake

This folder preserves original assets supplied for review. Do not edit, overwrite, rename or delete the originals as part of routine preparation.

## Current intake

The following files have been visually inspected and their intended roles confirmed by the project owner:

| Original file | Intended role |
|---|---|
| `IMG_2386.png` | Primary UTetris logo / brand mark and app icon |
| `IMG_2387.jpeg` | Landing-page hero background |
| `IMG_2388.jpeg` | Dark grid UI background texture |
| `IMG_2392.png` | Selectable player profile avatar 1 |
| `IMG_2393.png` | Selectable player profile avatar 2 |
| `IMG_2394.png` | Selectable player profile avatar 3 |
| `IMG_2395.png` | Selectable player profile avatar 4 |

The detailed index is `docs/MEDIA_ASSET_REGISTER.md`. The owner reports that all seven images are AI-generated and commercially usable based on Gemini guidance. Exact generator/model, creation dates, prompts, reference inputs and applicable terms remain to be recorded; this is not an independent legal review. Identification and owner-reported permission do not themselves constitute final production approval. Technical suitability and required derivatives also remain to be checked.

## Upload and preservation rules

- Upload originals here first. Never overwrite or delete existing files.
- Preserve the original filename and export. Use a new descriptive filename for any derivative.
- Keep one asset per file. Prefer PNG for transparent raster artwork, SVG for editable vector artwork, and WebP/PNG for raster backgrounds.
- Do not flatten a logo onto a background if a transparent version can be exported.
- For each asset, add a same-base `.txt` sidecar recording the generator/tool, creation date, prompt, any reference images used, and confirmation that you have the right to use those references and the resulting asset.
- Do not upload copyrighted Tetris branding, game screenshots, copied UI, third-party character art, unlicensed fonts or music.
- Approved derivatives will be copied into their final application locations later and recorded in `docs/MEDIA_ASSET_REGISTER.md`.

Gameplay tetrominoes, board cells, previews, hold pieces and other game-state visuals should be rendered from code as vectors/shapes, not baked into background images. Keep important text and UI elements out of generated backgrounds.
