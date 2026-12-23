# Fonts

Noto Sans, Noto Serif Display, Noto Sans Ethiopic and Noto Serif Ethiopic,
weights 400 and 600, from Fontsource 5.3.1. They are released under the SIL Open
Font License 1.1 (OFL.txt), which allows modified versions.

The Latin files are Fontsource's `latin` subset files, unchanged.

The `*-ethiopic-amharic-*` files are Fontsource's `ethiopic` subset files cut
down to the characters Amharic uses: the main Ethiopic block plus space,
no-break space and one combining mark. They are about 40% smaller (268 KB to
162 KB for all four), which matters on Amharic pages over slow mobile data.
The rarer Ethiopic Supplement and Extended letters are dropped; if a page ever
uses one, the phone's own Ethiopic font draws that letter.

To make them again from the Fontsource files (fonttools with brotli):

```bash
pyftsubset noto-sans-ethiopic-ethiopic-400-normal.woff2 \
  --unicodes="U+0020,U+00A0,U+030E,U+1200-137F" --layout-features='*' \
  --flavor=woff2 --output-file=noto-sans-ethiopic-amharic-400-normal.woff2
```
