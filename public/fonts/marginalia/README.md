# Handwriting fonts for margin notes

Used by `src/components/marginalia/` for the hand-annotated layer on "Do you have an inside language?".
Each file is a subset holding only the characters the notes use (made with fontTools `pyftsubset`, WOFF2).
All four fonts are licensed under the SIL Open Font License, Version 1.1. None declares a Reserved Font Name.

| File | Font | Copyright | Source | Licence |
|---|---|---|---|---|
| `caveat-notes.woff2` | Caveat (variable font fixed at weight 500) | 2014 The Caveat Project Authors | https://github.com/google/fonts/tree/main/ofl/caveat | `OFL-Caveat.txt` |
| `reeniebeanie-notes.woff2` | Reenie Beanie | 2010 James Grieshaber | https://github.com/google/fonts/tree/main/ofl/reeniebeanie | `OFL-ReenieBeanie.txt` |
| `zenkurenaido-notes.woff2` | Zen Kurenaido | 2021 The Zen Kurenaido Project Authors | https://github.com/google/fonts/tree/main/ofl/zenkurenaido | `OFL-ZenKurenaido.txt` |
| `yomogi-notes.woff2` | Yomogi | 2020 The Yomogi Project Authors | https://github.com/google/fonts/tree/main/ofl/yomogi | `OFL-Yomogi.txt` |

If a note's wording changes, the subsets must be rebuilt so the new characters are included.
