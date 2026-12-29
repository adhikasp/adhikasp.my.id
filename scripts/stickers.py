# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy", "pillow>=11.3"]
# ///
"""Cut the drawing of every post out of its pale paper, with a white rim like a sticker, into static/images/sticker/.

  uv run scripts/stickers.py             make the ones that are missing
  uv run scripts/stickers.py NAME ...    make these again (file name of the picture, without extension)
  uv run scripts/stickers.py --all       make all of them again

Commit the results: the site shows a picture without a sticker as before, multiplied onto its paper.
data/heroes.toml says which pictures get none (photo, flat, soft, ground) and which get no rim (cut)."""
import re, sys, tomllib
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "static/images"
OUT = IMAGES / "sticker"
WIDTHS = (320, 640, 1400)
RIM = 9          # px of white around the drawing, on a picture 1000 px wide
PALE = .055      # how much darker than the paper a pixel may be and still count as paper


def cut(im, rim):
    """The picture as RGBA: paper that touches the edge is gone, pale areas inside the drawing stay white."""
    k = im.width / 1000
    a = np.asarray(im.convert("RGB"), float)
    border = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    pale = border[border.min(1) > 215]
    paper = np.median(pale, 0) if len(pale) else np.array([255.] * 3)
    n = np.clip(a / paper, 0, 1)
    dark = 1 - n.min(2)
    lab, _ = nd.label(dark < PALE)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    ring = nd.binary_dilation(bg, iterations=2) & ~bg   # soft outline: take the paper out of these pixels
    alpha = np.where(bg, 0, np.where(ring, np.clip(dark * 1.35, 0, 1), 1.))
    s = np.maximum(alpha, 1e-3)[..., None]
    colour = np.where(ring[..., None], np.clip((n - (1 - s)) / s, 0, 1), n)
    if rim:
        solid = nd.binary_dilation(nd.binary_opening(alpha > .35) | (alpha > .6))
        white = np.clip(rim * k - nd.distance_transform_edt(~solid) + .5, 0, 1)
        # close the small gaps between parts, so that the rim is one shape
        pad = round(40 * k)
        shape = nd.distance_transform_edt(~np.pad(white > .5, pad, mode="edge")) <= 10 * k
        shape = (nd.distance_transform_edt(shape) > 10 * k)[pad:-pad, pad:-pad]
        holes, _ = nd.label(~shape)
        small = (np.bincount(holes.ravel())[holes] < 2500 * k * k) & (holes > 0)
        white = np.clip(nd.gaussian_filter(np.maximum(white, shape | small), .8 * k), 0, 1)
        out = alpha + white * (1 - alpha)
        colour = (colour * alpha[..., None] + (white * (1 - alpha))[..., None]) / np.maximum(out, 1e-3)[..., None]
        alpha = out
    colour = np.clip((np.clip(colour * 1.14, 0, 1) - .5) * 1.05 + .5, 0, 1)   # as --to-ink in look.css
    colour[alpha < .004] = 1
    return Image.fromarray((np.dstack([colour, alpha]) * 255).round().astype("uint8"))


def pictures():
    """The picture of every page, found like layouts/partials/card-image.html does."""
    for md in sorted((ROOT / "content").rglob("*.md")):
        text = md.read_text()
        head = re.match(r"---\n(.*?)\n---", text, re.S)
        named = head and re.search(r"^images?:[ \t]*(?:\[\s*|\n\s*-\s*)?[\"']?([^\"'\],\n]+)", head[1], re.M)
        found = named or re.search(r"!\[[^\]]*\]\((/images/[^)\s]+)", text)
        if found:
            file = IMAGES / re.sub(r"^/?(images/)?", "", found[1].strip())
            if file.suffix != ".svg" and file.exists():
                yield file


def make(file, rim):
    im = Image.open(file).convert("RGB")
    w = min(WIDTHS[-1], im.width)
    sticker = cut(im.resize((w, round(im.height * w / im.width)), Image.LANCZOS), rim)
    sizes = []
    for width in WIDTHS:
        to = OUT / f"{file.stem}-{width}.avif"
        w = min(width, sticker.width)
        small = np.array(sticker.resize((w, round(sticker.height * w / sticker.width)), Image.LANCZOS))
        small[small[..., 3] == 0] = (255, 255, 255, 0)
        Image.fromarray(small).save(to, quality=62, speed=4)
        sizes.append(f"{to.stat().st_size // 1024} kB")
    return f"{file.stem}  {', '.join(sizes)}"


def main():
    lists = tomllib.loads((ROOT / "data/heroes.toml").read_text())
    skip = {*lists["photo"], *lists["flat"], *lists["soft"], *lists["ground"]}
    names = [a for a in sys.argv[1:] if not a.startswith("-")]
    OUT.mkdir(exist_ok=True)
    todo = []
    for file in dict.fromkeys(pictures()):
        done = (OUT / f"{file.stem}-{WIDTHS[-1]}.avif").exists()
        if file.stem not in skip and (file.stem in names if names else "--all" in sys.argv or not done):
            todo.append((file, 0 if file.stem in lists["cut"] else RIM))
    with ProcessPoolExecutor(4) as pool:
        for line in pool.map(make, *zip(*todo)) if todo else ():
            print(line)


if __name__ == "__main__":
    main()
