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

`noto-serif-ethiopic-brand-600-normal.woff2` is the bold serif Ethiopic file
cut down further, to the letters of the site's Amharic name (ጎፋን ይጎብኙ), the
only Amharic text the site sets in bold serif. The letters are listed in
`serif-ethiopic-600-chars.txt`. It is 1.6 KB instead of 38 KB. If the Amharic
name changes, or another bold serif Amharic text is added, the performance
check in CI fails until this file is made again with the new letters:

```bash
U=$(python3 -c "print(','.join(['U+0020','U+00A0']+['U+%04X'%ord(c) for c in open('serif-ethiopic-600-chars.txt').read().strip()]))")
pyftsubset noto-serif-ethiopic-ethiopic-600-normal.woff2 --unicodes="$U" \
  --layout-features='*' --flavor=woff2 --output-file=noto-serif-ethiopic-brand-600-normal.woff2
```

To make the Amharic files again from the Fontsource files (fonttools with brotli):

```bash
pyftsubset noto-sans-ethiopic-ethiopic-400-normal.woff2 \
  --unicodes="U+0020,U+00A0,U+030E,U+1200-137F" --layout-features='*' \
  --flavor=woff2 --output-file=noto-sans-ethiopic-amharic-400-normal.woff2
```
