# Agents

Read `node_modules/@effect/ui/AGENTS.md` before changing Effect UI code.

Save summaries of work, and other notes from an AI session, as Markdown in [log](log/). Name each file `yyyy-mm-dd-` plus a slug: lowercase words separated by hyphens, no spaces. Example: `log/2026-11-28-migration-from-jldec-astro.md`.

## Images

Commit WebP only. Do not commit camera originals.

`cwebp` does not apply EXIF orientation. On macOS, bake the rotation with `sips` first, then resize and compress:

```
sips -s format jpeg photo.jpg --out /tmp/oriented.jpg
# rotate with `sips -r 90` when the pixels are still sideways
cwebp -q 80 -m 6 -resize 1600 0 /tmp/oriented.jpg -o images/photo.webp
```

For a full-column photo, keep the long edge near 1600px and the file near 200 KB. Drop the quality or the width until it is. Screenshots use `cwebp -near_lossless 60 -m 6` so the text stays sharp.

Put the file next to the Markdown that uses it, or in `content/images/` for the home page. The `src` is a relative path, such as `images/photo.webp`. Delete a file when no Markdown, HTML, or frontmatter (`splashimage`) refers to it. Every image under `content/` is imported and shipped.
