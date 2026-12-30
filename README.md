# adhikasp.id

This is my personal blog available at https://adhikasp.id (the `adhikasp.my.id` name now 301s here).

## Local Development

To run the Hugo local development server:

```bash
# Start the Hugo server with drafts enabled
hugo server -D

# The site will be available at http://localhost:1313
```

## Creating New Content

To create a new blog post:

```bash
# Create a new post
hugo new posts/your-post-title.md
```

This will create a new markdown file in `content/posts/` with the following default front matter:

```yaml
---
title: "Your Post Title"
date: YYYY-MM-DD
draft: true
---
```

Edit the markdown file to add your content. When ready to publish:

1. Set `draft: false` in the front matter
2. Write your content in markdown format
3. Add images to the `static/images/` directory if needed
4. Reference images in your post using: `/images/your-image.jpg`

## Images and diagrams

Diagrams are SVG. `layouts/_default/_markup/render-image.html` reads each
SVG's intrinsic size (width/height, falling back to `viewBox`), emits it with
those attributes so the browser reserves the right box, and the stylesheet
scales it to the full prose column — so a 480px-wide viewBox fills a 672px
column crisply instead of floating small. Raster and remote images pass
through unchanged.

```markdown
![What the diagram shows](/images/my-diagram.svg)          <!-- static/images/ -->
![What it shows](diagram.svg)                              <!-- page bundle -->
![What it shows](/images/my-diagram.svg "Optional caption") <!-- renders <figure> -->
```

Lookup order is page bundle resource → `assets/` → `static/`.

To inline the vector instead of linking it (inherits page CSS, no extra
request):

```markdown
{{< svg "images/my-diagram.svg" >}}
{{< svg "images/my-diagram.svg" "Optional caption" >}}
```

`og:image` / `twitter:image` must be a raster; if a post's `image:` points at
an SVG the build warns and falls back to `images/og-image.png`.

**Hero images.** Illustrations (as opposed to charts) come from an image model,
never hand-drawn data. Ship one WebP at 1600×900 — `-quality 75
-define webp:method=6` lands around 135–150 KB, roughly half the same frame as
a q80 JPEG — and use that same file for both the inline image and the
front-matter card:

```
static/images/my-post-hero.webp   1600×900
    inline        ![alt](/images/my-post-hero.webp)
    front matter  images: [my-post-hero.webp]
```

`images:` doubles as `og:image` / the post-list thumbnail, and Hugo reads WebP
for its `og:image:width`/`height` tags, so no JPEG copy is needed (Adhika,
2026-11-18: "I want webp"). A 291 KB JPEG hero is the thing to avoid.

Brief the picture the way the post argues: the model draws what the prompt
describes, not what the caption claims. Pick its colour first (see "The
look"). Name which face is lit and which is in
shade, and say the two are separate planes at right angles — otherwise it
paints a bright stripe on the windowed facade, which reads as sun in the
windows.

## The look

Every post gets a coloured plate behind its illustration, on the home page and at the top of the post.
The thirteen colours are the `--paper-*` variables in `assets/css/look.css`; `data/plates.toml` says which post has which.

- `uv run scripts/plates.py` gives every new post the paper closest in hue to the main ink of its picture, and avoids a colour like its neighbours'. It never changes a post that already has one (`--all` chooses again for all, `--check` only looks).
- Don't like a choice? Change the name in `data/plates.toml`. A post without a line still builds; it gets a colour by date order.
- The drawing lies on the paper like a sticker, with a white rim and a small shadow. Its main ink should have the hue of the paper, so the two look made for each other.

A new picture, colour first (nearly every drawing used to be blue and orange, so the same few papers kept coming back):

1. `uv run scripts/plates.py --next` lists the papers used least that don't look like the newest three posts, each with its ink.
2. Brief the drawing with that ink as the main colour (at least half of the coloured area) and one contrasting ink for the accent. Lines stay `#1f2430`, the ground stays `#fcfcfb`.
3. Colours that mean something (a brand, a colour the text or a chart names) win over variety.

An old drawing changes colour without an image model: `uv run scripts/recolor.py in.webp` lists its inks, `… in.webp out-violet.webp blue=300` moves one.
Look at the result, save it under a new file name (browsers keep the old one), fix the alt text if it names a colour, and never recolour a photo.

Pictures:

- Ink drawings on pale paper: `uv run scripts/stickers.py` cuts out the new ones into `static/images/sticker/`. Commit those files. Without them the drawing is multiplied onto the colour, which looks flat.
- After changing a picture under the same name, run `uv run scripts/stickers.py <name>` again.
- Look at the new sticker. If the cut is loose (a ground with shapes, parts cropped by the edge), save the drawing alone, transparent around it and without a rim, as `scripts/cutouts/<name>.avif` and run the line above: only the rim is added.
- Everything else is listed by file name in `data/heroes.toml`: photos, pictures with their own flat colour, screenshots and uneven paper that can't be cut out, and drawings of many small pieces that look better without the rim.
- A post whose only picture is a chart, or that has none, gets its title in large type instead.

Opening a post, and going back (0.2 s in all): the plate's paper grows into the top of the post and its picture travels along.

- `layouts/partials/page-motion.html` names only the parts of the opened plate, at the moment it is opened, and turns the browser's width and height animation into a scale. Timings are in `assets/css/look.css`, "Opening a post".
- A script that measures the page (`getComputedStyle`, `getBoundingClientRect`) must wait with `calm.then(...)`, or it holds up the motion.
- The far page is fetched a moment ahead (speculation rules in `page-motion.html`). Touch: only the HTML of the plate the scroll stops on, 6 to 18 KB. Mouse: the whole page is made ready while the pointer rests on a plate. Not on touch, where every scroll that starts on a plate would load that post's pictures.
- So a page's scripts can run before anyone sees it. Anything that counts a visit or plays a sound must wait for `pagereveal` or `document.prerendering` to be false.
- Chrome does not make pages ready while DevTools is attached: measure without it.
- Look at it frame by frame after a change: pause `document.getAnimations()` and set `currentTime`. Colours that turn too bright mean that old and new are being added together.

## Descriptions are linted

Every page in `posts`, `link-blog` and `notebook` must have a `description:`
front matter key of at most **160 characters**, on one line. It is the only
text used as the post-list teaser and the `<meta name="description">`, and the
builder renders it whole — nothing is truncated, so a longer one would wrap
the list into a paragraph. `layouts/partials/lint-page.html` (called from
`baseof.html`) fails the build when the description is too long, when a
non-draft page has none, or when a title exceeds 70 characters:

```
ERROR lint: posts/foo.md: description is 199 chars, max 160 — rewrite it shorter; list teasers are never truncated
```

Write it as a complete sentence, not a truncated thought: the fix is to rewrite
it, never to raise the limit. `layouts/partials/page-desc.html` returns the
teaser, `seo-desc.html` adds the same 160-character guard for meta tags.

## Deployment

No CI: `scripts/blog/publish.sh` in `~/pi-life` builds the production site and
rsyncs it to gatotkaca.
